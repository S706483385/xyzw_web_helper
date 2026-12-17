/**
 * 逐鹿盐山竞猜 —— 服务端执行器
 *
 * 与前端 `src/utils/batch/tasksApex.js` 的 `batchApexGuess` 同规则、同策略：
 *   · 只有淘汰赛阶段（stage 4~10）且状态为 Unlocked / Locked 的场次可押；
 *   · 每个阶段可押队伍数上限 = 该阶段 advanceNum；
 *   · 分页 idx = 已加载条数，响应 last 为 true 时终止；
 *   · 每组对阵选助威数（cheerCnt）更高的一队，已押过的跳过。
 *
 * 区别在于这里的并发模型：云端定时任务是单账号串行跑，
 * 因此限流处理改成「固定间隔 + 200400 退避重试」，不做跨账号排队。
 */
import { loadApexRules } from "./apexRulesLoader.js";

/** 单条命令响应超时（ms） */
const TIMEOUT_MS = 8000;

/** 单阶段分页拉取的最大页数，防御 last 异常导致死循环 */
const MAX_PAGES = 12;

/** 竞猜之间的最小间隔（ms）：apex_guess 有频控，太快会 200400 */
const GUESS_GAP_MS = 1200;

/** 遇到 200400「操作太快」的退避等待（ms） */
const RATE_LIMIT_WAIT_MS = 6000;

/** 单次竞猜的最大尝试次数（含首次） */
const GUESS_MAX_ATTEMPT = 3;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 判断错误是否为服务器频控（200400 操作太快）。
 * @param {Error} err 捕获到的错误
 * @returns {boolean} 是否属于限流
 */
const isRateLimited = (err) => /200400|操作太快/.test(String(err?.message || err));

/**
 * 解析当前赛季「竞猜开放中」的阶段页签。
 *
 * 与前端一致：遍历所有进行中的期（报名期与淘汰赛期在时间上重叠，
 * 只取默认一期会漏掉另一期已开押的阶段）。
 * @param {object} rules 规则引擎
 * @param {number} nowMs 校准后的服务端时间
 * @returns {{season: number, openRounds: Array<{round: number, tabs: Array}>}}
 */
function resolveOpenGuesses(rules, nowMs) {
  const { ApexScheduleStatus, getCurrentRounds, getCurrentSeason, getGuessTabs } =
    rules;
  const season = getCurrentSeason(nowMs);
  if (season <= 0) return { season: 0, openRounds: [] };

  const openRounds = [];
  for (const round of getCurrentRounds(season, nowMs)) {
    const tabs = getGuessTabs(round, season, nowMs).filter(
      (t) =>
        t.state === ApexScheduleStatus.Unlocked ||
        t.state === ApexScheduleStatus.Locked,
    );
    if (tabs.length) openRounds.push({ round, tabs });
  }
  return { season, openRounds };
}

/**
 * 分页拉取某阶段的全部对阵。
 * @param {object} client GameClient 实例
 * @param {string|number} scheduleId 赛程 id
 * @returns {Promise<Array>} 对阵分组数组（每组两支队伍）
 */
async function fetchAllGroups(client, scheduleId) {
  const allGroups = [];
  let last = false;
  for (let page = 0; page < MAX_PAGES && !last; page++) {
    const resp = await client.sendWithPromise(
      "apex_getguesslist",
      { scheduleId, idx: allGroups.length },
      TIMEOUT_MS,
    );
    const groups = resp?.apexGuessList || [];
    if (groups.length === 0) break;
    allGroups.push(...groups);
    last = resp?.last === true;
  }
  return allGroups;
}

/**
 * 投注一支队伍，遇到频控自动退避重试。
 * @param {object} client GameClient 实例
 * @param {string} teamId 队伍 id
 * @param {Function} log 日志函数
 * @returns {Promise<object>} 服务器响应
 */
