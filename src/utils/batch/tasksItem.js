import { PEACH_TASKS } from "@/utils/PeachTaskIds";
import {
  bookErrorCode,
  describeBookError,
  isBookBatchUnsupported,
  isBookCapped,
} from "@/utils/bookUpgrade";
import { taskArbiter } from "./taskArbiter";

/**
 * 开箱、钓鱼、招募类任务
 * 包含: batchOpenBox, batchClaimBoxPointReward, batchFish, batchRecruit
 */

/** 升星单次请求间隔（毫秒）：服务端对 hero_/book_ 有节流，太快会触发限流 */
const STAR_REQUEST_DELAY_MS = 500;

/**
 * 英雄升星碎片消耗（按阶段）。
 * 阶段来源：游戏内星级划分（用户提供，2026-11-20 确认）
 *   黄星 1-5：8/星｜紫星 6-10：40/星｜橙星 11-15：80/星
 *   红星 16-20：200/星｜皇冠 21-25：400/星｜紫晶 26-30：400/星
 * 抓包核对：1~4 星 8、5~9 星 40、16~18 星 200，与表一致。
 */
const HERO_STAR_TIERS = [
  { from: 1, to: 5, cost: 8, name: "黄星" },
  { from: 6, to: 10, cost: 40, name: "紫星" },
  { from: 11, to: 15, cost: 80, name: "橙星" },
  { from: 16, to: 20, cost: 200, name: "红星" },
  { from: 21, to: 25, cost: 400, name: "皇冠" },
  { from: 26, to: 30, cost: 400, name: "紫晶" },
];

/** 满星（紫晶 30 星） */
const HERO_MAX_STAR = 30;

/** 当前星级升下一星需要的碎片；超出表范围返回 undefined（交给服务端判定） */
function heroStarCost(star) {
  const tier = HERO_STAR_TIERS.find((t) => star >= t.from && star <= t.to);
  return tier ? tier.cost : undefined;
}

/**
 * 创建物品类任务执行器
 * @param {object} deps - 依赖项
 * @returns {object} 任务函数集合
 */
