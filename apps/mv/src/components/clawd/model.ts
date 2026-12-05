import type { ClawdAction, ClawdPose, ClawdProp } from "./types";

/**
 * Clawd 角色几何比例、颜色、关节锚点与外部道具挂点常量
 *
 * 坐标系基于 16×10 正方形像素网格（对应 16×5 终端半块字符 `▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝`）。
 */
export const CLAWD_MODEL = {
  grid: {
    width: 16,
    height: 10,
    padX: 3.2,
    padTop: 3.8,
    padBottom: 1.8,
  },
  colors: {
    body: "#D87757",
    /** 3D 侧身背侧暗橙色深度阴影（参考官方 Lottie 与 3D 玩偶侧面受光） */
    sideShade: "#BE684D",
    /** 3D 低头时露出的顶面受光浅陶土橙 */
    topHighlight: "#E99374",
    /** 3D 仰头时露出的底面阴影深陶土橙 */
    bottomShade: "#AE5B42",
    eye: "#000000",
    outline: "#11131F",
    blush: "#F48FB1",
    sweatFill: "#38BDF8",
    sweatHighlight: "#E0F2FE",
  },
  /** 3D 侧身/转身与仰俯透视参数（sideTurn ∈ [-1, 1]；pitch ∈ [-1, 1]，<0 仰头，>0 低头） */
  sideTurn: {
    maxSideWidth: 1.85,
    maxEyeShiftX: 0.9,
    eyeSpacingCompress: 0.13,
    maxBackArmTuck: 0.42,
    /** 每条腿侧面深度条最大占比（保持每条腿正面亮橙为主，仅侧面显露立体厚度） */
    maxLegSideWidth: 0.36,
    /** 手臂外缘侧面深度条最大宽度 */
    maxArmSideWidth: 0.42,
  },
  pitch: {
    /** 低头时躯干顶面受光带最大高度 */
    maxTopHeight: 1.15,
    /** 仰头时躯干底面阴影带最大高度 */
    maxBottomHeight: 1.05,
    /** 手臂顶/底厚度带最大高度 */
    maxArmBevelHeight: 0.45,
    /** 仰俯时双眼沿正面的垂直透视偏移 */
    maxEyeShiftY: 0.46,
  },
  defaultOutlineWidth: 0.18,
  /** 躯干基础矩形: x=2..14 (w=12), y=0..8 (h=8) */
  torso: {
    x: 2,
    y: 0,
    width: 12,
    height: 8,
  },
  /** 双臂与四足根部深入躯干内部的锚点深度，防止歪头/侧倾时肢体断裂 */
  joints: {
    armInset: 1.6,
    hipInset: 1.4,
    armBaseY: 4,
    armBaseWidth: 2,
    armHeight: 2,
    centerPivotX: 8,
    stumbleLeftPivotX: 4.5,
    hipPivotY: 8,
    groundY: 10,
    legBaseX: [3, 5, 10, 12] as const,
  },
  /** 双眼基础坐标 */
  eyes: {
    leftX: 4,
    rightX: 11,
    baseY: 2,
    normalWidth: 1,
    normalHeight: 2,
    happyFlatWidth: 1.55,
    happyFlatHeight: 1.15,
    yawnWidth: 1.65,
    yawnHeight: 0.38,
  },
  /** 服装与手持道具挂点 */
  attachments: {
    glassesPivot: { x: 8, y: 2.8 },
    bookPivot: { x: 8, y: 5.8 },
    trumpetPivot: { x: 9.5, y: 4.2 },
    coffeeAnchor: { x: 14.3, y: 4.3 },
    talkBubbleOffset: { x: 14.5, y: -1.8 },
  },
} as const;

export function getClawdViewBox() {
  const { width, height, padX, padTop, padBottom } = CLAWD_MODEL.grid;
  const viewBoxWidth = width + padX * 2;
  const viewBoxHeight = height + padTop + padBottom;
  return {
    minX: -padX,
    minY: -padTop,
    viewBoxWidth,
    viewBoxHeight,
    viewBoxString: `${-padX} ${-padTop} ${viewBoxWidth} ${viewBoxHeight}`,
  };
}

function clampTurn(v: number): number {
  return Math.max(-1, Math.min(1, v));
}

/**
 * 推导原版 Clawd 的 3D 侧身/转身量 (-1 ~ 1)：
 * - 0：正脸平面态（无侧面板，与原版完全一致）
 * - > 0：向右 3/4 转身（躯干左侧露出暗橙色 #BE684D 深度面，背侧左臂与左外足带阴影，双眼右移微收距）
 * - < 0：向左 3/4 转身（躯干右侧露出暗橙色深度面，背侧右臂与右外足带阴影，双眼左移微收距）
 */
