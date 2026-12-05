import React from "react";
import { interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clampedInterpolate, smoothStep } from "../animation/clawd/motion-style";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import {
  sampleStageKeyboard,
  type StageKeyboardState,
} from "../timeline/verse1";
import {
  HEY_END_SEC,
  HEY_LIFT_PEAK_SEC,
  HEY_RELEASE_START_SEC,
  HEY_START_SEC,
  HEY_VOCAL_SEC,
  sampleHeyWave,
} from "../timeline/hey-wave";
import type { ClawdActorState } from "./types";

const IDLE_CHEST_KEYBOARD: StageKeyboardState = {
  ...sampleStageKeyboard(0),
  visible: true,
  traySlide: 1,
  trayUnfold: 1,
};

/**
 * 编排开场前留白 (sec < 0) 与 L066 前奏 (00:00.000 → 00:18.463) Clawd 弹奏胸前小合成器键盘的表演：
 * - sec < 0（开场前 4 秒）：电子琴一开始就在 Clawd 胸前，先向观众招手 → 闭眼深呼吸 → 睁眼就位；
 * - 0.000s–18.10s：左爪弹奏低音区 (A3 / B♭3)，右爪弹奏高八度 (B♭4)，视线随左右手弹奏自然追随；
 * - 18.10s–18.42s：在 L001 "Hey" 开口前收手并将小键盘向右侧轻巧滑出退场。
 */
export function resolvePlayKeyboardActor(
  sec: number,
  baseActor: ClawdActorState,
): ClawdActorState {
  if (sec >= HEY_START_SEC) {
    return baseActor;
  }

  // ── 开场前 4 秒（sec: -4.0s → 0.0s）：电子琴已在胸前，先招手 → 闭眼深呼吸 → 睁眼准备起乐 ──
  if (sec < 0) {
    const t = sec + 4.0; // 0.0s → 4.0s
    const baseIdle = resolveClawdPose({ action: "idle", timeSec: t });

    // 1) 0.15s → 1.85s：面带微笑向观众高举右爪招手
    const waveEnv =
      smoothStep(t, 0.15, 0.42) * (1 - smoothStep(t, 1.55, 1.92));
    const waveOsc = Math.sin((t - 0.3) * Math.PI * 4.4) * 0.42;

    // 2) 1.75s → 2.35s：双爪自然落回胸前电子琴键上方准备
    const handsToKeys = smoothStep(t, 1.72, 2.32);

    // 3) 2.00s → 3.45s：闭眼深呼吸（2.05–2.75 缓缓吸气抬胸，2.75–3.45 柔和呼气沉静）
    const inhale = smoothStep(t, 2.02, 2.75);
    const exhale = smoothStep(t, 2.75, 3.48);
    const breathAmp = inhale * (1 - exhale);

    // 4) 3.45s → 4.00s：睁眼低头看向琴键，迎接第一音
    const readyLookDown = smoothStep(t, 3.42, 3.82);

    const eyes: ClawdEyes =
      t >= 0.2 && t < 1.85
        ? "happy"
        : t >= 1.98 && t < 3.46
          ? "closed"
          : "normal";

    const pose: ClawdPose = {
      ...baseIdle,
      bodyOffsetX: 0,
      bodyOffsetY: -0.42 * breathAmp + Math.sin(t * 2.1) * 0.04,
      torsoTiltDeg: -3.5 * waveEnv + Math.sin(t * 1.4) * 0.5,
      torsoScaleX: 1 - 0.022 * breathAmp,
      torsoScaleY: 1 + 0.032 * breathAmp,
      rightArmExtend: 0.65 * waveEnv,
      rightArmOffsetY: (-1.38 + waveOsc) * waveEnv,
      leftArmOffsetY: -0.1 * waveEnv,
      handKeyboardProgress: handsToKeys,
      legLifts: [0, 0, 0, 0],
    };

    return {
      ...baseActor,
      action: "idle",
      prop: "keyboard",
      keyboardState: IDLE_CHEST_KEYBOARD,
      eyes,
      pose,
      lookOffset: {
        x: 0.14 * waveEnv,
        y: -0.1 * waveEnv + 0.22 * readyLookDown,
      },
    };
  }

  const rawKeyboard = sampleStageKeyboard(sec);
  // 电子琴从开场就一直在 Clawd 胸前，不再于 0.02s–0.24s 飞入；只在 18.10s–18.42s 滑出退场
  const earlyExitSlide =
    sec > 18.1
      ? clampedInterpolate(sec, [18.1, 18.42], [1, 0])
      : 1;
  const earlyExitUnfold =
    sec > 18.06
      ? clampedInterpolate(sec, [18.06, 18.2], [1, 0])
      : 1;

  const keyboardState = {
    ...rawKeyboard,
    visible: earlyExitSlide > 0.005,
    traySlide: earlyExitSlide,
    trayUnfold: earlyExitUnfold,
  };

  if (!keyboardState.visible) {
    return baseActor;
  }

  const z0 = keyboardState.zones[0].press; // A3 半音下切
  const z1 = keyboardState.zones[1].press; // B♭3 基准低音
  const z2 = keyboardState.zones[2].press; // B♭4 高八度

  const unfold = keyboardState.trayUnfold;
  let lookX = 0;
  let lookY = 0.16 * unfold;

  if (z0 > 0.12) {
    lookX = -0.38 * unfold;
    lookY = 0.28 * unfold;
  } else if (z2 > z1 && z2 > 0.15) {
    lookX = 0.28 * unfold;
    lookY = 0.22 * unfold;
  } else if (z1 > 0.15) {
    lookX = -0.22 * unfold;
    lookY = 0.22 * unfold;
  }

  // 在 9.51s Bass 切入点附近给一次明显的自信律动点按与弯眼呼应
  const isBassEntryWindow = sec >= 9.48 && sec <= 10.15;
  const eyes = isBassEntryWindow ? "happy" : "normal";
  const beatPulse = z2 * 0.12 * unfold;

  return {
    ...baseActor,
    prop: "keyboard",
    keyboardState,
    eyes,
    beatPulse,
    lookOffset: { x: lookX, y: lookY },
  };
}

