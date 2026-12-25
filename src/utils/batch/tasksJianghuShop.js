import { runWithDailyTaskLock } from "@/utils/dailyTaskState";
import { formatRewardNames } from "@/utils/itemNames";
import { logInfo } from "@/utils/frontendLog";

/**
 * 周活动 · 黑市周的两个限时商店
 *
 * 江湖黑市（activityId 9）和 金砖商店（activityId 5）都不是日常黑市，
 * 而是「限时活动」activity 数组里 type = 4 的独立商店。
 *
 * 协议来自 2026-12-25 实机抓包（本地 /webgame 页面 + ws-trace 录制）：
 *   activity_get {}                                            → activity.activity[].data.goodsList
 *   activity_buystoregoods { activityId, goodsIndex, buyNum }   → activity_storenotify
 *   购买记录：activity.myStoreInfo[activityId].complete[goodsIndex]
 *
 * 关键点：
 * - 购买用 **goodsIndex**（goodsList 下标，从 0 开始），不是 goodsId
 * - goodsList 每项有 title / price（金砖）/ limit（限购）/ rewardList
 */

/** 江湖黑市活动 id（限时活动数组里的 id，非日期实例 id） */
export const JIANGHU_SHOP_ACTIVITY_ID = 9;
/** 金砖商店（黑市周的免费金砖回馈所在商店）活动 id */
export const GOLD_SHOP_ACTIVITY_ID = 5;

/** 江湖黑市采购清单 / 预算的本地存储 key */
export const JIANGHU_SHOP_PLAN_KEY = "xyzw.jianghuShopPlan";

const ACTION_DELAY_MS = 800;

function shortError(error) {
  return String(error?.message || error).replace(
    /^服务器错误:\s*\d+\s*-\s*/,
    "",
  );
}

/** 读取本地保存的江湖黑市采购方案 */
export function loadJianghuShopPlan() {
  try {
    const raw = localStorage.getItem(JIANGHU_SHOP_PLAN_KEY);
    if (!raw) return { budget: 0, items: [] };
    const parsed = JSON.parse(raw);
    return {
      budget: Math.max(0, Math.floor(Number(parsed?.budget) || 0)),
      items: Array.isArray(parsed?.items) ? parsed.items.map(Boolean) : [],
    };
  } catch {
    return { budget: 0, items: [] };
  }
}

/** 保存江湖黑市采购方案 */
export function saveJianghuShopPlan(plan) {
  try {
    localStorage.setItem(
      JIANGHU_SHOP_PLAN_KEY,
      JSON.stringify({
        budget: Math.max(0, Math.floor(Number(plan?.budget) || 0)),
        items: Array.isArray(plan?.items) ? plan.items.map(Boolean) : [],
      }),
    );
    return true;
  } catch {
    return false;
  }
}

/** 从 activity_get 回执里按活动 id 取商店 */
export function pickActivityShop(activityResp, activityId) {
  const container = activityResp?.activity || {};
  const list = Array.isArray(container.activity) ? container.activity : [];
  const act = list.find((item) => Number(item?.id) === Number(activityId));
  if (!act) return null;
  const goods = Array.isArray(act?.data?.goodsList) ? act.data.goodsList : [];
  const complete =
    container?.myStoreInfo?.[String(activityId)]?.complete || {};
  return {
    activity: act,
    goods,
    bought: complete,
    openTime: act?.openTime || act?.data?.openTime || "",
    endTime: act?.endTime || act?.data?.endTime || "",
  };
}

/** 从 activity_get 回执里挑出江湖黑市 */
export function pickJianghuShop(activityResp) {
  return pickActivityShop(activityResp, JIANGHU_SHOP_ACTIVITY_ID);
}

/** 该商店当前是否在开卖期内 */
export function isShopOpen(shop, now = new Date()) {
  const start = shop?.openTime ? new Date(shop.openTime) : null;
  const end = shop?.endTime ? new Date(shop.endTime) : null;
  if (start && Number.isFinite(start.getTime()) && now < start) return false;
  if (end && Number.isFinite(end.getTime()) && now > end) return false;
  return true;
}

