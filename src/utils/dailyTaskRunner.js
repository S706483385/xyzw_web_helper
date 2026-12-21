import {
  fillHangUpTime,
  getClaimablePointRewards,
  getDailyTaskStates,
  loadDailyTaskConfig,
  runWithDailyTaskLock,
} from "@/utils/dailyTaskState";

const taskLabels = {
  1: "登录游戏",
  2: "分享游戏",
  3: "赠送好友金币",
  4: "招募",
  5: "领取挂机奖励",
  6: "点金",
  7: "开启宝箱",
  12: "黑市购买",
  13: "竞技场战斗",
  14: "收获盐罐",
};

/**
 * 这些错误码表示「今天已经领过 / 条件不满足 / 没买月卡 / 未加入俱乐部」，
 * 属于正常的业务拒绝，说明这个步骤无需执行，不能算失败。
 * 否则每个账号每轮都会挂 6~10 个"步骤待继续"，看起来像日常没做完。
 */
const BENIGN_TASK_CODES = new Set([
  "1000020", // 今天已经领取过奖励了（每日礼包）
  "1400010", // 没有购买该月卡，不能领取每日奖励
  "12000116", // 今日已领取免费奖励（珍宝阁）
  "3300060", // 扫荡条件不满足（灯神）
  "3500020", // 没有可领取的奖励（通行证）
  "2300070", // 未加入俱乐部（军团 BOSS / 俱乐部签到）
  "400000", // 物品不存在 / 已用完（免费扭蛋等）
  "200020", // 出了点小问题（免费扭蛋次数已用尽时也会返回此码）
]);

/**
 * 每日BOSS 每天只能打 3 次。打完之后服务端对再次调用统一返回
 * 400340「操作过快，请稍后重试」，重试也过不去 —— 之前把它当失败，
 * 导致同一天第二次跑批量时所有账号都卡在「每日BOSS 1/3」永远 pending。
 * 这里按 token + 服务器 dailyTime 记录已打次数，打完就不再发起请求。
 */
const DAILY_BOSS_TOTAL = 3;
const dailyBossStorageKey = (tokenId) => `daily-boss-count:${tokenId}`;
const readDailyBossCount = (tokenId, taskDay) => {
  try {
    const raw = localStorage.getItem(dailyBossStorageKey(tokenId));
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed?.day !== taskDay) return 0;
    const count = Number(parsed.count) || 0;
    return Math.min(Math.max(count, 0), DAILY_BOSS_TOTAL);
  } catch {
    return 0;
  }
};
const writeDailyBossCount = (tokenId, taskDay, count) => {
  try {
    localStorage.setItem(
      dailyBossStorageKey(tokenId),
      JSON.stringify({
        day: taskDay,
        count: Math.min(Math.max(count, 0), DAILY_BOSS_TOTAL),
      }),
    );
  } catch {
    // localStorage 不可用时只是失去记忆，不影响本轮执行
  }
};

const getTodayBossId = (dailyTime) => {
  const DAY_BOSS_MAP = [9904, 9905, 9901, 9902, 9903, 9904, 9905]; // 周日~周六
  const dayOfWeek = new Date((dailyTime + 8 * 60 * 60) * 1000).getUTCDay();
  return DAY_BOSS_MAP[dayOfWeek];
};

export class DailyTaskRunner {
  constructor(tokenStore, delaySettings = null, options = {}) {
    this.loadConfig = options.loadConfig || loadDailyTaskConfig;
    this.sleep =
      options.sleep ||
      ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.tokenStore = tokenStore;
    this.delaySettings = delaySettings || {
      commandDelay: 500,
      taskDelay: 500,
    };
  }

  log(message, type = "info") {
    if (this.callbacks?.onLog) {
      this.callbacks.onLog({
        time: new Date().toLocaleTimeString(),
        message,
        type,
      });
    }
  }

  /**
   * Send once; uncertain results stop this run and require a fresh server snapshot.
   * @param {string} tokenId Account identity.
   * @param {Function} request Transport call without automatic retries.
   * @returns {Promise<*>} Server response.
   */
  async sendRequest(tokenId, request) {
    if (!this.restoringFormation) this.throwIfInterrupted(tokenId);
    const response = await request();
    if (!this.restoringFormation) this.throwIfInterrupted(tokenId);
    return response;
  }

  async executeGameCommand(
    tokenId,
    cmd,
    params = {},
    description = "",
    timeout = 8000,
  ) {
    try {
      if (description) this.log(`执行: ${description}`);
      this.roleStateDirty = true;
      const result = await this.sendRequest(tokenId, () =>
        this.tokenStore.sendMessageWithPromise(tokenId, cmd, params, timeout),
      );
      await this.sleep(this.delaySettings.commandDelay);
      if (description)
        this.log(
          `${description} - ${this.activeCondition !== undefined ? "请求成功，待服务器确认任务状态" : "成功"}`,
          this.activeCondition !== undefined ? "info" : "success",
        );
      return result;
    } catch (error) {
      if (description) {
        const token = this.tokenStore.gameTokens.find((t) => t.id === tokenId);
        const tokenName = token?.name || tokenId;
        this.log(
          `[${tokenName}] ${description} - 失败: ${error.message}`,
          "error",
        );
      }
      throw error;
    }
  }

