import { isDungeonOpen, merchantConfig } from "@/utils/dreamConstants";

/**
 * 梦境类任务
 * 包含: batchmengjing, batchDreamPush, batchBuyDreamItems
 */

/**
 * 创建梦境类任务执行器
 * @param {object} deps - 依赖项
 * @returns {object} 任务函数集合
 */
export function createTasksDungeon(deps) {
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
    delayConfig = {},
  } = deps;

  /**
   * 一键梦境
   */
  const batchmengjing = async () => {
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
          message: `=== 开始咸王梦境: ${token.name} ===`,
          type: "info",
        });
        await ensureConnection(tokenId);
        if (shouldStop.value) return;
        const mjbattleTeam = { 0: 107 };
        const dayOfWeek = new Date().getDay();
        if (
          dayOfWeek === 0 ||
          dayOfWeek === 1 ||
          dayOfWeek === 3 ||
          dayOfWeek === 4
        ) {
          try {
            await tokenStore.sendMessageWithPromise(
              tokenId,
              "dungeon_selecthero",
              { battleTeam: mjbattleTeam },
              5000,
            );
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `=== ${token.name} 咸王梦境已完成 ===`,
              type: "success",
            });
          } catch (selErr) {
            const selMsg = selErr?.message || "";
            // 2600040 = 已经选择过上阵咸将，说明本期梦境早就选好了，属于正常情况
            if (/2600040/.test(selMsg)) {
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `=== ${token.name} 已选择过上阵咸将，无需重复选择 ===`,
                type: "success",
              });
            } else {
              throw selErr;
            }
          }
          await new Promise((r) => setTimeout(r, 500));
          tokenStatus.value[tokenId] = "completed";
        } else {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `=== ${token.name} 当前未在开放时间 ===`,
            type: "error",
          });
        }
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 咸王梦境失败: ${error.message || "未知错误"}`,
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
    message.success("批量梦境结束");
  };

  /**
   * 一键梦境自动推关
   * 咸王梦境里每场战斗对应一层，fight_startdungeon 可以连续推进，
   * 直到英雄阵亡 / 当日次数用完（2600050 / 2600080）为止。
   */
  const batchDreamPush = async () => {
    if (selectedTokens.value.length === 0) return;

    if (!isDungeonOpen()) {
      message.warning("当前不是梦境开放时间（周日/周一/周三/周四）");
      return;
    }

    isRunning.value = true;
    shouldStop.value = false;

    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    // 单账号最多推进多少场，防止异常死循环
    const MAX_BATTLES = 500;
    const DEFAULT_HERO_ID = 107; // 默认用吕布，和日常任务的梦境阵容一致

    // 梦境道具（OtherItemConf）：12 普通盐瓶+20%血 / 13 高级盐瓶满血 / 14 麻辣蘸料+50%血+50怒气
    const DREAM_ITEM = { heal20: 12, healFull: 13, healRage: 14 };
    const DREAM_ITEM_NAME = { 12: "普通盐瓶", 13: "高级盐瓶", 14: "麻辣蘸料" };

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;

      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);

      const pickHeroId = (dungeon) => {
        if (Number(dungeon?.activeHeroId) > 0) return Number(dungeon.activeHeroId);
        const team = dungeon?.battleTeam || {};
        for (const key of Object.keys(team)) {
          const heroId = Number(team[key]?.heroId || 0);
          if (heroId > 0) return heroId;
        }
        return 0;
      };

      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始梦境自动推关: ${token.name} ===`,
          type: "info",
        });

        await ensureConnection(tokenId);
        if (shouldStop.value) return;

        const roleRes = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          8000,
        );
        let dungeon = roleRes?.role?.dungeon;
        if (!dungeon) throw new Error("无法获取梦境数据");

        let heroId = pickHeroId(dungeon);
        if (!heroId) {
          // 还没选将：按 5 个位置的标准阵容提交（空位补 0）
          try {
            await tokenStore.sendMessageWithPromise(
              tokenId,
              "dungeon_selecthero",
              { battleTeam: { 0: DEFAULT_HERO_ID, 1: 0, 2: 0, 3: 0, 4: 0 } },
              8000,
            );
          } catch (err) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 梦境选将返回: ${err.message}`,
              type: "warning",
            });
          }
          const again = await tokenStore.sendMessageWithPromise(
            tokenId,
            "role_getroleinfo",
            {},
            8000,
          );
          dungeon = again?.role?.dungeon || dungeon;
          heroId = pickHeroId(dungeon) || DEFAULT_HERO_ID;
        }

        const startId = Number(dungeon.id) || 0;
        const startMaxId = Number(dungeon.maxId) || 0;
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 当前梦境进度: 第${startId}层，历史最高 ${startMaxId} 层，出战英雄 ${heroId}`,
          type: "info",
        });

        let battles = 0;
        let wins = 0;
        let losses = 0;
        let stopReason = "";
        let itemsUsed = 0;

        // 服务端返回的 dungeon 可能只是局部字段，这里只合并更新的部分，避免把 id/items 覆盖丢
        const mergeDungeon = (partial) => {
          if (!partial || typeof partial !== "object") return;
          for (const key of ["id", "maxId", "activeHeroId", "currMonsterId"]) {
            if (partial[key] !== undefined) dungeon[key] = partial[key];
          }
          if (partial.battleTeam) {
            dungeon.battleTeam = dungeon.battleTeam || {};
            for (const [slot, unit] of Object.entries(partial.battleTeam)) {
              dungeon.battleTeam[slot] = {
                ...(dungeon.battleTeam[slot] || {}),
                ...(unit || {}),
              };
            }
          }
          if (partial.items) {
            dungeon.items = { ...(dungeon.items || {}), ...partial.items };
          }
        };

        const heroState = () => {
          const team = dungeon?.battleTeam || {};
          const unit = team["0"] || team[0] || {};
          const hp = Number(unit.hp ?? 0);
          const maxHp = Number(unit.initHp ?? 0) || hp || 1;
          // 服务端局部返回里可能没带 energy（或给 -1 表示不适用），用 null 表示"未知"，避免误判成 0 怒气反复吃道具
          const energy =
            unit.energy === undefined ||
            unit.energy === null ||
            Number(unit.energy) < 0
              ? null
              : Number(unit.energy);
          return { hp, maxHp, energy, ratio: hp / maxHp };
        };

        const itemQty = (itemId) => {
          const entry = dungeon?.items?.[itemId] ?? dungeon?.items?.[String(itemId)];
          return Number(entry?.quantity ?? entry?.num ?? 0) || 0;
        };

        const useDreamItem = async (itemId) => {
          const res = await tokenStore.sendMessageWithPromise(
            tokenId,
            "dungeon_useitem",
            { itemId: Number(itemId), heroId },
            8000,
          );
          mergeDungeon(res?.role?.dungeon || res?.dungeon);
          // 局部返回里被置空的道具要同步成 0
          if (!dungeon.items) dungeon.items = {};
          if (dungeon.items[itemId] === null || dungeon.items[String(itemId)] === null) {
            delete dungeon.items[itemId];
            delete dungeon.items[String(itemId)];
          }
          return res;
        };

        // 开打前按血量/怒气补道具：优先麻辣蘸料（半血+怒气），其次高级盐瓶、普通盐瓶
        const topUpBeforeBattle = async () => {
          let used = 0;
          while (!shouldStop.value && used < 2) {
            const { ratio, energy } = heroState();
            const needHeal = ratio < 0.95;
            const needRage = energy !== null && energy < 50;
            let pick = 0;
            if (itemQty(DREAM_ITEM.healRage) > 0 && (needHeal || needRage)) {
              pick = DREAM_ITEM.healRage;
            } else if (itemQty(DREAM_ITEM.healFull) > 0 && ratio < 0.5) {
              pick = DREAM_ITEM.healFull;
            } else if (itemQty(DREAM_ITEM.heal20) > 0 && ratio < 0.7) {
              pick = DREAM_ITEM.heal20;
            }
            if (!pick) break;

            const ok = await useDreamItem(pick).then(
              () => true,
              (err) => {
                addLog({
                  time: new Date().toLocaleTimeString(),
                  message: `${token.name} 使用${DREAM_ITEM_NAME[pick]}失败: ${err.message || "未知错误"}`,
                  type: "warning",
                });
                return false;
              },
            );
            if (!ok) break;

            itemsUsed++;
            used++;
            const after = heroState();
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 使用${DREAM_ITEM_NAME[pick]}：血量 ${Math.round(after.ratio * 100)}%，怒气 ${after.energy === null ? "未知" : after.energy}`,
              type: "info",
            });
          }
        };

        while (!shouldStop.value && battles < MAX_BATTLES) {
          // 英雄血量归零就没必要再打了
          const hpNow = heroState().hp;
          if (hpNow <= 0) {
            stopReason = "出战英雄血量已耗尽";
            break;
          }

          try {
            await topUpBeforeBattle();

            const res = await tokenStore.sendMessageWithPromise(
              tokenId,
              "fight_startdungeon",
              { heroId },
              15000,
            );
            battles++;
            if (res?.isWin) wins++;
            else losses++;

            mergeDungeon(res?.dungeon || res?.role?.dungeon);

            if (battles % 10 === 0) {
              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 梦境推进中: 第${dungeon?.id ?? "-"}层（胜 ${wins} / 负 ${losses}）`,
                type: "info",
              });
            }

            if (!res?.isWin) {
              stopReason = "本场战斗失败，英雄阵亡";
              break;
            }
          } catch (err) {
            const msg = err?.message || "";
            if (/2600050|2600080/.test(msg)) {
              stopReason = "今日次数或英雄耐久已用完";
            } else if (/400080/.test(msg)) {
              stopReason = "战斗条件不满足（可能未在开放时间或阵容异常）";
            } else {
              stopReason = `战斗异常: ${msg}`;
            }
            break;
          }

          await new Promise((r) =>
            setTimeout(r, Math.max(300, delayConfig.battle || 0)),
          );
        }

        if (battles >= MAX_BATTLES) stopReason = `达到单账号上限 ${MAX_BATTLES} 场`;

        const endId = Number(dungeon?.id) || 0;
        const endMaxId = Number(dungeon?.maxId) || 0;

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 梦境自动推关结束: 共 ${battles} 场（胜${wins}/负${losses}），推进到第${endId}层，历史最高 ${endMaxId} 层，使用道具 ${itemsUsed} 个${stopReason ? `，停止原因：${stopReason}` : ""}`,
          type: wins > 0 ? "success" : "warning",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 梦境自动推关失败: ${error.message || "未知错误"}`,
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
    message.success("批量梦境自动推关结束");
  };

  /**
   * 一键购买梦境商品
   */
  const batchBuyDreamItems = async () => {
    if (selectedTokens.value.length === 0) return;

    if (!isDungeonOpen()) {
      message.warning("当前不是梦境开放时间（周三/周四/周日/周一）");
      return;
    }

    const purchaseList = batchSettings.dreamPurchaseList || [];
    if (purchaseList.length === 0) {
      message.warning("请先在设置中配置购买清单");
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
      try {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== 开始梦境购买: ${token.name} ===`,
          type: "info",
        });
        await ensureConnection(tokenId);

        // 1. 获取角色信息以获得商店数据
        const roleInfo = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          15000,
        );

        if (
          !roleInfo ||
          !roleInfo.role ||
          !roleInfo.role.dungeon ||
          !roleInfo.role.dungeon.merchant
        ) {
          throw new Error("无法获取梦境商店数据");
        }

        const merchantData = roleInfo.role.dungeon.merchant;
        const levelId = roleInfo.role.levelId || 0;
        let successCount = 0;
        let failCount = 0;

        const operations = [];

        for (const itemKey of purchaseList) {
          const [targetMerchantId, targetItemIndex] = itemKey
            .split("-")
            .map(Number);

          const merchantItems = merchantData[targetMerchantId];
          if (merchantItems) {
            for (let pos = 0; pos < merchantItems.length; pos++) {
              if (merchantItems[pos] === targetItemIndex) {
                operations.push({
                  merchantId: targetMerchantId,
                  index: targetItemIndex,
                  pos,
                });
              }
            }
          }
        }
        operations.sort((a, b) => {
          if (a.merchantId !== b.merchantId) return a.merchantId - b.merchantId;
          return b.pos - a.pos;
        });

        for (const op of operations) {
          if (shouldStop.value) break;

          if (levelId < 4000) {
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name} 关卡数小于4000，无法购买`,
              type: "warning",
            });
            return;
          }

          try {
            const response = await tokenStore.sendMessageWithPromise(
              tokenId,
              "dungeon_buymerchant",
              {
                id: op.merchantId,
                index: op.index,
                pos: op.pos,
              },
              5000,
            );

            if (response && response.reward) {
              successCount++;
              const merchantName = merchantConfig[op.merchantId]
                ? merchantConfig[op.merchantId].name
                : `商人${op.merchantId}`;
              const itemName =
                merchantConfig[op.merchantId] &&
                merchantConfig[op.merchantId].items[op.index]
                  ? merchantConfig[op.merchantId].items[op.index]
                  : `商品${op.index}`;

              addLog({
                time: new Date().toLocaleTimeString(),
                message: `${token.name} 购买成功: ${merchantName} - ${itemName}`,
                type: "success",
              });
            } else {
              failCount++;
            }
          } catch (err) {
            failCount++;
          }
          await new Promise((r) => setTimeout(r, 500));
        }

        tokenStatus.value[tokenId] = "completed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `=== ${token.name} 梦境购买完成: 成功${successCount}, 失败${failCount} ===`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        tokenStatus.value[tokenId] = "failed";
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 梦境购买失败: ${error.message || "未知错误"}`,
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
    message.success("批量梦境购买结束");
  };

  return {
    batchmengjing,
    batchDreamPush,
    batchBuyDreamItems,
  };
}
