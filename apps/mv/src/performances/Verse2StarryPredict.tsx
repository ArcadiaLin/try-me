import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import { MINI_CLAWD_BOTTOM, MINI_CLAWD_WIDTH } from "./ChorusCowork";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MONO_FONT =
  '"Cascadia Mono", "JetBrains Mono", Consolas, "Yu Gothic UI", "Microsoft YaHei", monospace';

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
export const L027_START_SEC = 103.724;
/** L027 `predictable` 落槽命中重拍（军鼓+鼓掌 105.386s） */
export const L027_PREDICT_HIT_SEC = 105.386;
export const L027_END_SEC = 108.03;

function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

function snapPop(t: number): number {
  const c = clamp01(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  return 1 + Math.sin(c * Math.PI) * 0.16 * (1 - c * 0.4) - (1 - c) ** 3;
}

/** 4 只常驻小 Clawd 的基础身份与站位（无缝承接 L023 末尾） */
const MINI_BAND_SPECS: readonly {
  id: string;
  homeX: number;
  hat: "beret" | "cap" | "bucket" | "tophat";
  badgeColor: string;
  isStarGazer?: boolean;
}[] = [
  { id: "v2-mini-1-beret", homeX: -388, hat: "beret", badgeColor: POP_PALETTE.mint },
  { id: "v2-mini-2-cap", homeX: -215, hat: "cap", badgeColor: POP_PALETTE.yellow },
  {
    id: "v2-mini-3-bucket",
    homeX: 215,
    hat: "bucket",
    badgeColor: POP_PALETTE.pink,
    isStarGazer: true,
  },
  { id: "v2-mini-4-tophat", homeX: 385, hat: "tophat", badgeColor: POP_PALETTE.cream },
];

/**
 * L024–L027 主角舞台定位（全程稳居舞台正中央，L027 命中轻弹；L025 深呼吸仅由上半身方块微膨胀表现，不拉高下肢）
 */
export function resolveVerse2StarryPlacement(sec: number): ClawdStagePlacement {
  // L027 predictable 落槽重拍轻弹一下
  const predictHop = -12 * pulseSin(sec, L027_PREDICT_HIT_SEC, 0.22);

  return {
    x: 0,
    y: predictHop,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/** 计算 L025–L026 绑定在 Clawd 前胸锚点的棕+灰商务领带状态 */
function resolveChestTieState(sec: number): ClawdActorState["chestTie"] {
  if (sec < L025_START_SEC + 0.04 || sec > L027_START_SEC - 0.1) {
    return undefined;
  }
  const enterT = smoothStep(sec, L025_START_SEC + 0.08, L025_START_SEC + 0.56);
  const exitT = 1 - smoothStep(sec, L027_START_SEC - 0.78, L027_START_SEC - 0.22);
  const vis = enterT * exitT;
  if (vis <= 0.01) return undefined;

  const knotBounce = 1 + 0.08 * pulseSin(sec, L025_START_SEC + 0.54, 0.24);
  return {
    opacity: clamp01(vis * 1.5),
    flyX: (1 - enterT) * 9.5 + (1 - exitT) * 10.0,
    flyY: -(1 - enterT) * 2.2 - (1 - exitT) * 1.4,
    flyRot: (1 - enterT) * 26 - (1 - exitT) * 22,
    scale: knotBounce,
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

  // --- L024 聞いてほしいの (90.25s – 94.645s): 轻柔环顾 4 只小 Clawd ---
  if (sec < L025_START_SEC) {
    // 先慢慢看左边 (#1, #2)，再温柔扫向右边 (#3, #4)，最后缓缓回中
    const panLeft =
      smoothStep(sec, 90.85, 91.65) * (1 - smoothStep(sec, 92.15, 92.85));
    const panRight =
      smoothStep(sec, 92.35, 93.15) * (1 - smoothStep(sec, 93.85, 94.55));
    const gentleLookX = (panRight - panLeft) * 0.82;
    const gentleTilt = (panRight - panLeft) * 3.0;
    const gentleBreath = Math.sin((sec - L024_START_SEC) * Math.PI * 0.9) * 0.25;

    // 轻柔抬起一点点前爪，像轻轻招呼大家“听我说呀”
    const inviteLift =
      smoothStep(sec, 90.65, 91.35) * (1 - smoothStep(sec, 93.75, 94.45));

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.25 + gentleBreath,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.2 + gentleTilt,
      leftArmExtend: baseIdle.leftArmExtend + inviteLift * 0.14,
      leftArmOffsetY: baseIdle.leftArmOffsetY - inviteLift * 0.35,
      rightArmExtend: baseIdle.rightArmExtend + inviteLift * 0.14,
      rightArmOffsetY: baseIdle.rightArmOffsetY - inviteLift * 0.35,
    };

    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: { x: gentleLookX, y: -0.05 },
    };
  }

  // --- L025 私のこと (94.645s – 99.120s): 系领带 → 上半身方块略微加竖加宽深吸一口气、安详闭眼（四条下肢稳稳不动） ---
  if (sec < L026_START_SEC) {
    // 94.75s–95.60s 双爪轻收整理胸前领带
    const adjustTie =
      smoothStep(sec, 94.82, 95.18) * (1 - smoothStep(sec, 95.36, 95.72));
    // 95.65s–97.55s 缓缓深吸一口气：仅上半身方块围绕底边中心微微加宽 (+5.5%) 加竖 (+8.5%)
    const inhale =
      smoothStep(sec, 95.65, 97.45) * (1 - 0.22 * smoothStep(sec, 98.35, 99.1));
    const eyesClosed = sec >= 95.62;

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.12,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.12,
      torsoScaleX: 1 + inhale * 0.055,
      torsoScaleY: 1 + inhale * 0.085,
      // 整理领带时前爪微微内收；深吸气时双爪柔和微张挺胸
      leftArmExtend: baseIdle.leftArmExtend - adjustTie * 0.28 + inhale * 0.16,
      rightArmExtend: baseIdle.rightArmExtend - adjustTie * 0.28 + inhale * 0.16,
      leftArmOffsetY: baseIdle.leftArmOffsetY + adjustTie * 0.45 - inhale * 0.18,
      rightArmOffsetY: baseIdle.rightArmOffsetY + adjustTie * 0.45 - inhale * 0.18,
    };

    return {
      ...base,
      action: "idle",
      eyes: eyesClosed ? "closed" : "normal",
      pose,
      chestTie: resolveChestTieState(sec),
      lookOffset: { x: 0, y: adjustTie * 0.35 - inhale * 0.12 },
    };
  }

  // --- L026 All you guys are the same, oh (99.126s – 103.680s): 睁眼扫视吐槽 + oh 无奈摊爪 ---
  if (sec < L027_START_SEC) {
    const scanLeft =
      smoothStep(sec, 99.38, 99.78) * (1 - smoothStep(sec, 100.55, 100.92));
    const scanRight =
      smoothStep(sec, 100.75, 101.15) * (1 - smoothStep(sec, 101.95, 102.32));
    const sighOh =
      smoothStep(sec, 102.35, 102.75) * (1 - smoothStep(sec, 103.35, 103.68));
    // 句首 0.35s 柔和吐气收拢上半身微膨胀
    const exhaleTail = 1 - smoothStep(sec, L026_START_SEC, L026_START_SEC + 0.38);

    const lookX = (scanRight - scanLeft) * 0.85;
    const tiltDeg = (scanRight - scanLeft) * 4.2;

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetY: baseIdle.bodyOffsetY * 0.3 + sighOh * 0.9,
      torsoTiltDeg: baseIdle.torsoTiltDeg * 0.25 + tiltDeg,
      torsoScaleX: 1 + exhaleTail * 0.043,
      torsoScaleY: 1 + exhaleTail * 0.066,
      // 看左边时左爪轻指、看右边时右爪轻指，oh 时双爪向两侧无奈微摊
      leftArmExtend: baseIdle.leftArmExtend + scanLeft * 0.45 + sighOh * 0.38,
      leftArmOffsetY: baseIdle.leftArmOffsetY - scanLeft * 0.65 - sighOh * 0.2,
      rightArmExtend: baseIdle.rightArmExtend + scanRight * 0.45 + sighOh * 0.38,
      rightArmOffsetY: baseIdle.rightArmOffsetY - scanRight * 0.65 - sighOh * 0.2,
    };

    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      chestTie: resolveChestTieState(sec),
      lookOffset: { x: lookX, y: sighOh * 0.12 },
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
 * 舞台顶部夜空布景（L024–L026，90.25s → 103.65s）
 * - 最底层是一块宽大的深靛蓝夜空背景板（无金属工程吊杆）
 * - 板上用细棉绳垂吊着 1 块手工弯月木板 + 3 颗错落糖果色涂漆星星木板，随节拍极轻柔摆动
 * - 流星（对齐 90.268s → 93.667s 下行合成器音效）则是完全自然轻盈的真实流星光迹，与手作吊饰形成浪漫反差
 */
const StarryStageBackdrop: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L024_START_SEC || sec > L027_START_SEC + 0.05) return null;

  // 轻柔落位与 L026 句尾柔和上收
  const enterT = smoothStep(sec, L024_START_SEC + 0.04, L024_START_SEC + 0.78);
  const exitT = 1 - smoothStep(sec, L027_START_SEC - 0.62, L027_START_SEC - 0.04);
  const vis = enterT * exitT;
  if (vis <= 0.005) return null;

  const dropY = interpolate(vis, [0, 1], [-245, 0], CLAMP);

  // 自然流星运动：对齐 90.268s → 93.667s 下行合成器音效，无黑描边、轻盈自然划过
  const meteorStart = L024_VOCAL_SEC + 0.08;
  const meteorEnd = L024_METEOR_END_SEC;
  const meteorRaw = clamp01((sec - meteorStart) / (meteorEnd - meteorStart));
  const meteorVisible = sec >= meteorStart && sec <= meteorEnd + 0.25;
  const meteorEased = meteorRaw * (1.08 - 0.08 * meteorRaw);
  const meteorX = interpolate(meteorEased, [0, 1], [238, 1036], CLAMP);
  const meteorY =
    interpolate(meteorEased, [0, 1], [46, 174], CLAMP) -
    Math.sin(meteorEased * Math.PI) * 18;
  const meteorOpacity =
    smoothStep(sec, meteorStart, meteorStart + 0.32) *
    (1 - smoothStep(sec, meteorEnd - 0.28, meteorEnd + 0.06));

  // 自然流星的柔长尾迹（沿轨迹反方向渐隐）
  const tailX = meteorX - 155;
  const tailY = meteorY - 30;
  const tailCtrlX = meteorX - 76;
  const tailCtrlY = meteorY - 21;

  // 大夜空板轮廓路径（宽 960px，顶部贴齐画幅上沿附近，底边呈舒展微弧，零工程构件）
  const boardPath =
    "M 172 14 L 1108 14 Q 1120 14 1120 26 L 1120 192 Q 980 218 840 198 Q 700 178 640 194 Q 540 218 410 196 Q 280 176 160 196 L 160 26 Q 160 14 172 14 Z";

  // 3 颗细绳垂吊的涂漆星星木板
  const hangingStars: readonly {
    id: string;
    x: number;
    y: number;
    scale: number;
    fill: string;
    woodEdge: string;
    phase: number;
    speed: number;
    amp: number;
  }[] = [
    {
      id: "star-1",
      x: 492,
      y: 92,
      scale: 0.96,
      fill: POP_PALETTE.cream,
      woodEdge: "#C59E6E",
      phase: 1.1,
      speed: 1.35,
      amp: 4.0,
    },
    {
      id: "star-2",
      x: 752,
      y: 138,
      scale: 0.88,
      fill: POP_PALETTE.mint,
      woodEdge: "#B58D5E",
      phase: 2.4,
      speed: 1.18,
      amp: 3.6,
    },
    {
      id: "star-3",
      x: 966,
      y: 96,
      scale: 0.92,
      fill: POP_PALETTE.pink,
      woodEdge: "#C59E6E",
      phase: 0.5,
      speed: 1.42,
      amp: 4.2,
    },
  ];

  // 手工锯切五角星木板路径（中心 0,0，外径 24，内径 11）
  const starBoardPath =
    "M 0 -24 L 6.5 -9 L 23 -7.5 L 10.5 3.5 L 14 20 L 0 11.5 L -14 20 L -10.5 3.5 L -23 -7.5 L -6.5 -9 Z";

  // 极克制的针尖远景星点，烘托夜空大板的深邃感
  const tinyDots: readonly [number, number, number][] = [
    [224, 58, 1.5],
    [388, 52, 1.4],
    [422, 148, 1.6],
    [594, 62, 1.5],
    [648, 128, 1.3],
    [844, 60, 1.6],
    [882, 152, 1.4],
    [1048, 66, 1.5],
    [1066, 144, 1.3],
  ];

  const moonSwing = Math.sin(sec * 1.12) * 3.0;

  return (
    <AbsoluteFill style={{ zIndex: 7, pointerEvents: "none" }}>
      <svg
        width={1280}
        height={260}
        viewBox="0 0 1280 260"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translateY(${dropY}px)`,
          opacity: clamp01(vis * 1.4),
        }}
      >
        <defs>
          <linearGradient id="v2StarSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#161430" />
            <stop offset="60%" stopColor="#211D44" />
            <stop offset="100%" stopColor="#2C2556" />
          </linearGradient>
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
          <clipPath id="v2StarBackdropClip">
            <path d={boardPath} />
          </clipPath>
        </defs>

        {/* 1. 大夜空背景板硬偏移投影 */}
        <path
          d={boardPath}
          transform="translate(6, 7)"
          fill={POP_PALETTE.ink}
          opacity={0.72}
        />

        {/* 2. 大夜空背景板本体（无任何金属工程吊杆） */}
        <path
          d={boardPath}
          fill="url(#v2StarSkyGrad)"
          stroke={POP_PALETTE.ink}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />

        {/* 板内景层 */}
        <g clipPath="url(#v2StarBackdropClip)">
          {/* 极轻的远景针尖小星点 */}
          {tinyDots.map(([dx, dy, dr], idx) => (
            <circle
              key={idx}
              cx={dx}
              cy={dy}
              r={dr}
              fill={POP_PALETTE.cream}
              opacity={0.35 + 0.22 * Math.sin(sec * 2.1 + idx)}
            />
          ))}

          {/* 3. 自然划过的流星（对齐 90.268s → 93.667s，无黑描边、纯粹自然星光） */}
          {meteorVisible && meteorOpacity > 0.01 && (
            <g opacity={meteorOpacity}>
              {/* 外层柔和光尾 */}
              <path
                d={`M ${tailX} ${tailY} Q ${tailCtrlX} ${tailCtrlY} ${meteorX} ${meteorY}`}
                fill="none"
                stroke="url(#v2NaturalMeteorTail)"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              {/* 细亮芯尾 */}
              <path
                d={`M ${tailX + 52} ${tailY + 10} Q ${tailCtrlX + 24} ${tailCtrlY + 5} ${meteorX} ${meteorY}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.8}
                strokeLinecap="round"
                opacity={0.92}
              />
              {/* 自然流星头部微光晕 + 细十字星芒 */}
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
          )}

          {/* 4. 吊着的弯月木板（绕顶边挂点轻柔钟摆） */}
          <g transform={`rotate(${moonSwing}, 296, 14)`}>
            {/* 细棉绳挂线 */}
            <line
              x1={296}
              y1={14}
              x2={296}
              y2={88}
              stroke={POP_PALETTE.cream}
              strokeWidth={1.8}
              opacity={0.78}
            />
            <g transform="translate(296, 114) rotate(-14)">
              {/* 落在夜空板上的偏移投影 */}
              <path
                d="M 13 -22 A 27 27 0 1 0 13 22 A 22 22 0 1 1 13 -22 Z"
                transform="translate(5, 6)"
                fill={POP_PALETTE.ink}
                opacity={0.55}
              />
              {/* 浅暖木板侧边厚度 */}
              <path
                d="M 13 -22 A 27 27 0 1 0 13 22 A 22 22 0 1 1 13 -22 Z"
                transform="translate(3.2, 2.6)"
                fill="#C49A6C"
                stroke={POP_PALETTE.ink}
                strokeWidth={3}
                strokeLinejoin="round"
              />
              {/* 蛋黄涂漆木板正面 */}
              <path
                d="M 13 -22 A 27 27 0 1 0 13 22 A 22 22 0 1 1 13 -22 Z"
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              {/* 细微手工木纹笔触 */}
              <path
                d="M -14 -8 Q -18 0 -13 10"
                fill="none"
                stroke="#D99B1E"
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.65}
              />
              {/* 顶部穿绳小圆孔 */}
              <circle
                cx={4}
                cy={-21}
                r={2.8}
                fill="#211D44"
                stroke={POP_PALETTE.ink}
                strokeWidth={1.6}
              />
            </g>
          </g>

          {/* 5. 吊着的 3 颗涂漆星星木板（各自绕顶边挂点轻柔摆动） */}
          {hangingStars.map((st) => {
            const swing = Math.sin(sec * st.speed + st.phase) * st.amp;
            return (
              <g key={st.id} transform={`rotate(${swing}, ${st.x}, 14)`}>
                {/* 细棉绳挂线 */}
                <line
                  x1={st.x}
                  y1={14}
                  x2={st.x}
                  y2={st.y - 16 * st.scale}
                  stroke={POP_PALETTE.cream}
                  strokeWidth={1.7}
                  opacity={0.76}
                />
                <g transform={`translate(${st.x}, ${st.y}) scale(${st.scale})`}>
                  {/* 夜空板投影 */}
                  <path
                    d={starBoardPath}
                    transform="translate(4.5, 5.5)"
                    fill={POP_PALETTE.ink}
                    opacity={0.5}
                  />
                  {/* 木板侧边厚度 */}
                  <path
                    d={starBoardPath}
                    transform="translate(2.8, 2.4)"
                    fill={st.woodEdge}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2.8}
                    strokeLinejoin="round"
                  />
                  {/* 糖果色涂漆星星木板正面 */}
                  <path
                    d={starBoardPath}
                    fill={st.fill}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                  />
                  {/* 顶部穿绳小孔 */}
                  <circle
                    cx={0}
                    cy={-16}
                    r={2.5}
                    fill="#211D44"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={1.5}
                  />
                </g>
              </g>
            );
          })}
        </g>

        {/* 外轮廓收边，保证大夜空板边界干净利落 */}
        <path
          d={boardPath}
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * L027 Just so predictable：舞台上方扁平极客终端 Decoder-only Next-Token 预测流与 Softmax Top-3 概率条
 * 严格遵守双视觉语言：终端面板扁平克制，唯独命中锁死的 `predictable` 贴纸块采用波普粗描边爆点
 */
