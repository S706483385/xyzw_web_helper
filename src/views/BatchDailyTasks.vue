<template>
  <div class="batch-daily-tasks">
    <div class="main-layout">
      <!-- Left Column -->
      <div class="left-column">
        <!-- Header -->
        <div
          class="page-header"
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 12px;
          "
        >
          <div
            class="header-title-row"
            style="display: flex; align-items: center; gap: 16px"
          >
            <h2>批量日常任务</h2>
            <div
              class="header-info-bar"
              style="
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 8px 12px;
                background-color: #f8f9fa;
                border-radius: 8px;
                border: 1px solid #e9ecef;
              "
            >
              <div style="font-size: 14px; color: #495057">
                共 {{ scheduledTasks.length }} 个定时任务
              </div>
              <div
                v-if="shortestCountdownTask"
                style="font-size: 14px; font-weight: 500; color: #1677ff"
              >
                即将执行：{{ shortestCountdownTask.task.name }} ({{
                  shortestCountdownTask.countdown.formatted
                }})
              </div>
              <div v-else style="font-size: 14px; color: #6c757d">
                暂无定时任务
              </div>
              <div class="header-info-buttons" style="display: flex; gap: 8px">
                <n-button type="primary" size="small" @click="openTaskModal">
                  新增定时任务
                </n-button>
                <n-button size="small" @click="showTasksModal = true">
                  查看定时任务
                </n-button>
                <n-dropdown
                  :options="configActionOptions"
                  trigger="click"
                  @select="handleConfigAction"
                >
                  <n-button size="small">
                    <template #icon>
                      <n-icon>
                        <Settings />
                      </n-icon>
                    </template>
                    其他配置
                  </n-button>
                </n-dropdown>
                <!-- 导入用的隐藏文件选择器，由下拉里的「导入配置」触发 -->
                <input
                  ref="configFileInput"
                  type="file"
                  accept=".json"
                  style="display: none"
                  @change="onConfigFileChange"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">黑市采购清单配置</label>
                <n-button size="small" @click="openBlackMarketPurchaseModal">
                  点击配置
                </n-button>
              </div>
            </div>
          </div>
          <div
            class="header-action-bar"
            style="
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 8px 12px;
              background-color: #f8f9fa;
              border-radius: 8px;
              border: 1px solid #e9ecef;
            "
          >
            <n-button
              type="primary"
              @click="startBatch"
              :disabled="isRunning || selectedTokens.length === 0"
              size="medium"
            >
              {{ isRunning ? "执行中..." : "开始执行" }}
            </n-button>
            <n-button
              @click="stopBatch"
              :disabled="!isRunning"
              type="error"
              size="medium"
            >
              停止
            </n-button>
            <n-button
              @click="openTemplateManagerModal"
              type="info"
              size="medium"
            >
              任务模板
            </n-button>
            <n-button @click="openBatchSettings" type="default" size="medium">
              <template #icon>
                <n-icon>
                  <Settings />
                </n-icon>
              </template>
              设置
            </n-button>
          </div>
        </div>

        <!-- Token Selection -->
        <n-card title="账号列表" class="token-list-card">
          <div style="margin-bottom: 16px">
            <!-- 分组管理和选择 -->
            <n-space vertical style="width: 100%">
              <!-- 分组选择部分 -->
              <div
                v-if="tokenGroups.length > 0"
                class="group-selection-section"
              >
                <div
                  style="
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 12px;
                  "
                >
                  <label style="font-weight: 500; color: #333">分组选择</label>
                  <n-button
                    size="small"
                    type="error"
                    text
                    @click="clearAllGroupSelection"
                  >
                    一键清除所有分组选择
                  </n-button>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap">
                  <div
                    v-for="group in tokenGroups"
                    :key="group.id"
                    @click="toggleGroupSelection(group.id)"
                    :style="{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: isGroupSelected(group.id)
                        ? group.color
                        : 'transparent',
                      border: `2px solid ${group.color}`,
                      color: isGroupSelected(group.id) ? 'white' : group.color,
                      fontWeight: isGroupSelected(group.id) ? '600' : '400',
                      transition: 'all 0.3s ease',
                      userSelect: 'none',
                    }"
                  >
                    {{ group.name }} ({{
                      getValidGroupTokenIds(group.id).length
                    }})
                  </div>
                </div>
              </div>

              <!-- 分组管理按钮 -->
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <n-button
                  type="info"
                  size="small"
                  @click="showGroupManageModal = true"
                >
                  管理分组
                </n-button>
                <span
                  v-if="selectedGroups.length > 0"
                  style="font-size: 12px; color: #86909c"
                >
                  已选择 {{ selectedGroups.length }} 个分组，包含
                  {{ selectedTokens.length }} 个账号
                </span>
              </div>
            </n-space>
          </div>

          <!-- 排序按钮组 -->
          <div class="sort-buttons" style="margin-bottom: 12px">
            <n-space align="center">
              <n-button-group size="small">
                <n-button
                  @click="toggleSort('name')"
                  :type="sortConfig.field === 'name' ? 'primary' : 'default'"
                >
                  名称 {{ getSortIcon("name") }}
                </n-button>
                <n-button
                  @click="toggleSort('server')"
                  :type="sortConfig.field === 'server' ? 'primary' : 'default'"
                >
                  服务器 {{ getSortIcon("server") }}
                </n-button>
                <n-button
                  @click="toggleSort('createdAt')"
                  :type="
                    sortConfig.field === 'createdAt' ? 'primary' : 'default'
                  "
                >
                  创建时间 {{ getSortIcon("createdAt") }}
                </n-button>
                <n-button
                  @click="toggleSort('lastUsed')"
                  :type="
                    sortConfig.field === 'lastUsed' ? 'primary' : 'default'
                  "
                >
                  最后使用 {{ getSortIcon("lastUsed") }}
                </n-button>
              </n-button-group>
            </n-space>
          </div>

          <n-space vertical>
            <n-checkbox
              :checked="isAllSelected"
              :indeterminate="isIndeterminate"
              @update:checked="handleSelectAll"
            >
              全选
            </n-checkbox>
            <n-checkbox-group v-model:value="selectedTokens">
              <n-grid
                :x-gap="12"
                :y-gap="8"
                :cols="batchSettings.tokenListColumns"
              >
                <n-grid-item
                  v-for="gameToken in sortedTokens"
                  :key="gameToken.id"
                >
                  <div class="token-row">
                    <n-checkbox
                      :value="gameToken.id"
                      :label="gameToken.name"
                      style="flex: 1"
                    >
                      <div class="token-item">
                        <span>{{ gameToken.name }}</span>
                        <n-tag
                          size="small"
                          :type="getStatusType(gameToken.id)"
                          style="margin-left: 8px"
                        >
                          {{ getStatusText(gameToken.id) }}
                        </n-tag>
                        <!-- 显示token所属的分组 -->
                        <div
                          v-if="
                            tokenStore.getTokenGroups(gameToken.id).length > 0
                          "
                          style="
                            margin-left: 8px;
                            display: inline-flex;
                            gap: 4px;
                            flex-wrap: wrap;
                          "
                        >
                          <n-tag
                            v-for="group in tokenStore.getTokenGroups(
                              gameToken.id,
                            )"
                            :key="group.id"
                            size="small"
                            :color="{ color: group.color, textColor: 'white' }"
                            style="font-size: 11px"
                          >
                            {{ group.name }}
                          </n-tag>
                        </div>
                      </div>
                    </n-checkbox>
                    <n-button
                      size="tiny"
                      circle
                      @click.stop="openSettings(gameToken)"
                    >
                      <template #icon>
                        <n-icon>
                          <Settings />
                        </n-icon>
                      </template>
                    </n-button>
                  </div>
                </n-grid-item>
              </n-grid>
            </n-checkbox-group>
          </n-space>
        </n-card>

        <!-- Batch Functions -->
        <n-card title="批量功能列表" style="margin-top: 16px">
          <n-tabs type="line" animated>
            <n-tab-pane name="daily" tab="日常">
              <n-space>
                <n-button
                  size="small"
                  type="primary"
                  ghost
                  @click="startBatch"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  日常任务（服务器每日）
                </n-button>
                <n-button
                  size="small"
                  @click="claimHangUpRewards"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  领取挂机
                </n-button>
                <n-button
                  size="small"
                  @click="batchAddHangUpTime"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键加钟
                </n-button>
                <n-button
                  size="small"
                  @click="resetBottles"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  重置罐子
                </n-button>
                <n-button
                  size="small"
                  @click="batchlingguanzi"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取罐子
                </n-button>
                <n-button
                  size="small"
                  @click="batchclubsign"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键俱乐部签到
                </n-button>
                <n-button
                  size="small"
                  @click="openApplyLegionModal"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量申请俱乐部
                </n-button>
                <n-button
                  size="small"
                  @click="batchStudy"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键答题
                </n-button>
                <n-button
                  size="small"
                  @click="batcharenafight"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isarenaActivityOpen
                  "
                >
                  一键竞技场战斗3次
                </n-button>
                <n-button
                  size="small"
                  @click="store_syncpurchaseconfig"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键配置黑市清单
                </n-button>
                <n-button
                  size="small"
                  @click="store_purchase"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键黑市采购
                </n-button>
                <n-button
                  size="small"
                  type="primary"
                  ghost
                  @click="store_purchaseByPlan"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  按计划采购
                </n-button>
                <n-button
                  size="small"
                  @click="collection_claimfreereward"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取珍宝阁
                </n-button>
                <n-button
                  size="small"
                  @click="batchGenieSweep"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键灯神扫荡（只用免费次数）
                </n-button>
                <n-popselect
                  :value="campChallengeMode"
                  :options="campChallengeModeOptions"
                  trigger="click"
                  @update:value="onCampChallengeModeChange"
                >
                  <n-button
                    size="small"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    营地挑战({{ campChallengeModeLabel }})
                  </n-button>
                </n-popselect>
                <n-button
                  size="small"
                  @click="batchXuanwuBlessing"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键玄武赐福
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="weekly" tab="周活动">
              <n-space vertical>
                <n-space align="center">
                  <n-tag size="small" type="info">
                    当前周期：{{ getCurrentActivityWeek || "未开始" }}
                  </n-tag>
                  <span class="pkroom-hint" v-if="currentWeeklyActivity">
                    本周执行：{{ currentWeeklyActivity.label }}（{{
                      currentWeeklyActivity.hint
                    }}）
                  </span>
                </n-space>
                <n-space>
                  <n-button
                    size="small"
                    type="primary"
                    ghost
                    @click="batchWeeklyAll()"
                    :disabled="
                      isRunning ||
                      selectedTokens.length === 0 ||
                      !currentWeeklyActivity
                    "
                  >
                    一键执行本周周活动
                  </n-button>
                  <n-button
                    size="small"
                    @click="openHelperModal('recruit')"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    批量招募
                  </n-button>
                  <n-button
                    size="small"
                    @click="openHelperModal('pointsBox')"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    按积分开箱
                  </n-button>
                  <n-button
                    size="small"
                    @click="batchWeeklyFreeShop()"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    领取限时商店免费资源
                  </n-button>
                  <n-button
                    size="small"
                    :loading="weeklyProgressLoading"
                    @click="refreshWeeklyProgress()"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    读取周活动进度
                  </n-button>
                  <n-button
                    size="small"
                    @click="refreshJianghuShop()"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    读取江湖黑市清单
                  </n-button>
                  <n-button
                    size="small"
                    type="primary"
                    ghost
                    @click="batchJianghuShop()"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    一键江湖黑市采购
                  </n-button>
                </n-space>
                <div class="weekly-progress-panel" v-if="weeklyProgressRows.length">
                  <div class="weekly-progress-title">本周活动进度</div>
                  <div
                    class="weekly-progress-item"
                    v-for="row in weeklyProgressRows"
                    :key="row.id"
                  >
                    <div class="weekly-progress-row">
                      <span class="weekly-progress-name">{{ row.name }}</span>
                      <span class="weekly-progress-value">
                        {{ weeklyProgressText(row) }}
                      </span>
                    </div>
                    <div class="weekly-tier-list" v-if="row.tiers && row.tiers.length">
                      <span
                        class="weekly-tier"
                        v-for="tier in row.tiers"
                        :key="tier.num"
                        :class="{
                          'weekly-tier-claimed': tier.claimed,
                          'weekly-tier-reached': !tier.claimed && tier.reached,
                        }"
                      >
                        {{ tier.num }}{{ tier.claimed ? " ✓" : "" }}
                      </span>
                    </div>
                  </div>
                </div>
                <div class="jianghu-shop-panel" v-if="jianghuGoods.length">
                  <div class="jianghu-shop-head">
                    <span>
                      江湖黑市 · 当前金砖
                      {{ jianghuDiamond >= 0 ? jianghuDiamond : "未知" }}
                      <n-tag v-if="!jianghuOpen" size="small" type="warning">
                        不在开卖时间
                      </n-tag>
                    </span>
                    <span class="jianghu-shop-budget">
                      本次预算
                      <n-input-number
                        v-model:value="jianghuBudget"
                        size="small"
                        :min="0"
                        :step="1000"
                        style="width: 120px"
                      />
                      金砖（0 = 只买免费项）
                      <n-button size="tiny" @click="saveJianghuPlan()">
                        保存清单
                      </n-button>
                    </span>
                  </div>
                  <div
                    class="jianghu-shop-row"
                    v-for="(goods, index) in jianghuGoods"
                    :key="index"
                  >
                    <n-checkbox v-model:checked="jianghuChecks[index]">
                      {{ goods.title || `商品${index}` }}
                    </n-checkbox>
                    <span class="jianghu-price">
                      {{
                        Number(goods.price) === 0
                          ? "免费"
                          : `${goods.price} 金砖`
                      }}
                    </span>
                    <span class="jianghu-limit">限购 {{ goods.limit }}</span>
                    <span class="jianghu-bought">
                      已购 {{ jianghuBought[String(index)] || 0 }}
                    </span>
                  </div>
                </div>
                <div class="pkroom-hint">
                  周活动是「限时活动」里三周一轮换的周期玩法：黑市周 → 招募周 →
                  宝箱周（周期起点 2025-12-12 12:00，按本机时间推算）。一键执行会按当前周期自动挑对应动作：黑市周先领金砖商店的免费金砖、再按清单买江湖黑市（都是限时活动里的独立商店，跟日常黑市、黑市采购清单不是一回事），招募周走批量招募，宝箱周走按积分开箱。
                  黑市周要额外设的就是下面这份江湖黑市清单：勾选要买的商品、填好预算后保存，一键执行和定时任务都会照这份清单买；金砖商店只领 0 金砖的免费回馈，付费礼包一律不碰。
                </div>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="dungeon" tab="副本">
              <n-space>
                <n-button
                  size="small"
                  @click="climbTower"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键爬塔
                </n-button>
                <n-button
                  size="small"
                  @click="batchmengjing"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !ismengjingActivityOpen
                  "
                >
                  一键梦境
                </n-button>
                <n-button
                  size="small"
                  @click="batchDreamPush"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !ismengjingActivityOpen
                  "
                >
                  一键梦境自动推关
                </n-button>
                <n-button
                  size="small"
                  @click="skinChallenge"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键换皮闯关
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimPeachTasks"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取蟠桃园任务
                </n-button>
                <n-button
                  size="small"
                  @click="batchBuyDreamItems"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !ismengjingActivityOpen
                  "
                >
                  一键购买梦境商品
                </n-button>
                <n-popselect
                  :value="footballPick"
                  :options="footballPickOptions"
                  trigger="click"
                  @update:value="onFootballPickChange"
                >
                  <n-button
                    size="small"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    一键竞猜({{ footballPickLabel }})
                  </n-button>
                </n-popselect>
                <n-button
                  size="small"
                  :disabled="isRunning || selectedTokens.length === 0"
                  @click="batchApexGuess()"
                >
                  逐鹿盐山竞猜
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="weirdTower" tab="怪异塔">
              <n-space>
                <n-input-number
                  v-model:value="weirdTowerMaxClimb"
                  class="weird-tower-count-input"
                  size="small"
                  :min="1"
                  :precision="0"
                  :show-button="false"
                  placeholder="次数"
                  :disabled="isRunning"
                />
                <span class="weird-tower-count-unit">次</span>
                <n-button
                  size="small"
                  @click="climbWeirdTower"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWeirdTowerActivityOpen
                  "
                >
                  一键爬怪异塔
                </n-button>
                <n-button
                  size="small"
                  @click="batchUseAndMergeItems"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWeirdTowerActivityOpen
                  "
                >
                  一键怪异塔领取+使用+合成
                </n-button>
                <n-button
                  size="small"
                  @click="batchUseItems"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWeirdTowerActivityOpen
                  "
                >
                  一键使用怪异塔道具
                </n-button>
                <n-button
                  size="small"
                  @click="batchMergeItems"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWeirdTowerActivityOpen
                  "
                >
                  一键怪异塔合成
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimFreeEnergy"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWeirdTowerActivityOpen
                  "
                >
                  一键领取怪异塔免费道具
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="resource" tab="资源">
              <n-space>
                <n-button
                  size="small"
                  @click="openHelperModal('box')"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量开箱
                </n-button>
                <n-button
                  size="small"
                  @click="openHelperModal('pointsBox')"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  按积分开箱
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimBoxPointReward"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  领取宝箱积分
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimAchievement"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取成就
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimMail"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  领取邮件
                </n-button>
                <n-button
                  size="small"
                  @click="batchOpenPurpleShards"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  开随机紫将碎片
                </n-button>
                <n-button
                  size="small"
                  @click="batchOpenOrangeShards"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  开随机橙将碎片
                </n-button>
                <n-button
                  size="small"
                  @click="batchOpenRedShards"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  开随机红将碎片
                </n-button>
                <n-button
                  size="small"
                  @click="openHelperModal('fish')"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量钓鱼
                </n-button>
                <n-button
                  size="small"
                  @click="openHelperModal('recruit')"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量招募
                </n-button>
                <n-button
                  size="small"
                  @click="openRedeemCodeModal"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键使用兑换码
                </n-button>
                <n-button
                  size="small"
                  @click="batchHeroUpgrade"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键英雄升星
                </n-button>
                <n-button
                  size="small"
                  @click="batchBookUpgrade"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键图鉴升星
                </n-button>
                <n-button
                  size="small"
                  @click="batchClaimStarRewards"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取图鉴奖励
                </n-button>
                <n-button
                  size="small"
                  @click="legion_storebuygoods"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键购买四圣碎片
                </n-button>
                <n-button
                  size="small"
                  @click="legionStoreBuySkinCoins"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键购买俱乐部5皮肤币
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="legacy" tab="功法">
              <n-space>
                <n-button
                  size="small"
                  @click="batchLegacyClaim"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量功法残卷领取
                </n-button>
                <n-button
                  size="small"
                  @click="showLegacyGiftModal = true"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  批量功法残卷赠送
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="monthly" tab="月度">
              <n-space>
                <n-button
                  size="small"
                  @click="batchTopUpFish"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键钓鱼补齐
                </n-button>
                <n-button
                  size="small"
                  @click="batchTopUpArena"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isarenaActivityOpen
                  "
                >
                  一键竞技场补齐
                </n-button>
                <n-button
                  size="small"
                  @click="openWarGuessModal"
                  :disabled="
                    isRunning ||
                    selectedTokens.length === 0 ||
                    !isWarGuessActivityOpen
                  "
                  :title="isWarGuessActivityOpen ? '' : warGuessActivityTip"
                >
                  月赛助威
                </n-button>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="pkroom" tab="赛事">
              <n-space>
                <n-button
                  size="small"
                  @click="batchAppointPkRoom"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键预约赛事活动
                </n-button>
                <n-button
                  size="small"
                  @click="batchApexClaimTasks"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取赛事每日奖励
                </n-button>
                <n-select
                  v-model:value="voteRank"
                  size="small"
                  style="width: 96px"
                  :options="voteRankOptions"
                  :disabled="isRunning || selectedTokens.length === 0"
                />
                <n-button
                  size="small"
                  @click="batchApexVote(voteRank)"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键助威（第{{ voteRank }}名）
                </n-button>
              </n-space>
              <div class="pkroom-hint">
                预约服务端当前推送的赛事（`pkroom_appoint`，请求体为空）。成功后开赛
                可领奖励；已预约的账号会显示"已预约"并跳过，日志里会带上房间名与开赛时间。
                <br />
                每日奖励走 `apex_taskclaim { confId }`：先读
                `apex_getroleinfo`， 已领取的（taskClaimedMap）和进度为 0
                的（taskProgress）直接跳过，只领真正可领的任务。
              </div>
            </n-tab-pane>
            <n-tab-pane name="nightmare" tab="十殿">
              <n-space>
                <n-button
                  size="small"
                  @click="batchNightmareReward"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领取十殿奖励
                </n-button>
              </n-space>
              <div class="pkroom-hint">
                流程：领铃铛（`nightmare_claimweekreward`）→ 把剩余次数全部
                roll（`nightmare_clickturntable`，每次间隔 1 秒）→
                尝试领取额外次数（`nightmare_claimturnrewardtimes`）→ 领到就继续
                roll，领不到就结束。周上限 8 次，每通一关多 1 次。
              </div>
            </n-tab-pane>
            <n-tab-pane name="star" tab="星级">
              <n-space>
                <n-button
                  size="small"
                  @click="batchStarChallengeReward"
                  :disabled="isRunning || selectedTokens.length === 0"
                >
                  一键领奖并转盘
                </n-button>
              </n-space>
              <div class="pkroom-hint">
                流程：`nmext_getinfo` 读三色寻宝次数 → `nmext_claimstarreward`
                领星级进度奖励（本周已领则跳过）→ 按
                铜(36997)/银(36998)/金(36999) 顺序用 `nmext_drawturntable`
                把次数全部转掉，每次间隔 1 秒。
                金盘没次数时提示「挑战阎罗获得寻宝次数」，不发请求。
              </div>
            </n-tab-pane>

            <n-tab-pane name="activity" tab="活动">
              <n-space vertical :size="10">
                <n-space>
                  <n-checkbox v-model:checked="activityOptions.sign">
                    活动签到
                  </n-checkbox>
                  <n-checkbox v-model:checked="activityOptions.warOrder">
                    通行证（任务+奖励）
                  </n-checkbox>
                  <n-checkbox v-model:checked="activityOptions.draw">
                    抽奖（机枢珠）
                  </n-checkbox>
                  <n-checkbox v-model:checked="activityOptions.cumulative">
                    累抽奖励
                  </n-checkbox>
                </n-space>
                <n-space>
                  <n-button
                    size="small"
                    type="primary"
                    @click="batchActivityAll(activityOptions)"
                    :disabled="isRunning || selectedTokens.length === 0"
                  >
                    一键当前活动
                  </n-button>
                  <span class="pkroom-hint">
                    活动 id 按当天日期推导（261211 = 26/12/11），签到 id =
                    日期+5
                  </span>
                </n-space>
                <n-space>
                  <n-popconfirm
                    positive-text="全部抽完"
                    negative-text="取消"
                    @positive-click="batchActivityDrawAll()"
                  >
                    <template #trigger>
                      <n-button
                        size="small"
                        type="warning"
                        :disabled="isRunning || selectedTokens.length === 0"
                      >
                        全部抽完（最后一天用）
                      </n-button>
                    </template>
                    确认把所有机枢珠抽完？只建议在活动最后一天使用。
                  </n-popconfirm>
                </n-space>
                <div class="pkroom-hint">
                  流程：activity_claimsignreward 签到 → activity_get 取 warOrder
                  actId → warOrder 任务逐个 warordertaskclaim + 通行证奖励 →
                  activity_getlotteryinfo 读机枢珠/累抽次数 → 十连优先 →
                  按档位领 activity_claimlotterycumulative（135 起逐档 +1）
                </div>
              </n-space>
            </n-tab-pane>
            <n-tab-pane name="detect" tab="检测">
              <n-space vertical>
                <n-space>
                  <n-button
                    size="small"
                    @click="runHallVassalCheck"
                    :disabled="isRunning || selectedTokens.length === 0"
                    :loading="hallVassalChecking"
                  >
                    检测客厅咸臣
                  </n-button>
                  <n-button
                    size="small"
                    secondary
                    @click="copyHallVassalResult"
                    :disabled="hallVassalRows.length === 0"
                  >
                    复制结果
                  </n-button>
                  <n-tag
                    v-if="hallVassalRows.length"
                    size="small"
                    :type="hallVassalCaptured.length ? 'warning' : 'success'"
                  >
                    共 {{ hallVassalRows.length }} 个账号 · 被抓
                    {{ hallVassalCaptured.length }} 个
                  </n-tag>
                </n-space>
                <div class="hall-vassal-table" v-if="hallVassalRows.length">
                  <div class="hall-vassal-head">
                    <span style="flex: 1.2">账号</span>
                    <span style="flex: 1.6">状态</span>
                    <span style="flex: 1.3">咸主</span>
                    <span style="flex: 0.7">咸臣</span>
                    <span style="flex: 0.9">咸主贡献</span>
                  </div>
                  <div
                    v-for="row in hallVassalRows"
                    :key="row.tokenId"
                    class="hall-vassal-row"
                    :class="{ 'hall-vassal-captured': row.status === 'captured' }"
                  >
                    <span style="flex: 1.2">{{ row.name }}</span>
                    <span style="flex: 1.6">{{ row.statusText }}</span>
                    <span style="flex: 1.3">
                      {{
                        row.bossId > 0
                          ? row.bossName
                            ? `${row.bossName}(${row.bossId})`
                            : row.bossId
                          : "咸主（未被抓）"
                      }}
                    </span>
                    <span style="flex: 0.7">{{ row.servantCount }}</span>
                    <span style="flex: 0.9">{{ row.bossGold || "-" }}</span>
                  </div>
                </div>
                <div class="pkroom-hint">
                  客厅右侧「咸主」位 = 角色字段 <b>bossId</b>：
                  <b>bossId = 0</b> 时只显示「咸主」占位文字（未被抓）；
                  <b>bossId &gt; 0</b> 时显示咸主头像（= 已被抓成咸臣）。
                  「咸臣」列是角色 <b>feudatory</b> 的条数（自己抓到的咸臣）。
                </div>

                <n-divider style="margin: 4px 0" />

                <n-space>
                  <n-button
                    size="small"
                    @click="runBriefReport"
                    :disabled="isRunning || selectedTokens.length === 0"
                    :loading="briefChecking"
                  >
                    查看咸鱼简报
                  </n-button>
                  <n-button
                    size="small"
                    secondary
                    @click="copyBriefReport"
                    :disabled="briefRows.length === 0"
                  >
                    复制简报
                  </n-button>
                  <n-tag v-if="briefRows.length" size="small" type="info">
                    {{ briefRows.length }} 个账号
                  </n-tag>
                </n-space>
                <div class="hall-vassal-table" v-if="briefRows.length">
                  <div class="hall-vassal-head">
                    <span style="flex: 1.1">账号</span>
                    <span style="flex: 0.55">VIP</span>
                    <span style="flex: 0.9">金砖</span>
                    <span style="flex: 0.9">招募令</span>
                    <span style="flex: 0.9">黄金鱼竿</span>
                    <span style="flex: 1">宝箱总积分</span>
                    <span style="flex: 0.85">图鉴积分</span>
                    <span style="flex: 0.9">战力</span>
                    <span style="flex: 0.65">明细</span>
                  </div>
                  <template v-for="row in briefRows" :key="row.tokenId">
                    <div class="hall-vassal-row">
                      <span style="flex: 1.1">{{ row.name }}</span>
                      <span style="flex: 0.55">{{ row.error ? "-" : `V${row.vip}` }}</span>
                      <span style="flex: 0.9">{{ row.error ? "-" : fmtBrief(row.diamond) }}</span>
                      <span style="flex: 0.9">{{ row.error ? row.error : row.recruit }}</span>
                      <span style="flex: 0.9">{{ row.error ? "-" : row.goldRod }}</span>
                      <span style="flex: 1">{{ row.error ? "-" : row.boxPointsTotal }}</span>
                      <span style="flex: 0.85">{{ row.error ? "-" : fmtBrief(row.bookPoint) }}</span>
                      <span style="flex: 0.9">{{ row.error ? "-" : fmtBrief(row.power) }}</span>
                      <span style="flex: 0.65">
                        <n-button
                          v-if="!row.error"
                          text
                          size="tiny"
                          type="primary"
                          @click="toggleBriefDetail(row.tokenId)"
                        >
                          {{ expandedBriefId === row.tokenId ? "收起" : "展开" }}
                        </n-button>
                        <span v-else>-</span>
                      </span>
                    </div>
                    <div
                      v-if="!row.error && expandedBriefId === row.tokenId"
                      class="brief-detail"
                    >
                      <div
                        v-for="it in row.items"
                        :key="it.key"
                        class="brief-detail-item"
                        :class="{ unknown: !it.known }"
                      >
                        <span class="brief-detail-label">{{ it.label }}</span>
                        <span class="brief-detail-value">
                          {{ it.known ? `x${fmtBrief(it.value)}` : "待确认" }}
                        </span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">宝箱总积分</span>
                        <span class="brief-detail-value">{{ row.boxPointsTotal }}</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">箱库存</span>
                        <span class="brief-detail-value">
                          木{{ row.boxCounts?.[2001] || 0 }} 青{{ row.boxCounts?.[2002] || 0 }}
                          金{{ row.boxCounts?.[2003] || 0 }} 铂{{ row.boxCounts?.[2004] || 0 }}
                        </span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">宝箱积分（服务端）</span>
                        <span class="brief-detail-value">x{{ fmtBrief(row.boxPoint) }}</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">主线关卡</span>
                        <span class="brief-detail-value">第{{ row.level }}关</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">咸将塔</span>
                        <span class="brief-detail-value">ID {{ row.tower }}</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">十殿阎罗</span>
                        <span class="brief-detail-value">第{{ row.nightmareLevel }}关</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">图鉴积分</span>
                        <span class="brief-detail-value">x{{ fmtBrief(row.bookPoint) }}</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">普通卡</span>
                        <span class="brief-detail-value">x{{ row.cardNormal }}</span>
                      </div>
                      <div class="brief-detail-item">
                        <span class="brief-detail-label">彩卡</span>
                        <span class="brief-detail-value">x{{ row.cardColor }}</span>
                      </div>
                    </div>
                  </template>
                </div>
                <div class="pkroom-hint">
                  <b>宝箱总积分</b> 与「批量日常 → 按积分开箱」同一套算法：
                  木质宝箱 ×1 + 青铜宝箱 ×10 + 黄金宝箱 ×20 + 铂金宝箱 ×50（不含钻石宝箱）。
                  其余主列：金砖 = <b>role.diamond</b>、招募令 = 道具 1001、
                  黄金鱼竿 = 道具 1012、图鉴积分 = <b>book.bookPoint</b>、VIP = <b>role.vip</b>。
                  点「展开」能看到该账号全部道具的明细，日志里还有一行完整的 id:数量 清单。
                </div>

                <n-divider style="margin: 4px 0" />

                <n-space>
                  <n-button
                    size="small"
                    type="primary"
                    @click="runFishReadiness"
                    :disabled="isRunning || selectedTokens.length === 0"
                    :loading="fishChecking"
                  >
                    能否拿鱼（消耗活动）
                  </n-button>
                  <n-button
                    size="small"
                    secondary
                    @click="copyFishResult"
                    :disabled="fishRows.length === 0"
                  >
                    复制评估
                  </n-button>
                  <n-tag v-if="fishRows.length" size="small" type="info">
                    {{ fishRows.length }} 个账号
                  </n-tag>
                  <span class="fish-sub" style="display: inline-flex; align-items: center; gap: 6px">
                    图鉴按面板对照表自动推算，额外追加
                    <n-input-number
                      v-model:value="atlasSteps"
                      size="tiny"
                      :min="0"
                      :max="30"
                      :step="1"
                      style="width: 80px"
                    />
                    档（1 档 = 50 积分，默认 0）
                  </span>
                </n-space>
                <div class="hall-vassal-table" v-if="fishRows.length">
                  <div class="hall-vassal-head">
                    <span style="flex: 1">账号</span>
                    <span style="flex: 0.5">VIP</span>
                    <span style="flex: 0.85">图鉴积分</span>
                    <span style="flex: 0.95">招募令</span>
                    <span style="flex: 1">宝箱积分</span>
                    <span style="flex: 1.1">金鱼竿(含补)</span>
                    <span style="flex: 0.9">金砖</span>
                    <span style="flex: 2">结论</span>
                  </div>
                  <div
                    v-for="row in fishRows"
                    :key="row.tokenId"
                    class="hall-vassal-row"
                    :class="{
                      'hall-vassal-captured': row.verdict === 'short',
                    }"
                  >
                    <span style="flex: 1">{{ row.name }}</span>
                    <span v-if="row.error" style="flex: 8.3">{{ row.error }}</span>
                    <template v-else>
                      <span style="flex: 0.5">
                        V{{ row.vip }}
                        <span class="fish-sub">黑市{{ row.rounds }}轮</span>
                      </span>
                      <span style="flex: 0.85">
                        {{ row.bookPoint }}
                        <span class="fish-sub"
                          >→{{ row.atlasTarget }}（+{{ row.atlasSteps }}档）</span
                        >
                        <span class="fish-sub"
                          >+{{ fmtBrief(row.atlasIncomeDiamond) }}砖/+{{ row.atlasIncomeRecruit }}招</span
                        >
                      </span>
                      <span style="flex: 0.95">
                        {{ row.recruit }}
                        <span class="fish-sub">+{{ row.recruitTotal - row.recruit }}/需4000</span>
                        <n-tag
                          size="tiny"
                          :type="fishTagType(row.detail, 'recruit')"
                          >{{ fishTagText(row.detail, "recruit") }}</n-tag
                        >
                      </span>
                      <span style="flex: 1">
                        {{ row.boxPoints }}
                        <span class="fish-sub">+{{ row.boxIncome }}/需4.3万</span>
                        <n-tag
                          size="tiny"
                          :type="fishTagType(row.detail, 'boxPoints')"
                          >{{ fishTagText(row.detail, "boxPoints") }}</n-tag
                        >
                      </span>
                      <span style="flex: 1.1">
                        {{ row.goldRod }}
                        <span class="fish-sub"
                          >+黑市{{ row.topUpRodMax }}+限内直购{{ row.directRodsUnderCap
                          }}={{ row.rodUnderCap }}</span
                        >
                        <span class="fish-sub">需备{{ row.rodNeedSafe }}（1750钓鱼）</span>
                        <n-tag
                          size="tiny"
                          :type="fishTagType(row.detail, 'goldRod')"
                          >{{ fishTagText(row.detail, "goldRod") }}</n-tag
                        >
                        <n-tag v-if="row.overspendDiamond > 0" size="tiny" type="warning">
                          超支{{ fmtBrief(row.overspendDiamond) }}
                        </n-tag>
                      </span>
                      <span style="flex: 0.9">
                        {{ fmtBrief(row.diamond) }}
                        <span class="fish-sub">池{{ fmtBrief(row.diamondPool) }}</span>
                        <span v-if="row.overspendDiamond > 0" class="fish-sub">
                          需花{{ fmtBrief(row.overDiamond) }}
                        </span>
                        <n-tag
                          size="tiny"
                          :type="fishTagType(row.detail, 'diamond')"
                          >{{ fishTagText(row.detail, "diamond") }}</n-tag
                        >
                      </span>
                      <span style="flex: 2">
                        <n-tag
                          v-if="row.verdict === 'safe-over'"
                          size="tiny"
                          type="warning"
                          style="margin-right: 4px"
                          >资源够·超50万上限</n-tag
                        >
                        <n-tag
                          v-else-if="row.verdict === 'safe'"
                          size="tiny"
                          type="success"
                          style="margin-right: 4px"
                          >50万内稳拿</n-tag
                        >
                        {{ row.verdictText }}
                      </span>
                    </template>
                  </div>
                </div>
                <div class="pkroom-hint">
                  「拿鱼」= 元旦 / 端午 / 中秋 的消耗活动（一年三次），本质是四项消耗任务：
                  <b>招募令 · 宝箱积分 · 金鱼竿 · 金砖</b>。两条线：
                  <b>100% 线 = 1050 档任务目标</b>（招募 4000 / 宝箱积分 10 万 / 钓鱼 1750 次 / 金砖消耗 50 万），
                  <b>入场线 = 99 档赌鱼</b>（招募 3330 / 宝箱本金 2 万 / 鱼竿 550 / 金砖 19 万）。
                  注意：<b>1450 / 1750 是「钓鱼次数」，不是入场竿数</b>。钓鱼本身 11.11% 概率返金鱼竿，
                  所以做 1750 次任务实际只需备 <b>1558 根</b>（1600 次只需 1424 根），
                  入场竿 = 需备竿 − 7 天黑市能买的 − 用金砖直购的（原价 600 金砖/根）。<br />
                  活动 7 天自身会产出资源，已计入「+可产出」列：
                  招募 +670（道具 500 + 钓鱼 170）、宝箱积分 +2.1 万（宝箱周再 +2000）、
                  金砖 +23 万（道具 11 万 + 罐子 1.4 万 + 宝箱任务 7 万 + 月任务 0.6 万 + 宝箱周 3 万）。
                  所以金砖只看「池子」是否够 50 万，入场只要 27 万左右；宝箱 10 万积分实际只需 4.3 万本金。<br />
                  · <b>VIP</b> → 日常黑市每日刷新次数（游戏面板等级表）：
                  V0 = 2 次，V1-2 = 3，V3-4 = 4，V5-6 = 5，V7-8 = 6，V9-10 = 7，
                  V11-12 = 8，V13-14 = 9，V15-16 = 10，V17 = 11，V18 = 12（超过 V18 按 12 保守算）。
                  每轮固定 <b>5 根黄金鱼竿 = 2000 金砖</b>；每天前 <b>2 次刷新免费</b>，
                  超出的刷新每次再花 <b>100 金砖</b>（活动 7 天共 14 轮免费刷新额度，按整轮买）。
                  表里「金鱼竿(含补)」= 现有竿 + 黑市可补竿 + <b>50 万消耗上限内</b>能直购的竿，
                  三项加起来不够需备竿时会打「超支」标签，明确标出<b>多买几根原价竿、要多掏多少金砖</b>
                  （金砖池够就没问题，只是会越过 50 万消耗上限）。<br />
                  · <b>图鉴积分</b>（book.bookPoint）：每 50 分一档，过档奖励
                  <b>金砖 = 3600 + 200×档数</b>（2600 分起封顶 1 万）、
                  <b>招募 = 100 + 20×⌊档数/3⌋</b>（3250 分起封顶 400），
                  全部档位只到 4000 分。推进档数按<b>面板对照表</b>自动推算
                  （1400→2000、1600→2200、1800→2300、2000→2400、2200→2500、2300→2650、
                  2500→2800、2600→2900、2800→3050、3000→3200、3200→3350、3400→3500，
                  表外低于 1400 按 +600 保守估，超过 3400 按 3500 算），
                  需要更乐观再手填「额外追加档数」。图鉴已 ≥4000 分时收益为 0，只能靠自己备。
                </div>
              </n-space>
            </n-tab-pane>
          </n-tabs>
        </n-card>
      </div>

      <!-- Right Column - Execution Log -->
      <div class="right-column">
        <n-card class="log-card">
          <template #header>
            <div class="custom-card-header">
              <div class="card-title">
                {{
                  currentRunningTokenName
                    ? `正在执行: ${currentRunningTokenName}`
                    : "执行日志"
                }}
                <span
                  style="margin-left: 12px; font-size: 12px; color: #86909c"
                >
                  {{ logs.length }}/{{ batchSettings.maxLogEntries || 1000 }}
                </span>
              </div>
              <div class="log-header-controls">
                <n-checkbox v-model:checked="autoScrollLog" size="small">
                  自动滚动
                </n-checkbox>
                <n-checkbox v-model:checked="filterErrorsOnly" size="small">
                  只看错误
                </n-checkbox>
                <n-tag v-if="errorCount > 0" type="error" size="small">
                  {{ errorCount }} 个错误
                </n-tag>
                <n-button size="small" @click="clearLogs"> 清空日志 </n-button>
                <n-button size="small" @click="copyLogs"> 复制日志 </n-button>
              </div>
            </div>
          </template>
          <n-progress
            type="line"
            :percentage="currentProgress"
            indicator-placement="inside"
            processing
          />
          <div class="log-container" ref="logContainer">
            <div
              v-for="(log, logIndex) in filteredLogs"
              :key="logIndex"
              class="log-item"
              :class="log.type"
            >
              <span class="time">{{ log.time }}</span>
              <span class="message">{{ log.message }}</span>
            </div>
          </div>
        </n-card>
      </div>
    </div>

    <!-- Settings Modal -->
    <n-modal
      v-model:show="showSettingsModal"
      preset="card"
      :title="`任务设置 - ${currentSettingsTokenName}`"
      style="width: 90%; max-width: 400px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <div class="setting-item">
            <label class="setting-label">竞技场阵容</label>
            <n-select
              v-model:value="currentSettings.arenaFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">爬塔阵容</label>
            <n-select
              v-model:value="currentSettings.towerFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">BOSS阵容</label>
            <n-select
              v-model:value="currentSettings.bossFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">BOSS次数</label>
            <n-select
              v-model:value="currentSettings.bossTimes"
              :options="bossTimesOptions"
              size="small"
            />
          </div>
          <div class="setting-switches">
            <div class="switch-row">
              <span class="switch-label">领罐子</span
              ><n-switch v-model:value="currentSettings.claimBottle" />
            </div>
            <div class="switch-row">
              <span class="switch-label">领挂机</span
              ><n-switch v-model:value="currentSettings.claimHangUp" />
            </div>
            <div class="switch-row">
              <span class="switch-label">竞技场</span
              ><n-switch v-model:value="currentSettings.arenaEnable" />
            </div>
            <div class="switch-row">
              <span class="switch-label">开宝箱</span
              ><n-switch v-model:value="currentSettings.openBox" />
            </div>
            <div class="switch-row">
              <span class="switch-label">领取邮件奖励</span
              ><n-switch v-model:value="currentSettings.claimEmail" />
            </div>
            <div class="switch-row">
              <span class="switch-label">黑市购买物品</span
              ><n-switch v-model:value="currentSettings.blackMarketPurchase" />
            </div>
            <div class="switch-row">
              <span class="switch-label">付费招募</span
              ><n-switch v-model:value="currentSettings.payRecruit" />
            </div>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button type="primary" @click="saveSettings">保存设置</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Task Template Modal -->
    <n-modal
      v-model:show="showTaskTemplateModal"
      preset="card"
      :title="currentTemplateId ? '编辑任务模板' : '任务模板设置'"
      style="width: 90%; max-width: 400px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <div class="setting-item">
            <label class="setting-label">模板名称</label>
            <n-input
              v-model:value="currentTemplateName"
              placeholder="请输入模板名称"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">竞技场阵容</label>
            <n-select
              v-model:value="currentTemplate.arenaFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">爬塔阵容</label>
            <n-select
              v-model:value="currentTemplate.towerFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">BOSS阵容</label>
            <n-select
              v-model:value="currentTemplate.bossFormation"
              :options="formationOptions"
              size="small"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">BOSS次数</label>
            <n-select
              v-model:value="currentTemplate.bossTimes"
              :options="bossTimesOptions"
              size="small"
            />
          </div>
          <div class="setting-switches">
            <div class="switch-row">
              <span class="switch-label">领罐子</span
              ><n-switch v-model:value="currentTemplate.claimBottle" />
            </div>
            <div class="switch-row">
              <span class="switch-label">领挂机</span
              ><n-switch v-model:value="currentTemplate.claimHangUp" />
            </div>
            <div class="switch-row">
              <span class="switch-label">竞技场</span
              ><n-switch v-model:value="currentTemplate.arenaEnable" />
            </div>
            <div class="switch-row">
              <span class="switch-label">开宝箱</span
              ><n-switch v-model:value="currentTemplate.openBox" />
            </div>
            <div class="switch-row">
              <span class="switch-label">领取邮件奖励</span
              ><n-switch v-model:value="currentTemplate.claimEmail" />
            </div>
            <div class="switch-row">
              <span class="switch-label">黑市购买物品</span
              ><n-switch v-model:value="currentTemplate.blackMarketPurchase" />
            </div>
            <div class="switch-row">
              <span class="switch-label">付费招募</span
              ><n-switch v-model:value="currentTemplate.payRecruit" />
            </div>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showTaskTemplateModal = false"
            style="margin-right: 12px"
            >取消</n-button
          >
          <n-button @click="saveTaskTemplate" type="primary">保存模板</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Apply Template Modal -->
    <n-modal
      v-model:show="showApplyTemplateModal"
      preset="card"
      title="应用任务模板"
      style="width: 90%; max-width: 600px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <div class="setting-item">
            <label class="setting-label">选择模板</label>
            <n-select
              v-model:value="selectedTemplateId"
              :options="taskTemplates"
              label-field="name"
              value-field="id"
              placeholder="请选择要应用的模板"
              size="small"
              style="width: 100%"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">选择账号</label>

            <!-- 分组快速选择 -->
            <div
              style="
                margin-bottom: 12px;
                border-bottom: 1px solid #eee;
                padding-bottom: 8px;
              "
            >
              <div style="font-size: 12px; color: #86909c; margin-bottom: 8px">
                快速选择分组：
              </div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap">
                <n-button
                  v-for="group in tokenGroups"
                  :key="group.id"
                  size="small"
                  @click="
                    () => {
                      const groupTokenIds = getValidGroupTokenIds(group.id);
                      groupTokenIds.forEach((id) => {
                        if (!selectedTokensForApply.includes(id)) {
                          selectedTokensForApply.push(id);
                        }
                      });
                    }
                  "
                  :style="{
                    borderColor: group.color,
                    color: group.color,
                  }"
                  ghost
                >
                  {{ group.name }}
                </n-button>
                <div
                  v-if="tokenGroups.length === 0"
                  style="font-size: 12px; color: #ccc"
                >
                  暂无分组
                </div>
              </div>
            </div>

            <n-checkbox
              :checked="isAllSelectedForApply"
              :indeterminate="isIndeterminateForApply"
              @update:checked="handleSelectAllForApply"
            >
              全选
            </n-checkbox>
            <n-checkbox-group
              v-model:value="selectedTokensForApply"
              style="margin-top: 8px"
            >
              <n-grid :cols="2" :x-gap="12" :y-gap="8">
                <n-grid-item
                  v-for="gameToken in sortedTokens"
                  :key="gameToken.id"
                >
                  <n-checkbox :value="gameToken.id">{{
                    gameToken.name
                  }}</n-checkbox>
                </n-grid-item>
              </n-grid>
            </n-checkbox-group>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showApplyTemplateModal = false">取消</n-button>
          <n-button
            @click="applyTemplate"
            type="success"
            :disabled="
              !selectedTemplateId || selectedTokensForApply.length === 0
            "
            >应用模板</n-button
          >
        </div>
      </div>
    </n-modal>

    <!-- Template Manager Modal -->
    <n-modal
      v-model:show="showTemplateManagerModal"
      preset="card"
      title="任务模板管理"
      style="width: 90%; max-width: 800px"
    >
      <div class="settings-content">
        <div
          class="modal-header-actions"
          style="
            margin-bottom: 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          "
        >
          <div>
            <n-button type="primary" @click="openNewTemplateModal"
              >新增模板</n-button
            >
            <n-button
              @click="openApplyTemplateModal"
              type="success"
              style="margin-left: 8px"
              >应用模板</n-button
            >
            <n-button
              @click="openAccountTemplateModal"
              type="info"
              style="margin-left: 8px"
              >查看账号模板引用</n-button
            >
          </div>
          <n-input placeholder="搜索模板" size="small" style="width: 200px" />
        </div>

        <!-- Template List -->
        <div
          class="template-list"
          style="max-height: 400px; overflow-y: auto; margin-bottom: 16px"
        >
          <n-card
            v-for="template in filteredTaskTemplates"
            :key="template.id"
            size="small"
            style="margin-bottom: 12px"
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <div>
                <h4 style="margin: 0; margin-bottom: 8px">
                  {{ template.name }}
                </h4>
                <div style="font-size: 12px; color: #86909c">
                  创建时间: {{ new Date(template.createdAt).toLocaleString() }}
                  <span v-if="template.updatedAt"
                    >, 更新时间:
                    {{ new Date(template.updatedAt).toLocaleString() }}</span
                  >
                </div>
              </div>
              <div style="display: flex; gap: 8px">
                <n-button size="small" @click="openEditTemplateModal(template)"
                  >编辑</n-button
                >
                <n-button
                  size="small"
                  type="error"
                  @click="deleteTaskTemplate(template.id)"
                  >删除</n-button
                >
              </div>
            </div>
          </n-card>
          <div
            v-if="filteredTaskTemplates.length === 0"
            style="text-align: center; padding: 24px; color: #86909c"
          >
            暂无模板
          </div>
        </div>

        <!-- Actions -->
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showTemplateManagerModal = false">关闭</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Account Template References Modal -->
    <n-modal
      v-model:show="showAccountTemplateModal"
      preset="card"
      title="账号模板引用查看"
      style="width: 90%; max-width: 800px"
    >
      <div class="settings-content">
        <div
          class="modal-header-actions"
          style="
            margin-bottom: 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          "
        >
          <div>
            <span>共 {{ filteredAccountTemplates.length }} 个账号</span>
          </div>
          <div style="display: flex; gap: 8px; align-items: center">
            <label style="font-size: 12px; color: #86909c">按模板筛选:</label>
            <n-select
              v-model:value="selectedTemplateForFilter"
              :options="taskTemplates"
              label-field="name"
              value-field="id"
              placeholder="全部模板"
              size="small"
              @update:value="filterAccountTemplates"
              style="width: 180px"
            />
          </div>
        </div>

        <!-- Account Template List -->
        <div
          class="account-template-list"
          style="max-height: 400px; overflow-y: auto; margin-bottom: 16px"
        >
          <n-card
            v-for="item in filteredAccountTemplates"
            :key="item.tokenId"
            size="small"
            style="margin-bottom: 12px"
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <div>
                <h4 style="margin: 0; margin-bottom: 4px">
                  {{ item.tokenName }}
                </h4>
              </div>
              <div>
                <n-tag
                  :type="item.templateId ? 'success' : 'default'"
                  size="small"
                >
                  {{ item.templateName }}
                </n-tag>
              </div>
            </div>
          </n-card>
          <div
            v-if="filteredAccountTemplates.length === 0"
            style="text-align: center; padding: 24px; color: #86909c"
          >
            暂无账号数据
          </div>
        </div>

        <!-- Actions -->
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showAccountTemplateModal = false">关闭</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Legacy Gift Modal -->
    <n-modal
      v-model:show="showLegacyGiftModal"
      preset="card"
      title="批量功法残卷赠送"
      style="width: 90%; max-width: 600px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <!-- 接收者ID输入 -->
          <div class="setting-item">
            <label class="setting-label">接收者ID</label>
            <n-space>
              <n-input-number
                v-model:value="recipientIdInput"
                placeholder="ID"
                :show-button="false"
                @update:value="clearRecipientError"
                style="width: 180px"
              />
              <n-input
                v-model:value="securityPassword"
                placeholder="请输入安全密码"
                type="password"
                @input="clearRecipientError"
                style="width: 180px"
              />
              <n-button
                type="primary"
                @click="queryRecipientInfo"
                :disabled="
                  !recipientIdInput || isQueryingRecipient || !securityPassword
                "
              >
                查询
              </n-button>
            </n-space>
            <n-text
              v-if="recipientIdError"
              type="error"
              style="margin-top: 5px; display: block"
            >
              {{ recipientIdError }}
            </n-text>
          </div>

          <!-- 接收者信息展示 -->
          <div class="setting-item" v-if="recipientInfo">
            <label class="setting-label">接收者信息</label>
            <div
              class="recipient-info"
              style="
                background: #f7f8fa;
                padding: 16px;
                border-radius: 8px;
                border: 1px solid #e5e7eb;
                display: flex;
                align-items: flex-start;
                gap: 16px;
                transition: all 0.3s ease;
              "
            >
              <!-- 头像部分 -->
              <div
                class="avatar-container"
                style="
                  position: relative;
                  width: 80px;
                  height: 80px;
                  border-radius: 50%;
                  overflow: hidden;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  transition: all 0.3s ease;
                "
              >
                <img
                  v-if="recipientInfo.avatarUrl && !avatarLoadError"
                  :src="recipientInfo.avatarUrl"
                  alt="角色头像"
                  style="
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: all 0.3s ease;
                  "
                  @error="handleAvatarError"
                  @load="handleAvatarLoad"
                />
                <!-- 头像加载失败或未设置时的 fallback -->
                <div
                  v-else
                  class="avatar-fallback"
                  style="
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    height: 100%;
                    color: white;
                    font-size: 24px;
                    font-weight: bold;
                    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
                  "
                >
                  {{ (recipientInfo.name || "未知角色")[0] || "?" }}
                </div>
                <!-- 加载指示器 -->
                <div
                  v-if="isAvatarLoading"
                  class="avatar-loading"
                  style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                  "
                >
                  <div
                    class="loading-spinner"
                    style="
                      width: 30px;
                      height: 30px;
                      border: 3px solid rgba(255, 255, 255, 0.3);
                      border-top: 3px solid white;
                      border-radius: 50%;
                      animation: spin 1s linear infinite;
                    "
                  ></div>
                </div>
              </div>

              <!-- 角色信息部分 -->
              <div class="role-info" style="flex: 1; min-width: 0">
                <div
                  style="
                    margin-bottom: 12px;
                    font-size: 18px;
                    font-weight: bold;
                    color: #1d2129;
                    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
                  "
                >
                  {{ recipientInfo.name || "未知角色" }}
                </div>
                <div
                  class="role-info-grid"
                  style="
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                  "
                >
                  <div class="info-item">
                    <div
                      class="info-label"
                      style="
                        font-size: 12px;
                        color: #86909c;
                        margin-bottom: 2px;
                      "
                    >
                      角色ID
                    </div>
                    <div
                      class="info-value"
                      style="font-size: 14px; font-weight: 500; color: #1d2129"
                    >
                      {{ recipientInfo.roleId }}
                    </div>
                  </div>
                  <div class="info-item">
                    <div
                      class="info-label"
                      style="
                        font-size: 12px;
                        color: #86909c;
                        margin-bottom: 2px;
                      "
                    >
                      服务器
                    </div>
                    <div
                      class="info-value"
                      style="font-size: 14px; font-weight: 500; color: #1d2129"
                    >
                      {{ recipientInfo.serverName }}
                    </div>
                  </div>
                  <div class="info-item">
                    <div
                      class="info-label"
                      style="
                        font-size: 12px;
                        color: #86909c;
                        margin-bottom: 2px;
                      "
                    >
                      战力
                    </div>
                    <div
                      class="info-value"
                      style="font-size: 16px; font-weight: 600; color: #667eea"
                    >
                      {{ recipientInfo.power }} {{ recipientInfo.powerUnit }}
                    </div>
                  </div>
                  <div class="info-item">
                    <div
                      class="info-label"
                      style="
                        font-size: 12px;
                        color: #86909c;
                        margin-bottom: 2px;
                      "
                    >
                      军团
                    </div>
                    <div
                      class="info-value"
                      style="font-size: 14px; font-weight: 500; color: #1d2129"
                    >
                      {{ recipientInfo.legionName || "无" }}
                    </div>
                  </div>
                  <div class="info-item" style="grid-column: 1 / -1">
                    <div
                      class="info-label"
                      style="
                        font-size: 12px;
                        color: #86909c;
                        margin-bottom: 2px;
                      "
                    >
                      军团ID
                    </div>
                    <div
                      class="info-value"
                      style="font-size: 14px; font-weight: 500; color: #1d2129"
                    >
                      {{ recipientInfo.legionId || "无" }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 赠送数量 -->
          <div class="setting-item">
            <label class="setting-label">赠送数量</label>
            <n-input-number
              v-model:value="giftQuantity"
              :min="1"
              :max="1000"
              :step="1"
              placeholder="请输入赠送数量"
            />
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showLegacyGiftModal = false"
            style="margin-right: 12px"
            >取消</n-button
          >
          <n-button
            type="primary"
            @click="confirmLegacyGift"
            :disabled="!recipientIdInput || !recipientInfo"
          >
            开始赠送
          </n-button>
        </div>
      </div>
    </n-modal>

    <!-- Helper Modal (开箱/钓鱼/招募/按积分开箱) -->
    <n-modal
      v-model:show="showHelperModal"
      preset="card"
      :title="helperModalTitle"
      style="width: 90%; max-width: 400px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <div class="setting-item" v-if="helperType === 'box'">
            <label class="setting-label">宝箱类型</label>
            <n-select
              v-model:value="helperSettings.boxType"
              :options="boxTypeOptions"
              size="small"
            />
          </div>
          <div class="setting-item" v-if="helperType === 'fish'">
            <label class="setting-label">鱼竿类型</label>
            <n-select
              v-model:value="helperSettings.fishType"
              :options="fishTypeOptions"
              size="small"
            />
          </div>
          <div class="setting-item" v-if="helperType === 'pointsBox'">
            <label class="setting-label">目标积分</label>
            <n-input-number
              v-model:value="helperSettings.targetPoints"
              :min="1"
              :max="1000000"
              :step="100"
              size="small"
              style="width: 100%"
            />
          </div>
          <n-alert
            v-if="helperType === 'pointsBox'"
            type="info"
            style="margin-bottom: 12px"
          >
            开箱优先级: 木质宝箱(保留200个) → 青铜宝箱 → 黄金宝箱 → 铂金宝箱<br />
            积分: 木质=1分, 青铜=10分, 黄金=20分, 铂金=50分
          </n-alert>
          <div class="setting-item" v-if="helperType !== 'pointsBox'">
            <label class="setting-label">消耗数量（10的倍数）</label>
            <n-input-number
              v-model:value="helperSettings.count"
              :min="10"
              :max="10000"
              :step="10"
              size="small"
            />
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showHelperModal = false" style="margin-right: 12px"
            >取消</n-button
          >
          <n-button type="primary" @click="executeHelper">开始执行</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Redeem Code Modal -->
    <n-modal
      v-model:show="showRedeemCodeModal"
      preset="card"
      title="一键使用兑换码"
      style="width: 90%; max-width: 560px"
    >
      <div class="settings-content">
        <n-alert type="info" show-icon style="margin-bottom: 12px">
          每行填写一个兑换码，也支持用空格、逗号或分号分隔。执行时会先读取角色已兑换记录，已使用的兑换码会自动跳过。
        </n-alert>
        <div class="settings-grid">
          <div class="setting-item">
            <label class="setting-label">兑换码列表</label>
            <n-input
              v-model:value="batchSettings.cdkCodes"
              type="textarea"
              placeholder="例如：&#10;vip666&#10;VIP666&#10;happy666"
              :autosize="{ minRows: 7, maxRows: 14 }"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">平台类型</label>
            <n-input
              v-model:value="batchSettings.cdkPlatformType"
              placeholder="默认 h5"
            />
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showRedeemCodeModal = false"
            style="margin-right: 12px"
          >
            取消
          </n-button>
          <n-button @click="saveRedeemCodeConfig" style="margin-right: 12px">
            保存配置
          </n-button>
          <n-button
            type="primary"
            @click="executeRedeemCodes"
            :disabled="!batchSettings.cdkCodes?.trim()"
          >
            开始兑换
          </n-button>
        </div>
      </div>
    </n-modal>

    <!-- Dream Buy Modal -->
    <n-modal
      v-model:show="showDreamBuyModal"
      preset="card"
      title="梦境商品购买配置"
      style="width: 90%; max-width: 600px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <n-alert type="info" show-icon style="margin-bottom: 12px">
            请勾选需要购买的商品。只会购买列表中存在的商品。
          </n-alert>

          <div style="display: flex; gap: 12px; margin-bottom: 12px">
            <n-button size="small" type="warning" @click="selectGoldItems">
              一键勾选金币商品
            </n-button>
            <n-button size="small" @click="selectAllItems"> 全选所有 </n-button>
            <n-button size="small" @click="clearAllItems"> 清空选择 </n-button>
          </div>

          <div
            v-for="(merchant, id) in merchantConfig"
            :key="id"
            style="margin-bottom: 16px"
          >
            <div style="font-weight: bold; margin-bottom: 8px">
              {{ merchant.name }}
            </div>
            <n-grid :cols="3" :x-gap="12" :y-gap="8">
              <n-grid-item
                v-for="(item, itemIndex) in merchant.items"
                :key="itemIndex"
              >
                <n-checkbox
                  :value="`${id}-${itemIndex}`"
                  :checked="dreamBuyList.includes(`${id}-${itemIndex}`)"
                  @update:checked="
                    (checked) => toggleDreamItem(`${id}-${itemIndex}`, checked)
                  "
                >
                  {{ item }}
                </n-checkbox>
              </n-grid-item>
            </n-grid>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showDreamBuyModal = false"
            style="margin-right: 12px"
            >取消</n-button
          >
          <n-button type="primary" @click="saveDreamBuyConfig"
            >保存配置</n-button
          >
        </div>
      </div>
    </n-modal>

    <!-- Black Market Purchase Modal -->
    <n-modal
      v-model:show="showBlackMarketPurchaseModal"
      preset="card"
      title="黑市采购清单配置"
      style="width: 90%; max-width: 760px"
    >
      <div class="settings-content">
        <n-alert type="info" show-icon style="margin-bottom: 12px">
          这里保存的是要下发到游戏服务器的黑市采购清单。每条填写 `itemId`
          和折扣，折扣范围
          1-10；保存后需手动执行“一键配置黑市清单”才会真正写入服务器。
        </n-alert>

        <div style="display: flex; gap: 12px; margin-bottom: 12px">
          <n-button
            size="small"
            type="primary"
            @click="addBlackMarketPurchaseItem"
          >
            新增条目
          </n-button>
          <n-button size="small" @click="resetBlackMarketPurchaseList">
            恢复默认
          </n-button>
        </div>

        <n-alert type="warning" show-icon style="margin-bottom: 12px">
          优先从下拉框选择常用物品，系统会自动填入
          `itemId`、备注和推荐折扣；如果下拉里没有，再手动填写 `itemId`。
        </n-alert>

        <div
          v-for="(item, itemIndex) in blackMarketPurchaseList"
          :key="`${itemIndex}-${item.itemId ?? 'new'}`"
          style="
            display: grid;
            grid-template-columns: 220px 120px 120px 1fr 96px;
            gap: 12px;
            align-items: center;
            margin-bottom: 12px;
          "
        >
          <n-select
            :value="item.itemId"
            :options="blackMarketItemOptions"
            placeholder="选择常用物品"
            clearable
            filterable
            @update:value="
              (value) => applyBlackMarketCatalogItem(itemIndex, value)
            "
          />
          <n-input-number
            v-model:value="item.itemId"
            placeholder="itemId"
            :min="1"
            :show-button="false"
          />
          <n-input-number
            v-model:value="item.discount"
            placeholder="折扣"
            :min="1"
            :max="10"
          />
          <n-input v-model:value="item.note" placeholder="备注（可选）" />
          <n-button
            type="error"
            secondary
            @click="removeBlackMarketPurchaseItem(itemIndex)"
          >
            删除
          </n-button>
        </div>

        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showBlackMarketPurchaseModal = false"
            style="margin-right: 12px"
          >
            取消
          </n-button>
          <n-button type="primary" @click="saveBlackMarketPurchaseConfig">
            保存配置
          </n-button>
        </div>
      </div>
    </n-modal>

    <!-- Tasks List Modal -->
    <n-modal
      v-model:show="showTasksModal"
      preset="card"
      title="定时任务列表"
      style="width: 90%; max-width: 800px"
    >
      <div class="tasks-list" style="max-height: 600px; overflow-y: auto">
        <div
          v-for="task in scheduledTasks"
          :key="task.id"
          class="task-item"
          style="
            margin-bottom: 16px;
            padding: 12px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
          "
        >
          <div
            style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            "
          >
            <div style="font-weight: bold">{{ task.name }}</div>
            <n-switch
              v-model:value="task.enabled"
              @update:value="toggleTaskEnabled(task.id, $event)"
            >
            </n-switch>
          </div>
          <div style="margin-bottom: 4px">
            <span style="color: #6b7280">运行类型：</span>
            <span>{{
              task.runType === "daily" ? "每天固定时间" : "Cron表达式"
            }}</span>
          </div>
          <div style="margin-bottom: 4px">
            <span style="color: #6b7280">运行时间：</span>
            <span>{{
              task.runType === "daily" ? task.runTime : task.cronExpression
            }}</span>
          </div>
          <div style="margin-bottom: 4px">
            <span style="color: #6b7280">下次执行：</span>
            <span
              :style="{
                fontWeight: 'bold',
                color: taskCountdowns[task.id]?.isNearExecution
                  ? '#ff4d4f'
                  : '#1677ff',
              }"
            >
              {{
                task.enabled
                  ? taskCountdowns[task.id]?.formatted || "计算中..."
                  : "已禁用"
              }}
            </span>
          </div>
          <div style="margin-bottom: 4px">
            <span style="color: #6b7280">选中账号：</span>
            <span>{{ task.selectedTokens.length }} 个</span>
          </div>
          <div style="margin-bottom: 8px">
            <span style="color: #6b7280">选中任务：</span>
            <span>{{ task.selectedTasks.length }} 个</span>
          </div>
          <div style="display: flex; gap: 8px">
            <n-button size="tiny" @click="editTask(task)"> 编辑 </n-button>
            <n-button size="tiny" type="error" @click="deleteTask(task.id)">
              删除
            </n-button>
            <n-button
              size="tiny"
              type="info"
              secondary
              :loading="executingTaskIds.includes(task.id)"
              @click="manualExecuteTask(task)"
            >
              立即执行
            </n-button>
          </div>
        </div>
        <div
          v-if="scheduledTasks.length === 0"
          style="text-align: center; padding: 24px; color: #6b7280"
        >
          暂无定时任务
        </div>
      </div>
    </n-modal>

    <!-- Task Modal -->
    <n-modal
      v-model:show="showTaskModal"
      preset="card"
      :title="editingTask ? '编辑定时任务' : '新增定时任务'"
      style="width: 90%; max-width: 600px"
    >
      <div class="settings-content">
        <div class="settings-grid">
          <div class="setting-item">
            <label class="setting-label">任务名称</label>
            <n-input
              v-model:value="taskForm.name"
              placeholder="请输入任务名称"
            />
          </div>
          <div class="setting-item">
            <label class="setting-label">运行类型</label>
            <n-radio-group
              v-model:value="taskForm.runType"
              @update:value="resetRunType"
            >
              <n-radio value="daily">每天固定时间</n-radio>
              <n-radio value="cron">Cron表达式</n-radio>
            </n-radio-group>
          </div>
          <div class="setting-item" v-if="taskForm.runType === 'daily'">
            <label class="setting-label">运行时间</label>
            <n-time-picker v-model:value="taskForm.runTime" format="HH:mm" />
          </div>
          <div class="setting-item" v-if="taskForm.runType === 'cron'">
            <label class="setting-label">Cron表达式</label>
            <n-input
              v-model:value="taskForm.cronExpression"
              placeholder="请输入Cron表达式"
              @input="parseCronExpression"
            />

            <!-- Cron表达式解析结果 -->
            <div class="cron-parser" v-if="taskForm.cronExpression">
              <div v-if="cronValidation.valid" class="cron-validation success">
                <n-text type="success">✓ {{ cronValidation.message }}</n-text>
              </div>
              <div v-else class="cron-validation error">
                <n-text type="error">✗ {{ cronValidation.message }}</n-text>
              </div>

              <!-- 未来执行时间 -->
              <div
                v-if="cronValidation.valid && cronNextRuns.length > 0"
                class="cron-next-runs"
              >
                <h4>未来5次执行时间：</h4>
                <ul>
                  <li v-for="(run, runIndex) in cronNextRuns" :key="runIndex">
                    {{ run }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="setting-item">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
              "
            >
              <label class="setting-label">选择账号</label>
              <n-space size="small">
                <n-button size="small" @click="selectAllTokens">
                  全选
                </n-button>
                <n-button size="small" @click="deselectAllTokens">
                  全不选
                </n-button>
              </n-space>
            </div>

            <!-- 分组快速选择 (仅在定时任务中显示) -->
            <div style="margin-bottom: 12px">
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  margin-bottom: 8px;
                "
              >
                <div style="font-size: 12px; color: #86909c">
                  快速选择分组：
                </div>
                <n-button
                  type="primary"
                  size="tiny"
                  text
                  @click="showGroupManageModal = true"
                >
                  管理分组
                </n-button>
              </div>
              <div
                v-if="tokenGroups.length === 0"
                style="font-size: 12px; color: #ccc"
              >
                暂无分组
              </div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap">
                <n-button
                  v-for="group in tokenGroups"
                  :key="group.id"
                  size="small"
                  :type="
                    taskScheduleSelectedGroupIds.includes(group.id)
                      ? 'primary'
                      : 'default'
                  "
                  @click="
                    () => {
                      const index = taskScheduleSelectedGroupIds.indexOf(
                        group.id,
                      );
                      const groupTokenIds = getValidGroupTokenIds(group.id);

                      if (index > -1) {
                        // 取消选择该分组
                        taskScheduleSelectedGroupIds.splice(index, 1);
                        taskForm.selectedTokens =
                          taskForm.selectedTokens.filter(
                            (id) => !groupTokenIds.includes(id),
                          );
                      } else {
                        // 选择该分组
                        taskScheduleSelectedGroupIds.push(group.id);
                        groupTokenIds.forEach((id) => {
                          if (!taskForm.selectedTokens.includes(id)) {
                            taskForm.selectedTokens.push(id);
                          }
                        });
                      }
                    }
                  "
                  :style="{
                    borderColor: group.color,
                  }"
                >
                  {{ group.name }}
                </n-button>
              </div>
            </div>

            <n-checkbox-group v-model:value="taskForm.selectedTokens">
              <n-grid :cols="2" :x-gap="12" :y-gap="8">
                <n-grid-item
                  v-for="gameToken in sortedTokens"
                  :key="gameToken.id"
                >
                  <n-checkbox :value="gameToken.id">{{
                    gameToken.name
                  }}</n-checkbox>
                </n-grid-item>
              </n-grid>
            </n-checkbox-group>
          </div>
          <div class="setting-item">
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
              "
            >
              <label class="setting-label">选择任务</label>
              <n-space size="small">
                <n-button size="small" @click="selectAllTasks"> 全选 </n-button>
                <n-button size="small" @click="deselectAllTasks">
                  全不选
                </n-button>
              </n-space>
            </div>

            <n-checkbox-group v-model:value="taskForm.selectedTasks">
              <n-tabs
                type="line"
                animated
                size="small"
                pane-style="padding-top: 12px;"
                default-value="daily"
              >
                <n-tab-pane
                  v-for="group in taskGroupDefinitions"
                  :key="group.name"
                  :name="group.name"
                  :tab="group.label"
                >
                  <n-grid :cols="2" :x-gap="12" :y-gap="8">
                    <n-grid-item
                      v-for="task in groupedAvailableTasks[group.name]"
                      :key="task.value"
                    >
                      <n-checkbox :value="task.value">{{
                        task.label
                      }}</n-checkbox>
                    </n-grid-item>
                  </n-grid>
                </n-tab-pane>

                <n-tab-pane
                  v-if="
                    groupedAvailableTasks.other &&
                    groupedAvailableTasks.other.length > 0
                  "
                  name="other"
                  tab="其他"
                >
                  <n-grid :cols="2" :x-gap="12" :y-gap="8">
                    <n-grid-item
                      v-for="task in groupedAvailableTasks.other"
                      :key="task.value"
                    >
                      <n-checkbox :value="task.value">{{
                        task.label
                      }}</n-checkbox>
                    </n-grid-item>
                  </n-grid>
                </n-tab-pane>
              </n-tabs>
            </n-checkbox-group>
          </div>
          <div
            v-if="taskForm.selectedTasks.includes('batchApplyLegion')"
            class="setting-item"
          >
            <label class="setting-label">目标俱乐部ID</label>
            <n-input-number
              v-model:value="taskForm.legionApplyTargetId"
              placeholder="请输入目标俱乐部ID"
              :min="1"
              clearable
            />
            <div style="font-size: 12px; color: #86909c">
              定时执行“批量申请俱乐部”时会对所有选中账号申请这个俱乐部。
            </div>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showTaskModal = false" style="margin-right: 12px"
            >取消</n-button
          >
          <n-button type="primary" @click="saveTask">保存</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Batch Settings Modal -->
    <n-modal
      v-model:show="showBatchSettingsModal"
      preset="card"
      title="任务设置"
      style="width: 90%; max-width: 700px"
    >
      <div class="settings-content">
        <n-grid :cols="2" :x-gap="24">
          <!-- 左列：批量操作设置 -->
          <n-grid-item>
            <n-divider title-placement="left" style="margin: 1px 0 8px 0"
              >批量操作设置</n-divider
            >
            <div class="settings-grid">
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">开箱数量(10倍)</label>
                <n-input-number
                  v-model:value="batchSettings.boxCount"
                  :min="10"
                  :max="10000"
                  :step="10"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">钓鱼数量(10倍)</label>
                <n-input-number
                  v-model:value="batchSettings.fishCount"
                  :min="10"
                  :max="10000"
                  :step="10"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">招募数量(10倍，仅定时任务用)</label>
                <n-input-number
                  v-model:value="batchSettings.recruitCount"
                  :min="10"
                  :max="10000"
                  :step="10"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">默认宝箱类型</label>
                <n-select
                  v-model:value="batchSettings.defaultBoxType"
                  :options="boxTypeOptions"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">默认鱼竿类型</label>
                <n-select
                  v-model:value="batchSettings.defaultFishType"
                  :options="fishTypeOptions"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">按积分开箱目标（仅定时任务用）</label>
                <n-input-number
                  v-model:value="batchSettings.targetBoxPoints"
                  :min="1"
                  :max="1000000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">梦境商品购买配置</label>
                <n-button size="small" @click="openDreamBuyModal"
                  >点击配置</n-button
                >
              </div>
            </div>
            <n-divider title-placement="left" style="margin: 12px 0 8px 0"
              >功法赠送设置</n-divider
            >
            <div class="settings-grid">
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">接收者ID</label>
                <n-input-number
                  v-model:value="batchSettings.receiverId"
                  placeholder="ID"
                  size="small"
                  style="width: 100px"
                  :show-button="false"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">密码</label>
                <n-input
                  v-model:value="batchSettings.password"
                  type="password"
                  placeholder="密码"
                  size="small"
                  style="width: 100px"
                />
              </div>
            </div>
          </n-grid-item>
          <!-- 右列：延迟与连接设置 -->
          <n-grid-item>
            <n-divider title-placement="left" style="margin: 1px 0 8px 0"
              >延迟设置(ms)</n-divider
            >
            <div class="settings-grid">
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">命令延迟</label>
                <n-input-number
                  v-model:value="batchSettings.commandDelay"
                  :min="100"
                  :max="2000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">任务间延迟</label>
                <n-input-number
                  v-model:value="batchSettings.taskDelay"
                  :min="100"
                  :max="2000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">操作延迟</label>
                <n-input-number
                  v-model:value="batchSettings.actionDelay"
                  :min="100"
                  :max="2000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">战斗延迟</label>
                <n-input-number
                  v-model:value="batchSettings.battleDelay"
                  :min="100"
                  :max="2000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">刷新延迟</label>
                <n-input-number
                  v-model:value="batchSettings.refreshDelay"
                  :min="500"
                  :max="3000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">长延迟</label>
                <n-input-number
                  v-model:value="batchSettings.longDelay"
                  :min="1000"
                  :max="10000"
                  :step="500"
                  size="small"
                  style="width: 100px"
                />
              </div>
            </div>
            <n-divider title-placement="left" style="margin: 12px 0 8px 0"
              >连接设置</n-divider
            >
            <div class="settings-grid">
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">最大并发数（同一账号最多 5 路）</label>
                <n-input-number
                  v-model:value="batchSettings.maxActive"
                  :min="1"
                  :max="20"
                  :step="1"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">连接超时(ms)</label>
                <n-input-number
                  v-model:value="batchSettings.connectionTimeout"
                  :min="1000"
                  :max="30000"
                  :step="1000"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">重连等待(ms)</label>
                <n-input-number
                  v-model:value="batchSettings.reconnectDelay"
                  :min="100"
                  :max="5000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">执行前关闭在线游戏（优先批量）</label>
                <n-switch v-model:value="batchSettings.closeOnlineGame" />
              </div>
            </div>
            <n-divider title-placement="left" style="margin: 12px 0 8px 0"
              >系统设置</n-divider
            >
            <div class="settings-grid">
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">列表每行数量</label>
                <n-input-number
                  v-model:value="batchSettings.tokenListColumns"
                  :min="1"
                  :max="10"
                  :step="1"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">最大日志条目</label>
                <n-input-number
                  v-model:value="batchSettings.maxLogEntries"
                  :min="100"
                  :max="5000"
                  :step="100"
                  size="small"
                  style="width: 100px"
                />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
              >
                <label class="setting-label">定时刷新页面</label>
                <n-switch v-model:value="batchSettings.enableRefresh" />
              </div>
              <div
                class="setting-item"
                style="
                  flex-direction: row;
                  justify-content: space-between;
                  align-items: center;
                "
                v-if="batchSettings.enableRefresh"
              >
                <label class="setting-label">刷新间隔(分钟)</label>
                <n-input-number
                  v-model:value="batchSettings.refreshInterval"
                  :min="10"
                  :max="1440"
                  :step="30"
                  size="small"
                  style="width: 100px"
                />
              </div>
            </div>
          </n-grid-item>
        </n-grid>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button
            @click="showBatchSettingsModal = false"
            style="margin-right: 12px"
            >取消</n-button
          >
          <n-button type="primary" @click="saveBatchSettings"
            >保存设置</n-button
          >
        </div>
      </div>
    </n-modal>

    <!-- War Guess Modal -->
    <n-modal
      v-model:show="showWarGuessModal"
      preset="card"
      title="月赛助威"
      style="width: 90%; max-width: 800px"
    >
      <div class="settings-content">
        <div class="settings-grid" style="display: block">
          <div
            style="
              margin-bottom: 16px;
              display: flex;
              align-items: center;
              gap: 12px;
            "
          >
            <span style="font-size: 16px">拍手器:</span>
            <n-input-number
              v-model:value="warGuessCoin"
              placeholder="拍手器"
              :min="1"
              :max="20"
              style="width: 120px"
            >
            </n-input-number>
            <n-button
              type="primary"
              @click="handleWarGuessCheer"
              :disabled="!selectedWarGuessLegionId || isRunning"
            >
              助威
            </n-button>
            <n-button @click="fetchWarGuessRank" :loading="warGuessLoading">
              刷新数据
            </n-button>
          </div>

          <n-data-table
            :columns="warGuessColumns"
            :data="warGuessList"
            :loading="warGuessLoading"
            :row-key="(row) => row.id"
            :checked-row-keys="
              selectedWarGuessLegionId ? [selectedWarGuessLegionId] : []
            "
            @update:checked-row-keys="
              (keys) => (selectedWarGuessLegionId = keys[0])
            "
            :row-props="warGuessRowProps"
            style="height: 400px; flex: 1"
            flex-height
          />
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showWarGuessModal = false">关闭</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Batch Apply Legion Modal -->
    <n-modal
      v-model:show="showApplyLegionModal"
      preset="card"
      title="批量申请俱乐部"
      style="width: 90%; max-width: 720px"
    >
      <div class="settings-content">
        <div class="settings-grid" style="display: block">
          <div
            style="
              margin-bottom: 16px;
              display: flex;
              align-items: center;
              gap: 12px;
              flex-wrap: wrap;
            "
          >
            <span style="font-size: 16px">俱乐部ID:</span>
            <n-input-number
              v-model:value="applyLegionTargetId"
              placeholder="请输入俱乐部ID"
              :min="1"
              clearable
              style="width: 180px"
            />
            <n-button
              @click="fetchApplyLegionTargetInfo"
              :loading="applyLegionLoading"
            >
              查询俱乐部
            </n-button>
            <n-button
              type="primary"
              @click="handleBatchApplyLegion"
              :disabled="!applyLegionPreview?.id || isRunning"
            >
              发起申请
            </n-button>
          </div>

          <div
            style="
              margin-bottom: 12px;
              padding: 12px;
              border-radius: 8px;
              background: #f8f9fa;
              border: 1px solid #e9ecef;
              color: #666;
            "
          >
            仅会对当前未加入俱乐部的账号发申请，已加入任意俱乐部的账号会自动跳过。
          </div>

          <n-alert
            v-if="applyLegionError"
            type="error"
            :show-icon="true"
            style="margin-bottom: 16px"
          >
            {{ applyLegionError }}
          </n-alert>

          <div
            v-if="applyLegionPreview"
            style="
              display: flex;
              gap: 16px;
              align-items: flex-start;
              padding: 16px;
              border: 1px solid #e5e7eb;
              border-radius: 10px;
              background: white;
            "
          >
            <img
              :src="applyLegionPreview.logo || ''"
              alt="俱乐部头像"
              style="
                width: 64px;
                height: 64px;
                border-radius: 50%;
                object-fit: cover;
                background: #f3f4f6;
                border: 1px solid #e5e7eb;
              "
            />
            <div style="flex: 1; min-width: 0">
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  gap: 12px;
                  flex-wrap: wrap;
                  margin-bottom: 8px;
                "
              >
                <div style="font-size: 18px; font-weight: 600">
                  {{ applyLegionPreview.name }}
                </div>
                <n-tag type="info">ID: {{ applyLegionPreview.id }}</n-tag>
              </div>
              <div
                style="display: flex; gap: 16px; flex-wrap: wrap; color: #666"
              >
                <span>等级: {{ applyLegionPreview.level || 0 }}</span>
                <span>成员数: {{ applyLegionPreview.memberCount || 0 }}</span>
                <span v-if="applyLegionPreview.chairmanName">
                  会长: {{ applyLegionPreview.chairmanName }}
                </span>
              </div>
              <div
                v-if="applyLegionPreview.notice"
                style="margin-top: 10px; color: #666; line-height: 1.5"
              >
                公告: {{ applyLegionPreview.notice }}
              </div>
            </div>
          </div>
        </div>
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showApplyLegionModal = false">关闭</n-button>
        </div>
      </div>
    </n-modal>

    <!-- Token Group Management Modal -->
    <n-modal
      v-model:show="showGroupManageModal"
      preset="card"
      title="分组管理"
      style="width: 90%; max-width: 800px"
    >
      <div class="settings-content">
        <!-- 创建新分组 -->
        <n-divider title-placement="left" style="margin: 0 0 16px 0">
          创建新分组
        </n-divider>
        <div style="margin-bottom: 24px">
          <div
            style="
              display: flex;
              gap: 12px;
              align-items: center;
              margin-bottom: 12px;
              flex-wrap: wrap;
            "
          >
            <n-input
              v-model:value="newGroupName"
              placeholder="输入分组名称"
              style="width: 200px"
              size="small"
            />
            <div style="display: flex; gap: 8px; align-items: center">
              <span style="font-size: 12px">选择颜色:</span>
              <div style="display: flex; gap: 6px">
                <div
                  v-for="slotColor in groupColors"
                  :key="slotColor"
                  :style="{
                    width: '24px',
                    height: '24px',
                    backgroundColor: slotColor,
                    borderRadius: '4px',
                    border:
                      newGroupColor === slotColor
                        ? '3px solid #000'
                        : '2px solid #ddd',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                  }"
                  @click="newGroupColor = slotColor"
                  @mouseover="$event.target.style.transform = 'scale(1.1)'"
                  @mouseleave="$event.target.style.transform = 'scale(1)'"
                />
              </div>
            </div>
            <n-button type="primary" size="small" @click="createNewGroup">
              创建分组
            </n-button>
          </div>

          <!-- 选择包含的账号 -->
          <div
            style="
              background: #f9f9f9;
              padding: 12px;
              border-radius: 8px;
              border: 1px solid #eee;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
              "
            >
              <span style="font-size: 13px; font-weight: bold"
                >包含账号 ({{ newGroupSelectedTokens.length }})</span
              >
              <n-space size="small">
                <n-button size="tiny" @click="selectAllNewGroup">全选</n-button>
                <n-button size="tiny" @click="deselectAllNewGroup"
                  >全不选</n-button
                >
              </n-space>
            </div>
            <div style="max-height: 150px; overflow-y: auto">
              <n-checkbox-group v-model:value="newGroupSelectedTokens">
                <n-grid :cols="3" :x-gap="12" :y-gap="8">
                  <n-grid-item
                    v-for="gameToken in sortedTokens"
                    :key="gameToken.id"
                  >
                    <n-checkbox :value="gameToken.id">{{
                      gameToken.name
                    }}</n-checkbox>
                  </n-grid-item>
                </n-grid>
              </n-checkbox-group>
            </div>
          </div>
        </div>

        <!-- 分组列表 -->
        <n-divider title-placement="left" style="margin: 0 0 16px 0">
          分组列表
        </n-divider>
        <div
          style="
            max-height: 500px;
            overflow-y: auto;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 12px;
          "
        >
          <div
            v-for="group in tokenGroups"
            :key="group.id"
            style="
              padding: 12px;
              border: 1px solid #e5e7eb;
              border-radius: 6px;
              margin-bottom: 12px;
              background: #fafafa;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 12px;
              "
            >
              <div style="flex: 1">
                <!-- 编辑模式 -->
                <div
                  v-if="editingGroupId === group.id"
                  style="display: flex; gap: 8px"
                >
                  <n-input
                    v-model:value="editingGroupName"
                    placeholder="分组名称"
                    size="small"
                    style="width: 150px"
                  />
                  <div style="display: flex; gap: 6px; align-items: center">
                    <div
                      v-for="slotColor in groupColors"
                      :key="slotColor"
                      :style="{
                        width: '20px',
                        height: '20px',
                        backgroundColor: slotColor,
                        borderRadius: '4px',
                        border:
                          editingGroupColor === slotColor
                            ? '3px solid #000'
                            : '2px solid #ddd',
                        cursor: 'pointer',
                      }"
                      @click="editingGroupColor = slotColor"
                    />
                  </div>
                  <n-button
                    size="small"
                    type="primary"
                    @click="saveEditGroup"
                    style="width: 60px"
                  >
                    保存
                  </n-button>
                  <n-button
                    size="small"
                    @click="cancelEditGroup"
                    style="width: 60px"
                  >
                    取消
                  </n-button>
                </div>
                <!-- 显示模式 -->
                <div v-else>
                  <div
                    style="
                      display: flex;
                      align-items: center;
                      gap: 8px;
                      margin-bottom: 8px;
                    "
                  >
                    <div
                      :style="{
                        width: '16px',
                        height: '16px',
                        backgroundColor: group.color,
                        borderRadius: '3px',
                      }"
                    />
                    <span style="font-weight: 500; font-size: 14px">
                      {{ group.name }}
                    </span>
                    <n-tag size="small" type="info">
                      {{ getValidGroupTokenIds(group.id).length }} 个账号
                    </n-tag>
                  </div>
                  <div
                    style="
                      display: flex;
                      gap: 4px;
                      flex-wrap: wrap;
                      margin-bottom: 8px;
                    "
                  >
                    <div
                      v-for="tokenId in getValidGroupTokenIds(group.id)"
                      :key="tokenId"
                      style="
                        padding: 2px 8px;
                        background: white;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        font-size: 12px;
                        display: flex;
                        align-items: center;
                        gap: 4px;
                      "
                    >
                      {{ tokens.find((t) => t.id === tokenId)?.name }}
                      <n-button
                        size="tiny"
                        type="error"
                        text
                        @click="removeTokenFromSelectedGroup(group.id, tokenId)"
                      >
                        ×
                      </n-button>
                    </div>
                  </div>
                  <!-- 添加token到分组 -->
                  <div style="margin-bottom: 8px">
                    <n-select
                      placeholder="添加账号到分组"
                      size="small"
                      filterable
                      :options="
                        tokens
                          .filter(
                            (t) =>
                              !getValidGroupTokenIds(group.id).includes(t.id),
                          )
                          .map((t) => ({ label: t.name, value: t.id }))
                      "
                      @update:value="
                        (tokenId) => {
                          if (tokenId) {
                            addTokenToSelectedGroup(group.id, tokenId);
                          }
                        }
                      "
                    />
                  </div>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div
                style="display: flex; gap: 8px"
                v-if="editingGroupId !== group.id"
              >
                <n-button size="small" @click="startEditGroup(group.id)">
                  编辑
                </n-button>
                <n-button
                  size="small"
                  type="error"
                  @click="deleteGroup(group.id)"
                >
                  删除
                </n-button>
              </div>
            </div>
          </div>

          <div
            v-if="tokenGroups.length === 0"
            style="text-align: center; padding: 24px; color: #86909c"
          >
            暂无分组，请创建一个新分组
          </div>
        </div>

        <!-- 关闭按钮 -->
        <div class="modal-actions" style="margin-top: 20px; text-align: right">
          <n-button @click="showGroupManageModal = false">关闭</n-button>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<script setup>
