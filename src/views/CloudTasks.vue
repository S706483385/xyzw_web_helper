<template>
  <div class="cloud-tasks">
    <header class="head">
      <div>
        <h2>云端执行</h2>
        <p class="sub">
          账号和定时任务放在后端跑，关掉浏览器、锁屏、手机被杀都不影响；
          这里只做上传账号、配置时间、看日志。
        </p>
      </div>
      <div class="head-actions">
        <button class="btn ghost" :disabled="loading" @click="refreshAll">
          刷新
        </button>
        <button class="btn" :disabled="syncing" @click="syncAllTokens">
          {{ syncing ? "同步中…" : `上传本地账号（${localTokens.length}）` }}
        </button>
      </div>
    </header>

    <p v-if="error" class="banner error">{{ error }}</p>
    <p v-if="notice" class="banner ok">{{ notice }}</p>

    <section class="panel">
      <h3>1. 云端账号 <span class="count">{{ cloudTokens.length }}</span></h3>
      <p class="hint">
        只有上传到云端的账号才会被定时任务使用。本地账号在「Token 管理」里，这里只做搬运。
      </p>
      <table v-if="cloudTokens.length">
        <thead>
          <tr><th>名称</th><th>角色 ID</th><th>ws_url</th><th>状态</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="t in cloudTokens" :key="t.id">
            <td>{{ t.name }}</td>
            <td>{{ t.roleId || "-" }}</td>
            <td class="mono">{{ t.ws_url || "默认" }}</td>
            <td>
              <span :class="['tag', t.enabled === false ? 'off' : 'on']">
                {{ t.enabled === false ? "停用" : "启用" }}
              </span>
            </td>
            <td class="right">
              <button class="btn tiny danger" @click="dropToken(t)">移除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">还没有云端账号，点右上角「上传本地账号」。</p>
    </section>

    <section class="panel">
      <h3>2. 定时任务 <span class="count">{{ cloudTasks.length }}</span></h3>

      <div class="form">
        <label>
          任务名
          <input v-model.trim="form.name" placeholder="例如 每日签到" />
        </label>
        <label>
          执行时间
          <select v-model="form.preset" @change="applyPreset">
            <option value="daily8">每天 08:00</option>
            <option value="daily0">每天 00:05</option>
            <option value="hourly">每小时整点</option>
            <option value="min30">每 30 分钟</option>
            <option value="min5">每 5 分钟</option>
            <option value="custom">自定义</option>
          </select>
        </label>
        <label>
          cron 表达式
          <input v-model.trim="form.cron" class="mono" placeholder="0 8 * * *" />
        </label>
      </div>

      <div class="form">
        <label class="wide">
          账号（可多选）
          <select v-model="form.tokenIds" multiple class="multi">
            <option v-for="t in cloudTokens" :key="t.id" :value="t.id">
              {{ t.name }}
            </option>
          </select>
        </label>
        <label class="wide">
          任务（可多选）
          <select v-model="form.taskKeys" multiple class="multi">
            <option v-for="d in definitions" :key="d.key" :value="d.key">
              {{ d.name }}（{{ d.commands?.length ? d.commands.length + " 条命令" : "动态执行" }}）
            </option>
          </select>
        </label>
      </div>

      <div class="form-actions">
        <button class="btn" :disabled="creating" @click="submitTask">
          {{ creating ? "创建中…" : "创建定时任务" }}
        </button>
        <span class="hint inline">时区固定 Asia/Shanghai</span>
      </div>

      <table v-if="cloudTasks.length">
        <thead>
          <tr>
            <th>名称</th><th>cron</th><th>账号</th><th>任务</th>
            <th>上次执行</th><th>状态</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in cloudTasks" :key="t.id">
            <td>{{ t.name }}</td>
            <td class="mono">{{ t.cron_expr || t.cron_expression }}</td>
            <td>{{ (t.selected_tokens || []).length }}</td>
            <td class="mono small">{{ (t.selected_tasks || []).join(", ") }}</td>
            <td class="small">{{ formatTime(t.last_run_at) }}</td>
            <td>
              <span :class="['tag', t.enabled ? 'on' : 'off']">
                {{ t.enabled ? "启用" : "停用" }}
              </span>
            </td>
            <td class="right nowrap">
              <button class="btn tiny" @click="runTask(t)">立即执行</button>
              <button class="btn tiny ghost" @click="toggleTask(t)">
                {{ t.enabled ? "停用" : "启用" }}
              </button>
              <button class="btn tiny danger" @click="dropTask(t)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">还没有定时任务。</p>
    </section>

    <section class="panel">
      <h3>
        3. 执行日志
        <button class="btn tiny ghost" @click="loadLogs">刷新</button>
      </h3>
      <table v-if="logs.length">
        <thead>
          <tr><th>时间</th><th>账号</th><th>任务</th><th>结果</th><th>信息</th></tr>
        </thead>
        <tbody>
          <tr v-for="l in logs" :key="l.id">
            <td class="small nowrap">{{ formatTime(l.created_at) }}</td>
            <td>{{ l.token_name }}</td>
            <td class="mono small">{{ l.task_type }}</td>
            <td>
              <span :class="['tag', l.status === 'success' ? 'on' : 'off']">
                {{ l.status }}
              </span>
            </td>
            <td class="small ellipsis" :title="l.message">{{ l.message }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">暂无日志。</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { gameTokens } from "@/stores/tokenStore";
import {
  addCloudToken,
  createCloudTask,
  deleteCloudTask,
  listCloudLogs,
  listCloudTokens,
  listCloudTasks,
  listTaskDefinitions,
  removeCloudToken,
  runCloudTask,
  updateCloudTask,
} from "@/utils/cloudApi";

const PRESETS = {
  daily8: "0 8 * * *",
  daily0: "5 0 * * *",
  hourly: "0 * * * *",
  min30: "*/30 * * * *",
  min5: "*/5 * * * *",
};

const loading = ref(false);
const syncing = ref(false);
const creating = ref(false);
const error = ref("");
const notice = ref("");

const cloudTokens = ref([]);
const cloudTasks = ref([]);
const definitions = ref([]);
const logs = ref([]);

const localTokens = computed(() => gameTokens.value || []);

const form = reactive({
  name: "",
  preset: "daily8",
  cron: PRESETS.daily8,
  tokenIds: [],
  taskKeys: [],
});

function formatTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("zh-CN");
}

