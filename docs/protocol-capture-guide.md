# 抓包说明：拿官方客户端的 WS 请求体

> 用途：我们镜像的客户端（`public/xyzw`，`clientVersion: 1.89.8-wx`）太旧，
> 新版服务端对 `payload_setbattleteam`（蟠桃/盐场设阵容）校验变严，
> 旧客户端少传字段 → `code 3000070 检测到您使用的客户端数据异常，请使用官方最新客户端`。
> 这份文档讲**怎么把官方客户端那条请求抓下来**，抓到之后对比字段就能补进我们的实现。

---

## 0. 先明确要抓什么

一次完整的"进蟠桃 → 设置阵容"里，服务端会收到这些包（按顺序）：

| 方向 | 命令 | 说明 |
|---|---|---|
| → | `legion_getinfo` | 进战场页 |
| → | `legion_getpayloadbf` | 战场信息 |
| → | `legion_getpayloadtask` | 任务 |
| → | `payload_startbattle` | 开战/进入 |
| → | **`payload_setbattleteam`** | **← 就是它，我们卡在这里** |
| ← | `payload_endbattlenotify` | 战斗结束推送 |

我们已知旧客户端的请求体：

```json
{ "bfId": "261206:5871",
  "battleTeam": { "0": 107, "1": 116, "2": 112, "3": 106, "4": 104 },
  "lordWeaponId": 3,
  "petUId": "110-am2" }
```

**需要拿到官方客户端的同一条**，看它多带了什么（大概率是 `presetTeamType` / `custom` / `extParam` / 英雄装备字段之一）。

---

## 1. 方式一：Chrome 抓官方 H5（最简单，如果有 H5 入口）

1. 用 Chrome 打开官方 H5 游戏（hortor 平台点进来的那个网页版），登录、进蟠桃
2. `F12` → **Network** → 切到 **WS** 标签 → 点开游戏那条 WebSocket（一般是 `wss://...game...`）
3. 在 **Messages** 面板里，上方过滤框输入 `payload_setbattleteam`
4. 在游戏里点一次"设置出战阵容"，右侧会出现一条 **↑ 绿箭头** 的消息
5. 右键它 → **Copy message**（或 Copy → Copy message payload）

> H5 与微信小游戏可能字段略有差异，但 `payload_setbattleteam` 结构通常一致。

---

## 2. 方式二：微信开发者工具真机调试官方小游戏（最可靠）

1. 打开微信开发者工具，用**你的微信号**登录
2. 新建/导入项目时选「小游戏」，AppID 填官方小游戏的 AppID（`wx0840558555a454ed`，见 `public/xyzw/game-defines.js`）
   - 如果你没有该小游戏的开发权限，用「真机调试」模式打开官方小游戏也可（部分版本支持直接调试已安装小游戏）
3. 点击工具栏 **真机调试** → 手机扫码 → 手机上进入蟠桃 → 设置阵容
4. 开发者工具右侧 **Network** → **WS** → 选连接 → 过滤 `payload_setbattleteam`
5. 右键消息 → **Copy** → 复制二进制/hex

> 微信开发者工具能直接看到小游戏的 `wx.connectSocket` 帧，不需要装证书。

---

## 3. 方式三：手机 + mitmproxy / Charles（兜底，最麻烦）

1. 电脑起 mitmproxy（`mitmproxy --mode regular@8080`）
2. 手机 WiFi 代理指向电脑 IP:8080，安装并信任 mitmproxy 的 CA 证书
3. 打开游戏进蟠桃、设置阵容
4. mitmproxy 里按 `f` 过滤 `payload`，找到 `payload_setbattleteam`，导出请求体

注意：微信/游戏可能做证书校验（SSL Pinning），若握手失败只能退回方式二。

---

## 4. 抓到之后怎么给我

任选一种，**别贴登录 token / roleToken**：

- 直接把 `Copy message` 出来的内容贴到对话里
- 或保存成文件（base64/hex 都行），告诉我路径

我们本地解：

```bash
# 直接传 base64 或 hex
node tools/decode-ws-frame.mjs "<base64 或 hex>"

# 或者从文件读
node tools/decode-ws-frame.mjs @C:/path/frame.txt

# 管道也行
echo "<base64>" | node tools/decode-ws-frame.mjs
```

输出示例（用我们日志里的真实帧验证过）：

```
命令: role_getroleinfo
code: undefined
body:
{
  "platform": "hortor",
  "platformExt": "h5web",
  "inviteUid": 0,
  "clientVersion": "1.89.8-wx",
  "scene": ""
}
```

这个工具就是用来解**外部抓到的单帧**；解我们自己的日志仍然用 `tools/decode-frontend-ws.mjs`。

---

## 5. 可以顺手多抓两条（可选）

如果方便，把这几条一起抓了，我们能把蟠桃做成完整自动化，而不是只修一个包：

| 命令 | 用途 |
|---|---|
| `payload_setbattleteam` | 设阵容（当前卡点） |
| `payload_startbattle` | 开战，看它带哪些战场参数 |
| `legion_getpayloadbf` 的请求 | 战场 id 从哪来 |
| `payload_endbattlenotify` 回执 | 战斗结果结构 |

---

## 6. 注意事项

1. **不要贴 token**：`role_getroleinfo` 里有 `roleToken` 的话先删掉再发
2. **二进制要 Copy message**：Chrome 的 WS 帧是二进制，直接复制文本会是乱码；用右键菜单的 Copy message 拿 base64/bytes
3. **时间要对齐**：抓的时候记一下大概时间点（如"20:35 左右进蟠桃"），方便我们在多条帧里定位
4. **抓不到 `payload_setbattleteam`** 说明操作没触发它——要先在战场里点"出战/阵容"按钮，或先 `payload_startbattle`
5. 抓完可以对比：官方包字段大概率比我们多 1~3 个，补齐后旧客户端也能过校验（或者我们在协议层直接实现，不依赖 iframe）

---

## 7. 相关文件

| 文件 | 作用 |
|---|---|
| `tools/decode-ws-frame.mjs` | 解单帧（本次新增） |
| `tools/decode-frontend-ws.mjs` | 解我们自己的前端日志 |
| `src/utils/bonProtocol.js` | BON 编解码实现 |
| `public/game-runtime/game-defines.js` | 镜像客户端自报版本（`1.90.2-h5web`，实际发 `1.89.8-wx`） |
| `docs/star-challenge-team-task.md` | 星级挑战队伍功能待开发说明（同类写法可参考） |