import { Settings } from "@vicons/ionicons5";
import { onBeforeRouteLeave } from "vue-router";

import { useMessage } from "naive-ui";
// Import required dependencies
import {
  computed,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { $emit } from "@/stores/events/index.ts";
import { gameTokens, tokenGroups, useTokenStore } from "@/stores/tokenStore";
import { apexScheduleMap } from "@/utils/apexStageMap";
import { runConcurrencyDiagnostic } from "@/utils/concurrencyDiag";
// Import batch task modules
import {
  addTaskSaveLog,
  availableTasks,
  bossTimesOptions,
  // Constants
  boxTypeOptions,
  calculateMonthProgress,
  calculateNextExecutionTime,
  calculateNextRuns,
  // 连接槽位（全局共享，按 token 记账）
  connectionQueue,
  createTasksActivity,
  createTasksApex,
  createTasksArena,
  createTasksBottle,
  createTasksCampChallenge,
  createTasksDungeon,
  createTasksDetect,
  createTasksFootball,
  // Task factories
  createTasksHangUp,
  createTasksItem,
  createTasksLegacy,
  createTasksNightmareReward,
  createTasksPkRoom,
  createTasksStarChallenge,
  createTasksStore,
  createTasksTower,
  createTasksXuanwuBlessing,
  createTasksJianghuShop,
  loadJianghuShopPlan,
  saveJianghuShopPlan,
  formatProgressRow,
  fishTypeOptions,
  formationOptions,
  formatTimeDifference,
  getTodayStartSec,
  isTodayAvailable,
  matchesCronExpression,
  pickArenaTargetId,
  releaseConnectionSlot,
  resolveAccountKey,
  taskArbiter,
  validateCronExpression,
  waitForConnectionSlot,
} from "@/utils/batch";
import { isGameTokenRunning } from "@/utils/gameReservations";
import { closeOnlineGamesForBatch } from "@/utils/batch/onlineGameGuard";
import {
  blackMarketItemCatalog,
  createBlackMarketPurchaseEntry,
  defaultBlackMarketPurchaseList,
  normalizeBlackMarketPurchaseList,
} from "@/utils/batch/blackMarketConfig";
import { DailyTaskRunner } from "@/utils/dailyTaskRunner";
import { goldItemsConfig, merchantConfig } from "@/utils/dreamConstants";
import { isSameGameValue } from "@/utils/gameValue.js";

import { attachTokenBins, restoreTokenBins } from "@/utils/tokenBinBackup";

import { DEFAULT_WEIRD_TOWER_MAX_CLIMB } from "@/utils/towerClimbLimit.js";
import { logInfo } from "@/utils/frontendLog";
import {
  batchLastActivityAt,
  batchLogs,
  batchRunActive,
  batchRunLabel,
  batchRunStartedAt,
  batchScheduledDepth,
  batchShouldStop,
  batchTokenStatus,
  ensurePushingPaused,
  pushBatchLog,
  releaseStaleBatchRun,
  resetBatchLogs,
  throttleConnect,
} from "@/utils/batch/batchRunState";

// Initialize token store, message service, and task runner
const tokenStore = useTokenStore();
const message = useMessage();
const weirdTowerMaxClimb = ref(DEFAULT_WEIRD_TOWER_MAX_CLIMB);

// 排序配置（从localStorage读取，与TokenImport共享）
const savedSortConfig = localStorage.getItem("tokenSortConfig");
const sortConfig = ref(
  savedSortConfig
    ? JSON.parse(savedSortConfig)
    : {
        field: "createdAt", // 排序字段：name, server, createdAt, lastUsed
        direction: "asc", // 排序方向：asc, desc
      },
);

// 计算属性 - 从gameData中获取塔相关信息

// 排序后的游戏角色Token列表
const sortedTokens = computed(() => {
  return [...tokenStore.gameTokens].sort((tokenA, tokenB) => {
    let valueA, valueB;

    // 根据排序字段获取比较值
    switch (sortConfig.value.field) {
      case "name":
        valueA = tokenA.name?.toLowerCase() || "";
        valueB = tokenB.name?.toLowerCase() || "";
        break;
      case "server":
        valueA = tokenA.server?.toLowerCase() || "";
        valueB = tokenB.server?.toLowerCase() || "";
        break;
      case "createdAt":
        valueA = new Date(tokenA.createdAt || 0).getTime();
        valueB = new Date(tokenB.createdAt || 0).getTime();
        break;
      case "lastUsed":
        valueA = new Date(tokenA.lastUsed || 0).getTime();
        valueB = new Date(tokenB.lastUsed || 0).getTime();
        break;
      default:
        valueA = tokenA.name?.toLowerCase() || "";
        valueB = tokenB.name?.toLowerCase() || "";
    }

    // 根据排序方向比较值
    if (valueA < valueB) {
      return sortConfig.value.direction === "asc" ? -1 : 1;
    }
    if (valueA > valueB) {
      return sortConfig.value.direction === "asc" ? 1 : -1;
    }
    return 0;
  });
});

// 切换排序
const toggleSort = (field) => {
  if (sortConfig.value.field === field) {
    // 如果点击的是当前排序字段，则切换排序方向
    sortConfig.value.direction =
      sortConfig.value.direction === "asc" ? "desc" : "asc";
  } else {
    // 如果点击的是新的排序字段，则默认升序
    sortConfig.value.field = field;
    sortConfig.value.direction = "asc";
  }

  // 保存排序设置到localStorage
  localStorage.setItem("tokenSortConfig", JSON.stringify(sortConfig.value));
};

// 获取排序图标
const getSortIcon = (field) => {
  if (sortConfig.value.field !== field) return null;
  return sortConfig.value.direction === "asc" ? "↑" : "↓";
};

const tokens = computed(() => tokenStore.gameTokens);
const ismengjingActivityOpen = computed(() => {
  const day = new Date().getDay();
  return day === 0 || day === 1 || day === 3 || day === 4;
});
const isarenaActivityOpen = computed(() => {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 22;
});
const getCurrentActivityWeek = computed(() => {
  const now = new Date();
  const start = new Date("2025-12-12T12:00:00"); // 起始时间：黑市周开始
  const weekDuration = 7 * 24 * 60 * 60 * 1000; // 一周毫秒数
  const cycleDuration = 3 * weekDuration; // 三周期毫秒数

  const elapsed = now - start;
  if (elapsed < 0) return null; // 活动开始前

  const cyclePosition = elapsed % cycleDuration;

  if (cyclePosition < weekDuration) {
    return "黑市周";
  } else if (cyclePosition < 2 * weekDuration) {
    return "招募周";
  } else {
    return "宝箱周";
  }
});

const isWeirdTowerActivityOpen = computed(() => {
  if (getCurrentActivityWeek.value !== "黑市周") return false;
  /**
   * 怪异塔比常规周期提前 30 分钟关闭：关的是**本轮黑市周结束前**那 30 分钟
   * （黑市周周 5 12:00 开始 → 下周五 11:30 关）。
   *
   * 之前这里只判断「今天是不是周五」，结果把黑市周**开始**的那个周五也当成结束日，
   * 于是周五 12:00 之后按钮一直是灰的（活动刚开始就点不了）。
   */
  const now = new Date();
  const start = new Date("2025-12-12T12:00:00");
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const cycleMs = 3 * weekMs;
  const pos =
    (((now.getTime() - start.getTime()) % cycleMs) + cycleMs) % cycleMs;
  const weekEnd = new Date(now.getTime() - pos + weekMs);
  return now.getTime() < weekEnd.getTime() - 30 * 60 * 1000;
});

/**
 * 月赛（ApexStage 10 决赛）赛程。
 *
 * 以前这里是硬编码「每月第四个周日 00:00-19:55」，但月赛实际按赛程表走：
 * ApexScheduleConf 里 stage=10 的记录带 date/endDate，决赛日就是 endDate，
 * lockTime 是竞猜锁盘时间（68400s = 19:00），助威实际截止是开赛前 5 分钟（19:55）。
 * 2026-11 的决赛是 11/29（当月第 5 个周日），旧规则只认 11/22，导致按钮点不了。
 */
const warGuessSchedule = computed(() => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`;
  return (
    Object.values(apexScheduleMap).find(
      (item) =>
        Number(item.stage) === 10 && String(item.endDate || "") === today,
    ) || null
  );
});

/** 兜底用的截止时刻（无赛程时）：19:55 */
const WAR_GUESS_DEFAULT_CLOSE = 19 * 3600 + 55 * 60;

/**
 * 助威截止时间（当天秒数）。
 * 游戏内倒计时显示到开赛前 5 分钟（fightTime 20:00 → 19:55 截止），
 * 不是 lockTime 19:00（那是竞猜锁盘时间）。
 */
const warGuessCloseSeconds = (schedule) => {
  const fight = Number(schedule?.fightTime);
  if (Number.isFinite(fight) && fight > 300) return fight - 300;
  return WAR_GUESS_DEFAULT_CLOSE;
};

/**
 * 今天是否本月最后一个周日。
 *
 * 玩家侧规则：月赛在「当月第四场周赛（每周六）结束后的那个周日」20:00 开打，
 * 也就是每月最后一个周日。赛程表偶尔滞后或录错（如 12 月的 endDate），
 * 这时按这条规则兜底，避免决赛日按钮点不了、白白错过 5 分钟窗口。
 * @param {Date} date 待判断日期
 * @returns {boolean} 是否本月最后一个周日
 */
const isLastSundayOfMonth = (date) => {
  if (date.getDay() !== 0) return false;
  const lastDayOfMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  return date.getDate() + 7 > lastDayOfMonth;
};

/** 下个月最后一个周日（用于提示文案） */
const nextLastSunday = () => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  while (d.getDay() !== 0) d.setDate(d.getDate() - 1);
  return d;
};

const isWarGuessActivityOpen = computed(() => {
  const now = new Date();
  const seconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const schedule = warGuessSchedule.value;
  // 1) 赛程表优先：今天的 endDate 就是决赛日
  if (schedule) return seconds < warGuessCloseSeconds(schedule);
  // 2) 赛程表没有今天的记录时，按「每月最后一个周日」兜底
  return isLastSundayOfMonth(now) && seconds < WAR_GUESS_DEFAULT_CLOSE;
});

const warGuessActivityTip = computed(() => {
  if (isWarGuessActivityOpen.value) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const schedule = warGuessSchedule.value;
  if (schedule) {
    const close = warGuessCloseSeconds(schedule);
    const hh = pad(Math.floor(close / 3600));
    const mm = pad(Math.floor((close % 3600) / 60));
    return `月赛助威已截止（${schedule.endDate} ${hh}:${mm}）`;
  }
  const now = new Date();
  if (isLastSundayOfMonth(now)) {
    return "月赛助威已截止（今天 19:55 截止，20:00 开赛）";
  }
  const today = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`;
  const next = Object.values(apexScheduleMap)
    .filter(
      (item) =>
        Number(item.stage) === 10 &&
        item.endDate &&
        String(item.endDate) > today,
    )
    .sort((a, b) => String(a.endDate).localeCompare(String(b.endDate)))[0];
  if (next) {
    const close = warGuessCloseSeconds(next);
    const hh = pad(Math.floor(close / 3600));
    const mm = pad(Math.floor((close % 3600) / 60));
    return `月赛助威仅在决赛日 ${next.endDate} ${hh}:${mm} 前开放`;
  }
  const d = nextLastSunday();
  return `月赛助威仅在每月最后一个周日（${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}）20:00 前开放`;
});