  async switchToFormationIfNeeded(tokenId, targetFormation, formationName) {
    try {
      if (!Number.isInteger(targetFormation) || targetFormation <= 0)
        throw new Error("目标阵容无效，停止切换");
      this.log(`检查${formationName}配置...`);
      const teamInfo = await this.executeGameCommand(
        tokenId,
        "presetteam_getinfo",
        {},
        "获取阵容信息",
      );

      if (!teamInfo || !teamInfo.presetTeamInfo) {
        this.log(`阵容信息异常: ${JSON.stringify(teamInfo)}`, "warning");
      }

      const currentFormation = teamInfo?.presetTeamInfo?.useTeamId;
      if (!Number.isInteger(currentFormation))
        throw new Error("服务器未提供有效阵容，停止切换");
      if (this.originalFormation === undefined)
        this.originalFormation = currentFormation;
      this.log(`当前阵容: ${currentFormation}`);

      if (currentFormation === targetFormation) {
        this.log(
          `当前已是${formationName}${targetFormation}，无需切换`,
          "success",
        );
        return false;
      }

      this.log(
        `当前阵容: ${currentFormation}, 目标阵容: ${targetFormation}，开始切换...`,
      );
      // A lost acknowledgement can still follow a server-side switch.
      this.formationChanged = true;
      await this.executeGameCommand(
        tokenId,
        "presetteam_saveteam",
        { teamId: targetFormation },
        `切换到${formationName}${targetFormation}`,
      );

      this.log(`成功切换到${formationName}${targetFormation}`, "success");
      return true;
    } catch (error) {
      this.log(`阵容检查或切换失败: ${error.message}`, "error");
      throw error;
    }
  }

  loadSettings(roleId) {
    try {
      const raw = localStorage.getItem(`daily-settings:${roleId}`);
      const defaultSettings = {
        arenaFormation: 1,
        bossFormation: 1,
        bossTimes: 2,
        claimBottle: true,
        payRecruit: true,
        openBox: true,
        arenaEnable: true,
        claimHangUp: true,
        claimEmail: true,
        blackMarketPurchase: true,
        freeGachaEnable: true,
      };
      return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
    } catch (error) {
      console.error("Failed to load settings:", error);
      return null;
    }
  }

  /** Check cancellation and live connection before starting another operation. */
  throwIfInterrupted(tokenId) {
    const stopped = this.callbacks?.shouldStop?.();
    const status = this.tokenStore.getWebSocketStatus?.(tokenId);
    if (stopped || (status && status !== "connected")) {
      const error = new Error(
        stopped
          ? "任务已停止，再次执行将根据服务器任务列表补差"
          : "WebSocket 已断开，停止执行并等待重新查询服务器状态",
      );
      error.interrupted = true;
      throw error;
    }
  }

  /**
   * Read uncached server progress; a response after disconnect is not accepted.
   * @param {string} tokenId Account to query.
   * @returns {Promise<object>} Validated current role snapshot.
   * @throws {Error} On missing task data, a changed task day or disconnected transport.
   */
  async refreshServerRole(tokenId) {
    try {
      this.throwIfInterrupted(tokenId);
      const response = await this.sendRequest(tokenId, () =>
        this.tokenStore.sendGetRoleInfo(tokenId, {}, 2),
      );
      await this.sleep(this.delaySettings.commandDelay);
      this.throwIfInterrupted(tokenId);
      const role = response?.role;
      const states = getDailyTaskStates(role, this.taskConfig);
      if (
        this.taskDay !== undefined &&
        role.dailyTask.dailyTime !== this.taskDay
      ) {
        const error = new Error(
          "服务器每日任务已重置，请重新开始获取当日任务列表",
        );
        error.interrupted = true;
        throw error;
      }
      this.roleData = role;
      this.roleStateDirty = false;
      for (const state of states) {
        const signature = `${state.status}:${state.progress}/${state.required}`;
        if (this.loggedTaskStates?.get(state.condition) === signature) continue;
        this.loggedTaskStates?.set(state.condition, signature);
        const label = taskLabels[state.condition] || `任务${state.id}`;
        const status =
          state.status === "claimed"
            ? "已完成并领奖，跳过"
            : state.status === "claimable"
              ? "已完成，待领奖，跳过重复操作"
              : `未完成，剩余 ${state.remaining}`;
        this.log(
          `${label}: ${state.progress}/${state.required} · ${status}`,
          state.status === "pending" ? "info" : "success",
        );
      }
      const progress = Math.floor(
        (states.filter((state) => state.status === "claimed").length /
          states.length) *
          100,
      );
      if (progress !== this.reportedProgress) {
        this.reportedProgress = progress;
        this.callbacks?.onProgress?.(progress);
      }
      return role;
    } catch (error) {
      if (error.interrupted) throw error;
      const failure = new Error(error.message || "读取服务器任务列表失败");
      failure.serverStateUnavailable = true;
      throw failure;
    }
  }

