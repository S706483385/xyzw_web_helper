/**
 * 逐鹿盐山规则体检脚本（只读，不连游戏、不发任何请求）
 *
 * 用途：确认后端能正确载入前端规则引擎与赛季配置，
 * 并打印「此刻哪些阶段可竞猜、每个阶段能押几队」。
 *
 * 运行：node scripts/check-apex-rules.mjs
 */
import { loadApexRules } from "../lib/apexRulesLoader.js";

const rules = await loadApexRules();
const {
  ApexScheduleStatus,
  calibrateServerTime,
  getAdvanceNum,
  getCurrentRounds,
  getCurrentSeason,
  getGuessTabs,
  getStageName,
} = rules;

const nowMs = calibrateServerTime(Date.now(), null);
const season = getCurrentSeason(nowMs);
console.log("服务端时间(校准后):", new Date(nowMs).toLocaleString("zh-CN"));
console.log("当前赛季:", season || "不在赛季内");
if (!season) process.exit(0);

const rounds = getCurrentRounds(season, nowMs);
console.log("进行中的期:", rounds.length ? rounds.join(", ") : "无");

let openCount = 0;
for (const round of rounds) {
  const tabs = getGuessTabs(round, season, nowMs);
  for (const tab of tabs) {
    const open =
      tab.state === ApexScheduleStatus.Unlocked ||
      tab.state === ApexScheduleStatus.Locked;
    if (!open) continue;
    openCount += 1;
    console.log(
      `  第${round}期 ${getStageName?.(tab.stage) || tab.title} ` +
        `scheduleId=${tab.scheduleId} 状态=${tab.state} ` +
        `可押队伍数=${getAdvanceNum(round, season, tab.stage)}`,
    );
  }
}
console.log(openCount ? `可竞猜阶段合计: ${openCount}` : "此刻没有可竞猜阶段");