const selectedTokens = ref([]);

// =====================
// 与主线后台推关互斥 + 跨路由存续的运行状态
// 批量日常（手动或定时任务）在跑时，让后台推关暂停并断开连接，把游戏会话让出来；
// 批量任务结束后再恢复推关。
// 这些状态放在 batchRunState 模块里：页面切走被卸载后，批次仍在跑也不会丢进度、
// 回来还能看到日志，而且不会因为 isRunning 被重置而重复开跑。
// =====================
const isRunning = batchRunActive;
const shouldStop = batchShouldStop;
const tokenStatus = batchTokenStatus;
const scheduledExecDepth = batchScheduledDepth;
// 暂停/恢复推关的 watch 在 batchRunState 模块内注册（模块作用域不会被卸载）。

// =====================
// Token分组管理状态
// =====================
const showGroupManageModal = ref(false);

const selectedGroups = ref([]); // 选中的分组ID列表
const newGroupName = ref("");
const newGroupColor = ref("#1677ff");
const newGroupSelectedTokens = ref([]); // 新建分组时选中的Token ID列表
const editingGroupId = ref(null);
const editingGroupName = ref("");
const editingGroupColor = ref("");
const taskScheduleSelectedGroupIds = ref([]); // 定时任务中通过分组按钮选中的分组ID列表
const groupColors = [
  "#1677ff", // 蓝色
  "#52c41a", // 绿色
  "#faad14", // 橙色
  "#f5222d", // 红色
  "#722ed1", // 紫色
  "#13c2c2", // 青色
  "#eb2f96", // 粉色
  "#fa8c16", // 赤红色
];

