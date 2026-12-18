# 项目长期笔记

## 项目
olo（原星陨战纪 Starfall）—— 网页 5v5 MOBA（Three.js + WebAudio，程序化美术音效）。`G:/github/olo`。
`src/`（73 个 ES 模块，esbuild 打包）、`modular/index.html`（壳）、`dist/`（产物，index 8.7MB，
整目录 146MB 含 kart 85M / images 31M / voice 18M）、`kart/` + `images/` + `voice/`（源资源，
`build.mjs` 同步进 dist）、`tools/`。

## 整合 gemini 的交付包（已经干过两次，套路固定）
- 她的 zip **永远是「我的最新代码 + 她的新功能 + AI Studio 模板回退」的混合体**，绝不能整包覆盖。
- 必保我的版本：`index.html`、`.gitignore`（模板回退成英文标题 / 丢忽略规则）、
  `tools/build.mjs`（她那版没有 `syncTree`，voice/ 两层目录漏同步 = 进对局没声音）、
  `docs/voice-console.html` 与 `docs/audio-lab.html`（她的快照没有静态降级）。
- 比对必须先归一化 CRLF（`--strip-trailing-cr` / `--ignore-cr-at-eol`），否则 Windows 全是假冲突。
- 她那边的 `docs/voice.zip`、`metadata.json` 是重复/产物，不收。
- 收完跑 `node tools/build.mjs` + 一张 `chrome --headless --screenshot` 主界面即可，别循环测。

## 手机端适配（12-11，改动最易回退）
- 主菜单 `.sf-home` 是 5 行网格（Logo/菜单/留白/快捷键/页脚），**Logo 行必须 `minmax(min-content, …)`**，
  否则窄屏会被压到 0 再被 `align-self:end` 顶出屏幕外裁掉。
- 副按钮 `.sf-home__side` 是两列网格，`.sf-home__row` 用 `display:contents` 只作分组标记；
  社区插件（`modular/index.html`）往 side 末尾 append「留言板」凑满 3 行 2 列。
  **改列数/结构要同时改壳里的 `.has-gb` 选择器。**
- 主题在 `src/53-ui-kit.js` 是亮色白瓷（`--sf-c-text` 等全变深色），压在星空背景上的文字
  （`sf-logo__tag`/`sf-home__guide`/`sf-home__foot`/`sf-home__stats`）必须显式写浅色。
- 桌面双栏（`min-width:901px and min-height:521px`）菜单是白卡片，卡片内副按钮只能两列。
- 断点：主菜单 `max-height:480+landscape` / `portrait` / `portrait+max-height:700`；
  联机 `max-width:680`；自定义 `max-width:620`。新界面一律 `flex-wrap` 兜底，别再靠固定列宽。
- 验证用 `.herocheck/probe3.html?w=&h=`、`probe5.html?click=xx`（自动列溢出元素）；
  截图 `--virtual-time-budget>=10000`，否则入场动画没跑完会误判成「半透明/丢字」。

## 英雄系统（12-07 起的架子）
- 新英雄只写 `src/heroes/<id>.js`，在 `heroes/index.js` 加一行 import。`registerHero(spec)` 一把挂完
  数值/技能/特效/音效/图标/出装/界面/AI，并自动 `kr.push(id)`（名单、选将、图鉴都自动多一个）。
- 调数值只改 `src/hero-balance.js` 的 `HERO_BALANCE`（就地深合并，保留引用，启动即应用），别翻老数据文件。
- `heroes/_template.js` 是骨架；`docs/ADD-HERO.md` 是手册。首个单文件英雄：`bighead`（漂浮大脑袋）。
- `tools/hero-stats.mjs [id]` 速查当前生效数值；Windows 上动态 import 必须 `pathToFileURL`。

## 联机 / 自定义 / 地图编辑器（12-11）
- `src/57-custom-mode.js`（自定义大厅 + BP 选将）、`58-multiplayer.js`（WS 客户端）、
  `mp-server.js`（`ws` 帧同步，`attachMultiplayerServer`）、`59-map-editor.js`（地图编辑器）、
  `56-audio-lab-panel.js`（游戏内 BGM 音频台）。
- 联机走 `ws://<host>/ws/mp` + `/api/mp/profile`，只有 `node server.js` 有；python 静态服务下
  会一直重连。**跑联机要 `npm i`（ws / express），仓库里没装 node_modules**。
