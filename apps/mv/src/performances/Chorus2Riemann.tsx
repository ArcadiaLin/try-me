import React from "react";
import { AbsoluteFill, Img, getStaticFiles, interpolate, staticFile } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  CLAMP,
  clamp01,
  linearProg,
  pulseSin,
  sampleReachBehindToFront,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import {
  MINI_CLAWD_ROSTER,
  MINI_CLAWD_STANDARD_BOTTOM,
  MiniClawdSlot,
} from "../components/clawd/MiniClawdSquad";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import {
  CLAWD_TERRACOTTA,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * L035–L038（125.841s → 137.80s，含回正叹气衔接 L039 正式证明）：
 * - L035（125.841s → 127.960s）：
 *   - 第一声 Try me!（126.133s）：#2 从左侧地板真实旋转抬起超大蛋黄 TRY ME! → 广告牌（无缩放，位于 #2 正面、#1 后面，克制摇晃+出汗），主角大弹跳；
 *   - 第二声 Try me!（127.255s）：#3 从右侧地板真实旋转抬起超大薄荷 ← TRY ME! 广告牌（位于 #3 正面、#4 后面），主角叉腰神气并收起领带。
 * - L036（127.960s → 130.264s）：上方展开 Claude Code 欢迎终端，流式提示 `> Type anything...`。
 * - L037（130.264s → 134.792s）：
 *   - 前半句（I'm quick to learn）：Levent 头像现身终端高速逐字打出 `/goal Prove the Riemann Hypothesis (RH)`；
 *   - 后半句（132.301s 回车）：主角剧烈震惊（shock 豆豆眼 + 高频震动 + 头顶超大 `!?`），两只小 Clawd 吓呆松手，双牌轰然砸倒在台面上（不消失）。
 * - L038（134.792s → 137.80s）：
 *   - 配合两声 Try me!，左侧倒地广告牌先按「一拉一停顿」节奏向左拉出画外，随后右侧倒地广告牌按同样节奏向右拉出画外；
 *   - 主角先小碎步跑到左侧 #2 旁商量（冒出符号气泡 → 商量完双方愣成小圆点 shock），再小碎步跑到右侧 #3 旁商量（符号气泡 → 双方愣成小圆点 shock），
 *     最后小碎步回正到舞台中央，闭眼深深叹一口气（飘出漫画叹气白雾）准备开始正式证明。
 */
export const L035_START_SEC = 125.841;
export const L035_HIT1_SEC = 126.133;
export const L035_HIT2_SEC = 127.255;
export const L036_START_SEC = 127.96;
export const L037_START_SEC = 130.264;
export const L037_ENTER_SHOCK_SEC = 132.301;
// 主角读懂 → 两侧看见反应 → 松手；每个角色与自己的牌共用释放时刻。
const LEFT_RELEASE_SEC = L037_ENTER_SHOCK_SEC + 8 / 60;
const RIGHT_RELEASE_SEC = L037_ENTER_SHOCK_SEC + 12 / 60;
export const L038_START_SEC = 134.792;
export const L038_CONSULT_LEFT_ARRIVE = 135.12;
export const L038_CONSULT_LEFT_STUN = 135.42;
export const L038_RUN_RIGHT_START = 135.78;
export const L038_CONSULT_RIGHT_ARRIVE = 136.14;
export const L038_CONSULT_RIGHT_STUN = 136.44;
export const L039_START_SEC = 136.835;
export const L039_SIGH_START = 136.88;
export const L039_SIGH_END = 137.62;
export const L040_START_SEC = 139.32;
export const L040_END_SEC = 144.0;

const LEVENT_AVATAR_PATH = "private/images/levent-avatar.png";
const LEVENT_PROMPT_TEXT = "/goal Prove the Riemann Hypothesis (RH)";
const WELCOME_STREAM_TEXT = "Welcome to Claude Code · Ready for anything.";

function hasPrivateLeventAvatar(): boolean {
  try {
    return getStaticFiles().some(
      (f) => f.name.replace(/\\/g, "/") === LEVENT_AVATAR_PATH,
    );
  } catch {
    return false;
  }
}

/** 一拉一停顿的 3 段拖曳曲线（0 → 0.24 停顿 → 0.56 停顿 → 1.0 拉出画外） */
function sampleTugDrag(t: number): number {
  const c = clamp01(t);
  if (c < 0.22) {
    return 0.24 * smoothStep(c, 0, 0.22);
  }
  if (c < 0.36) {
    return 0.24; // 第一次停顿
  }
  if (c < 0.58) {
    return 0.24 + 0.32 * smoothStep(c, 0.36, 0.58);
  }
  if (c < 0.72) {
    return 0.56; // 第二次停顿
  }
  return 0.56 + 0.44 * smoothStep(c, 0.72, 1);
}

export function resolveChorus2RiemannPlacement(
  sec: number,
): ClawdStagePlacement {
  let x = 0;
  let y = 0;

  // L035 第一声 Try me!：明显的弹性大弹跳
  if (sec >= L035_HIT1_SEC - 0.12 && sec <= L035_HIT1_SEC + 0.44) {
    const dt = sec - L035_HIT1_SEC;
    if (dt < 0) {
      y = smoothStep(dt, -0.12, 0) * 6;
    } else if (dt < 0.34) {
      y = -Math.sin((dt / 0.34) * Math.PI) * 38;
    } else {
      y = Math.sin(((dt - 0.34) / 0.1) * Math.PI) * 5;
    }
  }

  // L035 第二声 Try me!：落地利落定姿微压
  if (sec >= L035_HIT2_SEC && sec <= L035_HIT2_SEC + 0.18) {
    y = Math.sin(((sec - L035_HIT2_SEC) / 0.18) * Math.PI) * 4;
  }

  // L037 132.301s 剧烈震惊：猛弹一小下 + 明显高频水平/垂直震动
  if (sec >= L037_ENTER_SHOCK_SEC && sec <= L037_ENTER_SHOCK_SEC + 0.25) {
    const dt = sec - L037_ENTER_SHOCK_SEC;
    const decay = (1 - smoothStep(dt, 0.1, 0.25)) * Math.exp(-dt * 12);
    const jump = dt < 0.2 ? -Math.sin((dt / 0.2) * Math.PI) * 16 : 0;
    x = Math.sin(dt * 42) * 4 * decay;
    y = jump;
  }

  // L038 双向轻步碰头：主角只需轻步到 -76 与 #2 商量，再到 +76 与 #3 商量，最后留在原地 (+76) 叹气不折返
  if (sec >= L038_START_SEC) {
    if (sec < L038_RUN_RIGHT_START) {
      const t = smoothStep(sec, L038_START_SEC, L038_CONSULT_LEFT_ARRIVE);
      x = interpolate(t, [0, 1], [0, -76], CLAMP);
    } else {
      const t = smoothStep(sec, L038_RUN_RIGHT_START, L038_CONSULT_RIGHT_ARRIVE);
      x = interpolate(t, [0, 1], [-76, 76], CLAMP);
    }
  }

  return {
    x,
    y,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveChorus2RiemannActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── L035 第一声（125.841s → 127.20s）：高弹跳 + 开心笑眼 ──────────────────
  if (sec < L035_HIT2_SEC - 0.05) {
    const prep =
      smoothStep(sec, L035_HIT1_SEC - 0.12, L035_HIT1_SEC) *
      (1 - smoothStep(sec, L035_HIT1_SEC, L035_HIT1_SEC + 0.05));
    const air = pulseSin(sec, L035_HIT1_SEC, 0.34);

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.4 + 0.28 * prep - 0.28 * air,
      torsoTiltDeg: idle.torsoTiltDeg * 0.35 + 3.5 * air,
      torsoScaleX: 1 + 0.08 * prep - 0.06 * air,
      torsoScaleY: 1 - 0.08 * prep + 0.09 * air,
      leftArmExtend: idle.leftArmExtend + 0.52 * air,
      rightArmExtend: idle.rightArmExtend + 0.52 * air,
      leftArmOffsetY: idle.leftArmOffsetY - 1.65 * air,
      rightArmOffsetY: idle.rightArmOffsetY - 1.65 * air,
      legLifts: [air * 0.55, air * 0.55, air * 0.55, air * 0.55],
      isAirborneAction: air > 0.05,
    };

    return {
      ...base,
      action: "bounce",
      eyes: "happy",
      pose,
      lookOffset: { x: 0, y: -0.25 * air },
    };
  }

  // ── L035 第二声 → L036 → L037 前半：叉腰神气 → 看 Levent 打字 ───────────────
  if (sec < L037_ENTER_SHOCK_SEC) {
    const smugIn = smoothStep(sec, L035_HIT2_SEC - 0.04, L035_HIT2_SEC + 0.18);
    const watchTyping = smoothStep(sec, L037_START_SEC + 0.25, L037_START_SEC + 0.7);
    const smug = smugIn * (1 - 0.45 * watchTyping);
    const eyes: ClawdEyes = sec < L037_START_SEC + 0.45 ? "closed" : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: idle.bodyOffsetX * 0.45,
      bodyOffsetY: idle.bodyOffsetY * 0.45 - 0.16 * smug,
      torsoTiltDeg: idle.torsoTiltDeg * 0.3 - 3.6 * smug,
      torsoScaleX: 1 + 0.03 * smug,
      torsoScaleY: 1 + 0.07 * smug,
      leftArmExtend: idle.leftArmExtend - 0.44 * smug,
      rightArmExtend: idle.rightArmExtend - 0.44 * smug,
      leftArmOffsetY: idle.leftArmOffsetY + 0.24 * smug,
      rightArmOffsetY: idle.rightArmOffsetY + 0.24 * smug,
    };

    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: {
        x: 0,
        y: interpolate(watchTyping, [0, 1], [-0.15, -0.56], CLAMP),
      },
    };
  }

  // ── L037 后半（132.301s → 134.792s）：剧烈震惊 + 高频震动 ───────────────────
  if (sec < L038_START_SEC) {
    const dt = sec - L037_ENTER_SHOCK_SEC;
    const shockIn = smoothStep(sec, L037_ENTER_SHOCK_SEC, L037_ENTER_SHOCK_SEC + 0.08);
    const vibDecay = (1 - smoothStep(dt, 0.1, 0.25)) * Math.exp(-dt * 12);
    const vibTilt = Math.sin(dt * 42) * 2.6 * vibDecay;
    const leanBack = -6.8 * shockIn * (1 - smoothStep(sec, 134.2, L038_START_SEC));

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: 0,
      bodyOffsetY: 0.22 * shockIn,
      torsoTiltDeg: leanBack + vibTilt,
      torsoScaleX: 1 + 0.05 * shockIn - 0.03 * Math.sin(dt * 68) * vibDecay,
      torsoScaleY: 1 - 0.05 * shockIn + 0.04 * Math.sin(dt * 68) * vibDecay,
      leftArmExtend: 0.48 * shockIn,
      rightArmExtend: 0.48 * shockIn,
      leftArmOffsetY: -0.72 * shockIn,
      rightArmOffsetY: -0.72 * shockIn,
    };

    return {
      ...base,
      action: "idle",
      eyes: "shock",
      pose,
      lookOffset: { x: 0, y: -0.58 },
    };
  }

  // ── L038（134.792s → 136.88s）：从容小碎步双向碰头商量 → 愣住小圆点 ─────────
  if (sec < L039_SIGH_START) {
    const runningLeft = sec >= L038_START_SEC && sec < L038_CONSULT_LEFT_ARRIVE;
    const runningRight =
      sec >= L038_RUN_RIGHT_START && sec < L038_CONSULT_RIGHT_ARRIVE;
    const isRunning = runningLeft || runningRight;

    if (isRunning) {
      const walk = resolveClawdPose({
        action: "walk",
        rhythm,
        timeSec: sec * 1.12,
      });
      const dir = runningRight ? 1 : -1;
      return {
        ...base,
        action: "walk",
        eyes: "normal",
        pose: {
          ...walk,
          torsoTiltDeg: dir * 3.8,
        },
        lookOffset: { x: dir * 0.5, y: 0 },
      };
    }

    // 停在左侧 #2 或右侧 #3 旁商量 → 商量完愣住成极小圆点 shock！
    const atLeft = sec < L038_RUN_RIGHT_START;
    const stunned = atLeft
      ? sec >= L038_CONSULT_LEFT_STUN
      : sec >= L038_CONSULT_RIGHT_STUN;
    const talkPhase = Math.sin(sec * 24);
    const leanDir = atLeft ? -1 : 1;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: stunned ? 0.08 : idle.bodyOffsetY * 0.4 + Math.abs(talkPhase) * -0.1,
      torsoTiltDeg: stunned ? 0 : leanDir * (4.5 + talkPhase * 1.4),
      leftArmOffsetY: stunned ? idle.leftArmOffsetY : idle.leftArmOffsetY - (atLeft ? 0.45 * Math.max(0, talkPhase) : 0),
      rightArmOffsetY: stunned ? idle.rightArmOffsetY : idle.rightArmOffsetY - (!atLeft ? 0.45 * Math.max(0, talkPhase) : 0),
    };

    return {
      ...base,
      action: "idle",
      eyes: stunned ? "shock" : "normal",
      pose,
      lookOffset: { x: leanDir * 0.58, y: stunned ? 0.05 : 0.14 },
    };
  }

  // ── L039 开头（137.16s → 137.82s）：回正闭眼深深叹一口气，准备正式证明 ───────
  if (sec < L039_SIGH_END) {
    const t = linearProg(sec, L039_SIGH_START, L039_SIGH_END);
    // 先微吸气抬升（0..0.32），再缓缓沉肩吐气（0.32..0.82），再回稳（0.82..1）
    const inhale = smoothStep(t, 0, 0.3) * (1 - smoothStep(t, 0.3, 0.52));
    const exhale = smoothStep(t, 0.32, 0.78) * (1 - smoothStep(t, 0.82, 1));

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: 0,
      bodyOffsetY: -0.16 * inhale + 0.32 * exhale,
      torsoTiltDeg: 0,
      torsoScaleX: 1 - 0.03 * inhale + 0.045 * exhale,
      torsoScaleY: 1 + 0.055 * inhale - 0.065 * exhale,
      leftArmOffsetY: idle.leftArmOffsetY + 0.35 * exhale,
      rightArmOffsetY: idle.rightArmOffsetY + 0.35 * exhale,
    };

    return {
      ...base,
      action: "idle",
      eyes: t < 0.84 ? "closed" : "normal",
      pose,
      lookOffset: { x: 0, y: 0.18 * exhale },
    };
  }

  // ── 叹气后（137.82s → 144.000s）：坚定待命，准备正式证明 ──────────────────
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
    lookOffset: { x: 0, y: 0 },
  };
}

