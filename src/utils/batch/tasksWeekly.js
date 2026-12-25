import {
  getClaimablePointRewards,
  loadDailyTaskConfig,
  runWithDailyTaskLock,
} from "@/utils/dailyTaskState";
import { formatRewardNames } from "@/utils/itemNames";

/**
 * 周活动一键执行
 *
 * 只做「每周刷新一次」的领取动作，不消耗任何付费资源：
 *   1. 周常任务积分奖励  task_claimweekreward { rewardId }
 *      —— 奖励档位来自官方配置 WeekLimitConf，是否可领看服务器 dailyTask.weekPoint / weekReward
 *   2. 活动签到          activity_claimsignreward { activityId, patchDay: 0 }
 *      —— activityId = 当前活动 id 前缀 + 5（协议见 tasksActivity.js）
 *   3. 通行证（军需）    activity_warorderget → activity_warordertaskclaim { actId, missionId }
 *                        → activity_warorderrewardclaim { actId }
 *
 * 这些动作都是「能领就领，领不到说明本周已经做过」，业务拒绝不计失败。
 * 抽奖、购买之类会消耗资源的步骤刻意不放在这里。
 */

/** 活动签到 id 的类型后缀（抓包：2612115） */
const SIGN_ACTIVITY_SUFFIX = "5";

/** 每步之间的间隔，避免同一账号短时间连发被限流 */
const ACTION_DELAY_MS = 800;

/** 通行证任务 id 的有效后缀（末三位）：实测 101~105、140~146 才真实存在 */
const MISSION_SUFFIX_MAX = 146;
const MISSION_SUFFIX_GAP_START = 106;
const MISSION_SUFFIX_GAP_END = 139;

/** 「已经领过 / 没有可领」类回执，不算失败 */
const BENIGN_PATTERN = /领取过|已领取|已领|没有可领取|暂无可领|不存在|已用完/;

function isValidMission(missionId) {
  const suffix = Number(missionId) % 1000;
  if (suffix > MISSION_SUFFIX_MAX) return false;
  if (suffix >= MISSION_SUFFIX_GAP_START && suffix <= MISSION_SUFFIX_GAP_END) {
    return false;
  }
  return true;
}

function shortError(error) {
  return String(error?.message || error).replace(
    /^服务器错误:\s*\d+\s*-\s*/,
    "",
  );
}

/** 三个步骤的默认开关：全部打开（都是纯领取，不花资源） */
export const WEEKLY_OPTION_DEFAULTS = {
  weekTaskReward: true,
  activitySign: true,
  warOrder: true,
};

/**
 * 创建周活动任务执行器
 * @param {object} deps 批量任务依赖（与其它 tasks 模块一致）
 */
