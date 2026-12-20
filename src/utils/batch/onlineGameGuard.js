import {
  forceReleaseGameTokens,
  isGameTokenRunning,
} from "@/utils/gameReservations";

/**
 * 批量任务与「在线游戏窗口」抢同一角色时的处理：
 * 开着游戏窗口的角色，批量连接会被拒绝（createWebSocketConnection 直接返回 null），
 * 这里按设置强制收回占用，让游戏窗口自行关闭，把账号让给批量任务。
 */
export const ONLINE_GAME_CLOSE_WAIT_MS = 1200;

export function isGameTokenInUse(tokenId) {
  try {
    return isGameTokenRunning(tokenId);
  } catch {
    return false;
  }
}

/**
 * 关闭给定账号（及其在游戏窗口中的占用），返回真正被收回的 tokenId 列表。
 * @param {string[]} tokenIds
 * @returns {string[]}
 */
export function closeOnlineGamesForBatch(tokenIds) {
  const ids = [...new Set((tokenIds || []).filter(Boolean))];
  if (!ids.length) return [];
  const running = ids.filter(isGameTokenInUse);
  if (!running.length) return [];
  return forceReleaseGameTokens(running);
}

/**
 * 单个账号建链前的兜底：占用中就收回，等待窗口释放连接。
 * @param {string} tokenId
 * @returns {Promise<boolean>} true 表示已经腾出（无需关闭时也返回 true）
 */
export async function ensureGameSlotFree(tokenId) {
  if (!isGameTokenInUse(tokenId)) return true;
  const released = forceReleaseGameTokens([tokenId]);
  if (!released.length) return !isGameTokenInUse(tokenId);
  await new Promise((resolve) =>
    setTimeout(resolve, ONLINE_GAME_CLOSE_WAIT_MS),
  );
  return !isGameTokenInUse(tokenId);
}
