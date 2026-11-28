import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdPose } from "../components/clawd/types";
import {
  fourPointStarPath,
  PopLyricPhrase,
  type PopLetterSpec,
} from "../components/environment/ChorusLyrics";
import { POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import { MINI_CLAWD_BOTTOM, MINI_CLAWD_WIDTH } from "./ChorusCowork";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * L018（Try me! Try me!，71.613s–73.975s）方案 1：舞台内「一大一小叠罗汉 / 双人接力」
 *
 * 与 L015（独角戏钻终端 + 屏幕边缘巨型破框特写）拉开鲜明景别与叙事对比，
 * 把 L017 刚出场的戴薄荷贝雷帽小 Clawd 真正用活：
 * - 71.742s（第一声强拍，军鼓+鼓掌）：主角在中央利落弹跳亮相（高举右爪 + 笑眼），左侧小 Clawd 同步兴奋轻跳呼应，左上方弹出第一组 TRY ME!；
 * - 72.302s（中段底鼓）：小 Clawd 下蹲蓄力，72.46s 起沿高抛物线跃向舞台中央（配短促弧形速度线）；
 * - 72.863s（第二声强拍，军鼓+鼓掌）：小 Clawd 精准踩稳在主角头顶叠成“双层 Clawd 塔”！
 *   主角弹性承重压扁回弹、双爪张开稳稳托举；小 Clawd 顶上高举双爪欢呼、爆出短促漫画放射线与星芒，右上方弹出第二组 TRY ME!；
 * - 73.284s / 73.424s（双底鼓）：一大一小叠罗汉同步弹性共振轻弹两下；
 * - 73.68s–73.975s：两组 TRY ME! 弹缩收起，小 Clawd 从头顶轻巧跳回左侧原位（x = -268）落稳随拍轻晃，无缝交接 L019。
 */
export const L018_START_SEC = 71.613;
/** 第一声 Try me! 强拍命中（对齐 SD2_SNARE_0074 + SD2_CLAP_0077） */
export const L018_FIRST_HIT_SEC = 71.742;
/** 小 Clawd 下蹲蓄力起跳点（对齐 SD2_KICK_0080） */
export const L018_MINI_SQUAT_SEC = 72.302;
/** 小 Clawd 离地跃向主角头顶时刻 */
export const L018_MINI_LAUNCH_SEC = 72.46;
/** 第二声 Try me! 叠罗汉精准落顶锁死时刻（对齐 SD2_SNARE_0075 + SD2_CLAP_0078） */
export const L018_STACK_HIT_SEC = 72.863;
/** 双底鼓合拍共振时刻（SD2_KICK_0081 / SD2_KICK_0082） */
export const L018_DOUBLE_KICK_1_SEC = 73.284;
export const L018_DOUBLE_KICK_2_SEC = 73.424;
/** 小 Clawd 从主角头顶跳回左侧起跳时刻 */
export const L018_DISMOUNT_START_SEC = 73.68;
/** 小 Clawd 回到左侧台面落稳时刻 */
export const L018_DISMOUNT_LAND_SEC = 73.95;
/** L018 结束时刻（进入 L019） */
export const L018_END_SEC = 73.975;

const MINI_HOME_X = -268;
/**
 * 小 Clawd (width = 148, bottom = 174) 脚底精准对齐主角 (width = 310, bottom = 162) 头顶时的基准 Y 偏移：
 * - 主角 1 unit = 310 / 22.4 = 13.8393px，脚底 bottom ≈ 186.9px，头顶 bottom ≈ 325.3px；
 * - 小 Clawd 1 unit = 148 / 22.4 = 6.6071px，脚底 bottom = 174 + 1.8 * 6.6071 ≈ 185.9px；
 * - 略压 1.5px 轮廓自然重合：-(323.8 - 185.9) ≈ -138px。
 */
const STACK_BASE_Y = -138;
const MAIN_UNIT_PX = 310 / 22.4;
const MAIN_HEIGHT_PX = 10 * MAIN_UNIT_PX;

const L018_FIRST_LETTERS: readonly PopLetterSpec[] = [
  { ch: "T", fill: POP_PALETTE.mint, rot: -6, dy: 3 },
  { ch: "R", fill: POP_PALETTE.yellow, rot: 4, dy: -4 },
  { ch: "Y", fill: POP_PALETTE.pink, rot: -5, dy: 2 },
  { ch: " ", fill: POP_PALETTE.yellow, rot: 0, dy: 0 },
  { ch: "M", fill: POP_PALETTE.yellow, rot: 5, dy: -3 },
  { ch: "E", fill: POP_PALETTE.mint, rot: -4, dy: 3 },
  { ch: "!", fill: POP_PALETTE.pink, rot: 8, dy: -5, scale: 1.14 },
];

const L018_SECOND_LETTERS: readonly PopLetterSpec[] = [
  { ch: "T", fill: POP_PALETTE.pink, rot: -6, dy: 4 },
  { ch: "R", fill: POP_PALETTE.mint, rot: 5, dy: -4 },
  { ch: "Y", fill: POP_PALETTE.yellow, rot: -4, dy: 2 },
  { ch: " ", fill: POP_PALETTE.yellow, rot: 0, dy: 0 },
  { ch: "M", fill: POP_PALETTE.pink, rot: 4, dy: -4 },
  { ch: "E", fill: POP_PALETTE.yellow, rot: -5, dy: 3 },
  { ch: "!", fill: POP_PALETTE.mint, rot: 10, dy: -6, scale: 1.18 },
];

/** 短促弹性脉冲（0 -> 峰值 -> 0） */
function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

/**
 * L018 主角舞台定位：
 * - 第一声 71.742s 利落向上弹跳亮相（-34px）；
 * - 第二声叠罗汉期间稳站舞台中央（x = 0, y = 0），靠弹性压扁与回弹表达承重。
 */
export function resolveChorusTryMe2Placement(sec: number): ClawdStagePlacement {
  const firstHop =
    sec >= L018_FIRST_HIT_SEC && sec <= L018_FIRST_HIT_SEC + 0.24
      ? -34 * Math.sin(clamp01((sec - L018_FIRST_HIT_SEC) / 0.24) * Math.PI)
      : 0;

  return {
    x: 0,
    y: firstHop,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/**
 * L018 主角姿态、表情与视线编排：
 * 1) 71.613s–71.742s：微蹲蓄力；71.742s 弹跳高举右爪招牌亮相 + ^ ^ 笑眼；
 * 2) 72.46s–72.863s：抬头追踪空中飞来的小 Clawd，微扎稳马步张开双爪准备接住；
 * 3) 72.863s–73.68s：被小 Clawd 踩中瞬间弹性承重压扁 -> 回弹稳托，双底鼓（73.284s / 73.424s）轻弹共振；
 * 4) 73.68s–73.975s：小 Clawd 跳下时轻舒一口气微弹回稳，微笑目送回左侧。
 */
export function resolveChorusTryMe2Actor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 1. 第一声蓄力 & 亮相高举右爪
  const preSquat1 = pulseSin(sec, L018_START_SEC, L018_FIRST_HIT_SEC - L018_START_SEC);
  const firstShow =
    smoothStep(sec, L018_FIRST_HIT_SEC - 0.02, L018_FIRST_HIT_SEC + 0.06) *
    (1 - smoothStep(sec, 72.24, 72.44));
  const land1Squash = pulseSin(sec, L018_FIRST_HIT_SEC + 0.22, 0.11);

  // 2. 第二声叠罗汉：落顶瞬间承重弹性压扁 + 回弹 + 双底鼓共振 + 跳离轻弹
  const stackActive =
    smoothStep(sec, L018_STACK_HIT_SEC - 0.02, L018_STACK_HIT_SEC + 0.04) *
    (1 - smoothStep(sec, L018_DISMOUNT_START_SEC, L018_DISMOUNT_START_SEC + 0.12));

  const sinceStack = sec - L018_STACK_HIT_SEC;
  let stackSquash = 0;
  if (sinceStack >= 0 && sinceStack < 0.24) {
    if (sinceStack < 0.1) {
      // 落顶瞬间明显弹性压扁
      stackSquash = Math.sin((sinceStack / 0.1) * Math.PI) * 0.17;
    } else {
      // 回弹微微拉高再稳锁
      stackSquash = -Math.sin(((sinceStack - 0.1) / 0.14) * Math.PI) * 0.055;
    }
  }

  // 73.284s / 73.424s 双底鼓轻快弹性共振
  const kickBounce1 = pulseSin(sec, L018_DOUBLE_KICK_1_SEC, 0.11) * 0.085;
  const kickBounce2 = pulseSin(sec, L018_DOUBLE_KICK_2_SEC, 0.11) * 0.095;
  // 小 Clawd 起跳离顶瞬间的反作用微压
  const dismountPush = pulseSin(sec, L018_DISMOUNT_START_SEC, 0.12) * 0.07;

  const totalSquash =
    preSquat1 * 0.1 +
    land1Squash * 0.08 +
    stackSquash +
    kickBounce1 +
    kickBounce2 +
    dismountPush;

  // 叠加阶段主角保持稳重微律动，避免晃动过大让头顶小 Clawd 失稳
  const swayDamp = 1 - stackActive * 0.65;

  const braceArms =
    smoothStep(sec, 72.56, 72.82) *
    (1 - smoothStep(sec, L018_DISMOUNT_START_SEC + 0.04, L018_DISMOUNT_START_SEC + 0.22));

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetX: idle.bodyOffsetX * swayDamp,
    bodyOffsetY: idle.bodyOffsetY * swayDamp + totalSquash * 0.35,
    torsoTiltDeg:
      idle.torsoTiltDeg * swayDamp + 5.5 * firstShow,
    // 体积守恒 squash & stretch
    scaleX: 1 + totalSquash,
    scaleY: 1 / (1 + totalSquash),
    // 画面左侧爪（角色右手）：亮相期微外展；叠罗汉期向左侧伸展稳住平衡
    leftArmExtend: idle.leftArmExtend + 0.22 * firstShow + 0.44 * braceArms,
    leftArmOffsetY: idle.leftArmOffsetY - 0.35 * firstShow - 0.52 * braceArms,
    // 画面右侧爪（角色左手）：第一声高举亮相；叠罗汉期向右侧伸展稳住平衡
    rightArmExtend: idle.rightArmExtend + 0.36 * firstShow + 0.44 * braceArms,
    rightArmOffsetY: idle.rightArmOffsetY - 1.55 * firstShow - 0.52 * braceArms,
  };

  // 眼神：第一声直视前方 -> 追踪左上方飞跃的小 Clawd -> 叠罗汉期向上微瞥得意 -> 目送跳回左侧
  const lookX = interpolate(
    sec,
    [71.613, 72.3, 72.46, 72.72, 72.86, 73.68, 73.84, 73.975],
    [0, 0, -0.38, -0.18, 0, 0, -0.34, -0.12],
    CLAMP,
  );
  const lookY = interpolate(
    sec,
    [71.613, 72.3, 72.48, 72.72, 72.86, 73.68, 73.84, 73.975],
    [0, 0, -0.34, -0.44, -0.24, -0.2, -0.1, 0],
    CLAMP,
  );

  const isHappy =
    (sec >= L018_FIRST_HIT_SEC && sec < 72.34) ||
    (sec >= L018_STACK_HIT_SEC && sec < L018_DISMOUNT_LAND_SEC);

  return {
    ...base,
    action: "idle",
    eyes: isHappy ? "happy" : "normal",
    lookOffset: { x: lookX, y: lookY },
    pose,
  };
}

export interface ChorusTryMe2PerformanceProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
  /** 主角实时姿态与位置，用于让叠罗汉小 Clawd 100% 物理咬合主角头顶高度 */
  mainActor: ClawdActorState;
  mainPlacement: ClawdStagePlacement;
}