export function createTasksWeekly(deps) {
  const {
    selectedTokens,
    tokens,
    tokenStatus,
    isRunning,
    shouldStop,
    ensureConnection,
    releaseConnectionSlot,
    connectionQueue,
    batchSettings,
    tokenStore,
    addLog,
    message,
    currentRunningTokenId,
  } = deps;

  /**
   * 一键周活动
   * @param {object} options 步骤开关，见 WEEKLY_OPTION_DEFAULTS
   * @returns {Promise<void>}
   */
  const batchWeeklyAll = async (options = {}) => {
    if (isRunning.value || selectedTokens.value.length === 0) return;
    const { weekTaskReward, activitySign, warOrder } = {
      ...WEEKLY_OPTION_DEFAULTS,
      ...options,
    };
    if (!weekTaskReward && !activitySign && !warOrder) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: "周活动：没有勾选任何步骤，已取消",
        type: "warning",
      });
      return;
    }

    isRunning.value = true;
    shouldStop.value = false;
    const label = "周活动";
    const total = selectedTokens.value.length;
    let completedAccounts = 0;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      currentRunningTokenId.value = tokenId;
      const token = tokens.value.find((t) => t.id === tokenId);
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId}: ${text}`,
          type,
        });

      let ownsSlot = false;
      try {
        await runWithDailyTaskLock(tokenId, async () => {
          await ensureConnection(tokenId, 2, (owned) => {
            ownsSlot = owned;
          });

          const send = (cmd, params = {}, timeout = 12000) =>
            tokenStore.sendMessageWithPromise(tokenId, cmd, params, timeout);
          const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

          let rewardCount = 0;
          const noteReward = (tag, reward) => {
            const text = formatRewardNames(reward);
            if (text && text !== "无") {
              rewardCount += 1;
              log(`${tag}：${text}`, "success");
            } else {
              log(`${tag}：无奖励返回`);
            }
          };

          // 活动 id 在整期活动内固定，签到 id = 活动 id 前缀 + 5
          let warOrderActId = 0;
          if (activitySign || warOrder) {
            try {
              const act = await send("activity_get", {});
              const ids = Object.keys(
                act?.activity?.warOrderActivityInfo || {},
              ).map(Number);
              warOrderActId = ids.sort((a, b) => b - a)[0] || 0;
            } catch (error) {
              log(`读取活动列表失败：${shortError(error)}`, "warning");
              warOrderActId = 0;
            }
          }

          // 1) 周常任务积分奖励
          if (weekTaskReward) {
            try {
              const roleResp = await tokenStore.sendGetRoleInfo(
                tokenId,
                {},
                2,
              );
              const daily = roleResp?.role?.dailyTask;
              const config = await loadDailyTaskConfig(tokenStore, tokenId);
              const rewardIds = getClaimablePointRewards(
                daily,
                config.weeklyRewards,
                true,
              );
              log(
                `周常积分 ${
                  Number(daily?.weekPoint) || 0
                } 分，可领档位 ${rewardIds.length} 个（${
                  rewardIds.join("/") || "无"
                }）`,
              );
              for (const rewardId of rewardIds) {
                if (shouldStop.value) break;
                try {
                  const res = await send("task_claimweekreward", { rewardId });
                  noteReward(`周常奖励 ${rewardId}`, res?.reward);
                } catch (error) {
                  const text = shortError(error);
                  log(
                    BENIGN_PATTERN.test(text)
                      ? `周常奖励 ${rewardId}：本周已领（${text}）`
                      : `周常奖励 ${rewardId} 跳过：${text}`,
                    BENIGN_PATTERN.test(text) ? "info" : "warning",
                  );
                }
                await sleep(ACTION_DELAY_MS);
              }
            } catch (error) {
              log(`周常任务奖励失败：${shortError(error)}`, "warning");
            }
          }

          // 2) 活动签到（活动按周轮换，签到奖励每周重置）
          if (activitySign && !shouldStop.value) {
            const prefix = warOrderActId
              ? String(warOrderActId).slice(0, -1)
              : "";
            if (!prefix) {
              log("活动签到：当前没有进行中的活动，跳过", "warning");
            } else {
              const activityId = Number(`${prefix}${SIGN_ACTIVITY_SUFFIX}`);
              try {
                const res = await send("activity_claimsignreward", {
                  activityId,
                  patchDay: 0,
                });
                noteReward("活动签到", res?.reward);
              } catch (error) {
                const text = shortError(error);
                log(
                  BENIGN_PATTERN.test(text)
                    ? `活动签到：今日已领（${text}）`
                    : `活动签到跳过：${text}`,
                  BENIGN_PATTERN.test(text) ? "info" : "warning",
                );
              }
            }
            await sleep(ACTION_DELAY_MS);
          }

          // 3) 通行证（军需）任务 + 通行证奖励
          if (warOrder && !shouldStop.value) {
            if (!warOrderActId) {
              log("通行证：当前没有进行中的活动，跳过", "warning");
            } else {
              const actId = warOrderActId;
              try {
                const info = await send("activity_warorderget", { actId });
                const act =
                  info?.activity?.warOrderActivityInfo?.[actId] || {};
                const complete = act.complete || {};
                const claimed = act.taskClaimed || {};
                const allMissions = Object.keys(complete).filter(
                  (missionId) =>
                    (Number(complete[missionId]) || 0) > 0 && !claimed[missionId],
                );
                const missions = allMissions.filter((missionId) =>
                  isValidMission(missionId),
                );
                log(
                  `通行证 ${actId}：可领任务 ${missions.length} 个（进度 >0 且未领）`,
                );
                for (const missionId of missions) {
                  if (shouldStop.value) break;
                  try {
                    const res = await send("activity_warordertaskclaim", {
                      actId,
                      missionId: Number(missionId),
                    });
                    noteReward(`通行证任务 ${missionId}`, res?.reward);
                  } catch (error) {
                    log(`通行证任务 ${missionId} 跳过：${shortError(error)}`);
                  }
                  await sleep(ACTION_DELAY_MS);
                }

                try {
                  const res = await send("activity_warorderrewardclaim", {
                    actId,
                  });
                  noteReward("通行证奖励", res?.reward);
                } catch (error) {
                  const text = shortError(error);
                  log(
                    BENIGN_PATTERN.test(text)
                      ? `通行证奖励：暂无可领（${text}）`
                      : `通行证奖励跳过：${text}`,
                    BENIGN_PATTERN.test(text) ? "info" : "warning",
                  );
                }
              } catch (error) {
                log(`通行证处理失败：${shortError(error)}`, "warning");
              }
            }
          }

          tokenStatus.value[tokenId] = "completed";
          completedAccounts += 1;
          log(
            rewardCount
              ? `完成：共领到 ${rewardCount} 项奖励`
              : "完成：本周没有可领奖励",
            rewardCount ? "success" : "warning",
          );
        });
      } catch (error) {
        tokenStatus.value[tokenId] = error.interrupted ? "stopped" : "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId} ${label}失败: ${shortError(error)}`,
          type: error.interrupted ? "warning" : "error",
        });
      } finally {
        if (ownsSlot) {
          try {
            tokenStore.closeWebSocketConnection(tokenId);
          } finally {
            releaseConnectionSlot(tokenId);
          }
        }
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId} 连接清理结束 (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    try {
      await Promise.all(taskPromises);
    } finally {
      isRunning.value = false;
      currentRunningTokenId.value = null;
    }
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `批量${label}结束：${completedAccounts}/${total} 个账号完成`,
      type: completedAccounts === total ? "success" : "warning",
    });
    message.success(`批量${label}结束`);
  };

  return { batchWeeklyAll };
}
