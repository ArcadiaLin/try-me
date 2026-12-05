import React from "react";
import { interpolate } from "remotion";
import { CLAMP, smoothStep, snapPop } from "../../animation/clawd/motion-style";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../../styles/palette";
import {
  S008_DREAM_START,
  S008_FRENZY_START,
  S008_START,
  S009_END,
  S010_START,
  STAIR_LANDING_ELEV,
} from "./timeline";

const TERMINAL_MONO_FONT =
  '"JetBrains Mono", "Cascadia Mono", "Consolas", monospace';
const COMIC_FONT =
  '"Fredoka", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

interface DreamMemoryCard {
  id: string;
  tag: string;
  formula: string;
  sub: string;
  accent: string;
}

const DREAM_MEMORY_CARDS: readonly DreamMemoryCard[] = [
  {
    id: "MEM-01",
    tag: "WARM-UP",
    formula: "C(20,10) < 4¹⁰",
    sub: "size bound",
    accent: POP_PALETTE.yellow,
  },
  {
    id: "MEM-02",
    tag: "AUX POLY",
    formula: "F(t) · mult ≥ 2",
    sub: "heavy degree",
    accent: POP_PALETTE.mint,
  },
  {
    id: "MEM-03",
    tag: "LIFT CHAIN",
    formula: "Θ-lift step ↑",
    sub: "zero-free strip",
    accent: POP_PALETTE.yellow,
  },
  {
    id: "MEM-04",
    tag: "BOTTLENECK",
    formula: "size cost ↑↑",
    sub: "too large!",
    accent: POP_PALETTE.pink,
  },
  {
    id: "MEM-05",
    tag: "INSIGHT",
    formula: "m ≍ √x  ?",
    sub: "balance key",
    accent: POP_PALETTE.lime,
  },
];

const FLYING_NOTES_LEFT = [
  { tOffset: 0.2, label: "F(t)", dx: -24, rot: -14 },
  { tOffset: 0.95, label: "deg↑", dx: 18, rot: 10 },
  { tOffset: 1.75, label: "p^k", dx: -16, rot: -8 },
  { tOffset: 2.55, label: "Σ a_n", dx: 22, rot: 12 },
  { tOffset: 3.35, label: "c_j", dx: -20, rot: -11 },
] as const;

const FLYING_NOTES_RIGHT = [
  { tOffset: 0.45, label: "Θ_m", dx: 22, rot: 12 },
  { tOffset: 1.25, label: "R_d", dx: -18, rot: -10 },
  { tOffset: 2.05, label: "≤4^n", dx: 16, rot: 9 },
  { tOffset: 2.85, label: "ξ(s)", dx: -22, rot: -13 },
  { tOffset: 3.6, label: "O(x)", dx: 20, rot: 8 },
] as const;

// 5 张记忆卡精准卡在 L044 的 E014 真实拍点/重音上，制造干脆利落的节拍律动
const DREAM_CARD_BEATS = [
  150.806, // Beat 5 (L044 开头)：面板弹入，MEM-01 到位
  151.086, // +半拍：咔哒切到 MEM-02
  151.366, // Beat 6：咔哒切到 MEM-03
  151.74, // E3 重音：咔哒切到 MEM-04 (BOTTLENECK)
  152.114, // E3 第二重音：咔哒锁死 MEM-05 (m ≍ √x ?)
] as const;