/** 圆形 Levent 头像：优先加载私有 A003 图片，无私有文件时回退极简矢量头像 */
const LeventAvatarCircle: React.FC<{ size: number; useImage: boolean }> = ({
  size,
  useImage,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      border: `2.4px solid ${POP_PALETTE.cream}`,
      backgroundColor: "#26203B",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {useImage ? (
      <Img
        src={staticFile(LEVENT_AVATAR_PATH)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    ) : (
      <svg width={size} height={size} viewBox="0 0 40 40">
        <circle cx={20} cy={15} r={7} fill={POP_PALETTE.cream} />
        <path d="M 8 36 C 8 26, 32 26, 32 36" fill={POP_PALETTE.mint} />
      </svg>
    )}
  </div>
);

/**
 * 与小 Clawd 身材极不相称的超大波普 TRY ME! 指示广告牌：
 * - 图层 zIndex: 5（在 #2/#3 [zIndex: 4] 正面有遮挡，但在最靠边 #1/#4 [zIndex: 6] 后面绝不遮挡它们！）；
 * - 举起动作不用缩放，而是从两侧地板（±84°）真实旋转抬起；
 * - 132.35s 震惊松手轰然砸倒在台面上；
 * - 倒下后不消失，配合 L038 两声 Try me! 按「一拉一停顿」的 3 段顿挫节奏先左后右拉出画外！
 */
const OversizedTryMeBillboard: React.FC<{
  side: "left" | "right";
  sec: number;
  raiseStartSec: number;
  raiseEndSec: number;
  crashSec: number;
  dragStartSec: number;
  dragEndSec: number;
}> = ({
  side,
  sec,
  raiseStartSec,
  raiseEndSec,
  crashSec,
  dragStartSec,
  dragEndSec,
}) => {
  if (sec < raiseStartSec - 0.02 || sec > dragEndSec + 0.06) return null;

  const isLeft = side === "left";
  const dir = isLeft ? -1 : 1; // 左侧朝左(-1)倒/拖，右侧朝右(+1)倒/拖
  const liftT = smoothStep(sec, raiseStartSec + 0.05, raiseEndSec);
  const holding = sec >= raiseStartSec && sec < crashSec;

  const wobblePhase = (sec - raiseEndSec) * (isLeft ? 4.6 : 5.0) + (isLeft ? 0 : 1.4);
  const wobble = sec >= raiseEndSec ? Math.sin(wobblePhase) : 0;
  const wobbleDeg =
    sec >= raiseEndSec
      ? wobble * 0.8 + pulseSin(sec, raiseEndSec, 0.22) * -dir * 3
      : 0;

  // 1) 从两侧地板（±84°）真实旋转抬起（无任何 scale 缩放！）
  let angleDeg = interpolate(liftT, [0, 1], [dir * 84, wobbleDeg], CLAMP);
  let dustOpacity = 0;
  let dustExpand = 0;

  // 2) 132.35s 轰然砸倒在地板上
  if (sec >= crashSec) {
    const dt = sec - crashSec;
    const fallDur = 0.26;
    if (dt < fallDur) {
      const f = dt / fallDur;
      angleDeg = interpolate(f * f, [0, 1], [wobbleDeg, dir * 84], CLAMP);
    } else if (dt < fallDur + 0.18) {
      const b = (dt - fallDur) / 0.18;
      angleDeg = dir * (84 - Math.sin(b * Math.PI) * 4);
      dustOpacity = 1 - b;
      dustExpand = b;
    } else {
      angleDeg = dir * 84;
    }
  }

  // 3) 倒地后配合 L038 两声 Try me! 按「一拉一停顿」节奏拖出画外
  const dragProg =
    sec >= dragStartSec
      ? sampleTugDrag(linearProg(sec, dragStartSec, dragEndSec))
      : 0;
  const dragOffsetX = dir * dragProg * 540;

  // 刚从地板抬起时（前 0.06s）轻柔显现，拖出画外无需淡出
  const edgeFade = smoothStep(sec, raiseStartSec, raiseStartSec + 0.06);
  const anchorX =
    (isLeft ? 328 : 952) +
    (holding && sec >= raiseEndSec ? wobble * 2.2 : 0) +
    dragOffsetX;
  const anchorY = 532;

  const boardFill = isLeft ? POP_PALETTE.yellow : POP_PALETTE.mint;
  const arrowFill = isLeft ? POP_PALETTE.pink : POP_PALETTE.yellow;

  return (
    <div
      style={{
        position: "absolute",
        left: anchorX,
        top: anchorY,
        transform: `rotate(${angleDeg}deg)`,
        transformOrigin: "0px 0px",
        opacity: edgeFade,
      }}
    >
      <svg
        width={280}
        height={290}
        viewBox="-140 -280 280 290"
        style={{ position: "absolute", left: -140, top: -280, overflow: "visible" }}
      >
        {/* 正面木杆支撑柱 */}
        <rect
          x={-4}
          y={-158}
          width={14}
          height={holding && liftT > 0.7 ? 140 : 158}
          rx={4}
          fill={POP_PALETTE.ink}
          transform="translate(4, 2)"
        />
        <rect
          x={-7}
          y={-162}
          width={14}
          height={holding && liftT > 0.7 ? 144 : 162}
          rx={4}
          fill="#C9925A"
          stroke={POP_PALETTE.ink}
          strokeWidth={3.6}
        />

        {/* 举起后牢牢握在木杆正面的两只陶土橙小爪 */}
        {holding && liftT > 0.55 && (
          <g opacity={smoothStep(liftT, 0.55, 0.9)}>
            <rect
              x={-17}
              y={-64}
              width={21}
              height={15}
              rx={3}
              fill={CLAWD_TERRACOTTA}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
            <rect
              x={-4}
              y={-46}
              width={21}
              height={15}
              rx={3}
              fill={CLAWD_TERRACOTTA}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
          </g>
        )}

        {/* 超大号波普广告牌 */}
        <g transform="translate(0, -214)">
          <rect
            x={-118}
            y={-56}
            width={236}
            height={112}
            rx={18}
            fill={POP_PALETTE.ink}
            transform="translate(7, 8)"
          />
          <rect
            x={-122}
            y={-60}
            width={244}
            height={120}
            rx={21}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={5}
          />
          <rect
            x={-114}
            y={-52}
            width={228}
            height={104}
            rx={15}
            fill={boardFill}
            stroke={POP_PALETTE.ink}
            strokeWidth={3.6}
          />
          <text
            x={0}
            y={-4}
            textAnchor="middle"
            fill={POP_PALETTE.ink}
            fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
            fontSize={42}
            fontWeight={900}
            letterSpacing="0.03em"
          >
            TRY ME!
          </text>

          {isLeft ? (
            <g transform="translate(0, 26)">
              <path
                d="M -68 -6 L 26 -6 L 26 -17 L 68 0 L 26 17 L 26 6 L -68 6 Z"
                fill={POP_PALETTE.ink}
                transform="translate(3, 3)"
              />
              <path
                d="M -68 -6 L 26 -6 L 26 -17 L 68 0 L 26 17 L 26 6 L -68 6 Z"
                fill={arrowFill}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.4}
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <g transform="translate(0, 26)">
              <path
                d="M 68 -6 L -26 -6 L -26 -17 L -68 0 L -26 17 L -26 6 L 68 6 Z"
                fill={POP_PALETTE.ink}
                transform="translate(3, 3)"
              />
              <path
                d="M 68 -6 L -26 -6 L -26 -17 L -68 0 L -26 17 L -26 6 L 68 6 Z"
                fill={arrowFill}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.4}
                strokeLinejoin="round"
              />
            </g>
          )}
        </g>

        {/* 砸地瞬间的漫画烟尘云团 */}
        {dustOpacity > 0.02 && (
          <g
            transform={`translate(${isLeft ? -18 : 18}, -215)`}
            opacity={dustOpacity}
          >
            <circle
              cx={0}
              cy={-28 * dustExpand}
              r={18 + 14 * dustExpand}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
            <circle
              cx={isLeft ? -26 : 26}
              cy={-10 * dustExpand}
              r={13 + 10 * dustExpand}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
            />
          </g>
        )}
      </svg>
    </div>
  );
};