/**
 * 从 activity_get 回执里整理出「周活动进度」。
 *
 * 进度数值来源（抓包确认）：
 *   myTotalInfo[活动id].num      —— 累计类进度（如金砖达标 11：num=已消耗金砖）
 *   myMonthInfo[活动id].num      —— 月度类活动进度
 *   myStoreInfo[活动id].complete —— 商店已购（江湖黑市 9 / 金砖商店 5）
 *   .complete                    —— 已领取的档位
 * data.rewards[].num 是档位门槛，用于算「下一档还差多少」。
 */
export function collectWeeklyProgress(activityResp) {
  const container = activityResp?.activity || {};
  const list = Array.isArray(container.activity) ? container.activity : [];
  const totalInfo = container.myTotalInfo || {};
  const monthInfo = container.myMonthInfo || {};
  const storeInfo = container.myStoreInfo || {};
  const rows = [];

  for (const act of list) {
    const id = Number(act?.id);
    const data = act?.data || {};
    const info = totalInfo[String(id)] || monthInfo[String(id)] || {};
    const rewards = Array.isArray(data.rewards) ? data.rewards : [];
    const thresholds = rewards
      .map((item) => Number(item?.num))
      .filter((num) => Number.isFinite(num) && num > 0)
      .sort((a, b) => a - b);
    // 活动自身也可能带累计值（不同周的活动字段不完全一样）
    const rawNum = [
      info.num,
      data.num,
      data.total,
      data.progress,
      data.value,
      data.totalNum,
    ].find((value) => Number.isFinite(Number(value)));
    const complete = info.complete || {};
    const claimedTiers = Object.keys(complete).length;
    const progress =
      rawNum === undefined || rawNum === null ? null : Number(rawNum);
    const goods = Array.isArray(data.goodsList) ? data.goodsList : [];
    const storeRecords = storeInfo[String(id)]?.complete || {};
    const storeBought = Object.values(storeRecords).reduce(
      (sum, value) => sum + (Number(value) || 0),
      0,
    );

    let kind = "other";
    if (goods.length) kind = "shop";
    else if (thresholds.length) kind = "progress";

    // 逐档状态：已领（complete 里按下标或按门槛值都能命中）/ 已达标未领 / 未达标
    const tiers = thresholds.map((num, index) => {
      const claimed =
        complete[String(index)] !== undefined ||
        complete[String(num)] !== undefined ||
        complete[index] !== undefined;
      return {
        num,
        index,
        claimed,
        reached: progress === null ? null : progress >= num,
        rewards: rewards.find((item) => Number(item?.num) === num)
          ?.rewardList,
      };
    });
    const highestReached = tiers.filter((tier) => tier.reached).length;
    const highestClaimed = tiers.filter((tier) => tier.claimed).length;

    rows.push({
      id,
      name: act?.name || `活动${id}`,
      type: act?.type,
      kind,
      progress,
      thresholds,
      tiers,
      highestReached,
      highestClaimed,
      nextTier:
        progress === null
          ? null
          : (thresholds.find((item) => item > progress) ?? null),
      claimedTiers,
      totalTiers: thresholds.length,
      goodsCount: goods.length,
      storeBought,
      openTime: act?.openTime || act?.data?.openTime || "",
      endTime: act?.endTime || act?.data?.endTime || "",
    });
  }

  return rows;
}

/** 进度文案，例如「750 / 下一档 1000（还差 250）」 */
export function formatProgressRow(row) {
  if (row.kind === "shop") {
    return `已购 ${row.storeBought} 件 / 在售 ${row.goodsCount} 件`;
  }
  if (row.kind === "progress") {
    const current = row.progress === null ? "未知" : row.progress;
    const tail = `最高已达第 ${row.highestReached}/${row.totalTiers} 档 · 已领 ${row.highestClaimed} 档`;
    if (row.nextTier === null || row.nextTier === undefined) {
      return `${current}（已达最高档）· ${tail}`;
    }
    const gap =
      row.progress === null ? "" : `（还差 ${row.nextTier - row.progress}）`;
    return `${current} / 下一档 ${row.nextTier}${gap} · ${tail}`;
  }
  return `已领 ${row.claimedTiers} 档`;
}