function applyPreset() {
  if (form.preset !== "custom") form.cron = PRESETS[form.preset];
}

function clearTips() {
  error.value = "";
  notice.value = "";
}

/** 统一处理异步错误，避免每个按钮都写 try/catch */
async function guard(fn, okMessage) {
  clearTips();
  try {
    await fn();
    if (okMessage) notice.value = okMessage;
  } catch (e) {
    error.value = e?.message || String(e);
  }
}

async function refreshAll() {
  loading.value = true;
  await guard(async () => {
    const [tokens, tasks, defs] = await Promise.all([
      listCloudTokens(),
      listCloudTasks(),
      listTaskDefinitions(),
    ]);
    cloudTokens.value = Array.isArray(tokens) ? tokens : [];
    cloudTasks.value = Array.isArray(tasks) ? tasks : [];
    definitions.value = Array.isArray(defs) ? defs : [];
    await loadLogs();
  });
  loading.value = false;
}

async function loadLogs() {
  try {
    const rows = await listCloudLogs(100);
    logs.value = Array.isArray(rows) ? rows : [];
  } catch (e) {
    error.value = e?.message || String(e);
  }
}

async function syncAllTokens() {
  syncing.value = true;
  await guard(async () => {
    const existing = new Set(cloudTokens.value.map((t) => t.name));
    let added = 0;
    for (const t of localTokens.value) {
      if (existing.has(t.name)) continue;
      await addCloudToken({
        name: t.name,
        token: t.token,
        ws_url: t.wsUrl || null,
        roleId: t.roleId || null,
        serverId: t.serverId || null,
        enabled: true,
      });
      added += 1;
    }
    await refreshAll();
    notice.value =
      added > 0 ? `已上传 ${added} 个账号到云端` : "本地账号都已在云端，无需重复上传";
  });
  syncing.value = false;
}

