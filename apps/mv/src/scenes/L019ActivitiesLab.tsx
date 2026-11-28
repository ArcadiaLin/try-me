import React from "react";
import {
  AbsoluteFill,
  Composition,
  getStaticFiles,
  Html5Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdPose } from "../components/clawd/types";
import {
  LyricTerminal,
  RhythmPopups,
  StageDeck,
} from "../components/environment";
import { fourPointStarPath } from "../components/environment/ChorusLyrics";
import { withOutputCanvas } from "../components/OutputCanvas";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../styles/palette";
import { MINI_CLAWD_BOTTOM, MINI_CLAWD_WIDTH } from "../performances/ChorusCowork";
import {
  beatPosition,
  rhythmMotion,
  VERSE1_RHYTHM,
} from "../timeline/verse1";
import {
  VERSE1_LYRIC_CUES,
  type LyricTerminalCue,
} from "../timeline/verse1-lyrics";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const POP_FONT =
  '"Arial Black", "Impact", "Fredoka", "Hiragino Maru Gothic ProN", sans-serif';
const MONO_FONT =
  '"Cascadia Mono", "JetBrains Mono", Consolas, "Yu Gothic UI", "Microsoft YaHei", monospace';

/** 局部对比样片区间：73.90s → 81.15s（完整覆盖 L019 73.975s–76.510s 与 L020 76.521s–80.980s，不改动主轴） */
export const L019_LAB_START_SEC = 73.9;
export const L019_LAB_END_SEC = 81.15;
export const L019_LAB_FRAMES = Math.round(
  (L019_LAB_END_SEC - L019_LAB_START_SEC) * VIDEO_FPS,
);

const L019_START = 73.975;
const L019_PEAK = 75.106; // 军鼓+鼓掌重拍（"anything!"）
const L019_END = 76.51;
const L020_START = 76.521;
const L020_UNROLL_START = 76.788; // 底鼓
const L020_UNROLL_LAND = 77.349; // 军鼓+鼓掌
const L020_ITEM_1 = 77.91; // 底鼓
const L020_ITEM_2 = 78.471; // 军鼓+鼓掌
const L020_ITEM_3 = 79.592; // 军鼓+鼓掌
const L020_EXIT_START = 80.68;
const L020_EXIT_END = 81.04;

/** 对比样片直接复用主轴歌词表（已包含 L019 / L020） */
const LAB_LYRIC_CUES: readonly LyricTerminalCue[] = VERSE1_LYRIC_CUES;

function hasPrivateAudio(): boolean {
  return getStaticFiles().some(
    (file) => file.name.replace(/\\/g, "/") === "private/audio/try-me.flac",
  );
}

function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

function snapPop(elapsed: number, dur = 0.16): number {
  if (elapsed <= 0) return 0;
  if (elapsed >= dur) return 1;
  const t = elapsed / dur;
  if (t < 0.55) {
    const u = t / 0.55;
    return (1 - (1 - u) ** 3) * 1.14;
  }
  const u = (t - 0.55) / 0.45;
  return 1.14 - 0.14 * (1 - (1 - u) ** 2);
}

/* ============================================================================
 * 方案 1：主角吹牛摆谱 + 夸张波普手绘长卷轴清单（冷幽默反差）
 * ========================================================================== */

