# 星级挑战 · 队伍功能（B）待开发说明

> 状态：**待开发**（A「一键领奖并转盘」已完成并提交）
> 抓包时间：2026-12-03 23:22 实机（账号 Iain / roleId 439953645）
> 日志：`render-backend/logs/frontend-2026-12-03.log`（备份 `logs/archive/frontend-2026-12-03.before-starchallenge-*.log`）

---

## 1. 目标

给「批量日常 → 星级」页签补三个队伍相关的一键功能：

| 功能 | 说明 | 优先级 |
|---|---|---|
| **一键建队** | 用当前账号创建功德簿队伍（`teamCfgId: 7`），队名可配 | P0 |
| **一键准备** | 查到自己所在队伍 → 点准备（界面上显示"已准备"） | P0 |
| **一键加入** | 用指定 `teamId` 加入别人的队伍（或从推荐列表选） | P1 |

> 星级挑战的「队伍」就是界面上的**功德簿**（`N12257337` 这种 id，`teamCfgId: 7`），和十殿的 `nightmare_*` 房间是两套协议，不要混。

---

## 2. 已抓到的协议（可直接照抄）

### 2.1 查自己当前队伍

```
out  matchteam_getroleteaminfo  { "roleID": 439953645 }
in   matchteam_getroleteaminforesp
     { "roleID": 439953645,
       "roleMTData": { "roleId": 439953645, "gDMTData": {} } }
```

- `gDMTData` 是 **按 teamId 为 key 的字典**：在队伍里时形如
  `{ "N12257337": { "teamId": "N12257337", "teamCfgId": 7, "endTime": 1796572799 } }`
- 不在队伍里时是 `{}`，退出队伍后对应 key 变成 `null`
- **判定"我在不在队里"**：`Object.values(roleMTData.gDMTData).some(Boolean)`

### 2.2 建队

```
out  matchteam_create
{
  "teamCfgId": 7,
  "setting": { "name": "Iain的队伍", "notice": "", "secret": 1, "apply": 0, "applyList": [], "star": 0 },
  "param": 0,
  "custom": {},
  "extParam": 0
}

in   matchteam_createresp
{
  "roleMTData": { "gDMTData": { "N12257337": { "teamId": "N12257337", "teamCfgId": 7, "endTime": 1796572799 } } },
  "teamInfo": {
    "teamId": "N12257337", "teamCfgId": 7, "serverId": 7358,
    "leaderId": 439953645, "createAt": 1796311396,
    "fightRoleBase": [ { "roleId": 439953645, "name": "Iain", "prepared": 0,
                         "power": 10280356377, "legionName": "☆狼群☆",
                         "extParam": { "nmExtStarCnt_261130": 13 } } ],
    "setting": { "name": "Iain的队伍", "secret": 1 },
    "endTime": 1796572799
  }
}
```

关键点：

- `teamCfgId` 固定 **7**（星级挑战/功德簿），不要用十殿的 cfgId
- `secret: 1` = 私密队伍；`apply: 0` = 无需审核（`join` 直接进）
- `setting.name` 可自定义，建议默认 `${账号名}的队伍`，长度按界面限制（抓包里 5 字正常）
- 队伍 id 是服务端生成的 `N` + 8 位数字，**不要自己拼**
- `endTime` = 3 天后的时间戳（界面"3天00:36:40后结束"），不需要客户端计算

### 2.3 队伍详情 / 成员准备

```
out  matchteam_getteaminfo   { "teamId": "N12257337" }
in   matchteam_getteaminforesp { "teamInfo": { ...同 createresp 的 teamInfo... } }

out  matchteam_memberprepare { "teamId": "N12129808" }
in   matchteam_memberprepareresp { "teamId": "N12129808" }
in   matchteam_notify
     { "matchTeamData": { "teamId": "N12129808", "teamCfgId": 7, "state": 0,
                          "fightRoleBase": [ { "roleId": 84615939, "prepared": 0, ... },
                                             { "roleId": 89102214, "prepared": 1796304846, ... } ] } }
```