const NextTokenPredictPanel: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L027_START_SEC - 0.08 || sec > L027_END_SEC + 0.05) return null;

  const enterT = smoothStep(sec, L027_START_SEC - 0.04, L027_START_SEC + 0.34);
  const exitT = 1 - smoothStep(sec, L027_END_SEC - 0.42, L027_END_SEC);
  const vis = enterT * exitT;
  if (vis <= 0.01) return null;

  const panelY = interpolate(vis, [0, 1], [-22, 0], CLAMP);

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

  // 光标闪烁
  const cursorOn = Math.floor(sec * 5) % 2 === 0;

  return (
    <AbsoluteFill style={{ zIndex: 8, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 28,
          width: 790,
          transform: `translateX(-50%) translateY(${panelY}px)`,
          opacity: vis,
          fontFamily: MONO_FONT,
        }}
      >
        <div
          style={{
            background: "rgba(18, 17, 29, 0.94)",
            border: "1.5px solid rgba(255, 240, 208, 0.24)",
            borderRadius: 10,
            padding: "12px 18px 14px",
            position: "relative",
          }}
        >
          {/* 顶栏状态：克制扁平 TUI */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 12,
              letterSpacing: 0.4,
              color: "rgba(255, 240, 208, 0.62)",
              marginBottom: 10,
            }}
          >
            <span>
              <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>&gt;</span>{" "}
              decoder-only · next_token_logits()
            </span>
            <span style={{ color: POP_PALETTE.mint }}>
              temp=0.0 · {sampled ? "✓ sampled" : "predicting..."}
            </span>
          </div>

          {/* Token 序列行 + 轻量 Decoder Attention 弧线 */}
          <svg
            width={754}
            height={78}
            viewBox="0 0 754 78"
            style={{ display: "block", overflow: "visible" }}
          >
            {/* 轻量因果 Attention 弧线：从前文 token 汇聚到末尾预测槽 */}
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

            {/* 已生成的上下文 Token 块 */}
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
                  fontFamily={MONO_FONT}
                >
                  {tk.label}
                </text>
              </g>
            ))}

            {/* 末尾 Next-Token 待填槽 → 命中后 Snap-Lock 弹出波普贴纸块 `predictable` */}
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
                  fontFamily={MONO_FONT}
                >
                  {cursorOn ? "[ █ ]" : "[   ]"}
                </text>
              </g>
            ) : (
              <g
                transform={`translate(645, 49) scale(${0.65 + 0.35 * sampleSnap}) translate(-83, -17)`}
              >
                {/* 波普硬投影 + 茄紫粗描边贴纸块 */}
                <rect
                  x={3}
                  y={4}
                  width={166}
                  height={36}
                  rx={8}
                  fill={POP_PALETTE.ink}
                />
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
                  fontFamily={MONO_FONT}
                >
                  predictable
                </text>
                {/* 命中瞬间 0.24s 短促四角星芒 */}
                {starBurst > 0.02 && (
                  <g opacity={starBurst}>
                    {[
                      { sx: -12, sy: -8, r: 9, c: POP_PALETTE.cream },
                      { sx: 176, sy: -6, r: 10, c: POP_PALETTE.mint },
                      { sx: 174, sy: 38, r: 7, c: POP_PALETTE.pink },
                    ].map((sp, i) => (
                      <path
                        key={i}
                        d={`M ${sp.sx} ${sp.sy - sp.r} Q ${sp.sx} ${sp.sy} ${sp.sx + sp.r} ${sp.sy} Q ${sp.sx} ${sp.sy} ${sp.sx} ${sp.sy + sp.r} Q ${sp.sx} ${sp.sy} ${sp.sx - sp.r} ${sp.sy} Q ${sp.sx} ${sp.sy} ${sp.sx} ${sp.sy - sp.r} Z`}
                        fill={sp.c}
                      />
                    ))}
                  </g>
                )}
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
        </div>
      </div>
    </AbsoluteFill>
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

  // L026 四只小 Clawd 头顶冒出的同款微气泡
  const sameBubbleEnter = smoothStep(sec, 99.65, 99.92);
  const sameBubbleExit = 1 - smoothStep(sec, 102.75, 103.05);
  const sameBubbleVis =
    sec >= L026_START_SEC && sec < L027_START_SEC
      ? sameBubbleEnter * sameBubbleExit
      : 0;
  const sameYesHit = sec >= 100.9; // 对齐 100.900s 军鼓+鼓掌

  return (
    <>
      {/* 1. L024–L026 顶部舞台星空吊景与流星 */}
      <StarryStageBackdrop sec={sec} />

      {/* 2. L027 顶部 Decoder-only Next-Token 预测终端 */}
      <NextTokenPredictPanel sec={sec} />

      {/* 4. 四只常驻小 Clawd（空手演出，无缝衔接 L023 站位） */}
      {MINI_BAND_SPECS.map((spec) => {
        const baseIdle = resolveClawdPose({
          action: "idle",
          rhythm,
          // L025–L027 时故意给 4 只完全相同的 timeSec，制造“100% 同步克隆”喜感
          timeSec: sec < L025_START_SEC ? sec + spec.homeX * 0.0005 : sec,
        });

        // 小 Clawd 比大 Clawd 矮一截，平时看大 Clawd 需要明显仰视（lookY < 0）且身子微微向远离大 Clawd 一侧后仰
        const lookUpTowardMainX = spec.homeX < 0 ? 0.62 : -0.62;
        const lookUpTowardMainY = -0.52;
        const leanBackTowardMainDeg = spec.homeX < 0 ? -4.2 : 4.2;

        let lookX = lookUpTowardMainX;
        let lookY = lookUpTowardMainY;
        let tiltDeg = baseIdle.torsoTiltDeg * 0.2 + leanBackTowardMainDeg;
        let eyes: ClawdEyes = "normal";
        let armRaise = 0;
        let hopY = 0;
        let starGazeSparkle = 0;

        if (sec < L025_START_SEC) {
          // L024: 轻柔仰面听大 Clawd 说话；#3 泡泡糖粉渔夫帽中途分心一路仰望追看流星！
          if (spec.isStarGazer) {
            const distractIn = smoothStep(sec, 91.32, 91.85);
            const distractOut = 1 - smoothStep(sec, L024_METEOR_END_SEC + 0.18, 94.38);
            const distract = distractIn * distractOut;
            const meteorTrack = clamp01(
              (sec - 91.32) / (L024_METEOR_END_SEC - 91.32),
            );
            const gazeX = interpolate(meteorTrack, [0, 1], [-0.28, 0.85], CLAMP);
            // 追看流星时视线抬得更高、身子随流星向右移动而顺势微向左后仰
            const gazeTilt = interpolate(meteorTrack, [0, 1], [3.5, -4.8], CLAMP);
            lookX = lookUpTowardMainX * (1 - distract) + gazeX * distract;
            lookY = lookUpTowardMainY * (1 - distract) + -0.88 * distract;
            tiltDeg =
              baseIdle.torsoTiltDeg * 0.18 +
              leanBackTowardMainDeg * (1 - distract) +
              gazeTilt * distract;
            starGazeSparkle = distract;
          } else {
            tiltDeg = baseIdle.torsoTiltDeg * 0.18 + leanBackTowardMainDeg;
          }
        } else if (sec < L026_START_SEC) {
          // L025: 趁大 Clawd 闭眼深呼吸，4 只小 Clawd 仰面看着它并完全同频同步歪头模仿
          const syncPhase = Math.sin((sec - L025_START_SEC) * Math.PI * 1.15);
          const syncActive = smoothStep(sec, L025_START_SEC + 0.55, L025_START_SEC + 1.15);
          tiltDeg =
            leanBackTowardMainDeg * (1 - syncActive * 0.7) +
            syncActive * syncPhase * 6.2;
          lookX = lookUpTowardMainX * 0.85;
          lookY = -0.42;
          // 在 96.6s–97.6s 跟着同步闭眼模仿深呼吸 1 秒
          if (sec >= 96.55 && sec <= 97.65) {
            eyes = "closed";
          }
        } else if (sec < L027_START_SEC) {
          // L026: 四只小 Clawd 完全同步歪头 + 100.9s 同步笑眼冒同款气泡
          const syncTilt = Math.sin((sec - L026_START_SEC) * Math.PI * 1.6) * 5.2;
          tiltDeg = syncTilt;
          lookX = 0;
          lookY = -0.08;
          eyes = sameYesHit ? "happy" : "normal";
          if (sameYesHit) {
            armRaise = 0.65 * (1 - smoothStep(sec, 102.7, 103.15));
            hopY = -10 * pulseSin(sec, 100.9, 0.18);
          }
        } else {
          // L027: 四只小 Clawd 齐刷刷仰头盯住上方 Next-Token 槽位 → 105.386s 命中齐欢呼
          const exitRelax = 1 - smoothStep(sec, L027_END_SEC - 0.45, L027_END_SEC);
          lookX = spec.homeX < 0 ? 0.24 : -0.24;
          lookY = -0.72 * exitRelax;
          tiltDeg = baseIdle.torsoTiltDeg * 0.2;
          if (sec >= L027_PREDICT_HIT_SEC) {
            eyes = sec < L027_END_SEC - 0.3 ? "happy" : "normal";
            armRaise = 1.15 * exitRelax;
            hopY = -16 * pulseSin(sec, L027_PREDICT_HIT_SEC, 0.22);
          }
        }

        const pose: ClawdPose = {
          ...baseIdle,
          bodyOffsetY: baseIdle.bodyOffsetY * 0.35,
          torsoTiltDeg: tiltDeg,
          leftArmExtend: baseIdle.leftArmExtend + armRaise * 0.28,
          leftArmOffsetY: baseIdle.leftArmOffsetY - armRaise * 1.1,
          rightArmExtend: baseIdle.rightArmExtend + armRaise * 0.28,
          rightArmOffsetY: baseIdle.rightArmOffsetY - armRaise * 1.1,
        };

        return (
          <AbsoluteFill
            key={spec.id}
            style={{ zIndex: 5, pointerEvents: "none" }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: MINI_CLAWD_BOTTOM,
                transform: `translateX(-50%) translateX(${spec.homeX}px) translateY(${hopY}px)`,
                transformOrigin: "bottom center",
              }}
            >
              {/* #3 分心看流星时头顶极轻巧的暖奶油好奇小星芒 */}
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
                  }}
                >
                  <path
                    d="M 13 2 Q 13 13 24 13 Q 13 13 13 24 Q 13 13 2 13 Q 13 13 13 2 Z"
                    fill={POP_PALETTE.yellow}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* L026 四只小 Clawd 头顶一模一样的迷你波普反应气泡 */}
              {sameBubbleVis > 0.02 && (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: -54,
                    transform: `translateX(-50%) scale(${0.6 + 0.4 * snapPop(sameBubbleVis)})`,
                    transformOrigin: "bottom center",
                    opacity: sameBubbleVis,
                  }}
                >
                  <svg width={84} height={42} viewBox="0 0 84 42">
                    <rect
                      x={6}
                      y={5}
                      width={74}
                      height={28}
                      rx={10}
                      fill={POP_PALETTE.ink}
                    />
                    <rect
                      x={3}
                      y={2}
                      width={74}
                      height={28}
                      rx={10}
                      fill={POP_PALETTE.cream}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={3}
                    />
                    <path
                      d="M 34 30 L 40 39 L 46 30 Z"
                      fill={POP_PALETTE.cream}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={2.6}
                      strokeLinejoin="round"
                    />
                    <rect x={33} y={26} width={14} height={5} fill={POP_PALETTE.cream} />
                    <text
                      x={40}
                      y={21}
                      textAnchor="middle"
                      fill={POP_PALETTE.ink}
                      fontSize={13}
                      fontWeight={800}
                      fontFamily={MONO_FONT}
                    >
                      {sameYesHit ? "yup!" : "hmm..."}
                    </text>
                  </svg>
                </div>
              )}

              <Clawd
                width={MINI_CLAWD_WIDTH}
                pose={pose}
                action="idle"
                eyes={eyes}
                prop="none"
                agentBadge={spec.badgeColor}
                agentHat={spec.hat}
                lookOffset={{ x: lookX, y: lookY }}
                rhythm={rhythm}
              />
            </div>
          </AbsoluteFill>
        );
      })}
    </>
  );
};