// ======================
// War Guess Feature
// ======================
const showWarGuessModal = ref(false);
const warGuessList = ref([]);
const warGuessLoading = ref(false);
const warGuessCoin = ref(20);
const selectedWarGuessLegionId = ref(null);
/** 已保存的助威目标俱乐部名（定时任务日志用） */
const warGuessPlanName = ref("");

/**
 * 月赛助威计划：定时任务没有弹窗可选俱乐部，所以把「目标俱乐部 + 拍手器数量」
 * 存本地，定时任务直接复用这份计划。
 */
const WAR_GUESS_PLAN_KEY = "xyzw.warGuessPlan";
const loadWarGuessPlan = () => {
  try {
    const saved = localStorage.getItem(WAR_GUESS_PLAN_KEY);
    if (!saved) return;
    const plan = JSON.parse(saved);
    if (plan && plan.legionId) selectedWarGuessLegionId.value = plan.legionId;
    if (plan && Number(plan.coins) > 0) warGuessCoin.value = Number(plan.coins);
    if (plan && plan.legionName) warGuessPlanName.value = plan.legionName;
  } catch (error) {
    console.error("Failed to load war guess plan:", error);
  }
};
const saveWarGuessPlan = () => {
  try {
    if (!selectedWarGuessLegionId.value) return;
    const row = warGuessList.value.find(
      (item) => String(item.id) === String(selectedWarGuessLegionId.value),
    );
    const name = row?.name || warGuessPlanName.value || "";
    warGuessPlanName.value = name;
    localStorage.setItem(
      WAR_GUESS_PLAN_KEY,
      JSON.stringify({
        legionId: selectedWarGuessLegionId.value,
        legionName: name,
        coins: Number(warGuessCoin.value) || 1,
      }),
    );
  } catch (error) {
    console.error("Failed to save war guess plan:", error);
  }
};
watch([selectedWarGuessLegionId, warGuessCoin], saveWarGuessPlan);
loadWarGuessPlan();

const formatPower = (power) => {
  if (!power) return "0";
  if (power >= 100000000) {
    return `${(power / 100000000).toFixed(2)}亿`;
  }
  if (power >= 10000) {
    return `${(power / 10000).toFixed(2)}万`;
  }
  return power.toString();
};

const warGuessColumns = [
  {
    type: "selection",
    multiple: false,
  },
  { title: "ID", key: "id", width: 100 },
  {
    title: "头像",
    key: "logo",
    render(row) {
      return h("img", {
        src: row.logo,
        style: { width: "30px", height: "30px", borderRadius: "50%" },
      });
    },
    width: 60,
  },
  { title: "区服", key: "serverId", width: 80 },
  { title: "俱乐部", key: "name", width: 120 },
  {
    title: "战力",
    key: "power",
    render(row) {
      return formatPower(row.power);
    },
    width: 100,
  },
  { title: "红淬", key: "quenchNum" },
  { title: "已助威", key: "guessNum" },
  {
    title: "总热度",
    key: "totalNum",
    render(row) {
      return formatPower(row.totalNum || 0);
    },
    width: 100,
  },
];

const warGuessRowProps = (row) => {
  return {
    style: "cursor: pointer",
    onClick: () => {
      selectedWarGuessLegionId.value = row.id;
    },
  };
};

const openWarGuessModal = () => {
  showWarGuessModal.value = true;
  // Reset selection
  selectedWarGuessLegionId.value = null;
  warGuessList.value = [];

  // Auto fetch if tokens selected
  if (selectedTokens.value.length > 0) {
    fetchWarGuessRank();
  }
};

const fetchWarGuessRank = async () => {
  if (selectedTokens.value.length === 0) {
    message.warning("请先选择一个账号用于获取月赛助威数据");
    return;
  }

  const tokenId = selectedTokens.value[0];
  const token = tokens.value.find((t) => t.id === tokenId);

  warGuessLoading.value = true;
  try {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `正在使用 ${token.name} 获取月赛助威数据...`,
      type: "info",
    });

    // Ensure connection
    const status = tokenStore.getWebSocketStatus(tokenId);
    if (status !== "connected") {
      tokenStore.createWebSocketConnection(tokenId, token.token, token.wsUrl);
      await new Promise((r) => setTimeout(r, 2000)); // Wait for connection
    }

    // Fetch rank
    const res = await tokenStore.sendMessageWithPromise(
      tokenId,
      "warguess_getrank",
      { bfId: "" },
      5000,
    );

    if (res && res.list) {
      let list = [];
      if (Array.isArray(res.list)) {
        list = res.list;
      } else {
        list = Object.values(res.list);
      }

      // Sort by totalNum desc
      warGuessList.value = list
        .sort((a, b) => (b.totalNum || 0) - (a.totalNum || 0))
        .slice(0, 20);
    } else {
      message.warning("获取月赛助威数据为空");
    }
  } catch (error) {
    console.error("Fetch rank error:", error);
    message.error(`获取月赛助威数据失败: ${error.message}`);
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `获取月赛助威数据失败: ${error.message}`,
      type: "error",
    });
  } finally {
    warGuessLoading.value = false;
  }
};

const handleWarGuessCheer = async () => {
  if (!selectedWarGuessLegionId.value) {
    message.warning("请先选择一个俱乐部");
    return;
  }
  // Close modal
  showWarGuessModal.value = false;
  // Call the batch function
  saveWarGuessPlan();
  await batchWarGuessCheer(selectedWarGuessLegionId.value, warGuessCoin.value);
};

// ======================
// Batch Apply Legion Feature
// ======================
const showApplyLegionModal = ref(false);
const applyLegionTargetId = ref(null);
const applyLegionPreview = ref(null);
const applyLegionLoading = ref(false);
const applyLegionError = ref("");

const openApplyLegionModal = () => {
  showApplyLegionModal.value = true;
  applyLegionError.value = "";
  applyLegionPreview.value = null;
};

const fetchApplyLegionTargetInfo = async () => {
  if (selectedTokens.value.length === 0) {
    message.warning("请先选择一个账号用于查询俱乐部");
    return;
  }

  if (!applyLegionTargetId.value) {
    message.warning("请先输入俱乐部ID");
    return;
  }

  const tokenId = selectedTokens.value[0];
  const token = tokens.value.find((t) => t.id === tokenId);

  applyLegionLoading.value = true;
  applyLegionError.value = "";
  applyLegionPreview.value = null;

  try {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `正在使用 ${token.name} 查询俱乐部 ${applyLegionTargetId.value}...`,
      type: "info",
    });

    const status = tokenStore.getWebSocketStatus(tokenId);
    if (status !== "connected") {
      tokenStore.createWebSocketConnection(tokenId, token.token, token.wsUrl);
      await new Promise((r) => setTimeout(r, 2000));
    }

    applyLegionPreview.value = await queryLegionById(
      tokenId,
      applyLegionTargetId.value,
    );

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `已查询到目标俱乐部: ${applyLegionPreview.value.name} (${applyLegionPreview.value.id})`,
      type: "success",
    });
  } catch (error) {
    console.error("Fetch legion info error:", error);
    applyLegionError.value = error.message || "查询俱乐部失败";
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `查询俱乐部失败: ${applyLegionError.value}`,
      type: "error",
    });
    message.error(applyLegionError.value);
  } finally {
    applyLegionLoading.value = false;
  }
};

const handleBatchApplyLegion = async () => {
  if (!applyLegionPreview.value?.id) {
    message.warning("请先查询并确认目标俱乐部");
    return;
  }

  showApplyLegionModal.value = false;
  await batchApplyLegion(applyLegionPreview.value.id);
};

// Settings Modal State
const showSettingsModal = ref(false);
const currentSettingsTokenId = ref(null);
const currentSettingsTokenName = ref("");
const currentSettings = reactive({
  arenaFormation: 1,
  towerFormation: 1,
  bossFormation: 1,
  bossTimes: 2,
  claimBottle: true,
  payRecruit: true,
  openBox: true,
  arenaEnable: true,
  claimHangUp: true,
  claimEmail: true,
  blackMarketPurchase: true,
});

// Task Template State
const showTaskTemplateModal = ref(false);
const showApplyTemplateModal = ref(false);
const showTemplateManagerModal = ref(false);
const showAccountTemplateModal = ref(false);
const taskTemplates = ref([]);
const selectedTemplateId = ref(null);
const selectedTokensForApply = ref([]);
const currentTemplateName = ref("");
const currentTemplateId = ref(null); // 用于编辑现有模板
const currentTemplate = reactive({
  arenaFormation: 1,
  towerFormation: 1,
  bossFormation: 1,
  bossTimes: 2,
  claimBottle: true,
  payRecruit: true,
  openBox: true,
  arenaEnable: true,
  claimHangUp: true,
  claimEmail: true,
  blackMarketPurchase: true,
});

// Account Template References
const accountTemplateReferences = ref([]);
const filteredAccountTemplates = ref([]);
const selectedTemplateForFilter = ref(null);

// Computed for Apply Template
const isAllSelectedForApply = computed(() => {
  return (
    selectedTokensForApply.value.length === sortedTokens.value.length &&
    sortedTokens.value.length > 0
  );
});

const isIndeterminateForApply = computed(() => {
  return (
    selectedTokensForApply.value.length > 0 &&
    selectedTokensForApply.value.length < sortedTokens.value.length
  );
});

// Computed for Template Manager
const filteredTaskTemplates = computed(() => {
  return taskTemplates.value;
});

// Helper Modal State
const showHelperModal = ref(false);
const helperType = ref("box"); // 'box' | 'fish' | 'recruit'
const helperSettings = reactive({
  boxType: 2001,
  fishType: 1,
  count: 100,
  targetPoints: 1000,
});

/**
 * 「资源 → 按积分开箱」的目标积分是本机设置（与「批量操作设置」里的
 * targetBoxPoints 完全独立：后者只给定时任务用）。这里落 localStorage，
 * 避免刷新页面回落到默认 1000，导致周活动/一键执行用错目标。
 */
const loadHelperSettings = () => {
  try {
    const saved = localStorage.getItem("batchHelperSettings");
    if (!saved) return;
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === "object") Object.assign(helperSettings, parsed);
  } catch (error) {
    console.error("Failed to load helper settings:", error);
  }
};
const saveHelperSettings = () => {
  try {
    localStorage.setItem("batchHelperSettings", JSON.stringify(helperSettings));
  } catch (error) {
    console.error("Failed to save helper settings:", error);
  }
};

const helperModalTitle = computed(() => {
  const titles = {
    box: "批量开宝箱",
    fish: "批量钓鱼",
    recruit: "批量招募",
    pointsBox: "按积分开箱",
  };
  return titles[helperType.value] || "批量助手";
});

// Batch Settings State
const showBatchSettingsModal = ref(false);

const defaultDreamPurchaseList = [];
for (const merchantId in goldItemsConfig) {
  goldItemsConfig[merchantId].forEach((index) => {
    defaultDreamPurchaseList.push(`${merchantId}-${index}`);
  });
}

const createDefaultBlackMarketPurchaseList = () =>
  defaultBlackMarketPurchaseList.map((item) => ({ ...item }));

