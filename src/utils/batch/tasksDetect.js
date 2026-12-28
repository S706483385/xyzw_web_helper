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

/** 数字缩写：亿 / 万 */
function abbr(value) {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (Math.abs(n) >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  return String(n);
}

/**
 * 咸鱼简报里的「道具类」条目（按游戏内从上到下的顺序）
 *
 * id 已知的直接取 role.items[id].quantity；id 暂未确认的（label 后带 *）
 * 先按「未确认」占位，等实机原始清单核对后再补 id。
 * 顺序与游戏内 仓库→咸鱼简报 面板一致，方便逐行对照。
 */
export const BRIEF_ITEM_ROWS = [
  { key: "recruit", label: "招募令", id: 1001 },
  { key: "jadeBag", label: "金砖福袋*", id: null },
  { key: "stone", label: "进阶石", id: 1003 },
  { key: "iron", label: "精铁", id: 1006 },
  { key: "pearl", label: "珍珠", id: 1013 },
  { key: "revive", label: "复活丹*", id: null },
  { key: "skinCoin", label: "皮肤币", id: 1020 },
  { key: "roomCard", label: "高级房卡*", id: null },
  { key: "rodNormal", label: "普通鱼竿", id: 1011 },
  { key: "rodGold", label: "黄金鱼竿", id: 1012 },
  { key: "whiteJade", label: "白玉", id: 1022 },
  { key: "colorJade", label: "彩玉", id: 1023 },
  { key: "spiritShell", label: "灵贝", id: 1033 },
  { key: "spiritPearl", label: "灵珠", id: 1034 },
  { key: "orb", label: "四圣宝珠*", id: null },
  { key: "orbShard", label: "四圣宝珠碎片*", id: null },
  { key: "jadeRed", label: "四圣红玉", id: 10003 },
  { key: "jadeBlue", label: "四圣蓝玉", id: 10002 },
  { key: "uniRed", label: "万能红将碎片", id: 3201 },
  { key: "randRed", label: "随机红将碎片", id: 3007 },
  { key: "boxWood", label: "木质宝箱", id: 2001 },
  { key: "boxBronze", label: "青铜宝箱", id: 2002 },
  { key: "boxGold", label: "黄金宝箱", id: 2003 },
  { key: "boxPlatinum", label: "铂金宝箱", id: 2004 },
  { key: "boxDiamond", label: "钻石宝箱", id: 2005 },
];

/** 从 role 里取某个 itemId 的数量 */
function itemQty(role, itemId) {
  const entry = role?.items?.[itemId] ?? role?.items?.[String(itemId)];
  const q = Number(entry?.quantity ?? entry ?? 0);
  return Number.isFinite(q) ? q : 0;
}

/** 组一行简报的「道具」明细（含未确认条目） */
function briefItems(role) {
  return BRIEF_ITEM_ROWS.map((r) => ({
    key: r.key,
    label: r.label,
    id: r.id,
    known: r.id !== null,
    value: r.id === null ? null : itemQty(role, r.id),
  }));
}

/** 原始道具清单（id:数量，按数量倒序），用于核对未确认的条目 id */
function rawItemList(role, limit = 0) {
  const list = Object.values(role?.items || {})
    .map((v) => [Number(v.itemId), Number(v.quantity) || 0])
    .filter(([id, q]) => Number.isFinite(id) && q > 0)
    .sort((a, b) => b[1] - a[1]);
  const sliced = limit ? list.slice(0, limit) : list;
  return sliced.map(([id, q]) => `${id}:${q}`).join(" ");
}

/**
 * 卡片数量（普通卡 / 彩卡）
 *
 * 客户端 CARD 模块 getCardCnt() 依赖卡片配置（normalCardId / isColor），
 * 这些配置拿不到；但 role.linkCard 的 id 结构是稳定的：
 *   4 位 id（5019、6011、8011、9011…）= 彩卡
 *   5 位 id（50111、60111、90111…）= 普通卡
 * 用实机简报对照验证过数量（31 / 58 与游戏面板一致）。
 */
function cardCounts(role) {
  const ids = Object.keys(role?.linkCard || {}).map((k) => String(k));
  const colorCnt = ids.filter((id) => id.length === 4).length;
  const normalCnt = ids.filter((id) => id.length === 5).length;
  return { normalCnt, colorCnt, total: ids.length };
}

/** 十殿阎罗当前最高关（nightmare weekAward 里最新一周的 maxLevel） */
function nightmareMaxLevel(nightData) {
  const weeks = Object.keys(nightData?.weekAward || {}).sort();
  const last = weeks[weeks.length - 1];
  const level = Number(nightData?.weekAward?.[last]?.maxLevel) || 0;
  return { level, week: last || "" };
}

/**
 * 宝箱总积分（与「按积分开箱」同一套算法）
 *
 * 单个箱子积分：木质 1 / 青铜 10 / 黄金 20 / 铂金 50，
 * 总积分 = 库存数量 × 单箱积分 之和（不含钻石宝箱）。
 */
export const BOX_POINT_RULES = [
  { id: 2001, label: "木质", points: 1 },
  { id: 2002, label: "青铜", points: 10 },
  { id: 2003, label: "黄金", points: 20 },
  { id: 2004, label: "铂金", points: 50 },
];

function boxPointsTotal(role) {
  const boxCounts = {};
  let total = 0;
  for (const rule of BOX_POINT_RULES) {
    const count = itemQty(role, rule.id);
    boxCounts[rule.id] = count;
    total += count * rule.points;
  }
  return { total, boxCounts };
}

/**
 * 「能否拿鱼」消耗活动模型（元旦 / 端午 / 中秋，一年三次，每次 7 天）
 *
 * 四项消耗任务目标（做满 = 1050 档 = 100% 拿鱼）：
 *   招募 4000 个 / 宝箱积分 10 万 / 钓鱼 1750 次 / 金砖消耗 50 万
 *
 * 关键口径（B 站 wiki「白嫖金鱼基础讲解」+ 攻略组实测）：
 *  1. 鱼竿算的是「钓鱼次数」，钓鱼本身 11.11% 概率返金鱼竿，
 *     所以做 1750 次钓鱼实际只需备 1750 / (1 + 0.1111 + 0.1111²) ≈ 1558 根；
 *     99 档（1600 次）只需备 ≈ 1424 根。
 *  2. 入场鱼竿没有固定门槛，它是算出来的：
 *     入场竿 = 需备竿 − 7 天黑市能买的竿 − 用金砖直购的竿（原价 600 金砖/根）；
 *     社区经验：低氪别低于 600，高氪别低于 550。
 *  3. 活动期自身会产出资源，能抵扣入场需求：
 *     招募约 +670（道具 500 + 钓鱼 170）、宝箱积分约 +2.1 万（道具 + 钓鱼），
 *     金砖约 +23 万（道具 11 万 + 罐子 1.4 万 + 宝箱任务 7 万 + 月任务 0.6 万 + 宝箱周 3 万）。
 *     所以金砖「入场」只要 27 万左右，而不是 50 万；宝箱「入场」约 2.2 万（10 万积分实际只需 4.3 万本金）。
 */
export const FISH_GOAL = {
  recruit: 4000,
  boxPoints: 100000,
  rodTask: 1750,
  diamond: 500000,
};

/** 99 档（1600 钓鱼 + 42 万金砖）任务目标，属于「赌鱼」不是 100% */
export const FISH_GOAL_99 = {
  recruit: 4000,
  boxPoints: 92000,
  rodTask: 1600,
  diamond: 420000,
};

/** 活动 7 天自身能产出的资源（可抵扣入场需求） */
export const FISH_INCOME = {
  recruit: 670,
  boxPoints: 21000,
  diamond: 230000,
  boxWeeklyBonus: 2000,
};

/** 10 万宝箱任务实际需要的「本金」积分（3440 分宝箱可做完一轮宝箱周＝8000 分） */
export const BOX_PRINCIPAL_POINTS = 43000;

/** 钓鱼时金鱼竿的自返概率（11.11%） */
export const ROD_FISH_RATE = 0.1111;
/** 原价直购一根黄金鱼竿的金砖 */
export const ROD_DIRECT_COST = 600;

/** 做 task 次钓鱼，实际需要备多少根（算上钓鱼自返的竿） */
export function prepareRods(task) {
  const f = 1 + ROD_FISH_RATE + ROD_FISH_RATE * ROD_FISH_RATE;
  return Math.ceil(Math.max(0, Number(task) || 0) / f);
}

/**
 * 两条判定线（都是「入场所需」口径，含活动期产出抵扣）
 *   safe  = 100% 拿鱼（1050 档：1750 钓鱼 + 50 万金砖）
 *   entry = 99 档最低可尝试（1600 钓鱼 + 42 万金砖），仍属赌概率
 */
export const FISH_TIERS = {
  safe: {
    recruit: FISH_GOAL.recruit - FISH_INCOME.recruit,
    boxPoints: BOX_PRINCIPAL_POINTS - FISH_INCOME.boxPoints,
    rod: prepareRods(FISH_GOAL.rodTask),
    diamond: FISH_GOAL.diamond - FISH_INCOME.diamond,
  },
  entry: {
    recruit: FISH_GOAL_99.recruit - FISH_INCOME.recruit,
    boxPoints: BOX_PRINCIPAL_POINTS - FISH_INCOME.boxPoints - 2000,
    rod: 550,
    diamond: FISH_GOAL_99.diamond - FISH_INCOME.diamond,
  },
};

const FISH_METRICS = [
  { key: "recruit", label: "招募令" },
  { key: "boxPoints", label: "宝箱积分" },
  { key: "goldRod", label: "金鱼竿" },
  { key: "diamond", label: "金砖" },
];

/**
 * VIP → 日常黑市每日刷新次数（等级表来自游戏面板，V0–V18）
 *
 * V0 2 / V1-2 3 / V3-4 4 / V5-6 5 / V7-8 6 / V9-10 7 /
 * V11-12 8 / V13-14 9 / V15-16 10 / V17 11 / V18 12
 * 超过 V18 按 12 次封顶（保守取小，避免高估补竿能力）。
 */
const VIP_MARKET_ROUNDS = {
  0: 2,
  1: 3,
  2: 3,
  3: 4,
  4: 4,
  5: 5,
  6: 5,
  7: 6,
  8: 6,
  9: 7,
  10: 7,
  11: 8,
  12: 8,
  13: 9,
  14: 9,
  15: 10,
  16: 10,
  17: 11,
  18: 12,
};

export function blackMarketRounds(vip) {
  const v = Math.max(0, Math.floor(Number(vip) || 0));
  if (v > 18) return 12;
  return VIP_MARKET_ROUNDS[v] ?? 2;
}

/** 黑市一轮 = 5 根黄金鱼竿、2000 金砖 */
export const ROD_PER_ROUND = 5;
export const ROD_COST_PER_ROUND = 2000;
/** 每天前 2 次刷新黑市免费，之后的刷新每次 100 金砖 */
export const FREE_REFRESH_PER_DAY = 2;
export const REFRESH_COST = 100;
/** 消耗活动持续 7 天 */
export const FISH_ACTIVITY_DAYS = 7;
/** 活动 7 天里免费刷新能覆盖的轮数（2×7） */
export const FREE_ROUNDS_TOTAL = FREE_REFRESH_PER_DAY * FISH_ACTIVITY_DAYS;

/**
 * 黑市买 X 轮鱼竿的总金砖成本
 *
 * 前 FREE_ROUNDS_TOTAL（14）轮不需要刷新费，超出部分每轮多 100 金砖刷新费。
 */
export function rodTopUpCost(totalRounds) {
  const rounds = Math.max(0, Number(totalRounds) || 0);
  return rounds * ROD_COST_PER_ROUND +
    Math.max(0, rounds - FREE_ROUNDS_TOTAL) * REFRESH_COST;
}

/** 给定可用金砖，最多能买几轮鱼竿（同时受轮数上限约束） */
export function maxAffordableRounds(availableDiamond, roundsPerDay) {
  const cap = Math.max(0, (Number(roundsPerDay) || 0) * FISH_ACTIVITY_DAYS);
  const budget = Math.max(0, Number(availableDiamond) || 0);
  let best = 0;
  for (let r = 0; r <= cap; r += 1) {
    if (rodTopUpCost(r) <= budget) best = r;
    else break;
  }
  return best;
}

/**
 * 图鉴积分 → 金砖门槛修正
 *
 * 图鉴每 50 积分是一档，过档给「奖励金砖 + 奖励招募」，实测公式（与游戏面板一致）：
 *   金砖 = min(10000, 3600 + 200 × 档数)，档数 = (积分 − 1000) / 50
 *   招募 = min(400, 100 + 20 × floor(档数 / 3))
 * 全部档位在 1000 → 4000 分之间，超过 4000 分就没有新的图鉴收益了。
 */
export const ATLAS_STEP_POINTS = 50;
export const ATLAS_MIN_POINT = 1000;
export const ATLAS_MAX_POINT = 4000;

/** 某一档（积分点）的图鉴奖励 */
export function atlasRewardAt(point) {
  const p = Math.floor((Number(point) || 0) / ATLAS_STEP_POINTS) * ATLAS_STEP_POINTS;
  if (p < ATLAS_MIN_POINT) return { diamond: 0, recruit: 0 };
  const steps = (p - ATLAS_MIN_POINT) / ATLAS_STEP_POINTS;
  return {
    diamond: Math.min(10000, 3600 + 200 * steps),
    recruit: Math.min(400, 100 + 20 * Math.floor(steps / 3)),
  };
}

/**
 * 从当前图鉴积分往后推进 stepCount 档，能额外拿到的金砖 / 招募令
 * @param {number} point 当前图鉴积分
 * @param {number} stepCount 预计推进档数（1 档 = 50 积分）
 */
export function atlasIncome(point, stepCount) {
  const start = Math.max(
    ATLAS_MIN_POINT,
    Math.floor((Number(point) || 0) / ATLAS_STEP_POINTS) * ATLAS_STEP_POINTS,
  );
  const steps = Math.max(0, Math.floor(Number(stepCount) || 0));
  let diamond = 0;
  let recruit = 0;
  for (let i = 1; i <= steps; i += 1) {
    const p = start + i * ATLAS_STEP_POINTS;
    if (p > ATLAS_MAX_POINT) break;
    const reward = atlasRewardAt(p);
    diamond += reward.diamond;
    recruit += reward.recruit;
  }
  return {
    diamond,
    recruit,
    from: start,
    to: Math.min(ATLAS_MAX_POINT, start + steps * ATLAS_STEP_POINTS),
    reclaimed: start >= ATLAS_MAX_POINT,
  };
}

/** 图鉴进度档位说明 */
export function atlasStageText(bookPoint) {
  const p = Number(bookPoint) || 0;
  if (p >= ATLAS_MAX_POINT) return "图鉴已满档（无新增收益）";
  if (p >= 3000) return "图鉴偏高（剩余档位少）";
  if (p >= ATLAS_MIN_POINT) return "图鉴中等（还能返资源）";
  return "图鉴低（返资源多）";
}

/**
 * 图鉴「当前档位 → 消耗活动期预测可达档位」实测对照表（游戏面板口径）
 * 1400→2000 / 1600→2200 / 1700→2250 / 1800→2300 / 1900→2350 / 2000→2400 / 2100→2450
 * 2200→2500 / 2300→2650 / 2400→2750 / 2500→2800 / 2600→2900 / 2700→2950 / 2800→3050
 * 2900→3150 / 3000→3200 / 3100→3250 / 3200→3350 / 3300→3450 / 3400→3500
 */
export const ATLAS_PREDICT_TABLE = [
  [1400, 2000],
  [1600, 2200],
  [1700, 2250],
  [1800, 2300],
  [1900, 2350],
  [2000, 2400],
  [2100, 2450],
  [2200, 2500],
  [2300, 2650],
  [2400, 2750],
  [2500, 2800],
  [2600, 2900],
  [2700, 2950],
  [2800, 3050],
  [2900, 3150],
  [3000, 3200],
  [3100, 3250],
  [3200, 3350],
  [3300, 3450],
  [3400, 3500],
];

/**
 * 按对照表预测活动期能推进到的图鉴档位
 * @param {number} bookPoint 当前图鉴积分
 * @returns {{target:number, steps:number, from:number, matched:boolean}}
 *   target 预测可达档位、steps 可推进档数（1 档 = 50 分）、matched 是否命中表内行
 */
export function atlasPredictTarget(bookPoint) {
  const p = Math.max(0, Number(bookPoint) || 0);
  const floorPoint = Math.floor(p / ATLAS_STEP_POINTS) * ATLAS_STEP_POINTS;
  // 表外：低于最低档按 +600 保守估；已超最高档则视为无新增推进
  if (floorPoint < ATLAS_PREDICT_TABLE[0][0]) {
    const target = floorPoint + 600;
    return { target, steps: 600 / ATLAS_STEP_POINTS, from: floorPoint, matched: false };
  }
  if (floorPoint >= 3400) {
    // 表最高只到 3400→3500，再往上按 3500 保守
    const target = Math.max(floorPoint, 3500);
    return {
      target,
      steps: Math.floor((target - floorPoint) / ATLAS_STEP_POINTS),
      from: floorPoint,
      matched: floorPoint === 3400,
    };
  }
  let row = ATLAS_PREDICT_TABLE[0];
  for (const item of ATLAS_PREDICT_TABLE) {
    if (item[0] <= floorPoint) row = item;
    else break;
  }
  const steps = Math.floor((row[1] - floorPoint) / ATLAS_STEP_POINTS);
  return { target: row[1], steps, from: floorPoint, matched: true };
}

/** 算一项结论：是否达线 + 缺口 */
function fishMetrics(role, options = {}) {
  const boxes = boxPointsTotal(role);
  const vip = Number(role.vip) || 0;
  const bookPoint = Number(role.book?.bookPoint) || 0;
  const rounds = blackMarketRounds(vip);
  // 图鉴能推进多少档：按游戏面板「当前档位 → 预测可达档位」对照表自动推算
  const atlasPredict = atlasPredictTarget(bookPoint);
  // 允许手填额外追加档数（默认 0），用于更乐观/更保守的估算
  const atlasExtraSteps = Math.max(0, Math.floor(Number(options.atlasSteps ?? 0)));
  const atlasSteps = atlasPredict.steps + atlasExtraSteps;
  const atlas = atlasIncome(bookPoint, atlasSteps);
  // 本次活动是否开在宝箱周（宝箱周额外给 2000 宝箱积分）
  const boxWeekly = options.boxWeekly !== false;

  const recruit = itemQty(role, 1001);
  const goldRodOwned = itemQty(role, 1012);
  const diamond = Number(role.diamond) || 0;

  // 活动 7 天能从黑市补的鱼竿上限（VIP 每日轮数 × 7 天 × 每轮 5 根）
  const topUpRoundsMax = rounds * FISH_ACTIVITY_DAYS;
  const topUpRodMax = topUpRoundsMax * ROD_PER_ROUND;
  const topUpCostMax = rodTopUpCost(topUpRoundsMax);

  // 可用于 50 万消耗的金砖池 = 现有 + 图鉴返 + 活动期自身产出
  const diamondPool = diamond + atlas.diamond + FISH_INCOME.diamond;
  // 扣掉 7 天黑市买竿的钱，剩下的按原价 600 金砖/根直购黄金鱼竿
  const directRods = Math.floor(
    Math.max(0, diamondPool - topUpCostMax) / ROD_DIRECT_COST,
  );

  // 50 万金砖消耗是任务上限：标准方案只在上限内买原价竿
  const spendCap = FISH_GOAL.diamond;
  const directRodsUnderCap = Math.floor(
    Math.max(0, spendCap - topUpCostMax) / ROD_DIRECT_COST,
  );

  // 需备竿：做 1750 次钓鱼实际只需备 1558 根（钓鱼自返 11.11%）
  const rodNeedSafe = prepareRods(FISH_GOAL.rodTask);
  const rodNeedEntry = prepareRods(FISH_GOAL_99.rodTask);
  // 入场阶段能凑到的竿 = 现有 + 黑市 + 直购
  const rodOwnedEntry = goldRodOwned + topUpRodMax + directRods;
  // 只在上限内买竿能凑到的竿数
  const rodUnderCap = goldRodOwned + topUpRodMax + directRodsUnderCap;
  // 上限内凑不够时：还要多买几根原价竿、多花多少金砖（= 超出 50 万的部分）
  const rodShortUnderCap = Math.max(0, rodNeedSafe - rodUnderCap);
  const overspendDiamond = rodShortUnderCap * ROD_DIRECT_COST;
  // 金砖池够不够「花满 50 万 + 超支买竿」
  const canOverspend =
    diamondPool >= spendCap + overspendDiamond && overspendDiamond > 0;

  const boxIncome =
    FISH_INCOME.boxPoints + (boxWeekly ? FISH_INCOME.boxWeeklyBonus : 0);

  const values = {
    recruit,
    boxPoints: boxes.total,
    goldRod: goldRodOwned,
    diamond,
  };
  /** 活动期内还能补进来多少（含图鉴返利、黑市/直购鱼竿） */
  const incomeMap = {
    recruit: atlas.recruit + FISH_INCOME.recruit,
    boxPoints: boxIncome,
    goldRod: topUpRodMax + directRods,
    diamond: atlas.diamond + FISH_INCOME.diamond,
  };
  /** 100% 线实际要凑到的数：鱼竿按需备竿、宝箱按本金需求、金砖按消耗目标 */
  const safeNeedMap = {
    recruit: FISH_GOAL.recruit,
    boxPoints: BOX_PRINCIPAL_POINTS,
    goldRod: rodNeedSafe,
    diamond: FISH_GOAL.diamond,
  };
  /** 入场线（99 档赌鱼）现在就得有的下限 */
  const entryNeedMap = {
    recruit: FISH_TIERS.entry.recruit,
    boxPoints: FISH_TIERS.entry.boxPoints,
    goldRod: FISH_TIERS.entry.rod,
    diamond: FISH_TIERS.entry.diamond,
  };

  const detail = FISH_METRICS.map((m) => {
    const value = values[m.key] || 0;
    const isRod = m.key === "goldRod";
    const income = isRod ? topUpRodMax + directRodsUnderCap : incomeMap[m.key] || 0;
    const total = value + income;
    const safeNeed = safeNeedMap[m.key];
    const entryNeed = entryNeedMap[m.key];
    // 入场口径：金鱼竿要把黑市 + 直购补的竿算进来，其它项只看「现在有没有」
    const entryTotal = isRod ? rodOwnedEntry : value;
    return {
      key: m.key,
      label: m.label,
      value,
      income,
      total,
      safeNeed,
      entryNeed,
      entryTotal,
      taskRod: isRod ? FISH_GOAL.rodTask : 0,
      // 金鱼竿按「只在 50 万消耗内买竿」的口径判达标
      safeGap: Math.max(0, safeNeed - total),
      entryGap: Math.max(0, entryNeed - entryTotal),
      safeOk: total >= safeNeed,
      entryOk: entryTotal >= entryNeed,
      overspendDiamond: isRod ? overspendDiamond : 0,
      rodShortUnderCap: isRod ? rodShortUnderCap : 0,
      canOverspend: isRod ? canOverspend : false,
      directRodsUnderCap: isRod ? directRodsUnderCap : 0,
    };
  });

  // 除鱼竿外的三项（招募 / 宝箱 / 金砖消耗能力）是否都达标
  const baseOk =
    detail.filter((d) => d.key !== "goldRod").every((d) => d.safeOk) &&
    diamondPool >= spendCap;
  const rodOkUnderCap = rodUnderCap >= rodNeedSafe;
  const safeOk = baseOk && rodOkUnderCap;
  const entryOk = detail.every((d) => d.entryOk);
  const missingSafe = detail.filter((d) => !d.safeOk);
  const missingEntry = detail.filter((d) => !d.entryOk);
  const overDiamond = Math.max(0, spendCap + overspendDiamond);

  let verdict;
  let verdictText;
  if (safeOk) {
    verdict = "safe";
    verdictText = `100% 拿鱼，且不超 50 万消耗上限（需备竿 ${rodNeedSafe} 根，现有 ${goldRodOwned} + 黑市 ${topUpRodMax} + 上限内直购 ${directRodsUnderCap} = ${rodUnderCap} 根）`;
  } else if (baseOk && canOverspend) {
    // 资源本身够，但正常打法凑不够竿，需要额外掏钱越过 50 万上限
    verdict = "safe-over";
    verdictText = `资源够拿鱼，但会超 50 万金砖上限：需多买 ${rodShortUnderCap} 根原价竿，额外 ${abbr(overspendDiamond)}金砖，合计要花 ${abbr(overDiamond)}` +
      `（上限内只能凑 ${rodUnderCap}/${rodNeedSafe} 根；金砖池 ${abbr(diamondPool)}，够）`;
  } else if (baseOk) {
    verdict = "short";
    verdictText = `金砖不够超支：需备竿 ${rodNeedSafe} 根，超支方案要花 ${abbr(overDiamond)}，金砖池只有 ${abbr(diamondPool)}`;
  } else if (entryOk) {
    verdict = "entry";
    verdictText = `够 99 档入场线（${FISH_GOAL_99.rodTask} 钓鱼 + 42 万金砖），需备竿 ${rodNeedEntry} 根，仍属赌概率`;
  } else {
    verdict = "short";
    verdictText = `资源不足：${missingEntry
      .map((d) => `${d.label}差 ${d.entryGap}${d.key === "goldRod" ? "根" : ""}`)
      .join("、")}`;
  }

  return {
    values,
    detail,
    verdict,
    verdictText,
    safeMissing: missingSafe,
    entryMissing: missingEntry,
    vip,
    bookPoint,
    rounds,
    atlas,
    atlasSteps,
    atlasExtraSteps,
    atlasPredict,
    // 展示用目标档位：不低于当前积分（避免 4563 显示成 →4550 这种向下取整的怪值）
    atlasTarget: Math.max(atlasPredict.target, bookPoint),
    atlasText: atlasStageText(bookPoint),
    recruitTotal: recruit + atlas.recruit + FISH_INCOME.recruit,
    diamondTotal: diamondPool,
    topUpRodMax,
    topUpCostMax,
    directRods,
    directRodsUnderCap,
    rodUnderCap,
    rodShortUnderCap,
    overspendDiamond,
    overDiamond,
    canOverspend,
    spendCap,
    rodNeedSafe,
    rodNeedEntry,
    rodOwnedEntry,
    boxIncome,
    diamondPool,
    safeTopUp: topUpRodMax + directRods,
    entryTopUp: topUpRodMax + directRods,
    entryTopUpCost: topUpCostMax,
    entryTopUpRounds: topUpRoundsMax,
    safeNeed: { ...FISH_GOAL, goldRod: rodNeedSafe, boxPoints: BOX_PRINCIPAL_POINTS },
    entryNeed: { recruit: FISH_TIERS.entry.recruit, boxPoints: FISH_TIERS.entry.boxPoints, goldRod: FISH_TIERS.entry.rod, diamond: FISH_TIERS.entry.diamond },
  };
}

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

  /**
   * 批量查看「咸鱼简报」（仓库右下角 咸鱼简报 的指标）
   *
   * 客户端简报条目 = 配置表 BriefreportConf.list，取数逻辑（ItemReportHelper.getReportNumber）：
   *   GOLD        -> role.gold
   *   DIAMOND     -> role.diamond
   *   ITEM        -> role 中指定 itemId 的数量
   *   BOX_POINTS  -> role.boxPoint
   *   ATLAS_INTEGRAL -> role.book.bookPoint
   *   LEVEL       -> role.levelId（关卡）
   *   TOWER_LEVEL -> 当前塔关卡（role.tower.id）
   *   CARD / CARD_COLOR / NIGHT_MARE_LEVEL -> 卡片数量 / 梦魇层数（需另接模块，暂未纳入）
   * 这里按类型输出可直接取到的指标，方便对比与分享。
   * @returns {Promise<Array>} 每个账号一行的简报
   */
  const batchBriefReport = async () => {
    if (isRunning.value || selectedTokens.value.length === 0) return [];
    isRunning.value = true;
    shouldStop.value = false;

    const rows = [];
    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 开始读取咸鱼简报（${selectedTokens.value.length} 个账号）===`,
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
        if (!role) throw new Error("未返回 role 数据");

        const cards = cardCounts(role);
        const boxes = boxPointsTotal(role);
        let nightmare = { level: 0, week: "" };
        try {
          const nightResp = await tokenStore.sendMessageWithPromise(
            tokenId,
            "nightmare_getroleinfo",
            { roleId: role.roleId },
            6000,
          );
          nightmare = nightmareMaxLevel(nightResp?.nightMareData ?? nightResp);
        } catch {
          nightmare = { level: 0, week: "" };
        }

        const row = {
          tokenId,
          name: token.name,
          power: Number(role.power) || 0,
          vip: Number(role.vip) || 0,
          level: Number(role.levelId) || 0,
          tower: Number(role.tower?.id) || 0,
          nightmareLevel: nightmare.level,
          gold: Number(role.gold) || 0,
          diamond: Number(role.diamond) || 0,
          boxPoint: Number(role.boxPoint) || 0,
          boxPointsTotal: boxes.total,
          boxCounts: boxes.boxCounts,
          recruit: itemQty(role, 1001),
          goldRod: itemQty(role, 1012),
          bookPoint: Number(role.book?.bookPoint) || 0,
          cardNormal: cards.normalCnt,
          cardColor: cards.colorCnt,
          bossId: Number(role.bossId) || 0,
          servantCount: role.feudatory ? Object.keys(role.feudatory).length : 0,
          itemKinds: role.items ? Object.keys(role.items).length : 0,
          items: briefItems(role),
          rawItems: rawItemList(role),
        };
        rows.push(row);
        tokenStatus.value[tokenId] = "completed";

        const itemText = row.items
          .map((it) => `${it.label}${it.known ? `x${it.value}` : "（待确认）"}`)
          .join("｜");
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 简报其余条目：${itemText}`,
          type: "info",
        }); addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 咸鱼简报：VIP${row.vip}｜金砖 ${abbr(row.diamond)}｜招募令 ${row.recruit}｜黄金鱼竿 ${row.goldRod}｜宝箱总积分 ${row.boxPointsTotal}（木${row.boxCounts[2001]}/青${row.boxCounts[2002]}/金${row.boxCounts[2003]}/铂${row.boxCounts[2004]}）｜图鉴积分 ${row.bookPoint}｜战力 ${abbr(row.power)}｜主线关卡 第${row.level}关｜咸将塔 ID${row.tower}｜十殿阎罗 第${row.nightmareLevel}关｜金币 ${abbr(row.gold)}｜普通卡 ${row.cardNormal}｜彩卡 ${row.cardColor}｜咸主 ${row.bossId > 0 ? row.bossId : "无"}｜咸臣 ${row.servantCount}`,
          type: "info",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name} 道具原始清单（id:数量，共 ${row.itemKinds} 种）：${row.rawItems}`,
          type: "info",
        });
      } catch (error) {
        tokenStatus.value[tokenId] = error.interrupted ? "stopped" : "failed";
        rows.push({
          tokenId,
          name: token.name,
          error: error.message || "读取失败",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name}: 咸鱼简报读取失败 - ${error.message}`,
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

    const okCount = rows.filter((r) => !r.error).length;
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 咸鱼简报读取结束：成功 ${okCount}/${rows.length} ===`,
      type: okCount === rows.length ? "success" : "warning",
    });
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `连接清理结束 (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
      type: "info",
    });

    return rows;
  };

  /**
   * 批量评估「能否拿鱼」（消耗活动：元旦 / 端午 / 中秋）
   *
   * 只读 role_getroleinfo，用四项资源对比两条门槛（FISH_TIERS）：
   *   招募令 1001 / 宝箱积分（木1 青10 金20 铂50）/ 金鱼竿 1012 / 金砖 diamond
   * @returns {Promise<Array>} 每个账号一行的评估结果
   */
  const batchFishReadiness = async (options = {}) => {
    if (isRunning.value || selectedTokens.value.length === 0) return [];
    isRunning.value = true;
    shouldStop.value = false;

    // 图鉴推进档数由「当前档位 → 预测可达档位」对照表自动推算，这里只保留手填的额外追加
    const atlasExtraSteps = Math.max(0, Math.floor(Number(options.atlasSteps ?? 0)));

    const rows = [];
    selectedTokens.value.forEach((id) => {
      tokenStatus.value[id] = "waiting";
    });

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 开始评估能否拿鱼（${selectedTokens.value.length} 个账号，图鉴按预测对照表自动推算${
        atlasExtraSteps > 0 ? `，额外追加 ${atlasExtraSteps} 档` : ""
      }）===`,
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
        if (!role) throw new Error("未返回 role 数据");

        const result = fishMetrics(role, {
          atlasSteps: atlasExtraSteps,
          boxWeekly: options.boxWeekly !== false,
        });
        const row = {
          tokenId,
          name: token.name,
          vip: Number(role.vip) || 0,
          bookPoint: result.bookPoint,
          rounds: result.rounds,
          atlasSteps: result.atlasSteps,
          atlasExtraSteps: result.atlasExtraSteps,
          atlasTarget: result.atlasTarget,
          atlasPredict: result.atlasPredict,
          atlasIncomeDiamond: result.atlas.diamond,
          atlasIncomeRecruit: result.atlas.recruit,
          atlasFrom: result.atlas.from,
          atlasTo: result.atlas.to,
          atlasText: result.atlasText,
          recruitTotal: result.recruitTotal,
          diamondTotal: result.diamondTotal,
          topUpRodMax: result.topUpRodMax,
          topUpCostMax: result.topUpCostMax,
          directRods: result.directRods,
          directRodsUnderCap: result.directRodsUnderCap,
          rodUnderCap: result.rodUnderCap,
          rodNeedSafe: result.rodNeedSafe,
          rodNeedEntry: result.rodNeedEntry,
          rodOwnedEntry: result.rodOwnedEntry,
          rodShortUnderCap: result.rodShortUnderCap,
          overspendDiamond: result.overspendDiamond,
          overDiamond: result.overDiamond,
          canOverspend: result.canOverspend,
          boxIncome: result.boxIncome,
          diamondPool: result.diamondPool,
          entryTopUp: result.entryTopUp,
          entryTopUpCost: result.entryTopUpCost,
          entryTopUpRounds: result.entryTopUpRounds,
          safeNeed: result.safeNeed,
          entryNeed: result.entryNeed,
          recruit: result.values.recruit,
          boxPoints: result.values.boxPoints,
          goldRod: result.values.goldRod,
          diamond: result.values.diamond,
          detail: result.detail,
          verdict: result.verdict,
          verdictText: result.verdictText,
          safeMissing: result.safeMissing,
          entryMissing: result.entryMissing,
        };
        rows.push(row);
        tokenStatus.value[tokenId] = "completed";

        addLog({
          time: new Date().toLocaleTimeString(),
          message:
            `${token.name} 拿鱼评估：${row.verdictText}｜招募令 ${row.recruit}+可产出${row.recruitTotal - row.recruit}=${row.recruitTotal}/任务${row.safeNeed.recruit}｜` +
            `宝箱积分 ${row.boxPoints}+可产出${row.boxIncome}=${row.boxPoints + row.boxIncome}/本金需${row.safeNeed.boxPoints}｜` +
            `金鱼竿 ${row.goldRod}+黑市${row.topUpRodMax}+上限内直购${row.directRodsUnderCap}=${row.rodUnderCap}/需备${row.rodNeedSafe}（1750 钓鱼任务）` +
            `${row.overspendDiamond > 0 ? `｜超 50 万上限：多买${row.rodShortUnderCap}根，额外${abbr(row.overspendDiamond)}金砖，合计${abbr(row.overDiamond)}（金砖池${abbr(row.diamondPool)}${row.canOverspend ? "够" : "不够"}）` : ""}｜` +
            `金砖 ${abbr(row.diamond)}+图鉴${abbr(row.atlasIncomeDiamond)}+活动产出${abbr(FISH_INCOME.diamond)}=${abbr(row.diamondPool)}/消耗目标${abbr(row.safeNeed.diamond)}｜` +
            `VIP${row.vip} 黑市${row.rounds}轮/日；图鉴 ${row.bookPoint}→${row.atlasTo}，${row.atlasText}`,
          type:
            row.verdict === "safe"
              ? "success"
              : row.verdict === "safe-over"
                ? "warning"
                : row.verdict === "entry"
                  ? "info"
                  : "warning",
        });
      } catch (error) {
        tokenStatus.value[tokenId] = error.interrupted ? "stopped" : "failed";
        rows.push({
          tokenId,
          name: token.name,
          error: error.message || "评估失败",
        });
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `${token.name}: 拿鱼评估失败 - ${error.message}`,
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

    const safeCount = rows.filter((r) => r.verdict === "safe").length;
    const overCount = rows.filter((r) => r.verdict === "safe-over").length;
    const entryCount = rows.filter((r) => r.verdict === "entry").length;
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 拿鱼评估结束：50 万内稳拿 ${safeCount} 个｜够但需超 50 万 ${overCount} 个｜够入场线 ${entryCount} 个｜不足 ${
        rows.filter((r) => r.verdict === "short").length
      } 个 ===`,
      type: overCount > 0 ? "warning" : safeCount === rows.length ? "success" : "warning",
    });
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `连接清理结束 (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
      type: "info",
    });

    return rows;
  };

  return { batchCheckHallVassal, batchBriefReport, batchFishReadiness };
}
