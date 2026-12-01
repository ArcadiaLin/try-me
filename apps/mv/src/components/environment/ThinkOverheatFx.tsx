import React, { useId } from "react";
import { interpolate } from "remotion";
import { clamp01, smoothStep } from "../../animation/clawd/motion-style";
import { POP_PALETTE } from "../../styles/palette";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MONO_FONT =
  '"JetBrains Mono", "Cascadia Mono", "Fira Code", Consolas, monospace';

/** 温度计弹出时刻（L013 "But sometimes if I think too hard" 起始附近） */
export const THINK_THERMO_IN_SEC = 55.35;

export interface ThinkOverheatState {
  /** 是否处于温度计可见与升温期 */
  active: boolean;
  /** 温度计入场弹性进度 (0..1) */
  popIn: number;
  /** 温度计液柱高度进度 (0..1，覆盖 low -> medium -> high -> extra high -> max) */
  level: number;
  /** Clawd 额头涨红程度 (0..1) */
  foreheadRedness: number;
  /** 头顶喷蒸汽强度 (0..1) */
  steamIntensity: number;
  /** 顶格过热震动强度 (0..1) */
  overheatShake: number;
}

/**
 * 统一计算 L013–L014 思考过热状态：
 * 保证温度计液柱、Clawd 额头变红与头顶喷蒸汽与颤抖节奏（57.55s）和 1:01:01 Dab 卡点完全同步。
 */
export function computeThinkOverheat(
  sec: number,
  dabHitSec: number,
): ThinkOverheatState {
  if (sec < THINK_THERMO_IN_SEC || sec >= dabHitSec) {
    return {
      active: false,
      popIn: 0,
      level: 0,
      foreheadRedness: 0,
      steamIntensity: 0,
      overheatShake: 0,
    };
  }

  const popIn = clamp01((sec - THINK_THERMO_IN_SEC) / 0.24);

  // 分段升温曲线：
  // 55.35s -> 56.40s: low -> medium（安详闭眼）
  // 56.40s -> 57.55s: medium -> high（思绪逼近，57.55s 切 > < 颤抖）
  // 57.55s -> 59.15s: high -> extra high（额头泛红、冒出热气）
  // 59.15s -> 60.35s: extra high -> max（冲顶过热、猛喷蒸汽）
  // 60.35s -> dabHitSec: 维持 max 爆表微震，直至 1:01:01 瞬间爆散清场
  const level = interpolate(
    sec,
    [THINK_THERMO_IN_SEC, 56.4, 57.55, 59.15, 60.35, dabHitSec],
    [0.08, 0.34, 0.58, 0.82, 0.99, 1.0],
    CLAMP,
  );

  const foreheadRedness = smoothStep(level, 0.38, 0.95);
  const steamIntensity = smoothStep(level, 0.46, 0.93);
  const overheatShake = smoothStep(level, 0.76, 0.98);

  return {
    active: true,
    popIn,
    level,
    foreheadRedness,
    steamIntensity,
    overheatShake,
  };
}

interface EffortTickSpec {
  id: string;
  label: string;
  /** 归一化液柱阈值 (0..1) */
  threshold: number;
  accentColor: string;
  isMax?: boolean;
}

