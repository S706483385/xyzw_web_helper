<template>
  <MyCard class="star-upgrade" :status-class="{ active: state.isRunning }">
    <template #icon>
      <img src="/icons/ta.png" alt="升星图标" />
    </template>
    <template #title>
      <h3>升星助手</h3>
      <p>升星、图鉴升星、领取奖励</p>
    </template>
    <template #badge>
      <span>{{ state.isRunning ? "运行中" : "已停止" }}</span>
    </template>
    <template #default>
      <div class="settings">
        <div class="setting-item">
          <span class="label">延迟(ms)</span>
          <n-input-number
            v-model:value="delay"
            :min="0"
            :step="100"
            size="small"
          />
        </div>
        <div class="status-row">
          <span>英雄数量：{{ heroIds.length }}</span>
        </div>
      </div>
      <div class="progress-row">
        <n-progress type="line" :percentage="percent" :show-indicator="false" />
        <span class="progress-text"
          >{{ state.done }}/{{ state.total }} {{ percent }}%</span
        >
      </div>
    </template>
    <template #action>
      <div class="action-row">
        <a-button
          type="primary"
          size="small"
          :disabled="state.isRunning"
          @click="startHeroUpgrade"
          >升星</a-button
        >
        <a-button
          type="primary"
          size="small"
          :disabled="state.isRunning"
          @click="startBookUpgrade"
          >图鉴</a-button
        >
        <a-button
          type="primary"
          size="small"
          :disabled="state.isRunning"
          @click="startClaimRewards"
          >领奖</a-button
        >
        <a-button size="small" :disabled="!state.isRunning" @click="stopRunning"
          >停止</a-button
        >
      </div>
    </template>
  </MyCard>
  <n-modal
    v-model:show="state.showConfirm"
    preset="dialog"
    title="确认执行"
    content="将对预设英雄执行升星、图鉴升星并领取奖励。"
    positive-text="开始"
    negative-text="取消"
  />
</template>

<script setup>
import { useMessage } from "naive-ui";
import { computed, ref } from "vue";
import { useTokenStore } from "@/stores/tokenStore";
import { HERO_DICT } from "@/utils/HeroList";
import { describeBookError, isBookCapped, bookErrorCode } from "@/utils/bookUpgrade";
import MyCard from "../Common/MyCard.vue";

const tokenStore = useTokenStore();
const message = useMessage();

const delay = ref(300);
const logs = ref([]);
const state = ref({
  isRunning: false,
  showConfirm: false,
  progressText: "待开始",
  stopRequested: false,
  total: 0,
  done: 0,
});

const heroIds = computed(() => Object.keys(HERO_DICT).map(Number));

const percent = computed(() =>
  state.value.total > 0
    ? Math.min(100, Math.round((state.value.done / state.value.total) * 100))
    : 0,
);