关键点：

- **`prepared` 字段**：`0` = 未准备；非 0 = 准备时间戳（秒）。判断"我准备好了"用 `prepared > 0`，不要用布尔
- 准备成功**没有专门回执数据**，真正的状态在随后的 `matchteam_notify` 里（`matchTeamData`）
- `matchteam_notify` 是服务端推送，任何成员准备/加入/退出都会推一次，前端批量任务里可以只用来校验、不必依赖

### 2.4 加入 / 退出 / 解散

```
out  matchteam_join    { "teamId": "N12129808" }
in   matchteam_joinresp { "joinType": 1, "roleMTData": {...}, "teamInfo": {...} }

out  matchteam_leave   { "teamId": "N12129808" }
in   matchteam_leaveresp { "roleMTData": { "gDMTData": { "N12129808": null } } }

out  matchteam_dismiss { "teamId": "N12257337" }
in   matchteam_dismissresp { "teamId": "N12257337" }
in   matchteam_notify { "matchTeamData": { "teamId": "N12257337", "teamCfgId": 7, "state": 2, "fighting": false } }
```

关键点：

- `joinType: 1` = 直接加入成功（无需审核）。若队伍是 `apply: 1`，可能返回申请态，需按 `joinType` 分支处理
- `state`：`0` = 组队中；`2` = 已解散/关闭（解散后 notify 就是这个）
- 解散只有队长能发；非队长调用应给业务错误，按普通失败处理即可

### 2.5 随机队伍列表（加入用，可选）

```
out  matchteam_getrandteamlist {}
in   matchteam_getrandteamlistresp { "teamCfgId": 7, "teamInfo": [] }
```

抓包这次列表为空。如果要做"从列表选队伍加入"，需要再抓一次有数据的样本（或直接让用户填 teamId）。

---

## 3. 建议实现方式

### 3.1 代码位置

- 新模块：`src/utils/batch/tasksStarChallengeTeam.js`
  - 复用 `createTasksStarChallenge` 的 deps 约定（`ensureConnection` / `tokenStore` / `addLog` / 连接池 / `runWithDailyTaskLock`）
  - 导出：`batchStarTeamCreate`、`batchStarTeamPrepare`、`batchStarTeamJoin`
- 命令注册：`src/utils/xyzwWebSocket.js`
  ```js
  .register("matchteam_create", { teamCfgId: 7, setting: {}, param: 0, custom: {}, extParam: 0 })
  .register("matchteam_join", { teamId: "" })
  .register("matchteam_leave", { teamId: "" })
  .register("matchteam_dismiss", { teamId: "" })
  .register("matchteam_memberprepare", { teamId: "" })
  .register("matchteam_getteaminfo", { teamId: "" })
  .register("matchteam_getroleteaminfo", { roleID: 0 })
  .register("matchteam_getrandteamlist")
  .register("matchteam_notify")   // 已在注册表里，确认一下有没有
  ```
  RESP_MAP 补：`matchteam_createresp` / `joinresp` / `leaveresp` / `dismissresp` /
  `memberprepareresp` / `getteaminforesp` / `getroleteaminforesp` / `getrandteamlistresp`

### 3.2 每个功能的流程

**一键建队**

```
1. roleID 从哪来？→ tokenStore.gameData?.roleInfo?.role?.roleId（参考 StarLab 里取法）
2. matchteam_getroleteaminfo { roleID }  → 若已有队伍：日志"已在队伍 Nxxxxx（队长 xxx）"，直接 return
3. matchteam_create { teamCfgId:7, setting:{ name: 队名, notice:"", secret:1, apply:0, applyList:[], star:0 }, param:0, custom:{}, extParam:0 }
4. 成功 → 日志"建队成功：N12257337（3天后结束）"
```

**一键准备**