/**
 * L018 协同演出层（并跨段无缝接管 L017 留驻的第 1 个小 Clawd Agent）：
 * - 当 sec >= L018_START_SEC 时，由本组件接管左侧戴贝雷帽小 Clawd 的渲染（与 L017 末尾位置/晃动无缝衔接，零闪烁）；
 * - L018 期间演绎「第一声齐跳呼应 → 抛物线飞跃 → 第二声头顶叠罗汉高举双爪 → 双底鼓共振 → 轻巧跳回左侧」；
 * - 舞台上方弹出两组对称错落的波普贴纸大字 TRY ME!（±14°），搭配起跳弧线残影与落顶短促漫画放射线/星芒；
 * - L018 结束后（sec >= L018_END_SEC），小 Clawd 继续稳驻舞台左侧随全局节拍轻晃，等待后续段落。
 */
export const ChorusTryMe2Performance: React.FC<ChorusTryMe2PerformanceProps> = ({
  sec,
  rhythm,
  mainActor,
  mainPlacement,
}) => {
  if (sec < L018_START_SEC || sec >= L018_END_SEC) return null;

  const miniIdle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 实时计算主角头顶因 scaleY / bodyOffsetY / placement.y 产生的垂直位移（确保叠罗汉严丝合缝）
  const mainScaleY = mainActor.pose?.scaleY ?? 1;
  const mainBodyOffsetY = mainActor.pose?.bodyOffsetY ?? 0;
  const mainHeadOffsetY =
    mainPlacement.y +
    (1 - mainScaleY) * MAIN_HEIGHT_PX +
    mainBodyOffsetY * MAIN_UNIT_PX;

  // 计算小 Clawd 的实时位置、旋转、缩放与手臂姿态
  let miniX = MINI_HOME_X;
  let miniY = 0;
  let miniRot = 0;
  let miniScaleX = 1;
  let miniScaleY = 1;
  let danceGain = 1;
  let cheerArms = 0;
  let miniHappy = false;
  let miniLookX = 0.24;
  let miniLookY = 0;

  if (sec < L018_MINI_SQUAT_SEC) {
    // 阶段 1：第一声 Try me! 原地兴奋跟着轻跳呼应
    const hop1 = pulseSin(sec, L018_FIRST_HIT_SEC, 0.22);
    const sq1 = pulseSin(sec, L018_FIRST_HIT_SEC + 0.21, 0.09);
    miniX = MINI_HOME_X;
    miniY = -24 * hop1;
    miniScaleX = 1 - hop1 * 0.08 + sq1 * 0.1;
    miniScaleY = 1 / miniScaleX;
    cheerArms = hop1 * 0.72;
    miniHappy = sec >= L018_FIRST_HIT_SEC && sec < L018_FIRST_HIT_SEC + 0.34;
    miniLookX = 0.42;
    miniLookY = -0.14 * hop1;
  } else if (sec < L018_MINI_LAUNCH_SEC) {
    // 阶段 2：72.302s–72.46s 下蹲蓄力瞄准主角头顶
    const u = clamp01(
      (sec - L018_MINI_SQUAT_SEC) / (L018_MINI_LAUNCH_SEC - L018_MINI_SQUAT_SEC),
    );
    const squat = Math.sin(u * Math.PI * 0.85);
    danceGain = 1 - u;
    miniX = MINI_HOME_X;
    miniY = 0;
    miniScaleX = 1 + 0.18 * squat;
    miniScaleY = 1 / miniScaleX;
    miniRot = 6 * squat;
    miniLookX = 0.5;
    miniLookY = -0.34;
  } else if (sec < L018_STACK_HIT_SEC) {
    // 阶段 3：72.46s–72.863s 高抛物线飞跃向主角头顶
    const u = clamp01(
      (sec - L018_MINI_LAUNCH_SEC) / (L018_STACK_HIT_SEC - L018_MINI_LAUNCH_SEC),
    );
    const easeX = smoothStep(u, 0, 1);
    const targetStackY = STACK_BASE_Y + mainHeadOffsetY;
    const arcLift = Math.sin(u * Math.PI) * 185;

    danceGain = 0;
    miniX = MINI_HOME_X * (1 - easeX);
    miniY = targetStackY * u - arcLift;
    // 空中顺势前倾旋转，落顶瞬间回正
    miniRot = interpolate(u, [0, 0.35, 0.78, 1], [16, 12, -8, 0], CLAMP);
    const stretch = Math.sin(u * Math.PI) * 0.14;
    miniScaleX = 1 - stretch * 0.8;
    miniScaleY = 1 + stretch;
    cheerArms = smoothStep(u, 0.25, 0.85) * 0.65;
    miniHappy = u > 0.35;
    miniLookX = interpolate(u, [0, 0.7, 1], [0.46, 0.2, 0], CLAMP);
    miniLookY = interpolate(u, [0, 0.5, 1], [-0.24, 0.16, 0.08], CLAMP);
  } else if (sec < L018_DISMOUNT_START_SEC) {
    // 阶段 4：72.863s–73.68s 精准踩稳在主角头顶叠罗汉欢呼！
    const sinceStack = sec - L018_STACK_HIT_SEC;
    const landSq =
      sinceStack < 0.12
        ? Math.sin((sinceStack / 0.12) * Math.PI) * 0.15
        : sinceStack < 0.24
          ? -Math.sin(((sinceStack - 0.12) / 0.12) * Math.PI) * 0.05
          : 0;

    // 随双底鼓在头顶一起俏皮轻弹
    const k1 = pulseSin(sec, L018_DOUBLE_KICK_1_SEC, 0.11);
    const k2 = pulseSin(sec, L018_DOUBLE_KICK_2_SEC, 0.11);
    const miniHopOnHead = -(k1 * 9 + k2 * 11);

    danceGain = 0.25;
    miniX = 0;
    miniY = STACK_BASE_Y + mainHeadOffsetY + miniHopOnHead;
    miniScaleX = 1 + landSq;
    miniScaleY = 1 / miniScaleX;
    miniRot = Math.sin(sinceStack * Math.PI * 3.6) * 2.4;
    cheerArms = 1;
    miniHappy = true;
    miniLookX = 0;
    miniLookY = 0;
  } else if (sec < L018_DISMOUNT_LAND_SEC) {
    // 阶段 5：73.68s–73.95s 轻巧抛物线跳回舞台左侧原位
    const u = clamp01(
      (sec - L018_DISMOUNT_START_SEC) /
        (L018_DISMOUNT_LAND_SEC - L018_DISMOUNT_START_SEC),
    );
    const easeX = smoothStep(u, 0, 1);
    const startY = STACK_BASE_Y + mainHeadOffsetY;
    const arcLift = Math.sin(u * Math.PI) * 92;

    danceGain = 0;
    miniX = MINI_HOME_X * easeX;
    miniY = startY * (1 - u) - arcLift;
    miniRot = interpolate(u, [0, 0.45, 0.88, 1], [-14, -10, 6, 0], CLAMP);
    const stretch = Math.sin(u * Math.PI) * 0.12;
    miniScaleX = 1 - stretch * 0.78;
    miniScaleY = 1 + stretch;
    cheerArms = (1 - u) * 0.55;
    miniHappy = true;
    miniLookX = interpolate(u, [0, 1], [-0.3, 0.24], CLAMP);
    miniLookY = 0.18 * Math.sin(u * Math.PI);
  } else {
    // 阶段 6：落地弹性回稳后，恢复 L017 结尾的左侧随拍轻晃（跨段留驻）
    const landBackSq = pulseSin(sec, L018_DISMOUNT_LAND_SEC, 0.11) * 0.12;
    danceGain = smoothStep(
      sec,
      L018_DISMOUNT_LAND_SEC,
      L018_DISMOUNT_LAND_SEC + 0.14,
    );
    miniX = MINI_HOME_X;
    miniY = 0;
    miniScaleX = 1 + landBackSq;
    miniScaleY = 1 / miniScaleX;
    miniLookX = 0.24;
    miniLookY = 0;
  }

  const danceSway =
    (rhythm?.sway ?? Math.sin(sec * Math.PI * 3.5)) * 3.8 * danceGain;
  const danceBounce = (rhythm?.pulse ?? 0) * 0.36 * danceGain;

  const miniPose: ClawdPose = {
    ...miniIdle,
    bodyOffsetX: miniIdle.bodyOffsetX * danceGain + danceSway * 0.18,
    bodyOffsetY: miniIdle.bodyOffsetY * danceGain + danceBounce,
    torsoTiltDeg: miniIdle.torsoTiltDeg * danceGain + danceSway * 1.15 + miniRot,
    scaleX: miniScaleX * (1 + danceBounce * 0.06),
    scaleY: miniScaleY * (1 - danceBounce * 0.05),
    leftArmExtend: miniIdle.leftArmExtend + 0.36 * cheerArms,
    leftArmOffsetY: miniIdle.leftArmOffsetY - 1.48 * cheerArms,
    rightArmExtend: miniIdle.rightArmExtend + 0.36 * cheerArms,
    rightArmOffsetY: miniIdle.rightArmOffsetY - 1.48 * cheerArms,
  };

  // 短促漫画特效 1：起跳空中弧形速度线（顺着小 Clawd 真实飞行轨迹自然生长，落地后从尾部顺向收拢淡出）
  const showJumpArc = sec >= L018_MINI_LAUNCH_SEC && sec <= L018_STACK_HIT_SEC + 0.2;
  const jumpFlightU = clamp01(
    (sec - L018_MINI_LAUNCH_SEC) / (L018_STACK_HIT_SEC - L018_MINI_LAUNCH_SEC),
  );
  const jumpFadeOutT = clamp01((sec - L018_STACK_HIT_SEC) / 0.18);

  /** 小 Clawd 空中抛物线某时刻 u ∈ [0, 1] 的躯干中心屏幕坐标 */
  const sampleMiniJumpPoint = (u: number, dx = 0, dy = 0) => {
    const ex = smoothStep(u, 0, 1);
    const px = 640 + MINI_HOME_X * (1 - ex) + dx;
    const py = 494 + STACK_BASE_Y * u - Math.sin(u * Math.PI) * 185 + dy;
    return { x: px, y: py };
  };

  /** 构建仅从 uStart 生长到 uEnd 的离散手绘虚线段，绝不提前露出未飞过的轨迹 */
  const buildTrailSegments = (
    uStart: number,
    uEnd: number,
    dashCount: number,
    dx = 0,
    dy = 0,
  ) => {
    const segs: { d: string; opacity: number }[] = [];
    if (uEnd <= uStart + 0.01) return segs;
    const step = 1 / dashCount;
    for (let i = 0; i < dashCount; i++) {
      const s0 = i * step;
      const s1 = s0 + step * 0.56;
      const segStart = Math.max(s0, uStart);
      const segEnd = Math.min(s1, uEnd);
      if (segEnd <= segStart + 0.006) continue;
      const p0 = sampleMiniJumpPoint(segStart, dx, dy);
      const pm = sampleMiniJumpPoint((segStart + segEnd) * 0.5, dx, dy);
      const p1 = sampleMiniJumpPoint(segEnd, dx, dy);
      // 越靠近小 Clawd 当前位置越亮，起跳尾端略淡
      const headRatio = clamp01((segEnd - uStart) / Math.max(0.15, uEnd - uStart));
      segs.push({
        d: `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${pm.x.toFixed(1)} ${pm.y.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
        opacity: 0.35 + 0.65 * headRatio,
      });
    }
    return segs;
  };

  // 短促漫画特效 2：叠罗汉落顶瞬间的放射线与星芒（72.863s–73.08s，0.21s）
  const showStackBurst =
    sec >= L018_STACK_HIT_SEC && sec <= L018_STACK_HIT_SEC + 0.22;
  const stackBurstT = clamp01((sec - L018_STACK_HIT_SEC) / 0.21);

  return (
    <>
      {/* 1. 舞台上方波普卡通大字 TRY ME! × 2 + 瞬时漫画点缀（位于聚光灯暗场之上 zIndex: 8） */}
      {sec <= L018_END_SEC + 0.06 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 8,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          {/* 第一声 TRY ME!（左上方 -14° 清爽倾斜，避开中央叠罗汉区，保留至句尾） */}
          <PopLyricPhrase
            letters={L018_FIRST_LETTERS}
            cx={286}
            cy={168}
            fontSize={76}
            baseRotateDeg={-14}
            enterSec={L018_FIRST_HIT_SEC}
            exitStartSec={L018_DISMOUNT_START_SEC}
            exitEndSec={L018_END_SEC}
            sec={sec}
            starOffsets={[
              { x: -206, y: -32, r: 16, color: POP_PALETTE.yellow, rot: -15 },
              { x: 198, y: 30, r: 13, color: POP_PALETTE.mint, rot: 18 },
            ]}
          />

          {/* 第二声 TRY ME!（右上方 +14° 对称错落，卡叠罗汉精准落顶瞬间弹出） */}
          <PopLyricPhrase
            letters={L018_SECOND_LETTERS}
            cx={994}
            cy={186}
            fontSize={80}
            baseRotateDeg={14}
            enterSec={L018_STACK_HIT_SEC}
            exitStartSec={L018_DISMOUNT_START_SEC}
            exitEndSec={L018_END_SEC}
            sec={sec}
            showArcBurst
            starOffsets={[
              { x: -214, y: -30, r: 17, color: POP_PALETTE.pink, rot: -12 },
              { x: 218, y: -24, r: 18, color: POP_PALETTE.yellow, rot: 14 },
              { x: 192, y: 36, r: 13, color: POP_PALETTE.mint, rot: -20 },
            ]}
          />

          {/* 叠罗汉精准落顶瞬间的短促头顶漫画放射线与手绘四角星芒 */}
          {showStackBurst && (
            <g opacity={(1 - stackBurstT) * 0.96}>
              {[
                { x: 544, y: 274, ang: -146, len: 32, c: POP_PALETTE.yellow },
                { x: 584, y: 234, ang: -116, len: 36, c: POP_PALETTE.mint },
                { x: 640, y: 218, ang: -90, len: 34, c: POP_PALETTE.pink },
                { x: 696, y: 234, ang: -64, len: 36, c: POP_PALETTE.yellow },
                { x: 736, y: 274, ang: -34, len: 32, c: POP_PALETTE.mint },
              ].map((ray, i) => {
                const rad = (ray.ang * Math.PI) / 180;
                const d0 = 4 + stackBurstT * 18;
                const d1 = d0 + ray.len * (1 - stackBurstT * 0.35);
                return (
                  <line
                    key={i}
                    x1={ray.x + Math.cos(rad) * d0}
                    y1={ray.y + Math.sin(rad) * d0}
                    x2={ray.x + Math.cos(rad) * d1}
                    y2={ray.y + Math.sin(rad) * d1}
                    stroke={ray.c}
                    strokeWidth={5.5 * (1 - stackBurstT * 0.4)}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* 接触点左右两颗手绘四角星芒 */}
              {[
                { x: 552 - stackBurstT * 16, y: 382 - stackBurstT * 10, r: 15, c: POP_PALETTE.yellow },
                { x: 728 + stackBurstT * 16, y: 382 - stackBurstT * 10, r: 15, c: POP_PALETTE.pink },
              ].map((st, idx) => (
                <g
                  key={idx}
                  transform={`translate(${st.x}, ${st.y}) scale(${1 - stackBurstT * 0.3})`}
                >
                  <path
                    d={fourPointStarPath(st.r)}
                    fill={st.c}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={3}
                    strokeLinejoin="round"
                  />
                </g>
              ))}
            </g>
          )}
        </svg>
      )}

      {/* 1.5 小 Clawd 抛物线起跳的动态手绘虚线弧迹（位于小 Clawd 背后 zIndex: 5，顺着小 Clawd 轨迹自然生长、绝不遮挡角色与贝雷帽） */}
      {showJumpArc && (() => {
        const uHead = Math.max(0, jumpFlightU - 0.035);
        const uTail = Math.max(0, jumpFlightU * 0.14 + jumpFadeOutT * 0.92);
        const overallOpacity = (1 - jumpFadeOutT * 0.85) * 0.92;
        const mainSegs = buildTrailSegments(uTail, uHead, 11, 0, 0);
        const subSegs = buildTrailSegments(
          Math.min(uHead, uTail + 0.04),
          Math.max(0, uHead - 0.04),
          9,
          10,
          14,
        );
        return (
          <svg
            width={1280}
            height={720}
            viewBox="0 0 1280 720"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 5,
              pointerEvents: "none",
              overflow: "visible",
            }}
          >
            <g opacity={overallOpacity}>
              {mainSegs.map((seg, i) => (
                <path
                  key={`m-${i}`}
                  d={seg.d}
                  fill="none"
                  stroke={POP_PALETTE.mint}
                  strokeWidth={5}
                  strokeLinecap="round"
                  opacity={seg.opacity}
                />
              ))}
              {subSegs.map((seg, i) => (
                <path
                  key={`s-${i}`}
                  d={seg.d}
                  fill="none"
                  stroke={POP_PALETTE.yellow}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  opacity={seg.opacity * 0.82}
                />
              ))}
            </g>
          </svg>
        );
      })()}

      {/* 2. 第 1 个小 Clawd Agent（接管 L017 跨段留驻；叠罗汉时位于主角前方 zIndex: 6，稳踩头顶） */}
      <AbsoluteFill style={{ zIndex: 6, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: MINI_CLAWD_BOTTOM,
            transform: `translateX(-50%) translateX(${miniX}px) translateY(${miniY}px)`,
            transformOrigin: "bottom center",
          }}
        >
          <Clawd
            width={MINI_CLAWD_WIDTH}
            pose={miniPose}
            action="idle"
            actionProgress={0}
            eyes={miniHappy ? "happy" : "normal"}
            mouth="none"
            outfit="none"
            prop="none"
            agentBadge
            agentHat="beret"
            lookOffset={{ x: miniLookX, y: miniLookY }}
            rhythm={rhythm}
          />
        </div>
      </AbsoluteFill>
    </>
  );
};
