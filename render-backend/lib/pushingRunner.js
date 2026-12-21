/**
 * 后台推关执行器（Node 常驻）。
 *
 * 为什么要有它：
 *   浏览器端的推关依赖页面定时器，标签页切到后台会被 Chrome 节流（心跳停发、
 *   等待被拉长），导致掉线或卡住。把循环搬到 Node 后，浏览器只负责展示，
 *   关掉页面也不影响继续推。
 *
 * 流程（与前端 runOneBattle 一致）：
 *   fight_calcleveltime 取本场战斗时长 → 等待 → fight_level 结算 → 胜利升级 / 失败重试
 *
 * 状态会落盘到 `render-backend/data/pushing-state.json`（可用 PUSH_STATE_FILE 覆盖）：
 * 后端重启 / 发版更新后，原来在跑的账号会自动续推，不用重新点一遍。
 * - 只有 running / connecting 的账号会被续推；
 * - 用户手动停止、达到上限（done）、异常暂停（paused/error）的账号只保留状态，不自动开打；
 * - 状态文件超过 12 小时没更新则视为陈旧，不再自动续推（避免隔天开机突然开打）。
 */
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { GameClient } from "./gameClient.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 每个账号保留的日志条数 */
const LOG_KEEP = 500;

/**
 * 批量任务暂停推关的默认兜底时长：前端正常会在批量任务结束后调 resume，
 * 万一页面崩了/断网没发，超过这个时间自动恢复，不会一直停着。
 */
const DEFAULT_PAUSE_TTL_MS = 2 * 60 * 60 * 1000;

/** 落盘时每个账号保留的日志条数（够还原上下文即可，别把文件写太大） */
const PERSIST_LOG_KEEP = 100;

/** 状态落盘路径（默认 data/ 已被 .gitignore 忽略） */
const DEFAULT_STATE_FILE =
  process.env.PUSH_STATE_FILE ||
  path.join(__dirname, "..", "data", "pushing-state.json");

/** 落盘格式版本 */
const STATE_VERSION = 1;

/** 脏数据合并写盘的间隔 */
const FLUSH_INTERVAL_MS = 2000;

/** 超过这个时长没更新过的状态不再自动续推 */
const RESUME_MAX_AGE_MS = 12 * 60 * 60 * 1000;

/** 连续异常达到这个次数就重连一次 */
const RECONNECT_AFTER_ERRORS = 5;

/** 默认推关参数（与前端一致） */
const DEFAULT_OPTIONS = {
  /** 战斗失败多少次暂停（服务器正常返回"打不过"不算异常，几乎不触发） */
  maxRetries: 999999,
  /** 连续连接异常多少次暂停（连不上/被踢/超时这类才算） */
  maxConsecutiveErrors: 10,
  /** 达到该关卡后停止；0 表示不限制 */
  maxLevel: 0,
};

/** 从响应里按候选字段名取数字 */
function pickNumber(...values) {
  for (const value of values) {
    const num = Number(value);
    if (Number.isFinite(num) && num > 0) return num;
  }
  return null;
}

/** 从各种嵌套结构里取消息体 */
function responseBody(response) {
  if (!response) return {};
  return response.body || response.data || response;
}

/** 把错误整理成一句人话 */
function sanitizeError(error) {
  return String(error?.message || error || "未知错误").slice(0, 200);
}

/**
 * 推关执行器。一个实例管理所有账号的推关任务。
 */
export class PushingRunner {
  /**
   * @param {object} deps
   * @param {(level: string, source: string, message: string, extra?: object) => void} deps.log 全局日志
   * @param {() => Promise<Array<object>>} deps.loadTokens 读取 token 列表
   * @param {string} [deps.stateFile] 状态落盘路径（默认 render-backend/data/pushing-state.json）
   */
  constructor({ log, loadTokens, stateFile }) {
    this.log = log || (() => {});
    this.loadTokens = loadTokens;
    /** @type {Map<string, object>} tokenId → 运行态 */
    this.runs = new Map();
    /** 每个 token 的日志游标自增 */
    this.seq = 0;
    /** 推关状态落盘文件 */
    this.stateFile = stateFile || DEFAULT_STATE_FILE;
    /** 有变更待落盘 */
    this.dirty = false;
    /** 上次落盘时间 */
    this.lastSavedAt = 0;
    /**
     * 推关暂停闸门：批量日常（尤其定时任务）在跑时由前端调用 pause()，
     * 循环到这里就挂起并断开连接，让出账号；resume() 后自动续推。
     */
    this.pauseState = { paused: false, reason: "", since: 0, until: 0 };
    // 定时合并写盘；unref 掉，别拖住进程退出
    this.flushTimer = setInterval(() => this.flush(), FLUSH_INTERVAL_MS);
    this.flushTimer.unref?.();
  }

