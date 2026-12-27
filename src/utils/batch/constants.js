/**
 * 批量日常任务常量配置
 */

// 宝箱类型选项
export const boxTypeOptions = [
  { label: "木质宝箱", value: 2001 },
  { label: "青铜宝箱", value: 2002 },
  { label: "黄金宝箱", value: 2003 },
  { label: "铂金宝箱", value: 2004 },
];

// 鱼竿类型选项
export const fishTypeOptions = [
  { label: "普通鱼竿", value: 1 },
  { label: "黄金鱼竿", value: 2 },
];

// 阵容选项
export const formationOptions = [1, 2, 3, 4, 5, 6].map((v) => ({
  label: `阵容${v}`,
  value: v,
}));

// BOSS次数选项
export const bossTimesOptions = [0, 1, 2, 3, 4].map((v) => ({
  label: `${v}次`,
  value: v,
}));

// 可用的定时任务列表
export const availableTasks = [
  { label: "日常任务", value: "startBatch" },
  { label: "领取挂机", value: "claimHangUpRewards" },
  { label: "一键加钟", value: "batchAddHangUpTime" },
  { label: "重置罐子", value: "resetBottles" },
  { label: "一键领取罐子", value: "batchlingguanzi" },
  { label: "一键爬塔", value: "climbTower" },
  { label: "一键爬怪异塔", value: "climbWeirdTower" },
  { label: "一键答题", value: "batchStudy" },
  { label: "批量开箱", value: "batchOpenBox" },
  { label: "按积分开箱", value: "batchOpenBoxByPoints" },
  { label: "开随机紫将碎片", value: "batchOpenPurpleShards" },
  { label: "开随机橙将碎片", value: "batchOpenOrangeShards" },
  { label: "开随机红将碎片", value: "batchOpenRedShards" },
  { label: "领取宝箱积分", value: "batchClaimBoxPointReward" },
  { label: "领取成就奖励", value: "batchClaimAchievement" },
  { label: "领取邮件", value: "batchClaimMail" },
  { label: "批量钓鱼", value: "batchFish" },
  { label: "批量招募", value: "batchRecruit" },
  { label: "一键使用兑换码", value: "batchRedeemCodes" },
  { label: "一键梦境", value: "batchmengjing" },
  { label: "一键梦境自动推关", value: "batchDreamPush" },
  { label: "一键俱乐部签到", value: "batchclubsign" },
  { label: "营地挑战", value: "batchCampChallenge" },
  { label: "营地挑战宠物", value: "batchCampChallengePet" },
  { label: "领取营地任务奖励", value: "batchCampClaimTasks" },
  { label: "批量申请俱乐部", value: "batchApplyLegion" },
  { label: "月赛助威（默认投总热度最高俱乐部）", value: "batchWarGuessCheer" },
  { label: "一键竞技场战斗3次", value: "batcharenafight" },
  { label: "赛事-一键预约赛事活动", value: "batchAppointPkRoom" },
  { label: "赛事-一键逐鹿盐山竞猜", value: "batchApexGuess" },
  { label: "赛事-一键领取赛事每日奖励", value: "batchApexClaimTasks" },
  { label: "赛事-一键助威", value: "batchApexVote" },
  { label: "十殿-一键领取十殿奖励", value: "batchNightmareReward" },
  { label: "星级-一键领奖并转盘", value: "batchStarChallengeReward" },
  { label: "活动-一键当前活动", value: "batchActivityAll" },
  { label: "周活动-一键执行本周周活动", value: "batchWeeklyAll" },
  { label: "周活动-江湖黑市采购（黑市周）", value: "batchJianghuShop" },
  { label: "周活动-领取限时商店免费资源", value: "batchWeeklyFreeShop" },
  { label: "周活动-领取金砖商店免费金砖", value: "batchGoldShopFree" },
  { label: "一键钓鱼补齐", value: "batchTopUpFish" },
  { label: "一键竞技场补齐", value: "batchTopUpArena" },
  { label: "一键领取怪异塔免费道具", value: "batchClaimFreeEnergy" },
  { label: "一键换皮闯关", value: "skinChallenge" },
  { label: "一键购买四圣碎片", value: "legion_storebuygoods" },
  { label: "一键配置黑市采购清单", value: "store_syncpurchaseconfig" },
  { label: "一键黑市采购", value: "store_purchase" },
  { label: "一键黑市采购（按计划）", value: "store_purchaseByPlan" },
  { label: "免费领取珍宝阁", value: "collection_claimfreereward" },
  { label: "批量领取功法残卷", value: "batchLegacyClaim" },
  { label: "批量赠送功法残卷", value: "batchLegacyGiftSendEnhanced" },
  { label: "一键使用怪异塔道具", value: "batchUseItems" },
  { label: "一键怪异塔合成", value: "batchMergeItems" },
  { label: "一键怪异塔领取+使用+合成", value: "batchUseAndMergeItems" },
  { label: "一键领取蟠桃园任务", value: "batchClaimPeachTasks" },
  { label: "一键扫荡灯神", value: "batchGenieSweep" },
  { label: "一键购买梦境商品", value: "batchBuyDreamItems" },
  { label: "一键玄武赐福", value: "batchXuanwuBlessing" },
  { label: "检测客厅咸主（是否被抓成咸臣）", value: "batchCheckHallVassal" },
];

