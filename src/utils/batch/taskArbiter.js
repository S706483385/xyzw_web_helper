/**
 * 批量任务仲裁器（定时任务优先 + 定时任务之间先到先跑）
 *
 * 解决两类冲突：
 * 1. 手动点「批量日常 / 单个任务」时，定时任务到点了 → 定时任务优先。
 *    定时任务开始前会先下发「让位」信号，手动任务在下一个任务边界（每个账号开跑前、
 *    开箱每批之前）挂起，不再抢占连接；定时任务整轮跑完后自动放行，手动任务接着跑，
 *    不需要重启、不会丢进度。
 * 2. 两个定时任务时间重叠 → 先到点的先跑，后面的排队等前一轮整轮结束。
 *
 * 用法：
 *   taskArbiter.noteScheduledQueued();          // 定时任务已进入队列（scheduler 里调用）
 *   await taskArbiter.beginScheduled(name);     // 整轮开始前调用（内含短暂让位窗口）
 *   await taskArbiter.checkpoint("位置说明");    // 任务边界调用，需要时挂起
 *   taskArbiter.endScheduled();                 // 整轮结束（异常也要调）
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 让位窗口：定时任务真正开始前，先给手动任务一点时间跑到最近的任务边界并停下 */
const YIELD_WINDOW_MS = 2500;

const listeners = new Set();

const state = {
  suspended: false, // 手动任务是否需要让位
  scheduledRunning: null, // 正在执行的定时任务名
  pendingScheduled: 0, // 已排队但还没开始的定时任务数
  suspendedSince: 0,
  manualWaiting: 0, // 当前挂起等待的手动任务数
  waiters: [], // 挂起中的手动任务 resolve
  idleWaiters: [], // 手动任务「等定时任务整轮结束再开始」的 resolve
  cancelled: false,
};

const emit = (message, type = "info") => {
  listeners.forEach((fn) => {
    try {
      fn({ message, type });
    } catch {
      /* 日志监听异常不影响仲裁 */
    }
  });
};

const resumeWaiters = () => {
  const waiters = state.waiters;
  state.waiters = [];
  state.manualWaiting = 0;
  waiters.forEach((resolve) => resolve("resume"));
  return waiters.length;
};

export const taskArbiter = {
  /** 注册日志监听（页面初始化时接上 addLog） */
  setLogger(fn) {
    if (typeof fn === "function") listeners.add(fn);
    return () => listeners.delete(fn);
  },

  get suspended() {
    return state.suspended;
  },

  get scheduledRunning() {
    return state.scheduledRunning;
  },

  /** 定时任务已进入排队（在 scheduler 判定到点、入队时调用） */
  noteScheduledQueued() {
    state.pendingScheduled += 1;
    state.suspended = true;
    state.cancelled = false;
    if (!state.suspendedSince) state.suspendedSince = Date.now();
  },

  /**
   * 一整轮定时任务即将开始：先放出一个让位窗口，让手动任务停到最近的任务边界，
   * 然后才真正开跑（定时任务自己的调用在窗口结束后不受 checkpoint 限制）。
   */
  async beginScheduled(name) {
    state.pendingScheduled = Math.max(0, state.pendingScheduled - 1);
    state.suspended = true;
    state.cancelled = false;
    if (!state.suspendedSince) state.suspendedSince = Date.now();
    if (state.manualWaiting > 0) {
      emit(`等待手动批量任务停到任务边界…`, "warning");
    }
    await sleep(YIELD_WINDOW_MS);
    state.scheduledRunning = name || "定时任务";
    emit(`定时任务「${state.scheduledRunning}」开始，优先执行`, "warning");
    return true;
  },

  /** 一整轮定时任务结束（异常也要调用）：若后面没有排队的定时任务，放行手动任务 */
  endScheduled() {
    const name = state.scheduledRunning;
    state.scheduledRunning = null;
    let resumed = 0;
    if (state.pendingScheduled === 0) {
      state.suspended = false;
      state.suspendedSince = 0;
      resumed = resumeWaiters();
    }
    if (name) {
      emit(
        `定时任务「${name}」执行完毕${resumed ? `，${resumed} 个手动批量任务恢复执行` : ""}`,
        "success",
      );
    }
    // 定时任务全空：放行「等定时任务结束再开始」的手动任务
    if (!state.suspended && !state.scheduledRunning && state.pendingScheduled === 0) {
      const idle = state.idleWaiters;
      state.idleWaiters = [];
      idle.forEach((resolve) => resolve("idle"));
    }
    return resumed;
  },

  /**
   * 手动任务准备开跑时调用：定时任务在跑或在排队就等它整轮结束。
   * @param {string} [reason]
   * @returns {Promise<boolean>} true 可以开始，false 被用户停止
   */
  async waitIdle(reason = "") {
    if (!state.suspended && !state.scheduledRunning) {
      state.cancelled = false;
      return true;
    }
    if (state.cancelled) return false;
    state.manualWaiting += 1;
    if (state.manualWaiting === 1) {
      emit(
        `手动批量任务${reason ? `（${reason}）` : ""}排队等待：定时任务「${
          state.scheduledRunning || "已排队"
        }」优先执行`,
        "warning",
      );
    }
    const result = await new Promise((resolve) => {
      state.idleWaiters.push(resolve);
    });
    if (result !== "idle") return false;
    return !state.cancelled;
  },

  /**
   * 任务边界检查点。
   * - 没有定时任务让位需求：立即继续
   * - 定时任务自己正在执行：立即继续（否则会自己把自己锁死）
   * - 手动任务遇到让位信号：挂起，等定时任务整轮结束
   * @param {string} [reason] 日志里显示的位置
   * @returns {Promise<boolean>} true 继续执行，false 表示被用户停止
   */
  async checkpoint(reason = "") {
    if (!state.suspended) {
      state.cancelled = false;
      return true;
    }
    if (state.scheduledRunning) return true;
    if (state.cancelled) return false;
    state.manualWaiting += 1;
    if (state.manualWaiting === 1) {
      emit(
        `手动批量任务暂停${reason ? `（${reason}）` : ""}，等定时任务跑完自动继续`,
        "warning",
      );
    }
    const result = await new Promise((resolve) => {
      state.waiters.push(resolve);
    });
    if (result !== "resume") return false;
    return !state.cancelled;
  },

  /** 用户主动停止：把挂起的手动任务也放掉，避免一直卡着 */
  cancelWaits() {
    state.cancelled = true;
    resumeWaiters();
    const idle = state.idleWaiters;
    state.idleWaiters = [];
    idle.forEach((resolve) => resolve("cancel"));
  },

  /** 仅供调试/诊断 */
  snapshot() {
    return {
      suspended: state.suspended,
      scheduledRunning: state.scheduledRunning,
      pendingScheduled: state.pendingScheduled,
      manualWaiting: state.manualWaiting,
      suspendedMs: state.suspendedSince ? Date.now() - state.suspendedSince : 0,
    };
  },
};

export default taskArbiter;
