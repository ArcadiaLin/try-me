# Try Me — Remotion MV

**简体中文** | [English](README.en.md)

基于 [Remotion](https://www.remotion.dev/) 制作的 Kero Kero Bonito《Try Me》个人动画 MV 完整工程（60 FPS · 2560×1440 2K），包含 **2D 主轴**与**真 3D 立方体平行轴**四套成片合成、**Clawd 2D/3D 角色设计全览**、**全片视觉元素设计展板**，以及配套的本地波形多轨标注工作台与音频分析工具链。

视觉基调为 **「日系波普漫画（Pop Manga）× KKB 式塑料玩具感 × 极客终端舞台」**：在深靛黑舞台与底部 `stdout` 歌词终端之上，以高饱和「汽水糖果」色板、茄紫深墨粗描边与 Snap-Lock 弹性动效呈现 Clawd 的全曲自我推销与人机协作故事。

> **版权与开源边界说明**：本仓库原创代码、视觉设计与文档以 **CC BY 4.0（署名 4.0 国际）** 协议公开，使用、改编或展示时**必须注明原作者与仓库出处**；随仓开源字体（霞鹜新晰黑）遵循 SIL OFL 1.1。原曲《Try Me》及私有音频/参考素材均在本地隔离，不随仓库分发。**无需任何私有音频或图片即可直接打开 Remotion Studio 进行完整静音视觉预览与渲染**。

---

## 视觉预览：Clawd 2D & 3D 形象概览

> 以下图片均直接由本仓库 Remotion 展示合成（`ClawdOverview`、`MVElementsShowcase`）静态渲染，原封不动呈现源码中的矢量 2D 与真 3D 渲染效果。

### 1. 2D 矢量骨骼 × 真 3D 七立方体架构与全片 9 种表情

![Clawd 2D Vector × 3D Cuboid Architecture](docs/images/clawd-2d-3d-architecture.png)

### 2. 4+1 主角与常驻小 Clawd 分身阵容（2D / 3D 同契约对照）

![Clawd 4+1 Cast 2D vs 3D Parity](docs/images/clawd-2d-3d-cast.png)

### 3. 全片 8 组标志性手持道具、穿戴配件与招牌动作（2D / 3D 并排）

![Clawd MV Wearables, Held Props & Signature Poses](docs/images/clawd-2d-3d-props.png)

<details>
<summary><strong>展开查看更多：MV 视觉系统与舞台元素设计展板（MVElementsShowcase）</strong></summary>

#### 视觉基调、汽水糖果色板与舞台基建

![MV Visual System & Stage Infrastructure](docs/images/mv-elements-system.png)

#### Act I · Verse 1 标志性道具（L002–L065）

![MV Elements Act I Verse 1](docs/images/mv-elements-act1.png)

#### Act V · 终局战绩卡、RÉSUMÉ 盖章与谢幕（L051–L063）

![MV Elements Act V Finale](docs/images/mv-elements-finale.png)

</details>

---

## Remotion 合成一览

运行 `npm run dev` 打开 Remotion Studio 后，全部合成按三个目录分组：

### 1. 成片主合成（`MV-Final` · 2560×1440 · 60 FPS）

| Composition ID | 规格 | 说明 |
| --- | --- | --- |
| `TryMeVerse1MV` | 2D 主轴 · 原版 | 全曲完整 2D 成片（含 4s 开场留白、底部终端歌词与全曲 952 点打击乐动效） |
| `TryMeVerse1MV-CN` | 2D 主轴 · 中文注释版 | 终端内同步渲染 `// 中文` 歌词注释（随仓加载霞鹜新晰黑字体） |
| `TryMeVerse1MV-3D` | 3D 平行轴 · 原版 | 与 2D 共享同一 POV 摄像头、舞台与动画契约，主角与 4 只小 Clawd 切换为真 3D 7 立方体平涂模型 |
| `TryMeVerse1MV-3D-CN` | 3D 平行轴 · 幕后解说版 | 3D 成片 + 终端中文歌词注释 + 右上角 `DirectorNoteCard` 分段脚本与彩蛋笔记卡 |

### 2. Clawd 2D & 3D 角色形象概览（`Clawd-2D-3D`）

| Composition ID | 时长 | 说明 |
| --- | --- | --- |
| `ClawdOverview` | 15s (900f) | **Clawd 2D & 3D 角色设计全览**：2D 16×10 蓝图 × 3D 7 立方体环绕对照、9 种眼部表情与过热态、4+1 全员 2D/3D 同契约对比、8 组 MV 穿戴道具与招牌动作 |
| `ClawdBasic` | 6s (360f) | 1:1 原始比例、16×10 网格与终端字符原型（`▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝`）及 6 项基础肢体动作 |
| `ClawdVerse1Body` | 6s (360f) | 前半段 9 项叙事本体动作库（A1–A9）逐阶段进度演示 |
| `Clawd3DOrbitLab` | 12s (720f) | 真 3D 360° 水平环绕、仰俯角扫查、对角线四足运动测试与六视角定格对照板 |
| `Clawd3DActionsLab` | 8s (480f) | 3D 身体框架 3×3 全动作审核台（挥手、歪身、四足行走、捧书、弹琴、小号、Dab、扒窗、拿取教鞭与领带） |

### 3. MV 视觉元素设计展示（`MV-Design-Showcase`）

| Composition ID | 时长 | 说明 |
| --- | --- | --- |
| `MVElementsShowcase` | 24s (1440f) | **全片视觉元素设计展板（6 章）**：双视觉语言与汽水糖果色板、舞台基础设施与 Act I–V 全部标志性原创道具实时渲染 |
| `FullSongPercussion` | 全曲 | 全曲四声部打击乐（鼓掌 / 军鼓 / 踩镲吊镲 / 底鼓）952 个击打点的独立可视化演示 |

详细设计索引见 [docs/design-showcase.md](docs/design-showcase.md) 与 [docs/mv-modules.md](docs/mv-modules.md)；全片按幕次与乐句整理的完整导演剧本与彩蛋解析见 **[docs/script.md](docs/script.md)**。

---

## 快速开始

### 1. 环境要求与安装

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- （可选，仅本地音频分析与终局平滑剪辑脚本需要）[`uv`](https://docs.astral.sh/uv/) + Python 3.12

```bash
npm ci
```

### 2. 直接启动 Remotion Studio（无需私有音频，开箱静音预览）

```bash
npm run dev
```

未放置本地音轨时，所有成片与展示合成会自动降级为**静音视觉预览模式**，可完整浏览全部 2D/3D 动画、角色概览与元素设计展板。

### 3. （可选）接入自行购买的正版本地音源

请通过官方渠道支持原作者并购买正版无损音源：[Kero Kero Bonito — *Bonito Generation* (Bandcamp)](https://kerokerobonito.bandcamp.com/album/bonito-generation)。下载 FLAC 后将其放入本地被 Git 忽略的目录：

```text
public/private/audio/try-me.flac
```

如需生成终局副歌采样级平滑交叉淡化音轨（`D047`）：

```bash
uv sync
uv run python tools/audio-analyzer/repair-final-chorus.py
```

若不存在派生平滑音轨，主合成仍会自动回退到原 FLAC 双段播放；若不存在私有头像（`public/private/images/levent-avatar.png`），协作卡片会自动降级为内置矢量头像。

### 4. 渲染视频

在 `apps/mv` 目录下使用 Remotion CLI 导出任意成片或展示合成（输出统一放入被忽略的 `out/`）：

```bash
# 导出 2D 主轴原版
npx --workspace @try-me/mv remotion render TryMeVerse1MV ../../out/try-me-2d.mp4

# 导出 2D 中文注释版
npx --workspace @try-me/mv remotion render TryMeVerse1MV-CN ../../out/try-me-2d-cn.mp4

# 导出 3D 平行轴原版 / 3D 幕后解说版
npx --workspace @try-me/mv remotion render TryMeVerse1MV-3D ../../out/try-me-3d.mp4
npx --workspace @try-me/mv remotion render TryMeVerse1MV-3D-CN ../../out/try-me-3d-cn.mp4

# 导出 Clawd 2D/3D 形象全览与 MV 元素设计展板
npx --workspace @try-me/mv remotion render ClawdOverview ../../out/clawd-overview.mp4
npx --workspace @try-me/mv remotion render MVElementsShowcase ../../out/mv-elements-showcase.mp4
```

### 5. 本地多轨标注工作台与工程校验

```bash
# 启动本地多轨波形标注与脚本工作台 (默认 http://127.0.0.1:4321)
npm run annotate

# 运行全套测试（MV 节拍/终端单测 + 标注台测试 + Agent 批量接口测试）
npm test

# 代码规范与 TypeScript 类型检查
npm run lint

# Git 索引隐私边界检查（确保未误暂存音频、私有目录或渲染产物）
npm run check:repo
```

---

## 仓库目录结构

```text
apps/
  mv/                    Remotion MV 渲染与展示子应用 (@try-me/mv)
    src/
      animation/clawd/   Clawd 骨骼姿态求解、动作库与缓动原语
      components/clawd/  Clawd 2D 矢量与 3D 7立方体渲染器、表情、服装与 4 小只阵容
      components/        舞台环境元件（终端、谱面、聚光灯、打击乐等）、道具与积木
      performances/      全曲各段演出编排（Intro → Verse 1 → Chorus 1 → Verse 2 → Riemann → Finale）
      scenes/            4 套成片主合成与 Clawd 2D/3D、MV 元素设计展示合成
      styles/            POP_PALETTE 色板与随仓字体加载器
      timeline/          全曲节拍、歌词与 952 点打击乐执行时间线
  annotator/             本地波形标注、多轨脚本与 Agent 协作台 (@try-me/annotator)
packages/
  shared/                跨端共享的秒/帧换算公式与类型定义 (@try-me/shared)
annotations/             统一多轨时间轴主文件与 Agent 协作简报
tools/
  annotator/             标注工程批量读写 CLI (project-cli.ts)
  audio-analyzer/        基础音频分析、终局接缝平滑、鼓谱导出与 MV 回归测试
  design/                标注工作台与分镜板 SVG 生成脚本
  repo-guard/            Git 索引隐私边界检查工具 (check-repo.ts)
public/
  assets/fonts/          随仓分发的开源中文字体（LXGW Neo XiHei, SIL OFL 1.1）
  private/               本地私有音频与参考素材目录（已 Git 忽略）
docs/                    设计展示索引、模块速查、脚本、分镜、素材登记与决策记录
local/                   本地私有分析结果与工作副本（已 Git 忽略）
out/                     本地渲染视频与静帧产物（已 Git 忽略）
```

---

## 文档导航

- **[全片制作剧本（终稿）](docs/script.md)**：按序幕 + Act I–V 分层级逐乐句整理的完整导演剧本，包含双时间戳（歌曲/成片）、角色动作、道具演出与跨幕彩蛋索引（与最终代码 100% 同步）。
- [设计与角色展示索引](docs/design-showcase.md)：Clawd 2D/3D 架构与全片视觉元素设计展板导览。
- [MV 可复用模块速查](docs/mv-modules.md)：公共动效原语、Clawd 骨骼能力、4 小只阵容与舞台积木。
- [素材与许可清单](docs/assets.md)：公开素材与私有素材边界登记。
- [决策记录](docs/decisions.md)：创作、视觉基调、音乐同步与技术决策历史（D001–D051）。
- [分镜表](docs/storyboard/README.md)：黎曼猜想研究段连续分镜与数学梗登记。
- [标注工作台说明](docs/annotator/README.md) 与 [批量接口](docs/annotator/agent-api.md)：本地多轨时间轴工作台设计与协作协议。
- [本地音频分析说明](tools/audio-analyzer/README.md)：基础音频校验、终局平滑接缝与打击乐谱导出。

---

## 许可与致谢

- **本项目原创源码、视觉设计与文档**：[Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE)。使用、二创、展示或二次分发时，请注明原作者（`ArcadiaLin`）、附上本仓库链接（`https://github.com/ArcadiaLin/try-me`）及协议链接，并说明是否进行了修改（亦可直接点击 GitHub 右侧栏 `Cite this repository` 或参考 [CITATION.cff](CITATION.cff)）。
- **霞鹜新晰黑（LXGW Neo XiHei v1.309）**：SIL Open Font License 1.1，随仓保留完整许可文件于 [public/assets/fonts/LXGWNeoXiHei-OFL.txt](public/assets/fonts/LXGWNeoXiHei-OFL.txt)。
- **Feather Icons**（标注台显隐与锁图标）：MIT License，内联版权声明于 `apps/annotator/web/src/components/StateIcon.tsx`。
- **音乐与第三方素材**：原曲 Kero Kero Bonito《Try Me》（收录于专辑 [*Bonito Generation*](https://kerokerobonito.bandcamp.com/album/bonito-generation)）版权归原权利人所有，不包含在本仓库或任何构建产物中；Clawd 形象灵感源自 Claude Code 终端吉祥物，仅用于粉丝向个人非商业创作展示。