  /** 记录一条账号级日志，同时写进全局日志 */
  #appendLog(run, text, level = "info") {
    this.seq += 1;
    run.logs.push({ seq: this.seq, time: Date.now(), level, text });
    if (run.logs.length > LOG_KEEP) run.logs.splice(0, run.logs.length - LOG_KEEP);
    this.dirty = true;
    this.log(level === "error" ? "ERROR" : "INFO", "pushing", `[${run.name}] ${text}`, {
      tokenId: run.tokenId,
    });
  }

  /** 只保留能重新连上游戏所需的字段，别把头像 / BIN 这类大字段落盘 */
  #persistableToken(token) {
    if (!token) return null;
    return {
      id: token.id,
      name: token.name,
      token: token.token,
      roleToken: token.roleToken,
      wsUrl: token.wsUrl,
      ws_url: token.ws_url,
      roleId: token.roleId,
      serverId: token.serverId,
      sessId: token.sessId,
      connId: token.connId,
      isRestore: token.isRestore,
    };
  }

  /** 序列化单个运行态（去掉 client / 定时器 / 停止标记这些进程内对象） */
  #serializeRun(run) {
    return {
      tokenId: run.tokenId,
      name: run.name,
      status: run.status,
      level: run.level,
      bossName: run.bossName,
      battles: run.battles,
      wins: run.wins,
      losses: run.losses,
      retries: run.retries,
      consecutiveErrors: run.consecutiveErrors,
      startedAt: run.startedAt,
      stoppedAt: run.stoppedAt,
      lastError: run.lastError,
      battleTime: run.battleTime,
      battleStartedAt: run.battleStartedAt,
      options: run.options,
      rawToken: this.#persistableToken(run.rawToken),
      logs: run.logs.slice(-PERSIST_LOG_KEEP),
    };
  }

  /**
   * 立即把状态写盘（原子替换，权限 0600）。
   * 没有变更时直接跳过；进程退出前可强制调用 flushNow()。
   * @param {boolean} [force] 忽略 dirty 标记强制写一次
   * @returns {boolean} 是否真的写了文件
   */
  flush(force = false) {
    if (!force && !this.dirty) return false;
    this.dirty = false;
    try {
      fs.mkdirSync(path.dirname(this.stateFile), { recursive: true });
      const payload = {
        version: STATE_VERSION,
        updatedAt: Date.now(),
        seq: this.seq,
        runs: [...this.runs.values()].map((run) => this.#serializeRun(run)),
      };
      const tmp = `${this.stateFile}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(payload), {
        encoding: "utf8",
        mode: 0o600,
      });
      fs.renameSync(tmp, this.stateFile);
      this.lastSavedAt = Date.now();
      return true;
    } catch (error) {
      // 写盘失败不能影响推关本身，下个周期再试
      this.dirty = true;
      this.log("WARN", "pushing", `保存推关状态失败：${sanitizeError(error)}`);
      return false;
    }
  }

  /** 进程退出前调用：把内存里的状态强刷一次 */
  flushNow() {
    return this.flush(true);
  }

  /**
   * 启动时恢复上次的推关状态。
   * running / connecting 的账号续推，其余只还原状态供界面查看。
   * @returns {Promise<{restored: number, total: number, stale: boolean}>} 续推数量、总记录数、状态是否已陈旧
   */
  async restore() {
    let payload;
    try {
      payload = JSON.parse(fs.readFileSync(this.stateFile, "utf8"));
    } catch {
      return { restored: 0, total: 0, stale: false };
    }
    const items = Array.isArray(payload?.runs) ? payload.runs : [];
    if (!items.length) return { restored: 0, total: 0, stale: false };

    const stale = Date.now() - Number(payload.updatedAt || 0) > RESUME_MAX_AGE_MS;
    let maxSeq = Number(payload.seq) || 0;
    let restored = 0;

    for (const item of items) {
      if (!item?.tokenId) continue;
      const logs = Array.isArray(item.logs) ? item.logs : [];
      for (const entry of logs) {
        if (Number(entry?.seq) > maxSeq) maxSeq = Number(entry.seq);
      }
      const run = {
        tokenId: item.tokenId,
        name: item.name || item.tokenId,
        status: item.status || "stopped",
        level: Number(item.level) || 0,
        bossName: item.bossName || "",
        battles: Number(item.battles) || 0,
        wins: Number(item.wins) || 0,
        losses: Number(item.losses) || 0,
        retries: Number(item.retries) || 0,
        consecutiveErrors: Number(item.consecutiveErrors) || 0,
        startedAt: Number(item.startedAt) || Date.now(),
        stoppedAt: Number(item.stoppedAt) || null,
        lastError: item.lastError || "",
        battleTime: Number(item.battleTime) || 0,
        battleStartedAt: Number(item.battleStartedAt) || 0,
        options: { ...DEFAULT_OPTIONS, ...(item.options || {}) },
        stopFlag: false,
        logs,
        client: null,
        rawToken: item.rawToken || null,
        heartbeatTimer: null,
      };
      this.runs.set(run.tokenId, run);

      const wasActive = run.status === "running" || run.status === "connecting";
      if (!wasActive) continue;

      if (stale) {
        run.status = "stopped";
        run.stoppedAt = run.stoppedAt || Date.now();
        this.#appendLog(
          run,
          "上次推关状态已超过 12 小时，未自动续推（如需继续请手动开始）",
          "warning",
        );
        continue;
      }

      // 正在战斗中的那场没法恢复结果，按「重新开始一场」处理
      run.battleStartedAt = 0;
      run.status = "connecting";
      this.#appendLog(
        run,
        `后端重启，自动恢复推关（上次停在第 ${run.level || "?"} 关）`,
        "warning",
      );

      const token = run.rawToken || (await this.#findToken(run.tokenId));
      if (!token) {
        run.status = "paused";
        run.stoppedAt = Date.now();
        run.lastError = "token 已不存在，无法恢复";
        this.#appendLog(run, "没有可用的 token，无法恢复推关", "error");
        continue;
      }
      run.rawToken = token;
      restored += 1;
      this.#runLoop(run, token).catch((error) => {
        run.status = "error";
        run.stoppedAt = run.stoppedAt || Date.now();
        run.lastError = sanitizeError(error);
      });
    }

    this.seq = maxSeq;
    this.flush(true);
    if (restored) {
      this.log("INFO", "pushing", `已恢复 ${restored} 个账号的后台推关`);
    }
    return { restored, total: items.length, stale };
  }

  /**
   * 对外：开始推关。
   * token 有两种来源：
   *   1. 传 tokens（前端直传完整 token 数据）—— 本地/未配置 Supabase 时用
   *   2. 只传 tokenIds —— 后端从 token 库读取（生产环境）
   * @param {{tokenIds?: string[], tokens?: object[], options?: object}} payload 启动参数
   * @returns {Promise<{ok: boolean, started?: object[], error?: string}>} ok 表示是否至少启动了一个账号
   */
  async start(payload = {}) {
    const { tokenIds = [], tokens = [], options = {} } = payload;
    const opts = { ...DEFAULT_OPTIONS, ...options };

    let targets = [];
    if (Array.isArray(tokens) && tokens.length) {
      targets = tokens;
    } else {
      const all = await this.loadTokens();
      targets = all.filter((token) => tokenIds.map(String).includes(String(token.id)));
    }
    if (!targets.length) {
      return { ok: false, error: "没有找到匹配的 token" };
    }

    const started = [];
    for (const token of targets) {
      const existing = this.runs.get(token.id);
      if (existing && (existing.status === "running" || existing.status === "connecting")) {
        started.push({ tokenId: token.id, name: token.name, skipped: true });
        continue;
      }

      const run = {
        tokenId: token.id,
        name: token.name || token.id,
        status: "connecting",
        level: 0,
        bossName: "",
        battles: 0,
        wins: 0,
        losses: 0,
        retries: 0,
        consecutiveErrors: 0,
        startedAt: Date.now(),
        stoppedAt: null,
        lastError: "",
        /** 本场预计时长（秒） */
        battleTime: 0,
        /** 本场开始时间戳；0 表示当前不在战斗中 */
        battleStartedAt: 0,
        options: opts,
        stopFlag: false,
        logs: [],
        client: null,
        /** 启动时的原始 token 记录，重连直接复用，不再去查 token 库 */
        rawToken: token,
        /** 连接级心跳定时器 */
        heartbeatTimer: null,
      };
      this.runs.set(token.id, run);
      this.#appendLog(run, `开始后台推关（最多失败 ${opts.maxRetries} 次）`, "info");

      // 后台跑，不阻塞接口返回
      this.#runLoop(run, token).catch((error) => {
        // #runLoop 内部已记录并收尾，这里只兜底未捕获的情况
        run.status = "error";
        run.stoppedAt = run.stoppedAt || Date.now();
        run.lastError = sanitizeError(error);
      });

      started.push({ tokenId: token.id, name: run.name });
    }

    return { ok: true, started };
  }

  /** 对外：停止某个账号 */
  stop(tokenId) {
    const run = this.runs.get(tokenId);
    if (!run) return { ok: false, error: "该账号没有推关任务" };
    if (run.status !== "running" && run.status !== "connecting") {
      return { ok: false, error: "该账号当前未在推关" };
    }
    run.stopFlag = true;
    this.#appendLog(run, "收到停止指令，当前这场结束后退出", "warning");
    return { ok: true };
  }

  /** 对外：停止全部 */
  stopAll() {
    let count = 0;
    for (const run of this.runs.values()) {
      if (run.status === "running" || run.status === "connecting") {
        run.stopFlag = true;
        this.#appendLog(run, "收到停止指令，当前这场结束后退出", "warning");
        count += 1;
      }
    }
    return { ok: true, count };
  }

  /**
   * 对外：暂停全部推关（批量日常定时任务在跑时由前端调用）。
   * 会断开当前连接，把游戏会话让给批量任务；ttlMs 作为兜底，前端异常没发 resume 也能自动恢复。
   */
  pause({ reason = "批量日常任务运行中", ttlMs = DEFAULT_PAUSE_TTL_MS } = {}) {
    const now = Date.now();
    const first = !this.pauseState.paused;
    this.pauseState.paused = true;
    this.pauseState.reason = String(reason || "批量日常任务运行中");
    if (first) this.pauseState.since = now;
    this.pauseState.until =
      now + Math.max(60_000, Number(ttlMs) || DEFAULT_PAUSE_TTL_MS);

    if (first) {
      for (const run of this.runs.values()) {
        if (run.status !== "running" && run.status !== "connecting") continue;
        this.#appendLog(
          run,
          `批量任务开始（${this.pauseState.reason}），推关暂停并断开连接，任务结束后自动恢复`,
          "warning",
        );
        // 断开连接，避免和批量任务抢同一个游戏会话
        this.#disconnect(run);
      }
      this.log("INFO", "pushing", `推关已暂停：${this.pauseState.reason}`);
    }
    return this.getPauseState();
  }

  /** 对外：恢复推关（批量任务结束后由前端调用） */
  resume({ reason = "批量任务结束" } = {}) {
    const state = this.getPauseState();
    if (!state.paused) return state;
    this.pauseState.paused = false;
    this.pauseState.until = 0;
    for (const run of this.runs.values()) {
      if (run.status === "running" || run.status === "connecting") {
        this.#appendLog(run, `批量任务结束（${reason}），继续推关`, "info");
      }
    }
    this.log("INFO", "pushing", `推关已恢复：${reason}`);
    return this.getPauseState();
  }

  /** 对外：当前暂停状态（超过 ttl 自动恢复，避免前端崩溃后一直停着） */
  getPauseState() {
    if (
      this.pauseState.paused &&
      this.pauseState.until &&
      Date.now() > this.pauseState.until
    ) {
      const reason = this.pauseState.reason;
      this.pauseState.paused = false;
      this.pauseState.until = 0;
      for (const run of this.runs.values()) {
        if (run.status === "running" || run.status === "connecting") {
          this.#appendLog(run, "批量任务暂停超时，自动恢复推关", "warning");
        }
      }
      this.log("INFO", "pushing", `推关暂停超时自动恢复（原原因：${reason}）`);
    }
    return {
      paused: this.pauseState.paused,
      reason: this.pauseState.reason,
      since: this.pauseState.since,
      until: this.pauseState.until,
    };
  }

  /** 主循环里挂起，直到暂停解除或该账号被停止 */
  async #waitWhilePaused(run) {
    if (!this.getPauseState().paused) return;
    this.#appendLog(run, "推关已暂停，等待批量任务结束后自动恢复", "info");
    while (!run.stopFlag && this.getPauseState().paused) {
      await sleep(1000);
    }
  }

  /** 对外：状态列表（不含日志，避免响应过大） */
  getStatus() {    const rows = [];
    for (const run of this.runs.values()) {
      rows.push({
        tokenId: run.tokenId,
        name: run.name,
        status: run.status,
        level: run.level,
        bossName: run.bossName,
        battles: run.battles,
        wins: run.wins,
        losses: run.losses,
        lastError: run.lastError,
        battleTime: run.battleTime,
        battleStartedAt: run.battleStartedAt,
        startedAt: run.startedAt,
        stoppedAt: run.stoppedAt,
        elapsedMs: (run.stoppedAt || Date.now()) - run.startedAt,
        logCount: run.logs.length,
      });
    }
    // 运行中的排前面，其次按开始时间倒序
    rows.sort((a, b) => {
      const rank = (s) => (s === "running" || s === "connecting" ? 0 : 1);
      return rank(a.status) - rank(b.status) || b.startedAt - a.startedAt;
    });
    return rows;
  }

  /** 对外：增量拉日志（after 为上次拿到的 seq） */
  getLogs(tokenId, after = 0) {
    const run = this.runs.get(tokenId);
    if (!run) return { ok: false, error: "该账号没有推关任务", logs: [] };
    return {
      ok: true,
      status: run.status,
      logs: run.logs.filter((item) => item.seq > after),
    };
  }

  /**
   * 解析 token：前端存的是 base64（解出来可能是 JSON，也可能是纯文�� token）。
   * 同时兼容已解析好的对象（roleToken 直接给出）。
   * @param {object} token 前端传来的 token 记录
   * @returns {{tokenData: object, wsUrl: string|null}} 可直接用于 GameClient 的参数
   */
  #resolveToken(token) {
    let actualToken = token.token || token.roleToken || "";
    let meta = {};

    // 前端导入时已经把 base64 解开、把明文 token 存进 token 字段了，
    // 这里默认按明文处理；只有明确是 JSON / base64(JSON) 时才二次解析，
    // 否则会把明文当 base64 解出乱码，连上后立刻被服务端关掉。
    if (typeof actualToken === "string" && actualToken.startsWith("{")) {
      try {
        meta = JSON.parse(actualToken);
        actualToken = meta.token || meta.gameToken || actualToken;
      } catch {
        /* 保持原值 */
      }
    } else if (
      typeof actualToken === "string" &&
      actualToken.length > 40 &&
      /^[a-z0-9+/=]+$/i.test(actualToken)
    ) {
      // 兼容手动粘贴 base64 的场景：只有能解成 JSON 才认为有意义
      try {
        const decoded = Buffer.from(actualToken, "base64").toString("utf8");
        const parsed = JSON.parse(decoded);
        meta = parsed || {};
        actualToken = meta.token || meta.gameToken || actualToken;
      } catch {
        /* 解不出来就是明文，保持原值 */
      }
    }

    const tokenData = {
      roleToken: actualToken,
      roleId: token.roleId ?? meta.roleId,
      sessId: token.sessId ?? meta.sessId ?? Date.now() * 100,
      connId: token.connId ?? meta.connId ?? Date.now(),
      isRestore: token.isRestore ?? meta.isRestore ?? 0,
      name: token.name,
    };

    const wsUrl =
      token.wsUrl ||
      token.ws_url ||
      `wss://xxz-xyzw.hortorgames.com/agent?p=${encodeURIComponent(actualToken)}&e=x&lang=chinese`;

    return { tokenData, wsUrl };
  }

  /** 建连接（失败抛错） */
  async #connect(run, token) {
    const { tokenData, wsUrl } = this.#resolveToken(token);
    const client = new GameClient(tokenData, wsUrl);
    await client.connect(15000);
    run.client = client;
    this.#startHeartbeat(run);
    const fp = String(tokenData.roleToken || "");
    this.#appendLog(
      run,
      `WebSocket 已连接（token ${fp.slice(0, 6)}…${fp.slice(-4)}，长 ${fp.length}）`,
      "info",
    );

    // 取角色信息，顺便拿到当前关卡（失败不阻止，后面 calcleveltime 还会同步）
    try {
      const info = await client.sendWithPromise("role_getroleinfo", {}, 8000);
      const body = responseBody(info);
      const level = pickNumber(body.currLevel, body.levelId, body.role?.level);
      if (level) run.level = level;
    } catch (error) {
      this.#appendLog(run, `获取角色信息失败：${sanitizeError(error)}`, "warning");
    }
    return client;
  }

  /**
   * 连接级心跳：每 25 秒发一次，避免「战斗间隙/空闲」时服务端超时把连接踢掉。
   * 心跳自己失败不影响主流程，真断了由下一次请求暴露出来。
   * @param {object} run 运行态
   */
  #startHeartbeat(run) {
    this.#stopHeartbeat(run);
    run.heartbeatTimer = setInterval(() => {
      try {
        run.client?.send("heart_beat", {}, { respKey: "_sys/ack" });
      } catch {
        /* 忽略，交给业务请求暴露问题 */
      }
    }, 25000);
  }

  /** 停掉心跳定时器 */
  #stopHeartbeat(run) {
    if (run.heartbeatTimer) {
      clearInterval(run.heartbeatTimer);
      run.heartbeatTimer = null;
    }
  }

  /** 断开连接（静默） */
  #disconnect(run) {
    this.#stopHeartbeat(run);
    try {
      run.client?.close?.();
    } catch {
      /* 忽略 */
    }
    run.client = null;
  }

  /** 主循环 */
  async #runLoop(run, token) {
    try {
      // 批量任务正在占用账号时不要先连上去抢会话，等它结束
      if (this.#pausedByBatch()) await this.#waitWhilePaused(run);
      if (run.stopFlag) return;
      await this.#connect(run, token);
      run.status = "running";
      this.#appendLog(run, `当前关卡 ${run.level || "未知"}，开始推关`, "info");

      while (!run.stopFlag) {
        // 批量日常在跑时挂起（暂停期间连接已断开，恢复后 #fightOnce 会自动重连）
        const wasPaused = this.pauseState.paused;
        await this.#waitWhilePaused(run);
        if (run.stopFlag) break;
        // 刚从暂停恢复：错峰重连，避免几十个账号同一秒抢连被服务端判"操作太快/登录异常"
        if (wasPaused) await sleep(1000 + Math.floor(Math.random() * 9000));

        const result = await this.#fightOnce(run);
        if (result.stopped) break;

        // 达到关卡上限
        if (run.options.maxLevel > 0 && run.level >= run.options.maxLevel) {
          this.#appendLog(run, `已达到关卡上限 ${run.options.maxLevel}，停止`, "success");
          run.status = "done";
          break;
        }

        if (!result.success) {
          // 被限流：已经退避过，直接下一轮，不占用异常/失败额度
          if (result.rateLimited) continue;
          // 连接异常（连不上/被踢/超时）连续到上限 → 暂停，等着人工排查
          if (run.consecutiveErrors >= run.options.maxConsecutiveErrors) {
            run.status = "paused";
            run.lastError = `连续连接异常 ${run.consecutiveErrors} 次`;
            this.#appendLog(
              run,
              `连续连接异常 ${run.consecutiveErrors} 次，已暂停该账号（请检查网络/token/是否被其他端占用）`,
              "error",
            );
            break;
          }
          // 战斗失败（服务器正常判定打不过）：不计入异常，继续打
          if (run.retries >= run.options.maxRetries) {
            run.status = "paused";
            run.lastError = `连续战斗失败 ${run.retries} 次`;
            this.#appendLog(run, `连续战斗失败 ${run.retries} 次，已暂停`, "warning");
            break;
          }
          await sleep(3000);
        } else {
          await sleep(2000);
        }
      }

      if (run.status === "running") run.status = "stopped";
    } catch (error) {
      run.status = "error";
      run.lastError = sanitizeError(error);
      this.#appendLog(run, `推关异常退出：${run.lastError}`, "error");
    } finally {
      this.#disconnect(run);
      run.stoppedAt = Date.now();
      const elapsed = Math.round((run.stoppedAt - run.startedAt) / 1000);
      this.#appendLog(
        run,
        `推关结束：${run.wins} 胜 ${run.losses} 负，共 ${run.battles} 场，耗时 ${elapsed}s`,
        run.wins > 0 ? "success" : "warning",
      );
    }
  }

  /**
   * 服务端限流（400340 / 200400「操作过快」）：不是链路故障，也不是打不过，
   * 单独退避重试，不消耗「连续异常」和「连续战斗失败」的额度。
   * 顺带说明：这类错误服务端常常顺手踢线，所以先断开，冷却结束后再重连。
   */
  #isRateLimit(text) {
    return /400340|200400|操作过快/.test(text || "");
  }

  async #handleRateLimit(run, text) {
    run.rateLimitHits = (run.rateLimitHits || 0) + 1;
    const waitMs = Math.min(30000, 6000 * run.rateLimitHits);
    this.#appendLog(
      run,
      `操作过快被限流（${text}），${Math.round(waitMs / 1000)}s 后重试（第 ${run.rateLimitHits} 次）`,
      "warning",
    );
    run.lastError = text;
    this.#disconnect(run);
    await sleep(waitMs);
    if (run.stopFlag) return;
    try {
      const token = run.rawToken || (await this.#findToken(run.tokenId));
      if (!token) throw new Error("token 已不存在");
      await this.#connect(run, token);
      this.#appendLog(run, "限流冷却结束，已重连继续推关", "success");
    } catch (error) {
      run.lastError = sanitizeError(error);
      this.#appendLog(run, `限流后重连失败：${run.lastError}`, "error");
    }
  }

  /**
   * 打一场：
   *   calcleveltime 取时长 → 等待 → fight_level 结算。
   * @returns {Promise<{success?: boolean, stopped?: boolean, error?: string}>} success 表示本场是否胜利，stopped 表示被手动停止
   */
  async #fightOnce(run) {
    if (!run.client) {
      try {
        const token = run.rawToken || (await this.#findToken(run.tokenId));
        if (!token) throw new Error("token 已不存在");
        await this.#connect(run, token);
      } catch (error) {
        run.lastError = sanitizeError(error);
        if (this.#pausedByBatch()) {
          // 批量任务正在用这个账号，断开是预期的，不算异常也不是战斗失败
          this.#appendLog(run, `建链被批量任务占用打断：${run.lastError}（恢复后继续）`, "warning");
          return { success: false, error: run.lastError };
        }
        run.consecutiveErrors += 1;
        this.#appendLog(
          run,
          `重连失败（连续异常 ${run.consecutiveErrors} 次）：${run.lastError}`,
          "error",
        );
        return { success: false, error: run.lastError };
      }
    }
    const client = run.client;

    // 1) 取战斗时长（顺带同步关卡）
    let battleTime = 0;
    try {
      const response = await client.sendWithPromise("fight_calcleveltime", {}, 15000);
      const body = responseBody(response);
      const calcCode = String(body.code ?? body.body?.code ?? "");
      if (/400340|200400/.test(calcCode)) {
        await this.#handleRateLimit(run, calcCode);
        return { success: false, rateLimited: true, error: calcCode };
      }
      battleTime = pickNumber(body.battleTime, body.body?.battleTime) || 0;
      const level = pickNumber(body.currLevel, body.levelId, body.body?.currLevel);
      const bossName = body.bossName || body.body?.bossName || "";
      if (level && level !== run.level) {
        run.level = level;
        this.#appendLog(run, `关卡同步：第 ${level} 关`, "info");
      }
      if (bossName && bossName !== run.bossName) {
        run.bossName = bossName;
        this.#appendLog(run, `BOSS：${bossName}`, "info");
      }
    } catch (error) {
      run.lastError = sanitizeError(error);
      // 限流：单独退避，不记失败、不算连续异常
      if (this.#isRateLimit(run.lastError)) {
        await this.#handleRateLimit(run, run.lastError);
        return { success: false, rateLimited: true, error: run.lastError };
      }
      if (this.#pausedByBatch()) {
        // 批量任务占用期间被踢线是预期的：不记失败、不计连续异常，恢复后继续
        this.#appendLog(run, `批量任务占用中，本场跳过：${run.lastError}`, "warning");
        return { success: false, error: run.lastError };
      }
      run.losses += 1;
      run.retries += 1;
      run.consecutiveErrors += 1;
      const hint = /未连接|关闭|closed/i.test(run.lastError)
        ? "（连接被断开：同账号可能正在浏览器或其他客户端在线，请先断开那边）"
        : "";
      this.#appendLog(
        run,
        `计算战斗时长失败（连续异常 ${run.consecutiveErrors} 次）：${run.lastError}${hint}`,
        "error",
      );
      await this.#maybeReconnect(run);
      return { success: false, error: run.lastError };
    }

    if (battleTime <= 0) {
      run.losses += 1;
      run.retries += 1;
      run.consecutiveErrors += 1;
      run.lastError = "服务器未返回战斗时长";
      this.#appendLog(
        run,
        `服务器未返回战斗时长（连续异常 ${run.consecutiveErrors} 次）`,
        "error",
      );
      await this.#maybeReconnect(run);
      return { success: false, error: run.lastError };
    }

    run.battles += 1;
    run.battleTime = battleTime;
    run.battleStartedAt = Date.now();
    this.#appendLog(run, `第 ${run.level || "?"} 关开打，预计 ${battleTime}s`, "info");

    // 2) 等待战斗结束（每秒检查停止标记，每 25 秒补一次心跳）
    const startedAt = Date.now();
    let tick = 0;
    while (!run.stopFlag) {
      const remain = battleTime * 1000 - (Date.now() - startedAt);
      if (remain <= 0) break;
      await sleep(1000);
      tick += 1;
      if (tick % 25 === 0) {
        try {
          client.send("heart_beat", {}, { respKey: "_sys/ack" });
        } catch {
          /* 心跳失败不阻塞战斗等待 */
        }
      }
    }
    if (run.stopFlag) {
      run.battleStartedAt = 0;
      return { stopped: true };
    }

    // 3) 结算
    try {
      const response = await client.sendWithPromise("fight_level", {}, 15000);
      const body = responseBody(response);
      // 有些限流是通过正常响应里的 code 返回的（不抛错），也要按限流处理
      const bodyCode = String(body.code ?? body.body?.code ?? "");
      if (/400340|200400/.test(bodyCode)) {
        run.battleStartedAt = 0;
        await this.#handleRateLimit(run, bodyCode);
        return { success: false, rateLimited: true, error: bodyCode };
      }
      const success = Boolean(body.success || body.isWin);
      const nextLevel = pickNumber(body.currLevel, body.nextLevel, body.levelId);
      const bossName = body.bossName || body.body?.bossName || body.role?.bossName || "";

      run.battleStartedAt = 0;
      if (success) {
        run.wins += 1;
        run.retries = 0;
        run.consecutiveErrors = 0;
        run.rateLimitHits = 0;
        if (nextLevel) run.level = nextLevel;
        else run.level = run.level + 1;
        if (bossName) run.bossName = bossName;
        this.#appendLog(
          run,
          `胜利 → 第 ${run.level} 关${run.bossName ? `（BOSS：${run.bossName}）` : ""}`,
          "success",
        );
        return { success: true };
      }

      run.battleStartedAt = 0;
      run.losses += 1;
      run.retries += 1;
      run.rateLimitHits = 0;
      run.lastError = body.code || body.msg || "服务器判定失败";
      this.#appendLog(run, `失败（连续 ${run.retries} 次）：${run.lastError}`, "warning");
      return { success: false, error: run.lastError };
    } catch (error) {
      run.battleStartedAt = 0;
      run.lastError = sanitizeError(error);
      if (this.#isRateLimit(run.lastError)) {
        await this.#handleRateLimit(run, run.lastError);
        return { success: false, rateLimited: true, error: run.lastError };
      }
      if (this.#pausedByBatch()) {
        // 战斗中会话被批量任务收走：不算失败、不计异常，恢复后重新开打
        this.#appendLog(run, `批量任务占用中，本场作废：${run.lastError}`, "warning");
        return { success: false, error: run.lastError };
      }
      run.losses += 1;
      run.retries += 1;
      run.consecutiveErrors += 1;
      this.#appendLog(run, `结算异常（连续 ${run.consecutiveErrors} 次）：${run.lastError}`, "error");
      await this.#maybeReconnect(run);
      return { success: false, error: run.lastError };
    }
  }

  /** 当前是否因为「批量任务占用账号」而被暂停 */
  #pausedByBatch() {
    return Boolean(this.getPauseState().paused);
  }

  /** 连续异常到阈值就重连一次（接近上限时不再折腾，直接让主循环暂停） */
  async #maybeReconnect(run) {
    if (run.consecutiveErrors < RECONNECT_AFTER_ERRORS) return;
    if (run.consecutiveErrors >= run.options.maxConsecutiveErrors) return;
    // 批量任务占用期间绝不重连：否则刚让出的会话又被抢回去，批量任务直接失败
    if (this.#pausedByBatch()) return;
    this.#appendLog(run, `连续异常 ${run.consecutiveErrors} 次，尝试重连`, "warning");
    this.#disconnect(run);
    try {
      const token = run.rawToken || (await this.#findToken(run.tokenId));
      if (!token) throw new Error("token 已不存在");
      await this.#connect(run, token);
      // 注意：这里不清零计数。重连成功不代表链路稳定，
      // 只有真正打赢一场（或正常结算）才清零，否则会永远到不了 10 次上限。
      this.#appendLog(run, "重连成功，继续推关", "success");
    } catch (error) {
      run.lastError = sanitizeError(error);
      this.#appendLog(run, `重连失败：${run.lastError}`, "error");
    }
  }

  /**
   * 按 id 找 token（仅在没拿到 rawToken 时兜底）。
   * 注意：本地没配 Supabase 时 loadTokens 会失败，这里必须兜住，
   * 否则会冒出「Cannot read properties of null (reading 'from')」这种无从下手的报错。
   * @param {string} tokenId 账号 id
   * @returns {Promise<object|null>} 找到的 token 记录，没有则 null
   */
  async #findToken(tokenId) {
    try {
      const all = await this.loadTokens();
      return all.find((token) => token.id === tokenId) || null;
    } catch {
      this.log("WARN", "pushing", "token 库不可用（未配置 Supabase），重连只能用启动时的 token");
      return null;
    }
  }
}
