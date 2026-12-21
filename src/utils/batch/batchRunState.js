import { computed, ref, watch } from "vue";
import { pausePushing, resumePushing } from "@/utils/pushingApi";

/**
 * 批量执行的「跨路由存续」状态。
 *
 * 批量日常页没有 keep-alive：切到别的页面（比如去看推关/在线游戏）组件会被卸载。
 * 以前运行状态都放在组件里，结果是：
 *   1. 回来以后 isRunning=false，还能再点一次「开始」→ 两个批次同时抢同一批账号，互相踢线；
 *   2. 日志清空，看起来像"跑到一半中断了"，也看不出哪些账号没做完；
 *   3. 卸载后暂停推关的 watch 没了，10s 的恢复定时器照样触发，推关在旧批次还在跑时就抢回连接。
 * 所以把这些状态放到模块作用域：组件卸载不影响，回到页面能看到进度与日志。
 */

export const batchRunActive = ref(false);
export const batchRunLabel = ref("");
export const batchRunStartedAt = ref(0);
export const batchShouldStop = ref(false);
export const batchScheduledDepth = ref(0);
export const batchTokenStatus = ref({});
export const batchLogs = ref([]);
export const batchLastActivityAt = ref(0);

const LOG_KEEP = 1000;

export function pushBatchLog(entry) {
  batchLogs.value.push(entry);
  if (batchLogs.value.length > LOG_KEEP) {
    batchLogs.value = batchLogs.value.slice(-LOG_KEEP);
  }
  batchLastActivityAt.value = Date.now();
}

export function resetBatchLogs() {
  batchLogs.value = [];
}

export function markBatchActivity() {
  batchLastActivityAt.value = Date.now();
}

/**
 * 全局「建链节流」：同一时刻只允许按最小间隔逐条建链。
 * 24 个账号同秒抢连会被服务端当成异常流量批量踢线，表现出来就是
 * 「WebSocket 连接已关闭 / 登录异常 200350」，进而整轮日常大半失败。
 */
let connectGate = Promise.resolve();
let lastConnectAt = 0;

export function throttleConnect(minIntervalMs = 800) {
  connectGate = connectGate.then(async () => {
    const wait = lastConnectAt + minIntervalMs - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastConnectAt = Date.now();
  });
  return connectGate;
}

/**
 * 主动让后台推关退出并等一小段冷却时间。
 * 推关刚断开时，服务端还认着那些会话，批量立刻建链会被当成「重复登录」直接踢掉，
 * 表现就是「WebSocket 连接已关闭」。等几秒让服务端把旧会话清掉再连。
 */
export async function ensurePushingPaused(cooldownMs = 6000) {
  const already = pushingPausedByBatch.value;
  await pausePushingForBatch("批量日常任务运行中");
  if (!already && cooldownMs > 0) {
    await new Promise((r) => setTimeout(r, cooldownMs));
  }
  return already;
}

/** 上一次批次是否已经死掉（页面崩溃/关闭导致 isRunning 卡住），超时后放行 */
export function releaseStaleBatchRun(timeoutMs = 15 * 60 * 1000) {
  if (!batchRunActive.value) return false;
  const last = batchLastActivityAt.value || batchRunStartedAt.value || 0;
  if (last && Date.now() - last < timeoutMs) return false;
  batchRunActive.value = false;
  batchShouldStop.value = false;
  batchScheduledDepth.value = 0;
  return true;
}

/* ===================== 与后台推关互斥 ===================== */
/* 放在模块作用域：页面卸载后仍然生效，避免旧批次还在跑就把推关放回来抢连接。 */

export const pushingPausedByBatch = ref(false);
let pushingResumeTimer = null;

async function pausePushingForBatch(reason) {
  if (pushingPausedByBatch.value) return;
  try {
    await pausePushing(reason);
    pushingPausedByBatch.value = true;
  } catch (error) {
    // 后端没起 / 没开推关时也会失败，静默处理，不影响批量任务
    console.warn("暂停后台推关失败:", error?.message || error);
  }
}

async function resumePushingAfterBatch() {
  if (!pushingPausedByBatch.value) return;
  pushingPausedByBatch.value = false;
  try {
    await resumePushing("批量任务结束");
  } catch (error) {
    console.warn("恢复后台推关失败:", error?.message || error);
  }
}

const batchBusyForPushing = computed(
  () => batchRunActive.value || batchScheduledDepth.value > 0,
);

watch(batchBusyForPushing, (busy) => {
  if (busy) {
    // 子任务之间可能短暂 isRunning=false，先取消待恢复
    if (pushingResumeTimer) {
      clearTimeout(pushingResumeTimer);
      pushingResumeTimer = null;
    }
    pausePushingForBatch(
      batchScheduledDepth.value > 0 ? "批量日常定时任务运行中" : "批量日常任务运行中",
    );
    return;
  }
  if (!pushingPausedByBatch.value) return;
  // 延迟恢复：等任务真的结束、连接都关掉再让推关重新连
  if (pushingResumeTimer) clearTimeout(pushingResumeTimer);
  pushingResumeTimer = setTimeout(() => {
    pushingResumeTimer = null;
    if (!batchBusyForPushing.value) resumePushingAfterBatch();
  }, 10000);
});
