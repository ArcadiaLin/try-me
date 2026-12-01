import { interpolate } from "remotion";
import type { ClawdHandReach } from "../../components/clawd/types.ts";

/**
 * 统一的缓动、范围归一化、挤压拉伸、呼吸基线与前肢拿取原语
 */

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** 归一化线性进度 (0 ~ 1) */
export function linearProg(sec: number, start: number, end: number): number {
  return clamp01((sec - start) / Math.max(0.0001, end - start));
}

/** Hermite 平滑阶跃 (C1 连续，首尾速度均为 0) */
export function smoothStep(sec: number, start: number, end: number): number {
  const t = linearProg(sec, start, end);
  return t * t * (3 - 2 * t);
}

/** 夹紧的线性分段插值简写 */
export function clampedInterpolate(
  input: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
): number {
  return interpolate(input, inputRange, outputRange, CLAMP);
}

/** 单拍正弦脉冲 (0 -> 1 -> 0)，用于重拍轻弹、短促星芒与落地压扁 */
export function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

/** Snap-Lock 弹性过冲锁死曲线 (0 -> 1+overshoot -> 1)，默认过冲 0.16 */
export function snapPop(t: number, overshoot = 0.16): number {
  const c = clamp01(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  return 1 + Math.sin(c * Math.PI) * overshoot * (1 - c * 0.4) - (1 - c) ** 3;
}

/** 进退场平滑包络 (0 -> 1 -> 0) */
export function sampleWindow(
  sec: number,
  enterStart: number,
  enterEnd: number,
  exitStart: number,
  exitEnd: number,
): number {
  return (
    smoothStep(sec, enterStart, enterEnd) *
    (1 - smoothStep(sec, exitStart, exitEnd))
  );
}

export interface ReachBehindToFrontSpec {
  /** 手臂缩入背后（无重叠描边）的起止秒数 */
  behindStart: number;
  behindEnd: number;
  /** 手臂切到胸前/身前（带完整四边重叠描边）的起止秒数 */
  frontStart: number;
  frontEnd: number;
  /** 可选收回身侧的起止秒数；不传则保持在前置位 */
  releaseStart?: number;
  releaseEnd?: number;
  /** 前置目标网格坐标 (16×10 网格) */
  frontX: number;
  frontY: number;
}

/**
 * 通用前肢「背后拿取 -> 胸前/身前重叠放置 -> 可选收回」采样器。
 * - behind 阶段：向躯干内侧缩进且不触发重叠描边；
 * - front 阶段：绕到躯干前方并绘制完整四边等粗边框。
 */
export function sampleReachBehindToFront(
  sec: number,
  spec: ReachBehindToFrontSpec,
): ClawdHandReach | undefined {
  const behind =
    sec >= spec.behindStart && sec < spec.frontStart
      ? smoothStep(sec, spec.behindStart, spec.behindEnd)
      : 0;
  const frontIn =
    sec >= spec.frontStart ? smoothStep(sec, spec.frontStart, spec.frontEnd) : 0;
  const frontOut =
    spec.releaseStart !== undefined && spec.releaseEnd !== undefined
      ? 1 - smoothStep(sec, spec.releaseStart, spec.releaseEnd)
      : 1;
  const front = frontIn * frontOut;

  if (behind <= 0.005 && front <= 0.005) return undefined;
  return {
    behind,
    front,
    frontX: spec.frontX,
    frontY: spec.frontY,
  };
}

/** 默认呼吸垂直位移基线（当外部未传入节拍同步 breathY 时使用） */
export function defaultBreathY(timeSec: number): number {
  return Math.sin(timeSec * Math.PI * 2) * 0.12;
}
