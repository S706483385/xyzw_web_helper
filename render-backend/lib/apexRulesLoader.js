/**
 * 逐鹿盐山规则引擎加载器（后端侧）
 *
 * 规则与赛季配置都在前端的 `src/utils/apexRules.js` / `apexStageMap.js` 里，
 * 赛季更新只需重跑生成脚本刷新 apexStageMap，后端不需要另存一份知识。
 *
 * 但前端那两个文件是打包器语法（`from "./apexStageMap"` 省略扩展名），
 * Node 的 ESM 解析器不接受省略扩展名，所以这里把它们复制到
 * `lib/.apex-gen/` 并按 Node 的要求补上 `.js` 后缀，再动态 import。
 * 源文件改动后（mtime 变化）会自动重新生成，不缓存旧规则。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(HERE, "../../src/utils");
const GEN_DIR = path.join(HERE, ".apex-gen");

/**
 * 确保生成目录里的两份副本与源文件一致。
 * @returns {string} 生成目录路径
 */
function ensureGenerated() {
  const mapSrc = path.join(SRC_DIR, "apexStageMap.js");
  const rulesSrc = path.join(SRC_DIR, "apexRules.js");
  const mapStat = fs.statSync(mapSrc);
  const rulesStat = fs.statSync(rulesSrc);
  const stamp = `${mapStat.mtimeMs}-${mapStat.size}-${rulesStat.mtimeMs}-${rulesStat.size}`;

  fs.mkdirSync(GEN_DIR, { recursive: true });
  const stampFile = path.join(GEN_DIR, "stamp.txt");
  const current = fs.existsSync(stampFile)
    ? fs.readFileSync(stampFile, "utf8").trim()
    : "";

  if (current !== stamp) {
    fs.copyFileSync(mapSrc, path.join(GEN_DIR, "apexStageMap.js"));
    const rules = fs
      .readFileSync(rulesSrc, "utf8")
      .replace(/from\s+["']\.\/apexStageMap["']/g, 'from "./apexStageMap.js"');
    fs.writeFileSync(path.join(GEN_DIR, "apexRules.js"), rules, "utf8");
    fs.writeFileSync(stampFile, stamp, "utf8");
  }
  return GEN_DIR;
}

/**
 * 载入规则引擎模块。
 * @returns {Promise<object>} apexRules 的全部导出
 */
export async function loadApexRules() {
  const dir = ensureGenerated();
  return import(pathToFileURL(path.join(dir, "apexRules.js")).href);
}