export function resolveClawdSideTurn(params: {
  pose: ClawdPose;
  action: ClawdAction;
  prop: ClawdProp;
  lookOffset: { x: number; y: number };
  explicitSideTurn?: number;
}): number {
  if (params.explicitSideTurn !== undefined) {
    return clampTurn(params.explicitSideTurn);
  }
  if (params.pose.sideTurn !== undefined) {
    return clampTurn(params.pose.sideTurn);
  }

  const { pose, action, prop, lookOffset } = params;

  // L014 Superstar Dab：向右侧 3/4 转身展臂
  const dab = pose.dabProgress ?? 0;
  if (dab > 0.05) {
    return clampTurn(dab * 0.88);
  }

  // L011 吹小号：向右吹奏时自然呈 3/4 右侧身
  const trumpetH = pose.handTrumpetProgress ?? 0;
  if (prop === "trumpet" && trumpetH > 0.05) {
    return clampTurn(trumpetH * 0.82);
  }

  // L015 底部近景扒窗探头：保持正脸
  if ((pose.peekPawsProgress ?? 0) > 0.15) {
    return 0;
  }

  // 由视线水平偏移 + 躯干横向重心/倾角平滑合成 3/4 转身
  const totalLookX = lookOffset.x + pose.actionLook.x;
  const lookSignal =
    Math.abs(totalLookX) > 0.14
      ? Math.sign(totalLookX) *
        Math.min(1, (Math.abs(totalLookX) - 0.14) / 0.34) *
        0.72
      : 0;

  const shiftSignal =
    Math.abs(pose.bodyOffsetX) > 0.28
      ? Math.sign(pose.bodyOffsetX) *
        Math.min(1, (Math.abs(pose.bodyOffsetX) - 0.28) / 1.1) *
        0.52
      : 0;

  const tiltSignal =
    Math.abs(pose.torsoTiltDeg) > 3.8
      ? Math.sign(pose.torsoTiltDeg) *
        Math.min(1, (Math.abs(pose.torsoTiltDeg) - 3.8) / 11) *
        0.38
      : 0;

  let actionBoost = 0;
  if (action === "stumble-left") {
    actionBoost = -0.82;
  } else if (action === "peek-present") {
    actionBoost = 0.68;
  } else if (action === "tilt-invite") {
    actionBoost = 0.55;
  }

  return clampTurn(lookSignal + shiftSignal + tiltSignal + actionBoost);
}

/**
 * 推导原版 Clawd 的 3D 仰俯角 (-1 ~ 1)：
 * - < 0：仰头（露出躯干与手臂的底面阴影 #AE5B42，双眼上移）
 * - > 0：低头（露出躯干与手臂的顶面受光面 #E99374，双眼下移）
 * - 0：平视（无顶/底厚度面）
 */
export function resolveClawdPitch(params: {
  pose: ClawdPose;
  action: ClawdAction;
  prop: ClawdProp;
  lookOffset: { x: number; y: number };
  explicitPitch?: number;
}): number {
  if (params.explicitPitch !== undefined) {
    return clampTurn(params.explicitPitch);
  }
  if (params.pose.pitch !== undefined) {
    return clampTurn(params.pose.pitch);
  }

  const { pose, action, prop, lookOffset } = params;

  // 1. L015 底部扒窗保持平视
  if ((pose.peekPawsProgress ?? 0) > 0.15) {
    return 0;
  }

  // 2. 视线垂直偏移直接驱动仰头/低头（lookY < 0 向上看 → 仰头，lookY > 0 向下看 → 低头）
  const totalLookY = lookOffset.y + pose.actionLook.y;
  const lookSignal =
    Math.abs(totalLookY) > 0.08
      ? Math.sign(totalLookY) *
        Math.min(1, (Math.abs(totalLookY) - 0.08) / 0.34) *
        0.82
      : 0;

  // 3. 躯干下压/上挺微联动（下压微低头，挺身微仰头）
  const bodyYSignal =
    Math.abs(pose.bodyOffsetY) > 0.32
      ? Math.sign(pose.bodyOffsetY) *
        Math.min(1, (Math.abs(pose.bodyOffsetY) - 0.32) / 1.15) *
        0.34
      : 0;

  // 4. 道具与特定动作增强
  let contextBoost = 0;
  if (prop === "book" && pose.handHoldProgress > 0.25 && totalLookY >= -0.05) {
    contextBoost += 0.38 * pose.handHoldProgress;
  } else if (prop === "keyboard" && (pose.handKeyboardProgress ?? 0) > 0.25) {
    contextBoost += 0.28 * (pose.handKeyboardProgress ?? 0);
  }

  const dab = pose.dabProgress ?? 0;
  if (dab > 0.05) {
    // Dab 低头埋向弯臂内侧
    contextBoost += 0.42 * dab;
  } else if (action === "elastic-pop" && pose.bodyOffsetY < -0.15) {
    contextBoost -= 0.42;
  }

  return clampTurn(lookSignal + bodyYSignal + contextBoost);
}
