# 制作准备与协作流程

状态更新：2026-11-13。已完成阶段 0.1、0.2 工具链实现、Monorepo 重组及统一多轨时间轴升级（见 `D006`）：根目录保持 Python 3.12 独立 `.venv/`（`pyproject.toml`、`uv.lock`）、可复现分析入口 `tools/audio-analyzer/analyze-audio.py`、候选数据 `local/analysis/`、独立波形标注与多轨脚本工作台子应用 `apps/annotator/`（`npm run annotate`）、Git 追踪的统一多轨主时间线 `annotations/try-me.timeline.json` 与 `annotations/agent-brief.md`、跨端共享时间映射包 `packages/shared/`（`@try-me/shared`），以及 Remotion MV 子应用 `apps/mv/`（`apps/mv/src/Composition.tsx`）。用户已完成 `P002`（Verse 1）及前 14 句歌词（`L001`–`L014`）的人工严格人声对轴确认（`60 FPS`）。

## 当前环境与待办

2026-12-05 接缝修复（D047）：运行 `.venv/Scripts/python.exe tools/audio-analyzer/repair-final-chorus.py` 可由原 FLAC 本地生成私有平滑剪辑音轨 A004，无新依赖；有 A004 时主 MV 单音频播放，无 A004 时回退原曲双段硬剪，无私有音源时仍可静音预览。原音轨不修改，A/B 试听文件与报告放 `out/final-chorus-audio-repair/`；听感验收待进行。

2026-11-21 输出规格更新（D033）：全部 Remotion 合成采用 60 FPS、2560×1440（16:9，2K/QHD），集中配置于 `apps/mv/src/video-spec.ts`。现有舞台设计坐标经矢量/CSS 等比缩放；30 FPS 节奏快照保留独立时间基准。已实际加载合成元数据，完整播放与最终导出待验收。

2026-11-19更新：按用户要求移除效果不理想的AudioSep和SAM Audio分离方案，包括CLAP/RoBERTa、T5及DACVAE相关权重/源码、两套GPU环境、专用缓存、试验输出和npm入口。当前制作及已确认鼓组轨不依赖这些模型；基础CPU波形分析和排谱环境保留。原始音轨、人工标注和鼓谱不变。历史决策D021/D022已由D025终止，清理记录见 `out/model-cleanup-20261119-result.json`。

以下为本机当前检查与验证结果。依赖版本由 `package-lock.json` 与 `uv.lock` 锁定。

| 项目                          | 已确认状态                                                                                                                         | 后续动作                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Node.js / npm                 | 24.15.0 / 11.12.1，已安装                                                                                                          | 使用现有工程与 `package-lock.json`                             |
| React / Remotion / TypeScript | 已安装，Remotion 为 4.0.542                                                                                                        | 不为准备工作升级已有依赖                                       |
| uv / Python                   | uv 0.11.7，已创建项目独立 `.venv/`（Python 3.12.13），由 `pyproject.toml` 与 `uv.lock` 锁定                                        | 使用 `uv run` 或 `npm run analyze:audio` 执行分析脚本          |
| 音频分析库                    | 已安装并锁定 `librosa 1.0.0`、`soundfile 0.14.0`、`numpy 2.5.4`、`scipy 1.18.1`、`numba 0.68.1`、`scikit-learn 1.9.1` 等基础依赖   | 后续按实际需要再评估是否引入分轨、歌词对齐或转录工具           |
| 波形标注                      | 已安装 `wavesurfer.js 8.0.5` 并实现 React 19 + PWA 模块化多轨时间轴对轴工作台（`npm run annotate`）                                | 通过浏览器或独立桌面 PWA 播放试听，人工确认歌词轴、段落与拍点  |
| 同步画面预览                  | 已在 `apps/mv/src/Composition.tsx` 实现同步验证预览（共用 `@try-me/shared` 映射公式，支持私有音轨接入与无音源静音兜底）            | 自定义标注页后续若需页内嵌入画面，再按同版本引入 Player        |
| 独立 FFmpeg / ffprobe         | 当前 PATH 未找到；`soundfile` 已直接读取本地 FLAC，无需转码                                                                        | 需要转码或额外容器工具时再核实与配置                           |
| 原音源                        | `public/private/audio/try-me.flac`（SHA-256 `f0ec600d...f72476d`），实测 44100 Hz、2 声道 PCM_16、9248635 采样帧（209.719615 秒） | 已验证 HTTP Range 音频流与候选导入；待人工听辨确认段落与第一拍 |

准备任务按顺序执行：

- [x] 用 uv 建立 Python 3.12 的项目环境，使用 `pyproject.toml` 与 `uv.lock` 管理分析依赖；`.venv/` 不提交。
- [x] 安装基础分析库并做一次短片段读取验证，确认能读取本地 FLAC；保留原文件，不默认转码。
- [x] 编写可复现分析入口，记录输入哈希、工具版本、参数和输出位置。
- [x] 生成时长、波形、候选拍点、起音与能量变化；不将候选结果自动标为已确认。
- [x] 实现最小本地标注界面：播放、缩放、片段循环、添加/移动标记、备注、脚本构想、Agent 评论导出、保存与重新载入，并支持实时歌词字幕对照与逐句对轴微调（`local/annotations/lyrics/`）。
- [ ] 人工听辨校正一段约 10–20 秒的时间线及全曲歌词轴（已预置全曲 12 段落 `P001`–`P012`、63 句歌词对轴 `L001`–`L063`、`CLIP_01` `54.750s–71.960s` 草稿与 Remotion `MyComp` 同步预览，待用户试听确认）。

