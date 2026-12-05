import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  CLAMP,
  clamp01,
  linearProg,
  pulseSin,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { PopStar4 } from "../components/stage";
import { POP_PALETTE, TERMINAL_MONO_FONT } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * L030–L031（112.660s → 117.160s）：
 * - L030 いつも前向きに行こうよ（112.660s → 114.918s）：
 *   刻意撤掉矩形卡片做减法留白，舞台上方画出一道尾细头粗的薄荷汽水青手绘波普弧形上升箭头
 *   （配无框等宽小字 > mindset: forward 与沿途推进小符号 »），大 Clawd 轻快前倾踏步望向右上方远方。
 * - L031 それがモットー（114.918s → 117.160s）：
 *   保留弧形箭头作托底，卡 115.479s 军鼓+鼓掌重拍在上方干脆盖出蛋黄+暖奶油双层贴纸波普铭牌「MOTTO ✓」；
 *   大 Clawd 轻跃切 ^ ^ 笑眼亮相，随后在 116.202s–117.160s 左侧 #2 敲响马林巴 E006 时，
 *   顺势歪头看向左侧 #2 随双鼓掌轻点两下头，与伴奏乐队形成默契互动。
 */
export const L030_MOTTO_START_SEC = 112.66;
export const L030_ARROW_TIP_SEC = 114.358;
export const L031_START_SEC = 114.918;
export const L031_MOTTO_STAMP_SEC = 115.479;
export const L031_MARIMBA_LOOK_SEC = 116.18;
export const L031_MOTTO_END_SEC = 117.16;

