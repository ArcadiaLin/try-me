# 设计展示与 Clawd 2D / 3D 形象概览

本文件汇总《Try Me》MV 中的角色视觉体系、全片核心舞台元件，以及对应的 Remotion Studio 独立展示合成，便于开源读者快速定位设计实现源码。

## 1. Clawd 2D & 3D 形象体系

运行 `npm run dev` 后，在 Studio 左侧 **`Clawd-2D-3D`** 目录可直接预览全部角色展示合成：

| 合成 ID | 源码 | 内容 |
| --- | --- | --- |
| `ClawdOverview` | [ClawdOverviewShowcase.tsx](../apps/mv/src/scenes/ClawdOverviewShowcase.tsx) | **三页式总览（15s）**：Page 1 2D 蓝图 × 3D 环绕对照与 9 种眼部表情 + 过热态；Page 2 4+1 主角与常驻分身 2D/3D 同契约对比；Page 3 8 组 MV 穿戴道具与招牌动作 2D/3D 并排演示 |
| `ClawdBasic` | [ClawdBasicShowcase.tsx](../apps/mv/src/scenes/ClawdBasicShowcase.tsx) | 1:1 原比例、16×10 蓝图网格、终端 ASCII 原型（`▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝`）与 6 项基础纯肢体动作 |
| `ClawdVerse1Body` | [ClawdVerse1BodyShowcase.tsx](../apps/mv/src/scenes/ClawdVerse1BodyShowcase.tsx) | 前半段 A1–A9 叙事动作库及单次包络阶段可视化 |
| `Clawd3DOrbitLab` | [Clawd3DOrbitLab.tsx](../apps/mv/src/scenes/Clawd3DOrbitLab.tsx) | `Clawd3D` 360° 水平全景环绕、仰俯角扫查、对角线运动与 6 视角定格对照板 |
| `Clawd3DActionsLab` | [Clawd3DActionsLab.tsx](../apps/mv/src/scenes/Clawd3DActionsLab.tsx) | 3D 身体框架 3×3 全交互动作审核台（挥手、歪身、行走、跳跃、捧书、弹琴、小号、Dab、扒窗与拿取教鞭/领带） |

![Clawd 2D × 3D 架构与表情](images/clawd-2d-3d-architecture.png)

![Clawd 4+1 全员 2D/3D 对照](images/clawd-2d-3d-cast.png)

![Clawd 穿戴道具与招牌动作](images/clawd-2d-3d-props.png)

### 2D 主轴 vs. 3D 平行轴核心规格

- **共享契约**：两套渲染模式通过 `ClawdRenderModeProvider`（[render-mode-context.tsx](../apps/mv/src/components/clawd/render-mode-context.tsx)）与统一组件 [Clawd.tsx](../apps/mv/src/components/clawd/Clawd.tsx) 共用同一份 `ClawdPose` / `ClawdProps` 与舞台编排，无需重写任何镜头逻辑。
- **2D 矢量骨骼**（[ClawdBody.tsx](../apps/mv/src/components/clawd/ClawdBody.tsx)、[ClawdFace.tsx](../apps/mv/src/components/clawd/ClawdFace.tsx)）：
  - `16×10` 网格坐标系（躯干 `12×8`、双臂 `2×2`、四足 `1×2`），陶土橙 `#D87757` 配深墨无缝外轮廓 `#11131F`。
  - 支持 9 种眼部原子状态：`normal`、`happy (^ ^)`、`gentle`、`wink`、`wince (> <)`、`closed`、`shock`、`inspect-right`、`hopeful`，及 `overheatLevel` 额头涨红。
- **3D 7 立方体渲染器**（[Clawd3D.tsx](../apps/mv/src/components/clawd/Clawd3D.tsx)、[Clawd3DActor.tsx](../apps/mv/src/components/clawd/Clawd3DActor.tsx)）：
  - 纯 SVG 透视投影 + 4 平面精确 BSP 遮挡排序（360° 零穿帮），无外部粗黑框线，由 5 阶平涂明暗（Top `#EC9878` / Front `#D87757` / Back `#C86D50` / Side `#BE684D` / Bottom `#A4533B`）表现立体体积。
  - 几何尺寸：躯干 `12×8×4`、左右臂 `2×2×2`（Z 居中）、四足 `1×2×1.4`（外侧偏前、内侧偏后错位站姿）。
- **4+1 常驻阵容**（[MiniClawdSquad.tsx](../apps/mv/src/components/clawd/MiniClawdSquad.tsx)）：
  - 主角 Clawd（宽度 `310`，终局佩朱红工牌）+ 4 只常驻小 Clawd（统一宽度 `148`，左胸抽象工牌 + 专属波普小帽：`#1` 薄荷贝雷帽、`#2` 蛋黄鸭舌帽、`#3` 泡泡糖粉渔夫帽、`#4` 茄紫小礼帽）。

---

## 2. 全片视觉元素设计展示

在 Studio 左侧 **`MV-Design-Showcase`** 目录中提供两套实时展示合成：

| 合成 ID | 源码 | 内容 |
| --- | --- | --- |
| `MVElementsShowcase` | [MVElementsShowcase.tsx](../apps/mv/src/scenes/MVElementsShowcase.tsx) | **6 章节全片元素展板（24s）**：直接复用成片真实组件，按全曲 5 幕实时展示所有核心道具与舞台元素 |
| `FullSongPercussion` | [FullSongPercussionShowcase.tsx](../apps/mv/src/scenes/FullSongPercussionShowcase.tsx) | 全曲四声部打击乐（鼓掌 / 军鼓 / 踩镲吊镲 / 底鼓）952 个击打点与弹出图标独立展示 |

![MV 视觉系统与舞台基础设施](images/mv-elements-system.png)