const blackMarketItemOptions = blackMarketItemCatalog.map((item) => ({
  label: `${item.label} (${item.itemId})`,
  value: item.itemId,
}));

const batchSettings = reactive({
  dreamPurchaseList: defaultDreamPurchaseList,
  blackMarketPurchaseList: createDefaultBlackMarketPurchaseList(),
  boxCount: 100,
  fishCount: 100,
  recruitCount: 100,
  cdkCodes: "",
  cdkPlatformType: "h5",
  defaultBoxType: 2001,
  defaultFishType: 1,
  targetBoxPoints: 1000,
  receiverId: "",
  password: "",
  tokenListColumns: 2,
  // 延迟配置（毫秒）
  commandDelay: 500, // 命令间延迟
  taskDelay: 500, // 任务间延迟
  actionDelay: 300, // 一般操作延迟（开箱、钓鱼、招募等）
  battleDelay: 500, // 战斗延迟（竞技场等）
  refreshDelay: 1000, // 刷新延迟
  longDelay: 3000, // 长延迟（功法赠送等）
  // 其他配置
  maxActive: 5,
  connectionTimeout: 10000,
  reconnectDelay: 1000,
  // 执行批量任务前强制关闭该账号的在线游戏窗口（游戏窗口优先让位给批量任务）
  closeOnlineGame: true,
  maxLogEntries: 1000,
  // 页面刷新配置
  enableRefresh: false,
  refreshInterval: 360, // 分钟
});

// Load batch settings from localStorage
const loadBatchSettings = () => {
  try {
    const saved = localStorage.getItem("batchSettings");
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.assign(batchSettings, parsed);
    }
    batchSettings.cdkCodes = batchSettings.cdkCodes || "";
    batchSettings.cdkPlatformType = batchSettings.cdkPlatformType || "h5";
    batchSettings.blackMarketPurchaseList = normalizeBlackMarketPurchaseList(
      batchSettings.blackMarketPurchaseList?.length
        ? batchSettings.blackMarketPurchaseList
        : createDefaultBlackMarketPurchaseList(),
    );
  } catch (error) {
    console.error("Failed to load batch settings:", error);
  }
};

// Save batch settings to localStorage
const saveBatchSettings = () => {
  try {
    localStorage.setItem("batchSettings", JSON.stringify(batchSettings));
    message.success("定时批量任务设置已保存");
    showBatchSettingsModal.value = false;
  } catch (error) {
    console.error("Failed to save batch settings:", error);
    message.error("保存设置失败");
  }
};

// Open batch settings modal
const openBatchSettings = () => {
  loadBatchSettings();
  showBatchSettingsModal.value = true;
};

// Load settings on component mount
loadBatchSettings();
loadHelperSettings();

// ======================
// Legacy Gift Feature
// ======================

// Legacy Gift Modal State
const showLegacyGiftModal = ref(false);
const recipientIdInput = ref("");
const recipientIdError = ref("");
const recipientInfo = ref(null);
const isQueryingRecipient = ref(false);
const giftQuantity = ref(10);
const securityPassword = ref(""); // 安全密码
// 头像加载状态
const isAvatarLoading = ref(false);
const avatarLoadError = ref(false);

// ======================
// Scheduled Tasks Feature
// ======================

// Scheduled Tasks State Management
const scheduledTasks = ref([]); // List of all scheduled tasks
const showTaskModal = ref(false); // Control the visibility of the add/edit task modal
const showTasksModal = ref(false); // Control the visibility of the tasks list modal
const showRedeemCodeModal = ref(false); // Control the visibility of the redeem code modal
const editingTask = ref(null); // Currently editing task
const taskForm = reactive({
  name: "", // Task name
  runType: "daily", // 'daily' or 'cron'
  runTime: null, // Daily run time (HH:mm format)
  cronExpression: "", // Cron expression for complex scheduling
  selectedTokens: [], // Selected token IDs
  selectedTasks: [], // Selected task function names
  legionApplyTargetId: null, // Target legion for batchApplyLegion
  enabled: true, // Whether the task is enabled
});

// 任务分组定义
const taskGroupDefinitions = [
  {
    name: "daily",
    label: "日常",
    tasks: [
      "startBatch",
      "claimHangUpRewards",
      "batchAddHangUpTime",
      "resetBottles",
      "batchlingguanzi",
      "batchclubsign",
      "batchApplyLegion",
      "batchStudy",
      "batcharenafight",
      "batchCampChallenge",
      "batchCampChallengePet",
      "batchCampClaimTasks",
      "store_syncpurchaseconfig",
      "store_purchase",
      "collection_claimfreereward",
      "batchGenieSweep",
      "batchXuanwuBlessing",
    ],
  },
  {
    name: "dungeon",
    label: "副本",
    tasks: [
      "climbTower",
      "batchmengjing",
      "batchDreamPush",
      "skinChallenge",
      "batchClaimPeachTasks",
      "batchBuyDreamItems",
    ],
  },
  {
    name: "weirdTower",
    label: "怪异塔",
    tasks: [
      "climbWeirdTower",
      "batchUseItems",
      "batchMergeItems",
      "batchUseAndMergeItems",
      "batchClaimFreeEnergy",
    ],
  },
  {
    name: "event",
    label: "赛事",
    tasks: [
      "batchAppointPkRoom",
      "batchApexGuess",
      "batchApexClaimTasks",
      "batchApexVote",
    ],
  },
  {
    name: "resource",
    label: "资源",
    tasks: [
      "batchOpenBox",
      "batchOpenBoxByPoints",
      "batchOpenPurpleShards",
      "batchOpenOrangeShards",
      "batchOpenRedShards",
      "batchClaimBoxPointReward",
      "batchClaimAchievement",
      "batchClaimMail",
      "batchFish",
      "batchRecruit",
      "batchRedeemCodes",
      "legion_storebuygoods",
    ],
  },
  {
    name: "legacy",
    label: "功法",
    tasks: ["batchLegacyClaim", "batchLegacyGiftSendEnhanced"],
  },
  {
    name: "monthly",
    label: "月度",
    tasks: ["batchTopUpFish", "batchTopUpArena", "batchWarGuessCheer"],
  },
  {
    name: "detect",
    label: "检测",
    tasks: ["batchCheckHallVassal"],
  },
];

// 计算属性，根据 taskGroupDefinitions 将 availableTasks 分组
const groupedAvailableTasks = computed(() => {
  const groups = {};
  taskGroupDefinitions.forEach((group) => {
    groups[group.name] = availableTasks.filter((task) =>
      group.tasks.includes(task.value),
    );
  });

  // 处理未分组的任务
  const groupedTaskValues = taskGroupDefinitions.flatMap((g) => g.tasks);
  const otherTasks = availableTasks.filter(
    (task) => !groupedTaskValues.includes(task.value),
  );
  if (otherTasks.length > 0) {
    groups.other = otherTasks;
  }

  return groups;
});

// Cron表达式解析相关变量
const cronValidation = ref({ valid: true, message: "" });
const cronNextRuns = ref([]);

// ======================
// Scheduled Tasks Storage
// ======================

// Track executing tasks for UI loading state
const executingTaskIds = ref([]);

// Manual execute task
const manualExecuteTask = async (task) => {
  if (executingTaskIds.value.includes(task.id)) return;

  // Reset stop flag if not running, to allow manual execution
  if (!isRunning.value && shouldStop.value) {
    shouldStop.value = false;
  }

  executingTaskIds.value.push(task.id);
  try {
    message.info(`开始执行任务: ${task.name}`);
    await executeScheduledTask(task, { manual: true });
    message.success(`任务 ${task.name} 执行完成`);
  } catch (e) {
    console.error(`执行任务 ${task.name} 失败:`, e);
    message.error(`任务 ${task.name} 执行失败`);
  } finally {
    executingTaskIds.value = executingTaskIds.value.filter(
      (id) => id !== task.id,
    );
  }
};

// Load scheduled tasks from localStorage
const loadScheduledTasks = () => {
  try {
    const saved = localStorage.getItem("scheduledTasks");

    if (saved) {
      const parsed = JSON.parse(saved);

      // Ensure we have an array
      scheduledTasks.value = Array.isArray(parsed) ? parsed : [];
    } else {
      scheduledTasks.value = [];
    }
  } catch (error) {
    console.error("Failed to load scheduled tasks:", error);
    scheduledTasks.value = [];
  }
};

// Save scheduled tasks to localStorage
const saveScheduledTasks = () => {
  try {
    const dataToSave = JSON.stringify(scheduledTasks.value);

    localStorage.setItem("scheduledTasks", dataToSave);
    // Verify save was successful
    localStorage.getItem("scheduledTasks");
  } catch (error) {
    console.error("Failed to save scheduled tasks:", error);
  }
};

// Open task modal for adding new task
const openTaskModal = () => {
  editingTask.value = null;
  Object.assign(taskForm, {
    name: "",
    runType: "daily",
    runTime: undefined,
    cronExpression: "",
    selectedTokens: [],
    selectedTasks: [],
    legionApplyTargetId: null,
    enabled: true,
  });
  taskScheduleSelectedGroupIds.value = [];
  showTaskModal.value = true;
};

// Edit existing task
const editTask = (task) => {
  editingTask.value = task;
  const taskData = { ...task };
  if (
    task.runType === "daily" &&
    task.runTime &&
    typeof task.runTime === "string"
  ) {
    const [hours, minutes] = task.runTime.split(":").map(Number);
    const now = new Date();
    taskData.runTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
    );
  }
  Object.assign(taskForm, {
    name: "",
    runType: "daily",
    runTime: undefined,
    cronExpression: "",
    selectedTokens: [],
    selectedTasks: [],
    legionApplyTargetId: null,
    enabled: true,
  });
  Object.assign(taskForm, taskData);
  taskScheduleSelectedGroupIds.value = [];
  showTaskModal.value = true;
};

// 注: validateCronExpression 已从 @/utils/batch 导入

// Parse cron expression and calculate next execution times
const parseCronExpression = (expression) => {
  // Validate the expression first
  const validation = validateCronExpression(expression);
  cronValidation.value = validation;

  if (!validation.valid) {
    cronNextRuns.value = [];
    return;
  }

  // Parse the expression and calculate next runs
  const cronParts = expression.split(" ").filter(Boolean);
  const [minuteField, hourField, dayOfMonthField, monthField, dayOfWeekField] =
    cronParts;

  // Calculate next 5 execution times
  const nextRuns = calculateNextRuns(
    minuteField,
    hourField,
    dayOfMonthField,
    monthField,
    dayOfWeekField,
    5,
  );
  cronNextRuns.value = nextRuns;
};

// 注: calculateNextRuns 已从 @/utils/batch 导入

// Save task (create or update)
const saveTask = () => {
  if (!taskForm.name) {
    message.warning("请输入任务名称");
    return;
  }

  if (taskForm.runType === "daily" && !taskForm.runTime) {
    message.warning("请选择运行时间");
    return;
  }

  if (taskForm.runType === "cron") {
    if (!taskForm.cronExpression) {
      message.warning("请输入Cron表达式");
      return;
    }

    // Validate cron expression
    const validation = validateCronExpression(taskForm.cronExpression);
    if (!validation.valid) {
      message.warning(validation.message);
      return;
    }
  }

  if (taskForm.selectedTokens.length === 0) {
    message.warning("请选择至少一个账号");
    return;
  }

  if (taskForm.selectedTasks.length === 0) {
    message.warning("请选择至少一个任务");
    return;
  }

  if (
    taskForm.selectedTasks.includes("batchApplyLegion") &&
    !Number(taskForm.legionApplyTargetId)
  ) {
    message.warning("请为批量申请俱乐部任务填写目标俱乐部ID");
    return;
  }

  // Format runTime as string for storage
  let formattedRunTime = null;
  if (taskForm.runType === "daily" && taskForm.runTime) {
    const time = new Date(taskForm.runTime);
    formattedRunTime = time.toLocaleTimeString("zh-CN", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const taskData = {
    id: editingTask.value?.id || `task_${Date.now()}`,
    name: taskForm.name,
    runType: taskForm.runType,
    runTime: formattedRunTime,
    cronExpression: taskForm.runType === "cron" ? taskForm.cronExpression : "",
    selectedTokens: [...taskForm.selectedTokens],
    selectedTasks: [...taskForm.selectedTasks],
    legionApplyTargetId: Number(taskForm.legionApplyTargetId || 0) || null,
    enabled: taskForm.enabled,
  };

  const isNew = !editingTask.value;

  if (editingTask.value) {
    // Update existing task
    const index = scheduledTasks.value.findIndex(
      (t) => t.id === editingTask.value.id,
    );
    if (index !== -1) {
      scheduledTasks.value[index] = taskData;
    }
  } else {
    // Add new task
    scheduledTasks.value.push(taskData);
  }

  saveScheduledTasks();

  // Add log entry for task save
  addTaskSaveLog(taskData, isNew, addLog);

  showTaskModal.value = false;
  message.success("定时任务已保存");
};

// Delete task
const deleteTask = (taskId) => {
  const task = scheduledTasks.value.find((t) => t.id === taskId);
  if (task) {
    scheduledTasks.value = scheduledTasks.value.filter((t) => t.id !== taskId);
    saveScheduledTasks();
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务 ${task.name} 已删除 ===`,
      type: "info",
    });
    message.success("定时任务已删除");
  }
};

// Toggle task enabled state
const toggleTaskEnabled = (taskId, enabled) => {
  const task = scheduledTasks.value.find((t) => t.id === taskId);
  if (task) {
    task.enabled = enabled;
    saveScheduledTasks();
    message.success(`定时任务已${enabled ? "启用" : "禁用"}`);
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务 ${task.name} 已${enabled ? "启用" : "禁用"} ===`,
      type: "info",
    });
  }
};

// 注: addTaskSaveLog 已从 @/utils/batch 导入，调用时需传入 addLog

// Reset run type related fields
const resetRunType = () => {
  if (taskForm.runType === "daily") {
    taskForm.cronExpression = "";
  } else {
    taskForm.runTime = undefined;
  }
};

// Select all tokens
const selectAllTokens = () => {
  taskForm.selectedTokens = tokens.value.map((token) => token.id);
};

// Deselect all tokens
const deselectAllTokens = () => {
  taskForm.selectedTokens = [];
};

// Select all tasks
const selectAllTasks = () => {
  taskForm.selectedTasks = availableTasks.map((task) => task.value);
};

// Deselect all tasks
const deselectAllTasks = () => {
  taskForm.selectedTasks = [];
};

// ======================
// Import/Export Config
// ======================

// Export all tokens and scheduled tasks configuration
const exportConfig = async () => {
  try {
    // Get all valid token IDs
    const validTokenIds = new Set(tokens.value.map((t) => t.id));

    // Filter scheduled tasks: remove invalid token IDs from selectedTokens
    const filteredScheduledTasks = scheduledTasks.value
      .map((task) => ({
        ...task,
        selectedTokens:
          task.selectedTokens?.filter((tokenId) =>
            validTokenIds.has(tokenId),
          ) || [],
      }))
      .filter((task) => task.selectedTokens.length > 0); // Remove tasks with no valid tokens

    // Gather token settings
    const tokenSettings = [];
    tokens.value.forEach((token) => {
      const settings = localStorage.getItem(`daily-settings:${token.id}`);
      if (settings) {
        try {
          tokenSettings.push({
            tokenId: token.id,
            settings: JSON.parse(settings),
          });
        } catch (e) {
          console.warn(`Failed to parse settings for token ${token.id}`, e);
        }
      }
    });

    // 带上 combUser / 角色信息（刷新 token 要用），并把 IndexedDB 里的 BIN 内嵌进来，
    // 这样换设备导入后还能直接刷新，不必重新扫码/BIN 获取
    const tokensWithBins = await attachTokenBins(
      tokens.value.map((t) => ({
        id: t.id,
        name: t.name,
        token: t.token,
        server: t.server,
        wsUrl: t.wsUrl,
        remark: t.remark,
        importMethod: t.importMethod,
        sourceUrl: t.sourceUrl,
        combUser: t.combUser || null,
        serverId: t.serverId ?? null,
        roleId: t.roleId ?? null,
        roleIndex: t.roleIndex ?? null,
        avatar: t.avatar || "",
        upgradedToPermanent: true,
        upgradedAt: t.upgradedAt,
        updatedAt: t.updatedAt,
      })),
    );

    const exportData = {
      version: "1.1",
      exportTime: new Date().toISOString(),
      tokens: tokensWithBins,
      scheduledTasks: filteredScheduledTasks,
      batchSettings: {
        boxCount: batchSettings.boxCount,
        fishCount: batchSettings.fishCount,
        recruitCount: batchSettings.recruitCount,
        defaultBoxType: batchSettings.defaultBoxType,
        defaultFishType: batchSettings.defaultFishType,
        blackMarketPurchaseList: batchSettings.blackMarketPurchaseList,
        commandDelay: batchSettings.commandDelay,
        taskDelay: batchSettings.taskDelay,
        actionDelay: batchSettings.actionDelay,
        battleDelay: batchSettings.battleDelay,
        refreshDelay: batchSettings.refreshDelay,
        longDelay: batchSettings.longDelay,
        maxActive: batchSettings.maxActive,
        tokenListColumns: batchSettings.tokenListColumns,
      },
      tokenSettings,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `xyzw_config_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    const binCount = tokensWithBins.filter((t) => t.bin).length;
    message.success(
      `导出成功: ${exportData.tokens.length} 个账号${
        binCount ? `（含 ${binCount} 份 BIN）` : ""
      }, ${exportData.scheduledTasks.length} 个定时任务`,
    );
  } catch (error) {
    console.error("Export failed:", error);
    message.error(`导出失败: ${error.message}`);
  }
};

// Import tokens and scheduled tasks configuration
const configActionOptions = [
  { label: "导出配置", key: "export" },
  { label: "导入配置", key: "import" },
];
const configFileInput = ref(null);

/** 「其他配置」下拉：导出直接执行，导入走隐藏的 file input */
const handleConfigAction = (key) => {
  if (key === "export") exportConfig();
  else if (key === "import") configFileInput.value?.click();
};

const onConfigFileChange = async (event) => {
  const file = event.target.files?.[0];
  // 清空，保证同一个文件再选一次也能触发
  event.target.value = "";
  if (!file) return;
  await importConfig({ file });
};

const importConfig = async ({ file }) => {
  try {
    // 触发来源有两个：隐藏 input 给的是原生 File，n-upload 给的是 UploadFile（包了 .file）
    const rawFile = file?.file ?? file;
    if (!rawFile) {
      message.error("没有读取到文件");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target.result);

        // Validate structure
        if (
          !importData.version ||
          !importData.tokens ||
          !importData.scheduledTasks
        ) {
          message.error("无效的配置文件格式");
          return;
        }

        let importedTokens = 0;
        let importedTasks = 0;

        // Import tokens
        if (Array.isArray(importData.tokens)) {
          // 先把文件里内嵌的 BIN 写回 IndexedDB，否则导入后点「刷新」会提示缺少 BIN
          restoreTokenBins(importData.tokens).catch(() => {});

          importData.tokens.forEach((token) => {
            // Check if token already exists
            const exists = gameTokens.value.some(
              (t) => t.token === token.token || t.id === token.id,
            );
            if (!exists && token.token) {
              // Add new token directly to gameTokens (useLocalStorage)
              gameTokens.value.push({
                id:
                  token.id ||
                  `token_${Date.now()}${Math.random().toString(36).slice(2)}`,
                name: token.name || "",
                token: token.token,
                server: token.server || "",
                wsUrl: token.wsUrl || null,
                remark: token.remark || "",
                // 保留原始导入方式，刷新时要按它选分支
                importMethod: token.importMethod || "import",
                sourceUrl: token.sourceUrl || null,
                // 刷新 token 需要的字段
                combUser: token.combUser || null,
                serverId: token.serverId ?? null,
                roleId: token.roleId ?? null,
                roleIndex: token.roleIndex ?? null,
                avatar: token.avatar || "",
                upgradedToPermanent: true,
                upgradedAt: token.upgradedAt || null,
                updatedAt: token.updatedAt || new Date().toISOString(),
                createdAt: new Date().toISOString(),
                lastUsed: new Date().toISOString(),
              });
              importedTokens++;
            }
          });
        }

        // Import scheduled tasks
        if (Array.isArray(importData.scheduledTasks)) {
          importData.scheduledTasks.forEach((task) => {
            // Check if task already exists
            const exists = scheduledTasks.value.some((t) => t.id === task.id);
            if (!exists && task.id) {
              scheduledTasks.value.push(task);
              importedTasks++;
            }
          });
          saveScheduledTasks();
        }

        // Import batch settings if provided
        if (importData.batchSettings) {
          Object.assign(batchSettings, importData.batchSettings);
          batchSettings.blackMarketPurchaseList =
            normalizeBlackMarketPurchaseList(
              batchSettings.blackMarketPurchaseList?.length
                ? batchSettings.blackMarketPurchaseList
                : createDefaultBlackMarketPurchaseList(),
            );
          saveBatchSettings();
        }

        // Import token settings
        if (Array.isArray(importData.tokenSettings)) {
          importData.tokenSettings.forEach((item) => {
            if (item.tokenId && item.settings) {
              localStorage.setItem(
                `daily-settings:${item.tokenId}`,
                JSON.stringify(item.settings),
              );
            }
          });
        }

        message.success(
          `导入成功: ${importedTokens} 个新账号, ${importedTasks} 个新定时任务`,
        );
      } catch (parseError) {
        console.error("Parse error:", parseError);
        message.error("解析配置文件失败");
      }
    };
    reader.readAsText(rawFile);
  } catch (error) {
    console.error("Import failed:", error);
    message.error(`导入失败: ${error.message}`);
  }
};

// ======================
// Scheduled Tasks Countdown
// ======================

// 注: parseCronField, calculateNextExecutionTime, formatTimeDifference 已从 @/utils/batch 导入

// Task countdowns ref
const taskCountdowns = ref({});
const nextExecutionTimes = ref({});

// Update countdowns for all tasks
const updateCountdowns = () => {
  const now = Date.now();

  scheduledTasks.value.forEach((task) => {
    if (!task.enabled) {
      // Clear countdown for disabled tasks
      delete taskCountdowns.value[task.id];
      return;
    }

    if (
      !nextExecutionTimes.value[task.id] ||
      nextExecutionTimes.value[task.id] <= now
    ) {
      // Calculate next execution time if not set or passed
      nextExecutionTimes.value[task.id] = calculateNextExecutionTime(task);
    }

    if (nextExecutionTimes.value[task.id]) {
      const timeDiff = nextExecutionTimes.value[task.id] - now;
      taskCountdowns.value[task.id] = {
        remainingTime: Math.max(0, timeDiff),
        formatted: formatTimeDifference(Math.max(0, timeDiff)),
        isNearExecution: timeDiff < 5 * 60 * 1000, // Less than 5 minutes
      };
    }
  });
};

// 计算最短倒计时任务
const shortestCountdownTask = computed(() => {
  if (scheduledTasks.value.length === 0) return null;

  let shortestTask = null;
  let shortestTime = Infinity;

  // 遍历所有任务，找到倒计时最短的任务
  scheduledTasks.value.forEach((task) => {
    if (!task.enabled) return;

    const countdown = taskCountdowns.value[task.id];
    if (countdown && countdown.remainingTime < shortestTime) {
      shortestTime = countdown.remainingTime;
      shortestTask = {
        task,
        countdown,
      };
    }
  });

  return shortestTask;
});

// Start countdown interval
let countdownInterval = null;

const startCountdown = () => {
  // Clear any existing interval
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  // Update countdowns immediately
  updateCountdowns();

  // Update countdowns every second
  countdownInterval = setInterval(updateCountdowns, 1000);
};

// ======================
// Scheduled Tasks Scheduler
// ======================

// Initialize scheduled tasks from localStorage
loadScheduledTasks();

// Watch for changes to scheduledTasks for debugging
watch(
  scheduledTasks,
  () => {
    // Reset countdowns when tasks change
    nextExecutionTimes.value = {};
    taskCountdowns.value = {};
    updateCountdowns();
  },
  { deep: true },
);

// 修复TimePicker的"Invalid time value"错误：确保runTime的初始值不是null
watch(
  () => showTaskModal.value,
  (isVisible) => {
    if (isVisible && !taskForm.runTime) {
      // 当模态框显示且runTime为null时，将其设置为undefined
      taskForm.runTime = undefined;
    }
  },
);

// Task scheduler variables - moved to component level scope
const intervalId = ref(null);
let lastTaskExecution = null;
let healthCheckInterval = null;
const pageLoadTime = Date.now();

// Health check for the scheduler
const healthCheck = () => {
  // If interval is not running, restart it
  if (!intervalId.value) {
    console.error(
      `[${new Date().toISOString()}] Task scheduler interval is not running, restarting...`,
    );
    startScheduler();
  }

  // Add a safety mechanism to prevent isRunning from being stuck
  if (isRunning.value) {
    const now = Date.now();
    const tenMinutesAgo = now - 10 * 60 * 1000; // 10 minutes ago
    if (lastTaskExecution && lastTaskExecution < tenMinutesAgo) {
      console.error(
        `[${new Date().toISOString()}] isRunning has been true for more than 10 minutes, resetting to false`,
      );
      isRunning.value = false;
      addLog({
        time: new Date().toLocaleTimeString(),
        message: "=== 检测到任务执行超时，已重置isRunning状态 ===",
        type: "warning",
      });
    }
  }

  // Check for page refresh
  if (batchSettings.enableRefresh && batchSettings.refreshInterval > 0) {
    const elapsedMinutes = (Date.now() - pageLoadTime) / 1000 / 60;
    if (elapsedMinutes >= batchSettings.refreshInterval) {
      if (!isRunning.value) {
        console.log(
          `[${new Date().toISOString()}] Refreshing page as scheduled (Interval: ${batchSettings.refreshInterval}m, Elapsed: ${elapsedMinutes.toFixed(1)}m)`,
        );
        window.location.reload();
      } else {
        console.log(
          `[${new Date().toISOString()}] Scheduled refresh postponed due to running task`,
        );
      }
    }
  }
};

// Start the scheduler
const startScheduler = () => {
  // Clear any existing interval first
  if (intervalId.value) {
    clearInterval(intervalId.value);
  }

  // Check every 10 seconds instead of 60 seconds for more timely task execution
  intervalId.value = setInterval(() => {
    try {
      const now = new Date();
      const currentTime = now.toLocaleTimeString("zh-CN", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      // Don't skip all tasks if isRunning is true, just skip individual task execution if already running
      const tasksToRun = scheduledTasks.value.filter((task) => task.enabled);

      if (tasksToRun.length === 0) {
        return;
      }

      tasksToRun.forEach((task) => {
        let shouldRun = false;

        if (task.runType === "daily") {
          // Check if current time matches the scheduled time
          const taskTime = task.runTime;
          const nowTime = now.toLocaleTimeString("zh-CN", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
          });
          shouldRun = nowTime === taskTime;
        } else if (task.runType === "cron") {
          // Improved cron expression parsing using shared utility
          try {
            shouldRun = matchesCronExpression(task.cronExpression, now);
          } catch (error) {
            console.error(
              `[${new Date().toISOString()}] Error parsing cron expression ${task.cronExpression}:`,
              error,
            );
            addLog({
              time: currentTime,
              message: `=== 解析定时任务 ${task.name} 的Cron表达式失败: ${error.message} ===`,
              type: "error",
            });
            return;
          }
        }

        if (shouldRun) {
          // Check if the task was already executed in the last minute to avoid duplicate execution
          const taskExecutionKey = `${task.id}_${now.getDate()}_${now.getHours()}_${now.getMinutes()}`;
          const lastExecutionKey = localStorage.getItem(
            `lastTaskExecution_${task.id}`,
          );

          if (lastExecutionKey !== taskExecutionKey) {
            // Update last execution time
            localStorage.setItem(
              `lastTaskExecution_${task.id}`,
              taskExecutionKey,
            );

            // Execute the task（串行排队，避免多轮任务抢同一批账号）
            lastTaskExecution = Date.now();
            enqueueScheduledTask(task);
          } else {
            // Only log once per minute to avoid spamming logs
            // But since we check every 10s, this might log multiple times if we don't track logged state
            // For now, we can skip logging "already executed" to keep logs clean
          }
        }
      });
    } catch (error) {
      console.error(
        `[${new Date().toISOString()}] Error in task scheduler:`,
        error,
      );
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 定时任务调度服务发生错误: ${error.message} ===`,
        type: "error",
      });
    }
  }, 10000); // Check every 10 seconds
};