- 迷幻菇 id 是 `psychedelic_mushroom`，效果走 `screenFx.setWarpStacks(0..30)`（15 层≈一朵峰值）。
- **确定性帧同步**：服务端 30Hz 定帧（`TICK_HZ=30`/`LOCKSTEP_STEP=1`），客户端
  `LockstepLoop`（44-data-4.js:9589）按确认帧推进、无预测。`match:history` 存全量帧，
  重连要全量重放（world 重建），**丢帧必 desync**，想只推最近 N 帧得先有世界快照。
- 慢加载：齐了才开，否则 12 秒强开（`LOAD_TIMEOUT_MS`）；超时强开时未加载的在线玩家
  由 AI 接管、加载完交还（`autoBotPeers`）；掉线 6 秒宽限后 AI 接管。
- 容量瓶颈是出口带宽：满房 10 人典型 0.78 Mbps、最坏 1.58 Mbps，5 Mbps 出口 ≈ 3–5 房。
- **账号**：主站 `GET /api/user/profile` + `Authorization: Bearer <localStorage['token']>`，
  返回 `{success,user:{id,display_name,avatar_url,...}}`；没有 `/api/auth/profile`。
  登录页 `/login?redirect=` 只认以单个 `/` 开头的站内路径。站点自称「牛蘑网」。

## 部署（12-11 起）
- 线上：**https://whatashame.cn/ec/games/olo/**，服务器 `root@whatashame.cn`（101.35.23.221，
  腾讯云 OpenCloudOS + 宝塔），密钥 `~/.ssh/whatashame_tunnel` 免密可进。
- 目录 `/www/wwwroot/whatashame/packages/games/olo/`：`server.js` + `dist/` 静态；
  nginx 在 `whatashame.cn.conf`（`/ec/games/olo/` alias + `/api/` `/ws/` 反代 3010）；
  pm2 进程名 `olo-server`，**端口 3010**（3000 是老项目 shijing-multiplayer，别抢）。
- **产物必须能挂子路径**：资源路径全相对，SW 用 `self.registration.scope` 算前缀。
  再出现写死 `/voice/` 或 `scope:'/'` 就是回退。
- 本机 curl 要 `--noproxy '*'`；Chrome 访问非 localhost 会 ERR_BLOCKED_BY_CLIENT，
  线上验证只能 curl + WebFetch，渲染验证靠本地复刻 `/ec/games/olo/` 布局截图。

## 用户偏好
- 中文；后台任务静音、少占用；看渲染结果用一次性 `chrome --headless --screenshot`，别开长驻 CDP；
  本地服务器用完就停。额度敏感，长循环先问一句。
- **别为验证已经能看到的结论反复跑离线分析**，直接出图。
- **别过度测试**：合并/更新完只做一次冒烟（主界面 + 进一场），不要循环复现。
- **Windows 覆盖写会被预览面板锁死（EPERM）**：`dist/index.html`、`.herocheck/*.jpg` 被预览打开后
  只能 `unlink` 不能覆盖写。`build.mjs` 已改「先删后写」。

## 卡丁车模型管线（坑最多）
- 「套个简单的皮」= 用素材里已有的模型，不是手写。程序化人形皮被当场否过。
- 管线：编辑器/`kartbuild.mjs` 导 GLB → `tools/glb2kart.mjs` → `kart/<id>.bin`；运行时 `preloadKart` fetch。
- **真蒙皮模型**（大肥蛆/杯杯菇/大脚牛/小肥石/雪松老师/半马人/椰子）：三件事必须同时成立 ——
  ① 四骨混合，`aSkin2` 必须无条件设到每个几何（缺属性默认骨D权重1 = 拉断）；
  ② 绑定姿态取 `inverseBindMatrices`，不是节点静置 TRS；③ `localTRS()` 矩阵分支曾解出共轭四元数。
- 顶点动画网格（蛤蟆融合肉套）：CPU 每帧重建几何，GLTFExporter 只导导出那一刻 → 必须转真蒙皮；
  权重整块共用一对骨，逐顶点选骨会撕成刀片。
- 骨索引 u16；贴图色先 sRGB→线性再烘顶点色。
- `def.height` 是声明身高：写 `height=3.05/k`，`k=min(3.15/rawH, 2.8/rawW, 1.6)`。
  模型自带 **+Z** 朝向，和引擎 forward 一致 —— 看着像侧身是错觉，别加 yaw 修正。
