import React, { useId } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveClawdPose } from "../../animation/clawd/blend";
import { clamp01 } from "../../animation/clawd/motion-style";
import { POP_PALETTE } from "../../styles/palette";
import {
  BookProp,
  CoffeeProp,
  DjBoothProp,
  JuggleProp,
  KeyboardProp,
  TrumpetProp,
} from "../props";
import { computeHandBoxes } from "./ClawdBody";
import {
  CLAWD_MODEL,
  getClawdViewBox,
  resolveClawdPitch,
  resolveClawdSideTurn,
} from "./model";
import { ClawdOutfitLayer, GlassesOutfit } from "./outfits";
import type { ClawdProps } from "./types";

const DEFAULT_LOOK_OFFSET = { x: 0, y: 0 };
const DEG2RAD = Math.PI / 180;
const FOCAL_LENGTH = 68;

const DEFAULT_3D_PALETTE = {
  front: "#D87757",
  top: "#EC9878",
  side: "#BE684D",
  back: "#C86D50",
  bottom: "#A4533B",
  eye: "#141413",
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Box3D {
  id: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  isTorso?: boolean;
  /** 可选绕自身 Z 轴旋转（用于 L014 Superstar Dab 斜伸臂） */
  rotZDeg?: number;
  rotPivot?: { x: number; y: number };
  /** 标记是否已经运动到躯干前方 (z > 2) 或后方 (z < -2)，用于精确前后层排序 */
  layer?: "behind" | "normal" | "front";
}

interface FaceDef {
  name: "front" | "back" | "left" | "right" | "top" | "bottom";
  normal: Vec3;
  verts: [Vec3, Vec3, Vec3, Vec3];
  color: string;
}

function rotatePointZ(
  p: Vec3,
  angleDeg: number,
  pivot: { x: number; y: number },
): Vec3 {
  if (Math.abs(angleDeg) < 0.01) return p;
  const r = angleDeg * DEG2RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const dx = p.x - pivot.x;
  const dy = p.y - pivot.y;
  return {
    x: pivot.x + dx * c - dy * s,
    y: pivot.y + dx * s + dy * c,
    z: p.z,
  };
}

function rotateToCamera(p: Vec3, yawRad: number, pitchRad: number): Vec3 {
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;

  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const y2 = p.y * cp + z1 * sp;
  const z2 = -p.y * sp + z1 * cp;

  return { x: x1, y: y2, z: z2 };
}

function projectPoint(cam: Vec3, centerX: number, centerY: number) {
  const scale = FOCAL_LENGTH / Math.max(10, FOCAL_LENGTH - cam.z);
  return {
    x: centerX + cam.x * scale,
    y: centerY + cam.y * scale,
  };
}

function getBoxFaces(
  box: Box3D,
  palette: typeof DEFAULT_3D_PALETTE,
): FaceDef[] {
  const { x0, x1, y0, y1, z0, z1 } = box;
  const raw: FaceDef[] = [
    {
      name: "front",
      normal: { x: 0, y: 0, z: 1 },
      verts: [
        { x: x0, y: y0, z: z1 },
        { x: x1, y: y0, z: z1 },
        { x: x1, y: y1, z: z1 },
        { x: x0, y: y1, z: z1 },
      ],
      color: palette.front,
    },
    {
      name: "back",
      normal: { x: 0, y: 0, z: -1 },
      verts: [
        { x: x1, y: y0, z: z0 },
        { x: x0, y: y0, z: z0 },
        { x: x0, y: y1, z: z0 },
        { x: x1, y: y1, z: z0 },
      ],
      color: palette.back,
    },
    {
      name: "left",
      normal: { x: -1, y: 0, z: 0 },
      verts: [
        { x: x0, y: y0, z: z0 },
        { x: x0, y: y0, z: z1 },
        { x: x0, y: y1, z: z1 },
        { x: x0, y: y1, z: z0 },
      ],
      color: palette.side,
    },
    {
      name: "right",
      normal: { x: 1, y: 0, z: 0 },
      verts: [
        { x: x1, y: y0, z: z1 },
        { x: x1, y: y0, z: z0 },
        { x: x1, y: y1, z: z0 },
        { x: x1, y: y1, z: z1 },
      ],
      color: palette.side,
    },
    {
      name: "top",
      normal: { x: 0, y: -1, z: 0 },
      verts: [
        { x: x0, y: y0, z: z0 },
        { x: x1, y: y0, z: z0 },
        { x: x1, y: y0, z: z1 },
        { x: x0, y: y0, z: z1 },
      ],
      color: palette.top,
    },
    {
      name: "bottom",
      normal: { x: 0, y: 1, z: 0 },
      verts: [
        { x: x0, y: y1, z: z1 },
        { x: x1, y: y1, z: z1 },
        { x: x1, y: y1, z: z0 },
        { x: x0, y: y1, z: z0 },
      ],
      color: palette.bottom,
    },
  ];

  if (!box.rotZDeg || !box.rotPivot) return raw;
  const deg = box.rotZDeg;
  const piv = box.rotPivot;
  return raw.map((f) => ({
    ...f,
    normal: rotatePointZ(f.normal, deg, { x: 0, y: 0 }),
    verts: [
      rotatePointZ(f.verts[0], deg, piv),
      rotatePointZ(f.verts[1], deg, piv),
      rotatePointZ(f.verts[2], deg, piv),
      rotatePointZ(f.verts[3], deg, piv),
    ],
  }));
}

/**
 * 真 3D 多立方体 Clawd 完整表演组件：
 * - 与 2D `<Clawd />` 共享同一套 `ClawdProps`、`ClawdPose`、16×10 舞台坐标与 POV 摄像头；
 * - 承接全部主轴动作：手臂伸长/挥手、四足行走/踉跄、跳跃/弹性缩放，以及全部胸前/背后手臂互动
 *   （捧书、弹键盘、握小号、L014 Dab、L015 扒窗、领带/教鞭拿取）；
 * - 无外部深色粗框线，以 3D 立方体面片光影与精确 BSP 遮挡呈现立体玩具质感。
 */
export const Clawd3DActor: React.FC<ClawdProps> = ({
  width = 320,
  pose: externalPose,
  action = "idle",
  actionProgress,
  eyes = "normal",
  mouth = "none",
  showTalkBubble = true,
  outfit = "none",
  prop = "none",
  glassesProgress = 0,
  agentBadge,
  agentHat = "none",
  bookProgress,
  trumpetProgress,
  keyboardState,
  overheatLevel = 0,
  chestTie,
  pointerStick,
  loupe,
  beatPulse = 0,
  rhythm,
  bodyColor = DEFAULT_3D_PALETTE.front,
  sideShadeColor = DEFAULT_3D_PALETTE.side,
  eyeColor = DEFAULT_3D_PALETTE.eye,
  outlineColor = CLAWD_MODEL.colors.outline,
  lookOffset = DEFAULT_LOOK_OFFSET,
  sideTurn: explicitSideTurn,
  pitch: explicitPitch,
  autoBlink = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;
  const tieClipId = useId();
  const overheatGradId = useId();

  const p =
    actionProgress !== undefined
      ? clamp01(actionProgress)
      : (timeSec / 3.0) % 1;

  const pose =
    externalPose ??
    resolveClawdPose({
      action,
      actionProgress,
      prop,
      bookProgress,
      trumpetProgress,
      keyboardState,
      beatPulse,
      rhythm,
      timeSec,
    });

  // 共享 POV 摄像头下的克制 3D 转向与仰俯（不破坏 2D 舞台道具对齐，同时提供清晰立体面）
  const sideTurn = resolveClawdSideTurn({
    pose,
    action,
    prop,
    lookOffset,
    explicitSideTurn,
  });
  const pitchVal = resolveClawdPitch({
    pose,
    action,
    prop,
    lookOffset,
    explicitPitch,
  });

  const yawDeg = sideTurn * 24;
  const pitchDeg = pitchVal * 16;
  const yawRad = yawDeg * DEG2RAD;
  const pitchRad = pitchDeg * DEG2RAD;

  const camPosModel: Vec3 = {
    x: -Math.sin(yawRad) * Math.cos(pitchRad) * FOCAL_LENGTH,
    y: -Math.sin(pitchRad) * FOCAL_LENGTH,
    z: Math.cos(yawRad) * Math.cos(pitchRad) * FOCAL_LENGTH,
  };

  const palette = {
    ...DEFAULT_3D_PALETTE,
    front: bodyColor,
    side: sideShadeColor,
    eye: eyeColor,
  };

  const { viewBoxWidth, viewBoxHeight, viewBoxString } = getClawdViewBox();
  const height = Math.round(width * (viewBoxHeight / viewBoxWidth));

  // 将模型坐标系 (x∈[-8,8], y∈[-5,5], z∈[-2,2]) 映射到 16×10 舞台中心 (8, 5)
  const centerX = 8;
  const centerY = 5;

  const project3D = (pt: Vec3) =>
    projectPoint(rotateToCamera(pt, yawRad, pitchRad), centerX, centerY);

  // 上半身 2D 刚体变换（倾斜 + 局部膨胀），同步应用于躯干、双臂、表情与道具
  const {
    bodyOffsetX,
    bodyOffsetY,
    torsoTiltDeg,
    rotPivotX,
    legLifts,
    isAirborneAction,
    isStumbleHop,
  } = pose;
  const tsx = pose.torsoScaleX ?? 1;
  const tsy = pose.torsoScaleY ?? 1;
  const hasTorsoExpand = tsx !== 1 || tsy !== 1;
  const torsoExpandTransform = hasTorsoExpand
    ? `translate(8, ${8 + bodyOffsetY}) scale(${tsx}, ${tsy}) translate(-8, ${-(8 + bodyOffsetY)})`
    : undefined;
  const upperBodyTransform = `translate(${bodyOffsetX}, 0) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)${torsoExpandTransform ? ` ${torsoExpandTransform}` : ""}`;

  // 1. 躯干 3D 立方体：x∈[-6,6], y∈[-5+bodyOffsetY, 3+bodyOffsetY], z∈[-2,2]
  const torsoY0 = -5 + bodyOffsetY;
  const torsoY1 = 3 + bodyOffsetY;
  const torsoBox: Box3D = {
    id: "torso",
    x0: -6,
    x1: 6,
    y0: torsoY0,
    y1: torsoY1,
    z0: -2.0,
    z1: 2.0,
    isTorso: true,
    layer: "normal",
  };

  // 2. 双臂 3D 立方体：直接读取 computeHandBoxes(pose)，让 3D 身体框架自然承接全部 2D 手臂目标动作！
  const hands = computeHandBoxes(pose, 0);
  const dab = pose.dabProgress ?? 0;
  const hBook = pose.handHoldProgress;
  const hKey = pose.handKeyboardProgress ?? 0;
  const hTrumpet = pose.handTrumpetProgress ?? 0;
  const hPeek = pose.peekPawsProgress ?? 0;
  const leftFront = Math.max(hBook, hKey, hPeek, pose.leftHandReach?.front ?? 0);
  const rightFront = Math.max(
    hBook,
    hKey,
    hTrumpet,
    hPeek,
    pose.rightHandReach?.front ?? 0,
  );
  const leftBehind = pose.leftHandReach?.behind ?? 0;
  const rightBehind = pose.rightHandReach?.behind ?? 0;

  // 左臂 3D 几何
  let leftArmBox: Box3D | null = null;
  if (dab > 0.01) {
    // L014 Dab：左臂斜跨到脸前 (z > 2.0)
    const armLen = interpolate(dab, [0, 1], [2.0, 4.2]);
    const armH = 1.76;
    const shoulderX = 1.95 - 8;
    const shoulderY =
      interpolate(dab, [0, 1], [4.9 + bodyOffsetY, 4.35 + bodyOffsetY]) - 5;
    const armAngle = interpolate(dab, [0, 1], [0, -20]);
    const x0 = shoulderX - 0.45 * dab;
    const x1 = shoulderX + armLen;
    leftArmBox = {
      id: "left-arm-dab",
      x0,
      x1,
      y0: shoulderY - armH * 0.5,
      y1: shoulderY + armH * 0.5,
      z0: 2.05,
      z1: 3.45,
      rotZDeg: armAngle,
      rotPivot: { x: shoulderX, y: shoulderY },
      layer: "front",
    };
  } else if (leftBehind > 0.02) {
    // 伸手到背后拿取：平滑退到躯干背面 z∈[-3.2, -2.0]
    const bx0 = hands.left.x - 8;
    const bw = Math.max(0.5, hands.left.width);
    leftArmBox = {
      id: "left-arm-behind",
      x0: bx0,
      x1: bx0 + bw,
      y0: hands.left.y - 5,
      y1: hands.left.y + hands.left.height - 5,
      z0: interpolate(leftBehind, [0, 1], [-1.0, -3.2]),
      z1: interpolate(leftBehind, [0, 1], [1.0, -2.02]),
      layer: leftBehind > 0.35 ? "behind" : "normal",
    };
  } else {
    // 常规伸长/挥手 或 向前伸到胸前目标 (捧书/弹琴/扒窗/拿领带)
    const lx0 = hands.left.x - 8;
    const lx1 = hands.left.x + hands.left.width - 8;
    const ly0 = hands.left.y - 5;
    const ly1 = hands.left.y + hands.left.height - 5;
    const isMovingFront = leftFront > 0.05;
    const zShift = isMovingFront ? interpolate(leftFront, [0, 1], [0, 2.25]) : 0;
    const armDepth = isMovingFront ? interpolate(leftFront, [0, 1], [2.0, 1.4]) : 2.0;
    leftArmBox = {
      id: "left-arm",
      x0: lx0,
      x1: isMovingFront ? lx1 : Math.min(-6, lx1),
      y0: ly0,
      y1: ly1,
      z0: -armDepth * 0.5 + zShift,
      z1: armDepth * 0.5 + zShift,
      layer: isMovingFront && leftFront > 0.2 ? "front" : "normal",
    };
  }

  // 右臂 3D 几何
  let rightArmBox: Box3D | null = null;
  if (dab > 0.01) {
    // L014 Dab：右臂向右上斜伸直
    const dabRightAngle = interpolate(dab, [0, 1], [0, -34]);
    const dabRightLen = interpolate(dab, [0, 1], [2.0, 3.3]);
    const dabRightH = interpolate(dab, [0, 1], [2.0, 1.82]);
    const pivX = 6;
    const pivY = 4.2 + bodyOffsetY - 5;
    rightArmBox = {
      id: "right-arm-dab",
      x0: pivX,
      x1: pivX + dabRightLen,
      y0: pivY - dabRightH * 0.5,
      y1: pivY + dabRightH * 0.5,
      z0: -0.9,
      z1: 0.9,
      rotZDeg: dabRightAngle,
      rotPivot: { x: pivX, y: pivY },
      layer: "normal",
    };
  } else if (rightBehind > 0.02) {
    const bx0 = hands.right.x - 8;
    const bw = Math.max(0.5, hands.right.width);
    rightArmBox = {
      id: "right-arm-behind",
      x0: bx0,
      x1: bx0 + bw,
      y0: hands.right.y - 5,
      y1: hands.right.y + hands.right.height - 5,
      z0: interpolate(rightBehind, [0, 1], [-1.0, -3.2]),
      z1: interpolate(rightBehind, [0, 1], [1.0, -2.02]),
      layer: rightBehind > 0.35 ? "behind" : "normal",
    };
  } else {
    const rx0 = hands.right.x - 8;
    const rx1 = hands.right.x + hands.right.width - 8;
    const ry0 = hands.right.y - 5;
    const ry1 = hands.right.y + hands.right.height - 5;
    const isMovingFront = rightFront > 0.05;
    const zShift = isMovingFront ? interpolate(rightFront, [0, 1], [0, 2.25]) : 0;
    const armDepth = isMovingFront ? interpolate(rightFront, [0, 1], [2.0, 1.4]) : 2.0;
    rightArmBox = {
      id: "right-arm",
      x0: isMovingFront ? rx0 : Math.max(6, rx0),
      x1: rx1,
      y0: ry0,
      y1: ry1,
      z0: -armDepth * 0.5 + zShift,
      z1: armDepth * 0.5 + zShift,
      layer: isMovingFront && rightFront > 0.2 ? "front" : "normal",
    };
  }

  // 3. 四条 3D 刚体长方体腿（绝不拉扯成梯形！）：
  // - 每条腿始终保持严格垂直平行的 3D 长方体；
  // - 贴地时整条腿随地面吸附保持直立抗滑动（legPitch=0, legYaw 仅微弱跟随）；
  // - 腿部顶端内嵌贴合躯干底面（平视/俯视时在躯干后方无缝咬合，仰视时精准齐平躯干底面），不绘制顶盖。
  const tiltRad = (torsoTiltDeg * Math.PI) / 180;
  const legZConfigs: readonly [number, number][] = [
    [-0.1, 1.3], // 外左（偏前）
    [-1.3, 0.1], // 内左（偏后）
    [-1.3, 0.1], // 内右（偏后）
    [-0.1, 1.3], // 外右（偏前）
  ];
  const legsBehindUpper = camPosModel.y <= torsoY1;

  interface RigidLeg3D {
    id: string;
    box: Box3D;
    legYawRad: number;
    legPitchRad: number;
  }

  const rigidLegs: RigidLeg3D[] = CLAWD_MODEL.joints.legBaseX.map(
    (baseX, idx) => {
      const cx = baseX + 0.5;
      const torsoBottomAtLeg =
        8 + bodyOffsetY + (cx - rotPivotX) * Math.tan(tiltRad);
      const lift = legLifts[idx];
      const footY = isAirborneAction
        ? 10 + Math.min(0, bodyOffsetY) - lift
        : 10 - lift;
      const isRightLeg = baseX >= 10;

      // 舞台地面吸附系数 (0 ~ 1)：贴地为 1，抬脚/跳跃时平滑归 0
      const groundAdhesion = isAirborneAction
        ? 0
        : Math.max(0, Math.min(1, 1 - lift / 0.35));

      const legShiftX = isStumbleHop
        ? isRightLeg
          ? 0.25
          : 0
        : isAirborneAction
          ? bodyOffsetX
          : bodyOffsetX * (1 - groundAdhesion * 0.72);

      // 整条长方体腿共享同一旋转角，保证四条棱严格平行、绝不扭曲成梯形
      const legYawRad = yawRad * (1 - groundAdhesion * 0.85);
      const legPitchRad = pitchRad * (1 - groundAdhesion);

      // 平视/俯视（腿在躯干后绘制）时顶端适度内嵌进躯干底面，保证倾斜/转动时 0 缝隙；
      // 仰视（腿在躯干前绘制）时顶端精准贴合躯干底面，避免穿模遮挡躯干。
      const hipEmbed = legsBehindUpper ? 0.75 : 0.0;

      const x0 = baseX - 8 + legShiftX;
      const [z0, z1] = legZConfigs[idx];

      return {
        id: `leg-${idx}`,
        box: {
          id: `leg-${idx}`,
          x0,
          x1: x0 + 1,
          y0: torsoBottomAtLeg - 5 - hipEmbed,
          y1: footY - 5,
          z0,
          z1,
        },
        legYawRad,
        legPitchRad,
      };
    },
  );

  // 4. 精确 BSP 排序：
  // 腿部按 z=0 分前后排，再按 x=0 分左右
  const frontLegs =
    camPosModel.x >= 0
      ? [rigidLegs[0], rigidLegs[3]]
      : [rigidLegs[3], rigidLegs[0]];
  const backLegs =
    camPosModel.x >= 0
      ? [rigidLegs[1], rigidLegs[2]]
      : [rigidLegs[2], rigidLegs[1]];
  const orderedLegs =
    camPosModel.z >= 0 ? [...backLegs, ...frontLegs] : [...frontLegs, ...backLegs];

  // 常规两侧手臂 + 躯干按真实接触平面 x = -6 / +6 排序
  const behindArms: Box3D[] = [];
  const frontArms: Box3D[] = [];
  const normalLeft =
    leftArmBox && leftArmBox.layer === "normal" ? leftArmBox : null;
  const normalRight =
    rightArmBox && rightArmBox.layer === "normal" ? rightArmBox : null;
  if (leftArmBox?.layer === "behind") behindArms.push(leftArmBox);
  if (rightArmBox?.layer === "behind") behindArms.push(rightArmBox);
  if (leftArmBox?.layer === "front") frontArms.push(leftArmBox);
  if (rightArmBox?.layer === "front") frontArms.push(rightArmBox);

  const orderedCoreUpper: Box3D[] =
    camPosModel.x < -6
      ? [normalRight, torsoBox, normalLeft].filter((b): b is Box3D => Boolean(b))
      : camPosModel.x > 6
        ? [normalLeft, torsoBox, normalRight].filter((b): b is Box3D => Boolean(b))
        : [normalLeft, normalRight, torsoBox].filter((b): b is Box3D => Boolean(b));

  // 自动眨眼（inspect-right / hopeful 等专属表情时不眨眼）
  let eyeScaleY = 1;
  if (
    autoBlink &&
    action !== "static" &&
    outfit !== "swag" &&
    eyes !== "inspect-right" &&
    eyes !== "hopeful"
  ) {
    const blinkCycle = timeSec % 3.2;
    if (blinkCycle > 2.95 && blinkCycle < 3.11) {
      const blinkProgress = (blinkCycle - 2.95) / 0.16;
      eyeScaleY = interpolate(blinkProgress, [0, 0.5, 1], [1, 0.08, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  const readingLookX =
    prop === "book" && action !== "read-look-up"
      ? Math.sin(timeSec * Math.PI * 2.5) * 0.35
      : 0;
  const readingLookY =
    prop === "book" && action !== "read-look-up" ? 0.25 : 0;
  const nodLookY =
    action === "nod"
      ? Math.abs(Math.sin(timeSec * Math.PI * 3.56)) * 0.22
      : 0;

  const renderEyesOnFront = () => {
    const zEye = 2.02;
    const lx = -4 + lookOffset.x + pose.actionLook.x + readingLookX;
    const rx = 3 + lookOffset.x + pose.actionLook.x + readingLookX;
    const eyBase =
      -3 + bodyOffsetY + lookOffset.y + pose.actionLook.y + readingLookY + nodLookY;

    const polyFromRect = (x0: number, x1: number, y0: number, y1: number) =>
      [
        project3D({ x: x0, y: y0, z: zEye }),
        project3D({ x: x1, y: y0, z: zEye }),
        project3D({ x: x1, y: y1, z: zEye }),
        project3D({ x: x0, y: y1, z: zEye }),
      ]
        .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
        .join(" ");

    if (eyes === "wink") {
      // Ciallo～(∠・ω< )⌒★ 单眼 wink：左眼方块 + 右眼 `<` 眨眼
      const rightWink = [
        project3D({ x: rx + 1.35, y: eyBase + 0.16, z: zEye }),
        project3D({ x: rx - 0.15, y: eyBase + 0.92, z: zEye }),
        project3D({ x: rx + 1.35, y: eyBase + 1.68, z: zEye }),
      ]
        .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
        .join(" ");
      return (
        <g>
          <polygon
            points={polyFromRect(lx, lx + 1, eyBase, eyBase + 2.0)}
            fill={palette.eye}
          />
          <polyline
            points={rightWink}
            fill="none"
            stroke={palette.eye}
            strokeWidth={0.56}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (eyes === "gentle") {
      // 温和圆弧笑眼 ⌒ ⌒（用于终局 L062 与谢幕致意，圆润柔和区别于尖角 ^ ^）
      const makeGentle = (cx: number) => {
        const p0 = project3D({ x: cx - 0.92, y: eyBase + 1.18, z: zEye });
        const pm = project3D({ x: cx, y: eyBase - 0.12, z: zEye });
        const p1 = project3D({ x: cx + 0.92, y: eyBase + 1.18, z: zEye });
        return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} Q ${pm.x.toFixed(2)} ${pm.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
      };
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.54}
          strokeLinecap="round"
        >
          <path d={makeGentle(lx + 0.5)} />
          <path d={makeGentle(rx + 0.5)} />
        </g>
      );
    }

    if (mouth === "blush" || eyes === "happy") {
      const makeArc = (cx: number) =>
        [
          project3D({ x: cx - 0.88, y: eyBase + 1.2, z: zEye }),
          project3D({ x: cx, y: eyBase + 0.05, z: zEye }),
          project3D({ x: cx + 0.88, y: eyBase + 1.2, z: zEye }),
        ]
          .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
          .join(" ");
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.56}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <polyline points={makeArc(lx + 0.5)} />
          <polyline points={makeArc(rx + 0.5)} />
        </g>
      );
    }

    if (eyes === "closed") {
      const makeClosed = (cx: number) => {
        const p0 = project3D({ x: cx - 0.95, y: eyBase + 0.85, z: zEye });
        const pm = project3D({ x: cx, y: eyBase + 1.28, z: zEye });
        const p1 = project3D({ x: cx + 0.95, y: eyBase + 0.85, z: zEye });
        return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} Q ${pm.x.toFixed(2)} ${pm.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
      };
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.54}
          strokeLinecap="round"
        >
          <path d={makeClosed(lx + 0.5)} />
          <path d={makeClosed(rx + 0.5)} />
        </g>
      );
    }

    if (eyes === "wince") {
      const makeLeftWince = () =>
        [
          project3D({ x: lx - 0.85, y: eyBase - 0.15, z: zEye }),
          project3D({ x: lx + 0.75, y: eyBase + 0.65, z: zEye }),
          project3D({ x: lx - 0.85, y: eyBase + 1.45, z: zEye }),
        ]
          .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
          .join(" ");
      const makeRightWince = () =>
        [
          project3D({ x: rx + 1.85, y: eyBase - 0.15, z: zEye }),
          project3D({ x: rx + 0.25, y: eyBase + 0.65, z: zEye }),
          project3D({ x: rx + 1.85, y: eyBase + 1.45, z: zEye }),
        ]
          .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
          .join(" ");
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.56}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <polyline points={makeLeftWince()} />
          <polyline points={makeRightWince()} />
        </g>
      );
    }

    if (eyes === "inspect-right") {
      const midY = eyBase + 1.0;
      const rightExpX0 = rx - 0.26;
      const rightExpX1 = rx + 1.26;
      const rightExpY0 = eyBase - 0.32;
      const rightExpY1 = eyBase + 2.32;
      const hlX0 = rx - 0.04;
      const hlY0 = eyBase - 0.1;
      return (
        <g>
          {/* 左眼：缩成一条更长的水平细缝 */}
          <polygon
            points={polyFromRect(lx - 0.65, lx + 1.65, midY - 0.17, midY + 0.17)}
            fill={palette.eye}
          />
          {/* 右眼：适度放大仔细看 */}
          <polygon
            points={polyFromRect(rightExpX0, rightExpX1, rightExpY0, rightExpY1)}
            fill={palette.eye}
          />
          <polygon
            points={polyFromRect(hlX0, hlX0 + 0.3, hlY0, hlY0 + 0.3)}
            fill="#FFF7E2"
            opacity={0.72}
          />
        </g>
      );
    }

    if (eyes === "shock") {
      const cL = project3D({ x: lx + 0.5, y: eyBase + 1.0, z: zEye });
      const cR = project3D({ x: rx + 0.5, y: eyBase + 1.0, z: zEye });
      return (
        <g fill={palette.eye}>
          <circle cx={cL.x} cy={cL.y} r={0.38} />
          <circle cx={cR.x} cy={cR.y} r={0.38} />
        </g>
      );
    }

    const eh = 2.0 * eyeScaleY;
    const ey = eyBase + (2.0 - eh) * 0.5;
    const hopefulMainR = 0.27 + Math.sin(timeSec * 9.5) * 0.03;
    const lHiMain = project3D({ x: lx + 0.34, y: ey + eh * 0.28, z: zEye });
    const lHiSub = project3D({ x: lx + 0.7, y: ey + eh * 0.68, z: zEye });
    const rHiMain = project3D({ x: rx + 0.34, y: ey + eh * 0.28, z: zEye });
    const rHiSub = project3D({ x: rx + 0.7, y: ey + eh * 0.68, z: zEye });
    return (
      <g>
        <g fill={palette.eye}>
          <polygon points={polyFromRect(lx, lx + 1, ey, ey + eh)} />
          <polygon points={polyFromRect(rx, rx + 1, ey, ey + eh)} />
        </g>
        {eyes === "hopeful" && (
          <g fill="#FFF7E6">
            <circle cx={lHiMain.x} cy={lHiMain.y} r={hopefulMainR} />
            <circle cx={lHiSub.x} cy={lHiSub.y} r={0.13} opacity={0.85} />
            <circle cx={rHiMain.x} cy={rHiMain.y} r={hopefulMainR} />
            <circle cx={rHiSub.x} cy={rHiSub.y} r={0.13} opacity={0.85} />
          </g>
        )}
      </g>
    );
  };

  const renderBox = (box: Box3D) => {
    const boxPalette =
      box.layer === "front"
        ? { ...palette, front: "#E18464", top: "#F2A586" }
        : palette;
    const faces = getBoxFaces(box, boxPalette);
    const visibleFaces = faces
      .map((face) => {
        const nCam = rotateToCamera(face.normal, yawRad, pitchRad);
        const centerModel: Vec3 = {
          x: (face.verts[0].x + face.verts[2].x) * 0.5,
          y: (face.verts[0].y + face.verts[2].y) * 0.5,
          z: (face.verts[0].z + face.verts[2].z) * 0.5,
        };
        const centerCam = rotateToCamera(centerModel, yawRad, pitchRad);
        const toCam: Vec3 = {
          x: -centerCam.x,
          y: -centerCam.y,
          z: FOCAL_LENGTH - centerCam.z,
        };
        const dot = nCam.x * toCam.x + nCam.y * toCam.y + nCam.z * toCam.z;
        return { face, dot, zDepth: centerCam.z };
      })
      .filter((item) => item.dot > 0.001)
      .sort((a, b) => a.zDepth - b.zDepth);

    return (
      <g key={box.id}>
        {visibleFaces.map(({ face }) => {
          const pts = face.verts
            .map(project3D)
            .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
            .join(" ");
          return (
            <g key={face.name}>
              <polygon
                points={pts}
                fill={face.color}
                stroke={face.color}
                strokeWidth={0.04}
                strokeLinejoin="round"
              />
              {box.isTorso && face.name === "front" && (
                <>
                  {/* 过热额头涨红 */}
                  {overheatLevel > 0.01 && (
                    <>
                      <defs>
                        <linearGradient
                          id={overheatGradId}
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={POP_PALETTE.shoutRed}
                            stopOpacity={0.92}
                          />
                          <stop
                            offset="55%"
                            stopColor={POP_PALETTE.shoutRedLight}
                            stopOpacity={0.45}
                          />
                          <stop
                            offset="100%"
                            stopColor={POP_PALETTE.shoutRedLight}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <polygon
                        points={pts}
                        fill={`url(#${overheatGradId})`}
                        opacity={Math.min(1, overheatLevel) * 0.82}
                      />
                    </>
                  )}
                  {renderEyesOnFront()}
                </>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  /**
   * 渲染刚体 3D 长方体腿（保持严格矩形棱柱不形变、不画顶盖、顶端始终贴合躯干底面）
   */
  const renderRigidLeg = (leg: RigidLeg3D) => {
    const faces = getBoxFaces(leg.box, palette).filter((f) => f.name !== "top");
    const visibleFaces = faces
      .map((face) => {
        const nCam = rotateToCamera(face.normal, leg.legYawRad, leg.legPitchRad);
        const centerModel: Vec3 = {
          x: (face.verts[0].x + face.verts[2].x) * 0.5,
          y: (face.verts[0].y + face.verts[2].y) * 0.5,
          z: (face.verts[0].z + face.verts[2].z) * 0.5,
        };
        const centerCam = rotateToCamera(
          centerModel,
          leg.legYawRad,
          leg.legPitchRad,
        );
        const toCam: Vec3 = {
          x: -centerCam.x,
          y: -centerCam.y,
          z: FOCAL_LENGTH - centerCam.z,
        };
        const dot = nCam.x * toCam.x + nCam.y * toCam.y + nCam.z * toCam.z;
        return { face, dot, zDepth: centerCam.z };
      })
      .filter((item) => item.dot > 0.001)
      .sort((a, b) => a.zDepth - b.zDepth);

    return (
      <g key={leg.id}>
        {visibleFaces.map(({ face }) => {
          const pts = face.verts
            .map((v) =>
              projectPoint(
                rotateToCamera(v, leg.legYawRad, leg.legPitchRad),
                centerX,
                centerY,
              ),
            )
            .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
            .join(" ");
          return (
            <polygon
              key={face.name}
              points={pts}
              fill={face.color}
              stroke={face.color}
              strokeWidth={0.04}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    );
  };

  const pointerHandBoxes =
    pointerStick && pointerStick.opacity > 0.01 ? computeHandBoxes(pose, 0) : null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBoxString}
      style={{ display: "block", overflow: "visible" }}
    >
      <g
        transform={`translate(${pose.stageOffsetX}, 0)`}
        style={{
          transformOrigin: "8px 10px",
          scale: `${pose.scaleX} ${pose.scaleY}`,
        }}
      >
        {/* 背后伸手层 */}
        {behindArms.length > 0 && (
          <g transform={upperBodyTransform}>{behindArms.map(renderBox)}</g>
        )}

        {/* 腿部在躯干后方（平视 / 俯视） */}
        {legsBehindUpper && <g>{orderedLegs.map(renderRigidLeg)}</g>}

        {/* 核心上半身（躯干 + 两侧常规手臂，严格按 x = ±6 BSP 排序） */}
        <g transform={upperBodyTransform}>{orderedCoreUpper.map(renderBox)}</g>

        {/* 腿部在躯干前方（仰视） */}
        {!legsBehindUpper && <g>{orderedLegs.map(renderRigidLeg)}</g>}

        {/* 左胸工牌 */}
        {agentBadge && (
          <g
            transform={`translate(${bodyOffsetX + sideTurn * 0.55}, ${bodyOffsetY + pitchVal * 0.35}) rotate(${torsoTiltDeg}, ${rotPivotX}, 10)`}
          >
            <rect
              x={10.45}
              y={4.92}
              width={1.1}
              height={0.38}
              rx={0.14}
              fill={typeof agentBadge === "string" ? agentBadge : POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.16}
            />
            <rect
              x={9.35}
              y={5.2}
              width={3.3}
              height={1.65}
              rx={0.32}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.2}
              strokeLinejoin="round"
            />
            <circle
              cx={10.12}
              cy={6.02}
              r={0.34}
              fill={typeof agentBadge === "string" ? agentBadge : POP_PALETTE.mint}
            />
            <line
              x1={10.75}
              y1={5.78}
              x2={12.18}
              y2={5.78}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.24}
              strokeLinecap="round"
              opacity={0.78}
            />
            <line
              x1={10.75}
              y1={6.26}
              x2={11.78}
              y2={6.26}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.22}
              strokeLinecap="round"
              opacity={0.55}
            />
          </g>
        )}

        {/* 前胸商务领带 */}
        {chestTie && chestTie.opacity > 0.01 && (
          <g transform={upperBodyTransform} opacity={chestTie.opacity}>
            <g
              transform={`translate(${8 + sideTurn * 0.65 + (chestTie.flyX ?? 0)}, ${5.28 + pitchVal * 0.35 + bodyOffsetY + (chestTie.flyY ?? 0)}) rotate(${chestTie.flyRot ?? 0}) scale(${chestTie.scale ?? 1})`}
            >
              <defs>
                <clipPath id={tieClipId}>
                  <path d="M -0.42 0.52 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 Z" />
                </clipPath>
              </defs>
              <path
                d="M -0.42 0.52 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 Z"
                fill="#6B4226"
                stroke={POP_PALETTE.ink}
                strokeWidth={0.22}
                strokeLinejoin="round"
              />
              <g clipPath={`url(#${tieClipId})`}>
                <line x1={-1.05} y1={1.08} x2={1.05} y2={0.56} stroke="#A8B3C2" strokeWidth={0.26} />
                <line x1={-1.05} y1={1.66} x2={1.05} y2={1.14} stroke="#DCE2EA" strokeWidth={0.24} />
                <line x1={-1.05} y1={2.24} x2={1.05} y2={1.72} stroke="#94A0B0" strokeWidth={0.26} />
              </g>
              <path
                d="M -0.58 -0.04 Q 0 -0.18 0.58 -0.04 L 0.44 0.56 L -0.44 0.56 Z"
                fill="#56341D"
                stroke={POP_PALETTE.ink}
                strokeWidth={0.22}
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {/* 右手暖木教鞭 */}
        {pointerStick && pointerStick.opacity > 0.01 && pointerHandBoxes && (() => {
          const totalLen = pointerStick.length ?? 14.6;
          const rear = pointerStick.rearOffset ?? -0.6;
          const tip = totalLen + rear;
          return (
            <g transform={upperBodyTransform} opacity={pointerStick.opacity}>
              <g
                transform={`translate(${pointerHandBoxes.right.x + pointerHandBoxes.right.width * 0.65}, ${pointerHandBoxes.right.y + pointerHandBoxes.right.height * 0.48}) rotate(${pointerStick.angleDeg})`}
              >
                <path
                  d={`M ${rear} -0.24 L ${tip} -0.12 L ${tip} 0.12 L ${rear} 0.24 Z`}
                  fill="#C99259"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.18}
                  strokeLinejoin="round"
                />
                <circle
                  cx={tip}
                  cy={0}
                  r={0.21}
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.14}
                />
              </g>
            </g>
          );
        })()}

        {/* 绑定在右眼前方的侦探放大镜（3D 平行轴同步承接） */}
        {loupe && loupe.opacity > 0.01 && (() => {
          const lx =
            11.5 +
            lookOffset.x +
            sideTurn * 0.55 +
            (loupe.lensOffsetX ?? 0);
          const ly =
            3.0 +
            bodyOffsetY +
            lookOffset.y +
            pitchVal * 0.38 +
            (loupe.lensOffsetY ?? 0);
          const lScale = loupe.scale ?? 1;
          const lRot = loupe.rotateDeg ?? 0;
          return (
            <g transform={upperBodyTransform} opacity={loupe.opacity}>
              <g
                transform={`translate(${lx}, ${ly}) rotate(${lRot}) scale(${lScale})`}
              >
                <line
                  x1={1.42}
                  y1={1.92}
                  x2={2.95}
                  y2={3.92}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.96}
                  strokeLinecap="round"
                />
                <line
                  x1={1.42}
                  y1={1.92}
                  x2={2.95}
                  y2={3.92}
                  stroke={POP_PALETTE.mint}
                  strokeWidth={0.48}
                  strokeLinecap="round"
                />
                <g transform="translate(1.68, 2.26) rotate(52)">
                  <rect
                    x={-0.36}
                    y={-0.46}
                    width={0.72}
                    height={0.92}
                    rx={0.18}
                    fill={POP_PALETTE.yellow}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={0.22}
                  />
                </g>
                <circle
                  cx={0}
                  cy={0}
                  r={2.28}
                  fill="rgba(205, 252, 245, 0.22)"
                />
                <circle
                  cx={0}
                  cy={0}
                  r={2.38}
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.56}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={2.38}
                  fill="none"
                  stroke={POP_PALETTE.cream}
                  strokeWidth={0.2}
                />
                <path
                  d="M -1.35 -0.82 A 1.56 1.56 0 0 1 -0.22 -1.56"
                  fill="none"
                  stroke={POP_PALETTE.creamLight}
                  strokeWidth={0.34}
                  strokeLinecap="round"
                  opacity={0.9}
                />
              </g>
            </g>
          );
        })()}

        {/* 白反光眼镜 */}
        <GlassesOutfit
          pose={pose}
          glassesProgress={glassesProgress}
          lookOffset={{
            x: lookOffset.x + sideTurn * 0.55,
            y: lookOffset.y + pitchVal * 0.4,
          }}
        />

        {/* 头饰与小帽 */}
        <ClawdOutfitLayer
          outfit={outfit}
          mouth={mouth}
          pose={pose}
          timeSec={timeSec}
        />

        {agentHat !== "none" && (
          <g
            transform={`translate(${bodyOffsetX}, ${bodyOffsetY}) rotate(${torsoTiltDeg}, ${rotPivotX}, 10)`}
          >
            {agentHat === "beret" && (
              <g transform="translate(8.1, -0.05) rotate(-8)">
                <path d="M -0.15 -2.25 Q 0.25 -3.15 0.95 -2.95" fill="none" stroke={POP_PALETTE.ink} strokeWidth={0.48} strokeLinecap="round" />
                <path d="M -4.2 -0.35 C -4.65 -1.95, -2.2 -2.6, 0.35 -2.45 C 2.95 -2.3, 4.95 -1.5, 4.35 -0.25 C 3.95 0.38, -3.75 0.38, -4.2 -0.35 Z" fill={POP_PALETTE.mint} stroke={POP_PALETTE.ink} strokeWidth={0.34} strokeLinejoin="round" />
                <rect x={-3.55} y={-0.38} width={7.1} height={0.52} rx={0.24} fill={POP_PALETTE.mintDeep} stroke={POP_PALETTE.ink} strokeWidth={0.26} />
              </g>
            )}
            {agentHat === "cap" && (
              <g transform="translate(8.0, 0.05) rotate(6)">
                <circle cx={-0.2} cy={-2.75} r={0.42} fill={POP_PALETTE.orange} stroke={POP_PALETTE.ink} strokeWidth={0.26} />
                <path d="M -3.85 -0.25 C -3.85 -2.35, -2.0 -2.75, 0.0 -2.75 C 2.0 -2.75, 3.65 -2.25, 3.65 -0.25 Z" fill={POP_PALETTE.yellow} stroke={POP_PALETTE.ink} strokeWidth={0.34} strokeLinejoin="round" />
                <path d="M -3.95 -0.28 H 5.25 C 5.55 -0.28, 5.55 0.34, 4.95 0.34 H -3.85 C -4.15 0.34, -4.2 -0.28, -3.95 -0.28 Z" fill={POP_PALETTE.amberMid} stroke={POP_PALETTE.ink} strokeWidth={0.3} strokeLinejoin="round" />
              </g>
            )}
            {agentHat === "bucket" && (
              <g transform="translate(7.95, 0.05) rotate(-5)">
                <path d="M -3.1 -0.55 L -2.65 -2.55 C -2.55 -2.95, 2.55 -2.95, 2.65 -2.55 L 3.1 -0.55 Z" fill={POP_PALETTE.pink} stroke={POP_PALETTE.ink} strokeWidth={0.34} strokeLinejoin="round" />
                <rect x={-2.95} y={-1.08} width={5.9} height={0.5} rx={0.18} fill={POP_PALETTE.cream} stroke={POP_PALETTE.ink} strokeWidth={0.22} />
                <path d="M -4.65 0.42 C -4.25 -0.65, -3.2 -0.62, 0 -0.62 C 3.2 -0.62, 4.25 -0.65, 4.65 0.42 C 4.1 0.65, -4.1 0.65, -4.65 0.42 Z" fill={POP_PALETTE.pinkLight} stroke={POP_PALETTE.ink} strokeWidth={0.32} strokeLinejoin="round" />
              </g>
            )}
            {agentHat === "tophat" && (
              <g transform="translate(8.05, 0.05) rotate(7)">
                <path d="M -2.55 -0.3 L -2.85 -3.35 C -2.85 -3.65, 2.85 -3.65, 2.85 -3.35 L 2.55 -0.3 Z" fill="#3B2E52" stroke={POP_PALETTE.ink} strokeWidth={0.34} strokeLinejoin="round" />
                <rect x={-2.62} y={-1.05} width={5.24} height={0.62} rx={0.14} fill={POP_PALETTE.yellow} stroke={POP_PALETTE.ink} strokeWidth={0.22} />
                <path d="M -4.25 -0.15 C -3.9 -0.55, 3.9 -0.55, 4.25 -0.15 C 4.55 0.28, 3.95 0.45, 0 0.45 C -3.95 0.45, -4.55 0.28, -4.25 -0.15 Z" fill="#3B2E52" stroke={POP_PALETTE.ink} strokeWidth={0.32} strokeLinejoin="round" />
              </g>
            )}
          </g>
        )}

        {/* 手持与近身道具 */}
        {prop === "coffee" && (
          <CoffeeProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}
        {prop === "book" && (
          <BookProp
            pose={pose}
            bookProgress={bookProgress}
            outlineColor={outlineColor}
          />
        )}
        {prop === "keyboard" && (
          <KeyboardProp
            pose={pose}
            keyboardState={keyboardState}
            outlineColor={outlineColor}
          />
        )}
        {prop === "trumpet" && (
          <TrumpetProp
            pose={pose}
            progress={trumpetProgress !== undefined ? trumpetProgress : p}
            bodyColor={bodyColor}
          />
        )}

        {/* 胸前 3D 手臂互动层（捧书 / 弹琴 / 握小号 / L014 Dab / L015 扒窗 / 胸前拿取） */}
        {frontArms.length > 0 && (
          <g transform={upperBodyTransform}>{frontArms.map(renderBox)}</g>
        )}

        {prop === "juggle" && (
          <JuggleProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}
        {prop === "dj" && (
          <DjBoothProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}

        {/* 保留 showTalkBubble 兼容 */}
        {mouth === "talk" && showTalkBubble && (
          <g transform={`translate(${14.5 + bodyOffsetX}, ${-1.8 + bodyOffsetY})`}>
            <rect x={0} y={0} width={3.2} height={3.2} rx={0.4} fill="#FFFFFF" stroke="#11131F" strokeWidth={0.18} />
            <rect x={1.35} y={0.55} width={0.45} height={1.35} fill="#000000" />
            <rect x={1.35} y={2.25} width={0.45} height={0.45} fill="#000000" />
          </g>
        )}
      </g>
    </svg>
  );
};
