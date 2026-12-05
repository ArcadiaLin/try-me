import React from "react";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  clamp01,
  pulseSin,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import {
  MINI_CLAWD_ROSTER,
  MINI_CLAWD_STANDARD_BOTTOM,
  MiniClawdSlot,
} from "../components/clawd/MiniClawdSquad";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { PopStar4 } from "../components/stage";
import { POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

export const FINAL_CHORUS_START_SEC = 170.701;
export const L051_LEFT_FIRE_SEC = 170.74;
export const L051_RIGHT_FIRE_SEC = 171.82;
export const L051_END_SEC = 172.93;
/** 右侧背景火箭烟花：自副歌起点 170.701s 发射渐行渐远，于 2:54.00 (174.00s) 在高空轰然炸开超大礼花 */
export const FIREWORK_LAUNCH_SEC = 170.701;
export const FIREWORK_EXPLODE_SEC = 174.0;

const MINI_X_DEFAULT = {
  "mini-1": -356,
  "mini-2": -254,
  "mini-3": 254,
  "mini-4": 356,
} as const;

interface ConfettiSpec {
  readonly kind: "ribbon" | "star" | "dot";
  readonly vx: number;
  readonly vy: number;
  readonly rot0: number;
  readonly rotV: number;
  readonly color: string;
  readonly size: number;
}

const CANNON_BURST_PARTICLES: readonly ConfettiSpec[] = [
  { kind: "ribbon", vx: 130, vy: -290, rot0: -20, rotV: 120, color: POP_PALETTE.yellow, size: 1.0 },
  { kind: "star", vx: 190, vy: -250, rot0: 15, rotV: -95, color: POP_PALETTE.mint, size: 14 },
  { kind: "ribbon", vx: 80, vy: -315, rot0: 30, rotV: 110, color: POP_PALETTE.pink, size: 0.95 },
  { kind: "dot", vx: 235, vy: -205, rot0: 0, rotV: 70, color: POP_PALETTE.cream, size: 7 },
  { kind: "star", vx: 155, vy: -305, rot0: -10, rotV: 135, color: POP_PALETTE.yellow, size: 12 },
  { kind: "ribbon", vx: 215, vy: -275, rot0: -35, rotV: -115, color: POP_PALETTE.lime, size: 0.9 },
  { kind: "dot", vx: 110, vy: -245, rot0: 0, rotV: -85, color: POP_PALETTE.pink, size: 6.5 },
  { kind: "star", vx: 265, vy: -180, rot0: 22, rotV: 105, color: POP_PALETTE.cream, size: 11 },
  { kind: "ribbon", vx: 55, vy: -260, rot0: 12, rotV: -90, color: POP_PALETTE.mint, size: 0.88 },
  { kind: "dot", vx: 175, vy: -215, rot0: 0, rotV: 80, color: POP_PALETTE.yellow, size: 6 },
];

export function resolveFinalChorusMainPlacement(
  sec: number,
): ClawdStagePlacement {
  // L051 绅士鞠躬稳居舞台中央
  let y = 0;
  if (sec >= L051_END_SEC) {
    // 后续段落暂作轻快跟拍微律动占位
    y = -Math.abs(Math.sin(sec * Math.PI * 1.78)) * 4;
  }
  return {
    x: 0,
    y,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveFinalChorusMainActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── L051（170.701s → 172.93s）：先向左侧绅士鞠躬 → 再向右侧绅士鞠躬 ──
  if (sec < L051_END_SEC + 0.08) {
    // 第一声 Try me!：向左侧优雅鞠躬（左臂展开、右爪绅士轻收胸前）
    const bowLeft =
      smoothStep(sec, L051_LEFT_FIRE_SEC - 0.02, L051_LEFT_FIRE_SEC + 0.2) *
      (1 - smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.24, L051_RIGHT_FIRE_SEC - 0.02));
    // 第二声 Try me!：向右侧优雅鞠躬（右臂展开、左爪绅士轻收胸前）
    const bowRight =
      smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.02, L051_RIGHT_FIRE_SEC + 0.2) *
      (1 - smoothStep(sec, L051_END_SEC - 0.16, L051_END_SEC + 0.06));

    const bowAmt = Math.max(bowLeft, bowRight);
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * (1 - bowAmt) + 0.62 * bowAmt,
      torsoTiltDeg: -13.5 * bowLeft + 13.5 * bowRight,
      torsoScaleX: 1 + 0.03 * bowAmt,
      torsoScaleY: 1 - 0.04 * bowAmt,
      // 向左鞠躬时：外侧左爪优雅展开，内侧右臂借用 Dab 实线画法从右肩横搭胸前；向右鞠躬反之
      leftArmExtend: idle.leftArmExtend + 0.68 * bowLeft,
      leftArmOffsetY: idle.leftArmOffsetY + 0.42 * bowLeft,
      rightArmExtend: idle.rightArmExtend + 0.68 * bowRight,
      rightArmOffsetY: idle.rightArmOffsetY + 0.42 * bowRight,
      bowCrossArm:
        bowLeft > 0.02
          ? { side: "right", progress: bowLeft }
          : bowRight > 0.02
            ? { side: "left", progress: bowRight }
            : undefined,
    };

    return {
      ...base,
      action: "idle",
      eyes: bowAmt > 0.25 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: -0.62 * bowLeft + 0.62 * bowRight,
        y: 0.28 * bowAmt,
      },
    };
  }

  // ── L052 之后暂用轻快欢呼待命，方便听歌继续构思 ──
  return {
    ...base,
    action: "idle",
    eyes: "happy",
    pose: idle,
    lookOffset: { x: 0, y: 0 },
  };
}

