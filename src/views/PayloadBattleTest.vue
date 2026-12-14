<script setup>
import {
  NButton,
  NCard,
  NEmpty,
  NInput,
  NSelect,
  NSpace,
  NTag,
} from "naive-ui";
import { computed, ref } from "vue";
import { gameTokens, useTokenStore } from "@/stores/tokenStore";
import {
  getActivePayloadClient,
  startPayloadBattleFlow,
} from "@/utils/payloadBattleRunner";

const tokenStore = useTokenStore();

const tokenId = ref(gameTokens.value[0]?.id || null);
const bfInfo = ref(null);
const logs = ref([]);
const busy = ref(false);
const activeClient = ref(null);

/** 设置阵容的请求体，默认空数组，验证通过后再补真实阵容 */
const teamJson = ref(
  JSON.stringify({ battleTeam: [], lordWeaponId: 0, petUId: "" }, null, 2),
);

const tokenOptions = computed(() =>
  gameTokens.value.map((token) => ({
    label: `${token.name || token.id}（${token.id}）`,
    value: token.id,
  })),
);

const pushLog = (level, text) => {
  logs.value.unshift({
    time: new Date().toLocaleTimeString(),
    level,
    text,
  });
  if (logs.value.length > 200) logs.value.pop();
};

/** 确保主服连接已建立 */
const ensureMain = async () => {
  if (!tokenId.value) throw new Error("请先选择账号");
  const token = gameTokens.value.find((t) => t.id === tokenId.value);
  if (!token?.token) throw new Error("该账号缺少 token");
  if (tokenStore.getWebSocketStatus(tokenId.value) !== "connected") {
    tokenStore.createWebSocketConnection(
      tokenId.value,
      token.token,
      token.wsUrl,
    );
    const start = Date.now();
    while (
      tokenStore.getWebSocketStatus(tokenId.value) !== "connected" &&
      Date.now() - start < 12000
    ) {
      await new Promise((r) => setTimeout(r, 400));
    }
    if (tokenStore.getWebSocketStatus(tokenId.value) !== "connected") {
      throw new Error("主服连接超时");
    }
  }
};

/** 只读：查询战场信息（domainName / sid / bfId / ended） */
const queryBattlefield = async () => {
  busy.value = true;
  try {
    await ensureMain();
    const resp = await tokenStore.sendMessageWithPromise(
      tokenId.value,
      "legion_getpayloadbf",
      {},
      10000,
    );
    bfInfo.value = resp;
    pushLog(
      "success",
      `战场信息：ended=${resp?.ended} bfId=${resp?.info?.bfId || "-"} sid=${
        resp?.info?.sid || "-"
      }`,
    );
    if (!resp?.info?.domainName) {
      pushLog("warning", "没有 domainName，说明战场未开放或已结束");
    }
  } catch (error) {
    pushLog("error", `查询失败：${error.message}`);
  } finally {
    busy.value = false;
  }
};

/** 进场并保持战场长连（内部完成 enterbf + ping 心跳） */
const enterBattlefield = async () => {
  busy.value = true;
  try {
    const result = await startPayloadBattleFlow(
      tokenStore,
      tokenId.value,
      pushLog,
    );
    pushLog(
      result.status === "entered" ? "success" : "warning",
      `进场结果：${result.status}${result.detail ? `｜${result.detail}` : ""}`,
    );
    activeClient.value = getActivePayloadClient();
  } catch (error) {
    pushLog("error", `进场异常：${error.message}`);
  } finally {
    busy.value = false;
  }
};

/** 设置出战阵容（payload_setbattleteam） */
const setBattleTeam = async () => {
  const client = activeClient.value || getActivePayloadClient();
  if (!client) {
    pushLog("warning", "还没进场，先点「进场并保持」");
    return;
  }
  let teamData;
  try {
    teamData = JSON.parse(teamJson.value);
  } catch {
    pushLog("error", "阵容 JSON 解析失败");
    return;
  }
  try {
    const resp = await client.setBattleTeam(teamData);
    pushLog("success", `设置阵容成功：${JSON.stringify(resp).slice(0, 200)}`);
  } catch (error) {
    pushLog("error", `设置阵容失败：${error.message}`);
  }
};

/** 断开战场连接（不影响主服与游戏） */
const closeClient = () => {
  const client = activeClient.value || getActivePayloadClient();
  if (!client) return;
  client.close();
  activeClient.value = null;
  pushLog("info", "战场连接已断开");
};

const levelColor = (level) =>
  ({ success: "success", warning: "warning", error: "error" })[level] ||
  "default";
</script>

<template>
  <div class="payload-test">
    <NCard title="蟠桃战场测试（payload_*）" size="small">
      <template #header-extra>
        <NTag size="small" type="info">协议参考 PR #440</NTag>
      </template>
      <NSpace vertical :size="12">
        <NSpace align="center">
          <NSelect
            v-model:value="tokenId"
            :options="tokenOptions"
            placeholder="选择账号"
            style="width: 260px"
          />
          <NButton :disabled="busy" @click="queryBattlefield">
            查询战场信息
          </NButton>
          <NButton type="primary" :disabled="busy" @click="enterBattlefield">
            进场并保持
          </NButton>
          <NButton :disabled="busy" @click="closeClient">断开战场</NButton>
        </NSpace>

        <div class="hint">
          流程：`legion_getpayloadbf` 拿 domainName/sid/bfId → 连战场服（sid2）→
          `payload_enterbf` 进场 → 之后所有动作都带 bfId。 战场未开放返回
          `12100036`，命令不存在返回
          `-1`——这两个码能区分"活动没开"和"发错服务器"。
        </div>

        <div>
          <div class="label">设置阵容请求体（payload_setbattleteam）</div>
          <NInput
            v-model:value="teamJson"
            type="textarea"
            :autosize="{ minRows: 4, maxRows: 10 }"
            placeholder='{"battleTeam":[],"lordWeaponId":0,"petUId":""}'
          />
          <NSpace style="margin-top: 8px">
            <NButton :disabled="busy" @click="setBattleTeam">设置阵容</NButton>
          </NSpace>
        </div>

        <div v-if="bfInfo" class="bf">
          <div class="label">战场信息（原始回执）</div>
          <pre>{{ JSON.stringify(bfInfo, null, 2).slice(0, 1200) }}</pre>
        </div>

        <div class="label">日志</div>
        <div class="logs">
          <NEmpty v-if="!logs.length" description="还没有日志，先点按钮" />
          <div v-for="(item, index) in logs" :key="index" class="row">
            <span class="time">{{ item.time }}</span>
            <NTag size="tiny" :type="levelColor(item.level)">
              {{ item.level }}
            </NTag>
            <span class="text">{{ item.text }}</span>
          </div>
        </div>
      </NSpace>
    </NCard>
  </div>
</template>

<style scoped>
.payload-test {
  padding: 12px;
}
.hint {
  font-size: 12px;
  line-height: 1.7;
  color: #888;
}
.label {
  font-size: 13px;
  font-weight: 600;
  margin: 8px 0 4px;
}
.bf pre {
  max-height: 240px;
  overflow: auto;
  background: rgb(0 0 0 / 4%);
  padding: 8px;
  border-radius: 6px;
  font-size: 12px;
}
.logs {
  max-height: 360px;
  overflow: auto;
  border: 1px solid rgb(0 0 0 / 6%);
  border-radius: 6px;
  padding: 8px;
}
.row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-size: 12px;
  line-height: 1.6;
  padding: 2px 0;
}
.time {
  color: #999;
  flex: 0 0 64px;
}
.text {
  word-break: break-all;
}
</style>
