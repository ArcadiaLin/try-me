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
import {
  CLAWD_TERRACOTTA,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * L032–L034（117.160s → 125.841s）：
 * - L032 I'm gonna make it to the top（117.160s → 119.304s）：
 *   扁平极客性能爬坡柱状图（无具体数字/分数，遵守 docs/script.md 边界），
 *   代表 Clawd 的陶土橙柱子三段加速，卡 118.844s 军鼓+鼓掌重拍冲破 TOP 顶线并弹出蛋黄波普小皇冠；
 *   大 Clawd 高高跃起、右爪指天切 ^ ^ 笑眼。
 * - L033 夢を叶えたいの（119.304s → 121.556s，回收 D026 伏笔）：
 *   4 枚微型记忆纸片（小书本、热力图、对话气泡、小号）飘入叠合，卡 119.965s 拼锁成一级发光台阶，
 *   更高处亮起一颗尚未填满的蛋黄虚线轮廓星星；大 Clawd 收住跳跃、安静仰望未完成的星星。
 * - L034 But when I do I can promise I won't stop (yeah right)（121.556s → 125.841s）：
 *   前半终端运行 `> /goal keep going --no-stop`（● RUNNING + iter #01→∞），大 Clawd 满血加速四足小碎步冲刺；
 *   卡 124.451s 底鼓（yeah right 吐槽段）终端突然刹停弹出 `⚠ Rate limit reached · Reset in 3h` + 小气泡 `yeah right...`，
 *   大 Clawd 急刹愣住切 shock 豆豆眼，125.10s 起抖抖身子收起终端，蓄力冲进 L035 副歌。
 */
export const L032_TOP_START_SEC = 117.16;
export const L032_TOP_HIT_SEC = 118.844;
export const L033_DREAM_START_SEC = 119.304;
export const L033_STEP_LOCK_SEC = 119.965;
export const L034_GOAL_START_SEC = 121.556;
export const L034_RATE_LIMIT_SEC = 124.35;
export const L034_END_SEC = 125.841;

const SPINNER_GLYPHS = ["✳", "✶", "✷", "✸", "✹", "✺"] as const;

export function resolveVerse2TopDreamGoalPlacement(
  sec: number,
): ClawdStagePlacement {
  let y = 0;

  // L032：118.844s「top」重拍高高跃起
  if (sec >= L032_TOP_HIT_SEC - 0.12 && sec <= L032_TOP_HIT_SEC + 0.4) {
    const dt = sec - L032_TOP_HIT_SEC;
    if (dt < 0) {
      y = smoothStep(dt, -0.12, 0) * 4.5;
    } else if (dt < 0.3) {
      y = -Math.sin((dt / 0.3) * Math.PI) * 28;
    } else {
      y = Math.sin(((dt - 0.3) / 0.1) * Math.PI) * 3.5;
    }
  }

  // L034：124.451s Rate limit 急刹瞬间轻微顿挫
  if (sec >= L034_RATE_LIMIT_SEC && sec <= L034_RATE_LIMIT_SEC + 0.18) {
    y = Math.sin(((sec - L034_RATE_LIMIT_SEC) / 0.18) * Math.PI) * 3.5;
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

export function resolveVerse2TopDreamGoalActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── L032（117.160s → 119.304s）：冲顶蓄力 → 118.844s 跃起指天 ──────────
  if (sec < L033_DREAM_START_SEC) {
    const prep =
      smoothStep(sec, L032_TOP_HIT_SEC - 0.16, L032_TOP_HIT_SEC) *
      (1 - smoothStep(sec, L032_TOP_HIT_SEC, L032_TOP_HIT_SEC + 0.05));
    const hit = pulseSin(sec, L032_TOP_HIT_SEC, 0.42);
    const lookUp = smoothStep(sec, L032_TOP_START_SEC, L032_TOP_START_SEC + 0.25);

    const eyes: ClawdEyes =
      sec >= L032_TOP_HIT_SEC - 0.02 && sec < L033_DREAM_START_SEC - 0.1
        ? "happy"
        : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: idle.bodyOffsetX * 0.5,
      bodyOffsetY: idle.bodyOffsetY * 0.45 + 0.22 * prep - 0.22 * hit,
      torsoTiltDeg: idle.torsoTiltDeg * 0.35 + 4.5 * hit,
      torsoScaleX: 1 + 0.05 * prep - 0.04 * hit,
      torsoScaleY: 1 - 0.05 * prep + 0.06 * hit,
      // 右爪笔直斜指高空顶峰
      rightArmExtend: idle.rightArmExtend + 0.68 * hit,
      rightArmOffsetY: idle.rightArmOffsetY - 1.95 * hit,
      leftArmExtend: idle.leftArmExtend + 0.22 * hit,
      leftArmOffsetY: idle.leftArmOffsetY - 0.35 * hit,
    };

    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: { x: 0.32 * lookUp, y: -0.52 * lookUp },
    };
  }

  // ── L033（119.304s → 121.556s）：安静收住动作，仰望未完成的星星 ─────────
  if (sec < L034_GOAL_START_SEC) {
    const calmIn = smoothStep(sec, L033_DREAM_START_SEC, L033_DREAM_START_SEC + 0.26);
    const calmOut =
      1 - smoothStep(sec, L034_GOAL_START_SEC - 0.2, L034_GOAL_START_SEC);
    const calm = calmIn * calmOut;
    const stepPop = pulseSin(sec, L033_STEP_LOCK_SEC, 0.28);
    const seeStar = smoothStep(sec, L033_STEP_LOCK_SEC + 0.14, L033_STEP_LOCK_SEC + 0.62);

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: idle.bodyOffsetX * (1 - 0.72 * calm),
      bodyOffsetY: idle.bodyOffsetY * (1 - 0.68 * calm) - 0.08 * stepPop,
      torsoTiltDeg: idle.torsoTiltDeg * (1 - 0.75 * calm) - 3.2 * calm,
      torsoScaleX: 1,
      torsoScaleY: 1 + 0.025 * calm + 0.02 * stepPop,
      leftArmExtend: idle.leftArmExtend - 0.14 * calm,
      rightArmExtend: idle.rightArmExtend - 0.14 * calm,
    };

    return {
      ...base,
      action: "idle",
      eyes: sec < L033_DREAM_START_SEC + 0.18 ? "happy" : "normal",
      pose,
      lookOffset: { x: (0.12 + 0.3 * seeStar) * calm, y: (-0.22 - 0.42 * seeStar) * calm },
    };
  }

  // ── L034（121.556s → 125.841s）：/goal 满血加速小碎步 → 124.451s 急刹 shock ──
  if (sec < L034_RATE_LIMIT_SEC) {
    const runIn = smoothStep(sec, L034_GOAL_START_SEC, L034_GOAL_START_SEC + 0.2);
    // 略加快的元气小碎步（约 1.25× 原 walk 步频）
    const walk = resolveClawdPose({
      action: "walk",
      rhythm,
      // 积分步频：由 1× 连续加速到 1.5×，不因逐帧改倍率而跳相位。
      timeSec: L034_GOAL_START_SEC + (sec - L034_GOAL_START_SEC) +
        0.25 * (sec - L034_GOAL_START_SEC) ** 2 / (L034_RATE_LIMIT_SEC - L034_GOAL_START_SEC),
    });
    const legLifts: [number, number, number, number] = [
      walk.legLifts[0] * runIn,
      walk.legLifts[1] * runIn,
      walk.legLifts[2] * runIn,
      walk.legLifts[3] * runIn,
    ];

    const pose: ClawdPose = {
      ...walk,
      bodyOffsetX: idle.bodyOffsetX * 0.3 + 0.22 * runIn,
      bodyOffsetY:
        idle.bodyOffsetY * (1 - runIn) + walk.bodyOffsetY * runIn * 1.05,
      torsoTiltDeg: idle.torsoTiltDeg * 0.25 + 5.6 * runIn,
      leftArmExtend: idle.leftArmExtend + 0.15 * runIn,
      rightArmExtend: idle.rightArmExtend + 0.15 * runIn,
      leftArmOffsetY:
        idle.leftArmOffsetY * (1 - runIn) + walk.leftArmOffsetY * runIn * 1.25,
      rightArmOffsetY:
        idle.rightArmOffsetY * (1 - runIn) + walk.rightArmOffsetY * runIn * 1.25,
      legLifts,
      isAirborneAction: runIn > 0.02,
    };

    return {
      ...base,
      action: "walk",
      eyes: sec >= L034_GOAL_START_SEC + 0.28 ? "happy" : "normal",
      pose,
      lookOffset: { x: 0.28 * runIn, y: -0.22 * runIn },
    };
  }

  // 124.35s 起：Rate limit 急刹 → 豆豆眼 shock 多停留至 125.42s → 抖抖身子准备进副歌
  const dt = sec - L034_RATE_LIMIT_SEC;
  const brakeJerk = pulseSin(sec, L034_RATE_LIMIT_SEC, 0.2);
  const shockHold =
    smoothStep(sec, L034_RATE_LIMIT_SEC, L034_RATE_LIMIT_SEC + 0.05) *
    (1 - smoothStep(sec, 125.42, 125.56));
  const audienceGlance = smoothStep(sec, 124.94, 125.12);
  const compose = smoothStep(sec, 125.42, 125.7);

  const eyes: ClawdEyes =
    dt < 1.07 ? "shock" : sec >= 125.6 ? "happy" : "normal";

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetX: idle.bodyOffsetX * (1 - 0.85 * shockHold) + 0.22 * brakeJerk,
    bodyOffsetY: idle.bodyOffsetY * (1 - 0.85 * shockHold) + 0.16 * brakeJerk,
    torsoTiltDeg:
      idle.torsoTiltDeg * (1 - 0.85 * shockHold) +
      5.5 * brakeJerk +
      -2.4 * pulseSin(sec, 125.42, 0.28),
    torsoScaleX: 1 + 0.045 * brakeJerk,
    torsoScaleY: 1 - 0.04 * brakeJerk,
    leftArmExtend: idle.leftArmExtend + 0.25 * brakeJerk,
    rightArmExtend: idle.rightArmExtend + 0.25 * brakeJerk,
    leftArmOffsetY: idle.leftArmOffsetY * (1 - shockHold) - 0.35 * brakeJerk - 0.15 * compose,
    rightArmOffsetY: idle.rightArmOffsetY * (1 - shockHold) - 0.35 * brakeJerk - 0.15 * compose,
    legLifts: [0, 0, 0, 0],
    isAirborneAction: false,
  };

  return {
    ...base,
    action: "idle",
    eyes,
    pose,
    lookOffset: { x: 0.22 * audienceGlance * (1 - compose), y: -0.45 * shockHold * (1 - audienceGlance) },
  };
}