  /**
   * 取某个完成条件对应的服务器任务状态。
   *
   * 游戏更新后官方配置可能删掉/合并某些条件（例如 13 号竞技场任务被拆分），
   * 以前这里直接 throw，会让整轮补差中断；现在降级成"该步骤跳过"，
   * 只警告一次，其余任务照常补差。
   */
  getTaskState(condition) {
    const task = getDailyTaskStates(this.roleData, this.taskConfig).find(
      (item) => item.condition === condition,
    );
    if (task) return task;
    this.missingConditions ??= new Set();
    if (!this.missingConditions.has(condition)) {
      this.missingConditions.add(condition);
      this.log(
        `官方任务配置里没有完成条件 ${condition}（游戏可能已更新），该步骤跳过`,
        "warning",
      );
    }
    return {
      condition,
      required: 0,
      progress: 0,
      remaining: 0,
      status: "unknown",
      missing: true,
    };
  }

  /**
   * Fill remaining server task counters and claim only eligible unclaimed rewards.
   * @param {string} tokenId Account identity.
   * @param {object} callbacks Log, progress and cancellation hooks.
   * @param {object|null} customSettings Optional task settings.
   * @returns {Promise<object>} Execution counts without any local completion record.
   */
  async run(tokenId, callbacks = {}, customSettings = null) {
    return runWithDailyTaskLock(tokenId, () =>
      this.runTasks(tokenId, callbacks, customSettings),
    );
  }

  async runTasks(tokenId, callbacks = {}, customSettings = null) {
    this.callbacks = callbacks;
    this.taskDay = undefined;
    this.activeCondition = undefined;
    this.originalFormation = undefined;
    this.formationChanged = false;
    this.roleStateDirty = true;
    this.reportedProgress = undefined;
    this.loggedTaskStates = new Map();
    this.throwIfInterrupted(tokenId);
    const settings = customSettings || this.loadSettings(tokenId);
    if (!settings) throw new Error("每日任务设置无法读取");
    this.log("读取服务器任务配置与当前任务列表...");
    this.taskConfig = await this.loadConfig(
      {
        sendMessageWithPromise: (id, cmd, params, timeout) =>
          this.sendRequest(id, () =>
            this.tokenStore.sendMessageWithPromise(id, cmd, params, timeout),
          ),
      },
      tokenId,
    );
    const roleData = await this.refreshServerRole(tokenId);
    this.taskDay = roleData.dailyTask.dailyTime;

    this.log("开始执行每日任务补差");

    // A reached target is completed even when its points are not yet claimed.
    const isTaskCompleted = (condition) =>
      this.getTaskState(condition).remaining === 0;
    const statistics = roleData.statistics ?? {};
    const statisticsTime = roleData.statisticsTime ?? {};
    // Server dailyTime defines the reset boundary; browser dates are not completion evidence.
    const isTodayAvailable = (stamp) =>
      !Number.isFinite(stamp) || stamp < roleData.dailyTask.dailyTime;

    // 官方字段：area:arena:last = 今日竞技场战斗总次数（实测可为 6/9，不是"剩余免费次数"），
    // statisticsTime[area:arena:last] = 该计数最后更新时间。
    // 游戏每日前 3 场免费，协议不暴露剩余免费次数，故用"今日已打场次"推算还需补几场：
    // 以前写成 3 - 已打场次 当作"剩余免费"，已打 9 场时恒为 0，只跑 1 场就收工。
    const ARENA_DAILY_FREE = 3;
    const getArenaUsedToday = (role = this.roleData) => {
      const statKey = "area:arena:last";
      const statsTime = role.statisticsTime?.[statKey];
      const isToday =
        Number.isFinite(statsTime) &&
        statsTime >= (role.dailyTask?.dailyTime || 0);
      return isToday ? Number(role.statistics?.[statKey]) || 0 : 0;
    };

    const taskList = [];

    // 1. 基础任务
    if (!isTaskCompleted(2)) {
      taskList.push({
        name: "分享一次游戏",
        condition: 2,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "system_mysharecallback",
            { isSkipShareCard: true, type: 3 },
            "分享游戏",
          ),
      });
    }

    if (!isTaskCompleted(3)) {
      taskList.push({
        name: "赠送好友金币",
        condition: 3,
        execute: () =>
          this.executeGameCommand(tokenId, "friend_batch", {}, "赠送好友金币"),
      });
    }

