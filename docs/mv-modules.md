# MV 可复用动作与表演模块速查

本文件汇总已从 `L066–L027` 制作中沉淀出来的公共动画原语、角色骨骼能力与舞台积木，供后续段落（`L028–L063`，含第二次副歌 `L037` 黎曼猜想 Lean 证明、登阶桥段与 Dreaming 记忆整理）直接复用，避免重复实现。

## 1. 动效原语与前肢拿取（`apps/mv/src/animation/clawd/motion-style.ts`）

| 导出 | 用途 | 典型场景 |
| --- | --- | --- |
| `CLAMP` | Remotion `interpolate` 夹紧选项常量 | 全片所有分段插值 |
| `clamp01` / `linearProg` / `smoothStep` | 进度归一化与 C1 连续缓入缓出 | 轻柔位移、环顾、垂降 |
| `pulseSin(sec, start, dur)` | 单拍正弦脉冲（`0 → 1 → 0`） | 重拍轻弹、落地压扁、短促星芒 |
| `snapPop(t, overshoot)` | Snap-Lock 弹性过冲锁死曲线 | 波普气泡、贴纸大字、Token 命中落槽 |
| `sampleWindow(sec, in0, in1, out0, out1)` | 进退场平滑包络（`0 → 1 → 0`） | 面板、黑板、气泡、分心追踪窗口 |
| `sampleReachBehindToFront(sec, spec)` | 单侧前肢「背后无重叠拿取 → 胸前完整边框放置 → 可选收回」 | `L024` 拿领带系上、拿教鞭指黑板 |

## 2. Clawd 骨骼与锚点道具（`apps/mv/src/components/clawd/`）

- **眼部原子状态**（`ClawdEyes`）：`normal` / `happy`（`^ ^`） / `wince`（`> <`） / `closed` / `shock`（极小豆豆眼），配合 `lookOffset` 连续视线追踪。
- **上半身局部膨胀**（`ClawdPose.torsoScaleX` / `torsoScaleY`）：围绕躯干底边中心 `(8, 8)` 微膨胀，**不动四条下肢**（`L025` 深吸一口气）。
- **四足独立收放**（`ClawdPose.legLifts`）：支持跳跃、碎步、坐背后小凳子时短腿悬空。
- **单侧前肢拿取**（`ClawdPose.leftHandReach` / `rightHandReach`）：
  - `behind`：向躯干内侧缩进且不画重叠描边（伸手到背后拿东西）；
  - `front`：移至躯干前方 `(frontX, frontY)` 并由 `ClawdHandsOverlay` 用 `paintOrder="stroke fill"` 绘制完整四边闭合等粗边框。
- **躯干/前爪绑定道具**（`ClawdProps`）：
  - `agentBadge` / `agentHat`（`beret` / `cap` / `bucket` / `tophat`）
  - `overheatLevel`（过热额头涨红）
  - `chestTie`（前胸偏下正中锚点棕+灰商务领带）
  - `pointerStick`（右前爪实时锚点暖木教鞭，支持 `length` 与 `rearOffset` 恒定棍长指点远近目标）

## 3. 常驻 4 只小 Clawd 群像（`apps/mv/src/components/clawd/MiniClawdSquad.tsx`）

- **`MINI_CLAWD_ROSTER`**：4 只常驻小 Clawd 的唯一身份配置表（`#1` 薄荷贝雷帽、`#2` 蛋黄鸭舌帽、`#3` 泡泡糖粉渔夫帽、`#4` 奶油小礼帽），包含派对原位 `partyX` 与课堂坐凳位 `seatX / seatBottom / seatScale / seatZIndex`。
- **`<MiniBackStool />`**：渲染在小 Clawd 背后的暖木小板凳（配合 `legLifts` 表现短腿悬空端坐）。
- **`<MiniClawdSlot />`**：统一封装定位、缩放、旋转、背后小凳子与头顶装饰插槽（`overhead`）。

## 4. 双视觉语言舞台积木（`apps/mv/src/components/stage/`）

严格遵守 `AGENTS.md`「波普漫画 × 扁平极客终端」双视觉语言分工：

- **`<HangingRig />`**：顶棚双细绳垂吊容器（柔和垂降/拉回顶棚 + 自然微摆 + 木框挂环），适用于 `L024–L026` 吊黑板、后续 `L037` 黎曼猜想黑板等手作布景。
- **`<TerminalCard />`**：扁平克制极客终端窗口框架（陶土橙 `>` 命令标题 + 右侧状态位 + 统一 `TERMINAL_MONO_FONT`），适用于 `L027` Next-Token 预测面板、后续 `L037` Lean 形式化证明终端等。
- **`<PopStar4 />` / `<PopSparkleBurst />` / `<PopSpeechBubble />`**：波普漫画四角星芒、0.2s 短促星芒爆散、带尖尾茄紫粗描边迷你气泡。
- **`TERMINAL_MONO_FONT` / `POP_PALETTE` / `CLAWD_TERRACOTTA`**（`apps/mv/src/styles/palette.ts`）：全局统一色板与终端等宽字体栈。
