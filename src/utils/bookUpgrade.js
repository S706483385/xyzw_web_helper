/**
 * 图鉴（英雄 book）升星相关工具
 *
 * 2026-12-20 实测结论：
 *  - 老版本用的 `book_batchupgrade {club,isArtifact,isSkin}` 在新版本已被服务端拒绝，返回 600012；
 *  - 服务器现存可用的只有单英雄 `book_upgrade {heroId}`（新版本游戏内的「一键点亮」就是客户端遍历逐个调它）；
 *  - 图鉴等级有上限，到上限时 `book_upgrade` 返回 600010（配置文案：图鉴等级已达上限），这是正常状态而非错误；
 *  - 600020 才是「不满足图鉴升级条件」。
 */

/** 错误码 → 说明（来自 config.json 的 ErrorConf 文案） */
export const BOOK_ERROR_TEXT = {
  600010: "图鉴等级已达上限",
  600012: "批量图鉴命令不可用（新版本已改为逐个升星）",
  600020: "不满足图鉴升级条件",
  600030: "组合咸将不全",
  600040: "图鉴值等级已达上限",
  600050: "图鉴值未满足要求",
};

const pickCode = (message) => {
  const m = String(message || "").match(/(?:服务器错误[:：]?\s*)?\[?(-?\d{3,})\]?/);
  return m ? Number(m[1]) : null;
};

/** 是否属于「已经到上限 / 没有可升星的项」这类正常结束 */
export const isBookCapped = (message) => {
  const code = pickCode(message);
  return code === 600010 || code === 600040;
};

/** 批量命令是否已被新版本废弃（需要退回逐个 book_upgrade） */
export const isBookBatchUnsupported = (message) => {
  const code = pickCode(message);
  return code === 600012 || code === 600011 || code === 600001;
};

/** 把错误码翻成可读文案 */
export const describeBookError = (message) => {
  const code = pickCode(message);
  if (code && BOOK_ERROR_TEXT[code]) return BOOK_ERROR_TEXT[code];
  return String(message || "未知错误").replace(/^服务器错误[:：]?\s*/, "");
};

export const bookErrorCode = pickCode;