/** 单门手绘波普条纹礼炮 + 炮口瞬时爆发彩带星星（dir: 1 朝右上方发射，-1 朝左上方发射） */
const PartyCannonVisual: React.FC<{
  originX: number;
  originY: number;
  dir: 1 | -1;
  appearT: number;
  fireAge: number;
  stripeColor: string;
}> = ({ originX, originY, dir, appearT, fireAge, stripeColor }) => {
  if (appearT <= 0.01 && fireAge < 0) return null;

  // 发射瞬间后坐力微弹
  const recoil =
    fireAge >= 0 && fireAge < 0.22
      ? Math.sin(clamp01(fireAge / 0.22) * Math.PI) * 10
      : 0;
  const barrelAngle = dir === 1 ? -42 : 42;
  const flashOp =
    fireAge >= 0 && fireAge < 0.2
      ? 1 - smoothStep(fireAge, 0.04, 0.2)
      : 0;

  // 炮口世界坐标（沿 barrelAngle 方向伸出约 36px）
  const rad = ((dir === 1 ? -42 : -138) * Math.PI) / 180;
  const muzzleX = originX + Math.cos(rad) * 34;
  const muzzleY = originY + Math.sin(rad) * 34;

  return (
    <g>
      {/* 礼炮筒本体 */}
      {appearT > 0.01 && (
        <g
          transform={`translate(${originX - Math.cos(rad) * recoil}, ${originY - Math.sin(rad) * recoil}) rotate(${barrelAngle}) scale(${appearT * dir}, ${appearT})`}
          opacity={clamp01(appearT * 1.4)}
        >
          {/* 硬偏移投影 */}
          <polygon
            points="-12,8 28,-14 28,16 -12,12"
            fill={POP_PALETTE.ink}
            transform="translate(3, 4)"
          />
          {/* 圆锥礼炮主体（暖奶油） */}
          <polygon
            points="-12,4 28,-14 28,14 -12,8"
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
          {/* 彩色装饰斜纹 */}
          <polygon points="0,-1 10,-6 10,8 0,6" fill={stripeColor} />
          <polygon points="16,-9 23,-12 23,12 16,10" fill={POP_PALETTE.yellow} />
          {/* 炮口椭圆环 */}
          <ellipse
            cx={28}
            cy={0}
            rx={5}
            ry={14}
            fill={POP_PALETTE.ink}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
          />
        </g>
      )}

      {/* 炮口爆发冲击波 + 彩带星星喷射下坠 */}
      {fireAge >= 0 && fireAge <= 1.55 && (
        <g>
          {flashOp > 0.01 && (
            <g
              transform={`translate(${muzzleX}, ${muzzleY})`}
              opacity={flashOp}
            >
              <circle
                cx={0}
                cy={0}
                r={10 + clamp01(fireAge / 0.18) * 24}
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={3.6}
              />
              <PopStar4 cx={0} cy={0} r={16} fill={POP_PALETTE.yellow} />
            </g>
          )}

          {CANNON_BURST_PARTICLES.map((p, idx) => {
            const t = fireAge;
            const drag = 1 - Math.exp(-t * 2.1);
            const sway = Math.sin(t * 5.6 + idx * 1.5) * 14 * clamp01(t * 1.5);
            const px = muzzleX + p.vx * dir * drag * 0.95 + sway;
            const py = muzzleY + p.vy * drag * 0.72 + 230 * t * t * 0.68;
            const rot = p.rot0 + p.rotV * t;
            const fade = 1 - smoothStep(t, 0.95, 1.48);
            if (fade <= 0.01 || py > 560) return null;

            if (p.kind === "star") {
              return (
                <g
                  key={`cp-${idx}`}
                  transform={`translate(${px}, ${py}) rotate(${rot})`}
                  opacity={fade}
                >
                  <PopStar4 cx={0} cy={0} r={p.size} fill={p.color} />
                </g>
              );
            }
            if (p.kind === "ribbon") {
              return (
                <g
                  key={`cp-${idx}`}
                  transform={`translate(${px}, ${py}) rotate(${rot}) scale(${p.size})`}
                  opacity={fade}
                >
                  <path
                    d="M -12 -3 Q -5 -10, 0 -1 T 12 3"
                    fill="none"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={6.8}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -12 -3 Q -5 -10, 0 -1 T 12 3"
                    fill="none"
                    stroke={p.color}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                </g>
              );
            }
            return (
              <circle
                key={`cp-${idx}`}
                cx={px}
                cy={py}
                r={p.size}
                fill={p.color}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                opacity={fade}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * 右侧背景升空远去的火箭烟花（170.701s 发射 → 2:54.00 / 174.00s 高空轰然炸开超大礼花）：
 * - 升空期：从右侧背景中低空拖着火箭尾烟不断升高并按透视逐渐缩小远去；
 * - 爆发期：在夜空高处绽放三层超大号波普烟花（外圈 18 道超长拖尾 + 中圈 14 颗四角星芒 + 内圈彩点），
 *   末段伴随重力微垂与二次星光余韵。
 */
const RecedingRocketFirework: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < FIREWORK_LAUNCH_SEC - 0.05 || sec > FIREWORK_EXPLODE_SEC + 3.2) {
    return null;
  }

  // 升空轨迹：从右侧近景 (1064, 518) → 弯向夜空深处 (818, 178)
  const p0 = { x: 1064, y: 518 };
  const p1 = { x: 988, y: 312 };
  const p2 = { x: 818, y: 178 };
  const sampleRocketPos = (u: number) => {
    const t = clamp01(u);
    const omt = 1 - t;
    return {
      x: omt * omt * p0.x + 2 * omt * t * p1.x + t * t * p2.x,
      y: omt * omt * p0.y + 2 * omt * t * p1.y + t * t * p2.y,
    };
  };

  const flightDur = FIREWORK_EXPLODE_SEC - FIREWORK_LAUNCH_SEC;
  const rawU = (sec - FIREWORK_LAUNCH_SEC) / flightDur;
  const inFlight = sec >= FIREWORK_LAUNCH_SEC && sec < FIREWORK_EXPLODE_SEC;
  // 越飞越远、视角速度略放缓的透视推进曲线
  const uNow = clamp01(1 - (1 - clamp01(rawU)) ** 1.32);
  const posNow = sampleRocketPos(uNow);
  const posPrev = sampleRocketPos(Math.max(0, uNow - 0.02));
  const headingDeg =
    (Math.atan2(posNow.y - posPrev.y, posNow.x - posPrev.x) * 180) / Math.PI +
    90;
  // 随距离不断缩小变远（1.0 → 0.28）
  const rocketScale = 1 - 0.72 * uNow;

  // 爆发期参数 (174.00s 起)
  const burstAge = sec - FIREWORK_EXPLODE_SEC;
  const isBursting = burstAge >= 0;
  const burstFade = isBursting ? 1 - smoothStep(burstAge, 1.55, 2.85) : 0;
  const shockProg = isBursting ? clamp01(burstAge / 0.32) : 0;
  const shockOp =
    isBursting && burstAge < 0.36 ? 1 - smoothStep(burstAge, 0.08, 0.36) : 0;

  const palette = [
    POP_PALETTE.yellow,
    POP_PALETTE.pink,
    POP_PALETTE.mint,
    POP_PALETTE.cream,
    POP_PALETTE.lime,
  ] as const;

  // 确定性伪随机函数（保证 Remotion 逐帧渲染稳定，同时彻底打破等分圆对称感）
  const hash01 = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 2,
        pointerEvents: "none",
      }}
    >
      {/* 1. 火箭升空与渐行渐远的尾部烟雾 */}
      {inFlight && (
        <g>
          {/* 16 团沿轨迹留下的火箭尾烟：越靠近起飞点越淡散，越靠近火箭头越紧实，且随火箭远去整体变细变小 */}
          {Array.from({ length: 16 }).map((_, i) => {
            const lag = (i + 1) * 0.026;
            const tu = uNow - lag;
            if (tu < 0) return null;
            const pt = sampleRocketPos(tu);
            const ageFrac = (i + 1) / 16;
            const persp = 1 - 0.72 * tu;
            const radius = (4.5 + ageFrac * 12.5) * persp;
            const op = (1 - ageFrac) * 0.56 * (0.45 + 0.55 * persp);
            const driftX = Math.sin(sec * 4 + i * 1.9) * 3.5 * ageFrac;
            return (
              <circle
                key={`smk-${i}`}
                cx={pt.x + driftX}
                cy={pt.y + ageFrac * 7}
                r={radius}
                fill={i < 4 ? POP_PALETTE.cream : "rgba(218, 228, 245, 0.85)"}
                opacity={op}
              />
            );
          })}

          {/* 细微尾焰火星 */}
          {[0.012, 0.024, 0.036].map((lag, idx) => {
            const tu = uNow - lag;
            if (tu < 0) return null;
            const pt = sampleRocketPos(tu);
            return (
              <circle
                key={`spk-${idx}`}
                cx={pt.x + Math.sin(sec * 42 + idx * 2) * 3 * rocketScale}
                cy={pt.y + Math.cos(sec * 38 + idx) * 3 * rocketScale}
                r={(3.4 - idx * 0.8) * rocketScale}
                fill={idx === 0 ? POP_PALETTE.yellow : POP_PALETTE.shoutRed}
                opacity={0.9 - idx * 0.22}
              />
            );
          })}

          {/* 火箭烟花弹头（随远去不断缩小） */}
          <g
            transform={`translate(${posNow.x}, ${posNow.y}) rotate(${headingDeg}) scale(${rocketScale})`}
          >
            {/* 尾翼 */}
            <polygon
              points="-8,12 -14,22 -4,18"
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <polygon
              points="8,12 14,22 4,18"
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* 箭体 */}
            <rect
              x={-7}
              y={-6}
              width={14}
              height={22}
              rx={4}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.8}
            />
            {/* 尖头锥 */}
            <polygon
              points="-9,-4 0,-20 9,-4"
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* 2. 2:54.00 (174.00s) 夜空超大号波普烟花轰然炸裂！ */}
      {isBursting && burstFade > 0.01 && (
        <g opacity={burstFade}>
          {/* 瞬时超大冲击波双环 + 中心闪光 */}
          {shockOp > 0.01 && (
            <g transform={`translate(${p2.x}, ${p2.y})`} opacity={shockOp}>
              <circle
                cx={0}
                cy={0}
                r={26 + shockProg * 235}
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={5.5 * (1 - shockProg * 0.65)}
              />
              <circle
                cx={0}
                cy={0}
                r={14 + shockProg * 155}
                fill="none"
                stroke={POP_PALETTE.yellow}
                strokeWidth={4 * (1 - shockProg * 0.6)}
              />
              <PopStar4 cx={0} cy={0} r={44 * (1 - shockProg * 0.5)} fill={POP_PALETTE.cream} />
            </g>
          )}

          {/* 24 道有机散乱放射拖尾（角度、射程 155~335px、起爆延迟、重力下垂与粗细全部随机错落） */}
          {Array.from({ length: 24 }).map((_, i) => {
            const delay = hash01(i * 3.1 + 1) * 0.12;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (2.0 + hash01(i * 5.7) * 1.1));
            const baseAngle = (i / 24) * Math.PI * 2;
            const angle = baseAngle + (hash01(i * 11.3 + 2) - 0.5) * 0.34;
            const maxR = 155 + hash01(i * 7.9 + 4) * 180;
            const rHead = maxR * localDrag;
            const tailLen = (36 + hash01(i * 13.1 + 6) * 58) * Math.max(0.2, 1 - localAge * 0.28);
            const rTail = Math.max(0, rHead - tailLen);
            const gCoeff = 32 + hash01(i * 17.3 + 8) * 34;
            const gravity = gCoeff * localAge * localAge;
            const hx = p2.x + Math.cos(angle) * rHead;
            const hy = p2.y + Math.sin(angle) * rHead + gravity;
            const tx = p2.x + Math.cos(angle) * rTail;
            const ty = p2.y + Math.sin(angle) * rTail + gravity * 0.56;
            const color = palette[Math.floor(hash01(i * 19.7 + 3) * palette.length)];
            const strokeW = 3.2 + hash01(i * 23.3 + 5) * 3.0;
            const twinkle =
              localAge > 0.45
                ? 0.62 + 0.38 * Math.sin(localAge * (13 + hash01(i * 29.1) * 9) + i * 2.4)
                : 1;

            return (
              <g key={`ray-${i}`} opacity={twinkle}>
                <line
                  x1={tx}
                  y1={ty}
                  x2={hx}
                  y2={hy}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={strokeW + 3.4}
                  strokeLinecap="round"
                  opacity={0.5}
                />
                <line
                  x1={tx}
                  y1={ty}
                  x2={hx}
                  y2={hy}
                  stroke={color}
                  strokeWidth={strokeW}
                  strokeLinecap="round"
                />
                {hash01(i * 31.7 + 9) > 0.28 && (
                  <circle
                    cx={hx}
                    cy={hy}
                    r={3.5 + hash01(i * 37.1) * 3.2}
                    fill={POP_PALETTE.cream}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2}
                  />
                )}
              </g>
            );
          })}

          {/* 18 颗散落各半径层的大小不一四角星芒（不再排成整齐圆环） */}
          {Array.from({ length: 18 }).map((_, i) => {
            const delay = hash01(i * 4.3 + 40) * 0.16;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (1.9 + hash01(i * 6.1 + 41) * 1.2));
            const angle = hash01(i * 13.7 + 42) * Math.PI * 2;
            const maxR = 78 + hash01(i * 9.3 + 43) * 215;
            const r = maxR * localDrag;
            const gravity = (24 + hash01(i * 15.1 + 44) * 32) * localAge * localAge;
            const sx = p2.x + Math.cos(angle) * r;
            const sy = p2.y + Math.sin(angle) * r + gravity;
            const color = palette[Math.floor(hash01(i * 21.3 + 45) * palette.length)];
            const baseSize = 9 + hash01(i * 27.9 + 46) * 13;
            const size = baseSize * (0.72 + 0.28 * Math.sin(localAge * 13 + i * 2.3));
            const rotDir = hash01(i * 33.1 + 47) > 0.5 ? 1 : -1;
            return (
              <g
                key={`st-${i}`}
                transform={`translate(${sx}, ${sy}) rotate(${localAge * 55 * rotDir + hash01(i * 39.7) * 90})`}
              >
                <PopStar4 cx={0} cy={0} r={size} fill={color} />
              </g>
            );
          })}

          {/* 18 枚自由散落的波普亮圆点与卷曲彩带火花 */}
          {Array.from({ length: 18 }).map((_, i) => {
            const delay = hash01(i * 2.9 + 80) * 0.14;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (2.1 + hash01(i * 8.3 + 81) * 1.0));
            const angle = hash01(i * 17.9 + 82) * Math.PI * 2;
            const maxR = 48 + hash01(i * 11.7 + 83) * 225;
            const r = maxR * localDrag;
            const gravity = (20 + hash01(i * 14.3 + 84) * 36) * localAge * localAge;
            const sway = Math.sin(localAge * 5 + i * 2.1) * 10 * clamp01(localAge);
            const dx = p2.x + Math.cos(angle) * r + sway;
            const dy = p2.y + Math.sin(angle) * r + gravity;
            const color = palette[Math.floor(hash01(i * 23.1 + 85) * palette.length)];
            const isRibbon = hash01(i * 29.7 + 86) > 0.62;

            if (isRibbon) {
              return (
                <g
                  key={`dt-${i}`}
                  transform={`translate(${dx}, ${dy}) rotate(${hash01(i * 41.3) * 360 + localAge * 90})`}
                >
                  <path
                    d="M -10 -2 Q -4 -9, 0 -1 T 10 3"
                    fill="none"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -10 -2 Q -4 -9, 0 -1 T 10 3"
                    fill="none"
                    stroke={color}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                </g>
              );
            }
            return (
              <circle
                key={`dt-${i}`}
                cx={dx}
                cy={dy}
                r={3.8 + hash01(i * 31.3 + 87) * 4.4}
                fill={color}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.2}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};

/**
 * 终局副歌表演层（L051 170.701s 起无缝接管全部 4 只小 Clawd）：
 * - L051 第一声 Try me! (170.74s)：左侧 #1/#2 掏出礼炮齐放礼花，主角向左侧绅士鞠躬；
 * - L051 第二声 Try me! (171.82s)：右侧 #3/#4 掏出礼炮齐放礼花，主角向右侧绅士鞠躬；
 * - 后续 L052+ 保持四小只舞台欢快待命，等待下一段编排。
 */
export const FinalChorusPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec, rhythm }) => {
  if (sec < FINAL_CHORUS_START_SEC) return null;

  const leftCannonAppear =
    snapPop(clamp01((sec - (L051_LEFT_FIRE_SEC - 0.14)) / 0.16), 0.14) *
    (1 - smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.14, L051_RIGHT_FIRE_SEC + 0.08));
  const rightCannonAppear =
    snapPop(clamp01((sec - (L051_RIGHT_FIRE_SEC - 0.14)) / 0.16), 0.14) *
    (1 - smoothStep(sec, L051_END_SEC - 0.14, L051_END_SEC + 0.1));

  const leftFireAge = sec - L051_LEFT_FIRE_SEC;
  const rightFireAge = sec - L051_RIGHT_FIRE_SEC;

  const leftRecoil = pulseSin(sec, L051_LEFT_FIRE_SEC, 0.24);
  const rightRecoil = pulseSin(sec, L051_RIGHT_FIRE_SEC, 0.24);

  return (
    <>
      {/* 右侧背景升空远去的火箭烟花 → 2:54.00 (174.00s) 超大号高空礼花爆炸 (zIndex: 2) */}
      <RecedingRocketFirework sec={sec} />

      {/* 4 只小 Clawd 无缝接管站位（#1:-356, #2:-254, #3:+254, #4:+356） */}
      {MINI_CLAWD_ROSTER.map((spec, idx) => {
        const baseIdle = resolveClawdPose({
          action: "idle",
          rhythm,
          timeSec: sec + idx * 0.12,
        });
        const x = MINI_X_DEFAULT[spec.id as keyof typeof MINI_X_DEFAULT] ?? spec.partyX;
        const isLeftPair = spec.id === "mini-1" || spec.id === "mini-2";

        let tilt = baseIdle.torsoTiltDeg * 0.6;
        let leftArmExt = baseIdle.leftArmExtend;
        let rightArmExt = baseIdle.rightArmExtend;
        let leftArmY = baseIdle.leftArmOffsetY;
        let rightArmY = baseIdle.rightArmOffsetY;
        let eyes: ClawdEyes = "happy";
        let lookX = isLeftPair ? 0.45 : -0.45;
        let lookY = -0.18;

        if (sec < L051_END_SEC + 0.12) {
          if (isLeftPair && leftCannonAppear > 0.02) {
            // 举起礼炮朝右上方放礼花 + 后坐力微后仰
            rightArmExt += 0.55 * leftCannonAppear;
            rightArmY -= 0.72 * leftCannonAppear;
            tilt = -8.5 * leftRecoil + 2.5 * leftCannonAppear;
            lookX = 0.58;
            lookY = -0.42;
            eyes = leftRecoil > 0.2 ? "happy" : "normal";
          } else if (!isLeftPair && rightCannonAppear > 0.02) {
            // 举起礼炮朝左上方放礼花 + 后坐力微后仰
            leftArmExt += 0.55 * rightCannonAppear;
            leftArmY -= 0.72 * rightCannonAppear;
            tilt = 8.5 * rightRecoil - 2.5 * rightCannonAppear;
            lookX = -0.58;
            lookY = -0.42;
            eyes = rightRecoil > 0.2 ? "happy" : "normal";
          }
        }

        const pose: ClawdPose = {
          ...baseIdle,
          bodyOffsetY: baseIdle.bodyOffsetY * 0.55,
          torsoTiltDeg: tilt,
          leftArmExtend: leftArmExt,
          rightArmExtend: rightArmExt,
          leftArmOffsetY: leftArmY,
          rightArmOffsetY: rightArmY,
        };

        return (
          <MiniClawdSlot
            key={spec.id}
            member={spec}
            x={x}
            y={0}
            bottom={MINI_CLAWD_STANDARD_BOTTOM}
            scale={1}
            zIndex={spec.id === "mini-2" || spec.id === "mini-3" ? 4 : 6}
            stoolOpacity={0}
            pose={pose}
            eyes={eyes}
            lookOffset={{ x: lookX, y: lookY }}
            rhythm={rhythm}
          />
        );
      })}

      {/* L051 左右两侧礼炮与漫天礼花彩带层 (zIndex: 7) */}
      {sec < L051_END_SEC + 1.6 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 7,
            pointerEvents: "none",
          }}
        >
          {/* 左侧 #1 与 #2 的两门礼炮 */}
          <PartyCannonVisual
            originX={640 - 356 + 40}
            originY={482}
            dir={1}
            appearT={leftCannonAppear}
            fireAge={leftFireAge}
            stripeColor={POP_PALETTE.mint}
          />
          <PartyCannonVisual
            originX={640 - 254 + 40}
            originY={482}
            dir={1}
            appearT={leftCannonAppear}
            fireAge={leftFireAge - 0.04}
            stripeColor={POP_PALETTE.pink}
          />

          {/* 右侧 #3 与 #4 的两门礼炮 */}
          <PartyCannonVisual
            originX={640 + 254 - 40}
            originY={482}
            dir={-1}
            appearT={rightCannonAppear}
            fireAge={rightFireAge - 0.04}
            stripeColor={POP_PALETTE.pink}
          />
          <PartyCannonVisual
            originX={640 + 356 - 40}
            originY={482}
            dir={-1}
            appearT={rightCannonAppear}
            fireAge={rightFireAge}
            stripeColor={POP_PALETTE.mint}
          />
        </svg>
      )}
    </>
  );
};
