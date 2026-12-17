/**
 * 本地 JSON 存储：在没有配置 Supabase 时，给 server.js 提供一个"长得像
 * supabase-js"的客户端，让 token 库、定时任务、任务日志三张表落到本地文件。
 *
 * 目的：让任务调度可以在自己的服务器 / 云主机上 7×24 跑，不依赖任何云数据库。
 * 只实现 server.js 实际用到的查询形态（select/insert/update/delete +
 * eq/neq/in/lt/lte/gt/gte + order + limit + single），够用且行为可预期。
 *
 * 数据文件：<render-backend>/data/{tokens,cron_tasks,task_logs}.json
 * （该目录已在 .gitignore 中，权限 600，仅本机用户可读）
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR =
  process.env.LOCAL_DATA_DIR || path.join(__dirname, "..", "data");

/** 进程内缓存，避免每次查询都读盘 */
const CACHE = new Map();

function fileOf(table) {
  if (!/^[a-z_][a-z0-9_]*$/i.test(table)) {
    throw new Error(`非法表名: ${table}`);
  }
  return path.join(DATA_DIR, `${table}.json`);
}

function readTable(table) {
  if (CACHE.has(table)) return CACHE.get(table);
  let rows = [];
  try {
    const parsed = JSON.parse(fs.readFileSync(fileOf(table), "utf8"));
    if (Array.isArray(parsed)) rows = parsed;
  } catch {
    rows = [];
  }
  CACHE.set(table, rows);
  return rows;
}

function writeTable(table, rows) {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const target = fileOf(table);
  const tmp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, target);
  CACHE.set(table, rows);
}

function matchRow(row, filters) {
  return filters.every(({ op, col, value }) => {
    const cur = row?.[col];
    switch (op) {
      case "eq":
        return cur === value;
      case "neq":
        return cur !== value;
      case "in":
        return Array.isArray(value) && value.includes(cur);
      case "lt":
        return cur !== undefined && cur < value;
      case "lte":
        return cur !== undefined && cur <= value;
      case "gt":
        return cur !== undefined && cur > value;
      case "gte":
        return cur !== undefined && cur >= value;
      default:
        return true;
    }
  });
}

function sortRows(rows, orders) {
  if (!orders.length) return rows;
  return [...rows].sort((a, b) => {
    for (const { col, ascending } of orders) {
      const av = a?.[col];
      const bv = b?.[col];
      if (av === bv) continue;
      if (av === undefined) return 1;
      if (bv === undefined) return -1;
      const cmp = av > bv ? 1 : -1;
      return ascending ? cmp : -cmp;
    }
    return 0;
  });
}

class Query {
  constructor(table, type, payload = null) {
    this.table = table;
    this.type = type;
    this.payload = payload;
    this.filters = [];
    this.orders = [];
    this.max = null;
    this.wantRows = false;
    this.wantSingle = false;
  }

  /** 用于 insert / update 之后要回传写入结果；对 select 只是标记 */
  select() {
    this.wantRows = true;
    return this;
  }

  single() {
    this.wantSingle = true;
    return this;
  }

  limit(n) {
    this.max = Number(n);
    return this;
  }

  order(col, options = {}) {
    this.orders.push({ col, ascending: options.ascending !== false });
    return this;
  }

  _filter(op, col, value) {
    this.filters.push({ op, col, value });
    return this;
  }

  eq(col, value) {
    return this._filter("eq", col, value);
  }

  neq(col, value) {
    return this._filter("neq", col, value);
  }

  in(col, value) {
    return this._filter("in", col, value);
  }

  lt(col, value) {
    return this._filter("lt", col, value);
  }

  lte(col, value) {
    return this._filter("lte", col, value);
  }

  gt(col, value) {
    return this._filter("gt", col, value);
  }

  gte(col, value) {
    return this._filter("gte", col, value);
  }

  _run() {
    const rows = readTable(this.table);

    if (this.type === "select") {
      let out = rows.filter((row) => matchRow(row, this.filters));
      out = sortRows(out, this.orders);
      if (this.max !== null) out = out.slice(0, this.max);
      return {
        data: this.wantSingle ? (out[0] ?? null) : out,
        error: null,
      };
    }

    if (this.type === "insert") {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const now = new Date().toISOString();
      const inserted = list.map((item) => ({
        created_at: now,
        ...item,
        id: item?.id || crypto.randomUUID(),
      }));
      writeTable(this.table, [...rows, ...inserted]);
      return { data: this.wantRows ? inserted : null, error: null };
    }

    if (this.type === "update") {
      const now = new Date().toISOString();
      const touched = [];
      const next = rows.map((row) => {
        if (!matchRow(row, this.filters)) return row;
        const merged = { ...row, ...this.payload, updated_at: now };
        touched.push(merged);
        return merged;
      });
      writeTable(this.table, next);
      return { data: this.wantRows ? touched : null, error: null };
    }

    if (this.type === "delete") {
      writeTable(
        this.table,
        rows.filter((row) => !matchRow(row, this.filters)),
      );
      return { data: null, error: null };
    }

    throw new Error(`未知操作: ${this.type}`);
  }

  /** 让查询对象可以直接 await */
  then(onFulfilled, onRejected) {
    let result;
    try {
      result = this._run();
    } catch (error) {
      result = { data: null, error: { message: error.message } };
    }
    return Promise.resolve(result).then(onFulfilled, onRejected);
  }

  catch(onRejected) {
    return this.then(undefined, onRejected);
  }
}

class TableRef {
  constructor(table) {
    this.table = table;
  }

  select() {
    return new Query(this.table, "select").select();
  }

  insert(payload) {
    return new Query(this.table, "insert", payload);
  }

  update(payload) {
    return new Query(this.table, "update", payload);
  }

  upsert(payload) {
    // 没有唯一键约束，简化成 insert
    return new Query(this.table, "insert", payload);
  }

  delete() {
    return new Query(this.table, "delete");
  }
}

/**
 * 创建本地存储客户端（与 supabase-js 的 from().select()... 用法兼容）
 * @returns {{from: (table: string) => TableRef, __local: boolean}} 存储客户端
 */
export function createLocalStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  console.log(`[store] 使用本地 JSON 存储: ${DATA_DIR}`);
  return {
    from: (table) => new TableRef(table),
    __local: true,
  };
}

export function localStoreDir() {
  return DATA_DIR;
}
