# 本地音频分析与复现工具

本目录保留已完成项目的可复现音频处理、鼓谱导出与 MV 回归测试脚本（早期已被已确认鼓谱 v2 取代的一次性探索脚本已于 D051 清理）。所有工具仅使用根 `.venv/` 中的基础 CPU 依赖（`librosa`、`soundfile`、`numpy`、`scipy`），不修改原始 FLAC 音源。

## 1. 基础音频校验与候选分析

校验本地 `public/private/audio/try-me.flac` 并生成时长、波形包络与候选拍点到 `local/analysis/`：

```bash
uv sync
npm run analyze:audio
```

## 2. 终局副歌采样级平滑剪辑（D047）

基于原 FLAC 生成本地私有平滑剪辑音轨 `public/private/audio/try-me-final-chorus-smooth.flac`（40ms 互补余弦交叉淡化，无变速/变调），并在 `out/final-chorus-audio-repair/` 输出校验报告与 A/B 片段：

```bash
uv run python tools/audio-analyzer/repair-final-chorus.py
```

若不运行此步骤，主 MV 仍可自动回退到原 FLAC 双段播放；若本地没有任何私有音频，则自动以静音视觉模式预览与渲染。

## 3. 已确认全曲鼓组导出（952 点）

将 `annotations/try-me.timeline.json` 中已确认的 `grp_score_drums_v2` 四声部鼓组导出为 Remotion 执行数据 `apps/mv/src/timeline/score-drums-v2.ts`：

```bash
node tools/audio-analyzer/export-score-drums-v2.ts
```

如需将已确认全曲 952 点鼓谱排为 3 页 A4 PDF / MusicXML（需在独立 Python 环境中安装 `score-requirements.txt` 中的排谱依赖）：

```bash
npm run annotate:project -- read --out out/full-score-before.json
python tools/audio-analyzer/export-percussion-score.py --snapshot out/full-score-before.json --output out/percussion-score
```

## 4. MV 节拍、骨骼姿态与歌词终端回归测试

```bash
npm run test:mv
```

包含：
- `test-verse1-rhythm.ts`：关键姿态整数帧校验、连续拍点网格、Hey 挥手半拍对齐、前奏键盘按放与四足接地校验（在未放置本地私有 `local/analysis/rhythm-v1/analysis.json` 的干净克隆中自动跳过私有对照项）。
- `test-lyric-terminal.ts`：歌词终端与 `annotations/try-me.timeline.json` 的起止边界、整句滚动与 `L005` 键入交互校验。