function sampleDreamCardMotion(sec: number): {
  cardFloat: number;
  activeIdx: number;
  beatKick: number;
} {
  let cardFloat = 0;
  let activeIdx = 0;
  let beatKick = 0;
  for (let i = 1; i < DREAM_CARD_BEATS.length; i++) {
    const t0 = DREAM_CARD_BEATS[i];
    if (sec >= t0) {
      const p = clamp01((sec - t0) / 0.17);
      // 干脆的 easeOutBack 轻过冲咔哒吸附
      const c1 = 1.45;
      const c3 = c1 + 1;
      const snapped = 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2;
      cardFloat = i - 1 + snapped;
      activeIdx = p > 0.45 ? i : i - 1;
      beatKick = Math.max(beatKick, Math.sin(clamp01((sec - t0) / 0.18) * Math.PI));
    }
  }
  // 首张卡弹出时也给一个轻快的聚焦框弹跳
  if (sec >= DREAM_CARD_BEATS[0] && sec < DREAM_CARD_BEATS[0] + 0.18) {
    beatKick = Math.max(
      beatKick,
      Math.sin(clamp01((sec - DREAM_CARD_BEATS[0]) / 0.18) * Math.PI),
    );
  }
  return { cardFloat, activeIdx, beatKick };
}

/**
 * L043–L044（148.44s → 152.93s）：
 * 1. 两侧 #2/#3 面对高强度辅助多项式演算，抱厚草稿本高速奋笔疾书（原生外侧爪握笔，绝不画第三只手），
 *    头侧冒小汗滴、本子上方间歇飘起细碎算式纸片；
 * 2. 主角先跟拍看两拍再于 150.245s 歪身坐下，150.806s (L044 第一拍) 闭眼完全静止打盹，右上方飘起手绘漫画 z/Z；
 * 3. 主角头顶浮现极客终端风 `dreaming` 记忆整理轨道：5 张黎曼猜想证明线索卡片随 E014 真实拍点咔哒滑入聚焦框，
 *    最后在 152.114s 定格 `m ≍ √x ?`，自然衔接 L045 醒来突破。
 */