async function dropToken(t) {
  if (!window.confirm(`从云端移除账号「${t.name}」？定时任务将不再使用它`)) return;
  await guard(async () => {
    await removeCloudToken(t.id);
    await refreshAll();
  }, "已移除");
}

async function submitTask() {
  if (!form.name) {
    error.value = "先给任务起个名字";
    return;
  }
  if (!form.cron) {
    error.value = "cron 表达式不能为空";
    return;
  }
  if (!form.tokenIds.length) {
    error.value = "至少选一个云端账号";
    return;
  }
  if (!form.taskKeys.length) {
    error.value = "至少选一个任务类型";
    return;
  }
  creating.value = true;
  await guard(async () => {
    await createCloudTask({
      name: form.name,
      cron_expr: form.cron,
      selected_tokens: [...form.tokenIds],
      selected_tasks: [...form.taskKeys],
      enabled: true,
    });
    form.name = "";
    form.tokenIds = [];
    form.taskKeys = [];
    await refreshAll();
  }, "定时任务已创建");
  creating.value = false;
}

async function toggleTask(t) {
  await guard(async () => {
    await updateCloudTask(t.id, { enabled: !t.enabled });
    await refreshAll();
  }, t.enabled ? "已停用" : "已启用");
}

async function runTask(t) {
  await guard(async () => {
    await runCloudTask(t.id);
    await loadLogs();
  }, "已触发一次执行，稍后看日志");
}

async function dropTask(t) {
  if (!window.confirm(`删除定时任务「${t.name}」？`)) return;
  await guard(async () => {
    await deleteCloudTask(t.id);
    await refreshAll();
  }, "已删除");
}

onMounted(refreshAll);
</script>

<style scoped>
.cloud-tasks {
  padding: 20px 24px 60px;
  max-width: 1180px;
  margin: 0 auto;
  color: var(--text-color, #333);
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}
.head h2 {
  margin: 0 0 6px;
  font-size: 20px;
}
.sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #888;
  max-width: 640px;
}
.head-actions {
  display: flex;
  gap: 8px;
}
.panel {
  margin-top: 20px;
  padding: 16px 18px;
  border: 1px solid rgba(128, 128, 128, 0.22);
  border-radius: 10px;
  background: rgba(128, 128, 128, 0.04);
}
.panel h3 {
  margin: 0 0 10px;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.count {
  font-size: 12px;
  padding: 1px 7px;
  border-radius: 10px;
  background: rgba(24, 144, 255, 0.15);
  color: #1890ff;
}
.hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #888;
}
.hint.inline {
  margin: 0;
}
.empty {
  margin: 6px 0 0;
  font-size: 13px;
  color: #999;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
th,
td {
  text-align: left;
  padding: 7px 8px;
  border-bottom: 1px solid rgba(128, 128, 128, 0.18);
}
th {
  font-weight: 500;
  color: #888;
  font-size: 12px;
}
.right {
  text-align: right;
}
.nowrap {
  white-space: nowrap;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
}
.small {
  font-size: 12px;
}
.ellipsis {
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tag {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 9px;
}
.tag.on {
  background: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}
.tag.off {
  background: rgba(255, 77, 79, 0.14);
  color: #ff4d4f;
}
.form {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.form label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  color: #888;
}
.form label.wide {
  flex: 1;
  min-width: 260px;
}
input,
select {
  padding: 6px 9px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 13px;
  min-width: 150px;
}
select.multi {
  min-height: 78px;
}
.form-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: #1890ff;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.btn.ghost {
  background: transparent;
  border-color: rgba(128, 128, 128, 0.4);
  color: inherit;
}
.btn.tiny {
  padding: 3px 9px;
  font-size: 12px;
  margin-left: 6px;
}
.btn.danger {
  background: transparent;
  border-color: rgba(255, 77, 79, 0.6);
  color: #ff4d4f;
}
.banner {
  margin: 14px 0 0;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13px;
}
.banner.error {
  background: rgba(255, 77, 79, 0.12);
  color: #ff4d4f;
}
.banner.ok {
  background: rgba(82, 196, 26, 0.12);
  color: #52c41a;
}
</style>
