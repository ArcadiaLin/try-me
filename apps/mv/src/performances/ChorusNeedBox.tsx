import React from "react";
import { interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import type { ClawdPose } from "../components/clawd/types";
import { ChorusGiftBox } from "../components/environment/ChorusGiftBox";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * L016（'Cause I bet I got what you really need，64.982s–67.205s）波普魔术礼盒表演：
 * - 64.92s–65.06s：承接 L015 底部巨型扒窗近景，干脆向视频底边外缩回；
 * - 65.08s–65.36s：卡 65.013s 句首重拍余势，从舞台底部终端中央一跃弹回舞台中心落稳；
 * - 65.40s–65.72s：Clawd 轻巧向左侧让位（x = -132），右侧台面弹性弹出波普塑料玩具风礼盒；
 * - 66.134s（军鼓+鼓掌重拍）：盒盖“啪！”弹飞，跃出 3 枚轻量波普符号（</>、创意灯泡、音符星芒），
 *   Clawd 同步扬爪 + ^ ^ 笑眼得意展示，上方右半区爆出波普大字 WHAT YOU REALLY NEED!；
 * - 66.975s–67.32s（句尾双鼓掌）：符号收回、礼盒合盖退场、歌词弹缩收起，Clawd 滑回中央站稳迎接 L017。
 */
export const L016_TRANSITION_START_SEC = 64.92;
export const L016_START_SEC = 64.982;
/** 底部巨型近景完全缩出视频底边时刻 */
export const L016_RETRACT_END_SEC = 65.06;
/** 正常尺寸从舞台中央终端弹跳升空的起始时刻 */
export const L016_JUMP_START_SEC = 65.08;
/** 落稳舞台中央台面的时刻 */
export const L016_LAND_SEC = 65.36;
/** 波普礼盒从右侧台面弹出的时刻（对齐 65.574s 底鼓前微提前启势） */
export const L016_BOX_ENTER_SEC = 65.54;
/** 礼盒“啪！”弹开并蹦出三枚符号的重拍时刻（严格对齐 SD2_SNARE_0068 / SD2_CLAP_0070: 66.134s） */
export const L016_BOX_OPEN_SEC = 66.134;
/** 句尾第一下鼓掌（66.975s）：符号收回、盒盖合上、歌词退场 */
export const L016_BOX_CLOSE_SEC = 66.975;
/** 礼盒与歌词完全退场时刻（贴近第二下鼓掌 67.256s） */
export const L016_BOX_EXIT_END_SEC = 67.26;
/** L016 人声结束时刻 */
export const L016_END_SEC = 67.205;
/** L016 舞台段结束 / 交接 L017 起点 */
export const L016_STAGE_END_SEC = 67.495;

/** L015 结尾的底部巨型扒窗常量（保持无缝衔接） */
const L015_BOTTOM_PEEK_Y = 510;
const L015_BOTTOM_PEEK_SCALE = 4.52;

/** 展示礼盒时 Clawd 的左侧站位（保证与右侧 cx = 762 的礼盒分列清晰、绝不遮挡） */
const PRESENT_CLAWD_X = -132;

export function resolveChorusNeedBoxPlacement(sec: number): ClawdStagePlacement {
  // 1. 承接 L015 底部扒窗特写，干脆向视频底边外缩回
  if (sec < L016_RETRACT_END_SEC) {
    const u = clamp01(
      (sec - L016_TRANSITION_START_SEC) /
        (L016_RETRACT_END_SEC - L016_TRANSITION_START_SEC),
    );
    const easeIn = u * u;
    return {
      x: 0,
      y: L015_BOTTOM_PEEK_Y + (960 - L015_BOTTOM_PEEK_Y) * easeIn,
      scale: L015_BOTTOM_PEEK_SCALE,
      rotateDeg: 0,
      opacity: 1,
      zIndex: 12,
    };
  }

  // 2. 1 帧藏匿切换回正常舞台比例
  if (sec < L016_JUMP_START_SEC) {
    return {
      x: 0,
      y: 220,
      scale: 1,
      rotateDeg: 0,
      opacity: 0,
      zIndex: 5,
      clipPath: "inset(0px 0px 186px 0px)",
    };
  }

  // 3. 从底部终端中央一跃弹回舞台正中并落稳
  if (sec < L016_LAND_SEC) {
    const t = clamp01(
      (sec - L016_JUMP_START_SEC) / (L016_LAND_SEC - L016_JUMP_START_SEC),
    );
    let y: number;
    if (t < 0.56) {
      // 向上弹射冲出终端至最高点 y = -52
      const u = t / 0.56;
      const easeOut = 1 - (1 - u) ** 2.6;
      y = 210 + (-52 - 210) * easeOut;
    } else {
      // 从最高点轻快落回舞台台面 y = 0
      const u = (t - 0.56) / 0.44;
      y = -52 * (1 - u * u);
    }
    return {
      x: 0,
      y,
      scale: 1,
      rotateDeg: 0,
      opacity: 1,
      zIndex: 5,
      // 刚开始钻出终端时保留底部裁切，离开台面后释放
      clipPath: y > 8 ? "inset(0px 0px 186px 0px)" : undefined,
    };
  }

  // 4. 轻巧滑向左侧展示位 -> 展示礼盒 -> 句尾滑回舞台中央迎接 L017
  const slideOut = smoothStep(sec, 65.4, 65.62);
  const slideBack = smoothStep(sec, 67.04, 67.32);
  const x = PRESENT_CLAWD_X * slideOut * (1 - slideBack);

  // 开盖瞬间（66.134s）小幅轻跃一下增加喜感
  const openHopT = clamp01((sec - L016_BOX_OPEN_SEC) / 0.16);
  const openHopY =
    sec >= L016_BOX_OPEN_SEC && sec <= L016_BOX_OPEN_SEC + 0.16
      ? -18 * Math.sin(openHopT * Math.PI)
      : 0;

  return {
    x,
    y: openHopY,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveChorusNeedBoxActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 1. 底部扒窗缩回期间保持双拳扒窗姿态无缝退出
  if (sec < L016_JUMP_START_SEC) {
    return {
      ...base,
      action: "idle",
      eyes: "happy",
      lookOffset: { x: 0, y: -0.1 },
      pose: {
        ...idle,
        bodyOffsetX: 0,
        bodyOffsetY: 0,
        torsoTiltDeg: 0,
        scaleX: 1,
        scaleY: 1,
        leftArmExtend: 0,
        rightArmExtend: 0,
        leftArmOffsetY: 0,
        rightArmOffsetY: 0,
        peekPawsProgress: 1,
      },
    };
  }

  // 2. 弹跳回中（滞空微拉长 + 落地弹性挤压）
  if (sec < L016_LAND_SEC) {
    const t = clamp01(
      (sec - L016_JUMP_START_SEC) / (L016_LAND_SEC - L016_JUMP_START_SEC),
    );
    const airStretch = Math.sin(t * Math.PI) * 0.12;
    return {
      ...base,
      action: "idle",
      eyes: "happy",
      lookOffset: { x: 0, y: -0.15 },
      pose: {
        ...idle,
        scaleX: 1 - airStretch * 0.85,
        scaleY: 1 + airStretch,
        leftArmExtend: 0.22 * Math.sin(t * Math.PI),
        rightArmExtend: 0.22 * Math.sin(t * Math.PI),
        leftArmOffsetY: idle.leftArmOffsetY - 0.8 * Math.sin(t * Math.PI),
        rightArmOffsetY: idle.rightArmOffsetY - 0.8 * Math.sin(t * Math.PI),
      },
    };
  }

  // 3. 落地缓冲（65.36s–65.50s）
  const sinceLand = sec - L016_LAND_SEC;
  const landSquash =
    sinceLand >= 0 && sinceLand < 0.14
      ? Math.sin((sinceLand / 0.14) * Math.PI) * 0.11 * (1 - sinceLand / 0.14)
      : 0;

  // 4. 魔术礼盒引出与开盖得意展示
  const presentIn = smoothStep(sec, 65.46, 65.64);
  const presentOut = 1 - smoothStep(sec, 66.98, 67.22);
  const presentGain = presentIn * presentOut;

  // 开盖瞬间（66.134s）扬爪展示 + 得意挺身
  const openReveal =
    smoothStep(sec, L016_BOX_OPEN_SEC - 0.02, L016_BOX_OPEN_SEC + 0.1) *
    (1 - smoothStep(sec, L016_BOX_CLOSE_SEC, L016_BOX_CLOSE_SEC + 0.16));

  const openPopSquash =
    sec >= L016_BOX_OPEN_SEC && sec < L016_BOX_OPEN_SEC + 0.16
      ? Math.sin(((sec - L016_BOX_OPEN_SEC) / 0.16) * Math.PI) * -0.07
      : 0;

  const isHappy =
    (sec >= L016_BOX_OPEN_SEC && sec < L016_BOX_CLOSE_SEC + 0.08) ||
    sinceLand < 0.14;

  // 视线：礼盒刚出现时瞥向右侧礼盒，开盖展示后愉快地偏向观众+礼盒之间，最后回正
  const lookX = interpolate(
    sec,
    [65.4, 65.6, 66.1, 66.35, 67.0, 67.26],
    [0, 0.34, 0.36, 0.18, 0.14, 0],
    CLAMP,
  );
  const lookY = interpolate(
    sec,
    [65.4, 65.6, 66.13, 66.35, 67.0, 67.26],
    [0, 0.08, -0.14, -0.06, 0, 0],
    CLAMP,
  );

  const pose: ClawdPose = {
    ...idle,
    scaleX: idle.scaleX * (1 + landSquash + openPopSquash),
    scaleY: idle.scaleY * (1 - landSquash * 0.85 - openPopSquash * 0.85),
    torsoTiltDeg: idle.torsoTiltDeg + 3.2 * presentGain - 4.5 * openReveal,
    // 右爪朝右侧礼盒做“请看 / 魔术揭晓”轻扬手势，左爪自然微收稳住平衡
    rightArmExtend: idle.rightArmExtend + 0.25 * presentGain + 0.28 * openReveal,
    rightArmOffsetY:
      idle.rightArmOffsetY - 0.25 * presentGain - 0.72 * openReveal,
    leftArmExtend: idle.leftArmExtend - 0.08 * presentGain + 0.12 * openReveal,
    leftArmOffsetY: idle.leftArmOffsetY - 0.2 * openReveal,
  };

  return {
    ...base,
    action: "idle",
    eyes: isHappy ? "happy" : "normal",
    lookOffset: { x: lookX, y: lookY },
    pose,
  };
}

export interface ChorusNeedBoxPerformanceProps {
  sec: number;
}

export const ChorusNeedBoxPerformance: React.FC<
  ChorusNeedBoxPerformanceProps
> = ({ sec }) => {
  return (
    <ChorusGiftBox
      sec={sec}
      landSec={L016_LAND_SEC}
      boxEnterSec={L016_BOX_ENTER_SEC}
      boxOpenSec={L016_BOX_OPEN_SEC}
      boxCloseSec={L016_BOX_CLOSE_SEC}
      boxExitEndSec={L016_BOX_EXIT_END_SEC}
    />
  );
};