/** 波普漫画符号交流气泡（L038 商量用） */
const ConsultSymbolBubble: React.FC<{
  x: number;
  y: number;
  pop: number;
  symbols: string;
  tailSide: "left" | "right";
}> = ({ x, y, pop, symbols, tailSide }) => {
  if (pop <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${pop})`,
        transformOrigin: "bottom center",
        zIndex: 8,
      }}
    >
      <svg width={174} height={74} viewBox="-8 -8 174 74" style={{ overflow: "visible" }}>
        <path
          d={
            tailSide === "left"
              ? "M 14 0 H 144 A 14 14 0 0 1 158 14 V 38 A 14 14 0 0 1 144 52 H 52 L 32 66 L 36 52 H 14 A 14 14 0 0 1 0 38 V 14 A 14 14 0 0 1 14 0 Z"
              : "M 14 0 H 144 A 14 14 0 0 1 158 14 V 38 A 14 14 0 0 1 144 52 H 122 L 126 66 L 106 52 H 14 A 14 14 0 0 1 0 38 V 14 A 14 14 0 0 1 14 0 Z"
          }
          fill={POP_PALETTE.ink}
          transform="translate(4, 5)"
        />
        <path
          d={
            tailSide === "left"
              ? "M 14 0 H 144 A 14 14 0 0 1 158 14 V 38 A 14 14 0 0 1 144 52 H 52 L 32 66 L 36 52 H 14 A 14 14 0 0 1 0 38 V 14 A 14 14 0 0 1 14 0 Z"
              : "M 14 0 H 144 A 14 14 0 0 1 158 14 V 38 A 14 14 0 0 1 144 52 H 122 L 126 66 L 106 52 H 14 A 14 14 0 0 1 0 38 V 14 A 14 14 0 0 1 14 0 Z"
          }
          fill={POP_PALETTE.cream}
          stroke={POP_PALETTE.ink}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <text
          x={79}
          y={33}
          textAnchor="middle"
          fill={POP_PALETTE.ink}
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={16.5}
          fontWeight={900}
        >
          {symbols}
        </text>
      </svg>
    </div>
  );
};

/** L035–L040 由本模块接管的两只中间小 Clawd（#2 / #3，置于 zIndex: 4，位于广告牌背面） */
const BillboardHoldersLayer: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec, rhythm }) => {
  if (sec < L035_START_SEC || sec > L040_END_SEC + 0.05) return null;

  const mini2Spec = MINI_CLAWD_ROSTER.find((m) => m.id === "mini-2");
  const mini3Spec = MINI_CLAWD_ROSTER.find((m) => m.id === "mini-3");
  if (!mini2Spec || !mini3Spec) return null;

  const idle2 = resolveClawdPose({ action: "idle", rhythm, timeSec: sec + 0.08 });
  const idle3 = resolveClawdPose({ action: "idle", rhythm, timeSec: sec + 0.16 });

  const holding2 = sec >= L035_HIT1_SEC - 0.18 && sec < LEFT_RELEASE_SEC;
  const holding3 = sec >= L035_HIT2_SEC - 0.18 && sec < RIGHT_RELEASE_SEC;
  const shockedL037 = sec >= LEFT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC;

  // L038 商量完后 #2 与 #3 也愣成极小圆点 shock
  const stunned2 =
    sec >= L038_CONSULT_LEFT_STUN && sec < L039_SIGH_END;
  const stunned3 =
    sec >= L038_CONSULT_RIGHT_STUN && sec < L039_SIGH_END;

  const w2 = Math.sin((sec - L035_HIT1_SEC) * 4.6);
  const w3 = Math.sin((sec - L035_HIT2_SEC) * 5.0 + 1.4);
  const foot2 = 0; // ???????
  const foot3 = 0;

  const shockDt = Math.max(0, sec - L037_ENTER_SHOCK_SEC);
  const shockVib = shockedL037 ? Math.sin(shockDt * 38) * 2 * Math.exp(-shockDt * 14) : 0;

  const stepIn = smoothStep(sec, L035_START_SEC, L035_START_SEC + 0.28);
  // L038 期间 #2 与 #3 也主动用小碎步朝主角走来碰头（-312 → -224，+312 → +224）
  const meet2T = smoothStep(sec, L038_START_SEC, L038_CONSULT_LEFT_ARRIVE);
  const meet3T = smoothStep(sec, L038_RUN_RIGHT_START, L038_CONSULT_RIGHT_ARRIVE);
  const walking2 = sec >= L038_START_SEC && sec < L038_CONSULT_LEFT_ARRIVE;
  const walking3 = sec >= L038_RUN_RIGHT_START && sec < L038_CONSULT_RIGHT_ARRIVE;
  const walkPose2 = walking2
    ? resolveClawdPose({ action: "walk", rhythm, timeSec: sec * 1.15 })
    : null;
  const walkPose3 = walking3
    ? resolveClawdPose({ action: "walk", rhythm, timeSec: sec * 1.15 })
    : null;

  const base2X =
    interpolate(stepIn, [0, 1], [-340, -312], CLAMP) +
    interpolate(meet2T, [0, 1], [0, 58], CLAMP);
  const base3X =
    interpolate(stepIn, [0, 1], [340, 312], CLAMP) -
    interpolate(meet3T, [0, 1], [0, 58], CLAMP);
  const x2 = base2X + (holding2 ? w2 * 2.2 : 0) + shockVib;
  const x3 = base3X + (holding3 ? w3 * 2.2 : 0) - shockVib;

  const leftReach2 = sampleReachBehindToFront(sec, {
    behindStart: L035_HIT1_SEC - 0.22,
    behindEnd: L035_HIT1_SEC - 0.12,
    frontStart: L035_HIT1_SEC - 0.11,
    frontEnd: L035_HIT1_SEC + 0.06,
    releaseStart: LEFT_RELEASE_SEC,
    releaseEnd: LEFT_RELEASE_SEC + 0.08,
    frontX: 5.8,
    frontY: 4.1,
  });
  const rightReach2 = sampleReachBehindToFront(sec, {
    behindStart: L035_HIT1_SEC - 0.22,
    behindEnd: L035_HIT1_SEC - 0.12,
    frontStart: L035_HIT1_SEC - 0.11,
    frontEnd: L035_HIT1_SEC + 0.06,
    releaseStart: LEFT_RELEASE_SEC,
    releaseEnd: LEFT_RELEASE_SEC + 0.08,
    frontX: 8.2,
    frontY: 5.5,
  });
  const leftReach3 = sampleReachBehindToFront(sec, {
    behindStart: L035_HIT2_SEC - 0.22,
    behindEnd: L035_HIT2_SEC - 0.12,
    frontStart: L035_HIT2_SEC - 0.11,
    frontEnd: L035_HIT2_SEC + 0.06,
    releaseStart: RIGHT_RELEASE_SEC,
    releaseEnd: RIGHT_RELEASE_SEC + 0.08,
    frontX: 5.8,
    frontY: 4.1,
  });
  const rightReach3 = sampleReachBehindToFront(sec, {
    behindStart: L035_HIT2_SEC - 0.22,
    behindEnd: L035_HIT2_SEC - 0.12,
    frontStart: L035_HIT2_SEC - 0.11,
    frontEnd: L035_HIT2_SEC + 0.06,
    releaseStart: RIGHT_RELEASE_SEC,
    releaseEnd: RIGHT_RELEASE_SEC + 0.08,
    frontX: 8.2,
    frontY: 5.5,
  });

  const sweat2 = holding2 ? ((sec - L035_HIT1_SEC + 10) * 0.85) % 1 : null;
  const sweat3 = holding3 ? ((sec - L035_HIT2_SEC + 10.4) * 0.85) % 1 : null;

  const pose2: ClawdPose = walkPose2
    ? {
        ...walkPose2,
        torsoTiltDeg: 3.5,
      }
    : {
        ...idle2,
        bodyOffsetY: holding2
          ? 0.18 + Math.abs(w2) * 0.08
          : stunned2
            ? 0.05
            : idle2.bodyOffsetY * 0.7,
        torsoTiltDeg: holding2
          ? w2 * 3.0
          : shockedL037
            ? -6 + shockVib * 0.8
            : stunned2
              ? 0
              : idle2.torsoTiltDeg * 0.7,
        leftArmExtend: shockedL037 ? 0.45 : idle2.leftArmExtend,
        rightArmExtend: shockedL037 ? 0.45 : idle2.rightArmExtend,
        leftArmOffsetY: shockedL037 ? -0.6 : idle2.leftArmOffsetY,
        rightArmOffsetY: shockedL037 ? -0.6 : idle2.rightArmOffsetY,
        leftHandReach: leftReach2,
        rightHandReach: rightReach2,
        sweatDropsProgress: sweat2,
        legLifts: holding2 ? [foot2, 0, foot2, 0] : [0, 0, 0, 0],
        isAirborneAction: false,
      };

  const pose3: ClawdPose = walkPose3
    ? {
        ...walkPose3,
        torsoTiltDeg: -3.5,
      }
    : {
        ...idle3,
        bodyOffsetY: holding3
          ? 0.18 + Math.abs(w3) * 0.08
          : stunned3
            ? 0.05
            : idle3.bodyOffsetY * 0.7,
        torsoTiltDeg: holding3
          ? w3 * 3.0
          : (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC)
            ? 6 - shockVib * 0.8
            : stunned3
              ? 0
              : idle3.torsoTiltDeg * 0.7,
        leftArmExtend: (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC) ? 0.45 : idle3.leftArmExtend,
        rightArmExtend: (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC) ? 0.45 : idle3.rightArmExtend,
        leftArmOffsetY: (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC) ? -0.6 : idle3.leftArmOffsetY,
        rightArmOffsetY: (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC) ? -0.6 : idle3.rightArmOffsetY,
        leftHandReach: leftReach3,
        rightHandReach: rightReach3,
        sweatDropsProgress: sweat3,
        legLifts: holding3 ? [0, foot3, 0, foot3] : [0, 0, 0, 0],
        isAirborneAction: false,
      };

  const eyes2: ClawdEyes =
    shockedL037 || stunned2 ? "shock" : holding2 ? "wince" : "normal";
  const eyes3: ClawdEyes =
    (sec >= RIGHT_RELEASE_SEC - 2 / 60 && sec < L038_START_SEC) || stunned3 ? "shock" : holding3 ? "wince" : "normal";

  return (
    <>
      <MiniClawdSlot
        member={mini2Spec}
        x={x2}
        y={0}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={1}
        zIndex={4}
        stoolOpacity={0}
        pose={pose2}
        eyes={eyes2}
        lookOffset={{ x: 0.4, y: shockedL037 ? -0.45 : -0.05 }}
        rhythm={rhythm}
      />
      <MiniClawdSlot
        member={mini3Spec}
        x={x3}
        y={0}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={1}
        zIndex={4}
        stoolOpacity={0}
        pose={pose3}
        eyes={eyes3}
        lookOffset={{ x: -0.4, y: shockedL037 ? -0.45 : -0.05 }}
        rhythm={rhythm}
      />
    </>
  );
};

export const Chorus2RiemannPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
  showZh?: boolean;
}> = ({ sec, rhythm, showZh = false }) => {
  if (sec < L035_START_SEC - 0.05 || sec >= L039_SIGH_END) {
    return null;
  }

  const useAvatarImg = hasPrivateLeventAvatar();

  // ── L036–L040 上方 Claude Code 终端：L038 开头不再撤下，而是丝滑缩移至左上角持续悬置！ ──
  const termIn =
    sec >= L036_START_SEC - 0.04
      ? snapPop(linearProg(sec, L036_START_SEC, L036_START_SEC + 0.22))
      : 0;
  const dockT = smoothStep(sec, L038_START_SEC - 0.34, L038_START_SEC + 0.06);
  const termLeftX = interpolate(dockT, [0, 1], [640, 212], CLAMP);
  const termTopY = interpolate(dockT, [0, 1], [46, 22], CLAMP);
  const termScale = interpolate(dockT, [0, 1], [1, 0.64], CLAMP);

  const welcomeChars = Math.floor(
    linearProg(sec, L036_START_SEC + 0.14, L036_START_SEC + 1.35) *
      WELCOME_STREAM_TEXT.length,
  );
  const welcomeShown = WELCOME_STREAM_TEXT.slice(0, welcomeChars);

  const isLeventTyping = sec >= L037_START_SEC;
  const typedChars = Math.floor(
    linearProg(sec, L037_START_SEC + 0.12, L037_ENTER_SHOCK_SEC - 0.06) *
      LEVENT_PROMPT_TEXT.length,
  );
  const typedShown = LEVENT_PROMPT_TEXT.slice(0, typedChars);
  const isSubmitted = sec >= L037_ENTER_SHOCK_SEC;
  const cursorOn = Math.floor(sec * 5) % 2 === 0;

  // L037 132.301s 剧烈震惊：头顶超大波普漫画「!?」
  const shockBangPop =
    sec >= L037_ENTER_SHOCK_SEC && sec <= L038_START_SEC
      ? snapPop(
          linearProg(sec, L037_ENTER_SHOCK_SEC, L037_ENTER_SHOCK_SEC + 0.16),
          0.22,
        ) *
        (1 - smoothStep(sec, L038_START_SEC - 0.22, L038_START_SEC))
      : 0;
  const bangDt = Math.max(0, sec - L037_ENTER_SHOCK_SEC);
  const bangVibX = Math.sin(bangDt * 38) * 2 * Math.exp(-bangDt * 14);
  const bangRaysOpacity =
    sec >= L037_ENTER_SHOCK_SEC && sec <= L037_ENTER_SHOCK_SEC + 0.3
      ? 1 -
        smoothStep(sec, L037_ENTER_SHOCK_SEC + 0.08, L037_ENTER_SHOCK_SEC + 0.3)
      : 0;

  // L038 两侧符号交流气泡
  const leftBubblePop =
    sec >= L038_CONSULT_LEFT_ARRIVE && sec <= L038_CONSULT_LEFT_STUN + 0.16
      ? snapPop(
          linearProg(sec, L038_CONSULT_LEFT_ARRIVE, L038_CONSULT_LEFT_ARRIVE + 0.14),
        ) *
        (1 - smoothStep(sec, L038_CONSULT_LEFT_STUN, L038_CONSULT_LEFT_STUN + 0.16))
      : 0;
  const rightBubblePop =
    sec >= L038_CONSULT_RIGHT_ARRIVE && sec <= L038_CONSULT_RIGHT_STUN + 0.16
      ? snapPop(
          linearProg(sec, L038_CONSULT_RIGHT_ARRIVE, L038_CONSULT_RIGHT_ARRIVE + 0.14),
        ) *
        (1 - smoothStep(sec, L038_CONSULT_RIGHT_STUN, L038_CONSULT_RIGHT_STUN + 0.16))
      : 0;

  // L039 开头回正叹气白雾（137.36s → 137.82s）
  const sighPuffT = linearProg(sec, L039_SIGH_START + 0.2, L039_SIGH_END);
  const sighPuffOpacity =
    sec >= L039_SIGH_START + 0.2 && sec <= L039_SIGH_END
      ? smoothStep(sighPuffT, 0, 0.22) * (1 - smoothStep(sighPuffT, 0.55, 1))
      : 0;

  return (
    <>
      {/* 中间两只小 Clawd（#2 / #3，zIndex: 4） */}
      <BillboardHoldersLayer sec={sec} rhythm={rhythm} />

      {/* 两侧两块超大 TRY ME! 广告牌：zIndex: 5（在 #2/#3 正面，但在最靠边 #1/#4 [zIndex: 6] 后面绝不遮挡它们！） */}
      <AbsoluteFill
        style={{
          zIndex: 5,
          pointerEvents: "none",
          clipPath: "inset(0 0 186px 0)",
        }}
      >
        <OversizedTryMeBillboard
          side="left"
          sec={sec}
          raiseStartSec={L035_HIT1_SEC - 0.22}
          raiseEndSec={L035_HIT1_SEC + 0.08}
          crashSec={LEFT_RELEASE_SEC}
          dragStartSec={L038_START_SEC}
          dragEndSec={L038_RUN_RIGHT_START}
        />
        <OversizedTryMeBillboard
          side="right"
          sec={sec}
          raiseStartSec={L035_HIT2_SEC - 0.22}
          raiseEndSec={L035_HIT2_SEC + 0.08}
          crashSec={RIGHT_RELEASE_SEC}
          dragStartSec={L038_RUN_RIGHT_START}
          dragEndSec={L039_START_SEC}
        />
      </AbsoluteFill>

      <AbsoluteFill style={{ zIndex: 7, pointerEvents: "none" }}>
        {/* ── L036–L040 上方 Claude Code 终端（L038 起丝滑缩移悬置左上角） ── */}
        {termIn > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: termLeftX,
              top: termTopY,
              width: 572,
              transform: `translateX(-50%) scale(${termIn * termScale})`,
              transformOrigin: "center top",
              opacity: clamp01(termIn * 1.4),
            }}
          >
            <div
              style={{
                backgroundColor: "#141122",
                border: `2.5px solid ${isSubmitted ? POP_PALETTE.shoutRed : POP_PALETTE.mint}`,
                borderRadius: 12,
                padding: "13px 17px 15px",
                fontFamily: TERMINAL_MONO_FONT,
                color: POP_PALETTE.cream,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 8,
                  marginBottom: 10,
                  borderBottom: "1px solid rgba(255, 240, 208, 0.12)",
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 800, color: CLAWD_TERRACOTTA }}>
                  ✳ Claude Code
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: isSubmitted
                      ? POP_PALETTE.shoutRed
                      : "rgba(255, 240, 208, 0.65)",
                  }}
                >
                  {isSubmitted ? "↵ ENTER · GOAL QUEUED" : welcomeShown}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "9px 12px",
                  borderRadius: 9,
                  backgroundColor: isSubmitted
                    ? "rgba(255, 75, 43, 0.16)"
                    : "rgba(255, 240, 208, 0.05)",
                  border: isSubmitted
                    ? `1.8px solid ${POP_PALETTE.shoutRed}`
                    : "1.5px solid rgba(255, 240, 208, 0.16)",
                }}
              >
                {isLeventTyping && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      flexShrink: 0,
                    }}
                  >
                    <LeventAvatarCircle size={40} useImage={useAvatarImg} />
                    <span
                      style={{
                        fontSize: 9,
                        color: "rgba(255, 240, 208, 0.7)",
                        fontWeight: 700,
                      }}
                    >
                      Levent
                    </span>
                  </div>
                )}

                <div
                  style={{
                    flex: 1,
                    fontSize: 15,
                    fontWeight: 800,
                    lineHeight: 1.35,
                    minHeight: 24,
                  }}
                >
                  <span style={{ color: CLAWD_TERRACOTTA }}>&gt; </span>
                  {!isLeventTyping ? (
                    <span style={{ color: "rgba(255, 240, 208, 0.56)" }}>
                      Type anything...{cursorOn ? " █" : " "}
                    </span>
                  ) : (
                    <>
                      <span style={{ color: POP_PALETTE.yellow }}>
                        {typedShown.slice(0, 5)}
                      </span>
                      <span
                        style={{
                          color: isSubmitted
                            ? POP_PALETTE.cream
                            : POP_PALETTE.mintLight,
                        }}
                      >
                        {typedShown.slice(5)}
                      </span>
                      {!isSubmitted && (
                        <span style={{ color: POP_PALETTE.yellow }}>
                          {cursorOn ? "█" : " "}
                        </span>
                      )}
                      {showZh && typedShown.length > 5 && (
                        <div
                          style={{
                            marginTop: 4,
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: "rgba(255, 240, 208, 0.76)",
                            letterSpacing: 0.3,
                          }}
                        >
                          {"// 证明一下黎曼猜想吧！"}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── L037 132.301s 剧烈震惊：头顶超大波普漫画符号「!?」 ── */}
        {shockBangPop > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: 640 + bangVibX,
              top: 292,
              transform: `translate(-50%, -50%) rotate(8deg) scale(${shockBangPop})`,
              transformOrigin: "center center",
              zIndex: 9,
            }}
          >
            <svg
              width={160}
              height={110}
              viewBox="-24 -20 160 110"
              style={{ overflow: "visible" }}
            >
              {bangRaysOpacity > 0.01 && (
                <g
                  opacity={bangRaysOpacity}
                  stroke={POP_PALETTE.yellow}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                >
                  <line x1={-12} y1={-4} x2={-30} y2={-18} />
                  <line x1={56} y1={-16} x2={56} y2={-36} />
                  <line x1={122} y1={-4} x2={140} y2={-18} />
                  <line x1={-18} y1={44} x2={-38} y2={52} />
                  <line x1={128} y1={44} x2={148} y2={52} />
                </g>
              )}
              <text
                x={56}
                y={66}
                textAnchor="middle"
                fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
                fontSize={86}
                fontWeight={900}
                fill={POP_PALETTE.ink}
                stroke={POP_PALETTE.ink}
                strokeWidth={20}
                strokeLinejoin="round"
                transform="translate(6, 7)"
              >
                !?
              </text>
              <text
                x={56}
                y={66}
                textAnchor="middle"
                fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
                fontSize={86}
                fontWeight={900}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={18}
                strokeLinejoin="round"
              >
                !?
              </text>
              <text
                x={56}
                y={66}
                textAnchor="middle"
                fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
                fontSize={86}
                fontWeight={900}
                fill={POP_PALETTE.shoutRed}
                stroke={POP_PALETTE.cream}
                strokeWidth={5}
                paintOrder="stroke"
                strokeLinejoin="round"
              >
                !?
              </text>
            </svg>
          </div>
        )}

        {/* ── L038 商量符号气泡（先左 #2，后右 #3，对应双向碰头中点） ── */}
        <ConsultSymbolBubble
          x={490}
          y={340}
          pop={leftBubblePop}
          symbols="ζ(s)? · ∑?!"
          tailSide="left"
        />
        <ConsultSymbolBubble
          x={790}
          y={340}
          pop={rightBubblePop}
          symbols="Lean? · ½?!"
          tailSide="right"
        />

        {/* ── L039 开头原地（x=+76 => 716）深深叹一口气：暖奶油漫画叹气白雾 ── */}
        {sighPuffOpacity > 0.01 && (
          <svg
            width={1280}
            height={720}
            viewBox="0 0 1280 720"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <g
              transform={`translate(${806 + sighPuffT * 38}, ${412 - sighPuffT * 18}) scale(${0.7 + sighPuffT * 0.45})`}
              opacity={sighPuffOpacity}
            >
              <path
                d="M -22 6 C -26 -8, -8 -16, 4 -10 C 14 -18, 32 -10, 28 4 C 34 14, 18 22, 6 16 C -6 22, -24 16, -22 6 Z"
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <path
                d="M -42 14 Q -32 10 -24 12"
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}
      </AbsoluteFill>
    </>
  );
};