    if (!isTaskCompleted(4)) {
      const freeRecruit = isTodayAvailable(statistics["recruit:one:free"]);
      const paidRecruit =
        this.getTaskState(4).remaining - (freeRecruit ? 1 : 0);
      if (freeRecruit)
        taskList.push({
          name: "免费招募",
          condition: 4,
          execute: () =>
            this.executeGameCommand(
              tokenId,
              "hero_recruit",
              { recruitType: 3, recruitNumber: 1 },
              "免费招募",
            ),
        });

      if (settings.payRecruit && paidRecruit > 0) {
        taskList.push({
          name: "付费招募",
          condition: 4,
          execute: () =>
            this.executeGameCommand(
              tokenId,
              "hero_recruit",
              { recruitType: 1, recruitNumber: paidRecruit },
              "付费招募补足服务器任务进度",
            ),
        });
      }
    }

    if (!isTaskCompleted(6)) {
      const remaining = this.getTaskState(6).remaining;
      for (let i = 0; i < remaining; i++) {
        taskList.push({
          name: `免费点金 ${i + 1}/${remaining}`,
          condition: 6,
          execute: () =>
            this.executeGameCommand(
              tokenId,
              "system_buygold",
              { buyNum: 1 },
              `免费点金 ${i + 1}`,
            ),
        });
      }
    }

    if (!isTaskCompleted(5) && settings.claimHangUp) {
      const remaining = this.getTaskState(5).remaining;
      for (let i = 0; i < remaining; i++) {
        taskList.push({
          name: `领取挂机奖励 ${i + 1}/${remaining}`,
          condition: 5,
          execute: async () => {
            const interval = this.taskConfig.hangUpClaimInterval;
            if (interval) {
              const serverTime =
                this.tokenStore.wsConnections?.[tokenId]?.client?.serverTime;
              const lastTime = roleData.hangUp?.lastTime;
              const wait =
                i === 0 &&
                Number.isFinite(serverTime) &&
                Number.isFinite(lastTime)
                  ? Math.max(lastTime * 1000 + interval - serverTime, 0)
                  : interval;
              await this.sleep(wait);
            }
            return this.executeGameCommand(
              tokenId,
              "system_claimhangupreward",
              {},
              `领取挂机奖励 ${i + 1}/${remaining}`,
            );
          },
        });
      }
    }

    // Help slots can be empty even after the daily goal and its points were claimed.
    if (settings.claimHangUp) {
      taskList.push({
        name: "按服务器槽位补足挂机加钟",
        execute: async () => {
          try {
            const result = await fillHangUpTime({
              tokenStore: this.tokenStore,
              tokenId,
              readRole: async () => ({
                role: await this.refreshServerRole(tokenId),
              }),
              sendCommand: () =>
                this.executeGameCommand(
                  tokenId,
                  "system_mysharecallback",
                  { isSkipShareCard: true, type: 2 },
                  "挂机加钟",
                ),
              check: () => this.throwIfInterrupted(tokenId),
              onLog: (message) => this.log(message),
              sleep: this.sleep,
              delay: 0,
            });
            return result.remaining === 0;
          } catch (error) {
            if (!error.hangUpStateUnavailable) throw error;
            this.log(`${error.message}，加钟保留待继续`, "warning");
            return false;
          }
        },
      });
    }