// 月度任务目标
export const FISH_TARGET = 320;
export const ARENA_TARGET = 240;

// 任务表列配置
export const taskColumns = [
  { title: "任务名称", key: "name", width: 150 },
  { title: "运行类型", key: "runType", width: 100 },
  {
    title: "运行时间",
    key: "runTime",
    width: 150,
    render: (row) => {
      return row.runType === "daily" ? row.runTime : row.cronExpression;
    },
  },
  {
    title: "选中账号",
    key: "selectedTokens",
    width: 150,
    render: (row) => `${row.selectedTokens.length} 个`,
  },
  {
    title: "选中任务",
    key: "selectedTasks",
    width: 150,
    render: (row) => `${row.selectedTasks.length} 个`,
  },
  {
    title: "状态",
    key: "enabled",
    width: 80,
    render: (row) => (row.enabled ? "启用" : "禁用"),
  },
  { title: "操作", key: "actions", width: 150 },
];

// 默认设置
export const defaultSettings = {
  arenaFormation: 1,
  towerFormation: 1,
  bossFormation: 1,
  bossTimes: 2,
  claimBottle: true,
  payRecruit: true,
  openBox: true,
  arenaEnable: true,
  claimHangUp: true,
  claimEmail: true,
  blackMarketPurchase: true,
};

// 默认批量设置
export const defaultBatchSettings = {
  boxCount: 100,
  fishCount: 100,
  recruitCount: 100,
  defaultBoxType: 2001,
  defaultFishType: 1,
  receiverId: "",
  password: "",
  tokenListColumns: 2,
  commandDelay: 500,
  taskDelay: 500,
  maxActive: 5,
  connectionTimeout: 10000,
  reconnectDelay: 1000,
  // 执行前强制关闭该账号的在线游戏窗口（游戏窗口让位给批量任务）
  closeOnlineGame: true,
  maxLogEntries: 1000,
  cdkCodes: "",
  cdkPlatformType: "h5",
};

// 默认模板
export const defaultTemplate = {
  arenaFormation: 1,
  towerFormation: 1,
  bossFormation: 1,
  bossTimes: 2,
  claimBottle: true,
  payRecruit: true,
  openBox: true,
  arenaEnable: true,
  claimHangUp: true,
  claimEmail: true,
  blackMarketPurchase: true,
};

// 默认任务表单
export const defaultTaskForm = {
  name: "",
  runType: "daily",
  runTime: undefined,
  cronExpression: "",
  selectedTokens: [],
  selectedTasks: [],
  legionApplyTargetId: null,
  enabled: true,
};

// 默认助手设置
export const defaultHelperSettings = {
  boxType: 2001,
  fishType: 1,
  count: 100,
};