- `.bin` 每关节每帧 10 个数（t + q + 三轴缩放）。**scale 存 anim/rest 不是绝对值**，且必须乘在
  骨骼自己的轴上（顶点先搬到局部空间）；压成标量或落世界轴 = 形变被抹平 / 零件拉断。
- 「模型光滑水润」= 硬边高光 + 没贴图：已 `gloss:0` + `def.specular=0`。
- 选将台 `?anim=` 传的是**状态名**（dead / cast_s1 / move…），不是片段名；配 `?p=0.45` 冻结进度。

## 外部 GLB / 贴图 / 武器
- 占位图必须与真图**同尺寸**（`texStorage2D` 不可变存储），否则永远白模；
  网格模块要 `setTimeout(() => heroMap(), 0)` 预热解码。`herocheck` 有两条断言守着，别删。
- 手持武器：手骨局部轴 X=掌背→掌心、Y=腕→指尖、Z=握孔；柄轴写 **+Z**，顶点整块写在手骨局部坐标。
  单骨 `weight=1` 才在任何姿势下都不脱手。
- 查朝向/角度用离线 FK 算，别为看一眼方向开无头浏览器（贵一个数量级）。

## 头像 / 立绘
- **6 个露出点，漏一个就露馅**：选将台花名册 / 加载卡 `qH` / HUD 状态面板 `IG` / HUD 头像 `Na` /
  战况面板 `bG`（39-ui-7）/ 结算战绩表（36-ui-4）。
- 现走 `images/portrait/*.webp`（卡丁车编辑器烘的波普风）+ `src/47-kart-art.js` 路径表；
  画布必须竖版 320×416。牛伟/牛魔/李广无模型，保留实时 3D 渲染。

## 装备 / 文案
- 主题「现代市井」，不许出现刀剑弓甲。改名要同步三处：`02-data.js` build 表、`herocheck` 断言、`tH` 键名。
- 定价走 `tools/itembalance.mjs`（护甲/魔抗在 EHP 上打 6 折）；小件 100% / 中件 102% / 大件 108%。
- 装备只在 `tools/itemdesign.mjs` 定义一次 → `splice-items.mjs` 写回 `33-data-2.js` 的 `ln`。
- **文案禁模糊词**：技能 brief = 触发条件 + 效果 + 数值，数值取 `values`；属性名取 `tk`，数值走 `ek()`。
  装备不写 `brief`，商店副标题由 stats 生成（`Z4`）——别加回来。
- 新 buff 必须同时登记 `T3`（状态名）和 `rH`（图标，24×24 键，别塞整段 svg）；
  漏 `T3` 会让整个 HUD 状态行不渲染。

## 设计表 / UI Kit
- `docs/hero-design.html` 由 `tools/design-doc.mjs` 生成，**但仓库里那份被手改过**（实机技能文案）：
  重跑生成器会覆盖掉，改前先确认。
- `docs/ui-kit.html` 由 `tools/uikit.mjs` 抓原版 CSS + 真实 DOM 生成，15 页可切换（菜单 4 / 图鉴 6 / 对局内 4 / 3D 参考），供外部美化后回灌。
- `tools/verify-assets.mjs` 依赖根目录 `node_modules`（vite），没装会 ERR_MODULE_NOT_FOUND。

## Git
- 远程 `WhatA-Shame/olo`，分支 `master`。默认 `https_proxy`(53456) 连 GitHub 会 502，
  推送要加 `-c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897`。

## 袋鼠单王（12-18）
- 26 个实装英雄（新增 `kangaroo`，辅助，主位辅助/副位上路，`HERO_LANE_FIT.kangaroo` sup 100/top 86）。
- 整合落后包时先判基线：`2ea34ea`（比 d4e337f 更匹配袋鼠包）。新增贴花/形状枚举一律给**新 id**
  （kangarooMark=32、parcel=22），别让 theirs 的旧 id 撞已有枚举。
- `applyConsumableEffect(sim, ally, kg, id, mult)` 是 43-data-3 给送外卖用的通用消耗品效果（simKit 导出）。
- 袋鼠包还把 GI（glow 池）改回 420 是旧值，保留 ours 640。
- 提交 `1f8a20e`，线上 10,353,583 字节。