    if (!isTaskCompleted(7) && settings.openBox) {
      taskList.push({
        name: "开启木质宝箱",
        condition: 7,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "item_openbox",
            { itemId: 2001, number: 10 },
            "开启木质宝箱10个",
          ),
      });
    }

    if (!isTaskCompleted(14) && settings.claimBottle) {
      taskList.push({
        name: "停止盐罐计时",
        condition: 14,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "bottlehelper_stop",
            {},
            "停止盐罐计时",
          ),
      });
      taskList.push({
        name: "开始盐罐计时",
        condition: 14,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "bottlehelper_start",
            {},
            "开始盐罐计时",
          ),
      });

      taskList.push({
        name: "领取盐罐奖励",
        condition: 14,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "bottlehelper_claim",
            {},
            "领取盐罐奖励",
          ),
      });
    }

    // 2. 竞技场（每日前 3 场免费：按今日已打场次补齐到 3 场，多出来的不打，避免扣门票）
    const arenaUsedAtStart = getArenaUsedToday();
    if (
      settings.arenaEnable &&
      (arenaUsedAtStart < ARENA_DAILY_FREE || !isTaskCompleted(13))
    ) {
      taskList.push({
        name: "竞技场免费挑战",
        execute: async () => {
          this.log(
            `开始竞技场免费战斗流程（今日已打 ${arenaUsedAtStart}/${ARENA_DAILY_FREE} 场）`,
          );
          const hour = new Date().getHours();
          if (!settings.ignoreTimeCheck && hour < 6) {
            this.log("当前时间未到6点，跳过竞技场战斗", "warning");
            return false;
          }
          if (!settings.ignoreTimeCheck && hour > 22) {
            this.log("当前时间已过22点，跳过竞技场战斗", "warning");
            return false;
          }

          // 计划场次：只补当日剩余的免费场次，不再为凑任务条件额外打付费场
          // （付费场会消耗元宝/挑战券，用户明确要求只用免费的）
          const plannedFights = Math.max(
            ARENA_DAILY_FREE - getArenaUsedToday(),
            0,
          );
          if (plannedFights === 0) {
            this.log("今日竞技场免费次数已用完，跳过（不使用付费场次）", "info");
            return true;
          }

          await this.switchToFormationIfNeeded(
            tokenId,
            settings.arenaFormation,
            "竞技场阵容",
          );
          // 进场一次即可：重复 arena_startarea 会被服务端拒绝并中断后续挑战
          try {
            await this.executeGameCommand(
              tokenId,
              "arena_startarea",
              {},
              "开始竞技场",
            );
          } catch (e) {
            this.log(`进入竞技场提示: ${e.message}`, "info");
          }

          let battleCount = 0;
          while (battleCount < plannedFights) {
            battleCount++;
            this.log(
              `竞技场战斗 第${battleCount}/${plannedFights}场（今日累计 ${getArenaUsedToday()}/${ARENA_DAILY_FREE}）`,
            );

            let targets;
            try {
              targets = await this.executeGameCommand(
                tokenId,
                "arena_getareatarget",
                {},
                `获取竞技场目标${battleCount}`,
              );
            } catch (e) {
              this.log(`第${battleCount}场获取目标失败，停止本账号竞技场: ${e.message}`, "warning");
              break;
            }

            const targetId = targets?.roleList?.[0]?.roleId;
            if (!targetId) {
              this.log(
                `竞技场战斗第${battleCount}场 - 未找到可用目标: ${JSON.stringify(targets)}`,
                "warning",
              );
              break;
            }

            try {
              await this.executeGameCommand(
                tokenId,
                "fight_startareaarena",
                { targetId },
                `竞技场战斗第${battleCount}场`,
                10000,
              );
            } catch (e) {
              // 免费用完/无门票时服务端会拒绝，此时停手不再硬打
              this.log(`第${battleCount}场战斗失败，停止本账号竞技场: ${e.message}`, "warning");
              break;
            }

            await this.refreshServerRole(tokenId);
            await this.sleep(1200);
          }

          this.log(
            `竞技场战斗流程结束，本次执行 ${battleCount} 场，今日累计 ${getArenaUsedToday()}/${ARENA_DAILY_FREE} 场`,
          );
          return true;
        },
      });
    }

    // 3. BOSS
    if (settings.bossTimes > 0) {
      let alreadyLegionBoss = statistics["legion:boss"] ?? 0;
      if (isTodayAvailable(statisticsTime["legion:boss"])) {
        alreadyLegionBoss = 0;
      }
      const remainingLegionBoss = Math.max(
        settings.bossTimes - alreadyLegionBoss,
        0,
      );

      if (remainingLegionBoss > 0) {
        taskList.push({
          name: "军团BOSS阵容检查",
          checkOnly: true,
          execute: () =>
            this.switchToFormationIfNeeded(
              tokenId,
              settings.bossFormation,
              "BOSS阵容",
            ),
        });
        for (let i = 0; i < remainingLegionBoss; i++) {
          taskList.push({
            name: `军团BOSS ${i + 1}/${remainingLegionBoss}`,
            execute: () =>
              this.executeGameCommand(
                tokenId,
                "fight_startlegionboss",
                {},
                `军团BOSS ${i + 1}`,
                12000,
              ),
          });
        }
      }
    }

    const todayBossId = getTodayBossId(roleData.dailyTask.dailyTime);
    taskList.push({
      name: "每日BOSS阵容检查",
      checkOnly: true,
      execute: () =>
        this.switchToFormationIfNeeded(
          tokenId,
          settings.bossFormation,
          "BOSS阵容",
        ),
    });
    const bossDoneToday = readDailyBossCount(tokenId, roleData.dailyTask.dailyTime);
    if (bossDoneToday >= DAILY_BOSS_TOTAL) {
      this.log(
        `每日BOSS: 今日 ${DAILY_BOSS_TOTAL} 次已打完，跳过（再打会被服务端判操作过快）`,
        "info",
      );
    }
    for (let i = bossDoneToday; i < DAILY_BOSS_TOTAL; i++) {
      taskList.push({
        name: `每日BOSS ${i + 1}/${DAILY_BOSS_TOTAL}`,
        isDailyBoss: true,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "fight_startboss",
            { bossId: todayBossId },
            `每日BOSS ${i + 1}`,
            12000,
          ),
      });
    }
    // 4. 固定奖励
    const fixedRewards = [
      ...(Object.values(roleData.signInReward ?? {}).some(
        (stamp) => !isTodayAvailable(stamp),
      )
        ? []
        : [{ name: "福利签到", cmd: "system_signinreward" }]),
      ...(isTodayAvailable(statisticsTime["legion:sign:in"])
        ? [{ name: "俱乐部", cmd: "legion_signin" }]
        : []),
      { name: "领取每日礼包", cmd: "discount_claimreward" },
      ...(isTodayAvailable(roleData.cardTime?.[1]?.lastClaimTime)
        ? [{ name: "领取免费礼包", cmd: "card_claimreward" }]
        : []),
      ...(isTodayAvailable(roleData.cardTime?.[4003]?.lastClaimTime)
        ? [
            {
              name: "领取永久卡礼包",
              cmd: "card_claimreward",
              params: { cardId: 4003 },
            },
          ]
        : []),
    ];

    if (settings.claimEmail) {
      fixedRewards.push({
        name: "领取邮件奖励",
        cmd: "mail_claimallattachment",
      });
    }

    fixedRewards.forEach((reward) => {
      taskList.push({
        name: reward.name,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            reward.cmd,
            reward.params || {},
            reward.name,
          ),
      });
    });

    taskList.push({
      name: "开始领取珍宝阁礼包",
      execute: () =>
        this.executeGameCommand(
          tokenId,
          "collection_goodslist",
          {},
          "开始领取珍宝阁礼包",
        ),
    });
    taskList.push({
      name: "领取珍宝阁免费礼包",
      execute: () =>
        this.executeGameCommand(
          tokenId,
          "collection_claimfreereward",
          {},
          "领取珍宝阁免费礼包",
        ),
    });

    if (
      settings.freeGachaEnable !== false &&
      isTodayAvailable(statistics["gacha:free"])
    ) {
      taskList.push({
        name: "免费扭蛋",
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "gacha_drawreward",
            { num: 1, isGroup: false },
            "免费扭蛋",
          ),
      });
    }

    // 5. 免费活动
    // 免费钓鱼只有「最后使用时间」这一个服务器字段，没有当日已用次数，
    // 所以这里仍然列 3 次，但整组标记 quotaGroup：一旦某次被服务端拒绝就停掉整组，
    // 剩下的按「无需执行」计，不再逐条报错（手动钓过 1 次、活动期次数变化都能兜住）。
    if (isTodayAvailable(statistics["artifact:normal:lottery:time"])) {
      for (let i = 0; i < 3; i++) {
        taskList.push({
          name: `免费钓鱼 ${i + 1}/3`,
          quotaGroup: "freeFishing",
          execute: () =>
            this.executeGameCommand(
              tokenId,
              "artifact_lottery",
              { lotteryNumber: 1, newFree: true, type: 1 },
              `免费钓鱼 ${i + 1}`,
            ),
        });
      }
    }

    const kingdoms = ["魏国", "蜀国", "吴国", "群雄"];
    for (let gid = 1; gid <= 4; gid++) {
      if (isTodayAvailable(statisticsTime[`genie:daily:free:${gid}`])) {
        taskList.push({
          name: `${kingdoms[gid - 1]}灯神免费扫荡`,
          execute: () =>
            this.executeGameCommand(
              tokenId,
              "genie_sweep",
              { genieId: gid },
              `${kingdoms[gid - 1]}灯神免费扫荡`,
            ),
        });
      }
    }

    const claimedSweepTickets = isTodayAvailable(
      statisticsTime["genie:sweep:buy"],
    )
      ? 0
      : Math.max(Number(statistics["genie:sweep:buy"]) || 0, 0);
    for (let i = claimedSweepTickets; i < 3; i++) {
      taskList.push({
        name: `领取免费扫荡卷 ${i + 1}/3`,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "genie_buysweep",
            {},
            `领取免费扫荡卷 ${i + 1}`,
          ),
      });
    }

    // 6. 黑市
    if (!isTaskCompleted(12) && settings.blackMarketPurchase) {
      taskList.push({
        name: "黑市购买1次物品",
        condition: 12,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "store_purchase",
            { goodsId: 1 },
            "黑市购买1次物品",
          ),
      });
    }

    // 咸王梦境
    const mengyandayOfWeek = new Date(
      (roleData.dailyTask.dailyTime + 8 * 60 * 60) * 1000,
    ).getUTCDay();
    if ([0, 1, 3, 4].includes(mengyandayOfWeek)) {
      const mjbattleTeam = { 0: 107 };
      taskList.push({
        name: "咸王梦境",
        execute: async () => {
          try {
            return await this.executeGameCommand(
              tokenId,
              "dungeon_selecthero",
              { battleTeam: mjbattleTeam },
              "咸王梦境",
            );
          } catch (err) {
            // 2600040 = 已经选择过上阵咸将（本期梦境已选好），属于正常情况
            if (/2600040/.test(err?.message || "")) {
              this.log("咸王梦境 - 已选择过上阵咸将，跳过", "info");
              return null;
            }
            throw err;
          }
        },
      });
    }

    // 深海灯神
    if (
      mengyandayOfWeek === 1 &&
      isTodayAvailable(statisticsTime[`genie:daily:free:5`])
    ) {
      taskList.push({
        name: "深海灯神",
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "genie_sweep",
            { genieId: 5, sweepCnt: 1 },
            "深海灯神",
          ),
      });
    }

    // Task IDs are mapped by the official config, not by completion-condition IDs.
    for (const definition of this.taskConfig.tasks) {
      taskList.push({
        name: `领取任务积分${definition.id}`,
        claimCondition: definition.completeCondition,
        execute: () =>
          this.executeGameCommand(
            tokenId,
            "task_claimdailypoint",
            { taskId: definition.id },
            `领取任务积分${definition.id}`,
            5000,
          ),
      });
    }

    let pointRewardsStarted = false;
    for (const weekly of [false, true]) {
      taskList.push({
        name: weekly ? "领取周常任务奖励" : "领取日常任务奖励",
        execute: async () => {
          if (!pointRewardsStarted && this.roleStateDirty)
            await this.refreshServerRole(tokenId);
          pointRewardsStarted = true;
          const definitions = weekly
            ? this.taskConfig.weeklyRewards
            : this.taskConfig.dailyRewards;
          const ids = getClaimablePointRewards(
            this.roleData.dailyTask,
            definitions,
            weekly,
          );
          for (const rewardId of ids) {
            this.throwIfInterrupted(tokenId);
            await this.executeGameCommand(
              tokenId,
              weekly ? "task_claimweekreward" : "task_claimdailyreward",
              { rewardId },
              `领取${weekly ? "周常" : "日常"}积分奖励${rewardId}`,
            );
          }
        },
      });
    }
    taskList.push({
      name: "领取通行证奖励",
      execute: () =>
        this.executeGameCommand(
          tokenId,
          "activity_recyclewarorderrewardclaim",
          { actId: 1 },
          "领取通行证奖励",
        ),
    });

    const summary = { completed: 0, skipped: 0, failed: 0, deferred: 0 };
    const pendingStepNames = [];
    const failedStepNames = [];
    let supplementalIncomplete = 0;
    const attemptedConditions = new Set();
    const attemptedClaims = new Set();
    const totalTasks = taskList.length;
    this.log(`共有 ${totalTasks} 个步骤；每日任务按本轮服务器详情补差`);
    // 400340「操作过快」是限流类瞬时错误：几十个账号同时打 BOSS 会集中出现，
    // 退避重试即可。每日BOSS 也重试（07:01 首轮全部账号同时打，必然撞限流），
    // 只有重试多次仍被拒、且今天已经成功打过至少一场时，才认定是次数用尽。
    const runTaskWithRateLimitRetry = async (task) => {
      const maxAttempts = task.isDailyBoss ? 4 : 3;
      for (let attempt = 1; ; attempt++) {
        try {
          return await task.execute();
        } catch (error) {
          const message = String(error?.message || "");
          const retriable = /400340|操作过快/.test(message);
          if (!error.interrupted && retriable && attempt < maxAttempts) {
            const wait = 2000 * attempt + Math.floor(Math.random() * 3000);
            this.log(
              `${task.name}: 操作过快，${(wait / 1000).toFixed(1)}s 后重试（${attempt}/${maxAttempts - 1}）`,
              "warning",
            );
            await this.sleep(wait);
            continue;
          }
          throw error;
        }
      }
    };
    let claimsStarted = false;
    const exhaustedQuotaGroups = new Set();
    try {
      for (let i = 0; i < taskList.length; i++) {
        this.throwIfInterrupted(tokenId);
        const task = taskList[i];
        this.activeCondition = task.condition ?? task.claimCondition;
        if (task.quotaGroup && exhaustedQuotaGroups.has(task.quotaGroup)) {
          summary.skipped++;
          continue;
        }
        try {
          if (task.claimCondition !== undefined && !claimsStarted) {
            if (this.roleStateDirty) await this.refreshServerRole(tokenId);
            claimsStarted = true;
          }
          if (this.activeCondition !== undefined) {
            const previous = this.getTaskState(this.activeCondition);
            if (
              task.claimCondition !== undefined
                ? previous.status !== "claimable"
                : previous.status !== "pending"
            ) {
              this.log(`跳过 ${task.name}: 服务器任务列表确认无需执行`);
              summary.skipped++;
              continue;
            }
          }
          if (task.condition !== undefined)
            attemptedConditions.add(task.condition);
          if (task.claimCondition !== undefined)
            attemptedClaims.add(task.claimCondition);
          this.log(`执行中: ${task.name}`);
          const result = await runTaskWithRateLimitRetry(task);
          if (
            result === false &&
            this.activeCondition === undefined &&
            !task.checkOnly
          ) {
            summary.deferred++;
            supplementalIncomplete++;
            if (pendingStepNames.length < 40) pendingStepNames.push(task.name);
          } else {
            summary.completed++;
            if (task.isDailyBoss) {
              writeDailyBossCount(
                tokenId,
                this.taskDay,
                readDailyBossCount(tokenId, this.taskDay) + 1,
              );
            }
          }
          this.log(
            `${task.name}: ${result === false && !task.checkOnly ? "待继续" : task.condition !== undefined || task.claimCondition !== undefined ? "已执行，等待集中核对服务器状态" : "已处理"}`,
            "info",
          );
          await this.sleep(this.delaySettings.taskDelay);
        } catch (error) {
          if (error.interrupted) throw error;
          // 这些返回是「今天已经领过 / 条件不满足 / 没买月卡」之类的正常业务结果，
          // 不该算失败，否则每个账号永远挂着 6~10 个"待继续"，看着像日常没做完。
          const benignCode = String(error.message || "").match(/服务器错误:\s*(\d+)/)?.[1];
          if (benignCode && BENIGN_TASK_CODES.has(benignCode)) {
            summary.skipped++;
            this.log(`${task.name}: 无需执行（${error.message}）`, "info");
            continue;
          }
          // 每日BOSS 重试后仍是 400340：今天至少已经成功打出去一场，才能认定是
          // 「今日 3 次已用尽」；一场都没打成功的话说明是真限流，必须让用户看到失败。
          if (
            benignCode === "400340" &&
            task.isDailyBoss &&
            readDailyBossCount(tokenId, this.taskDay) >= 1
          ) {
            writeDailyBossCount(tokenId, this.taskDay, DAILY_BOSS_TOTAL);
            summary.skipped++;
            this.log(
              `${task.name}: 今日每日BOSS 次数已用尽（操作过快），跳过`,
              "info",
            );
            continue;
          }
          // 没有服务器计数字段可查的重复类步骤（目前是免费钓鱼）：
          // 第一次被拒就说明今日次数已尽，整组按无需执行处理。
          if (task.quotaGroup && benignCode) {
            exhaustedQuotaGroups.add(task.quotaGroup);
            summary.skipped++;
            this.log(
              `${task.name}: 今日次数已用尽，跳过本组剩余步骤（${error.message}）`,
              "info",
            );
            continue;
          }
          summary.failed++;
          if (this.activeCondition === undefined) supplementalIncomplete++;
          if (failedStepNames.length < 40)
            failedStepNames.push(`${task.name}: ${String(error.message || "").slice(0, 60)}`);
          this.log(`任务执行失败: ${task.name} - ${error.message}`, "error");
          // Match the original runner: a business rejection fails this step only.
          if (
            !error.serverStateUnavailable &&
            /服务器错误:\s*\d+/.test(error.message || "") &&
            !/\b(?:200400|12400000)\b/.test(error.message || "")
          ) {
            this.throwIfInterrupted(tokenId);
            continue;
          }
          throw error;
        } finally {
          this.activeCondition = undefined;
          this.log(
            `本轮步骤处理进度: ${i + 1}/${totalTasks}（${Math.floor(((i + 1) / totalTasks) * 100)}%），跳过 ${summary.skipped} 项，失败 ${summary.failed} 项`,
          );
        }
      }
    } finally {
      if (
        this.formationChanged &&
        this.originalFormation !== undefined &&
        (!this.tokenStore.getWebSocketStatus ||
          this.tokenStore.getWebSocketStatus(tokenId) === "connected")
      ) {
        this.restoringFormation = true;
        try {
          await this.switchToFormationIfNeeded(
            tokenId,
            this.originalFormation,
            "初始阵容",
          );
        } catch (error) {
          this.log(`阵容还原失败: ${error.message}`, "warning");
        } finally {
          this.restoringFormation = false;
        }
      }
    }
    await this.refreshServerRole(tokenId);
    const serverTasks = getDailyTaskStates(this.roleData, this.taskConfig);
    for (const state of serverTasks) {
      if (
        (attemptedConditions.has(state.condition) &&
          state.status === "pending") ||
        (attemptedClaims.has(state.condition) && state.status !== "claimed")
      )
        summary.deferred++;
    }
    summary.remainingTasks = serverTasks.filter(
      (task) => task.status === "pending",
    ).length;
    // 明细落盘用：哪些任务没做完（条件 id + 进度/目标），以及哪些奖励待领
    summary.pendingDetails = serverTasks
      .filter((task) => task.status === "pending")
      .map((task) => `${task.condition}:${task.progress}/${task.required}`)
      .join(",");
    summary.claimableDetails = serverTasks
      .filter((task) => task.status === "claimable")
      .map((task) => String(task.condition))
      .join(",");
    summary.unclaimedTasks = serverTasks.filter(
      (task) => task.status === "claimable",
    ).length;
    summary.remainingRewards = [false, true].reduce(
      (count, weekly) =>
        count +
        getClaimablePointRewards(
          this.roleData.dailyTask,
          weekly ? this.taskConfig.weeklyRewards : this.taskConfig.dailyRewards,
          weekly,
        ).length,
      0,
    );
    summary.incomplete =
      summary.remainingTasks +
      summary.unclaimedTasks +
      summary.remainingRewards +
      supplementalIncomplete;
    // 明细：补充任务里哪些步骤待继续 / 失败（之前只报总数，排查时看不到是哪一步）
    summary.pendingSteps = pendingStepNames.join(",");
    summary.failedSteps = failedStepNames.join(",");
    summary.rewardGap = summary.remainingRewards;
    this.log(
      summary.incomplete
        ? `本轮结束，${summary.incomplete} 个步骤未确认完成；下次重新读取服务器任务列表`
        : "本轮服务器任务补差结束",
      summary.incomplete ? "warning" : "success",
    );
    return summary;
  }
}