![Act I Verse 1 道具展板](images/mv-elements-act1.png)

![Act V 终局简历与谢幕展板](images/mv-elements-finale.png)

### 元素目录与源码对应

| 章节 | 代表视觉元素 | 核心组件源码 |
| --- | --- | --- |
| **视觉系统与舞台基建** | 汽水糖果色板、4 轨音游谱面 `NoteHighway`、双层追光 `Spotlight`、台面小洞 `StageTrapdoor`、底部歌词终端 `LyricTerminal`、四声部 `RhythmPopups` | [palette.ts](../apps/mv/src/styles/palette.ts)、[NoteHighway.tsx](../apps/mv/src/components/environment/NoteHighway.tsx)、[Spotlight.tsx](../apps/mv/src/components/environment/Spotlight.tsx)、[StageTrapdoor.tsx](../apps/mv/src/components/environment/StageTrapdoor.tsx)、[LyricTerminal.tsx](../apps/mv/src/components/environment/LyricTerminal.tsx)、[RhythmPopups.tsx](../apps/mv/src/components/environment/RhythmPopups.tsx) |
| **Act I · Verse 1 (L001–L065)** | Prompt 气泡与鹈鹕骑自行车插画、`得意な ↘` 与 6 支金属折臂工具开屏、`claude` 终端召唤、365 日 GitHub 热力图、四语同屏气泡、预训练参数矩阵与 3D 书本、小号指令谱带与「ほら！」 | [PromptAndSwissKnife.tsx](../apps/mv/src/components/environment/PromptAndSwissKnife.tsx)、[TerminalSummon.tsx](../apps/mv/src/components/environment/TerminalSummon.tsx)、[GithubHeatmapCard.tsx](../apps/mv/src/components/environment/GithubHeatmapCard.tsx)、[MultilangBubble.tsx](../apps/mv/src/components/environment/MultilangBubble.tsx)、[PretrainField.tsx](../apps/mv/src/components/environment/PretrainField.tsx)、[TrumpetMagicStage.tsx](../apps/mv/src/components/environment/TrumpetMagicStage.tsx)、[HoraCallout.tsx](../apps/mv/src/components/props/HoraCallout.tsx) |
| **Act II · Pre-Chorus 1 & Chorus 1 (L013–L023)** | 无框陶土棕 Spinner Verbs 与思考过热温度计、云朵木牌 `SUPERSTAR` 与礼炮、破框 `TRY ME!` 大字、波普魔术礼盒、Git 文档狂滚与 Cowork 面板、`/` 斜杠菜单与 `activities.md`、Claudius 售货机与 `74 W` 钨块、Claude Plays DDR、`/team` 审批派对 | [ThinkingBubbles.tsx](../apps/mv/src/components/environment/ThinkingBubbles.tsx)、[ThinkOverheatFx.tsx](../apps/mv/src/components/environment/ThinkOverheatFx.tsx)、[SuperstarSignAndConfetti.tsx](../apps/mv/src/components/environment/SuperstarSignAndConfetti.tsx)、[ChorusGiftBox.tsx](../apps/mv/src/components/environment/ChorusGiftBox.tsx)、[ChorusCoworkStage.tsx](../apps/mv/src/components/environment/ChorusCoworkStage.tsx)、[ChorusActivities.tsx](../apps/mv/src/performances/ChorusActivities.tsx)、[ChorusShowcase.tsx](../apps/mv/src/performances/ChorusShowcase.tsx) |
| **Act III · Verse 2 (L024–L034)** | 顶棚垂吊黑板与 Decoder-only Softmax 概率条、`rm -rf /` 拒绝与 `Claude's Constitution` 翻转原则卡、`MOTTO ✓` 波普上升箭头、冲顶皇冠、纸片梦想台阶与 Rate Limit 急刹 | [Verse2StarryPredict.tsx](../apps/mv/src/performances/Verse2StarryPredict.tsx)、[Verse2Principles.tsx](../apps/mv/src/performances/Verse2Principles.tsx)、[Verse2Motto.tsx](../apps/mv/src/performances/Verse2Motto.tsx)、[Verse2TopDreamGoal.tsx](../apps/mv/src/performances/Verse2TopDreamGoal.tsx) |
| **Act IV · Chorus 2 & 黎曼研究 (L035–L050)** | 超大 `TRY ME!` 广告牌、Levent `/goal Prove RH` 终端卡、素数提箱底座、草稿叠砖台阶、Agent Dreams 休息平台、矢量根号 `m ≍ √x` 路牌、`Θ₁–Θ₅` 升阶、临界线 `Re(s)=½` 零点星列、Lean 4 三锁验证门与深墨 `∎` | [Chorus2Riemann.tsx](../apps/mv/src/performances/Chorus2Riemann.tsx)、[RiemannResearch.tsx](../apps/mv/src/performances/RiemannResearch.tsx)、[props-staircase.tsx](../apps/mv/src/performances/riemann/props-staircase.tsx)、[props-dreaming.tsx](../apps/mv/src/performances/riemann/props-dreaming.tsx)、[props-act3.tsx](../apps/mv/src/performances/riemann/props-act3.tsx) |
| **Act V · 终局简历与谢幕 (L051–L063)** | 终局礼炮烟花、三幕微缩战绩卡、视线回应动效、`RÉSUMÉ` 封面打字、朱红 `TRY ME!` 印章、胸前工牌交接、全员绅士鞠躬与聚光熄灯、3D-CN 幕后导演笔记卡 | [FinalChorus.tsx](../apps/mv/src/performances/FinalChorus.tsx)、[DirectorNoteCard.tsx](../apps/mv/src/components/environment/DirectorNoteCard.tsx) |