export interface HeyBubblePerformanceProps {
  sec: number;
  /** 可选水平舞台偏移（当前奏 Clawd 位于左侧 x=-320 时同步偏移气泡） */
  offsetX?: number;
}

/**
 * L001 ("Hey, let's go, I can take it") 开头配合 Clawd 奋力抬高右侧身体、
 * 高举右爪挥动三次时同步弹出的 "hey" 对话气泡：随人声弹出，与挥爪共用同一半拍相位，爪尖到顶时气泡同步上扬。
 */
export const HeyBubblePerformance: React.FC<HeyBubblePerformanceProps> = ({
  sec,
  offsetX = -320,
}) => {
  if (sec < HEY_VOCAL_SEC - 0.02 || sec > HEY_END_SEC + 0.05) return null;

  const enterP = clampedInterpolate(sec, [HEY_VOCAL_SEC, HEY_LIFT_PEAK_SEC + 0.04], [0, 1]);
  const exitP = clampedInterpolate(sec, [HEY_RELEASE_START_SEC, HEY_END_SEC], [0, 1]);
  const activeEnv = enterP * (1 - exitP);

  // 与 Clawd 挥爪共用相位：waveY = -1 时爪尖最高，气泡同步上扬
  const waveBob = sampleHeyWave(sec).waveY * 4.5 * activeEnv;

  const scale =
    interpolate(enterP, [0, 0.7, 1], [0.25, 1.14, 1.0]) *
    interpolate(exitP, [0, 1], [1.0, 0.65]);
  const opacity =
    interpolate(enterP, [0, 0.35, 1], [0, 1, 1]) * (1 - exitP);

  const bubblePath =
    "M 16 4 H 94 A 12 12 0 0 1 106 16 V 44 A 12 12 0 0 1 94 56 H 34 L 16 70 L 20 56 H 16 A 12 12 0 0 1 4 44 V 16 A 12 12 0 0 1 16 4 Z";

  return (
    <div
      style={{
        position: "absolute",
        left: `calc(50% + ${172 + offsetX}px)`,
        bottom: 356 - waveBob,
        transform: `translate(-50%, 0) scale(${scale}) rotate(${-4 + waveBob * 0.45}deg)`,
        transformOrigin: "bottom left",
        opacity,
        zIndex: 5,
        pointerEvents: "none",
      }}
    >
      {/* 一体化闭合 SVG 对话气泡（含尾巴与硬偏移投影，避免底边描边横穿尖角） */}
      <svg
        width={114}
        height={78}
        viewBox="0 0 114 78"
        style={{ display: "block", overflow: "visible" }}
      >
        {/* 陶土橙硬偏移投影 */}
        <path
          d={bubblePath}
          transform="translate(5 5)"
          fill="#D87757"
          stroke="#D87757"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {/* 气泡主体与尾巴统一闭合路径 */}
        <path
          d={bubblePath}
          fill="#F8FAFC"
          stroke="#11131F"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <text
          x={55}
          y={31}
          textAnchor="middle"
          dominantBaseline="central"
          fill="#11131F"
          fontSize={30}
          fontWeight={800}
          letterSpacing="0.03em"
          fontFamily='"JetBrains Mono", "Fira Code", "Inter", monospace, sans-serif'
        >
          hey
        </text>
      </svg>
    </div>
  );
};
