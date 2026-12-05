import React from "react";
import { interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  CLAMP,
  clamp01,
  sampleReachBehindToFront,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import {
  MINI_CLAWD_ROSTER,
  MINI_CLAWD_STANDARD_BOTTOM,
  MINI_CLAWD_STANDARD_WIDTH,
  MiniClawdSlot,
} from "../components/clawd/MiniClawdSquad";
import { getClawdViewBox } from "../components/clawd/model";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { PopTrumpetArtwork } from "../components/props/TrumpetProp";
import { PopStar4 } from "../components/stage";
import { POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * L028–L040（108.030s → 144.000s，第二段主歌后半 + 第二次副歌结束）：
 * - 中央大 Clawd：暂保持舞台正中基础节拍律动（保留 L024 系上的棕灰商务领带），为主线留白；
 * - 4 只小 Clawd 伴奏乐队（全部乐器使用与 <Clawd /> 完全一致的 getClawdViewBox() 16×10 网格坐标系，
 *   与躯干、双眼 y∈[2,4]、嘴部 (8, 4.75) 及左右手方块 100% 像素级精确对齐）：
 *   - #1 薄荷贝雷帽 (x=-420)：斜挎背带 + 倾斜持握 + 软管接嘴部 (8, 4.7) 的玩具口风琴（E003–E005, E007–E009）
 *   - #2 蛋黄鸭舌帽 (x=-255)：腹前精致小马林巴（琴槌锚定在左右手心，E006）+ 敲棒锚定右手心的银色三角铁（E012）
 *   - #3 粉渔夫帽 (x=+255)：吹嘴接嘴部 (8, 4.75)、双手按孔的塑料竖笛（E013）
 *   - #4 茄紫礼帽 (x=+420)：直接复用 L011 PopTrumpetArtwork（吹嘴接嘴部、双手托号管 + 电子波浪声波弧，E010–E011）
 */
export const L028_BAND_START_SEC = 108.03;
export const L035_BAND_HANDOFF_SEC = 125.841;
export const CHORUS2_END_SEC = 170.717;

const BAND_STAND_X: Record<string, number> = {
  "mini-1": -448,
  "mini-2": -340,
  "mini-3": 340,
  "mini-4": 448,
};

const CLAWD_VB = getClawdViewBox();
const MINI_SVG_W = MINI_CLAWD_STANDARD_WIDTH;
const MINI_SVG_H = Math.round(
  MINI_SVG_W * (CLAWD_VB.viewBoxHeight / CLAWD_VB.viewBoxWidth),
);

interface MelodicaPhrase {
  id: string;
  startSec: number;
  endSec: number;
  notes: readonly number[];
}

const MELODICA_DRAW_SEC = 109.55;
const MELODICA_PHRASES: readonly MelodicaPhrase[] = [
  { id: "E003", startSec: 110.016, endSec: 110.834, notes: [0, 1, 3] }, // B3 C4 D4
  { id: "E004", startSec: 112.012, endSec: 112.941, notes: [3, 0, 1, 2] }, // D4 B3 C4 C♯4
  { id: "E005", startSec: 114.598, endSec: 115.11, notes: [1, 3] }, // C4 D4
  { id: "E007", startSec: 119.041, endSec: 119.615, notes: [0, 1, 3] }, // B3 C4 D4
  { id: "E008", startSec: 120.962, endSec: 121.891, notes: [3, 0, 1, 2] }, // D4 B3 C4 C♯4
  { id: "E009", startSec: 123.555, endSec: 124.261, notes: [1, 3, 4] }, // C4 D4 E4
];

const MARIMBA_DRAW_SEC = 115.72;
const E006_START_SEC = 116.202;
const E006_END_SEC = 117.291;
const E006_NOTES: readonly number[] = [0, 1, 1, 2, 3, 3]; // E3 F3 F3 G3 G♯3 G♯3

const TRIANGLE_DRAW_SEC = 132.85;
const E012_HITS: readonly { sec: number; pitchIdx: number }[] = [
  { sec: 133.472, pitchIdx: 3 }, // E4
  { sec: 134.054, pitchIdx: 2 }, // C4
  { sec: 134.563, pitchIdx: 1 }, // B3
  { sec: 134.79, pitchIdx: 0 }, // A3
];

const BRASS_DRAW_SEC = 125.35;
const BRASS_PHRASES: readonly { startSec: number; endSec: number }[] = [
  { startSec: 125.826, endSec: 129.219 }, // E010
  { startSec: 129.646, endSec: 130.642 }, // E011
];

const RECORDER_DRAW_SEC = 138.25;
const E013_START_SEC = 138.726;
const E013_END_SEC = 139.802;
const E013_NOTES: readonly number[] = [0, 1, 2, 3]; // B3 C4 D4 E4

function sampleEvenNotes(
  sec: number,
  startSec: number,
  endSec: number,
  notes: readonly number[],
) {
  if (sec < startSec || sec > endSec) {
    return {
      active: false,
      stepIdx: -1,
      pitchIdx: -1,
      noteProgress: 0,
      hitPulse: 0,
    };
  }
  const dur = Math.max(0.01, endSec - startSec);
  const stepDur = dur / notes.length;
  const rawIdx = Math.floor((sec - startSec) / stepDur);
  const stepIdx = Math.min(notes.length - 1, Math.max(0, rawIdx));
  const noteElapsed = sec - (startSec + stepIdx * stepDur);
  const noteProgress = clamp01(noteElapsed / stepDur);
  const hitPulse =
    noteProgress < 0.22
      ? smoothStep(noteProgress, 0, 0.22)
      : 1 - smoothStep(noteProgress, 0.22, 0.85);
  return {
    active: true,
    stepIdx,
    pitchIdx: notes[stepIdx],
    noteProgress,
    hitPulse,
  };
}

function sampleMelodicaState(sec: number) {
  for (const ph of MELODICA_PHRASES) {
    if (sec >= ph.startSec && sec <= ph.endSec) {
      return sampleEvenNotes(sec, ph.startSec, ph.endSec, ph.notes);
    }
  }
  return { active: false, stepIdx: -1, pitchIdx: -1, noteProgress: 0, hitPulse: 0 };
}

function sampleBrassState(sec: number) {
  for (let i = 0; i < BRASS_PHRASES.length; i++) {
    const ph = BRASS_PHRASES[i];
    if (sec >= ph.startSec && sec <= ph.endSec) {
      const env =
        smoothStep(sec, ph.startSec, ph.startSec + 0.08) *
        (1 - smoothStep(sec, ph.endSec - 0.12, ph.endSec));
      return { active: true, env, elapsed: sec - ph.startSec, phraseIdx: i };
    }
  }
  return { active: false, env: 0, elapsed: 0, phraseIdx: -1 };
}

function sampleTriangleState(sec: number) {
  let windup = 0;
  let strike = 0;
  let ringDecay = 0;
  let sinceHit = 99;
  let pitchIdx = -1;

  for (let i = 0; i < E012_HITS.length; i++) {
    const dt = sec - E012_HITS[i].sec;
    if (dt >= -0.075 && dt < 0) {
      windup = Math.max(windup, clamp01((dt + 0.075) / 0.075));
    }
    if (dt >= 0 && dt < 0.34) {
      sinceHit = dt;
      pitchIdx = E012_HITS[i].pitchIdx;
      strike =
        dt < 0.045
          ? 1 - (dt / 0.045) * 0.15
          : Math.max(0, 1 - (dt - 0.045) / 0.11);
      ringDecay = Math.exp(-dt * 7.5);
    }
  }
  return {
    active: ringDecay > 0.02,
    windup,
    strike,
    ringDecay,
    sinceHit,
    pitchIdx,
  };
}

export function resolveVerse2BandPlacement(): ClawdStagePlacement {
  return {
    x: 0,
    y: 0,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveVerse2BandActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const pose: ClawdPose = {
    ...idle,
    bodyOffsetY: idle.bodyOffsetY * 0.6,
    torsoTiltDeg: idle.torsoTiltDeg * 0.5,
  };

  return {
    ...base,
    action: "idle",
    eyes: "normal",
    pose,
    chestTie: { opacity: 1, scale: 1 },
    lookOffset: { x: 0, y: 0 },
  };
}

/**
 * 与 <Clawd width={148} /> 100% 共用同一 16×10 viewBox 与上半身骨骼变换的乐器画布包装器：
 * 保证任何 (x, y) 网格坐标与 Clawd 的躯干、双眼、嘴部 (8, 4.75) 及左右手严格重合，零像素误差。
 */
const ClawdAlignedInstrumentSvg: React.FC<{
  pose: ClawdPose;
  children: React.ReactNode;
}> = ({ pose, children }) => {
  const tsx = pose.torsoScaleX ?? 1;
  const tsy = pose.torsoScaleY ?? 1;
  const torsoExpand =
    tsx !== 1 || tsy !== 1
      ? ` translate(8, ${8 + pose.bodyOffsetY}) scale(${tsx}, ${tsy}) translate(-8, ${-(8 + pose.bodyOffsetY)})`
      : "";
  const upperTransform = `translate(${pose.bodyOffsetX}, 0) rotate(${pose.torsoTiltDeg}, ${pose.rotPivotX}, 8)${torsoExpand}`;

  return (
    <svg
      width={MINI_SVG_W}
      height={MINI_SVG_H}
      viewBox={CLAWD_VB.viewBoxString}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 3,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <g transform={`translate(${pose.stageOffsetX}, 0)`}>
        <g transform={upperTransform}>{children}</g>
      </g>
    </svg>
  );
};

/** 网格坐标系中的波普小音符 */
const GridPopNote: React.FC<{
  x: number;
  y: number;
  color: string;
  scale?: number;
  opacity?: number;
}> = ({ x, y, color, scale = 1, opacity = 1 }) => {
  if (opacity <= 0.02) return null;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      <path
        d="M -0.2 0.7 L -0.2 -1.2 L 1.0 -1.55 L 1.0 -0.8 L 0.15 -0.5 L 0.15 0.7"
        fill="none"
        stroke={POP_PALETTE.ink}
        strokeWidth={0.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse
        cx={-0.6}
        cy={0.7}
        rx={0.65}
        ry={0.46}
        transform="rotate(-18, -0.6, 0.7)"
        fill={color}
        stroke={POP_PALETTE.ink}
        strokeWidth={0.32}
      />
      <path
        d="M -0.15 0.6 L -0.15 -1.15 L 0.95 -1.48"
        fill="none"
        stroke={color}
        strokeWidth={0.28}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

/**
 * #1 玩具口风琴（精确 16×10 网格坐标）：
 * - 双眼位于 y∈[2,4] 完全露在上方，嘴部位于 (8.0, 4.7)
 * - 琴身居中于 (8.2, 6.75)、宽 7.6 × 高 2.1、倾斜 -10°（稳稳贴在胸口偏下，绝不遮眼、不碰腿）
 * - 蛋黄斜挎小背带紧贴右肩角 (13.4, 0.15) 与左侧躯干边 (2.1, 6.2)
 * - 奶油波纹吹管从琴身左端优雅弯回，薄荷小吹嘴精准停在嘴部正中 (8.0, 4.7)
 */
const ToyMelodicaProp: React.FC<{
  pose: ClawdPose;
  appearT: number;
  active: boolean;
  pitchIdx: number;
  hitPulse: number;
  noteProgress: number;
}> = ({ pose, appearT, active, pitchIdx, hitPulse, noteProgress }) => {
  if (appearT <= 0.01) return null;
  const by = pose.bodyOffsetY;
  const s = 0.35 + 0.65 * appearT;
  const dipY = active ? -hitPulse * 0.18 : 0;

  return (
    <ClawdAlignedInstrumentSvg pose={pose}>
      <g
        transform={`translate(8, ${6.5 + by}) scale(${s}) translate(-8, ${-(6.5 + by)})`}
      >
        {/* 1. 蛋黄斜挎背带（贴合躯干右肩角与左侧腰缘，绝不伸出头顶） */}
        <path
          d={`M 2.1 ${6.0 + by} Q 3.1 ${6.9 + by} 4.4 ${7.3 + by}`}
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={0.62}
          strokeLinecap="round"
        />
        <path
          d={`M 2.1 ${6.0 + by} Q 3.1 ${6.9 + by} 4.4 ${7.3 + by}`}
          fill="none"
          stroke={POP_PALETTE.yellow}
          strokeWidth={0.28}
          strokeLinecap="round"
        />
        <path
          d={`M 13.4 ${0.2 + by} Q 13.4 ${3.8 + by} 11.9 ${6.0 + by}`}
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={0.62}
          strokeLinecap="round"
        />
        <path
          d={`M 13.4 ${0.2 + by} Q 13.4 ${3.8 + by} 11.9 ${6.0 + by}`}
          fill="none"
          stroke={POP_PALETTE.yellow}
          strokeWidth={0.28}
          strokeLinecap="round"
        />

        {/* 2. 倾斜 -10° 的薄荷青玩具口风琴琴身 */}
        <g transform={`translate(8.2, ${6.8 + by + dipY}) rotate(-10)`}>
          <rect
            x={-3.85}
            y={-1.08}
            width={7.7}
            height={2.16}
            rx={0.55}
            transform="translate(0.22, 0.28)"
            fill={POP_PALETTE.ink}
            opacity={0.38}
          />
          <rect
            x={-3.85}
            y={-1.08}
            width={7.7}
            height={2.16}
            rx={0.55}
            fill={POP_PALETTE.mint}
            stroke={POP_PALETTE.ink}
            strokeWidth={0.34}
          />
          <rect
            x={-3.2}
            y={-0.78}
            width={6.4}
            height={0.42}
            rx={0.2}
            fill={POP_PALETTE.creamLight}
            opacity={0.62}
          />
          {/* 两侧小金属背带环 */}
          <circle
            cx={-3.65}
            cy={-0.05}
            r={0.3}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={0.2}
          />
          <circle
            cx={3.65}
            cy={-0.05}
            r={0.3}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={0.2}
          />
          {/* 5 枚精细白键 + 4 枚小黑键 */}
          {[0, 1, 2, 3, 4].map((idx) => {
            const kx = -3.0 + idx * 1.22;
            const isHit = active && pitchIdx === idx;
            return (
              <rect
                key={idx}
                x={kx}
                y={-0.08 + (isHit ? 0.18 : 0)}
                width={1.08}
                height={1.06}
                rx={0.18}
                fill={isHit ? POP_PALETTE.yellow : POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={0.18}
              />
            );
          })}
          {[-2.12, -0.9, 0.32, 1.54].map((bx, i) => (
            <rect
              key={i}
              x={bx}
              y={-0.14}
              width={0.46}
              height={0.64}
              rx={0.1}
              fill={POP_PALETTE.ink}
            />
          ))}
        </g>

        {/* 3. 奶油波纹吹管：从琴身左端 (4.35, 7.45) 绕过左脸下方精准接到嘴部正中 (8.0, 4.72)，绝不挡左眼 */}
        <path
          d={`M 4.35 ${7.4 + by} C 2.3 ${7.1 + by}, 2.4 ${4.7 + by}, 5.5 ${4.72 + by} L 7.85 ${4.72 + by}`}
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={0.72}
          strokeLinecap="round"
        />
        <path
          d={`M 4.35 ${7.4 + by} C 2.3 ${7.1 + by}, 2.4 ${4.7 + by}, 5.5 ${4.72 + by} L 7.85 ${4.72 + by}`}
          fill="none"
          stroke={POP_PALETTE.cream}
          strokeWidth={0.36}
          strokeLinecap="round"
        />
        <path
          d={`M 4.35 ${7.4 + by} C 2.3 ${7.1 + by}, 2.4 ${4.7 + by}, 5.5 ${4.72 + by} L 7.85 ${4.72 + by}`}
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={0.14}
          strokeDasharray="0.16 0.42"
          opacity={0.38}
        />
        {/* 精准停在嘴部正中 (8.0, 4.72) 的薄荷小吹嘴 */}
        <ellipse
          cx={8.0}
          cy={4.72 + by}
          rx={0.44}
          ry={0.3}
          fill={POP_PALETTE.mint}
          stroke={POP_PALETTE.ink}
          strokeWidth={0.22}
        />

        {/* 4. 头顶上方阶梯飘出的波普音符 */}
        {active && pitchIdx >= 0 && (
          <GridPopNote
            x={5.6 + pitchIdx * 1.25}
            y={-2.8 - pitchIdx * 0.55 - noteProgress * 2.4}
            color={pitchIdx % 2 === 0 ? POP_PALETTE.yellow : POP_PALETTE.pink}
            scale={0.95 + hitPulse * 0.18}
            opacity={clamp01((1 - noteProgress) * 1.4)}
          />
        )}
      </g>
    </ClawdAlignedInstrumentSvg>
  );
};

/**
 * #2 彩色小马林巴（精确 16×10 网格坐标，稳端腹前 y≈7.35）+ 敲棒锚定在右手心的银色小三角铁
 */
const ToyMarimbaAndTriangleProp: React.FC<{
  pose: ClawdPose;
  leftHandCenter: { x: number; y: number };
  rightHandCenter: { x: number; y: number };
  marimbaT: number;
  marimbaActive: boolean;
  marimbaStepIdx: number;
  marimbaPitchIdx: number;
  marimbaHitPulse: number;
  marimbaNoteProg: number;
  triangleT: number;
  triangleActive: boolean;
  triangleWindup: number;
  triangleStrike: number;
  triangleRing: number;
  triangleSince: number;
  trianglePitchIdx: number;
}> = ({
  pose,
  leftHandCenter,
  rightHandCenter,
  marimbaT,
  marimbaActive,
  marimbaStepIdx,
  marimbaPitchIdx,
  marimbaHitPulse,
  marimbaNoteProg,
  triangleT,
  triangleActive,
  triangleWindup,
  triangleStrike,
  triangleRing,
  triangleSince,
  trianglePitchIdx,
}) => {
  const by = pose.bodyOffsetY;
  const barColors = [
    POP_PALETTE.pink,
    POP_PALETTE.yellow,
    POP_PALETTE.mint,
    POP_PALETTE.lime,
  ];
  const barXs = [5.45, 7.15, 8.85, 10.55];
  const targetBarX = barXs[Math.max(0, Math.min(3, marimbaPitchIdx))];
  const useRightMallet = marimbaStepIdx % 2 === 1;

  // 三角铁拿到胸前正中偏左 (6.9, 5.2+by)：左手拎顶部丝带，右手握敲棒从右侧敲击三角铁右侧边
  const triCx = 6.9;
  const triTopY = 5.25 + by;
  const triSwingDeg = triangleActive
    ? Math.sin(triangleSince * 22) * 10 * triangleRing +
      Math.sin(triangleSince * 95) * 3.2 * triangleRing
    : 0;

  // 敲棒尾端直接锚定在右手中心 rightHandCenter，棒尖挥向三角铁右侧边 (8.2, 7.1+by)
  const strikerGripX = rightHandCenter.x;
  const strikerGripY = rightHandCenter.y;
  const strikerTipRestX = 9.5;
  const strikerTipRestY = 7.1 + by;
  const strikerTipHitX = 8.1;
  const strikerTipHitY = 6.95 + by;
  const strikerTipX =
    strikerTipRestX +
    triangleWindup * 0.9 +
    (strikerTipHitX - strikerTipRestX) * triangleStrike;
  const strikerTipY =
    strikerTipRestY -
    triangleWindup * 0.45 +
    (strikerTipHitY - strikerTipRestY) * triangleStrike;

  return (
    <ClawdAlignedInstrumentSvg pose={pose}>
      {/* 1. 腹前精致小巧马林巴（E012 前提前撤下，为身前三角铁让位） */}
      {marimbaT > 0.01 && (
        <g
          transform={`translate(8, ${7.4 + by}) scale(${0.35 + 0.65 * marimbaT}) translate(-8, ${-(7.4 + by)})`}
          opacity={clamp01(marimbaT * 1.4)}
        >
          {/* 梯形木框 + 硬阴影 */}
          <path
            d={`M 4.2 ${6.55 + by} L 11.8 ${6.75 + by} L 11.5 ${8.35 + by} L 4.4 ${8.55 + by} Z`}
            transform="translate(0.2, 0.25)"
            fill={POP_PALETTE.ink}
            opacity={0.4}
          />
          <path
            d={`M 4.2 ${6.55 + by} L 11.8 ${6.75 + by} L 11.5 ${8.35 + by} L 4.4 ${8.55 + by} Z`}
            fill="#8D603B"
            stroke={POP_PALETTE.ink}
            strokeWidth={0.32}
            strokeLinejoin="round"
          />
          {/* 4 根精致渐变彩色音条 */}
          {barColors.map((col, idx) => {
            const bx = barXs[idx];
            const bh = 2.25 - idx * 0.18;
            const isHit = marimbaActive && marimbaPitchIdx === idx;
            const dipY = isHit ? marimbaHitPulse * 0.28 : 0;
            return (
              <g key={idx} transform={`translate(0, ${dipY})`}>
                <rect
                  x={bx - 0.62}
                  y={7.42 + by - bh * 0.5}
                  width={1.24}
                  height={bh}
                  rx={0.3}
                  fill={isHit ? POP_PALETTE.creamLight : col}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.24}
                />
                <circle
                  cx={bx}
                  cy={7.42 + by - bh * 0.5 + 0.36}
                  r={0.13}
                  fill={POP_PALETTE.ink}
                />
                <circle
                  cx={bx}
                  cy={7.42 + by + bh * 0.5 - 0.36}
                  r={0.13}
                  fill={POP_PALETTE.ink}
                />
              </g>
            );
          })}

          {/* 敲中音条时的极小接触星光 */}
          {marimbaActive && marimbaHitPulse > 0.55 && (
            <PopStar4
              cx={targetBarX}
              cy={7.1 + by}
              r={0.62 * marimbaHitPulse}
              fill={POP_PALETTE.creamLight}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.16}
            />
          )}

          {/* 一对细长小圆头琴槌：尾端 100% 锚定在左右手方块中心，敲击时精准落到目标音条正中 */}
          {[-1, 1].map((side) => {
            // 当三角铁亮出后，右手改握三角铁敲棒，仅保留左手琴槌稳放马林巴侧
            if (side === 1 && triangleT > 0.3) return null;
            const isStriking =
              marimbaActive &&
              ((side === -1 && !useRightMallet) || (side === 1 && useRightMallet));
            const grip = side === -1 ? leftHandCenter : rightHandCenter;
            const restX = side === -1 ? 6.4 : 9.6;
            const restY = 5.45 + by;
            const headX = isStriking ? targetBarX : restX;
            const headY = isStriking
              ? interpolate(marimbaHitPulse, [0, 1], [5.3 + by, 7.15 + by], CLAMP)
              : restY;
            return (
              <g key={side}>
                <line
                  x1={grip.x}
                  y1={grip.y}
                  x2={headX}
                  y2={headY}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.44}
                  strokeLinecap="round"
                />
                <line
                  x1={grip.x}
                  y1={grip.y}
                  x2={headX}
                  y2={headY}
                  stroke={POP_PALETTE.cream}
                  strokeWidth={0.2}
                  strokeLinecap="round"
                />
                <circle
                  cx={headX}
                  cy={headY}
                  r={0.4}
                  fill={side === -1 ? POP_PALETTE.yellow : POP_PALETTE.pink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.2}
                />
              </g>
            );
          })}
        </g>
      )}

      {/* 马林巴头顶飘出音符 */}
      {marimbaActive && marimbaPitchIdx >= 0 && (
        <GridPopNote
          x={targetBarX}
          y={-2.6 - marimbaPitchIdx * 0.55 - marimbaNoteProg * 2.2}
          color={barColors[marimbaPitchIdx]}
          scale={0.92 + marimbaHitPulse * 0.18}
          opacity={clamp01((1 - marimbaNoteProg) * 1.4)}
        />
      )}

      {/* 2. 拿到身前敲奏的银色波普小三角铁（左手拎顶部丝带 + 右手握金属敲棒） */}
      {triangleT > 0.01 && (
        <g
          transform={`translate(${triCx}, ${triTopY + 1.4}) scale(${0.3 + 0.7 * triangleT}) translate(${-triCx}, ${-(triTopY + 1.4)})`}
        >
          {/* 左手拎着连接三角铁顶环的暖奶油小丝带 */}
          <path
            d={`M ${leftHandCenter.x} ${leftHandCenter.y - 0.25} Q ${triCx - 0.5} ${triTopY - 0.6} ${triCx} ${triTopY}`}
            fill="none"
            stroke={POP_PALETTE.ink}
            strokeWidth={0.42}
            strokeLinecap="round"
          />
          <path
            d={`M ${leftHandCenter.x} ${leftHandCenter.y - 0.25} Q ${triCx - 0.5} ${triTopY - 0.6} ${triCx} ${triTopY}`}
            fill="none"
            stroke={POP_PALETTE.cream}
            strokeWidth={0.2}
            strokeLinecap="round"
          />

          {/* 撞击瞬间的双层银白扩散声波环 */}
          {triangleActive && triangleSince < 0.28 && (
            <g opacity={clamp01(1 - triangleSince / 0.28)}>
              <circle
                cx={triCx + 0.9}
                cy={triTopY + 1.7}
                r={0.7 + triangleSince * 8.0}
                fill="none"
                stroke={POP_PALETTE.creamLight}
                strokeWidth={0.28 * (1 - triangleSince / 0.28)}
              />
              <circle
                cx={triCx + 0.9}
                cy={triTopY + 1.7}
                r={0.35 + triangleSince * 4.8}
                fill="none"
                stroke={POP_PALETTE.mint}
                strokeWidth={0.2 * (1 - triangleSince / 0.28)}
              />
            </g>
          )}

          {/* 绕顶环阻尼摇摆的开口三角铁 */}
          <g transform={`rotate(${triSwingDeg}, ${triCx}, ${triTopY})`}>
            <path
              d={`M ${triCx} ${triTopY} L ${triCx + 1.55} ${triTopY + 2.65} M ${triCx + 1.2} ${triTopY + 2.65} L ${triCx - 1.55} ${triTopY + 2.65} L ${triCx} ${triTopY}`}
              fill="none"
              stroke={POP_PALETTE.ink}
              strokeWidth={0.72}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M ${triCx} ${triTopY} L ${triCx + 1.55} ${triTopY + 2.65} M ${triCx + 1.2} ${triTopY + 2.65} L ${triCx - 1.55} ${triTopY + 2.65} L ${triCx} ${triTopY}`}
              fill="none"
              stroke={triangleStrike > 0.35 ? POP_PALETTE.creamLight : "#D5DFEA"}
              strokeWidth={0.34}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* 敲棒：尾端 100% 握在右手中心 strikerGrip */}
          <line
            x1={strikerGripX}
            y1={strikerGripY}
            x2={strikerTipX}
            y2={strikerTipY}
            stroke={POP_PALETTE.ink}
            strokeWidth={0.48}
            strokeLinecap="round"
          />
          <line
            x1={strikerGripX}
            y1={strikerGripY}
            x2={strikerTipX}
            y2={strikerTipY}
            stroke={POP_PALETTE.yellow}
            strokeWidth={0.22}
            strokeLinecap="round"
          />

          {/* 撞击星芒与头顶下行音符 */}
          {triangleActive && triangleSince < 0.24 && (
            <>
              <PopStar4
                cx={triCx + 1.25}
                cy={triTopY + 1.35}
                r={0.88 * (1 - triangleSince / 0.24) + 0.28}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={0.18}
              />
              <GridPopNote
                x={8.2}
                y={-2.6 - trianglePitchIdx * 0.45 - triangleSince * 5.2}
                color={POP_PALETTE.mint}
                scale={0.88}
                opacity={clamp01(1 - triangleSince / 0.26)}
              />
            </>
          )}
        </g>
      )}
    </ClawdAlignedInstrumentSvg>
  );
};

/**
 * #4 管乐效果器（精确 16×10 网格坐标）：
 * 直接复用 L011 的 PopTrumpetArtwork，亮银吹嘴精准停在嘴部正中 (8.0, 4.75)（完全在双眼下方），
 * 双手紧贴号管下方稳稳托持，喇叭口向左探出并持续推送电子波浪声波弧！
 */
const SynthBrassProp: React.FC<{
  pose: ClawdPose;
  appearT: number;
  active: boolean;
  env: number;
  elapsed: number;
  phraseIdx: number;
}> = ({ pose, appearT, active, env, elapsed, phraseIdx }) => {
  if (appearT <= 0.01) return null;
  const by = pose.bodyOffsetY;
  const s = 0.35 + 0.65 * appearT;
  const playLiftDeg = active ? 7 + Math.sin(elapsed * 8.5) * 2.8 * env : -2;
  // 第一段 E010 是长音，活塞按键稳稳保持固定不动；第二段 E011 吹奏时按键随节奏切换
  const pressedValve = active
    ? phraseIdx === 0
      ? 1
      : Math.floor(elapsed * 6.5) % 3
    : -1;

  return (
    <ClawdAlignedInstrumentSvg pose={pose}>
      {/* 以嘴部 (8.0, 4.82) 为吹嘴锚点；PopTrumpetArtwork 吹嘴在 (8.45, 4.1)，镜像缩放 0.72 */}
      <g
        transform={`translate(8.0, ${4.82 + by}) rotate(${playLiftDeg}) scale(${s})`}
      >
        <g transform="scale(-0.72, 0.72) translate(-8.45, -4.1)">
          <PopTrumpetArtwork pressedValve={pressedValve} />
        </g>

        {/* 喇叭口 (-6.8, 0) 外涌出的双色电子效果器波浪声波弧 */}
        {active && env > 0.04 && (
          <g opacity={env}>
            {[0, 1, 2].map((waveIdx) => {
              const phase = (elapsed * 2.2 + waveIdx * 0.33) % 1;
              const wx = -7.2 - phase * 4.5;
              const wy = -phase * 0.8;
              const r = 1.0 + phase * 1.5;
              return (
                <path
                  key={waveIdx}
                  d={`M ${wx} ${wy - r} Q ${wx - 0.9} ${wy} ${wx} ${wy + r}`}
                  fill="none"
                  stroke={waveIdx % 2 === 0 ? POP_PALETTE.mint : POP_PALETTE.pink}
                  strokeWidth={0.38 * (1 - phase * 0.45)}
                  strokeLinecap="round"
                  opacity={(1 - phase) * 0.92}
                />
              );
            })}
          </g>
        )}
      </g>
    </ClawdAlignedInstrumentSvg>
  );
};

/**
 * #3 塑料竖笛（精确 16×10 网格坐标）：
 * 斜切吹嘴精准停在嘴部正中 (8.0, 4.78)（完全在双眼下方），笛身斜向左下方伸出，
 * 左右手方块严丝合缝按在上下音孔上，吹奏时随 B3→C4→D4→E4 逐级微扬并飘出 4 枚升高音符！
 */
const ToyRecorderProp: React.FC<{
  pose: ClawdPose;
  appearT: number;
  active: boolean;
  pitchIdx: number;
  hitPulse: number;
  noteProgress: number;
}> = ({ pose, appearT, active, pitchIdx, hitPulse, noteProgress }) => {
  if (appearT <= 0.01) return null;
  const by = pose.bodyOffsetY;
  const s = 0.35 + 0.65 * appearT;
  const liftDeg = active ? -(pitchIdx * 4.0 + hitPulse * 2.5) : 0;

  return (
    <ClawdAlignedInstrumentSvg pose={pose}>
      {/* 以嘴部 (8.0, 4.78) 为吹嘴锚点，向左下方斜伸 -34° */}
      <g
        transform={`translate(8.0, ${4.78 + by}) rotate(${-34 + liftDeg}) scale(${s})`}
      >
        {/* 轻投影 */}
        <rect
          x={-6.6}
          y={-0.46}
          width={6.6}
          height={0.92}
          rx={0.42}
          transform="translate(0.18, 0.24)"
          fill={POP_PALETTE.ink}
          opacity={0.36}
        />
        {/* 奶油白塑料笛身 */}
        <rect
          x={-6.6}
          y={-0.46}
          width={6.6}
          height={0.92}
          rx={0.42}
          fill={POP_PALETTE.cream}
          stroke={POP_PALETTE.ink}
          strokeWidth={0.28}
        />
        {/* 吹嘴斜切面 + 吹窗小方孔 */}
        <path
          d="M -0.85 -0.46 L 0 -0.22 L 0 0.34 L -0.85 0.46 Z"
          fill={POP_PALETTE.pink}
          stroke={POP_PALETTE.ink}
          strokeWidth={0.22}
          strokeLinejoin="round"
        />
        <rect x={-1.45} y={-0.3} width={0.38} height={0.32} rx={0.08} fill={POP_PALETTE.ink} />
        {/* 中节粉彩装饰环 + 喇叭尾端 */}
        <rect
          x={-2.2}
          y={-0.56}
          width={0.48}
          height={1.12}
          rx={0.18}
          fill={POP_PALETTE.pink}
          stroke={POP_PALETTE.ink}
          strokeWidth={0.2}
        />
        <path
          d="M -6.2 -0.48 L -7.1 -0.74 L -7.1 0.74 L -6.2 0.48 Z"
          fill={POP_PALETTE.pink}
          stroke={POP_PALETTE.ink}
          strokeWidth={0.24}
          strokeLinejoin="round"
        />
        {/* 4 个精致音孔 */}
        {[-5.3, -4.35, -3.4, -2.55].map((hx, idx) => {
          const isLit = active && pitchIdx === idx;
          return (
            <circle
              key={idx}
              cx={hx}
              cy={0}
              r={0.22}
              fill={isLit ? POP_PALETTE.mint : POP_PALETTE.ink}
            />
          );
        })}
      </g>

      {/* 头顶左上方逐级升高的音符 */}
      {active && pitchIdx >= 0 && (
        <GridPopNote
          x={2.6 - pitchIdx * 0.4}
          y={-1.8 - pitchIdx * 0.9 - noteProgress * 2.4}
          color={pitchIdx % 2 === 0 ? POP_PALETTE.pink : POP_PALETTE.yellow}
          scale={0.92 + hitPulse * 0.18}
          opacity={clamp01((1 - noteProgress) * 1.4)}
        />
      )}
    </ClawdAlignedInstrumentSvg>
  );
};

export interface Verse2BandAccompanimentProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
}

/**
 * L028–L040 四只小 Clawd 伴奏乐队协同表演层（108.030s → 144.000s）
 */
export const Verse2BandAccompanimentPerformance: React.FC<
  Verse2BandAccompanimentProps
> = ({ sec, rhythm }) => {
  if (sec < L028_BAND_START_SEC || sec > CHORUS2_END_SEC + 0.05) return null;

  const dismountT = smoothStep(sec, L028_BAND_START_SEC, L028_BAND_START_SEC + 0.62);
  const dismountHop = -18 * Math.sin(dismountT * Math.PI);
  const stoolOpacity = 1 - smoothStep(sec, L028_BAND_START_SEC, L028_BAND_START_SEC + 0.32);

  const melodica = sampleMelodicaState(sec);
  const marimba = sampleEvenNotes(sec, E006_START_SEC, E006_END_SEC, E006_NOTES);
  const triangle = sampleTriangleState(sec);
  const brass = sampleBrassState(sec);
  const recorder = sampleEvenNotes(sec, E013_START_SEC, E013_END_SEC, E013_NOTES);

  // #1 口风琴在 E013 竖笛拿出前提前收起（137.45s–137.85s）
  const melodicaAppear =
    snapPop((sec - (MELODICA_DRAW_SEC + 0.14)) / 0.22) *
    (1 - smoothStep(sec, 137.45, 137.85));
  // #2 马林巴在 L035 举超大 TRY ME 广告牌前提前收起（124.80s–125.20s）
  const marimbaAppear =
    snapPop((sec - (MARIMBA_DRAW_SEC + 0.14)) / 0.22) *
    (1 - smoothStep(sec, 124.8, 125.2));
  // #4 电子铜管在 E012 三角铁拿出前提前收起（132.15s–132.55s）
  const brassAppear =
    snapPop((sec - (BRASS_DRAW_SEC + 0.14)) / 0.22) *
    (1 - smoothStep(sec, 132.15, 132.55));
  const triangleAppear = snapPop((sec - (TRIANGLE_DRAW_SEC + 0.12)) / 0.22);
  const recorderAppear = snapPop((sec - (RECORDER_DRAW_SEC + 0.14)) / 0.22);

  return (
    <>
      {MINI_CLAWD_ROSTER.map((spec, rosterIdx) => {
        // 从 L035（125.841s）起，#2 和 #3 无缝交接给 Chorus2Riemann（先扛超大 TRY ME 广告牌，再入组研究）；
        // #1 和 #4 留在最外侧边台继续担任常驻乐手（接管 E013 竖笛与 E012 三角铁）
        if (
          sec >= L035_BAND_HANDOFF_SEC &&
          (spec.id === "mini-2" || spec.id === "mini-3")
        ) {
          return null;
        }
        const targetX = BAND_STAND_X[spec.id] ?? spec.partyX;
        const curX = interpolate(dismountT, [0, 1], [spec.seatX, targetX], CLAMP);
        const curBottom = interpolate(
          dismountT,
          [0, 1],
          [spec.seatBottom, MINI_CLAWD_STANDARD_BOTTOM],
          CLAMP,
        );
        const curScale = interpolate(dismountT, [0, 1], [spec.seatScale, 1], CLAMP);

        // 鲜活的闲置拍点摇摆与微弹跳律动
        const phaseOffset = rosterIdx % 2 === 0 ? 0 : 0.12;
        const baseIdle = resolveClawdPose({
          action: "idle",
          rhythm,
          timeSec: sec + phaseOffset,
        });
        const beatPulse = rhythm?.pulse ?? 0;
        const beatSway = rhythm?.sway ?? Math.sin((sec + phaseOffset) * Math.PI * 3.5);
        const grooveTilt = baseIdle.torsoTiltDeg * 1.05 + beatSway * 3.8;
        const grooveBob = baseIdle.bodyOffsetY * 0.9 - beatPulse * 0.55;
        const idleArmSwing = beatSway * 0.48;

        let extraTilt = 0;
        let extraBob = 0;
        let torsoScaleX = 1;
        let torsoScaleY = 1;
        let eyes: ClawdEyes = "normal";
        let lookX = spec.isLeftGroup ? 0.22 : -0.22;
        let lookY = 0;
        let leftHandReach = undefined;
        let rightHandReach = undefined;

        // 记录左右手实时网格中心，让 #2 马林巴琴槌与 #4 三角铁敲棒 100% 握在手里
        let mini2LeftCenter = { x: 3.1, y: 6.2 };
        let mini2RightCenter = { x: 12.9, y: 6.2 };
        let mini4LeftCenter = { x: 4.65, y: 5.62 };
        let mini4RightCenter = { x: 11.6, y: 6.47 };

        if (spec.id === "mini-1") {
          if (sec >= MELODICA_DRAW_SEC && sec < RECORDER_DRAW_SEC) {
            const keyShiftX =
              melodica.active && melodica.pitchIdx >= 0
                ? (melodica.pitchIdx - 2) * 0.75
                : 0;
            // 左手托住口风琴左下方，右手直接按在倾斜琴键区上
            leftHandReach = sampleReachBehindToFront(sec, {
              behindStart: MELODICA_DRAW_SEC,
              behindEnd: MELODICA_DRAW_SEC + 0.14,
              frontStart: MELODICA_DRAW_SEC + 0.15,
              frontEnd: MELODICA_DRAW_SEC + 0.34,
              releaseStart: 137.45,
              releaseEnd: 137.85,
              frontX: 3.4,
              frontY: 6.1,
            });
            rightHandReach = sampleReachBehindToFront(sec, {
              behindStart: MELODICA_DRAW_SEC,
              behindEnd: MELODICA_DRAW_SEC + 0.14,
              frontStart: MELODICA_DRAW_SEC + 0.15,
              frontEnd: MELODICA_DRAW_SEC + 0.34,
              releaseStart: 137.45,
              releaseEnd: 137.85,
              frontX: 8.2 + keyShiftX,
              frontY:
                5.6 -
                keyShiftX * 0.18 +
                (melodica.active ? melodica.hitPulse * 0.28 : 0),
            });
          } else if (sec >= RECORDER_DRAW_SEC) {
            // #1 在 E013 接管塑料竖笛
            const liftY = recorder.active ? recorder.pitchIdx * 0.12 : 0;
            leftHandReach = sampleReachBehindToFront(sec, {
              behindStart: RECORDER_DRAW_SEC,
              behindEnd: RECORDER_DRAW_SEC + 0.14,
              frontStart: RECORDER_DRAW_SEC + 0.15,
              frontEnd: RECORDER_DRAW_SEC + 0.34,
              frontX: 3.3,
              frontY: 5.95 - liftY,
            });
            rightHandReach = sampleReachBehindToFront(sec, {
              behindStart: RECORDER_DRAW_SEC,
              behindEnd: RECORDER_DRAW_SEC + 0.14,
              frontStart: RECORDER_DRAW_SEC + 0.15,
              frontEnd: RECORDER_DRAW_SEC + 0.34,
              frontX: 5.4,
              frontY: 4.85 - liftY,
            });
          }
          if (melodica.active) {
            torsoScaleX = 1 + 0.04 * melodica.hitPulse;
            torsoScaleY = 1 + 0.045 * melodica.hitPulse;
            extraTilt = (melodica.pitchIdx - 1.5) * 1.5;
            extraBob = -0.32 * melodica.hitPulse;
            lookX = 0.16;
            lookY = 0.14;
            eyes = "happy";
          } else if (recorder.active) {
            torsoScaleX = 1 + 0.035 * recorder.hitPulse;
            torsoScaleY = 1 + 0.042 * recorder.hitPulse;
            extraTilt = -2.2 - recorder.pitchIdx * 1.4;
            extraBob = -0.28 * recorder.hitPulse;
            lookX = 0.24;
            lookY = -0.08 * recorder.pitchIdx;
          }
        } else if (spec.id === "mini-2") {
          if (sec >= MARIMBA_DRAW_SEC) {
            const strikeL =
              marimba.active && marimba.stepIdx % 2 === 0 ? marimba.hitPulse : 0;
            const strikeR =
              marimba.active && marimba.stepIdx % 2 === 1 ? marimba.hitPulse : 0;
            const lx = 2.05;
            const ly = 5.35 + strikeL * 0.38;
            const rx = 11.95;
            const ry = 5.35 + strikeR * 0.38;

            mini2LeftCenter = { x: lx + 1.0, y: ly + 0.92 };
            mini2RightCenter = { x: rx + 1.0, y: ry + 0.92 };

            leftHandReach = sampleReachBehindToFront(sec, {
              behindStart: MARIMBA_DRAW_SEC,
              behindEnd: MARIMBA_DRAW_SEC + 0.14,
              frontStart: MARIMBA_DRAW_SEC + 0.15,
              frontEnd: MARIMBA_DRAW_SEC + 0.34,
              releaseStart: 124.8,
              releaseEnd: 125.2,
              frontX: lx,
              frontY: ly,
            });
            rightHandReach = sampleReachBehindToFront(sec, {
              behindStart: MARIMBA_DRAW_SEC,
              behindEnd: MARIMBA_DRAW_SEC + 0.14,
              frontStart: MARIMBA_DRAW_SEC + 0.15,
              frontEnd: MARIMBA_DRAW_SEC + 0.34,
              releaseStart: 124.8,
              releaseEnd: 125.2,
              frontX: rx,
              frontY: ry,
            });
          }
          if (marimba.active) {
            extraTilt = (marimba.pitchIdx - 1.5) * 1.8;
            extraBob = -0.28 * marimba.hitPulse;
            lookX = (marimba.pitchIdx - 1.5) * 0.08;
            lookY = 0.34;
            eyes = "normal";
          }
        } else if (spec.id === "mini-4") {
          if (sec >= BRASS_DRAW_SEC && sec < TRIANGLE_DRAW_SEC) {
            const liftY = brass.active ? brass.env * 0.28 : 0;
            leftHandReach = sampleReachBehindToFront(sec, {
              behindStart: BRASS_DRAW_SEC,
              behindEnd: BRASS_DRAW_SEC + 0.14,
              frontStart: BRASS_DRAW_SEC + 0.15,
              frontEnd: BRASS_DRAW_SEC + 0.34,
              releaseStart: 132.15,
              releaseEnd: 132.55,
              frontX: 2.9,
              frontY: 4.55 - liftY,
            });
            rightHandReach = sampleReachBehindToFront(sec, {
              behindStart: BRASS_DRAW_SEC,
              behindEnd: BRASS_DRAW_SEC + 0.14,
              frontStart: BRASS_DRAW_SEC + 0.15,
              frontEnd: BRASS_DRAW_SEC + 0.34,
              releaseStart: 132.15,
              releaseEnd: 132.55,
              frontX: 5.3,
              frontY: 4.5 - liftY,
            });
          } else if (sec >= TRIANGLE_DRAW_SEC) {
            // #4 在 E012 接管身前银色三角铁（左手拎丝带、右手握敲棒）
            const lx = 3.65;
            const ly = 4.7;
            const rx = 10.6 + triangle.windup * 0.4 - triangle.strike * 0.55;
            const ry = 5.55 - triangle.windup * 0.25;
            mini4LeftCenter = { x: lx + 1.0, y: ly + 0.92 };
            mini4RightCenter = { x: rx + 1.0, y: ry + 0.92 };

            leftHandReach = sampleReachBehindToFront(sec, {
              behindStart: TRIANGLE_DRAW_SEC,
              behindEnd: TRIANGLE_DRAW_SEC + 0.14,
              frontStart: TRIANGLE_DRAW_SEC + 0.15,
              frontEnd: TRIANGLE_DRAW_SEC + 0.34,
              frontX: lx,
              frontY: ly,
            });
            rightHandReach = sampleReachBehindToFront(sec, {
              behindStart: TRIANGLE_DRAW_SEC,
              behindEnd: TRIANGLE_DRAW_SEC + 0.14,
              frontStart: TRIANGLE_DRAW_SEC + 0.15,
              frontEnd: TRIANGLE_DRAW_SEC + 0.34,
              frontX: rx,
              frontY: ry,
            });
          }
          if (brass.active) {
            torsoScaleX = 1 + 0.05 * brass.env;
            torsoScaleY = 1 + 0.055 * brass.env;
            extraTilt = 4.2 * brass.env;
            extraBob = -0.35 * brass.env;
            lookX = -0.38;
            lookY = -0.2;
            eyes = "closed";
          } else if (triangle.active || triangle.windup > 0.05) {
            extraTilt = 2.6 * triangle.strike - 1.5 * triangle.windup;
            extraBob = -0.32 * triangle.strike;
            lookX = -0.06;
            lookY = 0.28;
            eyes = "normal";
          }
        }

        const isPlayingAny =
          (spec.id === "mini-1" && (melodica.active || recorder.active)) ||
          (spec.id === "mini-2" && marimba.active) ||
          (spec.id === "mini-4" && (brass.active || triangle.active));

        const legLift = (1 - dismountT) * 1.1;
        const armDrop = (1 - dismountT) * 0.65;
        const pose: ClawdPose = {
          ...baseIdle,
          bodyOffsetY: grooveBob * (isPlayingAny ? 0.35 : 1) + extraBob,
          torsoTiltDeg: grooveTilt * (isPlayingAny ? 0.35 : 1) + extraTilt,
          torsoScaleX,
          torsoScaleY,
          legLifts: [legLift, legLift, legLift, legLift],
          leftArmOffsetY: baseIdle.leftArmOffsetY * 0.8 + armDrop + idleArmSwing,
          rightArmOffsetY: baseIdle.rightArmOffsetY * 0.8 + armDrop - idleArmSwing,
          leftHandReach,
          rightHandReach,
        };

        let instrumentOverlay: React.ReactNode = null;
        if (spec.id === "mini-1") {
          instrumentOverlay = (
            <>
              <ToyMelodicaProp
                pose={pose}
                appearT={melodicaAppear}
                active={melodica.active}
                pitchIdx={melodica.pitchIdx}
                hitPulse={melodica.hitPulse}
                noteProgress={melodica.noteProgress}
              />
              <ToyRecorderProp
                pose={pose}
                appearT={recorderAppear}
                active={recorder.active}
                pitchIdx={recorder.pitchIdx}
                hitPulse={recorder.hitPulse}
                noteProgress={recorder.noteProgress}
              />
            </>
          );
        } else if (spec.id === "mini-2") {
          instrumentOverlay = (
            <ToyMarimbaAndTriangleProp
              pose={pose}
              leftHandCenter={mini2LeftCenter}
              rightHandCenter={mini2RightCenter}
              marimbaT={marimbaAppear}
              marimbaActive={marimba.active}
              marimbaStepIdx={marimba.stepIdx}
              marimbaPitchIdx={marimba.pitchIdx}
              marimbaHitPulse={marimba.hitPulse}
              marimbaNoteProg={marimba.noteProgress}
              triangleT={0}
              triangleActive={false}
              triangleWindup={0}
              triangleStrike={0}
              triangleRing={0}
              triangleSince={99}
              trianglePitchIdx={-1}
            />
          );
        } else if (spec.id === "mini-4") {
          instrumentOverlay = (
            <>
              <SynthBrassProp
                pose={pose}
                appearT={brassAppear}
                active={brass.active}
                env={brass.env}
                elapsed={brass.elapsed}
                phraseIdx={brass.phraseIdx}
              />
              <ToyMarimbaAndTriangleProp
                pose={pose}
                leftHandCenter={mini4LeftCenter}
                rightHandCenter={mini4RightCenter}
                marimbaT={0}
                marimbaActive={false}
                marimbaStepIdx={-1}
                marimbaPitchIdx={-1}
                marimbaHitPulse={0}
                marimbaNoteProg={0}
                triangleT={triangleAppear}
                triangleActive={triangle.active}
                triangleWindup={triangle.windup}
                triangleStrike={triangle.strike}
                triangleRing={triangle.ringDecay}
                triangleSince={triangle.sinceHit}
                trianglePitchIdx={triangle.pitchIdx}
              />
            </>
          );
        }

        return (
          <MiniClawdSlot
            key={spec.id}
            member={spec}
            x={curX}
            y={dismountHop}
            bottom={curBottom}
            scale={curScale}
            zIndex={spec.id === "mini-2" || spec.id === "mini-3" ? 4 : 6}
            stoolOpacity={stoolOpacity}
            pose={pose}
            eyes={eyes}
            lookOffset={{ x: lookX, y: lookY }}
            rhythm={rhythm}
            overhead={instrumentOverlay}
          />
        );
      })}
    </>
  );
};