const EFFORT_TICKS: readonly EffortTickSpec[] = [
  { id: "low", label: "low", threshold: 0.14, accentColor: POP_PALETTE.mint },
  {
    id: "medium",
    label: "medium",
    threshold: 0.36,
    accentColor: POP_PALETTE.yellow,
  },
  { id: "high", label: "high", threshold: 0.58, accentColor: POP_PALETTE.orange },
  {
    id: "extra-high",
    label: "extra high",
    threshold: 0.8,
    accentColor: POP_PALETTE.pink,
  },
  {
    id: "max",
    label: "max",
    threshold: 0.96,
    accentColor: POP_PALETTE.shoutRed,
    isMax: true,
  },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function lerpHex(a: string, b: string, t: number): string {
  const k = clamp01(t);
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

/** 随 thinking effort 档位平滑变化的温度计液柱颜色 */
function sampleMercuryColor(level: number): string {
  if (level < 0.36) {
    return lerpHex(POP_PALETTE.mint, POP_PALETTE.yellow, level / 0.36);
  }
  if (level < 0.62) {
    return lerpHex(
      POP_PALETTE.yellow,
      POP_PALETTE.orange,
      (level - 0.36) / 0.26,
    );
  }
  if (level < 0.84) {
    return lerpHex(
      POP_PALETTE.orange,
      POP_PALETTE.shoutRedLight,
      (level - 0.62) / 0.22,
    );
  }
  return lerpHex(
    POP_PALETTE.shoutRedLight,
    POP_PALETTE.shoutRed,
    (level - 0.84) / 0.16,
  );
}

interface SteamJetSpec {
  id: string;
  /** 相对 Clawd 头顶中心 (640, 366) 的水平起点偏移 */
  originX: number;
  /** 起点 Y 偏移 */
  originY: number;
  /** 喷射水平位移（负向左，正向右） */
  driftX: number;
  /** 喷射上升高度 */
  riseY: number;
  /** 单次蒸汽团周期（秒） */
  periodSec: number;
  /** 相位偏移 (0..1) */
  phase: number;
  /** 蒸汽团缩放 */
  scale: number;
  /** 启动所需的 steamIntensity 阈值 */
  minIntensity: number;
}

const STEAM_JETS: readonly SteamJetSpec[] = [
  // 第一梯队（high -> extra high 率先冒出）
  {
    id: "jet-l1",
    originX: -48,
    originY: 0,
    driftX: -54,
    riseY: 96,
    periodSec: 0.78,
    phase: 0.08,
    scale: 0.92,
    minIntensity: 0.04,
  },
  {
    id: "jet-r1",
    originX: 48,
    originY: 0,
    driftX: 52,
    riseY: 94,
    periodSec: 0.78,
    phase: 0.52,
    scale: 0.9,
    minIntensity: 0.04,
  },
  // 第二梯队（extra high -> max 火力全开）
  {
    id: "jet-l2",
    originX: -22,
    originY: -4,
    driftX: -26,
    riseY: 112,
    periodSec: 0.64,
    phase: 0.3,
    scale: 1.06,
    minIntensity: 0.36,
  },
  {
    id: "jet-r2",
    originX: 22,
    originY: -4,
    driftX: 28,
    riseY: 110,
    periodSec: 0.64,
    phase: 0.78,
    scale: 1.04,
    minIntensity: 0.36,
  },
  // 第三梯队（max 爆表双侧急喷）
  {
    id: "jet-l3",
    originX: -72,
    originY: 6,
    driftX: -74,
    riseY: 78,
    periodSec: 0.56,
    phase: 0.62,
    scale: 0.85,
    minIntensity: 0.68,
  },
  {
    id: "jet-r3",
    originX: 72,
    originY: 6,
    driftX: 70,
    riseY: 76,
    periodSec: 0.56,
    phase: 0.16,
    scale: 0.84,
    minIntensity: 0.68,
  },
] as const;

/**
 * 单朵漫画蒸汽云团：暖奶油填充 + 茄紫深墨粗轮廓，遵循 D031/D032 波普漫画风格。
 */
const ComicSteamPuff: React.FC<{
  x: number;
  y: number;
  scale: number;
  opacity: number;
  rotateDeg: number;
}> = ({ x, y, scale, opacity, rotateDeg }) => {
  if (opacity <= 0.01 || scale <= 0.05) return null;
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotateDeg}) scale(${scale})`}
      opacity={opacity}
    >
      {/* 外轮廓层（合并云瓣，避免内部杂线） */}
      <g fill={POP_PALETTE.ink} stroke={POP_PALETTE.ink} strokeWidth={5.2}>
        <circle cx={0} cy={0} r={12.5} />
        <circle cx={-10} cy={3} r={9.5} />
        <circle cx={10.5} cy={2.5} r={9.2} />
        <circle cx={-2} cy={-8.5} r={8.8} />
      </g>
      {/* 暖奶油内部云团 */}
      <g fill={POP_PALETTE.creamLight}>
        <circle cx={0} cy={0} r={12.5} />
        <circle cx={-10} cy={3} r={9.5} />
        <circle cx={10.5} cy={2.5} r={9.2} />
        <circle cx={-2} cy={-8.5} r={8.8} />
      </g>
      {/* 极简蒸汽内部弯折纹理小弧 */}
      <path
        d="M -6.5 1.5 Q -1.5 -3.5 4.5 -0.5"
        fill="none"
        stroke={POP_PALETTE.cream}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </g>
  );
};

/** 1:01:01 卡点温度计原位爆散烟雾 */
const ThermoPoofBurst: React.FC<{
  cx: number;
  cy: number;
  progress: number;
}> = ({ cx, cy, progress }) => {
  const t = clamp01(progress);
  if (t <= 0 || t >= 1) return null;
  const coreScale = interpolate(t, [0, 0.24, 0.68, 1], [0.35, 1.25, 0.95, 0.2], CLAMP);
  const spread = interpolate(t, [0, 0.35, 1], [0.2, 1.05, 1.6], CLAMP);
  const opacity = interpolate(t, [0, 0.12, 0.65, 1], [0, 1, 0.92, 0], CLAMP);
  const lobes = [
    { angle: 12, dist: 20, r: 15 },
    { angle: 74, dist: 22, r: 13.5 },
    { angle: 138, dist: 19, r: 14 },
    { angle: 200, dist: 21, r: 15 },
    { angle: 262, dist: 20, r: 12.5 },
    { angle: 320, dist: 21, r: 13.5 },
  ];

  return (
    <g transform={`translate(${cx}, ${cy})`} opacity={opacity}>
      <g fill={POP_PALETTE.ink} stroke={POP_PALETTE.ink} strokeWidth={5.2}>
        <circle cx={0} cy={0} r={15 * coreScale} />
        {lobes.map((l, i) => {
          const rad = (l.angle * Math.PI) / 180;
          return (
            <circle
              key={`to-${i}`}
              cx={Math.cos(rad) * l.dist * spread}
              cy={Math.sin(rad) * l.dist * spread}
              r={l.r * coreScale}
            />
          );
        })}
      </g>
      <g fill={POP_PALETTE.cream}>
        <circle cx={0} cy={0} r={15 * coreScale} />
        {lobes.map((l, i) => {
          const rad = (l.angle * Math.PI) / 180;
          return (
            <circle
              key={`tf-${i}`}
              cx={Math.cos(rad) * l.dist * spread}
              cy={Math.sin(rad) * l.dist * spread}
              r={l.r * coreScale}
            />
          );
        })}
      </g>
    </g>
  );
};

export interface ThinkOverheatFxProps {
  sec: number;
  dabHitSec: number;
}

/**
 * L013–L014 思考过热视觉层（zIndex: 8，位于聚光灯空气暗场之上）：
 * 1. Clawd 脑袋右侧的波普温度计，配 Claude thinking effort 标尺（low → medium → high → extra high → max）；
 * 2. 随温度升高从 Clawd 头顶喷出的多股漫画蒸汽云团；
 * 3. 在 1:01:01 Dab 卡点瞬间干脆爆散清场。
 */
export const ThinkOverheatFx: React.FC<ThinkOverheatFxProps> = ({
  sec,
  dabHitSec,
}) => {
  const tubeClipId = useId();
  const poofDur = 0.3;
  const heat = computeThinkOverheat(sec, dabHitSec);
  const showPoof = sec >= dabHitSec && sec <= dabHitSec + poofDur;

  if (!heat.active && !showPoof) return null;

  // 温度计坐标（紧邻中央 Clawd 脑袋右侧，与周围 Spinner Verbs 留出干净呼吸区）
  const thermoX = 796;
  const tubeTopY = 258;
  const tubeBottomY = 420;
  const bulbCy = 434;
  const bulbR = 21;
  const tubeW = 24;
  const tubeInnerW = 14;
  const tubeH = tubeBottomY - tubeTopY;

  // Snap-Lock 弹性入场缩放（体积大致守恒，干脆利落）
  const popP = heat.popIn;
  const popScale =
    popP >= 1
      ? 1
      : 1 + Math.sin(popP * Math.PI) * 0.16 * (1 - popP * 0.35) - (1 - popP) ** 3;
  const popOpacity = clamp01(popP / 0.32);

  // 过热时温度计自身轻微高频颤抖
  const shakeX =
    Math.sin(sec * Math.PI * 28) * (1.2 + 2.2 * heat.overheatShake) * heat.overheatShake;
  const shakeY =
    Math.cos(sec * Math.PI * 24 + 0.5) * (0.9 + 1.5 * heat.overheatShake) * heat.overheatShake;
  const shakeRot =
    Math.sin(sec * Math.PI * 22 + 0.3) * 2.6 * heat.overheatShake;

  const mercuryColor = sampleMercuryColor(heat.level);
  // 液柱顶端 Y（0 -> tubeBottomY - 8，1 -> tubeTopY + 8）
  const liquidMaxTop = tubeTopY + 10;
  const liquidMinTop = tubeBottomY - 6;
  const liquidTopY =
    liquidMinTop - (liquidMinTop - liquidMaxTop) * heat.level;

  // 计算当前最高激活的 effort 档位
  let activeTickIdx = 0;
  for (let i = 0; i < EFFORT_TICKS.length; i++) {
    if (heat.level >= EFFORT_TICKS[i].threshold - 0.02) {
      activeTickIdx = i;
    }
  }
  const isMaxActive = activeTickIdx === EFFORT_TICKS.length - 1;

  // Clawd 头顶中心参考点（紧贴中央 Clawd 躯干顶边 y ≈ 402）
  const headCenterX = 640;
  const headTopY = 402;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 8,
        pointerEvents: "none",
      }}
    >
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "visible",
        }}
      >
        {/* 1. 头顶漫画喷蒸汽（随 steamIntensity 逐级增强，1:01:01 瞬间切断） */}
        {heat.active && heat.steamIntensity > 0.02 && (
          <g>
            {STEAM_JETS.map((jet, jetIdx) => {
              const jetGain = smoothStep(
                heat.steamIntensity,
                jet.minIntensity,
                Math.min(1, jet.minIntensity + 0.28),
              );
              if (jetGain <= 0.01) return null;

              const cycleT = ((sec / jet.periodSec + jet.phase) % 1 + 1) % 1;
              // 蒸汽团轨迹：先急喷上升，再略微减速并横向外散
              const riseEase = 1 - (1 - cycleT) ** 1.55;
              const wobble =
                Math.sin(cycleT * Math.PI * 3 + jetIdx * 1.7) * 5.5 * cycleT;
              const px =
                headCenterX + jet.originX + jet.driftX * riseEase + wobble;
              const py = headTopY + jet.originY - jet.riseY * riseEase;
              const puffScale =
                interpolate(cycleT, [0, 0.22, 0.72, 1], [0.28, 1.05, 1.24, 0.72], CLAMP) *
                jet.scale *
                (0.75 + 0.3 * jetGain);
              const puffOpacity =
                interpolate(cycleT, [0, 0.14, 0.65, 1], [0, 0.98, 0.9, 0], CLAMP) *
                jetGain;
              const rotateDeg =
                (jet.driftX < 0 ? -1 : 1) * (10 + cycleT * 18);

              // 喷口处紧贴头顶的短促漫画水汽小楔形（仅刚喷出时衔接云团底部）
              const nozzleOp =
                interpolate(cycleT, [0, 0.06, 0.2], [0, 0.9, 0], CLAMP) *
                jetGain;
              const nx1 = headCenterX + jet.originX;
              const ny1 = headTopY + jet.originY;
              const nx2 = nx1 + jet.driftX * 0.16;
              const ny2 = ny1 - jet.riseY * 0.16;

              return (
                <g key={jet.id}>
                  {nozzleOp > 0.02 && (
                    <g opacity={nozzleOp}>
                      <line
                        x1={nx1}
                        y1={ny1}
                        x2={nx2}
                        y2={ny2}
                        stroke={POP_PALETTE.ink}
                        strokeWidth={7.5}
                        strokeLinecap="round"
                      />
                      <line
                        x1={nx1}
                        y1={ny1}
                        x2={nx2}
                        y2={ny2}
                        stroke={POP_PALETTE.creamLight}
                        strokeWidth={3.5}
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                  <ComicSteamPuff
                    x={px}
                    y={py}
                    scale={puffScale}
                    opacity={puffOpacity}
                    rotateDeg={rotateDeg}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* 2. Clawd 脑袋右侧：波普温度计 + Claude Thinking Effort 标尺 */}
        {heat.active && (
          <g
            transform={`translate(${thermoX + shakeX}, ${bulbCy + shakeY}) rotate(${shakeRot}) scale(${popScale}) translate(${-thermoX}, ${-bulbCy})`}
            opacity={popOpacity}
          >
            <defs>
              <clipPath id={tubeClipId}>
                <rect
                  x={thermoX - tubeInnerW / 2}
                  y={tubeTopY + 5}
                  width={tubeInnerW}
                  height={tubeH + 8}
                  rx={tubeInnerW / 2}
                />
              </clipPath>
            </defs>

            {/* 顶部极客风小标题：THINKING EFFORT（留足高度避开 MAX 管顶警示射线） */}
            <text
              x={thermoX + 20}
              y={tubeTopY - 22}
              fill={POP_PALETTE.cream}
              fontFamily={MONO_FONT}
              fontSize={12}
              fontWeight={700}
              letterSpacing={0.9}
              opacity={0.85}
            >
              THINKING EFFORT
            </text>

            {/* 温度计硬偏移投影（遵循 D031 同向硬投影） */}
            <g transform="translate(5, 5)" fill={POP_PALETTE.ink} opacity={0.92}>
              <rect
                x={thermoX - tubeW / 2}
                y={tubeTopY}
                width={tubeW}
                height={tubeH + 14}
                rx={tubeW / 2}
              />
              <circle cx={thermoX} cy={bulbCy} r={bulbR} />
            </g>

            {/* 温度计深墨粗圆角外轮廓 */}
            <g
              fill={POP_PALETTE.ink}
              stroke={POP_PALETTE.ink}
              strokeWidth={10}
              strokeLinejoin="round"
            >
              <rect
                x={thermoX - tubeW / 2}
                y={tubeTopY}
                width={tubeW}
                height={tubeH + 14}
                rx={tubeW / 2}
              />
              <circle cx={thermoX} cy={bulbCy} r={bulbR} />
            </g>

            {/* 浅暖奶油玻璃管底 */}
            <rect
              x={thermoX - tubeW / 2}
              y={tubeTopY}
              width={tubeW}
              height={tubeH + 14}
              rx={tubeW / 2}
              fill={POP_PALETTE.creamLight}
            />
            <circle cx={thermoX} cy={bulbCy} r={bulbR} fill={POP_PALETTE.creamLight} />

            {/* 内部空槽微暗底色 */}
            <rect
              x={thermoX - tubeInnerW / 2}
              y={tubeTopY + 5}
              width={tubeInnerW}
              height={tubeH + 8}
              rx={tubeInnerW / 2}
              fill="#E8DEC8"
            />

            {/* 动态上升的液柱 */}
            <g clipPath={`url(#${tubeClipId})`}>
              <rect
                x={thermoX - tubeInnerW / 2}
                y={liquidTopY}
                width={tubeInnerW}
                height={bulbCy - liquidTopY + 12}
                fill={mercuryColor}
              />
              {/* 液柱顶部微亮弯月面高光 */}
              <rect
                x={thermoX - tubeInnerW / 2 + 1.5}
                y={liquidTopY}
                width={tubeInnerW - 3}
                height={3.5}
                rx={1.5}
                fill={POP_PALETTE.creamLight}
                opacity={0.72}
              />
            </g>

            {/* 底部水银球填充（与液柱同色） */}
            <circle cx={thermoX} cy={bulbCy} r={bulbR - 5} fill={mercuryColor} />

            {/* 玻璃管与水银球左侧塑料玩具感高光 */}
            <line
              x1={thermoX - 4.5}
              y1={tubeTopY + 13}
              x2={thermoX - 4.5}
              y2={tubeBottomY - 12}
              stroke="#FFFFFF"
              strokeWidth={2.6}
              strokeLinecap="round"
              opacity={0.72}
            />
            <path
              d={`M ${thermoX - 10} ${bulbCy - 4} A 10 10 0 0 1 ${thermoX - 3} ${bulbCy - 11}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={0.82}
            />

            {/* 到达 MAX 爆表时，温度计管顶弹出 3 条短促漫画警示热浪弧线 */}
            {isMaxActive && (() => {
              const pulse = 0.85 + 0.15 * Math.sin(sec * Math.PI * 16);
              return (
                <g
                  transform={`translate(${thermoX}, ${tubeTopY - 4}) scale(${pulse})`}
                  strokeLinecap="round"
                >
                  {[
                    { x1: -14, y1: 2, x2: -24, y2: -8 },
                    { x1: 0, y1: -4, x2: 0, y2: -17 },
                    { x1: 14, y1: 2, x2: 24, y2: -8 },
                  ].map((ray, i) => (
                    <g key={`warn-${i}`}>
                      <line
                        x1={ray.x1}
                        y1={ray.y1}
                        x2={ray.x2}
                        y2={ray.y2}
                        stroke={POP_PALETTE.ink}
                        strokeWidth={7.5}
                      />
                      <line
                        x1={ray.x1}
                        y1={ray.y1}
                        x2={ray.x2}
                        y2={ray.y2}
                        stroke={i === 1 ? POP_PALETTE.shoutRed : POP_PALETTE.yellow}
                        strokeWidth={3.6}
                      />
                    </g>
                  ))}
                </g>
              );
            })()}

            {/* 右侧标尺：Claude Thinking Effort（low → medium → high → extra high → max） */}
            {EFFORT_TICKS.map((tick, idx) => {
              const tickY =
                liquidMinTop - (liquidMinTop - liquidMaxTop) * tick.threshold;
              const reached = heat.level >= tick.threshold - 0.02;
              const isCurrent = idx === activeTickIdx;
              const tickX0 = thermoX + tubeW / 2 + 5;
              const tickX1 = tickX0 + (isCurrent ? 14 : 9);
              const labelX = tickX0 + 20;

              return (
                <g key={tick.id}>
                  {/* 标尺刻度横线 */}
                  <line
                    x1={tickX0}
                    y1={tickY}
                    x2={tickX1}
                    y2={tickY}
                    stroke={reached ? tick.accentColor : POP_PALETTE.cream}
                    strokeWidth={isCurrent ? 3.5 : 2}
                    strokeLinecap="round"
                    opacity={reached ? 1 : 0.4}
                  />

                  {/* 当前激活档位底色胶囊（终端扁平风格，无漫画粗描边，保持清晰对比） */}
                  {isCurrent && (
                    <rect
                      x={labelX - 6}
                      y={tickY - 11.5}
                      width={tick.label.length * 8.6 + 14}
                      height={21}
                      rx={4}
                      fill={
                        tick.isMax
                          ? POP_PALETTE.shoutRed
                          : "rgba(34, 24, 46, 0.88)"
                      }
                      stroke={tick.accentColor}
                      strokeWidth={1.6}
                    />
                  )}

                  {/* 档位标签文字 */}
                  <text
                    x={labelX}
                    y={tickY + 4.2}
                    fill={
                      isCurrent
                        ? tick.isMax
                          ? POP_PALETTE.creamLight
                          : tick.accentColor
                        : reached
                          ? POP_PALETTE.cream
                          : "rgba(255, 240, 208, 0.44)"
                    }
                    fontFamily={MONO_FONT}
                    fontSize={isCurrent ? 14 : 12.5}
                    fontWeight={isCurrent ? 800 : 600}
                    letterSpacing={0.2}
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* 3. 1:01:01 Dab 卡点瞬间：温度计原位爆散成波普漫画烟雾 */}
        {showPoof && (
          <ThermoPoofBurst
            cx={thermoX + 42}
            cy={(tubeTopY + bulbCy) * 0.5}
            progress={(sec - dabHitSec) / poofDur}
          />
        )}
      </svg>
    </div>
  );
};