// Token刷新等待处理函数
const handleTokenRefreshWaiting = (data) => {
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `Token刷新限流等待中，预计等待 ${data.waitSeconds} 秒（队列: ${data.queueSize}）`,
    type: "warning",
  });
};

// Debug: Log initial state when component mounts
onMounted(() => {
  // 页面切走会卸载组件，但批次可能还在跑：先判断是否有"卡住的旧批次"（超过 15 分钟没有任何日志）
  if (releaseStaleBatchRun()) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "检测到上一轮批量任务已无响应，已放行（可重新开始）",
      type: "warning",
    });
  } else if (isRunning.value || scheduledExecDepth.value > 0) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "批量任务仍在运行中（离开页面不会中断），请等待本轮结束后再开始新批次",
      type: "warning",
    });
  }

  // Start the task scheduler after all functions are initialized
  scheduleTaskExecution();
  // Start countdown timer
  startCountdown();
  loadTaskTemplates();
  // 监听Token刷新等待事件
  $emit.on("token:refresh:waiting", handleTokenRefreshWaiting);

  // 仲裁器日志接入页面日志区（定时任务抢占、手动任务让位/恢复都在这里留痕）
  taskArbiter.setLogger(({ message, type }) => {
    addLog({
      time: new Date().toLocaleTimeString(),
      message,
      type: type || "info",
    });
  });

  // 统一请求保护：限流退避 + 断线重连，对页面上所有批量任务生效
  installRequestGuard();

  // 诊断：URL 带 ?diag=concurrency 时自动跑「并发数压测」（正常使用不带该参数不受影响）
  try {
    const qs = window.location.search || `?${(window.location.hash.split("?")[1] || "")}`;
    if (new URLSearchParams(qs).get("diag") === "concurrency") {
      setTimeout(() => {
        runConcurrencyDiagnostic({ tokenStore, onLog: addLog }).catch((err) => {
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `并发自测异常：${err?.message || err}`,
            type: "error",
          });
        });
      }, 2000);
    }
  } catch {
    /* 忽略诊断参数解析失败 */
  }
});

// Cleanup countdown interval on unmount
onBeforeUnmount(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  // 移除Token刷新等待事件监听
  $emit.off("token:refresh:waiting", handleTokenRefreshWaiting);

  // Cleanup task scheduler intervals
  if (intervalId.value) {
    clearInterval(intervalId.value);
    intervalId.value = null;
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "=== 定时任务调度服务已停止 ===",
      type: "info",
    });
  }

  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
    healthCheckInterval = null;
  }
});

// Task scheduler - ensure it runs properly
const scheduleTaskExecution = () => {
  // Log the start of the scheduler
  addLog({
    time: new Date().toLocaleTimeString(),
    message: "=== 定时任务调度服务已启动 ===",
    type: "info",
  });

  // Start the scheduler
  startScheduler();

  // Health check every 5 minutes instead of 1 hour for more frequent safety checks
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
  }
  healthCheckInterval = setInterval(healthCheck, 5 * 60 * 1000);

  // Initial health check
  healthCheck();
};

/** Resolve a configured task without evaluating user-controlled source code.
 * @param {string} taskName Stored task identifier.
 * @returns {Function|undefined} The registered task, or undefined for unknown names.
 */
function getScheduledTask(taskName) {
  const tasks = {
    startBatch: startBatchCore,
    batchAppointPkRoom,
    batchApexGuess,
    batchApexClaimTasks,
    batchApexVote,
    batchNightmareReward,
    batchStarChallengeReward,
    batchActivityAll,
    batchWeeklyAll,
    batchJianghuShop,
    batchGoldShopFree,
    batchWeeklyFreeShop,
    batchActivityDrawAll,
    claimHangUpRewards,
    batchAddHangUpTime,
    resetBottles,
    batchlingguanzi,
    climbTower,
    climbWeirdTower,
    batchStudy,
    batchOpenBox,
    batchOpenBoxByPoints,
    batchOpenPurpleShards,
    batchOpenOrangeShards,
    batchOpenRedShards,
    batchClaimBoxPointReward,
    batchClaimAchievement,
    batchClaimMail,
    batchFish,
    batchRecruit,
    batchRedeemCodes,
    batchmengjing,
    batchDreamPush,
    batchclubsign,
    batchCampChallenge,
    batchCampChallengePet,
    batchCampClaimTasks,
    batchApplyLegion,
    batchWarGuessCheer,
    batcharenafight,
    batchTopUpFish,
    batchTopUpArena,
    batchClaimFreeEnergy,
    skinChallenge,
    legion_storebuygoods,
    store_syncpurchaseconfig,
    store_purchase,
    store_purchaseByPlan,
    collection_claimfreereward,
    batchLegacyClaim,
    batchLegacyGiftSendEnhanced,
    batchUseItems,
    batchMergeItems,
    batchUseAndMergeItems,
    batchClaimPeachTasks,
    batchGenieSweep,
    batchBuyDreamItems,
    batchXuanwuBlessing,
    batchCheckHallVassal,
  };
  if (!Object.hasOwn(tasks, taskName)) return undefined;
  // 定时任务走原始函数，避免被「给定时任务让位」的判断挡住自己
  return rawBatchTasks[taskName] || tasks[taskName];
}

// Verify task dependencies - 只验证基础依赖，WebSocket连接由具体任务函数处理
const verifyTaskDependencies = async (task) => {
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `=== 开始验证定时任务 ${task.name} 的依赖 ===`,
    type: "info",
  });

  // Verify localStorage is available
  try {
    localStorage.setItem("test", "test");
    localStorage.removeItem("test");
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "✅ localStorage可用",
      type: "info",
    });
  } catch (error) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `❌ localStorage不可用: ${error.message}`,
      type: "error",
    });
    return false;
  }

  // Verify token store is available
  if (!tokenStore || !tokenStore.gameTokens) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "❌ Token存储不可用",
      type: "error",
    });
    return false;
  }

  // Verify task functions exist
  for (const taskName of task.selectedTasks) {
    const taskFunction = getScheduledTask(taskName);
    if (typeof taskFunction !== "function") {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `❌ 任务函数不存在: ${taskName}`,
        type: "error",
      });
      return false;
    }
  }

  if (
    task.selectedTasks.includes("batchApplyLegion") &&
    !Number(task.legionApplyTargetId)
  ) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务 ${task.name} 缺少目标俱乐部ID ===`,
      type: "error",
    });
    return false;
  }

  // 月赛助威定时任务默认由任务内部「按总热度最高自动选俱乐部」，
  // 所以不再强制要求先保存计划；只在校验到拍手器数量缺失时提示。
  if (
    task.selectedTasks.includes("batchWarGuessCheer") &&
    !(Number(warGuessCoin.value) > 0)
  ) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务 ${task.name} 的月赛助威拍手器数量无效（${warGuessCoin.value}），请先在「月赛助威」弹窗里设置 ===`,
      type: "error",
    });
    return false;
  }

  // 直接使用所有选中的token，WebSocket连接由具体任务函数内部管理
  // ensureConnection函数会自动处理并行连接和连接池管理
  const connectedTokens = task.selectedTokens.map((tokenId) => {
    const tokenName =
      tokenStore.gameTokens.find((t) => t.id === tokenId)?.name || tokenId;
    return { id: tokenId, name: tokenName };
  });

  // Log connection status
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `✅ 将使用 ${connectedTokens.length} 个账号执行任务`,
    type: "info",
  });

  // Store connected tokens for execution
  task.connectedTokens = connectedTokens.map((t) => t.id);

  addLog({
    time: new Date().toLocaleTimeString(),
    message: `=== 定时任务 ${task.name} 的依赖验证通过，将执行 ${connectedTokens.length} 个账号 ===`,
    type: "success",
  });
  return true;
};

// Execute a scheduled task with dependency verification
const executeScheduledTask = async (task, options = {}) => {
  // 定时任务优先：整轮执行期间，手动批量任务在任务边界让位。
  // 手动点「立即执行」不算定时任务，先让位给别人再跑。
  const isManualRun = options.manual === true;
  if (isManualRun) {
    await taskArbiter.checkpoint(`等待执行任务 ${task.name}`);
  } else {
    await taskArbiter.beginScheduled(task.name);
  }
  scheduledExecDepth.value += 1;
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `=== 开始执行定时任务: ${task.name} ===`,
    type: "info",
  });

  try {
    // Verify dependencies before executing task
    const dependenciesValid = await verifyTaskDependencies(task);
    if (!dependenciesValid) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 定时任务 ${task.name} 依赖验证失败，取消执行 ===`,
        type: "error",
      });
      return;
    }

    // Filter out tokens that don't exist in current tokens.value
    const availableTokens = (
      task.connectedTokens || task.selectedTokens
    ).filter((tokenId) => {
      return tokens.value.some((t) => t.id === tokenId);
    });

    const missingTokens = (task.connectedTokens || task.selectedTokens).filter(
      (tokenId) => {
        return !tokens.value.some((t) => t.id === tokenId);
      },
    );

    if (missingTokens.length > 0) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `⚠️  跳过不存在的Token: ${missingTokens.join(", ")}`,
        type: "warning",
      });
    }

    if (availableTokens.length === 0) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 定时任务 ${task.name} 没有可用的Token，取消执行 ===`,
        type: "error",
      });
      return;
    }

    // Always use the latest selectedTokens from the task that exist in current tokens.value
    selectedTokens.value = [...availableTokens];

    // 定时任务优先于推关：让推关退出并等旧会话过期，避免第一批建链被判重复登录
    await ensurePushingPaused(batchSettings.pushingCooldown ?? 6000);

    // 定时任务优先于在线游戏：先把这些账号的游戏窗口关掉
    await closeOnlineGamesForRun(availableTokens, `定时任务 ${task.name}`);

    // Task types share account connections and run state; account-level concurrency stays inside each task.
    for (const taskName of task.selectedTasks) {
      if (shouldStop.value) break;


      if (
        ["batchmengjing", "batchDreamPush", "batchBuyDreamItems"].includes(taskName) &&
        !ismengjingActivityOpen.value
      ) {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `跳过任务: ${availableTasks.find((t) => t.value === taskName)?.label || taskName} (不在梦境开放时间)`,
          type: "warning",
        });
        continue;
      }

      if (
        ["batchTopUpArena", "batcharenafight"].includes(taskName) &&
        !isarenaActivityOpen.value
      ) {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `跳过任务: ${availableTasks.find((t) => t.value === taskName)?.label || taskName} (不在竞技场开放时间)`,
          type: "warning",
        });
        continue;
      }

      // 月赛助威只在决赛日窗口内开放（赛程表 / 每月最后一个周日 19:55 截止）
      if (taskName === "batchWarGuessCheer" && !isWarGuessActivityOpen.value) {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `跳过任务: 月赛助威（${warGuessActivityTip.value || "不在助威开放时间"}）`,
          type: "warning",
        });
        continue;
      }

      if (
        [
          "climbWeirdTower",
          "batchUseItems",
          "batchMergeItems",
          "batchUseAndMergeItems",
          "batchClaimFreeEnergy",
        ].includes(taskName) &&
        !isWeirdTowerActivityOpen.value
      ) {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `跳过任务: ${availableTasks.find((t) => t.value === taskName)?.label || taskName} (不在怪异塔开放时间)`,
          type: "warning",
        });
        continue;
      }

      addLog({
        time: new Date().toLocaleTimeString(),
        message: `执行任务: ${availableTasks.find((t) => t.value === taskName)?.label || taskName}`,
        type: "info",
      });

      // Call the task function dynamically
      const taskFunction = getScheduledTask(taskName);
      if (typeof taskFunction === "function") {
        // For batch operations, pass isScheduledTask = true
        // 具体的batch任务函数内部会使用ensureConnection管理并行连接
        if (
          [
            "batchOpenBox",
            "batchOpenBoxByPoints",
            "batchFish",
            "batchRecruit",
            "batchLegacyGiftSendEnhanced",
          ].includes(taskName)
        ) {
          await taskFunction(true);
        } else if (taskName === "batchApplyLegion") {
          await taskFunction(task.legionApplyTargetId);
        } else if (taskName === "batchWarGuessCheer") {
          // 定时任务默认口径：投给「当前总热度最高的俱乐部」，不需要事先手选
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `月赛助威：自动选择总热度最高的俱乐部，拍手器 ${warGuessCoin.value} 个`,
            type: "info",
          });
          await taskFunction("auto", warGuessCoin.value);
        } else {
          await taskFunction();
        }
      } else {
        addLog({
          time: new Date().toLocaleTimeString(),
          message: `任务函数不存在: ${taskName}`,
          type: "error",
        });
      }
    }

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务执行完成: ${task.name} ===`,
      type: "success",
    });
  } catch (error) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 定时任务执行失败: ${error.message} ===`,
      type: "error",
    });
    console.error(
      `[${new Date().toISOString()}] Error executing scheduled task ${task.name}:`,
      error,
    );
  } finally {
    scheduledExecDepth.value = Math.max(0, scheduledExecDepth.value - 1);
    if (!isManualRun) taskArbiter.endScheduled();
  }
};

// 定时任务串行队列：多个任务在同一时刻到点时排队跑，
// 避免几轮定时任务同时连接同一批账号（互相踢线 → 连接超时、重试也超时）。
// 排队规则：先到点的先跑，后面的等前面的整轮跑完再开始。
let scheduledRunChain = Promise.resolve();
let scheduledQueuedCount = 0;
const enqueueScheduledTask = (task) => {
  const runningName = taskArbiter.scheduledRunning;
  if (scheduledExecDepth.value > 0 || scheduledQueuedCount > 0) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `定时任务 ${task.name} 已排队：等前面的定时任务${
        runningName ? `「${runningName}」` : ""
      }跑完再开始`,
      type: "warning",
    });
  }
  scheduledQueuedCount += 1;
  taskArbiter.noteScheduledQueued();
  const queued = scheduledRunChain.then(async () => {
    scheduledQueuedCount = Math.max(0, scheduledQueuedCount - 1);
    return executeScheduledTask(task);
  });
  scheduledRunChain = queued.catch(() => {});
  return queued;
};

// 注: boxTypeOptions, fishTypeOptions 已从 @/utils/batch 导入

const openHelperModal = (type) => {
  helperType.value = type;
  showHelperModal.value = true;
};

// ======================
// 检测：客厅咸臣（酒瓶是否被别人占）
// ======================
const hallVassalRows = ref([]);
const hallVassalChecking = ref(false);
const hallVassalCaptured = computed(() =>
  hallVassalRows.value.filter((row) => row.status === "captured"),
);

const runHallVassalCheck = async () => {
  if (isRunning.value || selectedTokens.value.length === 0) return;
  hallVassalChecking.value = true;
  try {
    const rows = await batchCheckHallVassal();
    // 按账号选择顺序展示，避免结果顺序随连接完成顺序跳动
    const order = new Map(selectedTokens.value.map((id, index) => [id, index]));
    hallVassalRows.value = [...rows].sort(
      (a, b) => (order.get(a.tokenId) ?? 999) - (order.get(b.tokenId) ?? 999),
    );
  } finally {
    hallVassalChecking.value = false;
  }
};

// 咸鱼简报（仓库右下角那份）
const briefRows = ref([]);
const briefChecking = ref(false);

const fmtBrief = (value) => {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (Math.abs(n) >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  return String(n);
};

const runBriefReport = async () => {
  if (isRunning.value || selectedTokens.value.length === 0) return;
  briefChecking.value = true;
  try {
    const rows = await batchBriefReport();
    const order = new Map(selectedTokens.value.map((id, index) => [id, index]));
    briefRows.value = [...rows].sort(
      (a, b) => (order.get(a.tokenId) ?? 999) - (order.get(b.tokenId) ?? 999),
    );
    expandedBriefId.value = null;
  } finally {
    briefChecking.value = false;
  }
};

const expandedBriefId = ref(null);
const toggleBriefDetail = (tokenId) => {
  expandedBriefId.value = expandedBriefId.value === tokenId ? null : tokenId;
};

// ===== 能否拿鱼（消耗活动：元旦 / 端午 / 中秋）=====
const fishRows = ref([]);
const fishChecking = ref(false);
/** 图鉴额外追加档数（1 档 = 50 积分）；预测档位已按面板对照表自动算，这里默认 0 */
const atlasSteps = ref(0);

const runFishReadiness = async () => {
  if (isRunning.value || selectedTokens.value.length === 0) return;
  fishChecking.value = true;
  try {
    const rows = await batchFishReadiness({ atlasSteps: atlasSteps.value });
    const order = new Map(selectedTokens.value.map((id, index) => [id, index]));
    fishRows.value = [...rows].sort(
      (a, b) => (order.get(a.tokenId) ?? 999) - (order.get(b.tokenId) ?? 999),
    );
  } finally {
    fishChecking.value = false;
  }
};

/** 某一项资源的达标标签类型 */
const fishItem = (detail, key) =>
  (detail || []).find((d) => d.key === key) || null;

const fishTagType = (detail, key) => {
  const it = fishItem(detail, key);
  if (!it) return "default";
  if (it.safeOk) return "success";
  if (it.canOverspend) return "warning";
  if (it.entryOk) return "warning";
  return "error";
};

const fishTagText = (detail, key) => {
  const it = fishItem(detail, key);
  if (!it) return "-";
  if (it.safeOk) return "稳";
  // 金鱼竿：上限内凑不够但金砖够超支买 → 明确写「超 N 根」
  if (it.canOverspend) return `超${it.rodShortUnderCap}根`;
  if (it.entryOk) return "入场";
  return `差${it.entryGap}`;
};

const copyFishResult = async () => {
  const text = fishRows.value
    .map((row) =>
      row.error
        ? `${row.name} | 评估失败: ${row.error}`
        : [
            row.name,
            `VIP${row.vip}(黑市${row.rounds}轮/日)`,
            `图鉴积分 ${row.bookPoint}→${row.atlasTarget}（+${row.atlasSteps}档，+${row.atlasIncomeDiamond}金砖/+${row.atlasIncomeRecruit}招募）`,
            `招募令 ${row.recruit}（可产出 ${row.recruitTotal - row.recruit}）`,
            `宝箱积分 ${row.boxPoints}（可产出 ${row.boxIncome}）`,
            `金鱼竿 ${row.goldRod}（+黑市${row.topUpRodMax}+限内直购${row.directRodsUnderCap}=${row.rodUnderCap}，需备${row.rodNeedSafe}根/1750钓鱼）`,
            row.overspendDiamond > 0
              ? `超 50 万上限：多买 ${row.rodShortUnderCap} 根原价竿，额外 ${row.overspendDiamond} 金砖，合计 ${row.overDiamond}（金砖池 ${row.diamondPool}${row.canOverspend ? " 够" : " 不够"}）`
              : "无需超支",
            `金砖 ${row.diamond}（池 ${row.diamondPool}，含活动产出23万+图鉴${row.atlasIncomeDiamond}）`,
            row.verdictText,
          ].join(" | "),
    )
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    message.success("已复制拿鱼评估");
  } catch {
    message.warning("复制失败，请手动选中表格内容复制");
  }
};

const copyBriefReport = async () => {
  const text = briefRows.value
    .map((row) =>
      row.error
        ? `${row.name} | 读取失败: ${row.error}`
        : [
            row.name,
            `VIP${row.vip}`,
            `金砖 ${fmtBrief(row.diamond)}`,
            `招募令 ${row.recruit}`,
            `黄金鱼竿 ${row.goldRod}`,
            `宝箱总积分 ${row.boxPointsTotal}`,
            `图鉴积分 ${fmtBrief(row.bookPoint)}`,
            `战力 ${fmtBrief(row.power)}`,
            `主线关卡 第${row.level}关`,
            `咸将塔 ID${row.tower}`,
            `十殿阎罗 第${row.nightmareLevel}关`,
            `金币 ${fmtBrief(row.gold)}`,
            `宝箱积分 ${fmtBrief(row.boxPoint)}`,
            `普通卡 ${row.cardNormal}`,
            `彩卡 ${row.cardColor}`,
            `咸主 ${row.bossId > 0 ? row.bossId : "无"}`,
            `咸臣 ${row.servantCount}`,
            ...(row.items || []).map((it) =>
              it.known ? `${it.label} ${fmtBrief(it.value)}` : `${it.label} 待确认`,
            ),
          ].join(" | "),
    )
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    message.success("已复制咸鱼简报");
  } catch {
    message.warning("复制失败，请手动选中表格内容复制");
  }
};

