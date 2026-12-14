/**
 * 解一条外部抓到的 WS 帧（官方客户端 / 浏览器 F12 复制出来的二进制）。
 *
 * 用法：
 *   node tools/decode-ws-frame.mjs <base64 或 hex>
 *   node tools/decode-ws-frame.mjs @frame.txt      # 文件里放 base64/hex
 *   echo "<base64>" | node tools/decode-ws-frame.mjs
 *
 * 支持：
 *   - base64（Chrome DevTools 里 Copy message 得到的二进制，通常是 base64 或乱码字节）
 *   - hex（带空格/0x 前缀都可以）
 *   - 原始可见字符串（直接当 JSON 打印）
 */
import fs from "node:fs";
import { g_utils } from "../src/utils/bonProtocol.js";

function readInput() {
  const arg = process.argv[2];
  if (arg && arg.startsWith("@"))
    return fs.readFileSync(arg.slice(1), "utf8").trim();
  if (arg) return arg.trim();
  return fs.readFileSync(0, "utf8").trim();
}

function toBytes(text) {
  const compact = text.replace(/^0x/i, "").replace(/[\s:,-]/g, "");
  if (/^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0) {
    return new Uint8Array(Buffer.from(compact, "hex"));
  }
  if (/^[A-Za-z0-9+/=\s]+$/.test(text)) {
    return new Uint8Array(Buffer.from(text.replace(/\s/g, ""), "base64"));
  }
  return new Uint8Array(Buffer.from(text, "utf8"));
}

const json = (value) =>
  JSON.stringify(
    value,
    (_k, v) =>
      typeof v === "bigint"
        ? String(v)
        : v instanceof Uint8Array
          ? `<bytes ${v.length}>`
          : v,
    2,
  );

const input = readInput();
if (!input) {
  console.error("没有输入：把帧的 base64/hex 作为参数传入，或用 @文件 / 管道");
  process.exit(1);
}

const bytes = toBytes(input);
let msg;
try {
  const original = console.log;
  console.log = () => {};
  try {
    msg = g_utils.parse(bytes, "auto");
  } finally {
    console.log = original;
  }
} catch (error) {
  console.error("解析失败，可能不是 BON 帧：", error.message);
  console.error(
    "前 64 字节 hex：",
    Buffer.from(bytes).subarray(0, 64).toString("hex"),
  );
  process.exit(2);
}

console.log("命令:", msg.cmd || msg.resp || "(无)");
const raw = msg._raw || {};
console.log("code:", raw.code, raw.error ? `error: ${raw.error}` : "");
console.log("body:");
console.log(json(msg.rawData ?? raw.body ?? {}));
