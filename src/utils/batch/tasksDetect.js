/**
 * 检测类任务（只读，不消耗游戏资源）
 * 包含: batchCheckHallVassal（客厅咸臣/咸主检测）
 *
 * 判定依据（客户端解密包 + 前端 ws 埋点）：
 *   客厅右侧的「咸主」位：
 *     · 没被抓 → 只显示「咸主」占位文字
 *     · 被抓了 → 显示咸主的头像
 *   客户端 FeudatoryInfoDialog / RoomScene 的判定即：
 *     roleInfo.bossId > 0 表示「自己有咸主」（= 被抓成咸臣），
 *     roleInfo.bossHeadImg 就是咸主头像；
 *     roleInfo.feudatory 是自己抓到的咸臣列表；
 *     roleInfo.bossGold 为咸主累计贡献。
 *
 *   举例（历史报文里排行榜条目同名字段）：
 *     {"roleId":..., "bossId":0, "bossHeadImg":"", "bottleType":0, ...}
 *
 * 协议：
 *   role_getroleinfo {}            -> role_getroleinforesp { role: { ... , bossId, bossHeadImg, bossGold, feudatory } }
 *   rank_getroleinfo { roleId }    -> { roleInfo: { roleId, name, serverName } }（取咸主昵称）
 */

/**
 * 创建检测类任务执行器
 * @param {object} deps - 依赖项
 * @returns {object} 任务函数集合
 */
export function createTasksDetect(deps) {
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
    currentRunningTokenId,
  } = deps;

  /**
   * 批量检测「客厅是否被抓成咸臣」（看自己有没有咸主 bossId）
   * @returns {Promise<Array>} 每个账号一行的检测结果
   */
  const batchCheckHallVassal = async () => {
    if (isRunning.value || selectedTokens.value.length === 0) return [];
    isRunning.value = true;
    shouldStop.value = false;

    const rows = [];
    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 开始检测客厅咸主（${selectedTokens.value.length} 个账号）===`,
      type: "info",
    });

    const taskPromises = selectedTokens.value.map(async (tokenId) => {
      if (shouldStop.value) return;
      tokenStatus.value[tokenId] = "running";
      const token = tokens.value.find((t) => t.id === tokenId);
      if (!token) {
        tokenStatus.value[tokenId] = "failed";
        return;
      }
      let ownsSlot = false;
      const log = (text, type = "info") =>
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name}: ${text}`,
          type,
        });
      try {
        currentRunningTokenId.value = tokenId;
        await ensureConnection(tokenId, 2, (owned) => {
          ownsSlot = owned;
        });
        if (shouldStop.value)
          throw Object.assign(new Error("已停止"), { interrupted: true });

        const resp = await tokenStore.sendMessageWithPromise(
          tokenId,
          "role_getroleinfo",
          {},
          8000,
        );
        const role = resp?.role;
        const row = {
          tokenId,
          name: token.name,
          bossId: 0,
          bossName: "",
          bossGold: 0,
          servantCount: 0,
          status: "unknown",
          statusText: "未返回角色数据",
        };

        if (!role) {
          log("未返回 role 数据，无法判定", "warning");
        } else {
          const bossId = Number(role.bossId) || 0;
          const bossGold = Number(role.bossGold) || 0;
          const servantCount = role.feudatory
            ? Object.keys(role.feudatory).length
            : 0;
          row.bossId = bossId;
          row.bossGold = bossGold;
          row.servantCount = servantCount;

          if (bossId > 0) {
            row.status = "captured";
            // 查咸主昵称，失败不影响判定
            try {
              const info = await tokenStore.sendMessageWithPromise(
                tokenId,
                "rank_getroleinfo",
                {
                  bottleType: 0,
                  includeBottleTeam: false,
                  isSearch: false,
                  roleId: bossId,
                },
                5000,
              );
              row.bossName = info?.roleInfo?.name || "";
            } catch {
              row.bossName = "";
            }
            row.statusText = `已被抓成咸臣（咸主 ID ${bossId}）`;
            log(
              `客厅已被抓：咸主 ${row.bossName || "未知"} (ID ${bossId})` +
                (bossGold ? `，累计贡献 ${bossGold}` : "") +
                `；自己抓到的咸臣 ${servantCount} 个`,
              "warning",
            );
          } else {
            row.status = "free";
            row.statusText = "客厅显示「咸主」占位（未被抓）";
            log(`客厅显示「咸主」占位，未被抓；自己抓到的咸臣 ${servantCount} 个`, "success");
          }
        }

        rows.push(row);
        tokenStatus.value[tokenId] =
          row.status === "captured" ? "pending" : "completed";
      } catch (error) {
        tokenStatus.value[tokenId] = error.interrupted ? "stopped" : "failed";
        rows.push({
          tokenId,
          name: token.name,
          status: "error",
          statusText: error.message || "检测失败",
          bossId: 0,
          bossName: "",
          bossGold: 0,
          servantCount: 0,
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name}: 客厅检测失败 - ${error.message}`,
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
      }
    });

    try {
      await Promise.all(taskPromises);
    } finally {
      isRunning.value = false;
      currentRunningTokenId.value = null;
    }

    const captured = rows.filter((r) => r.status === "captured");
    if (captured.length === 0) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 客厅检测结束：共 ${rows.length} 个账号，没有被抓成咸臣的账号 ===`,
        type: "success",
      });
    } else {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 客厅检测结束：共 ${rows.length} 个账号，被抓 ${captured.length} 个：${captured
          .map((r) => `${r.name}${r.bossName ? `(咸主:${r.bossName})` : ""}`)
          .join("、")} ===`,
        type: "warning",
      });
    }
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `连接清理结束 (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
      type: "info",
    });

    return rows;
  };

  return { batchCheckHallVassal };
}
