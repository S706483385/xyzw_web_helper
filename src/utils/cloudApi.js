/**
 * 云端执行（服务端任务调度）接口封装。
 *
 * 后端 render-backend 的 /api/* 除了 x-api-key 外还要求登录态，
 * 这里统一带上 localStorage 里的用户 token；x-api-key 由同源代理注入
 * （vite dev/preview 的 proxy，或部署侧 nginx / 静态托管脚本）。
 */
import { useAuthStore } from "@/stores/auth";

async function request(path, options = {}) {
  const auth = useAuthStore();
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(auth.token ? { "x-user-token": auth.token } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `请求失败（${res.status}）`);
  }
  return data;
}

/** 云端已保存的账号 */
export function listCloudTokens() {
  return request("/api/tokens");
}

/** 新增一个云端账号（后端按 id 去重由调用方负责） */
export function addCloudToken(token) {
  return request("/api/tokens", {
    method: "POST",
    body: JSON.stringify(token),
  });
}

/** 删除云端账号 */
export function removeCloudToken(id) {
  return request(`/api/tokens/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/** 定时任务列表 */
export function listCloudTasks() {
  return request("/api/tasks");
}

/** 新建定时任务 */
export function createCloudTask(task) {
  return request("/api/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

/** 修改定时任务（启用/停用、改 cron 等） */
export function updateCloudTask(id, patch) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

/** 删除定时任务 */
export function deleteCloudTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/** 立即执行一次（不等待执行完，后端异步跑） */
export function runCloudTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}/run`, {
    method: "POST",
  });
}

/** 服务端执行日志 */
export function listCloudLogs(limit = 100) {
  return request(`/api/logs/db?limit=${limit}`);
}

/** 后端支持的任务类型（签到、爬塔、竞技……） */
export function listTaskDefinitions() {
  return request("/api/task-definitions");
}
