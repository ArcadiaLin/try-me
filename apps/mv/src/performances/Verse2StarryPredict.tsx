import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  CLAMP,
  clamp01,
  pulseSin,
  sampleReachBehindToFront,
  sampleWindow,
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
  HangingRig,
  PopSparkleBurst,
  PopSpeechBubble,
  PopStar4,
  TerminalCard,
} from "../components/stage";
import { POP_PALETTE, TERMINAL_MONO_FONT } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * 第二段主歌开篇 L024–L027（90.250s → 108.030s）：
 * - L024 聞いてほしいの (90.268s → 94.645s)：派对狂欢轻柔收束、全员空手不再弹琴，顶部垂降波普舞台星空布景；
 *   对齐用户听辨的下行合成器音效（至 1:33.667 = 93.667s），一颗柔和的波普流星划过星空；
 *   大 Clawd 轻柔环顾 4 只小 Clawd，右侧 #3（泡泡糖粉渔夫帽）看着看着被流星吸引分心追看。
 * - L025 私のこと (94.645s → 99.120s)：波普小领带从画外滑入系在大 Clawd 胸前，大 Clawd 挺胸、缓缓深吸一口气并安详闭眼；
 *   台下 4 只小 Clawd 趁机以 100% 同步的节奏与角度一起歪头模仿，为 L026 埋下喜剧伏笔。
 * - L026 All you guys are the same, oh (99.126s → 103.680s)：大 Clawd 睁眼左右扫视 4 只小 Clawd，
 *   发现它们虽戴不同帽子却同步冒出完全一样的反应气泡，在 oh 处无奈摊爪轻叹；句尾星空布景与领带柔和收起。
 * - L027 Just so predictable (103.724s → 108.030s)：上方展开扁平极客终端的 Decoder-only Next-Token 预测流与 Softmax Top-3 概率条，
 *   4 只小 Clawd 齐刷刷仰头盯住空槽，卡 105.386s 重拍 `predictable (99.4%)` 弹性落槽锁死成波普贴纸块。
 */
export const L024_START_SEC = 90.25;
export const L024_VOCAL_SEC = 90.268;
/** 用户听辨的下行合成器流星音效结束点：1:33.667 */
export const L024_METEOR_END_SEC = 93.667;
export const L025_START_SEC = 94.645;
export const L026_START_SEC = 99.126;
/** 用户精确听辨的 L026 逐词点指时间戳 */
export const L026_ALL_SEC = 99.1;
export const L026_YOU_SEC = 100.0;
export const L026_GUYS_START_SEC = 100.5;
export const L026_GUYS_END_SEC = 101.3;
export const L026_SAME_START_SEC = 101.55;
export const L026_SAME_END_SEC = 103.3;
export const L027_START_SEC = 103.724;
/** L027 `predictable` 落槽命中重拍（军鼓+鼓掌 105.386s） */
export const L027_PREDICT_HIT_SEC = 105.386;
export const L027_END_SEC = 108.03;

/**
 * L024–L027 主角舞台定位：
 * - L024 开头轻柔移至偏左讲台位 (x = -152)，为中右侧吊下来的黑板留出完整空间；
 * - L026 句尾黑板拉回顶棚后轻柔滑回舞台正中央 (x = 0) 迎接 L027 预测面板。
 */