export function resolveVerse2MottoPlacement(sec: number): ClawdStagePlacement {
  let y = 0;

  // L030 采用原地四足交替小碎步（脚稳踩台面，不做整身垂直小跳）
  // L031：115.479s「モットー」重拍轻快一小跳
  if (sec >= L031_MOTTO_STAMP_SEC - 0.1 && sec <= L031_MOTTO_STAMP_SEC + 0.36) {
    const dt = sec - L031_MOTTO_STAMP_SEC;
    if (dt < 0) {
      y = smoothStep(dt, -0.1, 0) * 3.5;
    } else if (dt < 0.28) {
      y = -Math.sin((dt / 0.28) * Math.PI) * 22;
    } else {
      y = Math.sin(((dt - 0.28) / 0.08) * Math.PI) * 3;
    }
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

export function resolveVerse2MottoActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── L030（112.660s → 114.918s）：复用 ClawdBasic 原生四足交替小碎步（walk） ──
  if (sec < L031_START_SEC) {
    const inBlend = smoothStep(sec, L030_MOTTO_START_SEC, L030_MOTTO_START_SEC + 0.18);
    const outBlend = 1 - smoothStep(sec, L031_START_SEC - 0.16, L031_START_SEC);
    const walkEnv = inBlend * outBlend;
    const walk = resolveClawdPose({ action: "walk", rhythm, timeSec: sec });
    const tipPop = pulseSin(sec, L030_ARROW_TIP_SEC, 0.26);

    const legLifts: [number, number, number, number] = [
      walk.legLifts[0] * walkEnv,
      walk.legLifts[1] * walkEnv,
      walk.legLifts[2] * walkEnv,
      walk.legLifts[3] * walkEnv,
    ];

    const pose: ClawdPose = {
      ...walk,
      bodyOffsetX: idle.bodyOffsetX * 0.4 + 0.16 * walkEnv,
      bodyOffsetY:
        idle.bodyOffsetY * (1 - walkEnv) +
        walk.bodyOffsetY * walkEnv -
        0.1 * tipPop,
      torsoTiltDeg: idle.torsoTiltDeg * 0.3 + 3.8 * walkEnv,
      torsoScaleX: 1,
      torsoScaleY: 1 + 0.02 * tipPop,
      leftArmExtend: idle.leftArmExtend,
      rightArmExtend: idle.rightArmExtend + 0.24 * tipPop,
      leftArmOffsetY:
        idle.leftArmOffsetY * (1 - walkEnv) + walk.leftArmOffsetY * walkEnv,
      rightArmOffsetY:
        idle.rightArmOffsetY * (1 - walkEnv) +
        walk.rightArmOffsetY * walkEnv -
        0.38 * tipPop,
      legLifts,
      isAirborneAction: walkEnv > 0.02,
    };

    return {
      ...base,
      action: "walk",
      eyes: "normal",
      pose,
      chestTie: { opacity: 1, scale: 1 },
      lookOffset: {
        x: 0.38 * walkEnv,
        y: -0.3 * walkEnv - 0.12 * smoothStep(sec, 113.5, L030_ARROW_TIP_SEC),
      },
    };
  }

  // ── L031（114.918s → 117.160s）：MOTTO 盖章轻跃 → 看向左侧 #2 马林巴互动 ──
  const mottoPrep =
    smoothStep(sec, L031_MOTTO_STAMP_SEC - 0.14, L031_MOTTO_STAMP_SEC) *
    (1 - smoothStep(sec, L031_MOTTO_STAMP_SEC, L031_MOTTO_STAMP_SEC + 0.06));
  const mottoHit = pulseSin(sec, L031_MOTTO_STAMP_SEC, 0.34);

  // 116.18s 起转向左侧 #2 蛋黄鸭舌帽马林巴手，随 116.320s / 116.601s 双鼓掌轻点两下头
  const lookBandIn = smoothStep(sec, L031_MARIMBA_LOOK_SEC, L031_MARIMBA_LOOK_SEC + 0.18);
  const lookBandOut =
    1 - smoothStep(sec, L031_MOTTO_END_SEC - 0.22, L031_MOTTO_END_SEC);
  const lookBand = lookBandIn * lookBandOut;

  const nod1 = pulseSin(sec, 116.32, 0.22);
  const nod2 = pulseSin(sec, 116.601, 0.22);
  const nod = Math.max(nod1, nod2);

  const happyWindow =
    sec >= L031_MOTTO_STAMP_SEC - 0.02 && sec <= L031_MOTTO_END_SEC - 0.16;
  const eyes: ClawdEyes = happyWindow ? "happy" : "normal";

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetX: idle.bodyOffsetX * 0.5 - 0.14 * lookBand,
    bodyOffsetY:
      idle.bodyOffsetY * 0.45 +
      0.16 * mottoPrep -
      0.18 * mottoHit +
      0.2 * nod,
    torsoTiltDeg:
      idle.torsoTiltDeg * 0.4 - 3.6 * lookBand - 1.4 * nod,
    torsoScaleX: 1 + 0.04 * mottoPrep - 0.03 * mottoHit + 0.02 * nod,
    torsoScaleY: 1 - 0.04 * mottoPrep + 0.05 * mottoHit - 0.025 * nod,
    // 重拍双爪俏皮外扬，看马林巴时自然回落轻打拍子
    leftArmExtend: idle.leftArmExtend + 0.42 * mottoHit + 0.14 * nod,
    rightArmExtend: idle.rightArmExtend + 0.42 * mottoHit,
    leftArmOffsetY: idle.leftArmOffsetY - 1.15 * mottoHit - 0.25 * nod,
    rightArmOffsetY: idle.rightArmOffsetY - 1.15 * mottoHit,
  };

  const lookX = interpolate(lookBand, [0, 1], [0.12 * (1 - lookBandIn), -0.58], CLAMP);
  const lookY = interpolate(lookBand, [0, 1], [-0.36 * (1 - lookBandIn), 0.18], CLAMP);

  return {
    ...base,
    action: "idle",
    eyes,
    pose,
    chestTie: { opacity: 1, scale: 1 },
    lookOffset: { x: lookX, y: lookY },
  };
}