```
1. matchteam_getroleteaminfo { roleID } → 取 teamId（gDMTData 里第一个非空）
2. 没有队伍 → 日志"未加入队伍"，跳过
3. matchteam_getteaminfo { teamId } → 看自己 fightRoleBase[].prepared
   · 已 >0 → 日志"已是准备状态"，跳过
4. matchteam_memberprepare { teamId }
5. 校验：可等 300~800ms 后再 getteaminfo 一次，确认 prepared > 0
```

**一键加入**

```
1. 输入 teamId（UI 一个输入框，格式 N+8位数字，做正则 /^N\d{8}$/）
2. 先 getroleteaminfo，若已在别的队 → 提示"当前已在队伍 Nxxx，需先退出"
3. matchteam_join { teamId }
4. joinType:1 → 成功；其他值 → 按"需要审核"提示
```

### 3.3 UI

在「星级」页签（`BatchDailyTasks.vue` 的 `n-tab-pane name="star"`）现有按钮下面加一组：

```
[一键领奖并转盘]  [一键建队]  [一键准备]  [一键加入]
队伍ID: [N________]   ← 只有"一键加入"用到
```

- 四个按钮共用 `isRunning` 禁用
- 队名输入框可选：默认 `{账号名}的队伍`，批量时每个账号各自用自己的名字

### 3.4 日志格式（和现有风格保持一致）

```
Iain: 当前不在任何队伍，开始建队
Iain: 建队成功：N12257337｜3 天后结束（1796572799）
Iain: 已在队伍 N12129808（队长 84615939），无需重复建队
Iain: 准备成功（球队友 3 人，已准备 2 人）
Iain: 已是准备状态，跳过
Iain: 加入失败：队伍不存在或已解散
```

---

## 4. 坑与边界（开发时务必注意）

1. **`roleID` 不是 tokenId**：是游戏角色 id（本例 439953645）。从 `gameData.roleInfo.role.roleId` 取，别用 tokenStore 的 token.id。
2. **`prepared` 是时间戳不是布尔**：`0` 才代表未准备。
3. **建队前必须先查队**：不然队长重复建队会报业务错（或生成多个队）。查队用 `getroleteaminfo`，注意 `gDMTData` 可能残留 `null`。
4. **`state: 2` = 已解散**：收到这种 notify 时，本地缓存的 teamId 要清掉。
5. **队伍 id 正则**：`^N\d{8}$`（抓包里 `N12257337`、`N12129808` 都是 8 位）。
6. **请求间隔**：队伍操作不是高频，1 秒一次足够；批量 10 个号建队也别并发轰炸，走现有连接池（`ensureConnection` 第二参 2）。
7. **不要自动解散别人的队**：只做建/加/备，`dismiss`/`leave` 先不放进一键功能（危险）。
8. **star 字段**：`setting.star` 建队时传 0；成员星级是 `fightRoleBase[].extParam.nmExtStarCnt_261130`（只读，别回传）。
9. **未验证的点**：如果队伍 `apply: 1`（需要审核），`join` 的行为没抓到样本，实现时按 `joinType` 做分支兜底即可。

---

## 5. 验收清单

- [ ] 单账号：无队伍时点「一键建队」→ 界面出现功德簿，队长是自己
- [ ] 单账号：已有队伍再点「一键建队」→ 只提示"已在队伍"，不重复建
- [ ] 单账号：点「一键准备」→ 界面显示"已准备"，再点一次不重复发请求
- [ ] 双账号：A 建队 → B 用 teamId 加入 → B 准备 → A 的准备状态里能看到 B 已准备
- [ ] 断开 WS 后点任一按钮 → 走 `ensureConnection` 自动重连，不崩
- [ ] 中途「停止」→ 后续账号不再发请求，连接池正常释放

---

## 6. 参考：A 功能的实现（已完成，可对照写法）

- `src/utils/batch/tasksStarChallenge.js` — 领奖 + 三色转盘（`nmext_*`）
- `src/utils/itemNames.js` — 奖励中文名（含 `36997/36998/36999` 三色次数、`10002` 四圣蓝玉、`1033` 灵贝）
- `BatchDailyTasks.vue` 的 `name="star"` 页签 — 按钮与说明文案