export function resolveVerse2StarryPlacement(sec: number): ClawdStagePlacement {
  const moveLeft = smoothStep(sec, L024_START_SEC + 0.05, L024_START_SEC + 0.82);
  const returnCenter = smoothStep(sec, L027_START_SEC - 0.65, L027_START_SEC + 0.08);
  const x = -152 * moveLeft * (1 - returnCenter);

  // L027 predictable 落槽重拍轻弹一下
  const predictHop = -12 * pulseSin(sec, L027_PREDICT_HIT_SEC, 0.22);

  return {
    x,
    y: predictHop,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/** 计算 L024–L026 绑定在 Clawd 前胸锚点的棕+灰商务领带状态（等左手从背后 90.62s 拿出后随左手贴到胸前锚点） */
function resolveChestTieState(sec: number): ClawdActorState["chestTie"] {
  if (sec < 90.62 || sec > L027_START_SEC - 0.1) {
    return undefined;
  }
  const enterT = smoothStep(sec, 90.64, 91.04);
  const exitT = 1 - smoothStep(sec, L027_START_SEC - 0.72, L027_START_SEC - 0.18);
  const vis = enterT * exitT;
  if (vis <= 0.01) return undefined;

  const knotBounce = 1 + 0.08 * pulseSin(sec, 91.02, 0.22);
  return {
    opacity: clamp01(vis * 1.6),
    // 跟随左手从身体左侧前绕到胸前正中锚点 (8, 5.28)
    flyX: -(1 - enterT) * 5.2 + (1 - exitT) * 9.5,
    flyY: -(1 - enterT) * 0.45 - (1 - exitT) * 1.4,
    flyRot: -(1 - enterT) * 24 - (1 - exitT) * 22,
    scale: knotBounce,
  };
}

/**
 * 统一求解 L024–L026 教鞭与右前爪的联动目标：
 * - L024–L025：先指向黑板左侧粉笔大 Clawd（自己）
 * - 99.10s `all`：点向小草图 #1（中上·薄荷帽）
 * - 100.00s `you`：点向小草图 #2（中下·蛋黄帽）
 * - 100.50s–101.30s `guys`：右手略微向右探，教鞭末端堪堪指到最右小草图 #3（粉帽）
 * - 101.55s–103.30s `are the same (yo)`：教鞭轻画小弧扫过三个小草图后收起
 */
function samplePointerRig(sec: number): {
  angleDeg: number;
  rearOffset: number;
  frontX: number;
  frontY: number;
} {
  // 过渡权重
  const toAll = smoothStep(sec, L026_ALL_SEC - 0.14, L026_ALL_SEC + 0.08);
  const toYou = smoothStep(sec, L026_YOU_SEC - 0.14, L026_YOU_SEC + 0.08);
  const toGuys = smoothStep(sec, L026_GUYS_START_SEC - 0.12, L026_GUYS_START_SEC + 0.1);
  const toSame = smoothStep(sec, L026_SAME_START_SEC - 0.12, L026_SAME_START_SEC + 0.18);

  // 基础各目标位姿 [angleDeg, rearOffset, frontX, frontY]（配合 totalLen=20.4 网格单位精准命中黑板上 4 个粉笔草图）
  const selfPose = { angle: -50.5, rear: -8.6, fx: 12.4, fy: 4.12 };
  const allPose = { angle: -48.5, rear: -1.8, fx: 13.55, fy: 3.62 };
  const youPose = { angle: -31.0, rear: -4.2, fx: 13.35, fy: 3.95 };
  const guysPose = { angle: -34.5, rear: -0.25, fx: 14.35, fy: 3.72 };
  const sameSweep = Math.sin((sec - L026_SAME_START_SEC) * Math.PI * 1.45);
  const samePose = {
    angle: -38 + sameSweep * 9.5,
    rear: -2.8,
    fx: 13.55,
    fy: 3.85 + sameSweep * 0.14,
  };

  const lerpPose = (
    a: typeof selfPose,
    b: typeof selfPose,
    t: number,
  ): typeof selfPose => ({
    angle: a.angle + (b.angle - a.angle) * t,
    rear: a.rear + (b.rear - a.rear) * t,
    fx: a.fx + (b.fx - a.fx) * t,
    fy: a.fy + (b.fy - a.fy) * t,
  });

  let cur = lerpPose(selfPose, allPose, toAll);
  cur = lerpPose(cur, youPose, toYou);
  cur = lerpPose(cur, guysPose, toGuys);
  cur = lerpPose(cur, samePose, toSame);

  // L024 末段与 L025 前段指自己时的轻柔敲点，以及 all/you/guys 命中时的极短促轻顿
  const selfTapWindow =
    smoothStep(sec, 92.85, 93.15) * (1 - smoothStep(sec, 95.65, 96.1));
  const selfTap =
    selfTapWindow * Math.sin((sec - 92.85) * Math.PI * 2.5) * 4.2;
  const wordTap =
    -3.2 * pulseSin(sec, L026_ALL_SEC, 0.18) -
    3.2 * pulseSin(sec, L026_YOU_SEC, 0.18) -
    2.6 * pulseSin(sec, L026_GUYS_START_SEC, 0.22);

  return {
    angleDeg: cur.angle + selfTap + wordTap,
    rearOffset: cur.rear,
    frontX: cur.fx,
    frontY: cur.fy + selfTap * 0.03,
  };
}

/** 计算绑定在 Clawd 右前爪实时锚点的暖木教鞭（等右手从背后 92.65s 抽出后出现并随右手同步指点黑板） */
function resolvePointerStickState(sec: number): ClawdActorState["pointerStick"] {
  if (sec < 92.66 || sec > L027_START_SEC - 0.15) {
    return undefined;
  }
  const enterT = smoothStep(sec, 92.68, 93.02);
  const exitT = 1 - smoothStep(sec, L026_SAME_END_SEC - 0.15, L027_START_SEC - 0.18);
  const vis = enterT * exitT;
  if (vis <= 0.01) return undefined;

  const rig = samplePointerRig(sec);
  return {
    opacity: clamp01(vis * 1.5),
    angleDeg: rig.angleDeg,
    length: 20.4 * (0.45 + 0.55 * enterT),
    rearOffset: rig.rearOffset,
  };
}

/**
 * L024–L027 主角动作、眼神与姿态编排
 */
export function resolveVerse2StarryActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  // 轻柔的底噪待机姿态（幅度收轻，避免破坏 L024-L025 的温柔气质）
  const baseIdle = resolveClawdPose({
    action: "idle",
    rhythm,
    timeSec: sec,
  });

  // --- L024 聞いてほしいの (90.25s – 94.645s): 左手从背后拿领带放到胸前 → 轻柔环顾 → 右手从背后拿教鞭指黑板 ---
  if (sec < L025_START_SEC) {
    // 动作 1：左手背后拿领带（无重叠线）→ 胸前系上（完整边框）→ 收回
    const leftHandReach = sampleReachBehindToFront(sec, {
      behindStart: 90.26,
      behindEnd: 90.58,
      frontStart: 90.64,
      frontEnd: 91.02,
      releaseStart: 91.08,
      releaseEnd: 91.38,
      frontX: 6.3,
      frontY: 4.85,
    });

    // 91.15s–92.45s 轻柔环顾左右两侧坐凳听课的小 Clawd
    const panLeft = sampleWindow(sec, 91.15, 91.62, 91.8, 92.15);
    const panRight = sampleWindow(sec, 91.98, 92.45, 93.45, 94.4);

    // 动作 2：右手背后拿教鞭 → 抽出到身前右侧位指粉笔大 Clawd
    const rig = samplePointerRig(sec);
    const rightHandReach = sampleReachBehindToFront(sec, {
      behindStart: 92.3,
      behindEnd: 92.62,
      frontStart: 92.66,
      frontEnd: 93.02,
      frontX: rig.frontX,
      frontY: rig.frontY,
    });
    const rightFront = rightHandReach?.front ?? 0;

    const gentleLookX = (panRight - panLeft) * 0.78 + rightFront * 0.28;
    const gentleTilt = (panRight - panLeft) * 2.6 + rightFront * 1.4;
    const gentleBreath = Math.sin((sec - L024_START_SEC) * Math.PI * 0.9) * 0.22;

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.22 + gentleBreath,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.18 + gentleTilt,
      leftHandReach,
      rightHandReach,
    };

    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      chestTie: resolveChestTieState(sec),
      pointerStick: resolvePointerStickState(sec),
      lookOffset: {
        x: clamp01(Math.abs(gentleLookX)) * Math.sign(gentleLookX),
        y: -0.06 - rightFront * 0.12,
      },
    };
  }

  // --- L025 私のこと (94.645s – 99.120s): 教鞭指着黑板上的自己 → 上半身方块微膨胀深吸一口气、露出满意闭眼神情 ---
  if (sec < L026_ALL_SEC - 0.14) {
    const pointerActive = 1 - smoothStep(sec, 95.65, 96.15);
    const rig = samplePointerRig(sec);
    const inhale =
      smoothStep(sec, 95.75, 97.55) * (1 - 0.22 * smoothStep(sec, 98.35, 99.0));
    const eyesClosed = sec >= 95.72;

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.12,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.12 + pointerActive * 1.4,
      torsoScaleX: 1 + inhale * 0.055,
      torsoScaleY: 1 + inhale * 0.085,
      leftArmExtend: baseIdle.leftArmExtend + inhale * 0.16,
      leftArmOffsetY: baseIdle.leftArmOffsetY - inhale * 0.18,
      rightHandReach: {
        front: 1,
        frontX: rig.frontX,
        frontY: rig.frontY - inhale * 0.15,
      },
    };

    return {
      ...base,
      action: "idle",
      eyes: eyesClosed ? "closed" : "normal",
      pose,
      chestTie: resolveChestTieState(sec),
      pointerStick: resolvePointerStickState(sec),
      lookOffset: { x: 0.42 * pointerActive, y: -0.1 * inhale },
    };
  }

  // --- L026 All you guys are the same, oh (99.10s – 103.680s): all/you/guys 逐词点指 3 个小粉笔草图 → are the same 扫过吐槽 ---
  if (sec < L027_START_SEC) {
    const rig = samplePointerRig(sec);
    const exhaleTail = 1 - smoothStep(sec, L026_ALL_SEC - 0.14, L026_ALL_SEC + 0.28);
    const holdStickFront = 1 - smoothStep(sec, L026_SAME_END_SEC - 0.15, L027_START_SEC - 0.18);
    const sighEnd =
      smoothStep(sec, L026_SAME_START_SEC + 0.5, L026_SAME_END_SEC) *
      (1 - smoothStep(sec, L026_SAME_END_SEC, L027_START_SEC));

    // 指黑板时眼神专注看向右上方黑板，guys 探身向右多倾一点
    const guysLean =
      smoothStep(sec, L026_GUYS_START_SEC - 0.1, L026_GUYS_START_SEC + 0.12) *
      (1 - smoothStep(sec, L026_GUYS_END_SEC, L026_SAME_START_SEC + 0.15));

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.25 + sighEnd * 0.55,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.2 + 2.2 + guysLean * 2.8,
      torsoScaleX: 1 + exhaleTail * 0.043,
      torsoScaleY: 1 + exhaleTail * 0.066,
      leftArmExtend: baseIdle.leftArmExtend + sighEnd * 0.28,
      leftArmOffsetY: baseIdle.leftArmOffsetY - sighEnd * 0.15,
      rightHandReach:
        holdStickFront > 0.01
          ? {
              front: holdStickFront,
              frontX: rig.frontX,
              frontY: rig.frontY,
            }
          : undefined,
    };

    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      chestTie: resolveChestTieState(sec),
      pointerStick: resolvePointerStickState(sec),
      lookOffset: { x: 0.65 * holdStickFront, y: -0.26 * holdStickFront },
    };
  }

  // --- L027 Just so predictable (103.724s – 108.030s): 淡定指向上方预测槽 → 命中摊爪笑眼 ---
  const hitT = smoothStep(sec, L027_PREDICT_HIT_SEC, L027_PREDICT_HIT_SEC + 0.16);
  const exitRelax = 1 - smoothStep(sec, L027_END_SEC - 0.45, L027_END_SEC);
  const pointUp = smoothStep(sec, 104.05, 104.45) * exitRelax;
  const hitPop = pulseSin(sec, L027_PREDICT_HIT_SEC, 0.24);

  const pose: ClawdPose = {
    ...baseIdle,
    bodyOffsetY: baseIdle.bodyOffsetY * 0.45 - hitPop * 0.8,
    torsoTiltDeg: baseIdle.torsoTiltDeg * 0.35 + (hitT > 0.2 ? -2.2 * exitRelax : 0),
    rightArmExtend: baseIdle.rightArmExtend + pointUp * 0.42,
    rightArmOffsetY: baseIdle.rightArmOffsetY - pointUp * (1.05 + hitPop * 0.4),
    leftArmExtend: baseIdle.leftArmExtend + hitT * exitRelax * 0.32,
    leftArmOffsetY: baseIdle.leftArmOffsetY - hitT * exitRelax * 0.55,
  };

  const eyes: ClawdEyes =
    sec >= L027_PREDICT_HIT_SEC && sec < L027_END_SEC - 0.3 ? "happy" : "normal";

  return {
    ...base,
    action: "idle",
    eyes,
    pose,
    lookOffset: { x: 0.08 * pointUp, y: -0.52 * pointUp },
  };
}