export function createTasksItem(deps) {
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
    helperSettings,
    delayConfig,
  } = deps;

  const boxNames = {
    2001: "木质宝箱",
    2002: "青铜宝箱",
    2003: "黄金宝箱",
    2004: "铂金宝箱",
  };

  const fishNames = { 1: "普通鱼竿", 2: "黄金鱼竿" };

  /**
   * 开箱请求：服务端对 item_openbox 有频率限制（400340 操作过快），
   * 这里统一做"握手间隔 + 限流退避重试"，paceRef 用于在限流后整体放慢节奏。
   */
  const OPEN_BOX_MIN_PACE_MS = 500;
  const openBoxOnce = async ({ tokenId, tokenName, itemId, number, paceRef }) => {
    const pace = paceRef || { ms: Math.max(OPEN_BOX_MIN_PACE_MS, delayConfig?.action || 0) };
    const maxAttempts = 6;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await tokenStore.sendMessageWithPromise(
          tokenId,
          "item_openbox",
          { itemId, number },
          8000,
        );
      } catch (err) {
        const msg = err?.message || "";
        const throttled = /400340|操作过快/.test(msg);
        if (throttled && attempt < maxAttempts) {
          const wait = 1200 * attempt;
          pace.ms = Math.min(3000, pace.ms + 400);
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName} 开箱过快被限流（400340），${wait}ms 后重试（第 ${attempt} 次），后续间隔调整为 ${pace.ms}ms`,
            type: "warning",
          });
          await new Promise((r) => setTimeout(r, wait));
          continue;
        }
        throw err;
      }
    }
    throw new Error("开箱重试次数已用尽");
  };

  /** 读某个宝箱的真实库存（role.items[itemId].quantity） */
  const readBoxQuantity = async (tokenId, itemId) => {
    const res = await tokenStore.sendMessageWithPromise(
      tokenId,
      "role_getroleinfo",
      {},
      8000,
    );
    const role = res?.role || res?.data?.role || {};
    return role.items?.[itemId]?.quantity || 0;
  };

  /**
   * 按目标数量开箱（每批 10 个，最后一批按真实余数）。
   *
   * 400122「宝箱数量已发生变化」= 本批请求数超过服务端真实剩余（常见于计划数量比实际多、
   * 或库存被别处消耗）。服务端会整批拒收，所以这时重新读一次真实库存，
   * 把目标压到实际数量继续开，而不是让整条任务失败。
   */
  const openBoxSeries = async ({
    tokenId,
    tokenName,
    itemId,
    boxName,
    target,
    paceRef,
    onProgress,
  }) => {
    let left = Math.max(0, target);
    let opened = 0;
    let rejected = 0;

    while (left > 0 && !shouldStop.value) {
      // 定时任务到点优先：手动开箱在每批之间让位，定时任务跑完再接着开
      if (!(await taskArbiter.checkpoint("开箱"))) break;
      const number = Math.min(10, left);
      let retryRejected = false;
      try {
        await openBoxOnce({ tokenId, tokenName, itemId, number, paceRef });
        opened += number;
        left -= number;
        rejected = 0;
        onProgress?.(opened);
      } catch (err) {
        const msg = err?.message || "";
        // 400010 物品不足：请求数大于真实库存（原生开箱会直接拒收）
        // 400122 宝箱数量已发生变化：库存被别处消耗，本批请求与实际不一致
        if (!/400122|400010|数量已发生变化|物品不足|宝箱数量/.test(msg)) throw err;
        retryRejected = true;
        let actual = null;
        try {
          actual = await readBoxQuantity(tokenId, itemId);
        } catch {
          actual = null;
        }
        if (actual === null) throw err;
        if (actual <= 0) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName} ${boxName} 实际已无可开宝箱，结束该箱子（已开 ${opened} 个）`,
            type: "info",
          });
          break;
        }
        if (actual < left) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName} ${boxName} 实际剩余 ${actual} 个（计划 ${left}），按实际数量继续`,
            type: "warning",
          });
          left = actual;
          rejected = 0;
        } else {
          rejected += 1;
          if (rejected >= 2) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${tokenName} ${boxName} 连续被拒（400122），跳过该箱子（已开 ${opened} 个）`,
              type: "warning",
            });
            break;
          }
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName} ${boxName} 开箱被拒（400122），稍后重试本批`,
            type: "warning",
          });
        }
      }
      await new Promise((r) =>
        setTimeout(r, retryRejected ? Math.max(1000, paceRef?.ms || 0) : paceRef?.ms || 800),
      );
    }

    return opened;
  };

  const normalizeRedeemCodes = (codes) => {
    const rawCodes = Array.isArray(codes)
      ? codes
      : String(codes || "").split(/[\s,，;；]+/);

    return [
      ...new Set(rawCodes.map((code) => String(code).trim()).filter(Boolean)),
    ];
  };

  const getResponseRole = (res) =>
    res?.role || res?.body?.role || res?.data?.role || res;

  const hasRedeemedCode = (role, code) => {
    const statistics = role?.statistics || {};
    return Boolean(statistics[`cdk:${code}_0`]);
  };

  const getRewardCount = (res) => {
    const reward = res?.reward || res?.body?.reward || res?.data?.reward;
    return Array.isArray(reward) ? reward.length : 0;
  };

  /**
   * 批量使用兑换码
   */
  const batchRedeemCodes = async () => {
    const redeemCodes = normalizeRedeemCodes(batchSettings.cdkCodes);
    const platformType =
      String(batchSettings.cdkPlatformType || "h5").trim() || "h5";

    if (selectedTokens.value.length === 0) return;

    if (redeemCodes.length === 0) {
      message.warning("请先配置兑换码");
      return;
    }

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);
      const tokenName = token?.name || tokenId;

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始使用兑换码 ${tokenName}，共 ${redeemCodes.length} 个 ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        let role = null;
        try {
          const roleInfo = await tokenStore.sendMessageWithPromise(
            tokenId,
            "role_getroleinfo",
            {},
            8000,
          );
          role = getResponseRole(roleInfo);
        } catch (error) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName} 获取已兑换记录失败，将直接尝试兑换: ${error.message}`,
            type: "warning",
          });
        }

        let successCount = 0;
        let skippedCount = 0;
        let failedCount = 0;

        for (const code of redeemCodes) {
          if (shouldStop.value) break;

          if (role && hasRedeemedCode(role, code)) {
            skippedCount++;
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${tokenName} 兑换码 ${code} 已使用，跳过`,
              type: "info",
            });
            continue;
          }

          try {
            const res = await tokenStore.sendMessageWithPromise(
              tokenId,
              "system_claimcdkreward",
              { key: code, platformType },
              8000,
            );
            successCount++;
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${tokenName} 兑换码 ${code} 使用成功，奖励 ${getRewardCount(res)} 项`,
              type: "success",
            });

            const responseRole = getResponseRole(res);
            if (responseRole?.statistics) {
              role = responseRole;
            }
          } catch (error) {
            failedCount++;
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${tokenName} 兑换码 ${code} 使用失败: ${error.message}`,
              type: "warning",
            });
          }

          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${tokenName} === 兑换码处理完成：成功 ${successCount}，跳过 ${skippedCount}，失败 ${failedCount} ===`,
          type: failedCount > 0 ? "warning" : "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${tokenName} 兑换码任务失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${tokenName} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量使用兑换码结束");
  };

  /**
   * 批量英雄升星
   */
  /**
   * 批量英雄升星（hero_heroupgradestar）
   *
   * 抓包（2026-11-20 12:57）：`hero_heroupgradestar { heroId: 107 }`
   *   ← syncrewardresp { role: { heroes: { "107": { star: 17, power, ... } } } }
   * 注意：成功时**没有** `<cmd>resp`，回执是 syncrewardresp（resp=请求 seq）；
   * 旧实现用 `res.code === 0` 判成功，而 promise 只回 body，导致每次都判失败并静默 break。
   */
  const batchHeroUpgrade = async () => {
    if (selectedTokens.value.length === 0) return;
    isRunning.value = true;
    shouldStop.value = false;
    const label = "英雄升星";
    const MAX_PER_HERO = 30; // 覆盖 1 星 → 30 星整段

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId}: ${text}`,
          type,
        });

      try {
        await ensureConnection(tokenId);

        // gameData 是全局单份的，批量时必须按账号重新拉一次，否则会拿别人的英雄表
        let roleInfo = null;
        try {
          roleInfo = await tokenStore.sendGetRoleInfo(tokenId);
        } catch (error) {
          log(`读取角色信息失败：${error.message || error}`, "warning");
        }
        const role =
          roleInfo?.role || tokenStore.gameData?.roleInfo?.role || {};
        const heroes = role.heroes || {};
        const items = role.items || {};
        const ids = Object.keys(heroes)
          .map(Number)
          .filter((id) => Number.isFinite(id) && id > 0);
        if (!ids.length) {
          tokenStatus.value[tokenId] = "completed";
          log("没有读取到英雄数据，请先刷新角色信息", "warning");
          return;
        }
        log(`共 ${ids.length} 个英雄，开始升星`);

        let totalUp = 0;
        let skippedByShard = 0;
        let cappedCount = 0;
        let errorCount = 0;

        for (const heroId of ids) {
          if (shouldStop.value) break;
          let star = Number(heroes[heroId]?.star) || 0;
          let shards = Number(items[String(heroId)]?.quantity) || 0;
          let up = 0;
          let reason = "";

          if (star >= HERO_MAX_STAR) {
            // 已经满星，一个请求都不用发
            skippedByShard += 1;
            continue;
          }

          for (let i = 0; i < MAX_PER_HERO; i++) {
            if (shouldStop.value) break;

            // 先本地判断碎片够不够：够才发请求，不够直接跳到下一个英雄
            const cost = heroStarCost(star);
            if (cost !== undefined && shards < cost) {
              reason = "shard";
              break;
            }

            try {
              const res = await tokenStore.sendMessageWithPromise(
                tokenId,
                "hero_heroupgradestar",
                { heroId },
                8000,
              );
              up += 1;
              totalUp += 1;
              const nextStar = Number(res?.role?.heroes?.[heroId]?.star);
              const nextShard = Number(
                res?.role?.items?.[String(heroId)]?.quantity,
              );
              if (nextStar > 0) star = nextStar;
              if (Number.isFinite(nextShard)) shards = nextShard;
              else if (cost !== undefined) shards = Math.max(0, shards - cost);
            } catch (error) {
              const text = String(error.message || error);
              if (/不足|满星|已满|上限|满级|材料|碎片/.test(text)) {
                reason = "shard";
                cappedCount += 1;
              } else {
                errorCount += 1;
                log(
                  `英雄 ${heroId} 升星失败：${text.replace(/^服务器错误:\s*\d+\s*-\s*/, "")}`,
                  "warning",
                );
              }
              break;
            }
            await new Promise((r) =>
              setTimeout(
                r,
                Math.max(delayConfig.action, STAR_REQUEST_DELAY_MS),
              ),
            );
          }

          if (up > 0) {
            log(`英雄 ${heroId} 升星 +${up} → ${star} 星`, "success");
          } else if (reason === "shard") {
            const cost = heroStarCost(star);
            // 未走请求就判定不够的，单独计数，避免日志刷屏
            if (up === 0 && cost !== undefined && shards < cost) {
              skippedByShard += 1;
            }
          }
        }

        tokenStatus.value[tokenId] = totalUp ? "completed" : "pending";
        const skipText = skippedByShard
          ? `，${skippedByShard} 个英雄碎片不足已跳过`
          : "";
        log(
          totalUp
            ? `完成：升星 ${totalUp} 次${skipText}`
            : `没有可升星的英雄（${skippedByShard} 个碎片不足${cappedCount ? `，${cappedCount} 个已满/不足` : ""}${errorCount ? `，${errorCount} 个异常` : ""}）`,
          totalUp ? "success" : "warning",
        );
      } catch (error) {
        tokenStatus.value[tokenId] = "failed";
        log(`${label}失败: ${error.message || "未知错误"}`, "error");
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
      }
    });

    await Promise.all(taskPromises);
    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success(`批量${label}结束`);
  };

  /**
   * 批量图鉴升星
   *
   * 老版本：`book_batchupgrade { club:1, isArtifact:false, isSkin:false }` 一把把能升的都升掉。
   * 2026-12-20 实测：新版本服务端已不接受这条命令（返回 600012），游戏里的「一键点亮」改成了
   * 客户端遍历逐个发 `book_upgrade { heroId }`。所以这里改为：
   *   1) 先试批量命令（老区服还能用就直接用，最快）；
   *   2) 批量命令被拒 → 退化成逐个 book_upgrade，把每个英雄升到上限为止；
   *   3) 600010（图鉴等级已达上限）视为正常结束，不再当成失败刷红字。
   */
  const batchBookUpgrade = async () => {
    if (selectedTokens.value.length === 0) return;
    isRunning.value = true;
    shouldStop.value = false;
    const label = "图鉴升星";

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId}: ${text}`,
          type,
        });

      try {
        await ensureConnection(tokenId);

        const countBookStar = (res) => {
          const heroes = res?.role?.heroes || {};
          let n = 0;
          for (const hero of Object.values(heroes)) {
            if (hero && hero.bookStar !== undefined) n += 1;
          }
          return n;
        };

        let upgraded = 0;
        let rounds = 0;
        let usedBatch = true;

        // —— 第一步：老版本批量命令 ——
        for (let i = 0; i < 50; i++) {
          if (shouldStop.value) break;
          try {
            const res = await tokenStore.sendMessageWithPromise(
              tokenId,
              "book_batchupgrade",
              { club: 1, isArtifact: false, isSkin: false },
              8000,
            );
            rounds += 1;
            const changed = countBookStar(res);
            if (!changed) break; // 没有提升，说明没材料/已满
            upgraded += changed;
            log(`第 ${rounds} 轮：${changed} 个英雄图鉴星级提升`, "success");
          } catch (error) {
            const text = String(error.message || error);
            if (isBookCapped(text)) {
              log("图鉴已全部达上限，无需继续", "info");
              break;
            }
            if (isBookBatchUnsupported(text)) {
              // 新版本已废弃批量命令，走逐个升星
              usedBatch = false;
            } else if (rounds === 0) {
              log(`批量图鉴升星失败：${describeBookError(text)}，改用逐个升星`, "warning");
              usedBatch = false;
            } else {
              log(`批量图鉴升星结束（已进行 ${rounds} 轮）`);
            }
            break;
          }
          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        // —— 第二步：新版本逐个 book_upgrade ——
        if (!usedBatch && !shouldStop.value) {
          let heroes = {};
          try {
            const info = await tokenStore.sendMessageWithPromise(
              tokenId,
              "role_getroleinfo",
              {},
              8000,
            );
            heroes = info?.role?.heroes || {};
          } catch {
            heroes = {};
          }

          const heroIds = Object.keys(heroes).map(Number);
          // 先升「差得最远」的，让日志看起来有意义；bookStar 未知（-1）的排在最后
          heroIds.sort((a, b) => (heroes[a]?.bookStar ?? 99) - (heroes[b]?.bookStar ?? 99));

          let capped = 0;
          let failed = 0;
          for (const heroId of heroIds) {
            if (shouldStop.value) break;
            for (let k = 0; k < 40; k++) {
              try {
                const res = await tokenStore.sendMessageWithPromise(
                  tokenId,
                  "book_upgrade",
                  { heroId },
                  8000,
                );
                const star = res?.role?.heroes?.[heroId]?.bookStar;
                upgraded += 1;
                rounds += 1;
                if (star !== undefined) {
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token?.name || tokenId}: 英雄 ${heroId} 图鉴升至 ${star}`,
                    type: "success",
                  });
                }
              } catch (error) {
                const text = String(error.message || error);
                if (isBookCapped(text)) {
                  capped += 1;
                  break;
                }
                if (k === 0) {
                  failed += 1;
                  log(
                    `英雄 ${heroId} 图鉴升星跳过：${describeBookError(text)}`,
                    "info",
                  );
                }
                break;
              }
              await new Promise((r) => setTimeout(r, delayConfig.action));
            }
          }
          if (!upgraded) {
            log(
              `图鉴已全部达上限${failed ? `，${failed} 个英雄条件不满足` : ""}`,
              "info",
            );
          } else {
            log(`逐个升星完成：提升 ${upgraded} 次`, "success");
          }
        }

        tokenStatus.value[tokenId] = "completed";
        log(
          upgraded
            ? `完成：共提升 ${upgraded} 次${rounds ? `（请求 ${rounds} 次）` : ""}`
            : "没有可升星的图鉴（已达上限或条件不满足）",
          upgraded ? "success" : "info",
        );
      } catch (error) {
        tokenStatus.value[tokenId] = "failed";
        log(`${label}失败: ${error.message || "未知错误"}`, "error");
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
      }
    });

    await Promise.all(taskPromises);
    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success(`批量${label}结束`);
  };

  /**
   * 批量领取图鉴奖励
   */
  const batchClaimStarRewards = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始领取图鉴奖励: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        // 失败原因：老逻辑用 res.code===0 判定成功，但 book_claimpointreward 的成功返回
        // 只有 { role: { book: { bookLastReward, bookPoint } } }，没有 code/success 字段，
        // 于是第一次领完就被当成失败 break 掉——这就是「领一次就没后续」的原因。
        // 现在改为：只要没抛错就算领到，靠 bookLastReward 是否前进判断是否还有下一档；
        // 600020（不满足领取条件）= 积分没到下一档，正常结束。
        const readLastReward = (res) => {
          const book =
            res?.role?.book || res?.book || res?.role?.data?.book || null;
          return book && book.bookLastReward !== undefined
            ? book.bookLastReward
            : undefined;
        };

        let claimed = 0;
        let lastReward;
        for (let i = 1; i <= 50; i++) {
          if (shouldStop.value) break;
          try {
            const res = await tokenStore.sendMessageWithPromise(
              tokenId,
              "book_claimpointreward",
              {},
              8000,
            );
            const reward = readLastReward(res);
            if (reward !== undefined) {
              if (lastReward !== undefined && reward <= lastReward) {
                // 服务端认了请求，但档位没前进，说明确实没有下一档了
                addLog({
                  time: new Date().toLocaleTimeString(),
                  message: `${token.name} 图鉴奖励档位未变化（${reward}），无更多可领`,
                  type: "info",
                });
                break;
              }
              lastReward = reward;
            }
            claimed += 1;
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 领取图鉴奖励成功（第 ${claimed} 次${reward !== undefined ? `，档位 ${reward}` : ""}）`,
              type: "success",
            });
          } catch (err) {
            const text = String(err?.message || err);
            const code = bookErrorCode(text);
            const reason =
              code === 600020
                ? "积分未到下一档，没有可领的图鉴奖励"
                : describeBookError(text);
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} ${claimed ? "领取结束" : "没有可领取的图鉴奖励"}：${reason}（本次共领 ${claimed} 次）`,
              type: claimed ? "info" : "info",
            });
            break;
          }
          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} === 领取图鉴奖励完成，共 ${claimed} 次 ===`,
          type: claimed ? "success" : "info",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `领取图鉴奖励失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
      }
    });

    await Promise.all(taskPromises);
    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量领取图鉴奖励结束");
  };

  /**
   * 批量领取成就奖励
   *
   * 命令：task_claimachievement { achievementType, achievementId }
   *   - achievementType：成就分类 1~15（对应 role.achievement 的键）
   *   - achievementId：该分类内成就序号，从 1 递增
   *   - role.achievement[type].lastClaimId = 该分类已领到的序号
   *
   * 领取策略：每个分类从 lastClaimId+1 开始连领，直到
   *   700010（任务未达成完成条件）或 -10006（该序号不存在）为止，再换下一个分类。
   * 这两个返回都是"这一类暂时没得领了"，属正常结束，不当失败。
   */
  const batchClaimAchievement = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token?.name || tokenId}: ${text}`,
          type,
        });

      try {
        log("开始领取成就奖励");
        await ensureConnection(tokenId);

        const info = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          8000,
        );
        const achievement = info?.role?.achievement || {};
        const types = Object.keys(achievement)
          .map(Number)
          .filter((n) => Number.isFinite(n))
          .sort((a, b) => a - b);

        let claimed = 0;
        let pending = 0;

        // 实测协议（2026-12-20，用多个账号验证）：
        //   task_claimachievement { achievementType: 15, achievementId: 分类1~15 }
        //   - achievementType 固定 15：15 是"成就"这类任务在任务面板里的类型号
        //   - achievementId 是成就分类（1~15，对应 role.achievement 的键）
        //     不是"档位序号"！服务端每次只发该分类里当前最早一个可领的档位
        //   领一次 → 该分类 lastClaimId 前进 1；所以要遍历分类、循环多轮直到某轮全无可领
        //   - 返回 -10006 = 该分类已无更多档位；700010 = 下一档条件未达成
        const ACHIEVEMENT_TASK_TYPE = 15;
        const MAX_PASS = 20;

        const categories = types.length
          ? types
          : Array.from({ length: 15 }, (_, i) => i + 1);

        for (let pass = 1; pass <= MAX_PASS; pass++) {
          if (shouldStop.value) break;
          let passClaimed = 0;

          for (const cat of categories) {
            if (shouldStop.value) break;
            try {
              const res = await tokenStore.sendMessageWithPromise(
                tokenId,
                "task_claimachievement",
                {
                  achievementType: ACHIEVEMENT_TASK_TYPE,
                  achievementId: cat,
                },
                8000,
              );
              claimed += 1;
              passClaimed += 1;
              const rewards = Array.isArray(res?.reward) ? res.reward : [];
              const rewardText = rewards
                .map((r) => {
                  const num = r?.value ?? r?.num ?? 0;
                  if (r?.type === 2 || r?.itemId === 0) return `${num} 金币`;
                  return `道具${r?.itemId}×${num}`;
                })
                .join("、");
              log(
                `成就分类 ${cat} 领取成功${rewardText ? `：${rewardText}` : ""}`,
                "success",
              );
            } catch (err) {
              const text = String(err?.message || err);
              const code = bookErrorCode(text);
              if (code === 700010) pending += 1;
              // 其它（-10006 已无可领档位）直接跳过该分类
            }
            await new Promise((r) => setTimeout(r, delayConfig.action));
          }

          if (!passClaimed) break;
        }

        tokenStatus.value[tokenId] = "completed";
        log(
          claimed
            ? `领取成就完成，共领 ${claimed} 档${pending ? `（${pending} 次因条件未达成跳过）` : ""}`
            : "没有可领取的成就奖励（各分类均已领到最新档位或条件未达成）",
          claimed ? "success" : "info",
        );
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        log(`领取成就失败: ${error.message}`, "error");
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
      }
    });

    await Promise.all(taskPromises);
    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量领取成就奖励结束");
  };

  /**
   * 领取宝箱积分
   */
  const batchClaimBoxPointReward = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";

      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始领取宝箱积分: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        await tokenStore.sendMessageWithPromise(
          tokenId,
          "item_batchclaimboxpointreward",
          {},
          5000,
        );
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 宝箱积分领取成功`,
          type: "success",
        });

        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} === 领取完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `领取失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量领取宝箱积分结束");
  };

  /**
   * 领取邮件
   *
   * 游戏邮箱分了页签（0 系统 / 4 活动 / 5 其他），逐个页签调 mail_claimallattachment。
   * 某个页签没有可领附件时服务端会报错，所以按页签容错：只要有一个页签成功就算完成，
   * 全部失败才算这个号失败。
   */
  const MAIL_CATEGORIES = [
    { id: 0, name: "系统邮件" },
    { id: 4, name: "活动邮件" },
    { id: 5, name: "其他邮件" },
  ];

  const batchClaimMail = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始领取邮件: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        // 先看邮箱里有多少封（拿不到也不影响领取）
        try {
          const listRes = await tokenStore.sendMessageWithPromise(
            tokenId,
            "mail_getlist",
            {},
            5000,
          );
          const list =
            listRes?.mail || listRes?.mails || listRes?.data?.mail || null;
          if (Array.isArray(list)) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 邮箱中共 ${list.length} 封邮件`,
              type: "info",
            });
          }
        } catch (error) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 读取邮件列表失败(${error.message})，继续尝试领取`,
            type: "warning",
          });
        }

        const claimed = [];
        const failed = [];
        for (const category of MAIL_CATEGORIES) {
          if (shouldStop.value) break;
          try {
            await tokenStore.sendMessageWithPromise(
              tokenId,
              "mail_claimallattachment",
              { category: category.id },
              8000,
            );
            claimed.push(category.name);
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} ${category.name} 一键领取成功`,
              type: "success",
            });
          } catch (error) {
            failed.push(`${category.name}(${error.message})`);
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} ${category.name} 没有可领附件或领取失败: ${error.message}`,
              type: "warning",
            });
          }
          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        if (claimed.length === 0) {
          throw new Error(
            `所有邮件页签都领取失败: ${failed.join("；") || "未知原因"}`,
          );
        }

        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 领取邮件完成（成功页签: ${claimed.join("、")}）===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `领取邮件失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量领取邮件结束");
  };

  /**
   * 批量领取蟠桃园任务
   */
  const batchClaimPeachTasks = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      let ownsSlot = false;

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始领取蟠桃园任务奖励: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId, 2, (owned) => {
          ownsSlot = owned;
        });

        const res = await tokenStore.sendMessageWithPromise(
          tokenId,
          "legion_getpayloadtask",
          {},
          5000,
        );

        const payloadTask = res?.payloadTask || res?.data?.payloadTask;

        if (payloadTask && payloadTask.taskMap) {
          const taskMap = payloadTask.taskMap;
          const tasks = [];
          Object.values(taskMap).forEach((item) => {
            const availableTasks = PEACH_TASKS.filter(
              (t) =>
                t.type === item.typ &&
                item.progress >= t.target &&
                item.claimedProgress < t.target,
            );
            tasks.push(...availableTasks);
          });

          let claimedCount = 0;

          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 获取到 ${tasks.length} 个任务奖励`,
            type: "info",
          });

          for (const task of tasks) {
            if (shouldStop.value) break;
            // status not reliable or not present, try claim all
            try {
              const claimRes = await tokenStore.sendMessageWithPromise(
                tokenId,
                "legion_claimpayloadtask",
                { taskId: task.id },
                5000,
              );
              const ok = claimRes && claimRes.payloadTask;
              if (ok) {
                claimedCount++;
                addLog({
                  time: new Date().toLocaleTimeString(),
                  message: `${token.name} 领取${task.desc}任务奖励成功`,
                  type: "success",
                });
              }
            } catch (err) {
              // ignore
            }
            await new Promise((r) => setTimeout(r, delayConfig.action));
          }

          // Check and claim point rewards (Moved out of loop to ensure execution)
          try {
            const progressMapres = await tokenStore.sendMessageWithPromise(
              tokenId,
              "legion_getpayloadtask",
              {},
              5000,
            );

            if (progressMapres && progressMapres.payloadTask) {
              const legionPoint = progressMapres.payloadTask.legionPoint || 0;
              const selfPoint = progressMapres.payloadTask.selfPoint || 0;
              // progressMap key might be string or number, handle both safely
              const progressMap = progressMapres.payloadTask.progressMap || {};
              const taskGroupprogressMap =
                progressMap[1] || progressMap["1"] || 0;
              const selfPointprogressMap =
                progressMap[2] || progressMap["2"] || 0;

              // Club Rewards - Claim all if progress is greater than claimed progress
              if (legionPoint > taskGroupprogressMap) {
                try {
                  await tokenStore.sendMessageWithPromise(
                    tokenId,
                    "legion_claimpayloadtaskprogress",
                    { taskGroup: 1 },
                    5000,
                  );
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 领取俱乐部任务奖励 (当前积分: ${legionPoint})`,
                    type: "success",
                  });
                  await new Promise((r) => setTimeout(r, 1000));
                } catch (e) {
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 领取俱乐部任务奖励失败: ${e.message}`,
                    type: "error",
                  });
                }
              }

              // Personal Rewards - Claim all if progress is greater than claimed progress
              if (selfPoint > selfPointprogressMap) {
                try {
                  await tokenStore.sendMessageWithPromise(
                    tokenId,
                    "legion_claimpayloadtaskprogress",
                    { taskGroup: 2 },
                    5000,
                  );
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 领取个人任务奖励 (当前积分: ${selfPoint})`,
                    type: "success",
                  });
                  await new Promise((r) => setTimeout(r, 1000));
                } catch (e) {
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 领取个人任务奖励失败: ${e.message}`,
                    type: "error",
                  });
                }
              }
            }
          } catch (err) {
            console.error("领取蟠桃园积分奖励异常:", err);
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 领取积分奖励异常: ${err.message}`,
              type: "error",
            });
          }

          if (claimedCount === 0) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 没有可领取的任务奖励`,
              type: "info",
            });
          }
        } else {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 未获取到任务奖励列表`,
            type: "warning",
          });
        }

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} === 领取蟠桃园任务奖励完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 领取蟠桃园任务奖励失败: ${error.message}`,
          type: "error",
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
          message: ownsSlot
            ? `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`
            : `${token.name} 复用在线连接，保持不断开  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量领取蟠桃园任务奖励结束");
  };

  /**
   * 一键灯神扫荡
   */
  const batchGenieSweep = async () => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始灯神扫荡: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        // 获取最新角色信息
        const roleInfoRes = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          5000,
        );

        // 解析灯神进度与扫荡券
        let role = roleInfoRes?.role || roleInfoRes?.data?.role || {};
        let genieData = role.genie || {};
        // 扫荡券 ID 1021（只用于监控，绝不主动消耗）
        const getTicketCount = (r) => r?.items?.[1021]?.quantity || 0;

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 当前扫荡券数量: ${getTicketCount(role)}（本次只用免费次数，不动扫荡券）`,
          type: "info",
        });

        // 免费次数由服务器统计字段记录：genie:daily:free:<genieId>
        // statisticsTime 里该时间戳早于当日 dailyTime 即说明今天还没扫过
        const dailyTime = Number(role.dailyTask?.dailyTime) || 0;
        const freeUsedToday = (gid) => {
          const t = Number(role.statisticsTime?.[`genie:daily:free:${gid}`]) || 0;
          return t >= dailyTime && dailyTime > 0;
        };
        const weekDay = dailyTime
          ? new Date((dailyTime + 8 * 3600) * 1000).getUTCDay()
          : new Date().getDay();

        const genieNames = {
          1: "魏国",
          2: "蜀国",
          3: "吴国",
          4: "群雄",
          5: "深海",
        };

        // 收集今天还有免费次数的灯神（1-4 每天各 1 次，5 号深海仅周一）
        const candidates = [];
        for (let gid = 1; gid <= 4; gid++) {
          if (genieData[gid] === undefined) continue;
          if (freeUsedToday(gid)) continue;
          candidates.push(gid);
        }
        if (genieData[5] !== undefined && weekDay === 1 && !freeUsedToday(5)) {
          candidates.push(5);
        }

        if (candidates.length === 0) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 今日免费扫荡次数已用完，跳过（未消耗扫荡券）`,
            type: "warning",
          });
          tokenStatus.value[tokenId] = "completed";
          return;
        }

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 今日可用免费扫荡: ${candidates
            .map((g) => genieNames[g])
            .join("、")}`,
          type: "info",
        });

        let sweptCount = 0;
        for (const gid of candidates) {
          if (shouldStop.value) break;

          const ticketsBefore = getTicketCount(role);
          const layer = (genieData[gid] ?? 0) + 1;

          try {
            // 关键：不带 sweepCnt，走每日免费次数，不会消耗扫荡券
            const params = gid === 5 ? { genieId: gid, sweepCnt: 1 } : { genieId: gid };
            const res = await tokenStore.sendMessageWithPromise(
              tokenId,
              "genie_sweep",
              params,
              5000,
            );

            const ok = !!(res && (res.role || res.role.items));
            if (!ok) {
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} ${genieNames[gid]}灯神免费扫荡失败: ${res?.hint || "未知错误"}`,
                type: "error",
              });
              continue;
            }

            role = res.role;
            genieData = role.genie || genieData;
            sweptCount++;

            const ticketsAfter = getTicketCount(role);
            if (ticketsAfter < ticketsBefore) {
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 警告：扫荡券被消耗 ${ticketsBefore - ticketsAfter} 张，已立即中止后续扫荡`,
                type: "error",
              });
              break;
            }

            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} ${genieNames[gid]}灯神免费扫荡成功（第${layer}层，扫荡券未变）`,
              type: "success",
            });
          } catch (err) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} ${genieNames[gid]}灯神扫荡请求异常: ${err.message}`,
              type: "error",
            });
          }

          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 免费扫荡完成 ${sweptCount} 次，扫荡券剩余 ${getTicketCount(role)} 张`,
          type: "info",
        });

        // 刷新信息
        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} === 灯神扫荡完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `灯神扫荡失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("一键灯神扫荡结束");
  };

  const batchOpenBox = async (isScheduledTask = false) => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    const boxType = isScheduledTask
      ? batchSettings.defaultBoxType
      : helperSettings.boxType;
    const totalCount = isScheduledTask
      ? batchSettings.boxCount
      : helperSettings.count;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";

      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始批量开箱: ${token.name} ===`,
          type: "info",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 宝箱类型: ${boxNames[boxType]}, 数量: ${totalCount}`,
          type: "info",
        });

        await ensureConnection(tokenId);

        const openPace = { ms: Math.max(700, delayConfig?.action || 0) };

        await openBoxSeries({
          tokenId,
          tokenName: token.name,
          itemId: boxType,
          boxName: boxNames[boxType],
          target: totalCount,
          paceRef: openPace,
          onProgress: (opened) =>
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 开箱进度: ${opened}/${totalCount}`,
              type: "info",
            }),
        });
        await tokenStore.sendMessageWithPromise(
          tokenId,
          "item_batchclaimboxpointreward",
        );
        await new Promise((r) => setTimeout(r, delayConfig.action));
        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 开箱完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `开箱失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量开箱结束");
  };

  /**
   * 随机武将碎片：仓库里的「随机紫将/橙将/红将碎片」批量开启。
   *
   * item id 来自游戏 language.json 的 ItemConf_name_*：
   *   3005 随机紫将碎片 / 3006 随机橙将碎片 / 3007 随机红将碎片
   * 万能碎片（3400 紫 / 3302 橙 / 3201 红）不在这里，避免误开。
   */
  const RANDOM_SHARD_ITEMS = {
    purple: { itemId: 3005, name: "随机紫将碎片" },
    orange: { itemId: 3006, name: "随机橙将碎片" },
    red: { itemId: 3007, name: "随机红将碎片" },
  };

  /**
   * 开碎片命令在不同服务端版本里不一样（字段名 number / count / quantity / num，
   * 命令 item_consume / item_openpack / item_useitem 都出现过），
   * 所以按候选顺序先试 1 个、回读仓库数量校验，命中后记住本次会话用哪条。
   *
   * 2026-12-19 实机验证：随机武将碎片走 item_openpack {itemId, number}（单批上限 999）；
   * item_consume 各字段均返回 200020，排在后面只作兜底。
   */
  const SHARD_OPEN_CANDIDATES = [
    { cmd: "item_openpack", field: "number" },
    { cmd: "item_consume", field: "number" },
    { cmd: "item_consume", field: "count" },
    { cmd: "item_consume", field: "num" },
    { cmd: "item_consume", field: "quantity" },
    { cmd: "item_openpack", field: "count" },
    { cmd: "item_useitem", field: "number" },
    { cmd: "item_useitem", field: "count" },
  ];
  const shardOpenerCache = { key: null };

  const openRandomShards = async (rarity) => {
    const shard = RANDOM_SHARD_ITEMS[rarity];
    if (!shard || selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始开 ${shard.name}: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        const roleInfoRes = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          5000,
        );
        const role = roleInfoRes?.role || roleInfoRes?.data?.role || {};
        const items = role.items || {};
        let count = Number(items[shard.itemId]?.quantity || 0);

        if (count <= 0) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 仓库里没有 ${shard.name}，跳过`,
            type: "warning",
          });
          tokenStatus.value[tokenId] = "completed";
          return;
        }

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 仓库中 ${shard.name}: ${count} 个`,
          type: "info",
        });

        // 每批 10 个；命令先用探测确定，失败时清缓存重探一次
        const readCount = async () => {
          const res = await tokenStore.sendMessageWithPromise(
            tokenId,
            "role_getroleinfo",
            {},
            5000,
          );
          const r = res?.role || res?.data?.role || {};
          return Number(r.items?.[shard.itemId]?.quantity || 0);
        };

        const sendOpen = (candidate, number) =>
          tokenStore.sendMessageWithPromise(
            tokenId,
            candidate.cmd,
            { itemId: shard.itemId, [candidate.field]: number },
            8000,
          );

        const probeOpener = async () => {
          for (const candidate of SHARD_OPEN_CANDIDATES) {
            let errorText = "";
            try {
              await sendOpen(candidate, 1);
            } catch (error) {
              errorText = error.message;
            }
            await new Promise((r) => setTimeout(r, 300));
            const after = await readCount();
            if (after < count) {
              shardOpenerCache.key = `${candidate.cmd}.${candidate.field}`;
              count = after;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 已确定开碎片命令: ${candidate.cmd}(${candidate.field})`,
                type: "success",
              });
              return candidate;
            }
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 试探 ${candidate.cmd}(${candidate.field}) 无效: ${errorText || "数量未变化"}`,
              type: "warning",
            });
          }
          return null;
        };

        let opener = SHARD_OPEN_CANDIDATES.find(
          (c) => `${c.cmd}.${c.field}` === shardOpenerCache.key,
        );
        if (!opener) opener = await probeOpener();
        if (!opener) {
          throw new Error("没有找到可用的开碎片命令（已逐个试探全部候选）");
        }

        let total = count;
        let remaining = count;
        let triedFallback = false;
        // 游戏里单次开启上限 999，先用 999 一批，失败就逐级降级到 100 / 10
        const BATCH_STEPS = [999, 100, 10];
        let batchIndex = 0;
        while (remaining > 0 && !shouldStop.value) {
          const batchSize = BATCH_STEPS[batchIndex];
          const number = Math.min(batchSize, remaining);
          try {
            await sendOpen(opener, number);
          } catch (error) {
            if (!triedFallback) {
              triedFallback = true;
              shardOpenerCache.key = null;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} ${opener.cmd}(${opener.field}) 失败(${error.message})，重新探测命令`,
                type: "warning",
              });
              count = await readCount();
              remaining = count;
              total = count;
              opener = await probeOpener();
              if (!opener) throw error;
              continue;
            }
            if (batchIndex < BATCH_STEPS.length - 1) {
              batchIndex += 1;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 单批 ${number} 个失败(${error.message})，降级为每批 ${BATCH_STEPS[batchIndex]} 个`,
                type: "warning",
              });
              continue;
            }
            throw error;
          }
          remaining -= number;
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} ${shard.name} 开启进度: ${total - remaining}/${total}`,
            type: "info",
          });
          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        const leftover = await readCount();
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} ${shard.name} 实际开启 ${Math.max(0, total - leftover)} 个，仓库剩余 ${leftover} 个`,
          type: "info",
        });

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 开 ${shard.name} 完成 ===`,
          type: "success",
        });

      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `开 ${shard.name} 失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success(`批量开${shard.name}结束`);
  };

  const batchOpenPurpleShards = () => openRandomShards("purple");
  const batchOpenOrangeShards = () => openRandomShards("orange");
  const batchOpenRedShards = () => openRandomShards("red");

  /**
   * 批量钓鱼
   */
  const batchFish = async (isScheduledTask = false) => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    const fishType = isScheduledTask
      ? batchSettings.defaultFishType
      : helperSettings.fishType;
    const totalCount = isScheduledTask
      ? batchSettings.fishCount
      : helperSettings.count;
    Math.floor(totalCount / 10);

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";

      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始批量钓鱼: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);

        // 检查鱼竿数量
        let role = tokenStore.gameData?.roleInfo?.role;
        if (!role) {
          try {
            const roleInfo = await tokenStore.sendGetRoleInfo(tokenId);
            role = roleInfo?.role;
          } catch {}
        }
        // 普通鱼竿: 1011, 黄金鱼竿: 1012
        const rodId = fishType === 1 ? 1011 : 1012;
        const rodCount = role?.items?.[rodId]?.quantity || 0;

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 鱼竿类型: ${fishNames[fishType]}, 目标数量: ${totalCount}, 当前库存: ${rodCount}`,
          type: "info",
        });

        let availableCount = totalCount;
        if (rodCount < totalCount) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 库存不足 (${rodCount} < ${totalCount})，将仅消耗现有库存`,
            type: "warning",
          });
          availableCount = rodCount;
        }

        if (availableCount <= 0) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 没有可用的鱼竿，停止任务`,
            type: "warning",
          });
          tokenStatus.value[tokenId] = "completed";
          return;
        }

        const batches = Math.floor(availableCount / 10);
        const remainder = availableCount % 10;

        for (let i = 0; i < batches && !shouldStop.value; i++) {
          await tokenStore.sendMessageWithPromise(
            tokenId,
            "artifact_lottery",
            { type: fishType, lotteryNumber: 10, newFree: true },
            5000,
          );
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 钓鱼进度: ${(i + 1) * 10}/${availableCount}`,
            type: "info",
          });

          // 每5轮（50次）后，重新校验鱼竿数量
          if ((i + 1) % 5 === 0 && i < batches - 1) {
            try {
              const roleRes = await tokenStore.sendMessageWithPromise(
                tokenId,
                "role_getroleinfo",
                {},
                5000,
              );
              const currentRole = roleRes?.role || roleRes?.data?.role;
              if (currentRole) {
                const currentRodCount =
                  currentRole.items?.[rodId]?.quantity || 0;

                // 剩余需要的次数 (不包括当前这轮，因为i已经执行完了，所以剩余次数是 (batches - 1 - i) * 10 + remainder)
                // 但实际上我们只需要知道下一轮是否有足够的鱼竿
                // 如果当前库存少于10，说明下一轮可能不够，或者整个任务不够
                // 重新计算 availableCount 可能会比较复杂，因为循环是基于 batches

                if (currentRodCount < 10) {
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 同步后发现鱼竿不足 (${currentRodCount} < 10)，停止后续批量任务`,
                    type: "warning",
                  });
                  // 强制停止
                  break;
                }
              }
            } catch (e) {
              // ignore
            }
          }

          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        if (remainder > 0 && !shouldStop.value) {
          await tokenStore.sendMessageWithPromise(
            tokenId,
            "artifact_lottery",
            { type: fishType, lotteryNumber: remainder, newFree: true },
            5000,
          );
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 钓鱼进度: ${availableCount}/${availableCount}`,
            type: "info",
          });
        }
        // 自动领取鱼竿累计奖励
        try {
          const roleRes = await tokenStore.sendMessageWithPromise(
            tokenId,
            "role_getroleinfo",
            {},
            5000,
          );
          const currentRole = roleRes?.role || roleRes?.data?.role;
          if (currentRole) {
            const points = currentRole.statistics?.["artifact:point"] || 0;
            const exchangeCount = Math.floor(points / 20);

            if (exchangeCount > 0) {
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 检测到鱼竿累计使用 ${points}，开始领取 ${exchangeCount} 次累计奖励`,
                type: "info",
              });

              for (let k = 0; k < exchangeCount && !shouldStop.value; k++) {
                try {
                  await tokenStore.sendMessageWithPromise(
                    tokenId,
                    "artifact_exchange",
                    {},
                    3000,
                  );
                  // 稍微延迟，避免请求过快
                  await new Promise((r) => setTimeout(r, 500));
                } catch (err) {
                  addLog({
                    time: new Date().toLocaleTimeString(),
                    message: `${token.name} 领取累计奖励失败 (第${k + 1}次): ${err.message}`,
                    type: "warning",
                  });
                  break; // 如果出错可能是不满足条件，停止领取
                }
              }
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 累计奖励领取结束`,
                type: "success",
              });
            }
          }
        } catch (e) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 检查累计奖励失败: ${e.message}`,
            type: "warning",
          });
        }

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} === 钓鱼完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `钓鱼失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量钓鱼结束");
  };

  /**
   * 批量招募
   */
  const batchRecruit = async (isScheduledTask = false) => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    const totalCount = isScheduledTask
      ? batchSettings.recruitCount
      : helperSettings.count;
    const batches = Math.floor(totalCount / 10);
    const remainder = totalCount % 10;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";

      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始批量招募: ${token.name} ===`,
          type: "info",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 招募数量: ${totalCount}`,
          type: "info",
        });

        await ensureConnection(tokenId);

        for (let i = 0; i < batches && !shouldStop.value; i++) {
          await tokenStore.sendMessageWithPromise(
            tokenId,
            "hero_recruit",
            { recruitType: 1, recruitNumber: 10 },
            5000,
          );
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `招募进度: ${(i + 1) * 10}/${totalCount}`,
            type: "info",
          });
          await new Promise((r) => setTimeout(r, delayConfig.action));
        }

        if (remainder > 0 && !shouldStop.value) {
          await tokenStore.sendMessageWithPromise(
            tokenId,
            "hero_recruit",
            { recruitType: 1, recruitNumber: remainder },
            5000,
          );
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `招募进度: ${totalCount}/${totalCount}`,
            type: "info",
          });
        }

        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 招募完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `招募失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("批量招募结束");
  };

  const batchOpenBoxByPoints = async (isScheduledTask = false) => {
    if (selectedTokens.value.length === 0) return;

    isRunning.value = true;
    shouldStop.value = false;

    const targetPoints = isScheduledTask
      ? batchSettings.targetBoxPoints
      : helperSettings.targetPoints;

    const boxPriority = [
      { id: 2001, name: "木质宝箱", points: 1, reserve: 200 },
      { id: 2002, name: "青铜宝箱", points: 10, reserve: 0 },
      { id: 2003, name: "黄金宝箱", points: 20, reserve: 0 },
      { id: 2004, name: "铂金宝箱", points: 50, reserve: 0 },
    ];

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始按积分开箱: ${token.name} ===`,
          type: "info",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 目标积分: ${targetPoints}`,
          type: "info",
        });

        await ensureConnection(tokenId);

        const roleInfoRes = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          5000,
        );
        const role = roleInfoRes?.role || roleInfoRes?.data?.role || {};
        const items = role.items || {};

        const boxInventory = {};
        let totalAvailablePoints = 0;

        for (const box of boxPriority) {
          const count = items[box.id]?.quantity || 0;
          boxInventory[box.id] = count;
          totalAvailablePoints += count * box.points;
        }

        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 箱子库存: 木质=${boxInventory[2001]}, 青铜=${boxInventory[2002]}, 黄金=${boxInventory[2003]}, 铂金=${boxInventory[2004]}`,
          type: "info",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 可获得总积分: ${totalAvailablePoints}`,
          type: "info",
        });

        if (totalAvailablePoints < targetPoints) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 积分不足! 需要 ${targetPoints}, 可获得 ${totalAvailablePoints}`,
            type: "error",
          });
          tokenStatus.value[tokenId] = "failed";
          return;
        }

        const boxToOpen = {};
        let plannedPoints = 0;

        // 开箱优先级：木质宝箱(保留 200 个) → 青铜宝箱 → 黄金宝箱 → 铂金宝箱
        // 1) 木质宝箱：只动用超出保留量(200)的部分
        const woodenAvailable = Math.max(0, boxInventory[2001] - 200);
        if (woodenAvailable >= 10) {
          const woodenToOpen =
            Math.floor(Math.min(woodenAvailable, targetPoints) / 10) * 10;
          if (woodenToOpen >= 10) {
            boxToOpen[2001] = woodenToOpen;
            plannedPoints += woodenToOpen;
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 计划开 木质宝箱: ${woodenToOpen} 个 (积分: ${woodenToOpen})`,
              type: "info",
            });
          }
        }

        let remainingPoints = targetPoints - plannedPoints;

        // 2) 青铜 → 黄金 → 铂金：先保证总积分够目标(溢出越小越好)，
        //    溢出相同时优先少用高等级箱子 —— 青铜能凑够就不动黄金，更不动铂金。
        if (remainingPoints > 0) {
          // 箱子库存按“个”计；开箱接口支持任意个数(内部再按 10 个一批)
          const bronzeAvailable = boxInventory[2002] || 0;
          const goldAvailable = boxInventory[2003] || 0;
          const platinumAvailable = boxInventory[2004] || 0;
          const woodenLeft = Math.max(
            0,
            boxInventory[2001] - 200 - (boxToOpen[2001] || 0),
          );

          // 允许最多 50 分的溢出，既不会为了凑整少开，也能把枚举量限制住
          const pointLimit = remainingPoints + 50;
          const bronzeMax = Math.min(
            bronzeAvailable,
            Math.ceil(pointLimit / 10),
          );
          const goldMax = Math.min(goldAvailable, Math.ceil(pointLimit / 20));
          const platinumMax = Math.min(
            platinumAvailable,
            Math.ceil(pointLimit / 50),
          );

          let bestResult = null;
          let bestWaste = Infinity;
          let bestPlatinum = Infinity;
          let bestGold = Infinity;

          const isBestFound = () =>
            bestWaste === 0 && bestPlatinum === 0 && bestGold === 0;

          for (let bronze = 0; bronze <= bronzeMax; bronze++) {
            const bronzePoints = bronze * 10;
            if (bronzePoints > pointLimit) break;

            for (let gold = 0; gold <= goldMax; gold++) {
              const goldPoints = gold * 20;
              if (bronzePoints + goldPoints > pointLimit) break;

              const afterBronzeGold =
                remainingPoints - bronzePoints - goldPoints;

              for (
                let platinum = 0;
                platinum <= platinumMax;
                platinum++
              ) {
                const platinumPoints = platinum * 50;
                if (bronzePoints + goldPoints + platinumPoints > pointLimit) {
                  break;
                }

                const afterPlatinum = afterBronzeGold - platinumPoints;

                let wooden = 0;
                if (afterPlatinum > 0) {
                  wooden = Math.ceil(afterPlatinum / 10) * 10;
                  if (wooden > woodenLeft) continue;
                }

                const totalPoints =
                  bronzePoints + goldPoints + platinumPoints + wooden;
                const waste = plannedPoints + totalPoints - targetPoints;
                if (waste < 0) continue;

                const better =
                  waste < bestWaste ||
                  (waste === bestWaste && platinum < bestPlatinum) ||
                  (waste === bestWaste &&
                    platinum === bestPlatinum &&
                    gold < bestGold);

                if (better) {
                  bestWaste = waste;
                  bestPlatinum = platinum;
                  bestGold = gold;
                  bestResult = { bronze, gold, platinum, wooden, totalPoints };
                }

                if (isBestFound()) break;
              }
              if (isBestFound()) break;
            }
            if (isBestFound()) break;
          }

          if (bestResult) {
            if (bestResult.bronze > 0) {
              boxToOpen[2002] = bestResult.bronze;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 计划开 青铜宝箱: ${bestResult.bronze} 个 (积分: ${bestResult.bronze * 10})`,
                type: "info",
              });
            }
            if (bestResult.gold > 0) {
              boxToOpen[2003] = bestResult.gold;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 计划开 黄金宝箱: ${bestResult.gold} 个 (积分: ${bestResult.gold * 20})`,
                type: "info",
              });
            }
            if (bestResult.platinum > 0) {
              boxToOpen[2004] = bestResult.platinum;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 计划开 铂金宝箱: ${bestResult.platinum} 个 (积分: ${bestResult.platinum * 50})`,
                type: "info",
              });
            }
            if (bestResult.wooden > 0) {
              boxToOpen[2001] = (boxToOpen[2001] || 0) + bestResult.wooden;
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 计划开 木质宝箱: ${bestResult.wooden} 个 (积分: ${bestResult.wooden})`,
                type: "info",
              });
            }
            remainingPoints = 0;
          }
        }

        if (remainingPoints > 0) {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 现有宝箱无法凑满目标积分，还有 ${remainingPoints} 分未安排`,
            type: "error",
          });
        }

        const openPace = {
          ms: Math.max(700, delayConfig?.action || 0),
        };

        for (const box of boxPriority) {
          if (shouldStop.value) break;

          const count = boxToOpen[box.id] || 0;
          if (count <= 0) continue;

          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name} 开始开 ${box.name}: ${count} 个`,
            type: "info",
          });

          await openBoxSeries({
            tokenId,
            tokenName: token.name,
            itemId: box.id,
            boxName: box.name,
            target: count,
            paceRef: openPace,
            onProgress: (opened) =>
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} ${box.name} 开箱进度: ${opened}/${count}`,
                type: "info",
              }),
          });
        }

        await tokenStore.sendMessage(tokenId, "role_getroleinfo");
        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 按积分开箱完成 ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `按积分开箱失败: ${error.message}`,
          type: "error",
        });
      } finally {
        tokenStore.closeWebSocketConnection(tokenId);
        releaseConnectionSlot(tokenId);
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 连接已关闭  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
          type: "info",
        });
      }
    });

    await Promise.all(taskPromises);

    isRunning.value = false;
    currentRunningTokenId.value = null;
    message.success("按积分开箱结束");
  };

  return {
    batchOpenBox,
    batchOpenBoxByPoints,
    batchOpenPurpleShards,
    batchOpenOrangeShards,
    batchOpenRedShards,
    batchClaimBoxPointReward,
    batchClaimAchievement,
    batchClaimMail,
    batchFish,
    batchRecruit,
    batchHeroUpgrade,
    batchBookUpgrade,
    batchClaimStarRewards,
    batchClaimPeachTasks,
    batchGenieSweep,
    batchRedeemCodes,
  };
}
