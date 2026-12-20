/**
 * 并发数自测（诊断用）
 *
 * 目的：实测「同时连多少个账号不卡」，给 batchSettings.maxActive 定值。
 * 做法：按 N 递增（2/3/4/6/8/10/12/16），一次性并发建立 N 条游戏 WebSocket，
 *      每条连上后发一次 role_getroleinfo 验证会话可用，然后记录成功/失败与耗时，
 *      关闭全部连接、静置几秒再测下一档。结果同时：
 *        - 打到页面日志（onLog）
 *        - 上报到后端 logs/frontend-YYYY-MM-DD.log（带「[并发自测]」前缀，便于回读）
 *
 * 注意：本函数故意不经过 connectionQueue，才能真实压测服务端承受能力；
 *      跑之前请确认没有定时任务在跑，否则会互相踢线。
 */
import { logInfo, logWarn } from "@/utils/frontendLog";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const waitConnected = async (tokenStore, tokenId, timeout) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (tokenStore.getWebSocketStatus(tokenId) === "connected") return true;
    await sleep(300);
  }
  return false;
};

/**
 * @param {object} opts
 * @param {object} opts.tokenStore useTokenStore() 的返回值
 * @param {number[]} [opts.rounds] 每档并发数
 * @param {number} [opts.connectTimeout] 单条连接超时 ms
 * @param {number} [opts.gapMs] 档与档之间静置 ms
 * @param {(entry:{time:string,message:string,type:string})=>void} [opts.onLog]
 * @returns {Promise<Array<{n:number,ok:number,total:number,failures:Array}>>}
 */
export async function runConcurrencyDiagnostic({
  tokenStore,
  rounds = [2, 3, 4, 6, 8, 10, 12, 16],
  connectTimeout = 12000,
  gapMs = 6000,
  onLog,
} = {}) {
  const tokens = (tokenStore?.gameTokens || []).filter((t) => t?.token);
  const push = (message, type = "info") => {
    onLog?.({ time: new Date().toLocaleTimeString(), message, type });
  };

  logInfo("[并发自测] 开始", { accounts: tokens.length, rounds });
  push(`并发自测开始：可用账号 ${tokens.length} 个，档位 ${rounds.join("/")}`);
  if (tokens.length < 2) {
    push("可用账号不足 2 个，无法压测", "error");
    return [];
  }

  const summary = [];
  for (const n of rounds) {
    if (n > tokens.length) {
      push(`N=${n} 超过账号总数 ${tokens.length}，跳过`);
      continue;
    }
    const picked = tokens.slice(0, n);
    push(`—— N=${n} 开始 ——`);
    const t0 = Date.now();

    const results = await Promise.all(
      picked.map(async (t) => {
        const start = Date.now();
        let ok = false;
        let reason = "";
        try {
          await tokenStore.createWebSocketConnection(t.id, t.token, t.wsUrl);
          const connected = await waitConnected(tokenStore, t.id, connectTimeout);
          if (!connected) {
            reason = "连接超时";
          } else {
            await tokenStore.sendMessageWithPromise(
              t.id,
              "role_getroleinfo",
              {},
              8000,
              0,
            );
            ok = true;
          }
        } catch (err) {
          reason = err?.message || String(err);
        } finally {
          try {
            tokenStore.closeWebSocketConnection(t.id);
          } catch {
            /* ignore */
          }
        }
        return { name: t.name, ok, reason, ms: Date.now() - start };
      }),
    );

    const okCount = results.filter((r) => r.ok).length;
    const failures = results.filter((r) => !r.ok);
    const maxMs = Math.max(...results.map((r) => r.ms));
    const avgMs = Math.round(results.reduce((s, r) => s + r.ms, 0) / results.length);
    const line = `[并发自测] N=${n} 成功 ${okCount}/${n}，耗时 avg ${avgMs}ms / max ${maxMs}ms（总 ${Date.now() - t0}ms）`;
    const level = okCount === n ? "info" : okCount === 0 ? "error" : "warn";
    (level === "info" ? logInfo : logWarn)(line, { failures: failures.slice(0, 8) });
    push(line, level === "info" ? "success" : level);
    if (failures.length) {
      push(
        `N=${n} 失败账号：${failures.map((f) => `${f.name}(${f.reason})`).join("、")}`,
        "error",
      );
    }
    summary.push({ n, ok: okCount, total: n, failures });

    await sleep(gapMs);
  }

  const best = summary.reduce((acc, s) => (s.ok === s.total && s.n > (acc?.n || 0) ? s : acc), null);
  const tail = best
    ? `[并发自测] 结论：N=${best.n} 全量成功，推荐 maxActive 取 ${best.n}`
    : "[并发自测] 结论：没有任何档位全量成功，建议 maxActive 先取 2";
  logInfo(tail, { summary });
  push(tail, "success");
  return summary;
}