export const L043L044DreamingStage: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S008_START - 0.08 || sec > S010_START + 0.14) return null;

  const enterT = smoothStep(sec, S008_START, S008_START + 0.22);
  const exitT = smoothStep(sec, S010_START - 0.2, S010_START + 0.08);
  const masterOpacity = enterT * (1 - exitT);

  // 同步 actors.tsx 的 #2/#3 水平站位（±254 → ±246）
  const settle = smoothStep(sec, S008_START, S008_FRENZY_START);
  const mini2X = 640 + interpolate(settle, [0, 1], [-254, -246], CLAMP);
  const mini3X = 640 + interpolate(settle, [0, 1], [254, 246], CLAMP);
  const frenzy = smoothStep(
    sec,
    S008_FRENZY_START - 0.08,
    S008_FRENZY_START + 0.14,
  );

  const leftPadX = mini2X - 46;
  const rightPadX = mini3X + 46;
  const padY = 516;
  const leftPenDx = Math.sin(sec * 48) * 5.2 * frenzy;
  const leftPenDy = Math.cos(sec * 34) * 3.0 * frenzy;
  const rightPenDx = Math.sin(sec * 50 + 0.9) * 5.2 * frenzy;
  const rightPenDy = Math.cos(sec * 36 + 0.5) * 3.0 * frenzy;

  // Dreaming 终端轨道在 L044 第一拍 (150.806s) 干脆 Snap-Pop 弹入，句尾 152.72s 干脆收起
  const dreamPop =
    sec >= S008_DREAM_START - 0.04
      ? snapPop(clamp01((sec - (S008_DREAM_START - 0.04)) / 0.16), 0.1)
      : 0;
  const dreamExit = smoothStep(sec, S009_END - 0.22, S009_END - 0.02);
  const dreamOpacity = clamp01(dreamPop) * (1 - dreamExit);

  const {
    cardFloat: activeCardFloat,
    activeIdx: activeCardIdx,
    beatKick,
  } = sampleDreamCardMotion(sec);
  const totalSlots = DREAM_MEMORY_CARDS.length - 1;
  const dreamProg = clamp01(activeCardFloat / totalSlots);
  const cardW = 144;
  const cardGap = 12;
  const cardStep = cardW + cardGap;
  const viewportW = 420;
  // 让当前 activeCardFloat 对齐视口正中
  const trackOffsetX = viewportW / 2 - cardW / 2 - activeCardFloat * cardStep;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 7,
        pointerEvents: "none",
        opacity: masterOpacity,
      }}
    >
      {/* ── 1. 左侧 #2 厚草稿本 + 高速铅笔（贴原生左爪，scale 0.82，眼睛 100% 露出） ── */}
      <div
        style={{
          position: "absolute",
          left: leftPadX,
          top: padY,
          transform: "translate(-50%, -50%) rotate(-10deg) scale(0.82)",
        }}
      >
        <svg
          width={58}
          height={54}
          viewBox="-6 -8 58 54"
          style={{ overflow: "visible" }}
        >
          <rect x={6} y={10} width={40} height={32} rx={4} fill={POP_PALETTE.ink} />
          <rect
            x={3}
            y={7}
            width={40}
            height={32}
            rx={4}
            fill="#D8C9A8"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          <rect
            x={1}
            y={4}
            width={40}
            height={32}
            rx={4}
            fill="#EFE2C6"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.4}
          />
          <rect
            x={0}
            y={0}
            width={40}
            height={32}
            rx={4}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={3}
          />
          <rect
            x={0}
            y={0}
            width={40}
            height={8}
            rx={3}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          <line
            x1={6}
            y1={14}
            x2={34}
            y2={14}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1={6}
            y1={20}
            x2={31}
            y2={20}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1={6}
            y1={26}
            x2={25}
            y2={26}
            stroke={POP_PALETTE.mint}
            strokeWidth={2}
            strokeLinecap="round"
          />
          {/* 高速写字铅笔 */}
          <g
            transform={`translate(${24 + leftPenDx}, ${14 + leftPenDy}) rotate(${-30 + Math.sin(sec * 42) * 8})`}
          >
            <rect
              x={-3}
              y={-22}
              width={6}
              height={20}
              rx={2}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.2}
            />
            <polygon points="-3,-2 3,-2 0,4" fill={POP_PALETTE.ink} />
          </g>
        </svg>
      </div>

      {/* ── 2. 右侧 #3 厚草稿本 + 高速铅笔（贴原生右爪，scale 0.82） ── */}
      <div
        style={{
          position: "absolute",
          left: rightPadX,
          top: padY,
          transform: "translate(-50%, -50%) rotate(10deg) scale(0.82)",
        }}
      >
        <svg
          width={58}
          height={54}
          viewBox="-6 -8 58 54"
          style={{ overflow: "visible" }}
        >
          <rect x={6} y={10} width={40} height={32} rx={4} fill={POP_PALETTE.ink} />
          <rect
            x={3}
            y={7}
            width={40}
            height={32}
            rx={4}
            fill="#D8C9A8"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          <rect
            x={1}
            y={4}
            width={40}
            height={32}
            rx={4}
            fill="#EFE2C6"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.4}
          />
          <rect
            x={0}
            y={0}
            width={40}
            height={32}
            rx={4}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={3}
          />
          <rect
            x={0}
            y={0}
            width={40}
            height={8}
            rx={3}
            fill={POP_PALETTE.mint}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          <line
            x1={6}
            y1={14}
            x2={34}
            y2={14}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1={6}
            y1={20}
            x2={31}
            y2={20}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <line
            x1={6}
            y1={26}
            x2={26}
            y2={26}
            stroke={POP_PALETTE.yellow}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <g
            transform={`translate(${16 + rightPenDx}, ${14 + rightPenDy}) rotate(${30 - Math.sin(sec * 44) * 8})`}
          >
            <rect
              x={-3}
              y={-22}
              width={6}
              height={20}
              rx={2}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.2}
            />
            <polygon points="-3,-2 3,-2 0,4" fill={POP_PALETTE.ink} />
          </g>
        </svg>
      </div>

      {/* ── 3. 奋笔疾书飞出的细碎算式纸片 + 手绘小汗滴 + 主角睡眠 z/Z（同一 SVG 层） ── */}
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* 左侧 #2 飘起的小算式便签 */}
        {FLYING_NOTES_LEFT.map((note) => {
          const age = sec - (S008_FRENZY_START + note.tOffset);
          if (age < 0 || age > 0.92) return null;
          const t = age / 0.92;
          const op = smoothStep(t, 0, 0.16) * (1 - smoothStep(t, 0.62, 1));
          const nx = leftPadX - 4 + note.dx * t;
          const ny = 472 - t * 62;
          return (
            <g
              key={`ln-${note.tOffset}`}
              transform={`translate(${nx}, ${ny}) rotate(${note.rot}) scale(${0.78 + t * 0.14})`}
              opacity={op}
            >
              <rect
                x={-20}
                y={-12}
                width={44}
                height={24}
                rx={5}
                fill={POP_PALETTE.ink}
                transform="translate(2.5, 2.5)"
              />
              <rect
                x={-20}
                y={-12}
                width={44}
                height={24}
                rx={5}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.6}
              />
              <text
                x={2}
                y={4.5}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={11.5}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                {note.label}
              </text>
            </g>
          );
        })}

        {/* 右侧 #3 飘起的小算式便签 */}
        {FLYING_NOTES_RIGHT.map((note) => {
          const age = sec - (S008_FRENZY_START + note.tOffset);
          if (age < 0 || age > 0.92) return null;
          const t = age / 0.92;
          const op = smoothStep(t, 0, 0.16) * (1 - smoothStep(t, 0.62, 1));
          const nx = rightPadX + 4 + note.dx * t;
          const ny = 472 - t * 62;
          return (
            <g
              key={`rn-${note.tOffset}`}
              transform={`translate(${nx}, ${ny}) rotate(${note.rot}) scale(${0.78 + t * 0.14})`}
              opacity={op}
            >
              <rect
                x={-20}
                y={-12}
                width={44}
                height={24}
                rx={5}
                fill={POP_PALETTE.ink}
                transform="translate(2.5, 2.5)"
              />
              <rect
                x={-20}
                y={-12}
                width={44}
                height={24}
                rx={5}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.6}
              />
              <text
                x={2}
                y={4.5}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={11.5}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                {note.label}
              </text>
            </g>
          );
        })}

        {/* 两小弟头侧极简手绘薄荷漫画小汗滴（周期性冒出，体现埋头苦算） */}
        {frenzy > 0.5 &&
          [
            { cx: mini2X + 44, phase: 0 },
            { cx: mini3X - 44, phase: 0.48 },
          ].map((sw) => {
            const cyc = ((sec - S008_FRENZY_START + sw.phase) % 0.95) / 0.95;
            if (cyc < 0 || cyc > 0.62) return null;
            const t = cyc / 0.62;
            const op = smoothStep(t, 0, 0.18) * (1 - smoothStep(t, 0.68, 1));
            const dy = t * 14;
            return (
              <g
                key={`sw-${sw.phase}`}
                transform={`translate(${sw.cx}, ${442 + dy})`}
                opacity={op}
              >
                <path
                  d="M 0 -9 C 5 -2, 6 4, 0 8 C -6 4, -5 -2, 0 -9 Z"
                  fill={POP_PALETTE.mintLight}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

        {/* 主角盘脚打盹时右上方飘起的手绘漫画 z / Z（克制 2 枚，无 emoji） */}
        {dreamOpacity > 0.05 &&
          [
            { phase: 0.0, size: 17, xBase: 734, yBase: 368 - STAIR_LANDING_ELEV },
            { phase: 0.52, size: 22, xBase: 750, yBase: 350 - STAIR_LANDING_ELEV },
          ].map((zz) => {
            const cyc = ((sec - S008_DREAM_START + zz.phase * 1.4) % 1.4) / 1.4;
            const op =
              smoothStep(cyc, 0, 0.2) *
              (1 - smoothStep(cyc, 0.68, 1)) *
              dreamOpacity;
            const zx = zz.xBase + Math.sin(cyc * Math.PI * 2) * 5 + cyc * 14;
            const zy = zz.yBase - cyc * 32;
            return (
              <text
                key={`zz-${zz.phase}`}
                x={zx}
                y={zy}
                fontFamily={COMIC_FONT}
                fontSize={zz.size}
                fontWeight={900}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={4.2}
                paintOrder="stroke"
                strokeLinejoin="round"
                opacity={op}
              >
                {zz.size > 19 ? "Z" : "z"}
              </text>
            );
          })}
      </svg>

      {/* ── 4. 主角头顶：漫画云朵思考气泡（D049 主角坐在休息平台上，整体随平台高度上移）内嵌 dreaming 记忆滑轨 ── */}
      {dreamOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 368,
            top: 150 - STAIR_LANDING_ELEV,
            width: 544,
            height: 214,
            opacity: dreamOpacity,
            transform: `translateY(${(1 - Math.min(1, dreamPop)) * 12}px) scale(${0.92 + dreamPop * 0.08})`,
            transformOrigin: "center bottom",
          }}
        >
          {/* 外层漫画云朵思考气泡（暖奶油云朵 + 茄紫深墨粗轮廓 + 硬投影 + 底部两颗小圆泡尾巴） */}
          <svg
            width={544}
            height={238}
            viewBox="0 0 544 238"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              overflow: "visible",
            }}
          >
            {/* 云朵硬偏移投影 */}
            <path
              d="M 88 26 C 102 4, 152 2, 178 18 C 204 0, 266 0, 294 16 C 324 0, 384 2, 408 20 C 444 10, 496 24, 506 58 C 534 72, 538 118, 514 144 C 524 176, 488 204, 444 196 C 420 212, 368 214, 340 198 C 308 214, 246 214, 214 198 C 182 214, 128 212, 102 196 C 58 204, 22 178, 32 144 C 8 118, 12 72, 40 58 C 46 32, 68 20, 88 26 Z"
              fill={POP_PALETTE.ink}
              transform="translate(6, 7)"
            />
            {/* 云朵暖奶油主体 */}
            <path
              d="M 88 26 C 102 4, 152 2, 178 18 C 204 0, 266 0, 294 16 C 324 0, 384 2, 408 20 C 444 10, 496 24, 506 58 C 534 72, 538 118, 514 144 C 524 176, 488 204, 444 196 C 420 212, 368 214, 340 198 C 308 214, 246 214, 214 198 C 182 214, 128 212, 102 196 C 58 204, 22 178, 32 144 C 8 118, 12 72, 40 58 C 46 32, 68 20, 88 26 Z"
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
            {/* 指向打盹主角头顶的两颗经典漫画思考小圆泡 */}
            <circle cx={275} cy={222} r={10.5} fill={POP_PALETTE.ink} />
            <circle
              cx={272}
              cy={219}
              r={10.5}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            <circle cx={263} cy={243} r={6.5} fill={POP_PALETTE.ink} />
            <circle
              cx={261}
              cy={241}
              r={6.5}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
          </svg>

          {/* 云朵内部：dreaming 标题 + 记忆卡片滑轨视口 + 滑块进度条（四周留足饱满奶油云边） */}
          <div
            style={{
              position: "relative",
              padding: "30px 62px 24px",
              boxSizing: "border-box",
              fontFamily: TERMINAL_MONO_FONT,
            }}
          >
            {/* 顶栏：dreaming 状态指示 + 记忆序号 */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    background: CLAWD_TERRACOTTA,
                    opacity: 0.65 + 0.35 * Math.sin(sec * 5.2),
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 900,
                    color: POP_PALETTE.ink,
                    letterSpacing: "0.02em",
                  }}
                >
                  dreaming
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "rgba(34, 24, 46, 0.62)",
                  }}
                >
                  · consolidating RH memory
                </span>
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 900,
                  color:
                    activeCardIdx === DREAM_MEMORY_CARDS.length - 1
                      ? "#2E7D32"
                      : POP_PALETTE.ink,
                }}
              >
                {activeCardIdx + 1} / {DREAM_MEMORY_CARDS.length}
              </span>
            </div>

            {/* 中部：嵌在云朵里的深靛圆角滑轨视口，让高亮记忆卡片清晰可读 */}
            <div
              style={{
                position: "relative",
                width: viewportW,
                height: 76,
                borderRadius: 10,
                background: "rgba(22, 24, 42, 0.94)",
                border: `2.4px solid ${POP_PALETTE.ink}`,
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
                }}
              >
                {/* 中央聚焦框 */}
                <div
                  style={{
                    position: "absolute",
                    left: viewportW / 2 - cardW / 2 - 4,
                    top: 2,
                    width: cardW + 8,
                    height: 68,
                    borderRadius: 7,
                    border: `1.8px solid ${
                      activeCardIdx === DREAM_MEMORY_CARDS.length - 1
                        ? POP_PALETTE.lime
                        : POP_PALETTE.mint
                    }`,
                    background: `rgba(62, 214, 197, ${0.06 + beatKick * 0.11})`,
                    transform: `scale(${1 + beatKick * 0.04})`,
                    boxSizing: "border-box",
                    zIndex: 2,
                  }}
                />

                {/* 滑动卡片列 */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 5,
                    display: "flex",
                    gap: cardGap,
                    transform: `translateX(${trackOffsetX}px)`,
                  }}
                >
                  {DREAM_MEMORY_CARDS.map((card, i) => {
                    const dist = Math.abs(i - activeCardFloat);
                    const focus = clamp01(1 - dist * 0.9);
                    return (
                      <div
                        key={card.id}
                        style={{
                          width: cardW,
                          height: 62,
                          flexShrink: 0,
                          borderRadius: 6,
                          padding: "6px 10px",
                          boxSizing: "border-box",
                          background:
                            focus > 0.5
                              ? "rgba(36, 42, 66, 0.96)"
                              : "rgba(26, 30, 48, 0.72)",
                          border: `1px solid ${
                            focus > 0.5
                              ? "rgba(255, 240, 208, 0.28)"
                              : "rgba(138, 170, 210, 0.16)"
                          }`,
                          opacity: 0.42 + focus * 0.58,
                          transform: `scale(${0.93 + focus * 0.07})`,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 800,
                              color: card.accent,
                              letterSpacing: "0.04em",
                            }}
                          >
                            {card.tag}
                          </span>
                          <span
                            style={{
                              fontSize: 9,
                              color: "rgba(182, 208, 224, 0.56)",
                            }}
                          >
                            {card.id}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: 800,
                            color: POP_PALETTE.cream,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {card.formula}
                        </div>
                        <div
                          style={{
                            fontSize: 9.5,
                            color: "rgba(196, 216, 228, 0.74)",
                          }}
                        >
                          {card.sub}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 底部：滑块进度条 + 5 个离散记忆节点 */}
            <div style={{ marginTop: 10 }}>
              <div
                style={{
                  position: "relative",
                  height: 7,
                  borderRadius: 99,
                  background: "rgba(34, 24, 46, 0.18)",
                  border: `1.5px solid ${POP_PALETTE.ink}`,
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    width: `${Math.round(dreamProg * 100)}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: POP_PALETTE.mint,
                  }}
                />
                {/* 胶囊滑块 thumb */}
                <div
                  style={{
                    position: "absolute",
                    left: `${dreamProg * 100}%`,
                    top: "50%",
                    width: 16,
                    height: 11,
                    borderRadius: 99,
                    background: POP_PALETTE.yellow,
                    border: `2.2px solid ${POP_PALETTE.ink}`,
                    transform: "translate(-50%, -50%)",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 5,
                  fontSize: 9.5,
                }}
              >
                {DREAM_MEMORY_CARDS.map((card, i) => {
                  const reached = activeCardFloat >= i - 0.18;
                  return (
                    <span
                      key={`dot-${card.id}`}
                      style={{
                        color: reached
                          ? POP_PALETTE.ink
                          : "rgba(34, 24, 46, 0.42)",
                        fontWeight: reached ? 900 : 600,
                      }}
                    >
                      {card.tag}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
