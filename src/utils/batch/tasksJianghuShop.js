import { runWithDailyTaskLock } from "@/utils/dailyTaskState";
import { formatRewardNames } from "@/utils/itemNames";
import { logInfo } from "@/utils/frontendLog";

/**
 * 周活动 · 黑市周 · 江湖黑市采购
 *
 * 江湖黑市不是日常黑市（黑市商店 / 采购清单走的是 store_purchase / store_*），
 * 它是「限时活动」里的独立商店：activity_get 的 activity 数组里 id = 9、type = 4。
 *
 * 协议来自 2026-12-25 实机抓包（本地 /webgame 页面 + ws-trace 录制）：
 *   activity_get {}                                     → activity.activity[].data.goodsList
 *   activity_buystoregoods { activityId, goodsIndex, buyNum }  → activity_storenotify
 *   activity_storenotify                                → activity.myStoreInfo[activityId].complete
 *
 * 关键点：
 * - 购买用 **goodsIndex**（goodsList 下标，从 0 开始），不是 goodsId
 * - 已购数量在 activity.myStoreInfo["9"].complete[goodsIndex]
 * - goodsList 每项有 title / price（金砖）/ limit（限购）/ rewardList
 */

/** 江湖黑市活动 id（限时活动数组里的 id，非日期实例 id） */
export const JIANGHU_SHOP_ACTIVITY_ID = 9;

/** 采购清单 / 预算的本地存储 key */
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

/** 从 activity_get 回执里挑出江湖黑市 */
export function pickJianghuShop(activityResp) {
  const container = activityResp?.activity || {};
  const list = Array.isArray(container.activity) ? container.activity : [];
  const act = list.find(
    (item) => Number(item?.id) === JIANGHU_SHOP_ACTIVITY_ID,
  );
  if (!act) return null;
  const goods = Array.isArray(act?.data?.goodsList) ? act.data.goodsList : [];
  const complete =
    container?.myStoreInfo?.[String(JIANGHU_SHOP_ACTIVITY_ID)]?.complete || {};
  return {
    activity: act,
    goods,
    bought: complete,
    openTime: act?.openTime || act?.data?.openTime || "",
    endTime: act?.endTime || act?.data?.endTime || "",
  };
}

/** 该商店当前是否在开卖期内 */
export function isJianghuShopOpen(shop, now = new Date()) {
  const start = shop?.openTime ? new Date(shop.openTime) : null;
  const end = shop?.endTime ? new Date(shop.endTime) : null;
  if (start && Number.isFinite(start.getTime()) && now < start) return false;
  if (end && Number.isFinite(end.getTime()) && now > end) return false;
  return true;
}

/**
 * 创建江湖黑市任务执行器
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
      return {
        goods: shop.goods,
        bought: shop.bought,
        openTime: shop.openTime,
        endTime: shop.endTime,
        open: isJianghuShopOpen(shop),
        diamond: Number(
          tokenStore.gameData?.roleInfo?.role?.diamond ?? -1,
        ),
      };
    } catch {
      return null;
    } finally {
      if (ownsSlot) releaseConnectionSlot();
    }
  };

  /**
   * 江湖黑市采购（周活动 · 黑市周）
   * @param {object} [options]
   * @param {number} [options.budget] 本次最多花多少金砖（0 = 只买免费的）
   * @param {boolean[]} [options.items] 勾选哪些下标要买
   */
  const batchJianghuShop = async (options = {}) => {
    if (isRunning.value || selectedTokens.value.length === 0) return;
    const plan = loadJianghuShopPlan();
    const budgetLimit = Math.max(
      0,
      Math.floor(Number(options.budget ?? plan.budget) || 0),
    );
    const itemFlags = Array.isArray(options.items)
      ? options.items
      : plan.items;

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
            shop = pickJianghuShop(resp);
          } catch (error) {
            log(`读取限时活动失败：${shortError(error)}`, "error");
            return;
          }
          if (!shop) {
            log("当前没有江湖黑市活动", "warning");
            return;
          }
          if (!isJianghuShopOpen(shop)) {
            log("江湖黑市不在开卖时间内", "warning");
            return;
          }
          if (shop.goods.length === 0) {
            log("江湖黑市商品表为空", "warning");
            return;
          }

          let diamond = Number(
            tokenStore.gameData?.roleInfo?.role?.diamond ?? -1,
          );
          logInfo("jianghu-shop-state", {
            tokenId,
            name,
            goodsCount: shop.goods.length,
            bought: JSON.stringify(shop.bought || {}).slice(0, 300),
            diamond,
            open: isJianghuShopOpen(shop),
            openTime: shop.openTime,
            endTime: shop.endTime,
          });
          let spent = 0;
          let boughtCount = 0;

          for (let index = 0; index < shop.goods.length; index++) {
            if (shouldStop.value) break;
            const goods = shop.goods[index] || {};
            // 未勾选的跳过；清单为空时默认只买免费项
            const checked = itemFlags.length
              ? Boolean(itemFlags[index])
              : Number(goods.price) === 0;
            if (!checked) continue;

            const limit = Math.max(1, Number(goods.limit) || 1);
            const already = Number(shop.bought?.[String(index)] || 0);
            let remain = limit - already;
            if (remain <= 0) continue;

            const price = Math.max(0, Number(goods.price) || 0);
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
                activityId: JIANGHU_SHOP_ACTIVITY_ID,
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
                index,
                title,
                buyNum: remain,
                price,
                msg,
              });
              // 已达限购 / 售罄 属正常结果，不当错误刷屏
              log(`购买 ${title} 失败：${msg}`, "warning");
            }
            await sleep(ACTION_DELAY_MS);
          }

          if (boughtCount === 0) {
            log("江湖黑市本次没有可买的商品（清单未勾选或已达限购）");
          } else {
            log(
              `江湖黑市采购完成，共 ${boughtCount} 项，花费 ${spent} 金砖`,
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

  return { batchJianghuShop, loadJianghuShopInfo };
}