/** L032：扁平极客性能爬坡柱状图（无具体分数，陶土橙柱子冲破 TOP 顶线） */
const TopClimbPanel: React.FC<{ sec: number }> = ({ sec }) => {
  const enter = snapPop(linearProg(sec, L032_TOP_START_SEC, L032_TOP_START_SEC + 0.22));
  const exit = smoothStep(sec, L033_DREAM_START_SEC - 0.2, L033_DREAM_START_SEC);
  const vis = enter * (1 - exit);
  if (vis <= 0.01) return null;

  // 陶土橙柱子三段爬坡 + 118.844s 冲破顶线
  const step1 = smoothStep(sec, 117.161, 117.42);
  const step2 = smoothStep(sec, 117.722, 117.98);
  const step3 = snapPop(linearProg(sec, L032_TOP_HIT_SEC - 0.04, L032_TOP_HIT_SEC + 0.16), 0.14);
  const claudeH = 12 + step1 * 34 + step2 * 38 + step3 * 52; // 最终达到 136px，冲破 116px 顶线

  const crownPop = snapPop(linearProg(sec, L032_TOP_HIT_SEC, L032_TOP_HIT_SEC + 0.2));
  const raysOpacity =
    sec >= L032_TOP_HIT_SEC && sec <= L032_TOP_HIT_SEC + 0.24
      ? 1 - smoothStep(sec, L032_TOP_HIT_SEC + 0.06, L032_TOP_HIT_SEC + 0.24)
      : 0;

  const peerHeights = [50, 72, 92];

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 124,
        width: 492,
        transform: `translateX(-50%) translateY(${exit * -24}px) scale(${vis})`,
        transformOrigin: "center center",
        opacity: clamp01(vis * 1.4),
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: "#151225",
          border: "2.5px solid #352B4D",
          borderRadius: 12,
          padding: "12px 18px 14px",
          fontFamily: TERMINAL_MONO_FONT,
          color: POP_PALETTE.cream,
        }}
      >
        {/* 顶栏 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <span
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "rgba(255, 240, 208, 0.78)",
            }}
          >
            &gt; eval-climb · leaderboard
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              padding: "2px 8px",
              borderRadius: 5,
              backgroundColor:
                crownPop > 0.1
                  ? "rgba(255, 200, 61, 0.22)"
                  : "rgba(62, 214, 197, 0.16)",
              color: crownPop > 0.1 ? POP_PALETTE.yellow : POP_PALETTE.mint,
              letterSpacing: "0.06em",
            }}
          >
            {crownPop > 0.1 ? "TOP ↗" : "CLIMBING"}
          </span>
        </div>

        {/* 图表主体 */}
        <svg
          width={452}
          height={146}
          viewBox="0 0 452 146"
          style={{ overflow: "visible", display: "block" }}
        >
          {/* TOP 虚线顶标 */}
          <line
            x1={0}
            y1={24}
            x2={412}
            y2={24}
            stroke={POP_PALETTE.yellow}
            strokeWidth={1.8}
            strokeDasharray="6 5"
            opacity={0.75}
          />
          <text
            x={420}
            y={28}
            fill={POP_PALETTE.yellow}
            fontFamily={TERMINAL_MONO_FONT}
            fontSize={11.5}
            fontWeight={800}
          >
            TOP
          </text>

          {/* 基准底线 */}
          <line
            x1={0}
            y1={140}
            x2={452}
            y2={140}
            stroke="rgba(255, 240, 208, 0.24)"
            strokeWidth={2}
          />

          {/* 3 根对比冷灰柱 */}
          {peerHeights.map((h, i) => {
            const grow = smoothStep(
              sec,
              L032_TOP_START_SEC + i * 0.08,
              L032_TOP_START_SEC + 0.26 + i * 0.08,
            );
            const curH = h * grow;
            return (
              <rect
                key={i}
                x={36 + i * 94}
                y={140 - curH}
                width={58}
                height={curH}
                rx={6}
                fill="#332C4A"
                stroke="#4F446E"
                strokeWidth={1.8}
              />
            );
          })}

          {/* 第 4 根：陶土橙 CLAUDE 柱子冲破顶线 */}
          <rect
            x={324}
            y={140 - claudeH}
            width={66}
            height={claudeH}
            rx={7}
            fill={CLAWD_TERRACOTTA}
            stroke={POP_PALETTE.cream}
            strokeWidth={2.4}
          />
          {/* 柱内高光竖条 */}
          <rect
            x={331}
            y={140 - claudeH + 6}
            width={8}
            height={Math.max(0, claudeH - 12)}
            rx={4}
            fill="rgba(255, 240, 208, 0.28)"
          />

          {/* 冲破 TOP 顶线瞬间的蛋黄波普小皇冠 + 放射线 */}
          {crownPop > 0.01 && (
            <g transform={`translate(357, ${140 - claudeH - 22}) scale(${crownPop})`}>
              {raysOpacity > 0.01 && (
                <g
                  opacity={raysOpacity}
                  stroke={POP_PALETTE.yellow}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                >
                  <line x1={-34} y1={-10} x2={-48} y2={-20} />
                  <line x1={0} y1={-26} x2={0} y2={-42} />
                  <line x1={34} y1={-10} x2={48} y2={-20} />
                </g>
              )}
              {/* 硬投影 */}
              <path
                d="M -24 14 L -28 -10 L -10 2 L 0 -16 L 10 2 L 28 -10 L 24 14 Z"
                fill={POP_PALETTE.ink}
                transform="translate(4, 4)"
              />
              {/* 蛋黄皇冠主体 */}
              <path
                d="M -24 14 L -28 -10 L -10 2 L 0 -16 L 10 2 L 28 -10 L 24 14 Z"
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={-16} r={3.5} fill={POP_PALETTE.pink} />
              <circle cx={-28} cy={-10} r={3} fill={POP_PALETTE.mint} />
              <circle cx={28} cy={-10} r={3} fill={POP_PALETTE.mint} />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

/** L033：D026 Dreaming 记忆纸片叠合拼成台阶 + 高空未完成的虚线星星 */
const DreamStepStage: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L033_DREAM_START_SEC - 0.04 || sec > L034_GOAL_START_SEC + 0.06) {
    return null;
  }

  const exit = smoothStep(sec, L034_GOAL_START_SEC - 0.22, L034_GOAL_START_SEC);
  const vis = 1 - exit;
  if (vis <= 0.01) return null;

  // 4 枚微型记忆纸片在 119.34s → 119.965s 飘向中心 (280, 178) 汇合
  const gather = smoothStep(sec, L033_DREAM_START_SEC + 0.04, L033_STEP_LOCK_SEC);
  const scrapsOpacity =
    smoothStep(sec, L033_DREAM_START_SEC, L033_DREAM_START_SEC + 0.16) *
    (1 - smoothStep(sec, L033_STEP_LOCK_SEC - 0.04, L033_STEP_LOCK_SEC + 0.08));

  const stepPop = snapPop(
    linearProg(sec, L033_STEP_LOCK_SEC - 0.02, L033_STEP_LOCK_SEC + 0.22),
  );
  const starIn = smoothStep(sec, L033_STEP_LOCK_SEC + 0.06, L033_STEP_LOCK_SEC + 0.36);
  const starBreath = 1 + Math.sin((sec - L033_STEP_LOCK_SEC) * 3) * 0.018;

  const scraps: readonly {
    id: string;
    sx: number;
    sy: number;
    rot: number;
    accent: string;
    kind: "book" | "grid" | "bubble" | "trumpet";
  }[] = [
    { id: "book", sx: 110, sy: 120, rot: -14, accent: POP_PALETTE.yellow, kind: "book" },
    { id: "grid", sx: 196, sy: 76, rot: 9, accent: POP_PALETTE.lime, kind: "grid" },
    { id: "bubble", sx: 368, sy: 84, rot: -8, accent: POP_PALETTE.mint, kind: "bubble" },
    { id: "trumpet", sx: 454, sy: 132, rot: 14, accent: POP_PALETTE.pink, kind: "trumpet" },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 108,
        width: 580,
        height: 250,
        transform: `translateX(-50%) translateY(${exit * -20}px)`,
        opacity: vis,
      }}
    >
      <svg
        width={580}
        height={250}
        viewBox="0 0 580 250"
        style={{ overflow: "visible" }}
      >
        {/* 4 枚微型记忆纸片（书本、热力图、气泡、小号）向台阶位汇合 */}
        {scrapsOpacity > 0.01 &&
          scraps.map((sc) => {
            const x = interpolate(gather, [0, 1], [sc.sx, 290], CLAMP);
            const y = interpolate(gather, [0, 1], [sc.sy, 186], CLAMP);
            const rot = interpolate(gather, [0, 1], [sc.rot, 0], CLAMP);
            const scale = interpolate(gather, [0, 0.85, 1], [1, 0.92, 0.55], CLAMP);

            return (
              <g
                key={sc.id}
                transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}
                opacity={scrapsOpacity}
              >
                <rect
                  x={-26}
                  y={-20}
                  width={52}
                  height={40}
                  rx={8}
                  fill={POP_PALETTE.ink}
                  transform="translate(3, 4)"
                />
                <rect
                  x={-26}
                  y={-20}
                  width={52}
                  height={40}
                  rx={8}
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={3}
                />
                {sc.kind === "book" && (
                  <g>
                    <rect x={-13} y={-9} width={26} height={18} rx={2.5} fill="#8C5234" stroke={POP_PALETTE.ink} strokeWidth={2} />
                    <line x1={0} y1={-9} x2={0} y2={9} stroke={POP_PALETTE.cream} strokeWidth={2} />
                  </g>
                )}
                {sc.kind === "grid" && (
                  <g>
                    {[0, 1, 2].map((r) =>
                      [0, 1, 2].map((c) => (
                        <rect
                          key={`${r}-${c}`}
                          x={-12 + c * 9}
                          y={-11 + r * 8}
                          width={6.5}
                          height={6}
                          rx={1.5}
                          fill={(r + c) % 2 === 0 ? POP_PALETTE.lime : POP_PALETTE.mint}
                        />
                      )),
                    )}
                  </g>
                )}
                {sc.kind === "bubble" && (
                  <g>
                    <rect x={-14} y={-9} width={28} height={16} rx={5} fill={POP_PALETTE.mint} stroke={POP_PALETTE.ink} strokeWidth={2} />
                    <text x={0} y={3} textAnchor="middle" fill={POP_PALETTE.ink} fontFamily={TERMINAL_MONO_FONT} fontSize={10} fontWeight={900}>
                      &gt;_
                    </text>
                  </g>
                )}
                {sc.kind === "trumpet" && (
                  <path
                    d="M -14 2 L 6 -2 L 15 -9 L 15 9 L 6 2 Z"
                    fill={POP_PALETTE.yellow}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                )}
              </g>
            );
          })}

        {/* 119.965s 拼锁成型：一级暖奶油+薄荷青发光台阶 */}
        {stepPop > 0.01 && (
          <g transform={`translate(290, 188) scale(${stepPop})`}>
            {/* 硬偏移投影 */}
            <path
              d="M -96 -8 L -76 -26 L 96 -26 L 96 14 L -96 14 Z"
              fill={POP_PALETTE.ink}
              transform="translate(6, 7)"
            />
            {/* 台阶顶面（暖奶油） */}
            <polygon
              points="-96,-8 -76,-26 96,-26 76,-8"
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            {/* 台阶正面（薄荷汽水青） */}
            <rect
              x={-96}
              y={-8}
              width={172}
              height={22}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            {/* 台阶右侧立面 */}
            <polygon
              points="76,-8 96,-26 96,-4 76,14"
              fill={POP_PALETTE.mintDeep}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
            {/* 台阶侧面细微叠合纸层纹路（暗示记忆纸片拼成） */}
            <line
              x1={-84}
              y1={3}
              x2={64}
              y2={3}
              stroke={POP_PALETTE.cream}
              strokeWidth={2.2}
              strokeDasharray="18 8"
              opacity={0.7}
            />
          </g>
        )}

        {/* 右上方高空：尚未填满的蛋黄虚线轮廓星星（呼应后续登阶与证明梦想） */}
        {starIn > 0.01 && (
          <g
            transform={`translate(426, 74) scale(${starIn * starBreath})`}
            opacity={starIn}
          >
            {/* 虚线引导路径（从台阶指向星星） */}
            <path
              d="M -84 82 Q -46 38 -18 18"
              fill="none"
              stroke={POP_PALETTE.yellow}
              strokeWidth={2.4}
              strokeDasharray="6 7"
              strokeLinecap="round"
              opacity={0.55}
            />
            {/* 未填满的五角星虚线轮廓 */}
            <path
              d="M 0 -30 L 8.8 -10 L 30 -8 L 13.5 6.5 L 18.5 27.5 L 0 16.5 L -18.5 27.5 L -13.5 6.5 L -30 -8 L -8.8 -10 Z"
              fill="rgba(255, 200, 61, 0.14)"
              stroke={POP_PALETTE.yellow}
              strokeWidth={3.2}
              strokeDasharray="7 5"
              strokeLinejoin="round"
            />
            <PopStar4 cx={34} cy={-26} r={9} fill={POP_PALETTE.cream} opacity={0.85} />
          </g>
        )}
      </svg>
    </div>
  );
};