普通 CPU 即可开始基础信号分析；第一阶段不要求 GPU、训练数据或用户提供声音模型。分轨、歌词对齐和音符转录按实际困难再引入，不先安装整套模型栈。

## Agent 与用户如何配合

- 分析工具提供候选数据：拍点、起音、能量和声音变化等。
- Agent 编写并运行工具、解读数据和图表、提出段落草稿、实现时间线与画面；说明实际分析过什么、还不能确认什么。
- 用户通过播放与预览确认听感、视觉方向和表达重点，可直接说“这里提前一点”“这句结束后再出字”，无需先掌握剪辑术语。
- Skill 提供工作方法与 API 用法，不代替音乐分析模型，也不构成已经听辨音频的证据。

闭环：自动分析草稿 → 片段播放与人工校正 → 声音事件标记 → 镜头设计 → Remotion 预览 → 根据反馈调整。

拍点不等于每小节第一拍，波形峰值不等于剪辑点，频谱变化不等于确定的乐器或情绪。歌曲段落、重拍位置和歌词边界必须保留确认状态；不要求每一拍都切镜头。

## 数据与时间规则

以下为计划结构，实施时按需创建：

| 数据                                           | 计划位置                                              | 规则                                                                                     |
| ---------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 自动分析、参数、图表                           | `local/analysis/`                                     | 可重新生成，标注为候选，不提交 Git                                                       |
| 统一多轨时间轴主文件与 Agent 协作简报          | `annotations/try-me.timeline.json`、`annotations/agent-brief.md` | 受 Git 追踪（见 `D006`），承载歌词、结构、节拍、效果音、分镜等多条独立或重叠时间轴与脚本 |
| 本地工作台备份与 `.ass`/`.lrc` 派生字幕        | `local/annotations/`、`local/annotations/lyrics/`     | 与机器结果分开，重跑分析不得覆盖；每次保存与 `annotations/try-me.timeline.json` 双向同步 |
| 需要在浏览器加载的分析派生数据、分轨或工作音频 | `public/private/`                                     | 保持私有，登记与原音源的关系                                                             |
| 可公开的镜头安排与执行时间线                   | `apps/mv/src/timeline/`                               | 按需从已确认的时间线生成 Remotion 场景执行数据                                           |
| 段落解释、创作目的、镜头状态                   | `docs/`                                               | 引用稳定 ID，与代码保持一致                                                              |

每批分析关联音源哈希、工具与参数，换音源时先检查标记是否仍然适用。分析结果保留秒数或采样位置及采样率，进入 Remotion 时统一加片头偏移并转换成整数帧；分析工具的特征帧与视频帧不是同一单位。FPS 变更时从原始时间重新计算，不反复换算已舍入的帧号。

标记使用稳定 ID，并记录来源（自动 / 人工）、状态（候选 / 已确认）、时间或区间、备注与关联镜头。重新分析产生新候选，不覆盖用户修订。保存后必须能重新载入；标注修改应能在后续工作中继续使用。

标注界面与画面预览使用统一的播放时间映射，明确音频零点和全片零点的关系；避免两个独立播放器各自计时造成漂移。先验证跳转、循环、暂停恢复及片头偏移，再扩展界面。

## 需要时再增加的能力

| 需求                   | 候选工具                         | 使用边界                                   |
| ---------------------- | -------------------------------- | ------------------------------------------ |
| 混音干扰鼓点或人声分析 | Demucs 等分轨模型                | 分离结果可能串音；最终配乐使用原音源       |
| 句级或逐字歌词动画     | 已核对文本 + WhisperX 等对齐工具 | 先做句级标注；语音模型用于歌唱时须逐段复核 |
| 旋律音高驱动画面       | Basic Pitch 等音符转录工具       | 作为音符候选，不假定能生成完整可靠的编曲谱 |
| 音量、频谱驱动视觉细节 | Remotion 音频工具                | 辅助连续动画，不替代镜头与段落设计         |

先完成时间点与段落标注，再判断是否需要乐谱。模型权重与分轨结果保存在本地；真正引入工具时再验证当前版本、Windows 兼容性、硬件需求和安装方式。

## 资料入口

- [librosa 安装](https://librosa.org/doc/latest/install.html)与[节拍跟踪](https://librosa.org/doc/main/api/generated/librosa.beat.beat_track.html)
- [wavesurfer.js 波形及标注插件](https://wavesurfer.xyz/)
- [Remotion Player 安装及版本要求](https://www.remotion.dev/docs/player/installation)
- [Remotion 音频可视化](https://www.remotion.dev/docs/visualize-audio)
- [Demucs](https://github.com/facebookresearch/demucs)、[WhisperX](https://github.com/m-bain/whisperX)、[Basic Pitch](https://github.com/spotify/basic-pitch)