const addLog = (messageText, type = "info") => {
  logs.value.push({
    id: Date.now() + Math.random(),
    timestamp: Date.now(),
    type,
    message: messageText,
  });
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 启动仅英雄升星 */
const startHeroUpgrade = async () => {
  state.value.stopRequested = false;
  state.value.total = heroIds.value.length;
  state.value.done = 0;
  await runHeroUpgrade({ delay: delay.value });
};

/** 启动仅图鉴升星 */
const startBookUpgrade = async () => {
  state.value.stopRequested = false;
  state.value.total = heroIds.value.length;
  state.value.done = 0;
  await runBookUpgrade({ delay: delay.value });
};

/** 启动仅领取奖励 */
const startClaimRewards = async () => {
  state.value.stopRequested = false;
  state.value.total = 10;
  state.value.done = 0;
  await runClaimRewards({ delay: delay.value });
};

const stopRunning = () => {
  state.value.stopRequested = true;
};

/**
 * 执行升星、图鉴升星与奖励领取的组合任务
 * @param {{ delay: number }} mod 延迟设置（毫秒）
 * @returns {Promise<void>}
 */

/**
 * 仅执行英雄升星
 * @param {{ delay: number }} mod
 */
const runHeroUpgrade = async (mod) => {
  const token = tokenStore.selectedToken;
  if (!token) {
    message.warning("请先选择Token");
    return;
  }
  const tokenId = token.id;
  const status = tokenStore.getWebSocketStatus(tokenId);
  if (status !== "connected") {
    message.error("WebSocket未连接");
    return;
  }
  try {
    state.value.isRunning = true;
    for (const heroId of heroIds.value) {
      if (state.value.stopRequested) break;
      let skip = false;
      for (let i = 1; i <= 10; i++) {
        if (state.value.stopRequested) {
          skip = true;
          break;
        }
        try {
          const res = await tokenStore.sendMessageWithPromise(
            tokenId,
            "hero_heroupgradestar",
            { heroId },
            8000,
          );
          const ok =
            res && (res.code === 0 || res.success === true || res.result === 0);
          addLog(`英雄ID:${heroId} 升星第${i}/10次`, ok ? "success" : "error");
          if (!ok) throw new Error("升星失败");
        } catch (err) {
          addLog(`英雄ID:${heroId} 升星第${i}/10次失败，跳过剩余次数`, "error");
          skip = true;
        }
        await sleep(mod.delay);
        if (skip) break;
      }
      state.value.done++;
    }
    message.success(state.value.stopRequested ? "已停止" : "英雄升星完成");
  } finally {
    state.value.isRunning = false;
  }
};

/**
 * 仅执行图鉴升星
 * @param {{ delay: number }} mod
 */
const runBookUpgrade = async (mod) => {
  const token = tokenStore.selectedToken;
  if (!token) {
    message.warning("请先选择Token");
    return;
  }
  const tokenId = token.id;
  const status = tokenStore.getWebSocketStatus(tokenId);
  if (status !== "connected") {
    message.error("WebSocket未连接");
    return;
  }
  try {
    state.value.isRunning = true;
    let upgraded = 0;
    for (const heroId of heroIds.value) {
      if (state.value.stopRequested) break;
      for (let i = 1; i <= 10; i++) {
        if (state.value.stopRequested) break;
        try {
          const res = await tokenStore.sendMessageWithPromise(
            tokenId,
            "book_upgrade",
            { heroId },
            8000,
          );
          const ok =
            res && (res.code === 0 || res.success === true || res.result === 0);
          if (!ok) throw new Error("图鉴升星失败");
          upgraded += 1;
          const star = res?.role?.heroes?.[heroId]?.bookStar;
          addLog(
            `英雄ID:${heroId} 图鉴升至 ${star ?? "?"}（第${i}次）`,
            "success",
          );
        } catch (err) {
          const text = String(err?.message || err);
          // 600010 = 图鉴等级已达上限，是正常状态，不当错误刷屏
          if (isBookCapped(text)) break;
          addLog(
            `英雄ID:${heroId} 图鉴升星跳过：${describeBookError(text)}`,
            "info",
          );
          break;
        }
        await sleep(mod.delay);
      }
      state.value.done++;
    }
    addLog(
      upgraded ? `图鉴升星完成，共提升 ${upgraded} 次` : "图鉴已全部达上限，无需升星",
      upgraded ? "success" : "info",
    );
    message.success(
      state.value.stopRequested ? "已停止" : upgraded ? "图鉴升星完成" : "图鉴已全部达上限",
    );
  } finally {
    state.value.isRunning = false;
  }
};

/**
 * 仅执行领取奖励
 * @param {{ delay: number }} mod
 */
const runClaimRewards = async (mod) => {
  const token = tokenStore.selectedToken;
  if (!token) {
    message.warning("请先选择Token");
    return;
  }
  const tokenId = token.id;
  const status = tokenStore.getWebSocketStatus(tokenId);
  if (status !== "connected") {
    message.error("WebSocket未连接");
    return;
  }
  try {
    state.value.isRunning = true;
    let claimed = 0;
    let lastReward;
    for (let i = 1; i <= 50; i++) {
      if (state.value.stopRequested) break;
      try {
        const res = await tokenStore.sendMessageWithPromise(
          tokenId,
          "book_claimpointreward",
          {},
          8000,
        );
        // 成功返回只有 role.book，没有 code/success 字段，不能用 code===0 判定
        const reward = res?.role?.book?.bookLastReward;
        if (reward !== undefined) {
          if (lastReward !== undefined && reward <= lastReward) break;
          lastReward = reward;
        }
        claimed += 1;
        state.value.done++;
        addLog(
          `领取图鉴奖励第${i}次成功${reward !== undefined ? `（档位 ${reward}）` : ""}`,
          "success",
        );
      } catch (err) {
        const text = String(err?.message || err);
        const reason =
          bookErrorCode(text) === 600020
            ? "积分未到下一档，没有可领的图鉴奖励"
            : describeBookError(text);
        addLog(`领取图鉴奖励结束：${reason}（共 ${claimed} 次）`, "info");
        break;
      }
      await sleep(mod.delay);
    }
    message.success(
      state.value.stopRequested
        ? "已停止"
        : claimed
          ? `领取奖励完成，共 ${claimed} 次`
          : "没有可领取的图鉴奖励",
    );
  } finally {
    state.value.isRunning = false;
  }
};
</script>

<style scoped lang="scss">
.settings {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}
.setting-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}
.setting-item .n-input-number {
  width: 110px;
}
.status-row {
  display: flex;
  gap: var(--spacing-lg);
}
.progress-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex-wrap: nowrap;
}
.progress-row .n-progress {
  flex: 1;
}
.progress-text {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  white-space: nowrap;
}
.log-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.log-item {
  display: flex;
  gap: 8px;
}
.action-row {
  display: flex;
  gap: 8px;
}
.log-item.success {
  color: var(--success-color);
}
.log-item.error {
  color: var(--error-color);
}
.time {
  color: var(--text-tertiary);
  font-size: var(--font-size-xs);
}
.msg {
  color: var(--text-secondary);
}
</style>