export const Verse2MottoPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec }) => {
  if (sec < L030_MOTTO_START_SEC - 0.04 || sec > L031_MOTTO_END_SEC + 0.06) {
    return null;
  }

  // 整体退场包络（116.92s → 117.16s 干脆弹缩收起）
  const exitProgress = smoothStep(
    sec,
    L031_MOTTO_END_SEC - 0.24,
    L031_MOTTO_END_SEC,
  );
  const outScale = 1 - exitProgress;
  if (outScale <= 0.01) return null;

  // L030 弧形上升箭头从左向右生长（112.676s → 114.358s）
  const arrowDraw = smoothStep(sec, 112.676, L030_ARROW_TIP_SEC);
  const tipPop = snapPop(linearProg(sec, L030_ARROW_TIP_SEC - 0.06, L030_ARROW_TIP_SEC + 0.16));
  const tipStarOpacity =
    sec >= L030_ARROW_TIP_SEC && sec <= L030_ARROW_TIP_SEC + 0.26
      ? 1 - smoothStep(sec, L030_ARROW_TIP_SEC + 0.08, L030_ARROW_TIP_SEC + 0.26)
      : 0;

  // 沿途两枚推进小符号 »
  const chev1Pop = snapPop(linearProg(sec, 113.236, 113.42));
  const chev2Pop = snapPop(linearProg(sec, 113.657, 113.84));

  // 无框等宽小字 > mindset: forward
  const tagIn = smoothStep(sec, 112.92, 113.22);

  // L031 MOTTO ✓ 波普贴纸印章（115.479s 盖章）
  const mottoPop = snapPop(
    linearProg(sec, L031_MOTTO_STAMP_SEC, L031_MOTTO_STAMP_SEC + 0.2),
  );
  const mottoRaysOpacity =
    sec >= L031_MOTTO_STAMP_SEC && sec <= L031_MOTTO_STAMP_SEC + 0.24
      ? 1 -
        smoothStep(sec, L031_MOTTO_STAMP_SEC + 0.06, L031_MOTTO_STAMP_SEC + 0.24)
      : 0;

  // L031 盖章后，底层弧形箭头略微下移并降低一点存在感，突出 MOTTO ✓ 焦点
  const settleDown = smoothStep(sec, L031_MOTTO_STAMP_SEC - 0.06, L031_MOTTO_STAMP_SEC + 0.14);
  const arrowShiftY = settleDown * 12;

  // 路径总长估算（用于精确 strokeDashoffset 生长）
  const ARC_LEN = 390;
  const dashOffset = ARC_LEN * (1 - arrowDraw);

  return (
    <AbsoluteFill style={{ zIndex: 7, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 124,
          width: 580,
          height: 220,
          transform: `translateX(-50%) translateY(${exitProgress * -24}px) scale(${0.86 + 0.14 * outScale})`,
          transformOrigin: "center center",
          opacity: clamp01(outScale * 1.4),
        }}
      >
        <svg
          width={580}
          height={220}
          viewBox="0 0 580 220"
          style={{ overflow: "visible" }}
        >
          {/* L030 薄荷汽水青手绘波普弧形上升箭头 */}
          <g transform={`translate(0, ${arrowShiftY})`}>
            {/* 硬偏移投影弧线 */}
            {arrowDraw > 0.02 && (
              <path
                d="M 88 182 C 198 186, 336 144, 466 66"
                fill="none"
                stroke={POP_PALETTE.ink}
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={dashOffset}
                transform="translate(5, 6)"
              />
            )}
            {/* 茄紫深墨外描边 */}
            {arrowDraw > 0.02 && (
              <path
                d="M 88 182 C 198 186, 336 144, 466 66"
                fill="none"
                stroke={POP_PALETTE.ink}
                strokeWidth={22}
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={dashOffset}
              />
            )}
            {/* 薄荷汽水青主色带 */}
            {arrowDraw > 0.02 && (
              <path
                d="M 88 182 C 198 186, 336 144, 466 66"
                fill="none"
                stroke={POP_PALETTE.mint}
                strokeWidth={13}
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={dashOffset}
              />
            )}
            {/* 暖奶油高光细带 */}
            {arrowDraw > 0.02 && (
              <path
                d="M 94 179 C 202 183, 336 141, 462 65"
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={dashOffset}
                opacity={0.78}
              />
            )}

            {/* 箭头尖端（右上方 Snap-Lock 弹出） */}
            {tipPop > 0.01 && (
              <g
                transform={`translate(476, 60) rotate(-31) scale(${tipPop})`}
              >
                {/* 硬投影 */}
                <path
                  d="M -26 -24 L 22 0 L -26 24 L -12 0 Z"
                  fill={POP_PALETTE.ink}
                  transform="translate(5, 6)"
                />
                {/* 主箭头 */}
                <path
                  d="M -26 -24 L 22 0 L -26 24 L -12 0 Z"
                  fill={POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.6}
                  strokeLinejoin="round"
                />
                {/* 内高光三角 */}
                <path
                  d="M -16 -12 L 9 0 L -16 12 L -8 0 Z"
                  fill={POP_PALETTE.mintLight}
                  opacity={0.75}
                />
              </g>
            )}

            {/* 沿途波普推进小符号 »（左侧那枚在 MOTTO 盖章时柔和让位淡出，避免被铭牌半遮挡） */}
            {chev1Pop > 0.01 && settleDown < 0.99 && (
              <g
                transform={`translate(178, 128) rotate(-14) scale(${chev1Pop})`}
                opacity={1 - settleDown}
              >
                <path
                  d="M -10 -10 L 2 0 L -10 10 M 4 -10 L 16 0 L 4 10"
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={7.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M -10 -10 L 2 0 L -10 10 M 4 -10 L 16 0 L 4 10"
                  fill="none"
                  stroke={POP_PALETTE.yellow}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
            {chev2Pop > 0.01 && (
              <g
                transform={`translate(418, 134) rotate(-26) scale(${chev2Pop})`}
              >
                <path
                  d="M -9 -9 L 2 0 L -9 9 M 4 -9 L 15 0 L 4 9"
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={7.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M -9 -9 L 2 0 L -9 9 M 4 -9 L 15 0 L 4 9"
                  fill="none"
                  stroke={POP_PALETTE.pink}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* 箭头到位瞬时四角星芒 */}
            {tipStarOpacity > 0.01 && (
              <>
                <PopStar4
                  cx={518}
                  cy={32}
                  r={16}
                  fill={POP_PALETTE.yellow}
                  opacity={tipStarOpacity}
                />
                <PopStar4
                  cx={458}
                  cy={16}
                  r={11}
                  fill={POP_PALETTE.cream}
                  opacity={tipStarOpacity}
                />
              </>
            )}
          </g>

          {/* L031 重拍盖章：双层贴纸波普铭牌「MOTTO ✓」 */}
          {mottoPop > 0.01 && (
            <g transform={`translate(290, 96) rotate(-4) scale(${mottoPop})`}>
              {/* 短促漫画放射线（0.24s 瞬时爆散） */}
              {mottoRaysOpacity > 0.01 && (
                <g
                  opacity={mottoRaysOpacity}
                  stroke={POP_PALETTE.cream}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                >
                  <line x1={-128} y1={-36} x2={-148} y2={-48} />
                  <line x1={-136} y1={4} x2={-158} y2={6} />
                  <line x1={-122} y1={42} x2={-140} y2={54} />
                  <line x1={128} y1={-36} x2={148} y2={-48} />
                  <line x1={136} y1={4} x2={158} y2={6} />
                  <line x1={122} y1={42} x2={140} y2={54} />
                </g>
              )}

              {/* 硬偏移投影 */}
              <rect
                x={-114}
                y={-34}
                width={236}
                height={76}
                rx={18}
                fill={POP_PALETTE.ink}
                transform="translate(7, 8)"
              />
              {/* 暖奶油外贴纸边 */}
              <rect
                x={-118}
                y={-38}
                width={236}
                height={76}
                rx={18}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={5}
              />
              {/* 蛋黄饱满主牌面 */}
              <rect
                x={-110}
                y={-30}
                width={220}
                height={60}
                rx={13}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.4}
              />
              {/* 顶部柔和暖高光条 */}
              <rect
                x={-98}
                y={-23}
                width={196}
                height={9}
                rx={4.5}
                fill={POP_PALETTE.yellowLight}
                opacity={0.75}
              />
              {/* 粗圆体字「MOTTO ✓」 */}
              <text
                x={-14}
                y={12}
                textAnchor="middle"
                fill={POP_PALETTE.ink}
                fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
                fontSize={34}
                fontWeight={900}
                letterSpacing="0.06em"
              >
                MOTTO
              </text>
              {/* 右侧薄荷青圆形打勾徽章 */}
              <circle
                cx={76}
                cy={0}
                r={17}
                fill={POP_PALETTE.mint}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.4}
              />
              <path
                d="M 68 0 L 74 6 L 85 -6"
                fill="none"
                stroke={POP_PALETTE.ink}
                strokeWidth={4.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* 铭牌两角小星芒 */}
              <PopStar4
                cx={-124}
                cy={-40}
                r={13}
                fill={POP_PALETTE.pink}
                stroke={POP_PALETTE.ink}
                strokeWidth={2}
              />
              <PopStar4
                cx={126}
                cy={-36}
                r={11}
                fill={POP_PALETTE.mint}
                stroke={POP_PALETTE.ink}
                strokeWidth={2}
              />
            </g>
          )}
        </svg>

        {/* 左下方无框极客等宽小字：轻量点题，不套方框 */}
        <div
          style={{
            position: "absolute",
            left: 82,
            top: 196,
            fontFamily: TERMINAL_MONO_FONT,
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: POP_PALETTE.cream,
            opacity: tagIn * (1 - exitProgress) * 0.85,
            transform: `translateY(${(1 - tagIn) * 6}px)`,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ color: POP_PALETTE.lime }}>&gt;</span>
          <span>mindset:</span>
          <span style={{ color: POP_PALETTE.mint }}>forward</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