async function guessWithRetry(client, teamId, log) {
  for (let attempt = 1; attempt <= GUESS_MAX_ATTEMPT; attempt++) {
    try {
      return await client.sendWithPromise("apex_guess", { teamId }, TIMEOUT_MS);
    } catch (err) {
      const retryable = isRateLimited(err) && attempt < GUESS_MAX_ATTEMPT;
      if (!retryable) throw err;
      log(
        `竞猜被限流（200400），等待 ${RATE_LIMIT_WAIT_MS / 1000}s 后重试（第 ${attempt} 次）`,
      );
      await sleep(RATE_LIMIT_WAIT_MS);
    }
  }
  throw new Error("竞猜重试次数用尽");
}

/**
 * 对一个账号执行逐鹿盐山竞猜。
 *
 * @param {object} client 已连接并登录的 GameClient
 * @param {{log?: Function}} [options] log：接收执行过程文案
 * @returns {Promise<{success: number, skip: number, fail: number, summary: string}>}
 */
export async function runApexGuess(client, options = {}) {
  const log =
    typeof options.log === "function" ? options.log : () => undefined;

  const rules = await loadApexRules();
  const { calibrateServerTime, getAdvanceNum } = rules;

  // 1. 角色信息：guessMap 用于判断已押队伍，resetTime.day 用于服务端时间校准
  const roleResp = await client.sendWithPromise(
    "apex_getroleinfo",
    {},
    TIMEOUT_MS,
  );
  const apexInfo = roleResp?.apexRoleInfo || {};
  const guessMap = apexInfo.guessMap || {};
  const nowMs = calibrateServerTime(Date.now(), apexInfo.resetTime?.day);

  // 2. 解析开放中的阶段
  const { season, openRounds } = resolveOpenGuesses(rules, nowMs);
  if (openRounds.length === 0) {
    log("当前无开放的竞猜阶段（竞猜仅在淘汰赛段开放）");
    return {
      success: 0,
      skip: 0,
      fail: 0,
      summary: "无开放竞猜阶段",
    };
  }

  let success = 0;
  let skip = 0;
  let fail = 0;

  // 3. 逐期、逐阶段、逐组对阵投注
  for (const open of openRounds) {
    log(`第${open.round}期开放竞猜 ${open.tabs.length} 个阶段`);
    for (const tab of open.tabs) {
      const advanceNum = getAdvanceNum(open.round, season, tab.stage);
      const guessed = new Set(guessMap[tab.scheduleId] || []);
      if (advanceNum > 0 && guessed.size >= advanceNum) {
        skip += 1;
        log(`${tab.title} 已押满 ${advanceNum} 队，跳过`);
        continue;
      }

      let groups;
      try {
        groups = await fetchAllGroups(client, tab.scheduleId);
      } catch (err) {
        fail += 1;
        log(`${tab.title} 拉取对阵失败：${err.message}`);
        continue;
      }
      if (groups.length === 0) {
        log(`${tab.title} 没有对阵数据`);
        continue;
      }
      log(`${tab.title} 共 ${groups.length} 组对阵`);

      for (const group of groups) {
        if (advanceNum > 0 && guessed.size >= advanceNum) break;
        const [team0, team1] = group || [];
        if (!team0 || !team1) continue;
        if (guessed.has(team0.teamId) && guessed.has(team1.teamId)) {
          skip += 1;
          continue;
        }

        let pick;
        if (guessed.has(team0.teamId)) pick = team1;
        else if (guessed.has(team1.teamId)) pick = team0;
        else pick = team0.cheerCnt >= team1.cheerCnt ? team0 : team1;

        try {
          await guessWithRetry(client, pick.teamId, log);
          guessed.add(pick.teamId);
          success += 1;
          log(
            `${tab.title} 竞猜 ${pick.name}（${pick.teamId}）助威 ${pick.cheerCnt} ✓`,
          );
        } catch (err) {
          fail += 1;
          log(`${tab.title} 竞猜 ${pick.name} 失败：${err.message}`);
        }
        await sleep(GUESS_GAP_MS);
      }
    }
  }

  const summary = `成功 ${success}，跳过 ${skip}，失败 ${fail}`;
  log(`竞猜结束：${summary}`);
  return { success, skip, fail, summary };
}