const copyHallVassalResult = async () => {  const text = hallVassalRows.value
    .map((row) =>
      [
        row.name,
        row.statusText,
        row.bossId > 0
          ? row.bossName
            ? `咸主:${row.bossName}(${row.bossId})`
            : `咸主ID:${row.bossId}`
          : "",
        row.servantCount ? `咸臣:${row.servantCount}` : "",
        row.bossGold ? `贡献:${row.bossGold}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    )
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    message.success("已复制客厅检测结果");
  } catch {
    message.warning("复制失败，请手动选中表格内容复制");
  }
};

// 批量功法残卷赠送相关方法
const clearRecipientError = () => {
  recipientIdError.value = "";
};

// 头像处理方法
const handleAvatarLoad = () => {
  isAvatarLoading.value = false;
  avatarLoadError.value = false;
};

const handleAvatarError = () => {
  isAvatarLoading.value = false;
  avatarLoadError.value = true;
};

const resetAvatarState = () => {
  isAvatarLoading.value = true;
  avatarLoadError.value = false;
};

const queryRecipientInfo = async () => {
  // 1. 输入验证
  if (!recipientIdInput.value || recipientIdInput.value === "") {
    recipientIdError.value = "请输入接收者ID";
    return;
  }

  const recipientId = Number(recipientIdInput.value);
  if (!Number.isInteger(recipientId) || recipientId <= 0) {
    recipientIdError.value = "请输入有效的数字ID";
    return;
  }

  // 2. 检查选中账号
  if (selectedTokens.value.length === 0) {
    recipientIdError.value = "请先选择要操作的角色";
    return;
  }

  // 3. 初始化状态
  isQueryingRecipient.value = true;
  recipientIdError.value = "";
  recipientInfo.value = null;
  // 重置头像状态
  resetAvatarState();

  const firstTokenId = selectedTokens.value[0];
  const token = tokens.value.find((t) => t.id === firstTokenId);

  // 记录开始查询
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `=== 开始查询接收者信息: 使用账号 ${token.name} (ID: ${firstTokenId}) ===`,
    type: "info",
  });

  try {
    // 确保WebSocket连接
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `正在建立WebSocket连接...`,
      type: "info",
    });

    // 使用现有的ensureConnection函数，它已经包含了重连机制
    await ensureConnection(firstTokenId);

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `WebSocket连接成功`,
      type: "success",
    });

    // 发送查询命令
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `正在发送查询命令，接收者ID: ${recipientId}`,
      type: "info",
    });

    // 延长超时时间到10秒，确保有足够时间处理
    const resp = await tokenStore.sendMessageWithPromise(
      firstTokenId,
      "rank_getroleinfo",
      {
        bottleType: 0,
        includeBottleTeam: false,
        isSearch: false,
        roleId: recipientId,
      },
      10000,
    );

    addLog({
      time: new Date().toLocaleTimeString(),
      message: `查询命令发送成功，正在处理响应...`,
      type: "info",
    });

    // 处理查询结果
    console.log("rank_getroleinfo 响应结果:", resp);

    // 兼容不同的响应结构
    const roleData = resp?.role || resp?.roleInfo;

    if (roleData) {
      // 构建完整的角色信息，移除等级和VIP字段
      recipientInfo.value = {
        roleId: roleData.roleId || roleData.role?.roleId,
        name: roleData.name || roleData.role?.name,
        // 添加头像URL
        avatarUrl:
          resp?.roleInfo?.headImg ||
          roleData?.headImg ||
          roleData?.role?.headImg ||
          "",
        // 战力转换为亿为单位
        power: (function (p) {
          const billion = 100000000;
          return (p / billion).toFixed(2);
        })(roleData.power || roleData.role?.power || 0),
        powerUnit: "亿",
        // 扩展更多角色信息
        serverName: roleData.serverName || roleData.role?.serverName || "",
        legionName: resp?.legionInfo?.name || "",
        legionId: resp?.legionInfo?.id || 0,
      };

      // 格式化角色名，处理特殊字符
      const displayName = recipientInfo.value.name || "未知角色";

      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 查询成功: 找到角色 ${displayName} (ID: ${recipientInfo.value.roleId})，战力: ${recipientInfo.value.power}${recipientInfo.value.powerUnit} ===`,
        type: "success",
      });

      message.success("查询成功");
    } else {
      const errorMsg = "未找到该角色信息";
      recipientIdError.value = errorMsg;

      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 查询失败: ${errorMsg} ===`,
        type: "error",
      });

      message.error(errorMsg);
    }
  } catch (error) {
    // 详细的错误处理
    console.error("查询接收者信息失败:", error);

    let errorMsg = "查询失败";
    let logType = "error";

    // 根据错误类型提供更友好的错误信息
    if (error.message.includes("连接失败")) {
      errorMsg = "WebSocket连接失败，请检查网络或账号状态";
    } else if (
      error.message.includes("timeout") ||
      error.message.includes("超时")
    ) {
      errorMsg = "查询超时，请稍后重试";
      logType = "warning";
    } else if (error.message.includes("200160")) {
      errorMsg = "功法系统未开启";
    } else {
      errorMsg = `查询失败: ${error.message}`;
    }

    recipientIdError.value = errorMsg;

    // 记录错误日志
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== ${errorMsg} ===`,
      type: logType,
    });

    // 显示用户友好的错误提示
    message.error(errorMsg);
  } finally {
    isQueryingRecipient.value = false;

    // 记录查询完成
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 查询操作完成 ===`,
      type: "info",
    });
  }
};

const confirmLegacyGift = async () => {
  if (!recipientIdInput.value || !recipientInfo.value) {
    message.error("请先查询并确认接收者信息");
    return;
  }

  if (!securityPassword.value) {
    message.error("请输入安全密码");
    return;
  }

  // 调用增强版批量赠送功能
  await batchLegacyGiftSendEnhanced();

  // 关闭模态框
  showLegacyGiftModal.value = false;
  // 清空安全密码
  securityPassword.value = "";
};

const executeHelper = () => {
  if (helperType.value !== "pointsBox") {
    if (helperSettings.count % 10 !== 0 || helperSettings.count < 10) {
      message.warning("消耗数量必须是10的整数倍，最小为10");
      return;
    }
  }
  showHelperModal.value = false;
  saveHelperSettings();
  if (helperType.value === "box") {
    batchOpenBox();
  } else if (helperType.value === "fish") {
    batchFish();
  } else if (helperType.value === "recruit") {
    batchRecruit();
  } else if (helperType.value === "pointsBox") {
    batchOpenBoxByPoints();
  }
};

const openRedeemCodeModal = () => {
  loadBatchSettings();
  batchSettings.cdkCodes = batchSettings.cdkCodes || "";
  batchSettings.cdkPlatformType = batchSettings.cdkPlatformType || "h5";
  showRedeemCodeModal.value = true;
};

const saveRedeemCodeConfig = () => {
  batchSettings.cdkCodes = batchSettings.cdkCodes || "";
  batchSettings.cdkPlatformType = batchSettings.cdkPlatformType || "h5";
  localStorage.setItem("batchSettings", JSON.stringify(batchSettings));
  message.success("兑换码配置已保存");
};

const executeRedeemCodes = async () => {
  if (!batchSettings.cdkCodes?.trim()) {
    message.error("请先填写兑换码");
    return;
  }

  saveRedeemCodeConfig();
  showRedeemCodeModal.value = false;
  await batchRedeemCodes();
};

// Dream Buy Modal Logic
const showDreamBuyModal = ref(false);
const dreamBuyList = ref([]);

// Black Market Purchase Modal Logic
const showBlackMarketPurchaseModal = ref(false);
const blackMarketPurchaseList = ref(createDefaultBlackMarketPurchaseList());

const openBlackMarketPurchaseModal = () => {
  blackMarketPurchaseList.value = normalizeBlackMarketPurchaseList(
    batchSettings.blackMarketPurchaseList?.length
      ? batchSettings.blackMarketPurchaseList
      : createDefaultBlackMarketPurchaseList(),
  ).map((item) => ({ ...item }));

  showBlackMarketPurchaseModal.value = true;
};

const addBlackMarketPurchaseItem = () => {
  blackMarketPurchaseList.value.push(createBlackMarketPurchaseEntry());
};

const applyBlackMarketCatalogItem = (index, itemId) => {
  blackMarketPurchaseList.value[index] = {
    ...blackMarketPurchaseList.value[index],
    ...createBlackMarketPurchaseEntry(itemId),
  };
};

const removeBlackMarketPurchaseItem = (index) => {
  blackMarketPurchaseList.value.splice(index, 1);
};

const resetBlackMarketPurchaseList = () => {
  blackMarketPurchaseList.value = createDefaultBlackMarketPurchaseList();
};

const saveBlackMarketPurchaseConfig = () => {
  const normalized = normalizeBlackMarketPurchaseList(
    blackMarketPurchaseList.value,
  );

  if (normalized.length === 0) {
    message.error("请至少配置一项黑市采购条目");
    return;
  }

  batchSettings.blackMarketPurchaseList = normalized;
  saveBatchSettings();

  showBlackMarketPurchaseModal.value = false;
  message.success("黑市采购清单已保存");
};

const openDreamBuyModal = () => {
  // Load saved settings
  dreamBuyList.value = batchSettings.dreamPurchaseList || [];
  showDreamBuyModal.value = true;
};

const toggleDreamItem = (itemKey, checked) => {
  if (checked) {
    if (!dreamBuyList.value.includes(itemKey)) {
      dreamBuyList.value.push(itemKey);
    }
  } else {
    dreamBuyList.value = dreamBuyList.value.filter((k) => k !== itemKey);
  }
};

const saveDreamBuyConfig = () => {
  // Save settings
  batchSettings.dreamPurchaseList = [...dreamBuyList.value];
  saveBatchSettings();

  showDreamBuyModal.value = false;
  message.success("梦境购买配置已保存");
};

const selectGoldItems = () => {
  const newSelection = new Set(dreamBuyList.value);

  for (const merchantId in goldItemsConfig) {
    const items = goldItemsConfig[merchantId];
    items.forEach((index) => {
      newSelection.add(`${merchantId}-${index}`);
    });
  }

  dreamBuyList.value = Array.from(newSelection);
};

const selectAllItems = () => {
  const newSelection = new Set(dreamBuyList.value);

  for (const merchantId in merchantConfig) {
    const items = merchantConfig[merchantId].items;
    items.forEach((_, index) => {
      newSelection.add(`${merchantId}-${index}`);
    });
  }

  dreamBuyList.value = Array.from(newSelection);
};

const clearAllItems = () => {
  dreamBuyList.value = [];
};

// 注: formationOptions, bossTimesOptions 已从 @/utils/batch 导入

const loadSettings = (tokenId) => {
  try {
    const raw = localStorage.getItem(`daily-settings:${tokenId}`);
    const defaultSettings = {
      arenaFormation: 1,
      towerFormation: 1,
      bossFormation: 1,
      bossTimes: 2,
      claimBottle: true,
      payRecruit: true,
      openBox: true,
      arenaEnable: true,
      claimHangUp: true,
      claimEmail: true,
      blackMarketPurchase: true,
    };
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch (error) {
    console.error("Failed to load settings:", error);
    return null;
  }
};

const openSettings = (token) => {
  currentSettingsTokenId.value = token.id;
  currentSettingsTokenName.value = token.name;
  const saved = loadSettings(token.id);
  Object.assign(currentSettings, saved);
  showSettingsModal.value = true;
};

const saveSettings = () => {
  if (currentSettingsTokenId.value) {
    localStorage.setItem(
      `daily-settings:${currentSettingsTokenId.value}`,
      JSON.stringify(currentSettings),
    );
    message.success(`已保存 ${currentSettingsTokenName.value} 的设置`);
    showSettingsModal.value = false;
  }
};

// Task Template Functions

const loadTaskTemplates = () => {
  const templates = localStorage.getItem("task-templates");
  const parsed = templates ? JSON.parse(templates) : [];
  taskTemplates.value = parsed;
  return parsed;
};

const openApplyTemplateModal = () => {
  // 加载模板列表
  loadTaskTemplates();
  // 重置选择
  selectedTemplateId.value = null;
  selectedTokensForApply.value = [];
  showApplyTemplateModal.value = true;
};

const handleSelectAllForApply = (checked) => {
  if (checked) {
    selectedTokensForApply.value = sortedTokens.value.map((token) => token.id);
  } else {
    selectedTokensForApply.value = [];
  }
};

const applyTemplate = () => {
  if (!selectedTemplateId.value || selectedTokensForApply.value.length === 0) {
    message.error("请选择模板和要应用的账号");
    return;
  }

  // 找到选中的模板
  const templates = loadTaskTemplates();
  const template = templates.find((t) => t.id === selectedTemplateId.value);
  if (!template) {
    message.error("模板不存在");
    return;
  }

  // 应用模板到选中的账号
  let successCount = 0;
  selectedTokensForApply.value.forEach((tokenId) => {
    // 保存账号设置时同时保存模板ID
    const accountSettings = {
      ...template.settings,
      templateId: template.id, // 记录模板ID
    };
    localStorage.setItem(
      `daily-settings:${tokenId}`,
      JSON.stringify(accountSettings),
    );
    successCount++;
  });

  message.success(`已成功应用模板到 ${successCount} 个账号`);
  showApplyTemplateModal.value = false;
};

// Template Manager Functions
const openTemplateManagerModal = () => {
  // 加载模板列表
  loadTaskTemplates();
  showTemplateManagerModal.value = true;
};

const openEditTemplateModal = (template) => {
  // 加载模板数据到当前编辑模板
  currentTemplateId.value = template.id;
  currentTemplateName.value = template.name;
  Object.assign(currentTemplate, template.settings);
  showTaskTemplateModal.value = true;
};

const updateTaskTemplate = () => {
  if (!currentTemplateName.value.trim()) {
    message.error("请输入模板名称");
    return;
  }

  // 找到并更新模板
  const templates = loadTaskTemplates();
  const templateIndex = templates.findIndex(
    (t) => t.id === currentTemplateId.value,
  );
  if (templateIndex === -1) {
    message.error("模板不存在");
    return;
  }

  // 更新模板
  templates[templateIndex] = {
    ...templates[templateIndex],
    name: currentTemplateName.value.trim(),
    settings: {
      ...currentTemplate,
    },
    updatedAt: new Date().toISOString(),
  };

  // 保存模板到localStorage
  localStorage.setItem("task-templates", JSON.stringify(templates));

  // 更新模板列表
  taskTemplates.value = templates;

  message.success(`已更新模板 "${templates[templateIndex].name}"`);
  showTaskTemplateModal.value = false;

  // 重置编辑状态
  resetTemplateForm();
};

const deleteTaskTemplate = (templateId) => {
  // 确认删除
  // eslint-disable-next-line no-alert -- Preserve the existing native notification or confirmation flow.
  if (confirm("确定要删除这个模板吗？")) {
    // 找到并删除模板
    const templates = loadTaskTemplates();
    const filteredTemplates = templates.filter((t) => t.id !== templateId);

    // 保存模板到localStorage
    localStorage.setItem("task-templates", JSON.stringify(filteredTemplates));

    // 更新模板列表
    taskTemplates.value = filteredTemplates;

    message.success("模板已删除");
  }
};

const resetTemplateForm = () => {
  currentTemplateId.value = null;
  currentTemplateName.value = "";
  Object.assign(currentTemplate, {
    arenaFormation: 1,
    towerFormation: 1,
    bossFormation: 1,
    bossTimes: 2,
    claimBottle: true,
    payRecruit: true,
    openBox: true,
    arenaEnable: true,
    claimHangUp: true,
    claimEmail: true,
    blackMarketPurchase: true,
  });
};

const openAccountTemplateModal = () => {
  // 加载账号模板引用关系
  loadAccountTemplateReferences();
  showAccountTemplateModal.value = true;
};

const loadAccountTemplateReferences = () => {
  const templates = loadTaskTemplates();
  const references = [];

  // 遍历所有账号，获取其模板引用
  sortedTokens.value.forEach((token) => {
    const settingsStr = localStorage.getItem(`daily-settings:${token.id}`);
    if (settingsStr) {
      try {
        const settings = JSON.parse(settingsStr);
        const templateId = settings.templateId;
        const template = templates.find((t) => t.id === templateId);

        references.push({
          tokenId: token.id,
          tokenName: token.name,
          templateId,
          templateName: template ? template.name : "未引用模板",
        });
      } catch (e) {
        console.error(`解析账号 ${token.name} 的设置失败:`, e);
      }
    } else {
      // 没有设置的账号
      references.push({
        tokenId: token.id,
        tokenName: token.name,
        templateId: null,
        templateName: "未引用模板",
      });
    }
  });

  accountTemplateReferences.value = references;
  filteredAccountTemplates.value = references;
};

const filterAccountTemplates = () => {
  if (!selectedTemplateForFilter.value) {
    filteredAccountTemplates.value = accountTemplateReferences.value;
  } else {
    filteredAccountTemplates.value = accountTemplateReferences.value.filter(
      (item) => item.templateId === selectedTemplateForFilter.value,
    );
  }
};

const openNewTemplateModal = () => {
  // 重置表单，准备创建新模板
  resetTemplateForm();
  showTaskTemplateModal.value = true;
};

// 修改saveTaskTemplate函数，支持新增和编辑
const saveTaskTemplate = () => {
  if (!currentTemplateName.value.trim()) {
    message.error("请输入模板名称");
    return;
  }

  const templates = loadTaskTemplates();

  if (currentTemplateId.value) {
    // 更新现有模板
    updateTaskTemplate();
  } else {
    // 创建新模板
    const template = {
      id: Date.now().toString(),
      name: currentTemplateName.value.trim(),
      settings: {
        ...currentTemplate,
      },
      createdAt: new Date().toISOString(),
    };

    // 添加新模板
    templates.push(template);
    localStorage.setItem("task-templates", JSON.stringify(templates));

    // 更新模板列表
    taskTemplates.value = templates;

    message.success(`已保存模板 "${template.name}"`);
    showTaskTemplateModal.value = false;

    // 重置表单
    resetTemplateForm();
  }
};

const currentRunningTokenId = ref(null);
const currentProgress = ref(0);
// 日志放在 batchRunState 里：页面切走再回来仍能看到这一轮跑到哪、哪些账号失败
const logs = batchLogs;
const logContainer = ref(null);
const autoScrollLog = ref(true);
const filterErrorsOnly = ref(false);
const errorCount = computed(() => {
  return logs.value.filter((log) => log.type === "error").length;
});

const filteredLogs = computed(() => {
  if (filterErrorsOnly.value) {
    return logs.value.filter((log) => log.type === "error");
  }
  return logs.value;
});

const currentRunningTokenName = computed(() => {
  const t = tokens.value.find((x) => x.id === currentRunningTokenId.value);
  return t ? t.name : "";
});

// Selection logic
const isAllSelected = computed(
  () =>
    selectedTokens.value.length === tokens.value.length &&
    tokens.value.length > 0,
);
const isIndeterminate = computed(
  () =>
    selectedTokens.value.length > 0 &&
    selectedTokens.value.length < tokens.value.length,
);

const handleSelectAll = (checked) => {
  if (checked) {
    selectedTokens.value = tokens.value.map((t) => t.id);
  } else {
    selectedTokens.value = [];
  }
};

const getStatusType = (tokenId) => {
  const status = tokenStatus.value[tokenId];
  if (status === "completed") return "success";
  if (status === "failed") return "error";
  if (status === "running") return "info";
  return "default";
};

const getStatusText = (tokenId) => {
  const status = tokenStatus.value[tokenId];
  if (status === "completed") return "已完成";
  if (status === "failed") return "失败";
  if (status === "stopped") return "已停止";
  if (status === "pending") return "待继续";
  if (status === "running") return "执行中";
  return "等待中";
};

// =====================
// Token分组管理相关方法
// =====================

/**
 * 创建新分组
 */
const createNewGroup = () => {
  if (!newGroupName.value.trim()) {
    message.warning("请输入分组名称");
    return;
  }

  const newGroup = tokenStore.createTokenGroup(
    newGroupName.value.trim(),
    newGroupColor.value,
  );

  // 添加选中的Token到新分组
  if (newGroupSelectedTokens.value.length > 0) {
    newGroupSelectedTokens.value.forEach((tokenId) => {
      tokenStore.addTokenToGroup(newGroup.id, tokenId);
    });
  }

  message.success("分组创建成功");
  newGroupName.value = "";
  newGroupColor.value = "#1677ff";
  newGroupSelectedTokens.value = [];
};

const selectAllNewGroup = () => {
  newGroupSelectedTokens.value = sortedTokens.value.map((t) => t.id);
};

const deselectAllNewGroup = () => {
  newGroupSelectedTokens.value = [];
};

/**
 * 删除分组
 */
const deleteGroup = (groupId) => {
  // eslint-disable-next-line no-alert -- Preserve the existing native notification or confirmation flow.
  if (confirm("确定要删除这个分组吗？分组中的token不会被删除。")) {
    tokenStore.deleteTokenGroup(groupId);
    message.success("分组已删除");
  }
};

/**
 * 保存编辑的分组
 */
const saveEditGroup = () => {
  if (!editingGroupId.value) return;

  if (!editingGroupName.value.trim()) {
    message.warning("请输入分组名称");
    return;
  }

  tokenStore.updateTokenGroup(editingGroupId.value, {
    name: editingGroupName.value.trim(),
    color: editingGroupColor.value,
  });

  message.success("分组已更新");
  editingGroupId.value = null;
  editingGroupName.value = "";
  editingGroupColor.value = "";
};

/**
 * 开始编辑分组
 */
const startEditGroup = (groupId) => {
  const group = tokenGroups.value.find((g) => g.id === groupId);
  if (group) {
    editingGroupId.value = groupId;
    editingGroupName.value = group.name;
    editingGroupColor.value = group.color;
  }
};

/**
 * 取消编辑分组
 */
const cancelEditGroup = () => {
  editingGroupId.value = null;
  editingGroupName.value = "";
  editingGroupColor.value = "";
};

/**
 * 切换分组选择状态
 */
const toggleGroupSelection = (groupId) => {
  const index = selectedGroups.value.indexOf(groupId);
  if (index > -1) {
    selectedGroups.value.splice(index, 1);
  } else {
    selectedGroups.value.push(groupId);
  }

  // 更新selectedTokens
  updateSelectedTokensFromGroups();
};

/**
 * 判断分组是否被选中
 */
const isGroupSelected = (groupId) => {
  return selectedGroups.value.includes(groupId);
};

/**
 * 根据选中的分组更新selectedTokens
 */
const updateSelectedTokensFromGroups = () => {
  const tokenIds = new Set();

  selectedGroups.value.forEach((groupId) => {
    const validTokenIds = tokenStore.getValidGroupTokenIds(groupId);
    validTokenIds.forEach((id) => tokenIds.add(id));
  });

  selectedTokens.value = Array.from(tokenIds);
};

/**
 * 一键清除所有分组选择
 */
const clearAllGroupSelection = () => {
  selectedGroups.value = [];
  selectedTokens.value = [];
};

/**
 * 添加token到分组
 */
const addTokenToSelectedGroup = (groupId, tokenId) => {
  tokenStore.addTokenToGroup(groupId, tokenId);
  message.success("已将token添加到分组");
};

/**
 * 从分组移除token
 */
const removeTokenFromSelectedGroup = (groupId, tokenId) => {
  tokenStore.removeTokenFromGroup(groupId, tokenId);
  message.success("已将token从分组移除");
};

/**
 * 获取分组中有效的token ID列表（用于模板中展示）
 */
const getValidGroupTokenIds = (groupId) => {
  return tokenStore.getValidGroupTokenIds(groupId);
};

/**
 * 获取分组中的token列表
 */

// 注: pickArenaTargetId, FISH_TARGET, ARENA_TARGET, getTodayStartSec, isTodayAvailable, calculateMonthProgress 已从 @/utils/batch 导入

// =====================
// 统一请求保护：批量任务的所有游戏命令都走 tokenStore.sendMessageWithPromise，
// 在这里集中处理「操作过快（400340 / 200400）」和「连接断开」，
// 这样竞技场、挂机、商店、副本等所有任务都自动获得同样的退避与重连能力。
// （开箱、竞猜这些自己带自适应节奏的任务不加这一层，避免互相打架）
// =====================
const rateLimitState = new Map(); // tokenId -> { hits, until, lastAt }
let requestGuardInstalled = false;

const installRequestGuard = () => {
  if (requestGuardInstalled) return;
  const original = tokenStore.sendMessageWithPromise.bind(tokenStore);
  const MAX_RATE_RETRY = 3;
  const MAX_SOCKET_RETRY = 2;
  const SKIP_GUARD = /^item_openbox$|^apex_/;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const tokenOf = (tokenId) => tokens.value.find((t) => t.id === tokenId);
  const isRateError = (msg) => /400340|200400|操作过快/.test(msg || "");
  const isSocketError = (msg) =>
    /未连接|连接已关闭|连接不存在|连接已断开/.test(msg || "");

  // 断线原地重连（最多等 10 秒）
  const ensureAlive = async (tokenId) => {
    if (tokenStore.getWebSocketStatus?.(tokenId) === "connected") return true;
    const token = tokenOf(tokenId);
    if (!token) return false;
    try {
      tokenStore.closeWebSocketConnection(tokenId);
    } catch {
      /* 忽略 */
    }
    try {
      await tokenStore.createWebSocketConnection(tokenId, token.token, token.wsUrl);
    } catch {
      return false;
    }
    const start = Date.now();
    while (Date.now() - start < 10000) {
      if (tokenStore.getWebSocketStatus?.(tokenId) === "connected") return true;
      await sleep(500);
    }
    return false;
  };

  tokenStore.sendMessageWithPromise = async (
    tokenId,
    cmd,
    params = {},
    timeout = 8000,
    ...rest
  ) => {
    const rawSend = () => original(tokenId, cmd, params, timeout, ...rest);
    if (SKIP_GUARD.test(cmd || "")) return rawSend();

    let rateRetry = 0;
    let socketRetry = 0;
    while (true) {
      // 该账号正处于限流冷却期，先等冷却结束
      const pending = rateLimitState.get(tokenId);
      if (pending && pending.until > Date.now()) {
        await sleep(pending.until - Date.now());
      }
      try {
        const res = await rawSend();
        rateLimitState.delete(tokenId); // 成功一次就清掉限流计数
        return res;
      } catch (error) {
        const msg = error?.message || "";
        const tokenName = tokenOf(tokenId)?.name || tokenId;

        if (isRateError(msg) && rateRetry < MAX_RATE_RETRY) {
          rateRetry += 1;
          const st = rateLimitState.get(tokenId) || { hits: 0, lastAt: 0 };
          if (Date.now() - (st.lastAt || 0) > 60000) st.hits = 0; // 1 分钟没被限流则重新计数
          st.hits += 1;
          st.lastAt = Date.now();
          const waitMs = Math.min(30000, 4000 * st.hits);
          st.until = Date.now() + waitMs;
          rateLimitState.set(tokenId, st);
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName}: ${cmd} 操作过快（限流），${Math.round(waitMs / 1000)}s 后重试（${rateRetry}/${MAX_RATE_RETRY}）`,
            type: "warning",
          });
          // 限流时服务端常常顺手踢线，先确保连接活着
          await ensureAlive(tokenId);
          await sleep(waitMs);
          continue;
        }

        if (isSocketError(msg) && socketRetry < MAX_SOCKET_RETRY) {
          socketRetry += 1;
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${tokenName}: 连接已断开，正在重连后重试（${socketRetry}/${MAX_SOCKET_RETRY}）`,
            type: "warning",
          });
          if (await ensureAlive(tokenId)) continue;
        }

        throw error;
      }
    }
  };
  requestGuardInstalled = true;
};

const addLog = (log) => {
  // 添加日志数据到数组（跨路由共享的日志池，回到页面还能看到本轮的记录）
  pushBatchLog(log);

  // 限制logs数组大小，防止内存占用过大
  const maxLogEntries = batchSettings.maxLogEntries || 1000;
  if (logs.value.length > maxLogEntries) {
    logs.value = logs.value.slice(-maxLogEntries);
  }

  // 尝试DOM操作，但不依赖nextTick确保日志显示
  // 在后台运行时，浏览器可能会限制DOM操作
  try {
    if (logContainer.value && autoScrollLog.value) {
      // 直接尝试滚动，不使用nextTick
      logContainer.value.scrollTop = logContainer.value.scrollHeight;
    }
  } catch (error) {
    // 忽略DOM操作错误，确保日志数据仍然被记录
    console.warn("Failed to scroll log container:", error);
  }

  // 同时使用nextTick作为后备，确保在页面回到前台时能正确滚动
  nextTick(() => {
    try {
      if (logContainer.value && autoScrollLog.value) {
        logContainer.value.scrollTop = logContainer.value.scrollHeight;
      }
    } catch (error) {
      // 忽略错误
    }
  });
};

watch(autoScrollLog, (newValue) => {
  if (newValue && logContainer.value) {
    nextTick(() => {
      try {
        logContainer.value.scrollTop = logContainer.value.scrollHeight;
      } catch (error) {
        // 忽略DOM操作错误
        console.warn("Failed to scroll log container:", error);
      }
    });
  }
});

const copyLogs = () => {
  if (logs.value.length === 0) {
    message.warning("没有可复制的日志");
    return;
  }
  const logText = logs.value
    .map((log) => `${log.time} ${log.message}`)
    .join("\n");
  navigator.clipboard
    .writeText(logText)
    .then(() => {
      message.success("日志已复制到剪贴板");
    })
    .catch((err) => {
      message.error(`复制日志失败: ${err.message}`);
    });
};

const clearLogs = () => {
  resetBatchLogs();
  message.success("日志已清空");
};

const waitForConnection = async (
  tokenId,
  timeout = batchSettings.connectionTimeout,
) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const status = tokenStore.getWebSocketStatus(tokenId);
    if (status === "connected") return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
};

/**
 * Establish a connection and report whether this caller owns a queue slot.
 * @param {string} tokenId Account identity.
 * @param {number} maxRetries Whether connection retry is allowed.
 * @param {Function|null} onSlotChange Optional ownership notification.
 * @returns {Promise<boolean>} True after connection initialization.
 */
const ensureConnection = async (
  tokenId,
  maxRetries = 2,
  onSlotChange = null,
) => {
  const latestToken = tokens.value.find((t) => t.id === tokenId);
  if (!latestToken) {
    throw new Error(`Token not found: ${tokenId}`);
  }

  // 该角色正被「游戏窗口」占用：开启抢占时强制关闭游戏窗口，否则给明确原因
  if (isGameTokenRunning(tokenId)) {
    const closed =
      batchSettings.closeOnlineGame === false
        ? []
        : closeOnlineGamesForBatch([tokenId]);
    if (closed.length) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `${latestToken.name || tokenId}：已强制关闭在线游戏窗口，优先执行批量任务`,
        type: "warning",
      });
      await new Promise((r) => setTimeout(r, 1200));
    }
    if (isGameTokenRunning(tokenId)) {
      throw new Error(
        batchSettings.closeOnlineGame === false
          ? "该角色正在游戏窗口中运行，请先关闭游戏窗口再跑批量任务"
          : "该角色的在线游戏窗口未能关闭，已跳过本次任务",
      );
    }
  }

  // 每次 ensureConnection 都占一个槽位（已连接也算），保证调用方的 release 总能对上
  const gotSlot = await waitForConnectionSlot(
    tokenId,
    batchSettings.maxActive,
    () => shouldStop.value,
    resolveAccountKey(latestToken),
  );
  if (!gotSlot) {
    const error = new Error("批量任务已停止，取消等待连接槽位");
    error.interrupted = true;
    throw error;
  }
  onSlotChange?.(true);

  const status = tokenStore.getWebSocketStatus(tokenId);
  let connected = status === "connected";

  if (!connected) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `正在连接... (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
      type: "info",
    });

    // 建链排队：避免多个账号同秒抢连被服务端批量踢线
    await throttleConnect(batchSettings.connectInterval || 800);
    tokenStore.createWebSocketConnection(
      tokenId,
      latestToken.token,
      latestToken.wsUrl,
    );
    connected = await waitForConnection(tokenId);

    if (!connected && maxRetries > 0) {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `连接超时，尝试重连...`,
        type: "warning",
      });

      tokenStore.closeWebSocketConnection(tokenId);
      await new Promise((r) => setTimeout(r, batchSettings.reconnectDelay));

      addLog({
        time: new Date().toLocaleTimeString(),
        message: `正在重连...`,
        type: "info",
      });

      const refreshedToken = tokens.value.find((t) => t.id === tokenId);
      await throttleConnect(batchSettings.connectInterval || 800);
      tokenStore.createWebSocketConnection(
        tokenId,
        refreshedToken.token,
        refreshedToken.wsUrl,
      );

      connected = await waitForConnection(tokenId);
    }

    if (!connected) {
      // 连接失败，释放槽位
      try {
        tokenStore.closeWebSocketConnection(tokenId);
      } finally {
        releaseConnectionSlot(tokenId);
        onSlotChange?.(false);
      }
      throw new Error(
        isGameTokenRunning(tokenId)
          ? "连接失败：该角色被游戏窗口占用"
          : "连接失败 (重试后仍超时)",
      );
    }
  }

  // 连接成功，槽位保持占用，直到任务完成后手动释放

  // Initialize Game Data (Critical for Battle Version and Session)
  try {
    // Fetch Role Info first (Standard flow)
    await tokenStore.sendMessageWithPromise(
      tokenId,
      "role_getroleinfo",
      {},
      5000,
    );

    // Fetch Battle Version
    const res = await tokenStore.sendMessageWithPromise(
      tokenId,
      "fight_startlevel",
      {},
      5000,
    );
    if (res?.battleData?.version) {
      tokenStore.setBattleVersion(res.battleData.version);
    }
  } catch (e) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `初始化数据失败: ${e.message}`,
      type: "warning",
    });
  }

  return true;
};

const createTaskDeps = () => ({
  selectedTokens,
  tokens,
  tokenStatus,
  isRunning,
  shouldStop,
  ensureConnection,
  releaseConnectionSlot,
  connectionQueue,
  batchSettings,
  tokenStore,
  addLog,
  message,
  currentRunningTokenId,
  // 延迟配置
  delayConfig: {
    command: batchSettings.commandDelay,
    task: batchSettings.taskDelay,
    action: batchSettings.actionDelay,
    battle: batchSettings.battleDelay,
    refresh: batchSettings.refreshDelay,
    long: batchSettings.longDelay,
  },
  // 其他特定依赖
  logs,
  logContainer,
  autoScrollLog,
  nextTick,
  // 设置相关
  currentSettings,
  helperSettings,
  weirdTowerMaxClimb,
  // 功法赠送相关
  recipientIdInput,
  recipientInfo,
  securityPassword,
  giftQuantity,
  // 竞技场相关辅助函数
  pickArenaTargetId,
  getTodayStartSec,
  isTodayAvailable,
  calculateMonthProgress,
  // 配置加载函数
  loadSettings,
});

// 初始化任务模块
// 手动 / 定时两条入口分开：
// - 页面按钮（手动）走 guard 后的版本：定时任务在跑或在排队时先排队等它整轮结束
// - 定时任务调度走 rawBatchTasks 里的原函数：不受让位限制，否则会自己锁死自己
const rawBatchTasks = {};
const guardTaskModule = (mod) => {
  const safe = {};
  Object.entries(mod).forEach(([taskName, value]) => {
    if (typeof value !== "function") {
      safe[taskName] = value;
      return;
    }
    rawBatchTasks[taskName] = value;
    safe[taskName] = async (...args) => {
      if (!(await taskArbiter.waitIdle(`任务 ${taskName}`))) return undefined;
      return value(...args);
    };
  });
  return safe;
};

const tasksHangUp = guardTaskModule(createTasksHangUp(createTaskDeps()));
const {
  claimHangUpRewards,
  batchAddHangUpTime,
  batchStudy,
  batchclubsign,
  batchApplyLegion,
  batchWarGuessCheer,
  queryLegionById,
} = tasksHangUp;

const tasksBottle = guardTaskModule(createTasksBottle(createTaskDeps()));
const { resetBottles, batchlingguanzi } = tasksBottle;

const tasksDetect = guardTaskModule(createTasksDetect(createTaskDeps()));
const { batchCheckHallVassal, batchBriefReport, batchFishReadiness } = tasksDetect;