const PopScrollProp: React.FC<{ sec: number }> = ({ sec }) => {
  // 1) L019: 75.106s 头顶右上方星芒 + 无框波普 "?!"
  const showExclaim = sec >= L019_PEAK - 0.01 && sec <= 76.48;
  const exEnter = snapPop(sec - L019_PEAK, 0.16);
  const exExit = smoothStep(sec, 76.22, 76.44);
  const exScale = exEnter * (1 - exExit * 0.9);
  const exBurstT = clamp01((sec - L019_PEAK) / 0.22);
  const showExBurst = sec >= L019_PEAK && sec <= L019_PEAK + 0.23;

  // 2) L020: 舞台右侧夸张拖地波普手绘长卷轴清单
  const showScroll = sec >= L020_START + 0.08 && sec <= L020_EXIT_END + 0.04;
  const appearT = snapPop(sec - (L020_START + 0.1), 0.18);
  const unrollRaw = clamp01(
    (sec - L020_UNROLL_START) / (L020_UNROLL_LAND - L020_UNROLL_START),
  );
  // 加速垂落至台面 + 啪嗒弹性回弹
  const unrollEase = 1 - (1 - unrollRaw) ** 2.6;
  const landBounce =
    sec >= L020_UNROLL_LAND && sec <= L020_UNROLL_LAND + 0.26
      ? Math.sin(((sec - L020_UNROLL_LAND) / 0.26) * Math.PI * 2) *
        Math.exp(-((sec - L020_UNROLL_LAND) / 0.11)) *
        16
      : 0;
  const rollUpT = smoothStep(sec, L020_EXIT_START, L020_EXIT_END);

  const fullHeight = 408; // 从 topY = 112 一直垂到台面 y = 520（带底部木轴贴台面）
  const curHeight = Math.max(
    18,
    (fullHeight * unrollEase + landBounce) * (1 - rollUpT * 0.96),
  );
  const scrollOpacity =
    clamp01((sec - (L020_START + 0.1)) / 0.06) * (1 - smoothStep(rollUpT, 0.72, 1));

  const scrollCx = 928;
  const topY = 112;
  const paperW = 342;
  const paperLeft = scrollCx - paperW / 2;

  const dustT = clamp01((sec - L020_UNROLL_LAND) / 0.22);
  const showDust = sec >= L020_UNROLL_LAND && sec <= L020_UNROLL_LAND + 0.23;

  const items = [
    { num: "1", label: "Business", color: POP_PALETTE.yellow, at: L020_ITEM_1 },
    { num: "2", label: "Dancing", color: POP_PALETTE.mint, at: L020_ITEM_2 },
    { num: "3", label: "Party!", color: POP_PALETTE.pink, at: L020_ITEM_3 },
  ];

  const endNoteAlpha = smoothStep(sec, L020_ITEM_3 + 0.22, L020_ITEM_3 + 0.44);

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 8,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      {/* L019: 主角头顶右上方星芒 + 无框漫画 "?!" */}
      {showExclaim && exScale > 0.02 && (
        <g
          transform={`translate(762, 266) rotate(${10 + Math.sin((sec - L019_PEAK) * 9) * 2}) scale(${exScale})`}
          opacity={1 - exExit}
        >
          {showExBurst && (
            <g opacity={1 - exBurstT}>
              {[
                { ang: -135, len: 26, c: POP_PALETTE.yellow },
                { ang: -85, len: 30, c: POP_PALETTE.mint },
                { ang: -35, len: 26, c: POP_PALETTE.pink },
                { ang: 15, len: 24, c: POP_PALETTE.yellow },
              ].map((ray, i) => {
                const rad = (ray.ang * Math.PI) / 180;
                const d0 = 36 + exBurstT * 14;
                const d1 = d0 + ray.len * (1 - exBurstT * 0.35);
                return (
                  <line
                    key={i}
                    x1={Math.cos(rad) * d0}
                    y1={Math.sin(rad) * d0}
                    x2={Math.cos(rad) * d1}
                    y2={Math.sin(rad) * d1}
                    stroke={ray.c}
                    strokeWidth={5 * (1 - exBurstT * 0.4)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}
          {/* 四角星芒 */}
          <g transform="translate(-52, -30) rotate(-14)">
            <path
              d={fourPointStarPath(18)}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
          </g>
          {/* 无框波普双层贴纸 "?!" */}
          <text
            x={4}
            y={5}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={POP_FONT}
            fontSize={72}
            fontWeight={900}
            fill={POP_PALETTE.ink}
            stroke={POP_PALETTE.ink}
            strokeWidth={16}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            ?!
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={POP_FONT}
            fontSize={72}
            fontWeight={900}
            fill={POP_PALETTE.ink}
            stroke={POP_PALETTE.ink}
            strokeWidth={16}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            ?!
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={POP_FONT}
            fontSize={72}
            fontWeight={900}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.cream}
            strokeWidth={9}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            ?!
          </text>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={POP_FONT}
            fontSize={72}
            fontWeight={900}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={4}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            ?!
          </text>
        </g>
      )}

      {/* L020: 右侧夸张波普长卷轴清单 */}
      {showScroll && scrollOpacity > 0.01 && (
        <g
          opacity={scrollOpacity}
          transform={`translate(${scrollCx}, ${topY}) scale(${appearT}) translate(${-scrollCx}, ${-topY})`}
        >
          <defs>
            <clipPath id="l019-scroll-paper-clip">
              <rect
                x={paperLeft - 12}
                y={topY}
                width={paperW + 24}
                height={curHeight}
              />
            </clipPath>
          </defs>

          {/* 卷轴纸面硬偏移投影 */}
          <rect
            x={paperLeft + 7}
            y={topY + 7}
            width={paperW}
            height={curHeight}
            rx={6}
            fill={POP_PALETTE.ink}
            opacity={0.78}
          />

          {/* 暖奶油纸面主体 */}
          <rect
            x={paperLeft}
            y={topY}
            width={paperW}
            height={curHeight}
            rx={5}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />

          {/* 纸面内部内容（随卷轴展开裁切显露） */}
          <g clipPath="url(#l019-scroll-paper-clip)">
            {/* 顶部装饰波普色带 */}
            <rect
              x={paperLeft + 16}
              y={topY + 22}
              width={paperW - 32}
              height={42}
              rx={8}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.5}
            />
            <text
              x={scrollCx}
              y={topY + 44}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={POP_FONT}
              fontSize={22}
              fontWeight={900}
              fill={POP_PALETTE.ink}
              letterSpacing={1.2}
            >
              IMPRESSIVE LIST
            </text>

            {/* 仅有 3 项的超大号清单（冷幽默反差） */}
            {items.map((item, idx) => {
              const rowY = topY + 106 + idx * 62;
              const hitScale =
                sec >= item.at ? snapPop(sec - item.at, 0.16) : 0.88;
              const active = sec >= item.at;
              return (
                <g
                  key={item.num}
                  transform={`translate(${scrollCx}, ${rowY}) scale(${hitScale}) translate(${-scrollCx}, ${-rowY})`}
                  opacity={active ? 1 : 0.42}
                >
                  {/* 左侧圆章编号 */}
                  <circle
                    cx={paperLeft + 48}
                    cy={rowY}
                    r={18}
                    fill={active ? item.color : POP_PALETTE.creamLight}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={3.5}
                  />
                  <text
                    x={paperLeft + 48}
                    y={rowY + 1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily={POP_FONT}
                    fontSize={20}
                    fontWeight={900}
                    fill={POP_PALETTE.ink}
                  >
                    {item.num}
                  </text>
                  {/* 项目名称 */}
                  <text
                    x={paperLeft + 80}
                    y={rowY + 2}
                    dominantBaseline="central"
                    fontFamily={POP_FONT}
                    fontSize={28}
                    fontWeight={900}
                    fill={POP_PALETTE.ink}
                  >
                    {item.label}
                  </text>
                  {/* 右侧波普小星芒（高亮瞬间亮起） */}
                  {active && (
                    <g transform={`translate(${paperLeft + paperW - 38}, ${rowY})`}>
                      <path
                        d={fourPointStarPath(11)}
                        fill={item.color}
                        stroke={POP_PALETTE.ink}
                        strokeWidth={2.4}
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* 下半大片留白 + 搞笑冷幽默尾注 */}
            <line
              x1={paperLeft + 34}
              y1={topY + 286}
              x2={paperLeft + paperW - 34}
              y2={topY + 286}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeDasharray="6 8"
              opacity={0.35}
            />
            <text
              x={scrollCx}
              y={topY + 332}
              textAnchor="middle"
              fontFamily={MONO_FONT}
              fontSize={16}
              fontWeight={700}
              fill={POP_PALETTE.ink}
              opacity={0.52 * endNoteAlpha}
            >
              (that&apos;s literally it!)
            </text>
          </g>

          {/* 顶部固定薄荷青卷轴木杆 */}
          <g>
            <rect
              x={paperLeft - 20}
              y={topY - 12}
              width={paperW + 40}
              height={22}
              rx={11}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
            />
            <circle
              cx={paperLeft - 18}
              cy={topY - 1}
              r={12}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <circle
              cx={paperLeft + paperW + 18}
              cy={topY - 1}
              r={12}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
          </g>

          {/* 底部随纸垂落的卷轴大木杆 */}
          <g transform={`translate(0, ${curHeight})`}>
            <rect
              x={paperLeft - 20}
              y={topY - 10}
              width={paperW + 40}
              height={24}
              rx={12}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
            />
            {/* 底部卷纸厚度横条 */}
            <rect
              x={paperLeft + 6}
              y={topY - 5}
              width={paperW - 12}
              height={7}
              rx={3.5}
              fill={POP_PALETTE.creamLight}
              opacity={0.75}
            />
            <circle
              cx={paperLeft - 18}
              cy={topY + 2}
              r={13}
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <circle
              cx={paperLeft + paperW + 18}
              cy={topY + 2}
              r={13}
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
          </g>

          {/* 卷轴触地瞬间的左右漫画小尘弧 */}
          {showDust && (
            <g opacity={(1 - dustT) * 0.9}>
              {[-1, 1].map((dir) => (
                <path
                  key={dir}
                  d={`M ${scrollCx + dir * (paperW * 0.45 + dustT * 24)} ${topY + fullHeight + 8} q ${dir * 16} ${-14 - dustT * 10} ${dir * 30} 0`}
                  fill="none"
                  stroke={POP_PALETTE.cream}
                  strokeWidth={4.5 * (1 - dustT * 0.4)}
                  strokeLinecap="round"
                />
              ))}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 方案 2：Claude Code `/` 斜杠命令万能菜单 → `cat activities.md`（极客终端风）
 * ========================================================================== */

const SlashCommandProp: React.FC<{ sec: number }> = ({ sec }) => {
  const showPanel = sec >= L019_START + 0.16 && sec <= L020_EXIT_END + 0.04;
  if (!showPanel) return null;

  const enterT = smoothStep(sec, L019_START + 0.18, L019_START + 0.36);
  const exitT = smoothStep(sec, L020_EXIT_START, L020_EXIT_END);
  const panelScale = interpolate(enterT, [0, 0.72, 1], [0.9, 1.02, 1], CLAMP) * (1 - exitT * 0.1);
  const panelX = 720 + interpolate(enterT, [0, 1], [36, 0], CLAMP) + exitT * 60;
  const panelY = 128;
  const panelW = 436;
  const panelH = 354;
  const opacity = clamp01(enterT * 2.2) * (1 - exitT);

  const isListMode = sec >= L020_START + 0.24;

  // L019 斜杠命令飞速高亮扫描（74.545s 起逐行扫过，75.667s 稳稳停在 /anything）
  const slashCommands = [
    { cmd: "/code", desc: "Write & ship full-stack apps" },
    { cmd: "/write", desc: "Draft docs, lyrics & stories" },
    { cmd: "/music", desc: "Compose chords & synth loops" },
    { cmd: "/math", desc: "Solve proofs & data analysis" },
    { cmd: "/design", desc: "Craft UI & vector graphics" },
    { cmd: "/anything", desc: "Do literally everything ✨", special: true },
  ];

  const activeCmdIdx =
    sec < 74.55
      ? 0
      : sec < 74.76
        ? 1
        : sec < 74.96
          ? 2
          : sec < 75.18
            ? 3
            : sec < 75.42
              ? 4
              : 5;

  // L020 `cat activities.md` 逐项高亮
  const activityRows = [
    {
      idx: "01",
      title: "Business",
      tag: "ready",
      tagColor: POP_PALETTE.lime,
      at: L020_UNROLL_LAND,
    },
    {
      idx: "02",
      title: "Dancing",
      tag: "groovy",
      tagColor: POP_PALETTE.yellow,
      at: L020_ITEM_2,
    },
    {
      idx: "03",
      title: "Throwing a party...",
      tag: "with you!",
      tagColor: POP_PALETTE.pink,
      at: L020_ITEM_3,
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: panelX,
        top: panelY,
        width: panelW,
        height: panelH,
        transform: `scale(${panelScale})`,
        transformOrigin: "top center",
        opacity,
        zIndex: 8,
        pointerEvents: "none",
        backgroundColor: "#11131B",
        border: "1.5px solid rgba(148, 163, 184, 0.3)",
        borderRadius: 10,
        fontFamily: MONO_FONT,
        color: "#E2E8F0",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* 极客扁平顶栏（无红黄绿圆点，遵守终端语言规范） */}
      <div
        style={{
          height: 36,
          padding: "0 14px",
          backgroundColor: "#181B26",
          borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          color: "#94A3B8",
        }}
      >
        <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>
          {isListMode ? "claude — activities.md" : "claude — commands"}
        </span>
        <span style={{ fontSize: 12, color: POP_PALETTE.mint }}>
          {isListMode ? "3 items" : "6 matches"}
        </span>
      </div>

      {/* 命令行输入提示条 */}
      <div
        style={{
          padding: "10px 14px",
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          backgroundColor: "#0D0F16",
          fontSize: 15,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>&gt;</span>
        <span style={{ color: "#F8FAFC" }}>
          {isListMode ? "cat ./activities.md" : "/"}
        </span>
        {!isListMode && (
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 16,
              backgroundColor: CLAWD_TERRACOTTA,
              opacity: Math.floor(sec * 4) % 2 === 0 ? 1 : 0.2,
            }}
          />
        )}
      </div>

      {/* 主体内容切换：L019 斜杠补全菜单 vs L020 activities.md 清单 */}
      {!isListMode ? (
        <div
          style={{
            padding: "8px 10px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            flex: 1,
          }}
        >
          {slashCommands.map((c, idx) => {
            const selected = idx === activeCmdIdx;
            return (
              <div
                key={c.cmd}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "6px 10px",
                  borderRadius: 6,
                  backgroundColor: selected
                    ? c.special
                      ? "rgba(216, 119, 87, 0.24)"
                      : "rgba(62, 214, 197, 0.14)"
                    : "transparent",
                  border: selected
                    ? `1px solid ${c.special ? CLAWD_TERRACOTTA : POP_PALETTE.mint}`
                    : "1px solid transparent",
                  fontSize: 14,
                }}
              >
                <span
                  style={{
                    color: selected
                      ? c.special
                        ? CLAWD_TERRACOTTA
                        : POP_PALETTE.mint
                      : "#CBD5E1",
                    fontWeight: selected ? 700 : 500,
                  }}
                >
                  {c.cmd}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: selected ? "#F8FAFC" : "#64748B",
                  }}
                >
                  {c.desc.replace(" ✨", "")}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            flex: 1,
          }}
        >
          <div style={{ fontSize: 13, color: "#94A3B8" }}>
            # impressive list of my activities
          </div>
          {activityRows.map((row) => {
            const active = sec >= row.at;
            const rowIn = active ? smoothStep(sec, row.at, row.at + 0.14) : 0;
            return (
              <div
                key={row.idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: 6,
                  backgroundColor: active
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.015)",
                  borderLeft: `3px solid ${active ? row.tagColor : "#334155"}`,
                  opacity: active ? 0.3 + 0.7 * rowIn : 0.28,
                  transform: `translateX(${active ? (1 - rowIn) * 14 : 10}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ color: row.tagColor, fontWeight: 700, fontSize: 14 }}>
                    [{row.idx}]
                  </span>
                  <span style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700 }}>
                    {row.title}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#0B0C12",
                    backgroundColor: row.tagColor,
                    padding: "2px 8px",
                    borderRadius: 4,
                    opacity: active ? 1 : 0,
                  }}
                >
                  {row.tag}
                </span>
              </div>
            );
          })}
          <div
            style={{
              marginTop: "auto",
              fontSize: 12,
              color: "#64748B",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>status: ready</span>
            <span style={{ color: POP_PALETTE.lime }}>0 limits</span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 共享对比舞台容器（支持 variant: "scroll" | "slash"）
 * ========================================================================== */

interface L019ActivitiesLabSceneProps {
  variant: "scroll" | "slash";
  silentPreview?: boolean;
}

const L019ActivitiesLabScene: React.FC<L019ActivitiesLabSceneProps> = ({
  variant,
  silentPreview = false,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round(L019_LAB_START_SEC * fps);
  const frame = localFrame + startFrame;
  const sec = frame / fps;
  const authoredFrame = (frame * VERSE1_RHYTHM.fps) / fps;
  const beatPos = beatPosition(authoredFrame, VERSE1_RHYTHM.beatFrames);
  const rhythm = rhythmMotion(sec, beatPos);

  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 方案 1（scroll）：L019 在正中央摆谱，L020 轻巧左移给右侧长卷轴让位；
  // 方案 2（slash）：L019 起就轻巧左移给右侧 `/` 面板让位。
  const shiftLeftT =
    variant === "scroll"
      ? smoothStep(sec, L019_END - 0.12, L020_START + 0.16) *
        (1 - smoothStep(sec, L020_EXIT_START, L020_EXIT_END))
      : smoothStep(sec, L019_START + 0.08, L019_START + 0.34) *
        (1 - smoothStep(sec, L020_EXIT_START, L020_EXIT_END));

  const mainX = (variant === "scroll" ? -105 : -118) * shiftLeftT;
  const miniX = -268 - 64 * shiftLeftT;

  // 主角动作编排
  const curiousLean =
    variant === "scroll"
      ? smoothStep(sec, L019_START + 0.06, L019_START + 0.28) *
        (1 - smoothStep(sec, L019_PEAK - 0.1, L019_PEAK))
      : 0;
  const proudShow =
    smoothStep(sec, L019_PEAK - 0.02, L019_PEAK + 0.08) *
    (1 - smoothStep(sec, L019_END - 0.18, L019_END));
  const presentList =
    smoothStep(sec, L020_UNROLL_START, L020_UNROLL_START + 0.16) *
    (1 - smoothStep(sec, L020_EXIT_START - 0.1, L020_EXIT_START + 0.1));

  const mainHop =
    -20 * pulseSin(sec, L019_PEAK, 0.2) -
    12 * pulseSin(sec, L020_UNROLL_LAND, 0.16);

  const mainPose: ClawdPose = {
    ...idle,
    torsoTiltDeg:
      idle.torsoTiltDeg - 7 * curiousLean + 4 * proudShow + 2.5 * presentList,
    leftArmExtend: idle.leftArmExtend + 0.32 * proudShow,
    leftArmOffsetY: idle.leftArmOffsetY - 0.85 * proudShow,
    rightArmExtend:
      idle.rightArmExtend + 0.35 * proudShow + 0.38 * presentList,
    rightArmOffsetY:
      idle.rightArmOffsetY -
      0.95 * proudShow -
      0.75 * presentList -
      0.5 * curiousLean,
  };

  const mainHappy =
    (sec >= L019_PEAK && sec < L019_END) ||
    (sec >= L020_UNROLL_LAND && sec < L020_UNROLL_LAND + 0.45) ||
    (sec >= L020_ITEM_3 && sec < L020_EXIT_START);

  const mainLookX =
    variant === "scroll"
      ? interpolate(
          sec,
          [L019_START, L019_END, L020_START + 0.18, L020_EXIT_START, L020_EXIT_END],
          [0, 0, 0.44, 0.42, 0],
          CLAMP,
        )
      : interpolate(
          sec,
          [L019_START, L019_START + 0.24, L020_EXIT_START, L020_EXIT_END],
          [0, 0.42, 0.42, 0],
          CLAMP,
        );
  const mainLookY =
    variant === "scroll"
      ? interpolate(
          sec,
          [L020_UNROLL_START, L020_UNROLL_LAND, L020_ITEM_3, L020_EXIT_END],
          [-0.26, 0.08, 0.14, 0],
          CLAMP,
        )
      : interpolate(
          sec,
          [L019_START + 0.2, L020_ITEM_3, L020_EXIT_END],
          [-0.14, 0.06, 0],
          CLAMP,
        );

  // 左侧小贝雷帽 Clawd 捧场小动作
  const miniHop =
    -18 * pulseSin(sec, L019_PEAK, 0.18) -
    14 * pulseSin(sec, 75.667, 0.16) -
    14 * pulseSin(sec, L020_ITEM_3, 0.18);
  const miniCheer =
    pulseSin(sec, L019_PEAK, 0.32) + pulseSin(sec, L020_ITEM_3, 0.34);
  const miniDanceSway = (rhythm?.sway ?? 0) * 3.8;
  const miniDanceBounce = (rhythm?.pulse ?? 0) * 0.36;

  const miniPose: ClawdPose = {
    ...idle,
    bodyOffsetX: idle.bodyOffsetX + miniDanceSway * 0.18,
    bodyOffsetY: idle.bodyOffsetY + miniDanceBounce,
    torsoTiltDeg: idle.torsoTiltDeg + miniDanceSway * 1.15,
    leftArmExtend: idle.leftArmExtend + 0.25 * miniCheer,
    leftArmOffsetY: idle.leftArmOffsetY - 1.1 * miniCheer,
    rightArmExtend: idle.rightArmExtend + 0.25 * miniCheer,
    rightArmOffsetY: idle.rightArmOffsetY - 1.1 * miniCheer,
  };

  const canPlayAudio = !silentPreview && hasPrivateAudio();

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 44%, #1E1C2A 0%, #12111A 68%, #0B0B11 100%)",
        color: "#F8FAFC",
        fontFamily:
          '"Inter", "Noto Sans SC", "Hiragino Sans", "Microsoft YaHei", sans-serif',
        overflow: "hidden",
      }}
    >
      {canPlayAudio && (
        <Html5Audio
          src={staticFile("private/audio/try-me.flac")}
          trimBefore={startFrame}
        />
      )}

      <StageDeck clawdStageX={mainX} />
      <LyricTerminal
        frame={frame}
        fps={fps}
        beatPos={beatPos}
        cues={LAB_LYRIC_CUES}
      />
      <RhythmPopups sec={sec} />

      {/* 方案 1 / 方案 2 专属道具层 */}
      {variant === "scroll" ? (
        <PopScrollProp sec={sec} />
      ) : (
        <SlashCommandProp sec={sec} />
      )}

      {/* 左侧戴薄荷贝雷帽 + 左胸工牌的小 Clawd */}
      <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: MINI_CLAWD_BOTTOM,
            transform: `translateX(-50%) translateX(${miniX}px) translateY(${miniHop}px)`,
            transformOrigin: "bottom center",
          }}
        >
          <Clawd
            width={MINI_CLAWD_WIDTH}
            pose={miniPose}
            action="idle"
            actionProgress={0}
            eyes={miniCheer > 0.2 ? "happy" : "normal"}
            mouth="none"
            outfit="none"
            prop="none"
            agentBadge
            agentHat="beret"
            lookOffset={{ x: 0.42, y: -0.08 }}
            rhythm={rhythm}
          />
        </div>
      </AbsoluteFill>

      {/* 主角 Clawd */}
      <AbsoluteFill style={{ zIndex: 6, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 162,
            transform: `translateX(-50%) translateX(${mainX}px) translateY(${mainHop}px)`,
            transformOrigin: "bottom center",
          }}
        >
          <Clawd
            width={310}
            pose={mainPose}
            action="idle"
            actionProgress={0}
            eyes={mainHappy ? "happy" : "normal"}
            mouth="none"
            outfit="none"
            prop="none"
            lookOffset={{ x: mainLookX, y: mainLookY }}
            rhythm={rhythm}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ScrollLabOutput = withOutputCanvas(() => (
  <L019ActivitiesLabScene variant="scroll" />
));
const SlashLabOutput = withOutputCanvas(() => (
  <L019ActivitiesLabScene variant="slash" />
));

export const L019ActivitiesLabCompositions: React.FC = () => {
  return (
    <>
      <Composition
        id="L019LabScroll"
        component={ScrollLabOutput}
        durationInFrames={L019_LAB_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
      <Composition
        id="L019LabSlash"
        component={SlashLabOutput}
        durationInFrames={L019_LAB_FRAMES}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