/**
 * 创建江湖黑市 / 金砖商店任务执行器
 * @param {object} deps 批量任务依赖（与其它 tasks 模块一致）
 */
export function createTasksJianghuShop(deps) {
  const {
    selectedTokens,
    tokens,
    tokenStatus,
    isRunning,
    shouldStop,
    ensureConnection,
    releaseConnectionSlot,
    tokenStore,
    addLog,
    currentRunningTokenId,
  } = deps;

  /**
   * 只读：拉取某个账号的江湖黑市清单（给界面展示用，不买任何东西）
   * @param {string} tokenId
   */
  const loadJianghuShopInfo = async (tokenId) => {
    if (!tokenId) return null;
    let ownsSlot = false;
    try {
      await ensureConnection(tokenId, 2, (owned) => {
        ownsSlot = owned;
      });
      const resp = await tokenStore.sendMessageWithPromise(
        tokenId,
        "activity_get",
        {},
        15000,
      );
      const shop = pickJianghuShop(resp);
      if (!shop) return null;
      const goldShop = pickActivityShop(resp, GOLD_SHOP_ACTIVITY_ID);
      return {
        goods: shop.goods,
        bought: shop.bought,
        openTime: shop.openTime,
        endTime: shop.endTime,
        open: isShopOpen(shop),
        diamond: Number(
          tokenStore.gameData?.roleInfo?.role?.diamond ?? -1,
        ),
        goldGoods: goldShop?.goods || [],
        goldBought: goldShop?.bought || {},
      };
    } catch {
      return null;
    } finally {
      if (ownsSlot) releaseConnectionSlot();
    }
  };

  /**
   * 通用限时商店采购
   * @param {object} config
   * @param {number} config.activityId 活动 id
   * @param {string} config.label 日志里的商店名
   * @param {number} config.budgetLimit 本次最多花多少金砖
   * @param {boolean[]} config.itemFlags 勾选下标
   * @param {boolean} config.freeOnly 只买 0 金砖商品
   */
  const runShopTask = async (config) => {
    const { activityId, label, budgetLimit, itemFlags, freeOnly } = config;
    if (isRunning.value || selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      currentRunningTokenId.value = tokenId;
      const token = tokens.value.find((t) => t.id === tokenId);
      const name = token?.name || tokenId;
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${name}: ${text}`,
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

          let shop;
          try {
            const resp = await send("activity_get", {});
            shop = pickActivityShop(resp, activityId);
          } catch (error) {
            log(`读取限时活动失败：${shortError(error)}`, "error");
            return;
          }
          if (!shop) {
            log(`当前没有「${label}」活动`, "warning");
            return;
          }
          if (!isShopOpen(shop)) {
            log(`「${label}」不在开卖时间内`, "warning");
            return;
          }
          if (shop.goods.length === 0) {
            log(`「${label}」商品表为空`, "warning");
            return;
          }

          let diamond = Number(
            tokenStore.gameData?.roleInfo?.role?.diamond ?? -1,
          );
          let spent = 0;
          let boughtCount = 0;

          logInfo("jianghu-shop-state", {
            tokenId,
            name,
            activityId,
            goodsCount: shop.goods.length,
            bought: JSON.stringify(shop.bought || {}).slice(0, 300),
            diamond,
            open: isShopOpen(shop),
            openTime: shop.openTime,
            endTime: shop.endTime,
          });

          for (let index = 0; index < shop.goods.length; index++) {
            if (shouldStop.value) break;
            const goods = shop.goods[index] || {};
            const price = Math.max(0, Number(goods.price) || 0);
            // 只买免费的商店：跳过所有付费商品
            if (freeOnly && price > 0) continue;
            // 未勾选的跳过；清单为空时默认只买免费项
            const checked = itemFlags.length
              ? Boolean(itemFlags[index])
              : price === 0;
            if (!checked) continue;

            const limit = Math.max(1, Number(goods.limit) || 1);
            const already = Number(shop.bought?.[String(index)] || 0);
            let remain = limit - already;
            if (remain <= 0) continue;

            if (price > 0) {
              const budgetLeft = budgetLimit - spent;
              const affordableByBudget = Math.floor(budgetLeft / price);
              if (affordableByBudget <= 0) {
                log(
                  `${goods.title || `商品${index}`} 需要 ${price} 金砖，预算已用完，跳过`,
                  "warning",
                );
                continue;
              }
              remain = Math.min(remain, affordableByBudget);
              if (diamond >= 0) {
                const affordableByDiamond = Math.floor(diamond / price);
                if (affordableByDiamond <= 0) {
                  log(
                    `${goods.title || `商品${index}`} 需要 ${price} 金砖，金砖不足，跳过`,
                    "warning",
                  );
                  continue;
                }
                remain = Math.min(remain, affordableByDiamond);
              }
            }

            if (remain <= 0) continue;

            const title = goods.title || `商品${index}`;
            try {
              const res = await send("activity_buystoregoods", {
                activityId,
                goodsIndex: index,
                buyNum: remain,
              });
              const rewardText =
                formatRewardNames(
                  res?.activity?.rewardList ||
                    res?.rewardList ||
                    goods.rewardList,
                ) || "无奖励返回";
              log(
                `购买 ${title} ×${remain}（${price === 0 ? "免费" : `${price * remain} 金砖`}）：${rewardText}`,
                "success",
              );
              logInfo("jianghu-buy-ok", {
                tokenId,
                name,
                activityId,
                index,
                buyNum: remain,
                price,
                res: JSON.stringify(res ?? null).slice(0, 600),
              });
              if (price > 0) {
                spent += price * remain;
                if (diamond >= 0) diamond -= price * remain;
              }
              boughtCount += 1;
              shop.bought[String(index)] = already + remain;
            } catch (error) {
              const msg = shortError(error);
              logInfo("jianghu-buy-fail", {
                tokenId,
                name,
                activityId,
                index,
                title,
                buyNum: remain,
                price,
                msg,
              });
              log(`购买 ${title} 失败：${msg}`, "warning");
            }
            await sleep(ACTION_DELAY_MS);
          }

          if (boughtCount === 0) {
            log(`「${label}」本次没有可买的商品（已领过或未勾选）`);
          } else {
            log(
              `「${label}」完成，共 ${boughtCount} 项，花费 ${spent} 金砖`,
              "success",
            );
          }
        });
      } catch (error) {
        log(`执行失败：${shortError(error)}`, "error");
      } finally {
        if (ownsSlot) {
          try {
            releaseConnectionSlot();
          } catch {
            /* ignore */
          }
        }
        tokenStatus.value[tokenId] = "done";
      }
    });

    try {
      await Promise.all(taskPromises);
    } finally {
      isRunning.value = false;
      currentRunningTokenId.value = null;
    }
  };

  /**
   * 江湖黑市采购（周活动 · 黑市周）
   * @param {object} [options]
   * @param {number} [options.budget] 本次最多花多少金砖（0 = 只买免费的）
   * @param {boolean[]} [options.items] 勾选哪些下标要买
   */
  const batchJianghuShop = async (options = {}) => {
    const plan = loadJianghuShopPlan();
    const budgetLimit = Math.max(
      0,
      Math.floor(Number(options.budget ?? plan.budget) || 0),
    );
    const itemFlags = Array.isArray(options.items)
      ? options.items
      : plan.items;
    await runShopTask({
      activityId: JIANGHU_SHOP_ACTIVITY_ID,
      label: "江湖黑市",
      budgetLimit,
      itemFlags,
      freeOnly: false,
    });
  };

  /** 金砖商店：只领 0 金砖的免费回馈，付费礼包一律不碰 */
  const batchGoldShopFree = async () => {
    await runShopTask({
      activityId: GOLD_SHOP_ACTIVITY_ID,
      label: "金砖商店",
      budgetLimit: 0,
      itemFlags: [],
      freeOnly: true,
    });
  };

  /**
   * 周活动限时商店：把当前所有「商店类活动」里的 0 金砖资源全部领掉。
   *
   * 三周轮换的限时商店活动 id 各不相同（黑市周是金砖商店 5，
   * 宝箱周送宝箱/白玉、招募周送招募令，id 都不一样），所以不能写死，
   * 而是遍历 activity_get 里所有带 goodsList 的活动，只买 price = 0 的。
   * 付费商品在代码层直接跳过，不做任何兜底购买。
   */
  const batchWeeklyFreeShop = async () => {
    if (isRunning.value || selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;
    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      currentRunningTokenId.value = tokenId;
      const token = tokens.value.find((t) => t.id === tokenId);
      const name = token?.name || tokenId;
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${name}: ${text}`,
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

          let resp;
          try {
            resp = await send("activity_get", {});
          } catch (error) {
            log(`读取限时活动失败：${shortError(error)}`, "error");
            return;
          }

          const container = resp?.activity || {};
          const list = Array.isArray(container.activity)
            ? container.activity
            : [];
          const shops = list.filter(
            (act) =>
              Array.isArray(act?.data?.goodsList) &&
              act.data.goodsList.length > 0,
          );
          if (shops.length === 0) {
            log("当前没有可领取的限时商店", "warning");
            return;
          }

          let totalItems = 0;
          for (const act of shops) {
            if (shouldStop.value) break;
            const activityId = Number(act.id);
            const shopName = act?.name || `活动${activityId}`;
            const shop = pickActivityShop(resp, activityId);
            if (!shop || !isShopOpen(shop)) continue;

            for (let index = 0; index < shop.goods.length; index++) {
              const goods = shop.goods[index] || {};
              if (Math.max(0, Number(goods.price) || 0) > 0) continue;
              const limit = Math.max(1, Number(goods.limit) || 1);
              const already = Number(shop.bought?.[String(index)] || 0);
              const remain = limit - already;
              if (remain <= 0) continue;

              const title = goods.title || `商品${index}`;
              try {
                const res = await send("activity_buystoregoods", {
                  activityId,
                  goodsIndex: index,
                  buyNum: remain,
                });
                const rewardText =
                  formatRewardNames(
                    res?.activity?.rewardList ||
                      res?.rewardList ||
                      goods.rewardList,
                  ) || "无奖励返回";
                log(`领取 ${shopName} · ${title} ×${remain}：${rewardText}`, "success");
                logInfo("free-shop-ok", {
                  tokenId,
                  name,
                  activityId,
                  index,
                  buyNum: remain,
                  res: JSON.stringify(res ?? null).slice(0, 400),
                });
                totalItems += 1;
              } catch (error) {
                const msg = shortError(error);
                logInfo("free-shop-fail", {
                  tokenId,
                  name,
                  activityId,
                  index,
                  title,
                  msg,
                });
                log(`领取 ${shopName} · ${title} 失败：${msg}`, "warning");
              }
              await sleep(ACTION_DELAY_MS);
            }
          }

          log(
            totalItems > 0
              ? `限时商店免费资源领取完成，共 ${totalItems} 项`
              : "限时商店今天没有可领的免费资源（已领过）",
            totalItems > 0 ? "success" : "info",
          );
        });
      } catch (error) {
        log(`执行失败：${shortError(error)}`, "error");
      } finally {
        if (ownsSlot) {
          try {
            releaseConnectionSlot();
          } catch {
            /* ignore */
          }
        }
        tokenStatus.value[tokenId] = "done";
      }
    });

    try {
      await Promise.all(taskPromises);
    } finally {
      isRunning.value = false;
      currentRunningTokenId.value = null;
    }
  };

  /** 只读：读取周活动进度（各活动累计值 / 下一档 / 已领档位 / 商店已购） */
  const loadWeeklyProgress = async (tokenId) => {
    if (!tokenId) return [];
    let ownsSlot = false;
    try {
      await ensureConnection(tokenId, 2, (owned) => {
        ownsSlot = owned;
      });
      const resp = await tokenStore.sendMessageWithPromise(
        tokenId,
        "activity_get",
        {},
        15000,
      );
      return collectWeeklyProgress(resp);
    } catch {
      return [];
    } finally {
      if (ownsSlot) releaseConnectionSlot();
    }
  };

  return {
    batchJianghuShop,
    batchGoldShopFree,
    batchWeeklyFreeShop,
    loadJianghuShopInfo,
    loadWeeklyProgress,
  };
}