const tasksTower = guardTaskModule(createTasksTower(createTaskDeps()));
const {
  climbTower,
  climbWeirdTower,
  batchClaimFreeEnergy,
  skinChallenge,
  batchUseItems,
  batchMergeItems,
  batchUseAndMergeItems,
} = tasksTower;

const tasksItem = guardTaskModule(createTasksItem(createTaskDeps()));
const {
  batchOpenBox,
  batchOpenBoxByPoints,
  batchOpenPurpleShards,
  batchOpenOrangeShards,
  batchOpenRedShards,
  batchClaimBoxPointReward,
  batchClaimAchievement,
  batchClaimMail,
  batchFish,
  batchRecruit,
  batchRedeemCodes,
  batchHeroUpgrade,
  batchBookUpgrade,
  batchClaimStarRewards,
  batchClaimPeachTasks,
  batchGenieSweep,
} = tasksItem;

const tasksDungeon = guardTaskModule(createTasksDungeon(createTaskDeps()));
const { batchmengjing, batchDreamPush, batchBuyDreamItems } =
  tasksDungeon;

const tasksArena = guardTaskModule(createTasksArena(createTaskDeps()));
const { batcharenafight, batchTopUpFish, batchTopUpArena } = tasksArena;

const tasksStore = guardTaskModule(createTasksStore(createTaskDeps()));
const {
  legion_storebuygoods,
  legionStoreBuySkinCoins,
  store_syncpurchaseconfig,
  store_purchase,
  store_purchaseByPlan,
  collection_claimfreereward,
} = tasksStore;

const tasksLegacy = guardTaskModule(createTasksLegacy(createTaskDeps()));
const { batchLegacyClaim, batchLegacyGiftSendEnhanced } = tasksLegacy;

const tasksFootball = guardTaskModule(createTasksFootball(createTaskDeps()));
const { batchFootballBet } = tasksFootball;

const tasksPkRoom = guardTaskModule(createTasksPkRoom(createTaskDeps()));
const { batchAppointPkRoom } = tasksPkRoom;

const tasksNightmareReward = guardTaskModule(createTasksNightmareReward(createTaskDeps()));
const { batchNightmareReward } = tasksNightmareReward;
const tasksStarChallenge = guardTaskModule(createTasksStarChallenge(createTaskDeps()));
const { batchStarChallengeReward } = tasksStarChallenge;
const activityOptions = ref({
  sign: true,
  warOrder: true,
  draw: true,
  cumulative: true,
});
const tasksActivity = guardTaskModule(createTasksActivity(createTaskDeps()));
const { batchActivityAll, batchActivityDrawAll } = tasksActivity;

const tasksApex = guardTaskModule(createTasksApex(createTaskDeps()));
const { batchApexGuess, batchApexClaimTasks, batchApexVote } = tasksApex;

// 助威目标名次（按票数倒序，默认第 1 名），对应界面「第1组」里的第 N 行
const voteRank = ref(1);
const voteRankOptions = Array.from({ length: 7 }, (_, index) => ({
  label: `第${index + 1}名`,
  value: index + 1,
}));

const tasksCampChallenge = guardTaskModule(createTasksCampChallenge(createTaskDeps()));
const { batchCampChallenge, batchCampChallengePet, batchCampClaimTasks } =
  tasksCampChallenge;
const tasksXuanwuBlessing = guardTaskModule(createTasksXuanwuBlessing(createTaskDeps()));
const { batchXuanwuBlessing } = tasksXuanwuBlessing;

// 周活动 · 黑市周：江湖黑市（限时活动里的独立商店，不是日常黑市）
const tasksJianghuShop = guardTaskModule(createTasksJianghuShop(createTaskDeps()));
const {
  batchJianghuShop,
  batchGoldShopFree,
  batchWeeklyFreeShop,
  loadJianghuShopInfo,
  loadWeeklyProgress,
} = tasksJianghuShop;

/** 周活动进度（只读展示） */
const weeklyProgressRows = ref([]);
const weeklyProgressLoading = ref(false);

/** 读取选中账号的周活动进度 */
const refreshWeeklyProgress = async () => {
  const tokenId = selectedTokens.value[0];
  if (!tokenId) {
    message.warning("先选择至少一个账号");
    return;
  }
  const token = tokens.value.find((t) => t.id === tokenId);
  weeklyProgressLoading.value = true;
  try {
    const rows = await loadWeeklyProgress(tokenId);
    weeklyProgressRows.value = rows || [];
    addLog({
      time: new Date().toLocaleTimeString(),
      message: rows?.length
        ? `${token?.name || tokenId}: 已读取周活动进度，共 ${rows.length} 个活动`
        : `${token?.name || tokenId}: 没读到周活动进度`,
      type: rows?.length ? "success" : "warning",
    });
  } finally {
    weeklyProgressLoading.value = false;
  }
};

/** 进度行文案 */
const weeklyProgressText = (row) => formatProgressRow(row);

/** 江湖黑市界面状态：商品表 / 已购 / 勾选 / 预算 */
const jianghuGoods = ref([]);
const jianghuBought = ref({});
const jianghuChecks = ref([]);
const jianghuBudget = ref(0);
const jianghuDiamond = ref(-1);
const jianghuOpen = ref(true);

/** 读取选中账号的江湖黑市清单（只读） */
const refreshJianghuShop = async () => {
  const tokenId = selectedTokens.value[0];
  if (!tokenId) {
    message.warning("先选择至少一个账号");
    return;
  }
  const info = await loadJianghuShopInfo(tokenId);
  if (!info) {
    message.warning("没读到江湖黑市数据（活动可能还没开）");
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "读取江湖黑市失败：activity_get 里没有 id=9 的活动",
      type: "error",
    });
    return;
  }
  jianghuGoods.value = info.goods || [];
  jianghuBought.value = info.bought || {};
  jianghuDiamond.value = Number.isFinite(info.diamond) ? info.diamond : -1;
  jianghuOpen.value = Boolean(info.open);
  const plan = loadJianghuShopPlan();
  jianghuBudget.value = plan.budget || 0;
  jianghuChecks.value = (info.goods || []).map((goods, index) =>
    plan.items.length
      ? Boolean(plan.items[index])
      : Number(goods.price) === 0,
  );
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `江湖黑市清单已读取：${(info.goods || []).length} 件商品，已按上次保存的清单回填勾选`,
    type: "info",
  });
};

/** 保存江湖黑市采购清单与预算 */
const saveJianghuPlan = () => {
  const ok = saveJianghuShopPlan({
    budget: jianghuBudget.value,
    items: jianghuChecks.value,
  });
  if (ok) {
    message.success("江湖黑市采购清单已保存");
  } else {
    message.error("保存失败（浏览器存储不可用）");
  }
};

/**
 * 周活动：游戏里「限时活动」按三周一轮换（黑市周 → 招募周 → 宝箱周），
 * 每周只需做该周对应的那件事，做完就算本周活动完成：
 *   黑市周 → 黑市采购（默认按计划采购，也可按清单采购）
 *   招募周 → 批量招募
 *   宝箱周 → 按积分开箱
 * 周活动里只有黑市周需要额外配置（采购清单 / 采购计划），其余两周直接用批量设置里的次数。
 */
const weeklyActivityPlanMap = {
  黑市周: {
    values: ["batchWeeklyFreeShop", "batchJianghuShop"],
    label: "限时商店免费资源 + 江湖黑市采购",
    hint: "先领限时商店的免费资源，再按周活动清单买江湖黑市，默认只买免费项",
  },
  招募周: {
    values: ["batchWeeklyFreeShop", "batchRecruit"],
    label: "限时商店免费资源 + 批量招募",
    hint: "先领限时商店的免费资源，再按「资源 → 批量招募」里设置的次数招募",
  },
  宝箱周: {
    values: ["batchWeeklyFreeShop", "batchOpenBoxByPoints"],
    label: "限时商店免费资源 + 按积分开箱",
    hint: "先领限时商店的免费资源，再按「资源 → 按积分开箱」里设置的目标积分开箱",
  },
};
const currentWeeklyActivity = computed(
  () => weeklyActivityPlanMap[getCurrentActivityWeek.value] || null,
);

/** 一键执行本周周活动：按当前轮换周期调用对应的批量任务 */
const batchWeeklyAll = async () => {
  const week = getCurrentActivityWeek.value;
  const plan = weeklyActivityPlanMap[week];
  if (!plan) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: "周活动：当前不在任何周活动周期内，已取消",
      type: "warning",
    });
    return;
  }
  // 黑市周要做两件事：先领金砖商店的免费金砖，再按清单买江湖黑市
  const names = plan.values || [plan.value];
  for (const taskName of names) {
    if (!taskName) continue;
    const fn = rawBatchTasks[taskName];
    if (typeof fn !== "function") {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `周活动：找不到本周对应的任务函数 ${taskName}`,
        type: "error",
      });
      continue;
    }
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `=== 周活动：当前是${week}，执行「${weeklyTaskLabel(taskName)}」${weeklyTaskSettingNote(taskName)} ===`,
      type: "info",
    });
    // 周活动里的按积分开箱 / 批量招募固定走「资源」页对应的设置
    // （helperSettings.targetPoints / helperSettings.count），显式传 false，
    // 避免落到定时任务口径的 batchSettings.targetBoxPoints / recruitCount。
    if (taskName === "batchOpenBoxByPoints" || taskName === "batchRecruit")
      await fn(false);
    else await fn();
  }
};

/** 任务标识 → 中文名（周活动日志用） */
const weeklyTaskLabel = (taskName) => {
  if (taskName === "batchWeeklyFreeShop") return "限时商店免费资源";
  if (taskName === "batchGoldShopFree") return "金砖商店免费金砖";
  if (taskName === "batchJianghuShop") return "江湖黑市采购";
  return taskName;
};

/** 周活动执行时附带的设置来源说明（让日志能看出用的是哪套数量/目标） */
const weeklyTaskSettingNote = (taskName) => {
  if (taskName === "batchOpenBoxByPoints")
    return `（目标积分 ${helperSettings.targetPoints}，来自「资源 → 按积分开箱」）`;
  if (taskName === "batchRecruit")
    return `（招募次数 ${helperSettings.count}，来自「资源 → 批量招募」）`;
  return "";
};

// 营地挑战模式选择
const campChallengeMode = ref("pet");
const campChallengeModeOptions = [
  { label: "挑战宠物", value: "pet" },
  { label: "随机挑战人员", value: "random" },
  { label: "领取任务奖励", value: "claim" },
];
const campChallengeModeLabel = computed(() => {
  return (
    campChallengeModeOptions.find((o) => o.value === campChallengeMode.value)
      ?.label || ""
  );
});
const onCampChallengeModeChange = async (val) => {
  campChallengeMode.value = val;
  if (val === "pet") {
    await batchCampChallengePet();
  } else if (val === "claim") {
    await batchCampClaimTasks();
  } else {
    await batchCampChallenge();
  }
};

// 盐杯竞猜 pick 选择
const footballPick = ref(3);
const footballPickOptions = [
  { label: "主胜", value: 1 },
  { label: "平局", value: 2 },
  { label: "客胜", value: 3 },
];
const footballPickLabel = computed(() => {
  return (
    footballPickOptions.find((o) => o.value === footballPick.value)?.label || ""
  );
});
const onFootballPickChange = async (val) => {
  footballPick.value = val;
  await batchFootballBet(val);
};

// 整轮开始前：把本轮账号占着的在线游戏窗口一次性关掉，让批量任务优先跑
const closeOnlineGamesForRun = async (tokenIds, runLabel) => {
  if (batchSettings.closeOnlineGame === false) return [];
  const closed = closeOnlineGamesForBatch(tokenIds);
  if (!closed.length) return closed;
  const names = closed.map(
    (id) => tokens.value.find((t) => t.id === id)?.name || id,
  );
  addLog({
    time: new Date().toLocaleTimeString(),
    message: `=== 已强制关闭 ${closed.length} 个在线游戏窗口（优先执行${runLabel}）：${names.join("、")} ===`,
    type: "warning",
  });
  // 等游戏窗口把 WS 连接释放掉，避免批量建链被服务端判为重复登录
  await new Promise((r) => setTimeout(r, 1200));
  return closed;
};

// 批次运行中切走页面：只提示、不强制阻止。批次会在后台继续跑，
// 进度和日志都在 batchRunState 里保留，回来还能看到"哪些账号失败了"。
onBeforeRouteLeave(() => {
  if (!(isRunning.value || scheduledExecDepth.value > 0)) return true;
  return window.confirm(
    "批量任务正在运行：离开页面不会中断，任务会在后台继续执行，日志会保留，回来可以继续查看。\n\n确定离开？",
  );
});

// 每账号结果落盘（写到后端 frontend 日志）：批量跑完后能直接查"哪个账号卡在哪一步"，
// 不用盯着页面等日志。查法：render-backend/logs/frontend-YYYY-MM-DD.log 搜「批量日常结果」。
const logRunResult = (tokenId, name, status, detail) => {
  try {
    logInfo("批量日常结果", {
      tokenId,
      name,
      status,
      runLabel: batchRunLabel.value || "批量日常",
      detail: String(detail || "").slice(0, 900),
    });
  } catch (error) {
    console.warn("结果落盘失败:", error?.message || error);
  }
};

const startBatchCore = async () => {
  if (isRunning.value) {
    // 上一轮还在跑（可能是从别的页面/上一次进入本页时启动的批次），别重复开跑抢账号
    message.warning("已有批量任务在运行，请等待本轮结束后再开始");
    return;
  }
  if (selectedTokens.value.length === 0) return;

  isRunning.value = true;
  shouldStop.value = false;
  batchRunStartedAt.value = Date.now();
  batchRunLabel.value = "批量日常";

  // 先让后台推关退出，并等旧会话在服务端过期，否则第一批建链会被判重复登录直接踢掉
  const pushingAlreadyPaused = await ensurePushingPaused(
    batchSettings.pushingCooldown ?? 6000,
  );
  if (!pushingAlreadyPaused) {
    addLog({
      time: new Date().toLocaleTimeString(),
      message: `已让后台推关退出，等待 ${Math.round((batchSettings.pushingCooldown ?? 6000) / 1000)}s 让服务端释放旧会话后再建链`,
      type: "info",
    });
  }

  // Reset status
  selectedTokens.value.forEach((id) => {
    tokenStatus.value[id] = "waiting";
  });

  await closeOnlineGamesForRun(selectedTokens.value, "批量日常");

  // 并行执行任务，但通过connectionQueue限制并发连接数
  const taskPromises = selectedTokens.value.map(async (tokenId) => {
    if (shouldStop.value) return;

    tokenStatus.value[tokenId] = "running";

    const token = tokens.value.find((t) => t.id === tokenId);
    if (!token) {
      tokenStatus.value[tokenId] = "failed";
      addLog({
        time: new Date().toLocaleTimeString(),
        message: "账号已移除，跳过执行",
        type: "error",
      });
      return;
    }
    let ownsSlot = false;
    let lastIssue = "";
    const runOnce = async () => {
      await ensureConnection(tokenId, 2, (owned) => {
        ownsSlot = owned;
      });
      const runner = new DailyTaskRunner(tokenStore, {
        commandDelay: batchSettings.commandDelay,
        taskDelay: batchSettings.taskDelay,
      });
      return runner.run(tokenId, {
        shouldStop: () => shouldStop.value,
        onLog: (log) => {
          if (log.type === "error" || log.type === "warning") lastIssue = log.message;
          addLog({ ...log, message: `${token.name}: ${log.message}` });
        },
        onProgress: (progress) =>
          addLog({
            time: new Date().toLocaleTimeString(),
            message: `${token.name}: 服务器每日任务完成并领奖 ${progress}%`,
            type: "info",
          }),
      });
    };
    try {
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `=== 开始执行: ${token.name} ===`,
        type: "info",
      });
      let result;
      let attempt = 0;
      while (true) {
        try {
          result = await runOnce();
          break;
        } catch (error) {
          // 会话被服务器断开（多端/多账号抢连）不该直接判死：退避后自动重试一次
          const message = String(error?.message || "");
          const retriable =
            error?.interrupted ||
            /WebSocket (连接已关闭|已断开)|连接已关闭|请求超时/.test(message);
          if (retriable && attempt < 1 && !shouldStop.value) {
            attempt += 1;
            const waitMs = 4000 + Math.floor(Math.random() * 6000);
            addLog({
              time: new Date().toLocaleTimeString(),
              message: `${token.name}: 连接被断开，${Math.round(waitMs / 1000)}s 后自动重试一次`,
              type: "warning",
            });
            await new Promise((r) => setTimeout(r, waitMs));
            try {
              tokenStore.closeWebSocketConnection(tokenId);
            } catch {
              /* 关闭失败不影响重试 */
            }
            continue;
          }
          throw error;
        }
      }
      tokenStatus.value[tokenId] = result.incomplete ? "pending" : "completed";
      addLog({
        time: new Date().toLocaleTimeString(),
        message: result.incomplete
          ? `=== ${token.name} 本轮结束，${result.incomplete} 个步骤待继续 ===`
          : `=== ${token.name} 执行完成 ===`,
        type: result.incomplete ? "warning" : "success",
      });
      logRunResult(
        tokenId,
        token.name,
        tokenStatus.value[tokenId],
        result.incomplete
          ? `${result.incomplete} 个步骤待继续；未完成=${result.pendingDetails || "-"}；待领=${result.claimableDetails || "-"}；积分奖励未领=${result.rewardGap ?? "-"}；补充待继续=[${result.pendingSteps || "-"}]；补充失败=[${result.failedSteps || "-"}]；${lastIssue}`
          : "全部完成",
      );
    } catch (error) {
      tokenStatus.value[tokenId] = error.interrupted ? "stopped" : "failed";
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `${token.name}: ${error.message}`,
        type: error.interrupted ? "warning" : "error",
      });
      logRunResult(tokenId, token.name, tokenStatus.value[tokenId], error.message || lastIssue);
    } finally {
      if (ownsSlot) {
        try {
          tokenStore.closeWebSocketConnection(tokenId);
        } finally {
          releaseConnectionSlot(tokenId);
        }
      }
      addLog({
        time: new Date().toLocaleTimeString(),
        message: `${token.name} 连接清理结束  (队列: ${connectionQueue.active}/${batchSettings.maxActive})`,
        type: "info",
      });
    }
  });

  try {
    await Promise.all(taskPromises);
  } finally {
    isRunning.value = false;
    currentRunningTokenId.value = null;
  }
  if (shouldStop.value)
    message.info("批量任务已停止，再次开始将按服务器任务列表补差");
  else if (
    selectedTokens.value.some((id) =>
      ["failed", "pending", "stopped"].includes(tokenStatus.value[id]),
    )
  )
    message.warning("本轮结束，仍有未完成任务，可再次开始继续");
  else message.success("批量任务执行结束");
};

// 手动点「开始」：定时任务在跑或在排队时先排队，整轮结束后自动开始
const startBatch = async () => {
  if (!(await taskArbiter.waitIdle("批量日常"))) return;
  return startBatchCore();
};

const stopBatch = () => {
  shouldStop.value = true;
  // 让正在「让位给定时任务」而挂起/排队的手动任务也立刻退出，避免点了停止还卡着
  taskArbiter.cancelWaits();
  addLog({
    time: new Date().toLocaleTimeString(),
    message: "正在停止...",
    type: "warning",
  });
};
</script>

<style scoped>
.pkroom-hint {
  margin-top: 10px;
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
}

.hall-vassal-table {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  font-size: 12px;
}

.hall-vassal-head,
.hall-vassal-row {
  display: flex;
  gap: 8px;
  padding: 6px 10px;
}

.hall-vassal-head {
  background: #f8fafc;
  font-weight: 600;
  color: #374151;
}

.hall-vassal-row {
  border-top: 1px solid #f1f5f9;
  color: #4b5563;
}

.hall-vassal-captured {
  background: #fff7ed;
  color: #b45309;
}

/* 咸鱼简报展开明细 */
.brief-detail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px 10px;
  padding: 8px 10px 10px;
  border-top: 1px dashed #e5e7eb;
  background: #fafafa;
}

.brief-detail-item {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  padding: 2px 6px;
  border-radius: 4px;
  background: #fff;
  border: 1px solid #eef2f7;
}

.brief-detail-item.unknown {
  border-style: dashed;
  color: #9ca3af;
}

.brief-detail-label {
  color: #4b5563;
}

.brief-detail-value {
  font-weight: 600;
  color: #111827;
}

/* 能否拿鱼表格里的次要说明（黑市轮数 / 图鉴修正） */
.fish-sub {
  display: block;
  font-size: 11px;
  color: #9ca3af;
  line-height: 1.2;
}

.jianghu-shop-panel {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fafafa;
}

.weekly-progress-panel {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fbfdff;
}

.weekly-progress-title {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.weekly-progress-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 2px 0;
  font-size: 13px;
}

.weekly-progress-item {
  padding: 4px 0;
  border-bottom: 1px dashed #eef2f7;
}

.weekly-tier-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.weekly-tier {
  padding: 1px 8px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 12px;
  color: #9ca3af;
  background: #fff;
}

.weekly-tier-reached {
  border-color: #93c5fd;
  color: #1d4ed8;
  background: #eff6ff;
}

.weekly-tier-claimed {
  border-color: #86efac;
  color: #15803d;
  background: #f0fdf4;
}

.weekly-progress-name {
  min-width: 96px;
  color: #374151;
}

.weekly-progress-value {
  color: #6b7280;
}

.jianghu-shop-head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
  color: #374151;
}

.jianghu-shop-budget {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12px;
  color: #6b7280;
}

.jianghu-shop-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 3px 0;
  font-size: 13px;
}

.jianghu-price {
  min-width: 84px;
  color: #d97706;
}

.jianghu-limit {
  min-width: 64px;
  color: #6b7280;
}

.jianghu-bought {
  color: #9ca3af;
}

.batch-daily-tasks {
  padding: 20px;
  height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
}

.main-layout {
  display: flex;
  gap: 20px;
  height: 100%;
  overflow: hidden;
}

.left-column {
  flex: 1;
  overflow-y: auto;
  min-width: 0;
  padding-right: 8px;
}

.right-column {
  width: 400px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  height: 700px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.token-item {
  display: flex;
  align-items: center;
}

.log-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.custom-card-header {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.log-header-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: nowrap;
}

/* Cron Parser Styles */
.cron-parser {
  margin-top: 12px;
  padding: 12px;
  background-color: var(--bg-tertiary);
  border-radius: 8px;
}

.cron-validation {
  margin-bottom: 12px;
  padding: 8px;
  border-radius: 4px;
}

.cron-validation.success {
  background-color: rgba(24, 160, 88, 0.12);
}

.cron-validation.error {
  background-color: rgba(235, 87, 87, 0.12);
}

.cron-next-runs h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.cron-next-runs ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cron-next-runs li {
  padding: 6px 0;
  font-size: 13px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.cron-next-runs li:last-child {
  border-bottom: none;
}

.log-card :deep(.n-card__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.log-header-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.log-container {
  flex: 1;
  overflow-y: auto;
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
  font-family: monospace;
  min-height: 200px;
}

.log-item {
  margin-bottom: 4px;
  font-size: 12px;
}

.log-item.error {
  color: #d03050;
}

.log-item.success {
  color: #18a058;
}

.log-item.warning {
  color: #f0a020;
}

.log-item.info {
  color: #333;
}

.time {
  color: #999;
  margin-right: 8px;
}

.token-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 8px;
}

/* Settings Modal Styles */
.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.setting-label {
  font-size: 14px;
  color: #666;
}

.setting-switches {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.switch-row:last-child {
  border-bottom: none;
}

.switch-label {
  font-size: 14px;
  color: #666;
}

.weird-tower-count-input {
  width: 86px;
  flex-shrink: 0;
}

.weird-tower-count-unit {
  display: inline-flex;
  align-items: center;
  height: 28px;
  color: #666;
  font-size: 14px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .right-column {
    width: 380px;
  }
}

@media (max-width: 992px) {
  .batch-daily-tasks {
    height: auto;
    overflow: visible;
  }

  .main-layout {
    flex-direction: column;
    height: auto;
    overflow: visible;
  }

  .left-column {
    overflow-y: visible;
    padding-right: 0;
  }

  .right-column {
    width: 100%;
    height: auto;
    flex-shrink: 0;
  }

  .log-container {
    height: 300px;
    min-height: 300px;
  }
}

@media (max-width: 768px) {
  .batch-daily-tasks {
    padding: 12px;
    /* Use the natural document flow instead of a fixed 100vh so the page can
       actually scroll on mobile (100vh ignores the sticky navbar height and
       the dynamic iOS toolbars, which pushed content off-screen). */
    height: auto;
    overflow: visible;
  }

  .main-layout {
    height: auto;
    overflow: visible;
    flex-direction: column;
  }

  .left-column {
    overflow: visible;
    padding-right: 0;
    flex: none;
    height: auto;
  }

  .right-column {
    height: auto;
    width: 100%;
    flex: none;
  }

  .page-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  /* Every nested flex row in the header must be able to wrap, otherwise the
     Chinese labels get squeezed into one character per line and the buttons
     overflow the viewport. */
  .header-title-row,
  .header-info-bar,
  .header-info-buttons,
  .header-action-bar,
  .setting-item {
    flex-wrap: wrap;
    width: 100%;
    min-width: 0;
  }

  .header-title-row h2 {
    flex: 0 0 auto;
    white-space: nowrap;
  }

  .header-info-bar {
    flex-direction: column;
  }

  .header-info-buttons {
    width: 100%;
  }

  .page-header .actions {
    display: flex;
    gap: 8px;
  }

  .log-card {
    height: auto !important;
  }

  .log-card :deep(.n-card__content) {
    flex: none !important;
    overflow: visible !important;
    display: block !important;
  }

  .log-container {
    height: 300px;
    min-height: 300px;
    flex: none !important;
  }

  .log-header-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  /* 页头里的内联 flex 挡住了换行，窄屏下标题会被挤成竖排，这里强制纵向 */
  .page-header > div:first-child {
    flex-direction: column !important;
    align-items: flex-start !important;
    width: 100%;
    gap: 8px !important;
  }

  .page-header h2 {
    font-size: 18px;
    line-height: 1.3;
    white-space: nowrap;
  }

  /* 定时任务信息条：允许换行 */
  .page-header > div:first-child > div {
    flex-wrap: wrap !important;
    width: 100%;
    gap: 8px !important;
    padding: 8px 10px !important;
  }

  /* 执行按钮组：换行，别溢出右侧 */
  .page-header > div:nth-child(2) {
    flex-wrap: wrap !important;
    width: 100%;
    gap: 8px !important;
  }

  .page-header > div:nth-child(2) :deep(.n-button) {
    flex: 1 1 auto;
  }

  /* 批量功能的按钮组：n-space 默认 nowrap，窄屏会挤成一坨 */
  :deep(.n-tab-pane .n-space) {
    flex-wrap: wrap !important;
    width: 100%;
  }

  /* 功能页签（日常/副本/宝库/怪异塔/资源/月度）可左右滑动，别被裁掉 */
  :deep(.n-tabs-nav-scroll-content) {
    overflow-x: auto !important;
    scrollbar-width: none;
  }

  :deep(.n-tabs-nav-scroll-content)::-webkit-scrollbar {
    display: none;
  }

  /* 账号列表压成单列，账号名不再折成两行 */
  .token-list-card :deep(.n-grid) {
    grid-template-columns: 1fr !important;
  }

  /* 定时任务那一排按钮（新增/查看/导出/导入）横向排不下会溢出，允许换行 */
  .page-header > div:first-child > div > div:last-child {
    flex-wrap: wrap !important;
    width: 100%;
    gap: 8px !important;
  }

  /* 批量功法残卷赠送样式 */
  .recipient-info:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  }

  /* 头像悬停效果 */
  .avatar-container:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 16px rgba(102, 126, 234, 0.3);
  }

  /* 加载动画 */
  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }

    100% {
      transform: rotate(360deg);
    }
  }

  /* Token分组管理样式 */
  .group-selection-section {
    padding: 12px;
    background-color: #f5f7fa;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
  }

  .group-tag {
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    user-select: none;
    text-align: center;
    font-weight: 500;
  }

  .group-tag:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .group-tag-selected {
    color: white;
    font-weight: 600;
  }

  /* 响应式设计 */
  @media (max-width: 600px) {
    .recipient-info {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .avatar-container {
      margin-bottom: 12px;
    }
  }
}
</style>