/**
 * 舞台上方深空纯粹自然划过的流星（对齐 90.268s → 93.667s 下行合成器音效，供后排 #3 渔夫帽分心追看）
 */
const NaturalMeteorOverlay: React.FC<{ sec: number }> = ({ sec }) => {
  const meteorStart = L024_VOCAL_SEC + 0.08;
  const meteorEnd = L024_METEOR_END_SEC;
  if (sec < meteorStart || sec > meteorEnd + 0.25) return null;

  const meteorRaw = clamp01((sec - meteorStart) / (meteorEnd - meteorStart));
  const meteorEased = meteorRaw * (1.08 - 0.08 * meteorRaw);
  const meteorX = interpolate(meteorEased, [0, 1], [280, 1085], CLAMP);
  const meteorY =
    interpolate(meteorEased, [0, 1], [48, 168], CLAMP) -
    Math.sin(meteorEased * Math.PI) * 20;
  const meteorOpacity =
    smoothStep(sec, meteorStart, meteorStart + 0.32) *
    (1 - smoothStep(sec, meteorEnd - 0.28, meteorEnd + 0.06));
  if (meteorOpacity <= 0.01) return null;

  const tailX = meteorX - 165;
  const tailY = meteorY - 32;
  const tailCtrlX = meteorX - 80;
  const tailCtrlY = meteorY - 22;

  return (
    <AbsoluteFill style={{ zIndex: 3, pointerEvents: "none" }}>
      <svg width={1280} height={240} viewBox="0 0 1280 240">
        <defs>
          <linearGradient id="v2NaturalMeteorTail" x1="0" y1="0" x2="1" y2="0.22">
            <stop offset="0%" stopColor="#FFF8E7" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFF0D0" stopOpacity="0.32" />
            <stop offset="82%" stopColor="#FFF8E7" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
          </linearGradient>
          <radialGradient id="v2NaturalMeteorHead" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="38%" stopColor="#FFF0D0" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#FFC83D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={meteorOpacity}>
          <path
            d={`M ${tailX} ${tailY} Q ${tailCtrlX} ${tailCtrlY} ${meteorX} ${meteorY}`}
            fill="none"
            stroke="url(#v2NaturalMeteorTail)"
            strokeWidth={5.2}
            strokeLinecap="round"
          />
          <path
            d={`M ${tailX + 54} ${tailY + 10} Q ${tailCtrlX + 24} ${tailCtrlY + 5} ${meteorX} ${meteorY}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.92}
          />
          <circle
            cx={meteorX}
            cy={meteorY}
            r={13}
            fill="url(#v2NaturalMeteorHead)"
          />
          <path
            d={`M ${meteorX} ${meteorY - 9} Q ${meteorX} ${meteorY} ${meteorX + 9} ${meteorY} Q ${meteorX} ${meteorY} ${meteorX} ${meteorY + 9} Q ${meteorX} ${meteorY} ${meteorX - 9} ${meteorY} Q ${meteorX} ${meteorY} ${meteorX} ${meteorY - 9} Z`}
            fill="#FFFFFF"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * L024–L026 从舞台顶棚用两根细绳吊下来的墨绿木框黑板（基于通用 <HangingRig />）
 */
const HangingChalkboard: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L024_START_SEC + 0.02 || sec > L027_START_SEC + 0.05) return null;

  const vis = sampleWindow(
    sec,
    L024_START_SEC + 0.06,
    L024_START_SEC + 0.82,
    L027_START_SEC - 0.65,
    L027_START_SEC - 0.05,
  );
  if (vis <= 0.01) return null;

  const gentleSwing = Math.sin((sec - L024_START_SEC) * 1.15) * 0.9 * vis;

  return (
    <HangingRig
      visibility={vis}
      ropeXs={[658, 850]}
      attachY={198}
      swingDeg={gentleSwing}
      pivotX={754}
    >
      {/* 黑板硬偏移投影 */}
      <rect
        x={596}
        y={204}
        width={326}
        height={218}
        rx={10}
        fill={POP_PALETTE.ink}
        opacity={0.55}
      />

          {/* 暖木黑板外框 */}
          <rect
            x={590}
            y={198}
            width={326}
            height={218}
            rx={10}
            fill="#C28A52"
            stroke={POP_PALETTE.ink}
            strokeWidth={4.2}
          />

          {/* 墨绿黑板书写面 */}
          <rect
            x={604}
            y={212}
            width={298}
            height={186}
            rx={4}
            fill="#1F3B32"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.8}
          />

          {/* 极淡的粉笔擦痕底纹 */}
          <path
            d="M 624 250 Q 684 238 745 254 M 768 358 Q 825 350 874 362"
            fill="none"
            stroke="#F4F1E6"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.05}
          />

          {/* 1. 黑板左侧：偏小的「潦草粉笔大 Clawd（自己）」 */}
          <g transform="translate(664, 326) rotate(-2.2) scale(0.76)">
            <path
              d="M -42 -26 L 40 -29 L 44 19 L -39 22 Z"
              fill="#E8A98E"
              opacity={0.18}
            />
            <path
              d="M -46 -25 Q -2 -29 44 -27 M 41 -30 Q 44 -4 43 22 M 45 19 Q 2 22 -43 21 M -41 24 Q -43 -2 -42 -28"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <path
              d="M -42 -5 L -54 -3 L -53 9 L -41 8 M 42 -6 L 55 -8 L 53 6 L 43 6"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.0}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M -20 -13 L -19 2 M 18 -15 L 17 1"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={4.6}
              strokeLinecap="round"
            />
            <path
              d="M -31 21 L -33 37 M -17 21 L -15 36 M 16 20 L 18 37 M 30 20 L 32 36"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            {/* 黄色潦草 me! 标注 */}
            <path
              d="M -36 -54 Q -24 -42 -16 -34 M -22 -35 L -15 -33 L -16 -41"
              fill="none"
              stroke={POP_PALETTE.yellow}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.9}
            />
            <text
              x={-54}
              y={-56}
              fill={POP_PALETTE.yellow}
              fontSize={18}
              fontWeight={700}
              fontFamily={TERMINAL_MONO_FONT}
              transform="rotate(-8, -54, -56)"
            >
              me!
            </text>
          </g>

          {/* 中间极淡的粉笔竖虚线分隔（左：我，右：成堆的 3 个小 Clawd 草图） */}
          <line
            x1={718}
            y1={232}
            x2={714}
            y2={376}
            stroke="#F4F1E6"
            strokeWidth={1.6}
            strokeDasharray="5 7"
            opacity={0.22}
          />

          {/* 2. 黑板右侧成堆排布的 3 个各不相同的小 Clawd 粉笔草图（各带不同颜色帽子） */}
          {/* 小草图 #1 (all)：中偏上，略扁宽、歪向右 + 薄荷青粉笔贝雷帽 */}
          <g transform="translate(768, 268) rotate(4.5)">
            <path
              d="M -23 -12 Q 0 -16 24 -11 M 22 -14 Q 25 -1 21 11 M 24 9 Q 0 13 -22 10 M -20 12 Q -24 -1 -21 -14"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <path
              d="M -22 -2 L -29 -1 L -28 5 L -21 4 M 22 -3 L 29 -4 L 28 3 L 22 3"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.1}
              strokeLinecap="round"
            />
            <path
              d="M -9 -6 L -9 1 M 9 -7 L 10 1"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.0}
              strokeLinecap="round"
            />
            <path
              d="M -14 10 L -16 19 M -5 10 L -5 19 M 6 10 L 7 19 M 15 10 L 17 18"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            {/* 薄荷青潦草粉笔贝雷帽 */}
            <path
              d="M -17 -14 C -19 -23, 2 -26, 18 -17 C 14 -12, -14 -11, -17 -14 Z"
              fill={POP_PALETTE.mint}
              fillOpacity={0.35}
              stroke={POP_PALETTE.mint}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            <path
              d="M -1 -23 L 3 -28"
              stroke={POP_PALETTE.mint}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </g>

          {/* 小草图 #2 (you)：中偏下，略瘦高、歪向左、两眼一高一低 + 蛋黄粉笔鸭舌帽 */}
          <g transform="translate(788, 344) rotate(-5.5)">
            <path
              d="M -19 -17 Q 1 -19 19 -16 M 18 -18 Q 20 0 17 14 M 19 12 Q 0 16 -19 13 M -17 15 Q -19 -2 -18 -18"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <path
              d="M -18 -2 L -25 1 L -24 7 L -17 6 M 18 -3 L 25 -1 L 24 6 L 18 5"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.1}
              strokeLinecap="round"
            />
            {/* 一高一低的潦草眼睛 */}
            <path
              d="M -8 -9 L -7 -1 M 7 -5 L 7 2"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.0}
              strokeLinecap="round"
            />
            <path
              d="M -12 13 L -11 22 M -4 13 L -5 22 M 5 13 L 6 22 M 13 12 L 14 21"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            {/* 蛋黄潦草粉笔鸭舌帽 */}
            <path
              d="M -14 -17 C -14 -27, 13 -27, 14 -17 Z"
              fill={POP_PALETTE.yellow}
              fillOpacity={0.35}
              stroke={POP_PALETTE.yellow}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            <path
              d="M -15 -17 L 23 -16"
              stroke={POP_PALETTE.yellow}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </g>

          {/* 小草图 #3 (guys)：最右边偏中，方正微斜、外八短腿 + 泡泡糖粉粉笔渔夫帽（教鞭末端堪堪指到） */}
          <g transform="translate(854, 302) rotate(2.5)">
            <path
              d="M -21 -14 Q 0 -17 21 -13 M 20 -15 Q 22 -1 20 13 M 22 11 Q 1 14 -21 12 M -20 14 Q -21 -2 -20 -15"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <path
              d="M -20 -3 L -27 -5 L -27 3 L -20 4 M 20 -2 L 27 -4 L 26 4 L 20 4"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.1}
              strokeLinecap="round"
            />
            <path
              d="M -8 -7 L -9 0 M 8 -7 L 9 0"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={3.0}
              strokeLinecap="round"
            />
            <path
              d="M -14 12 L -19 20 M -5 12 L -6 20 M 6 12 L 7 20 M 14 12 L 19 20"
              fill="none"
              stroke="#F4F1E6"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            {/* 泡泡糖粉潦草粉笔渔夫帽 */}
            <path
              d="M -13 -15 L -10 -25 L 10 -25 L 13 -15 Z"
              fill={POP_PALETTE.pink}
              fillOpacity={0.35}
              stroke={POP_PALETTE.pink}
              strokeWidth={2.3}
              strokeLinejoin="round"
            />
            <path
              d="M -20 -14 Q 0 -11 20 -14"
              fill="none"
              stroke={POP_PALETTE.pink}
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          </g>

          {/* 黑板底沿粉笔槽 + 白粉笔 + 小板擦 */}
          <rect
            x={610}
            y={400}
            width={286}
            height={9}
            rx={3}
            fill="#9E6D3B"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          <rect
            x={808}
            y={393}
            width={32}
            height={7}
            rx={2}
            fill="#F4F1E6"
            stroke={POP_PALETTE.ink}
            strokeWidth={1.8}
          />
          <rect
            x={850}
            y={390}
            width={28}
            height={10}
            rx={2}
            fill={POP_PALETTE.pink}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
          />
    </HangingRig>
  );
};

/**
 * L027 Just so predictable：舞台上方扁平极客终端 Decoder-only Next-Token 预测流与 Softmax Top-3 概率条（基于通用 <TerminalCard />）
 */
const NextTokenPredictPanel: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L027_START_SEC - 0.08 || sec > L027_END_SEC + 0.05) return null;

  const vis = sampleWindow(
    sec,
    L027_START_SEC - 0.04,
    L027_START_SEC + 0.34,
    L027_END_SEC - 0.42,
    L027_END_SEC,
  );
  if (vis <= 0.01) return null;

  // Softmax 概率在 104.15s → 105.35s 实时跳动收敛，105.386s 命中锁死
  const calcT = smoothStep(sec, L027_START_SEC + 0.45, L027_PREDICT_HIT_SEC - 0.04);
  const sampled = sec >= L027_PREDICT_HIT_SEC;
  const sampleSnap = sampled
    ? snapPop((sec - L027_PREDICT_HIT_SEC) / 0.22)
    : 0;
  const starBurst = pulseSin(sec, L027_PREDICT_HIT_SEC, 0.24);

  const p1 = sampled ? 99.4 : 61.2 + calcT * 38.2;
  const p2 = sampled ? 0.4 : 26.5 - calcT * 26.1;
  const p3 = sampled ? 0.2 : 12.3 - calcT * 12.1;

  const contextTokens: readonly { label: string; accent: string; x: number; w: number }[] = [
    { label: "All", accent: "#6C758C", x: 26, w: 66 },
    { label: "you", accent: "#6C758C", x: 100, w: 66 },
    { label: "guys", accent: "#6C758C", x: 174, w: 74 },
    { label: "are", accent: "#6C758C", x: 256, w: 64 },
    { label: "same", accent: POP_PALETTE.pink, x: 328, w: 78 },
    { label: "Just", accent: POP_PALETTE.mint, x: 414, w: 74 },
    { label: "so", accent: POP_PALETTE.mint, x: 496, w: 56 },
  ];

  const cursorOn = Math.floor(sec * 5) % 2 === 0;

  return (
    <TerminalCard
      visibility={vis}
      command="decoder-only · next_token_logits()"
      statusText={`temp=0.0 · ${sampled ? "✓ sampled" : "predicting..."}`}
    >
      {/* Token 序列行 + 轻量 Decoder Attention 弧线 */}
      <svg
        width={754}
        height={78}
        viewBox="0 0 754 78"
        style={{ display: "block", overflow: "visible" }}
      >
        {[
          { fromX: 367, color: POP_PALETTE.pink, op: 0.42 },
          { fromX: 451, color: POP_PALETTE.mint, op: 0.56 },
          { fromX: 524, color: POP_PALETTE.yellow, op: 0.72 },
        ].map((arc, idx) => (
          <path
            key={idx}
            d={`M ${arc.fromX} 32 Q ${(arc.fromX + 648) / 2} ${6 - idx * 4} 648 30`}
            fill="none"
            stroke={arc.color}
            strokeWidth={1.6}
            strokeDasharray="4 4"
            opacity={arc.op * (0.4 + 0.6 * calcT)}
          />
        ))}

        {contextTokens.map((tk) => (
          <g key={tk.label} transform={`translate(${tk.x}, 32)`}>
            <rect
              x={0}
              y={0}
              width={tk.w}
              height={34}
              rx={6}
              fill="rgba(255, 240, 208, 0.06)"
              stroke="rgba(255, 240, 208, 0.22)"
              strokeWidth={1.3}
            />
            <rect x={0} y={0} width={tk.w} height={3.5} rx={1.5} fill={tk.accent} />
            <text
              x={tk.w / 2}
              y={22}
              textAnchor="middle"
              fill={POP_PALETTE.cream}
              fontSize={14}
              fontFamily={TERMINAL_MONO_FONT}
            >
              {tk.label}
            </text>
          </g>
        ))}

        {!sampled ? (
          <g transform="translate(562, 32)">
            <rect
              x={0}
              y={0}
              width={166}
              height={34}
              rx={6}
              fill="rgba(255, 200, 61, 0.1)"
              stroke={POP_PALETTE.yellow}
              strokeWidth={1.8}
              strokeDasharray="5 4"
            />
            <text
              x={83}
              y={22}
              textAnchor="middle"
              fill={POP_PALETTE.yellow}
              fontSize={14}
              fontWeight={700}
              fontFamily={TERMINAL_MONO_FONT}
            >
              {cursorOn ? "[ █ ]" : "[   ]"}
            </text>
          </g>
        ) : (
          <g
            transform={`translate(645, 49) scale(${0.65 + 0.35 * sampleSnap}) translate(-83, -17)`}
          >
            <rect x={3} y={4} width={166} height={36} rx={8} fill={POP_PALETTE.ink} />
            <rect
              x={0}
              y={0}
              width={166}
              height={36}
              rx={8}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.5}
            />
            <text
              x={83}
              y={23}
              textAnchor="middle"
              fill={POP_PALETTE.ink}
              fontSize={15}
              fontWeight={800}
              fontFamily={TERMINAL_MONO_FONT}
            >
              predictable
            </text>
            <PopSparkleBurst
              opacity={starBurst}
              stars={[
                { x: -12, y: -8, r: 9, color: POP_PALETTE.cream },
                { x: 176, y: -6, r: 10, color: POP_PALETTE.mint },
                { x: 174, y: 38, r: 7, color: POP_PALETTE.pink },
              ]}
            />
          </g>
        )}
      </svg>

      {/* Softmax Top-3 概率候选条 */}
      <div
        style={{
          marginTop: 8,
          paddingTop: 9,
          borderTop: "1px solid rgba(255, 240, 208, 0.12)",
          display: "flex",
          flexDirection: "column",
          gap: 5,
        }}
      >
        {[
          {
            word: "predictable",
            prob: p1,
            barColor: sampled ? POP_PALETTE.lime : POP_PALETTE.yellow,
            highlight: true,
          },
          {
            word: "reliable",
            prob: p2,
            barColor: "rgba(255, 240, 208, 0.35)",
            highlight: false,
          },
          {
            word: "adorable",
            prob: p3,
            barColor: "rgba(255, 240, 208, 0.28)",
            highlight: false,
          },
        ].map((row) => (
          <div
            key={row.word}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              color: row.highlight
                ? POP_PALETTE.cream
                : "rgba(255, 240, 208, 0.48)",
            }}
          >
            <span
              style={{
                width: 112,
                fontWeight: row.highlight ? 700 : 400,
                color:
                  row.highlight && sampled
                    ? POP_PALETTE.lime
                    : row.highlight
                      ? POP_PALETTE.yellow
                      : "rgba(255, 240, 208, 0.5)",
              }}
            >
              {row.highlight ? "▸ " : "  "}
              {row.word}
            </span>
            <div
              style={{
                flex: 1,
                height: 9,
                background: "rgba(255, 240, 208, 0.08)",
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(1, row.prob)}%`,
                  height: "100%",
                  background: row.barColor,
                  borderRadius: 4,
                }}
              />
            </div>
            <span
              style={{
                width: 54,
                textAlign: "right",
                fontVariantNumeric: "tabular-nums",
                fontWeight: row.highlight ? 700 : 400,
              }}
            >
              {row.prob.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </TerminalCard>
  );
};