/** L034：/goal 永不停歇终端 + 124.451s 突击 Rate limit 打脸包袱 */
const GoalRateLimitTerminal: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L034_GOAL_START_SEC - 0.04 || sec > L034_END_SEC + 0.05) {
    return null;
  }

  const enter = snapPop(
    linearProg(sec, L034_GOAL_START_SEC, L034_GOAL_START_SEC + 0.22),
  );
  const exit = smoothStep(sec, 125.58, 125.81);
  const vis = enter * (1 - exit);
  if (vis <= 0.01) return null;

  const isLimited = sec >= L034_RATE_LIMIT_SEC;
  const runElapsed = Math.max(
    0,
    Math.min(sec, L034_RATE_LIMIT_SEC) - (L034_GOAL_START_SEC + 0.16),
  );
  // 迭代计数从 #01 指数狂飙到 #99；5h limit 飙至 100% 撞墙，Weekly limit 同步猛涨至 86%
  const runDur = L034_RATE_LIMIT_SEC - (L034_GOAL_START_SEC + 0.16);
  const burnT = clamp01(runElapsed / Math.max(0.01, runDur));
  const iterNum = Math.min(99, Math.max(1, Math.floor(1 + burnT * 98)));
  const limit5hPct = Math.round(68 + burnT * 32); // 68% -> 100%
  const limitWeeklyPct = Math.round(42 + burnT * 44); // 42% -> 86%
  const spinnerIdx = Math.floor(runElapsed * 12) % SPINNER_GLYPHS.length;
  const barLoopPct = (runElapsed * 145) % 100;

  const limit5hColor =
    limit5hPct >= 96
      ? POP_PALETTE.shoutRed
      : limit5hPct >= 85
        ? POP_PALETTE.orange
        : POP_PALETTE.yellow;
  const limitWeeklyColor =
    limitWeeklyPct >= 75
      ? POP_PALETTE.orange
      : limitWeeklyPct >= 58
        ? POP_PALETTE.yellow
        : POP_PALETTE.mint;

  const alertPop = snapPop(
    linearProg(sec, L034_RATE_LIMIT_SEC, L034_RATE_LIMIT_SEC + 0.18),
  );
  const bubblePop = snapPop(
    linearProg(sec, L034_RATE_LIMIT_SEC + 0.08, L034_RATE_LIMIT_SEC + 0.26),
  );

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 118,
        width: 536,
        transform: `translateX(-50%) translateY(${exit * -26}px) scale(${vis})`,
        transformOrigin: "center center",
        opacity: clamp01(vis * 1.4),
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: "#141122",
          border: `2.5px solid ${isLimited ? POP_PALETTE.orange : POP_PALETTE.lime}`,
          borderRadius: 12,
          padding: "13px 16px 15px",
          fontFamily: TERMINAL_MONO_FONT,
          color: POP_PALETTE.cream,
        }}
      >
        {/* 命令行 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800 }}>
            <span style={{ color: CLAWD_TERRACOTTA }}>&gt;</span>
            <span style={{ color: POP_PALETTE.yellow }}>/goal</span>
            <span>keep going --no-stop</span>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: "2px 8px",
              borderRadius: 5,
              backgroundColor: isLimited
                ? "rgba(255, 159, 69, 0.22)"
                : "rgba(166, 232, 107, 0.18)",
              color: isLimited ? POP_PALETTE.orange : POP_PALETTE.lime,
              letterSpacing: "0.05em",
            }}
          >
            {isLimited ? "PAUSED" : "● RUNNING"}
          </span>
        </div>

        {/* 狂飙进度行 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            opacity: isLimited ? 0.42 : 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 900 }}>
              {SPINNER_GLYPHS[spinnerIdx]}
            </span>
            <span style={{ color: POP_PALETTE.mint, fontWeight: 700 }}>
              iter #{String(iterNum).padStart(2, "0")} → ∞
            </span>
          </div>
          <div
            style={{
              flex: 1,
              height: 8,
              borderRadius: 4,
              backgroundColor: "rgba(255, 240, 208, 0.12)",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: `${barLoopPct - 28}%`,
                top: 0,
                width: "42%",
                height: "100%",
                borderRadius: 4,
                backgroundColor: isLimited ? POP_PALETTE.orange : POP_PALETTE.lime,
              }}
            />
          </div>
        </div>

        {/* 5h limit 与 Weekly limit 实时消耗条 */}
        <div
          style={{
            marginTop: 10,
            paddingTop: 9,
            borderTop: "1px solid rgba(255, 240, 208, 0.12)",
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {[
            { label: "5h limit", pct: limit5hPct, color: limit5hColor },
            { label: "Weekly limit", pct: limitWeeklyPct, color: limitWeeklyColor },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 96,
                  color: "rgba(255, 240, 208, 0.78)",
                  whiteSpace: "nowrap",
                }}
              >
                {row.label}
              </span>
              <div
                style={{
                  flex: 1,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: "rgba(255, 240, 208, 0.12)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${row.pct}%`,
                    height: "100%",
                    borderRadius: 4,
                    backgroundColor: row.color,
                  }}
                />
              </div>
              <span
                style={{
                  width: 38,
                  textAlign: "right",
                  color: row.color,
                  fontWeight: 800,
                }}
              >
                {row.pct}%
              </span>
            </div>
          ))}
        </div>

        {/* 124.35s 突然打脸：Rate limit 告警条 */}
        {alertPop > 0.01 && (
          <div
            style={{
              marginTop: 11,
              padding: "7px 11px",
              borderRadius: 7,
              backgroundColor: "rgba(255, 75, 43, 0.18)",
              border: `1.8px solid ${POP_PALETTE.orange}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 13,
              fontWeight: 800,
              color: POP_PALETTE.yellow,
              transform: `scale(${alertPop})`,
              transformOrigin: "center top",
            }}
          >
            <span>⚠ Rate limit reached</span>
            <span style={{ color: POP_PALETTE.cream, fontSize: 12, fontWeight: 700 }}>
              Reset in 3h
            </span>
          </div>
        )}

        {/* 右下角轻巧波普吐槽小气泡「yeah right...」 */}
        {bubblePop > 0.01 && (
          <div
            style={{
              position: "absolute",
              right: -28,
              bottom: -36,
              transform: `rotate(6deg) scale(${bubblePop})`,
              transformOrigin: "top left",
            }}
          >
            <svg
              width={160}
              height={54}
              viewBox="-6 -6 160 54"
              style={{ overflow: "visible" }}
            >
              <rect
                x={4}
                y={4}
                width={142}
                height={36}
                rx={12}
                fill={POP_PALETTE.ink}
              />
              <rect
                x={0}
                y={0}
                width={142}
                height={36}
                rx={12}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.4}
              />
              <text
                x={71}
                y={23}
                textAnchor="middle"
                fill={POP_PALETTE.ink}
                fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
                fontSize={17}
                fontWeight={900}
              >
                yeah right...
              </text>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

export const Verse2TopDreamGoalPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec }) => {
  if (sec < L032_TOP_START_SEC - 0.05 || sec > L034_END_SEC + 0.06) {
    return null;
  }

  return (
    <AbsoluteFill style={{ zIndex: 7, pointerEvents: "none" }}>
      {sec < L033_DREAM_START_SEC + 0.05 && <TopClimbPanel sec={sec} />}
      {sec >= L033_DREAM_START_SEC - 0.05 && sec <= L034_GOAL_START_SEC + 0.05 && (
        <DreamStepStage sec={sec} />
      )}
      {sec >= L034_GOAL_START_SEC - 0.05 && <GoalRateLimitTerminal sec={sec} />}
    </AbsoluteFill>
  );
};