export interface Verse2StarryPredictPerformanceProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
}

/**
 * L024–L027 协同表演总成：
 * - 顶部星空舞台吊景 + 流星（L024–L026）
 * - 大 Clawd 胸前波普小领带（L025–L026）
 * - 顶部 Decoder-only Next-Token 预测面板（L027）
 * - 4 只常驻小 Clawd（无缝接管 L023 末尾站位，含 #3 分心追流星、L025 同步模仿、L026 同款微气泡、L027 仰头等 token）
 */
export const Verse2StarryPredictPerformance: React.FC<
  Verse2StarryPredictPerformanceProps
> = ({ sec, rhythm }) => {
  if (sec < L024_START_SEC || sec > L027_END_SEC + 0.05) return null;

  // L024 开头 4 只小 Clawd 从原派对位平滑移到舞台两侧坐上背后小凳子（#2/#3 紧靠 #1/#4 后排略有重叠）
  const seatMoveT = smoothStep(sec, L024_START_SEC + 0.04, L024_START_SEC + 0.76);
  const stoolOpacity = smoothStep(sec, L024_START_SEC + 0.22, L024_START_SEC + 0.72);

  // L026 四只小 Clawd 头顶冒出的同款微气泡（在 are the same 101.55s–103.30s 期间弹出）
  const sameBubbleEnter = smoothStep(sec, L026_SAME_START_SEC, L026_SAME_START_SEC + 0.24);
  const sameBubbleExit = 1 - smoothStep(sec, L026_SAME_END_SEC - 0.25, L026_SAME_END_SEC + 0.08);
  const sameBubbleVis =
    sec >= L026_SAME_START_SEC - 0.02 && sec < L027_START_SEC
      ? sameBubbleEnter * sameBubbleExit
      : 0;
  const sameYesHit = sec >= L026_SAME_START_SEC + 0.15;

  return (
    <>
      {/* 1. 舞台上方深空纯粹自然划过的流星（对齐 90.268s → 93.667s，供 #3 走神追看） */}
      <NaturalMeteorOverlay sec={sec} />

      {/* 2. L024–L026 从顶棚吊下来的墨绿木框黑板（含潦草粉笔手绘 Clawd） */}
      <HangingChalkboard sec={sec} />

      {/* 3. L027 顶部 Decoder-only Next-Token 预测终端 */}
      <NextTokenPredictPanel sec={sec} />

      {/* 4. 四只常驻小 Clawd（基于通用 MINI_CLAWD_ROSTER 与 <MiniClawdSlot />） */}
      {MINI_CLAWD_ROSTER.map((spec) => {
        const curX = interpolate(seatMoveT, [0, 1], [spec.partyX, spec.seatX], CLAMP);
        const curBottom = interpolate(
          seatMoveT,
          [0, 1],
          [MINI_CLAWD_STANDARD_BOTTOM, spec.seatBottom],
          CLAMP,
        );
        const curScale = interpolate(seatMoveT, [0, 1], [1, spec.seatScale], CLAMP);

        const baseIdle = resolveClawdPose({
          action: "idle",
          rhythm,
          timeSec: sec < L025_START_SEC ? sec + spec.seatX * 0.0005 : sec,
        });

        const isLeftGroup = spec.isLeftGroup;
        const lookUpTowardMainX = isLeftGroup ? 0.65 : -0.68;
        const lookUpTowardMainY = -0.5;
        const leanBackTowardMainDeg = isLeftGroup ? -3.2 : 3.2;
        const microSway = baseIdle.torsoTiltDeg * 0.06;

        let lookX = lookUpTowardMainX;
        let lookY = lookUpTowardMainY;
        let tiltDeg = microSway + leanBackTowardMainDeg;
        let eyes: ClawdEyes = "normal";
        let armRaise = 0;
        let hopY = 0;
        let starGazeSparkle = 0;

        if (sec < L025_START_SEC) {
          // L024: 坐在小凳子上轻柔仰面听大 Clawd 说话；后排右侧 #3 分心一路仰望追看流星！
          if (spec.id === "mini-3") {
            const distract = sampleWindow(
              sec,
              91.32,
              91.85,
              L024_METEOR_END_SEC + 0.18,
              94.38,
            );
            const meteorTrack = clamp01(
              (sec - 91.32) / (L024_METEOR_END_SEC - 91.32),
            );
            const gazeX = interpolate(meteorTrack, [0, 1], [-0.28, 0.85], CLAMP);
            const gazeTilt = interpolate(meteorTrack, [0, 1], [2.8, -3.6], CLAMP);
            lookX = lookUpTowardMainX * (1 - distract) + gazeX * distract;
            lookY = lookUpTowardMainY * (1 - distract) + -0.88 * distract;
            tiltDeg =
              microSway +
              leanBackTowardMainDeg * (1 - distract) +
              gazeTilt * distract;
            starGazeSparkle = distract;
          } else {
            tiltDeg = microSway + leanBackTowardMainDeg;
          }
        } else if (sec < L026_START_SEC) {
          tiltDeg = microSway + leanBackTowardMainDeg;
          lookX = lookUpTowardMainX;
          lookY = -0.46;
          eyes = "normal";
        } else if (sec < L027_START_SEC) {
          tiltDeg = microSway + leanBackTowardMainDeg * 0.7;
          lookX = lookUpTowardMainX * 0.85;
          lookY = -0.42;
          eyes = sameYesHit ? "happy" : "normal";
        } else {
          const exitRelax = 1 - smoothStep(sec, L027_END_SEC - 0.45, L027_END_SEC);
          lookX = isLeftGroup ? 0.28 : -0.28;
          lookY = -0.72 * exitRelax;
          tiltDeg = microSway;
          if (sec >= L027_PREDICT_HIT_SEC) {
            eyes = sec < L027_END_SEC - 0.3 ? "happy" : "normal";
            armRaise = 1.15 * exitRelax;
            hopY = -14 * pulseSin(sec, L027_PREDICT_HIT_SEC, 0.22);
          }
        }

        const sitLift = seatMoveT * 1.1;
        const sitArmDrop = seatMoveT * 0.65;
        const pose: ClawdPose = {
          ...baseIdle,
          bodyOffsetY: baseIdle.bodyOffsetY * 0.14 + seatMoveT * 0.2,
          torsoTiltDeg: tiltDeg,
          legLifts: [sitLift, sitLift, sitLift, sitLift],
          leftArmExtend: baseIdle.leftArmExtend + armRaise * 0.28,
          leftArmOffsetY: baseIdle.leftArmOffsetY * 0.14 + sitArmDrop - armRaise * 1.1,
          rightArmExtend: baseIdle.rightArmExtend + armRaise * 0.28,
          rightArmOffsetY: baseIdle.rightArmOffsetY * 0.14 + sitArmDrop - armRaise * 1.1,
        };

        const overhead = (
          <>
            {starGazeSparkle > 0.08 && (
              <svg
                width={26}
                height={26}
                viewBox="0 0 26 26"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: -32,
                  transform: `translateX(14px) scale(${0.7 + 0.3 * starGazeSparkle})`,
                  opacity: starGazeSparkle * 0.92,
                  zIndex: 2,
                }}
              >
                <PopStar4
                  cx={13}
                  cy={13}
                  r={11}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2}
                />
              </svg>
            )}
            <PopSpeechBubble
              text={sameYesHit ? "yup!" : "hmm..."}
              visibility={sameBubbleVis}
            />
          </>
        );

        return (
          <MiniClawdSlot
            key={spec.id}
            member={spec}
            x={curX}
            y={hopY}
            bottom={curBottom}
            scale={curScale}
            zIndex={spec.seatZIndex}
            stoolOpacity={stoolOpacity}
            pose={pose}
            eyes={eyes}
            lookOffset={{ x: lookX, y: lookY }}
            rhythm={rhythm}
            overhead={overhead}
          />
        );
      })}
    </>
  );
};
