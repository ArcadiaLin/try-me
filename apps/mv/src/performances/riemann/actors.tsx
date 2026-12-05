import React from "react";
import { interpolate } from "remotion";
import { resolveClawdPose } from "../../animation/clawd/blend";
import {
  CLAMP,
  pulseSin,
  smoothStep,
} from "../../animation/clawd/motion-style";
import {
  MINI_CLAWD_ROSTER,
  MINI_CLAWD_STANDARD_BOTTOM,
  MiniClawdSlot,
} from "../../components/clawd/MiniClawdSquad";
import type { ClawdEyes, ClawdPose } from "../../components/clawd/types";
import type { ClawdRhythmMotion } from "../../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "../types";
import {
  S004_CASE_IN,
  S004_CASE_SETTLE,
  S004_CHIP1_TOSS,
  S004_CHIP2_TOSS,
  S004_START,
  S005_CHIP3_TOSS,
  S005_CHIP4_TOSS,
  S005_FIX_19,
  S005_FLIP_SIZE_PAGE,
  S005_JAM_HIT,
  S005_PROUD_START,
  S006_LEFT_HANDOFF,
  S006_LEFT_TEAR,
  S006_LEFT_WALK_START,
  S006_START,
  S007_END,
  S007_RIGHT_HANDOFF,
  S007_RIGHT_TEAR,
  S007_RIGHT_WALK_START,
  S008_DREAM_START,
  S008_FRENZY_START,
  S008_SIT_START,
  S008_START,
  S009_LEVENT_PING,
  S010_END,
  S010_START,
  S010_STEP2_LOCK,
  S010_SWAP_THIN,
  S010_WRITE_SQRT,
  S011_START,
  S011_STEP_1,
  S011_STEP_2,
  S011_STEP_3_GLANCE,
  S011_STEP_3_PLACE,
  S012_ALIGN_H,
  S012_CATCH_REM,
  S012_RETRACT_SCROLLS,
  S012_START,
  S013_CLASP_SHOW,
  S013_START,
  S014_START,
  S015_CHK_KERNELS,
  S015_EXIT_START,
  S015_QED_STAMP,
  S015_START,
  QED_HOP_DUR,
  QED_HOP_HEIGHT,
  QED_HOP_LEAD,
  STAIR_BLOCKS,
  STAIR_COLLAPSE_END,
  stairCollapseProgress,
} from "./timeline";

const STAIR_HOP_HEIGHT = 28;

/**
 * D049 台阶主线：采样主角踩在台阶上的高度、每次垫入新一级时的弹性小跳与落地轻压。
 * 底座（L041）→ 两级草稿砖（L041–L042）→ 休息平台 → Θ 模块（L045–L046）→ ∎（L050），
 * 主角一直站在顶端，L050 句尾台阶收场时才落回地面。
 */
function sampleStairMotion(sec: number): {
  elev: number;
  hopY: number;
  landSquash: number;
} {
  let elev = 0;
  let hopY = 0;
  let landSquash = 0;
  for (const b of STAIR_BLOCKS) {
    if (b.kind === "qed") {
      // ∎：提前起跳，落块接触帧时主角仍在空中，随后稳稳落在 ∎ 上
      elev += smoothStep(sec, b.t, b.t + 0.18) * b.h;
      const hop = pulseSin(sec, b.t - QED_HOP_LEAD, QED_HOP_DUR);
      hopY = Math.max(hopY, hop * QED_HOP_HEIGHT);
      const landAt = b.t - QED_HOP_LEAD + QED_HOP_DUR;
      landSquash = Math.max(landSquash, pulseSin(sec, landAt - 0.02, 0.16) * 1.2);
      continue;
    }
    // 起跳窗口 [t - 0.08, t + 0.16]：主角小蹦一下，新台阶正好垫到脚下
    elev += smoothStep(sec, b.t - 0.04, b.t + 0.16) * b.h;
    hopY = Math.max(hopY, pulseSin(sec, b.t - 0.08, 0.24) * STAIR_HOP_HEIGHT);
    landSquash = Math.max(landSquash, pulseSin(sec, b.t + 0.13, 0.14));
  }
  // L050 句尾台阶收场：主角干脆重力直落地面，衔接 L051
  const collapse = stairCollapseProgress(sec);
  const fall = collapse * collapse;
  const dropSquash = pulseSin(sec, STAIR_COLLAPSE_END, 0.12);
  return {
    elev: elev * (1 - fall),
    hopY: hopY * (1 - collapse),
    landSquash: Math.max(landSquash * (1 - collapse), dropSquash * 1.15),
  };
}

/** 跳跃进度（0 地面 → 1 最高），用于姿态拉伸 */
function stairAirT(hopY: number): number {
  return Math.min(1, hopY / STAIR_HOP_HEIGHT);
}

export function resolveRiemannMainPlacement(sec: number): ClawdStagePlacement {
  // 从 Chorus2Riemann 叹气原地 x=+76 丝滑过渡到舞台中央研究位 x=0，迎接 #2 搬来的提箱
  const toCenter = smoothStep(sec, S004_START, S004_CASE_SETTLE);
  let x = interpolate(toCenter, [0, 1], [76, 0], CLAMP);

  // L049–L050（162.56s → 169.18s）：颤抖强度随等待递增，但即使最强也克制柔和（最大 0.90px）
  if (sec >= 162.56 && sec < S015_QED_STAMP) {
    const tRamp = smoothStep(sec, 162.56, S015_CHK_KERNELS);
    const amp = 0.16 + 0.74 * tRamp * tRamp;
    x += Math.sin(sec * 44) * amp;
  }

  const { elev, hopY } = sampleStairMotion(sec);
  const y = -(elev + hopY);

  return {
    x,
    y,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveRiemannMainActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── S004 + S005 · L039–L040：左 #2 搬提箱到胸前 → 右 #3 依次递 11/13/17/19 → 主角接住往里按 → 19 卡住 → #3 拨正 → 得意被 SIZE CHECK 打断 ──
  if (sec < S006_START) {
    const tosses = [
      S004_CHIP1_TOSS,
      S004_CHIP2_TOSS,
      S005_CHIP3_TOSS,
      S005_CHIP4_TOSS,
    ];
    let pressPulse = 0;
    let catchReach = 0;
    for (const ts of tosses) {
      catchReach = Math.max(catchReach, pulseSin(sec, ts + 0.16, 0.24));
      pressPulse = Math.max(pressPulse, pulseSin(sec, ts + 0.34, 0.22));
    }

    const isJammedPhase = sec >= S005_JAM_HIT && sec < S005_FIX_19;
    const lookDownJam = smoothStep(sec, S005_JAM_HIT + 0.15, S005_JAM_HIT + 0.35);

    const proud =
      smoothStep(sec, S005_PROUD_START, S005_PROUD_START + 0.18) *
      (1 - smoothStep(sec, S005_FLIP_SIZE_PAGE + 0.08, S005_FLIP_SIZE_PAGE + 0.36));
    // 听到左侧 #2 冒泡提醒 SIZE CHECK，主角先转头看左愣住，随即无奈闭眼微微塌肩垂爪
    const helpless = smoothStep(
      sec,
      S005_FLIP_SIZE_PAGE + 0.25,
      S005_FLIP_SIZE_PAGE + 0.65,
    );

    const eyes: ClawdEyes =
      helpless > 0.45
        ? "closed"
        : (sec >= S005_CHIP3_TOSS + 0.25 && sec < S005_JAM_HIT + 0.18) ||
            (sec >= S005_PROUD_START && sec < S005_FLIP_SIZE_PAGE + 0.12)
          ? "happy"
          : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY:
        idle.bodyOffsetY * 0.35 +
        0.18 * pressPulse -
        0.14 * proud +
        0.24 * helpless,
      torsoScaleX: 1 + 0.04 * helpless,
      torsoScaleY: 1 - 0.05 * helpless,
      torsoTiltDeg:
        idle.torsoTiltDeg * 0.3 +
        4.2 * catchReach -
        3.5 * pressPulse -
        3 * proud -
        4.2 * helpless,
      rightArmExtend:
        idle.rightArmExtend + 0.52 * catchReach + 0.5 * proud - 0.15 * helpless,
      rightArmOffsetY:
        idle.rightArmOffsetY -
        0.72 * catchReach +
        0.48 * pressPulse -
        1.15 * proud +
        0.38 * helpless,
      leftArmExtend: idle.leftArmExtend + 0.45 * proud - 0.15 * helpless,
      leftArmOffsetY:
        idle.leftArmOffsetY +
        0.25 * pressPulse -
        1.1 * proud +
        0.38 * helpless,
    };

    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: {
        x:
          sec >= S005_FLIP_SIZE_PAGE
            ? -0.58
            : catchReach > 0.2
              ? 0.45
              : isJammedPhase
                ? 0.28
                : 0,
        y:
          sec >= S005_FLIP_SIZE_PAGE
            ? helpless > 0.45
              ? 0.2
              : -0.28
            : isJammedPhase
              ? 0.48 * lookDownJam
              : pressPulse > 0.2
                ? 0.42
                : 0.15,
      },
    };
  }

  // ── S006 + S007 · L041–L042（D049）：草稿页不再递到手里，而是折成纸砖塞到脚下 → 主角逐级轻跳登高 ──
  if (sec < S008_START) {
    const { hopY, landSquash } = sampleStairMotion(sec);
    const airT = stairAirT(hopY);

    let lookSide = 0;
    let lookDown = 0.1;
    if (sec < S006_LEFT_WALK_START) {
      // 刚站上底座，两位助手背身埋头写，主角好奇瞄左边
      lookSide = -0.35;
    } else if (sec < S006_LEFT_HANDOFF + 0.3) {
      // #2 抱着撕下的草稿走来，主角低头看它往脚下塞
      lookSide = -0.5;
      lookDown = 0.42;
    } else if (sec < S007_RIGHT_WALK_START) {
      // 站上第 1 级，得意地往前看
      lookSide = 0.05;
      lookDown = -0.12;
    } else if (sec < S007_RIGHT_HANDOFF + 0.3) {
      // #3 从右边走来塞第 2 级
      lookSide = 0.5;
      lookDown = 0.42;
    } else {
      // 两级都踩稳后，左右看看两位助手
      lookSide = Math.sin((sec - S007_RIGHT_HANDOFF) * 4.6) * 0.5;
      lookDown = 0.05;
    }
    const proudStep =
      (sec >= S006_LEFT_HANDOFF + 0.18 && sec < S007_RIGHT_WALK_START) ||
      sec >= S007_RIGHT_HANDOFF + 0.18;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.45 + 0.22 * landSquash - 0.15 * airT,
      torsoScaleX: 1 + 0.065 * landSquash - 0.045 * airT,
      torsoScaleY: 1 - 0.075 * landSquash + 0.055 * airT,
      torsoTiltDeg: idle.torsoTiltDeg * 0.25 + lookSide * 4.2,
      leftArmExtend: idle.leftArmExtend + 0.3 * airT,
      leftArmOffsetY: idle.leftArmOffsetY - 0.5 * airT,
      rightArmExtend: idle.rightArmExtend + 0.3 * airT,
      rightArmOffsetY: idle.rightArmOffsetY - 0.5 * airT,
      legLifts: [0.45 * airT, 0.45 * airT, 0.45 * airT, 0.45 * airT],
    };
    return {
      ...base,
      action: "idle",
      eyes: proudStep && lookDown < 0.2 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: lookSide,
        y: lookDown,
      },
    };
  }

  // ── S008 + S009 · L043–L044：派两小弟奋笔疾书 → 主角先跟拍监工两拍 → 第4拍歪身坐下 → L044 闭眼完全静止 dreaming → 句尾弹起 ──
  if (sec < S010_START) {
    // 第 1 拍：双爪朝左右外展挥爪派活
    const delegateWave = pulseSin(sec, S008_START + 0.04, 0.52);
    // 比原来晚 2 拍：第 4 拍 (150.245s) 才干脆歪身坐下，句尾 152.70s 干脆弹起接 L045
    const sitDown = smoothStep(sec, S008_SIT_START, S008_SIT_START + 0.34);
    const standUp = smoothStep(sec, S010_START - 0.22, S010_START - 0.02);
    const sitProg = sitDown * (1 - standUp);
    const sleeping = sec >= S008_DREAM_START - 0.06 && sec < S010_START - 0.2;

    // 睡前两拍保持轻快跟拍微律动；一旦进入 dreaming (sitProg≈1) 身体完全静止不动
    const awakeWeight = 1 - sitProg;
    const supervisorLook =
      sec < S008_SIT_START
        ? Math.sin((sec - S008_START) * 5.6) * 0.56
        : 0;

    const eyes: ClawdEyes = sleeping ? "closed" : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: idle.bodyOffsetX * awakeWeight,
      bodyOffsetY: idle.bodyOffsetY * awakeWeight * 0.65 + 1.32 * sitProg,
      torsoTiltDeg:
        idle.torsoTiltDeg * awakeWeight * 0.5 +
        (delegateWave > 0.05 ? Math.sin(sec * 11) * 3.8 * delegateWave : 0) +
        6.4 * sitProg,
      torsoScaleX: 1 + 0.025 * sitProg,
      torsoScaleY: 1 - 0.025 * sitProg,
      leftArmExtend:
        idle.leftArmExtend * awakeWeight +
        0.56 * delegateWave -
        0.35 * sitProg,
      rightArmExtend:
        idle.rightArmExtend * awakeWeight +
        0.56 * delegateWave -
        0.35 * sitProg,
      leftArmOffsetY:
        idle.leftArmOffsetY * awakeWeight -
        0.55 * delegateWave +
        1.15 * sitProg,
      rightArmOffsetY:
        idle.rightArmOffsetY * awakeWeight -
        0.55 * delegateWave +
        1.15 * sitProg,
    };

    const wakePing = sec >= S009_LEVENT_PING + 0.22;
    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: {
        x: wakePing ? -0.52 : supervisorLook,
        y: wakePing ? -0.48 : 0.14 * sitProg,
      },
    };
  }

  // ── S010 · L045：醒来看左上角 Levent 方向提示 → 抬爪拍板亮出 m ≍ √x → 轻跳配合小弟垫好 Θ₁/Θ₂ ──
  if (sec < S011_START) {
    const { hopY, landSquash } = sampleStairMotion(sec);
    const airT = Math.min(1, hopY / 28);
    const pointIdea =
      smoothStep(sec, S010_WRITE_SQRT - 0.06, S010_WRITE_SQRT + 0.12) *
      (1 - smoothStep(sec, S010_STEP2_LOCK + 0.1, S010_END));
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 + 0.22 * landSquash - 0.15 * airT,
      torsoScaleX: 1 + 0.065 * landSquash - 0.045 * airT,
      torsoScaleY: 1 - 0.075 * landSquash + 0.055 * airT,
      torsoTiltDeg: idle.torsoTiltDeg * 0.35 - 3.4 * pointIdea,
      rightArmExtend: idle.rightArmExtend + 0.5 * pointIdea + 0.28 * airT,
      rightArmOffsetY: idle.rightArmOffsetY - 1.0 * pointIdea - 0.45 * airT,
      leftArmExtend: idle.leftArmExtend + 0.28 * airT,
      leftArmOffsetY: idle.leftArmOffsetY - 0.45 * airT,
      legLifts: [0.45 * airT, 0.45 * airT, 0.45 * airT, 0.45 * airT],
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= S010_WRITE_SQRT + 0.08 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: sec < S010_WRITE_SQRT ? -0.56 : 0.18,
        y: sec < S010_WRITE_SQRT ? -0.52 : -0.32,
      },
    };
  }

  // ── S011 · L046：三步弹性小跳被地面助手垫高，第三块一个眼神让 #2 轻放 ────
  if (sec < S012_START) {
    const { hopY, landSquash } = sampleStairMotion(sec);
    const airT = Math.min(1, hopY / 28);
    const glanceLeft =
      sec >= S011_STEP_3_GLANCE && sec < S011_STEP_3_PLACE;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 + 0.24 * landSquash - 0.16 * airT,
      torsoScaleX: 1 + 0.07 * landSquash - 0.05 * airT,
      torsoScaleY: 1 - 0.08 * landSquash + 0.06 * airT,
      torsoTiltDeg: glanceLeft ? -3.8 : 2.2 * airT,
      leftArmExtend: idle.leftArmExtend + 0.34 * airT,
      rightArmExtend: idle.rightArmExtend + 0.34 * airT,
      leftArmOffsetY: idle.leftArmOffsetY - 0.55 * airT,
      rightArmOffsetY: idle.rightArmOffsetY - 0.55 * airT,
      legLifts: [0.5 * airT, 0.5 * airT, 0.5 * airT, 0.5 * airT],
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= S011_STEP_3_PLACE + 0.12 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: glanceLeft ? -0.62 : 0.1,
        y: glanceLeft ? 0.15 : -0.1,
      },
    };
  }

  // ── S012 · L047：双爪合拢对消两张小巧 h 卡片 → 凝神推演炼成 RH_proof.lean ──
  if (sec < S013_START) {
    const clapMerge = pulseSin(sec, S012_ALIGN_H - 0.08, 0.44);
    const forgeLean = smoothStep(
      sec,
      S012_RETRACT_SCROLLS,
      S012_CATCH_REM + 0.15,
    );
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 - 0.15 * clapMerge,
      torsoScaleX: 1 + 0.05 * clapMerge,
      torsoScaleY: 1 - 0.05 * clapMerge,
      torsoTiltDeg: Math.sin(sec * 16) * 1.4 * forgeLean,
      leftArmExtend: idle.leftArmExtend + 0.45 * clapMerge + 0.32 * forgeLean,
      rightArmExtend: idle.rightArmExtend + 0.45 * clapMerge + 0.32 * forgeLean,
      leftArmOffsetY: idle.leftArmOffsetY - 0.65 * clapMerge - 0.4 * forgeLean,
      rightArmOffsetY: idle.rightArmOffsetY - 0.65 * clapMerge - 0.4 * forgeLean,
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= S012_CATCH_REM + 0.18 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: 0,
        y: forgeLean > 0.3 ? -0.35 : -0.18,
      },
    };
  }

  // ── S013 · L048（D049）：站在台阶顶端，双爪向上一举把 RH_proof.lean 投进正上方的 Lean 编译窗口（终点之门） ──
  if (sec < S014_START) {
    const sendUp =
      smoothStep(sec, S013_START + 0.32, S013_CLASP_SHOW) *
      (1 - smoothStep(sec, S013_CLASP_SHOW + 0.45, S013_CLASP_SHOW + 0.85));
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 - 0.24 * sendUp,
      torsoTiltDeg: 0,
      leftArmExtend: idle.leftArmExtend + 0.48 * sendUp,
      rightArmExtend: idle.rightArmExtend + 0.48 * sendUp,
      leftArmOffsetY: idle.leftArmOffsetY - 1.35 * sendUp,
      rightArmOffsetY: idle.rightArmOffsetY - 1.35 * sendUp,
    };
    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: { x: 0, y: -0.68 },
    };
  }

  // ── S014 · L049：162.56s 起五只同步亮起期待高光眼，主角双手缓缓往胸前收拢（1.0s 慢收，留一部分在矩形外）+ 原生 walk 步态原地加速跺脚 ──
  if (sec < S015_START) {
    const expectingOn = sec >= 162.56;
    const holdFront = smoothStep(sec, 162.56, 163.55);
    const tRamp = smoothStep(sec, 162.56, S015_CHK_KERNELS);
    const tiltAmp = 0.12 + 0.46 * tRamp * tRamp;
    const microTilt = expectingOn ? Math.sin(sec * 36) * tiltAmp : 0;

    // 原生 walk 步态：速度从 0.55x 丝滑递增到 1.55x，幅度从 0.25 递增到 1.0
    const walkDt = Math.max(0, sec - 162.56);
    const walkTime = walkDt * (0.55 + 0.5 * tRamp);
    const walkPose = resolveClawdPose({ action: "walk", rhythm, timeSec: walkTime });
    const stompAmp = expectingOn ? 0.25 + 0.75 * tRamp : 0;
    const stompLifts: [number, number, number, number] = [
      walkPose.legLifts[0] * stompAmp,
      walkPose.legLifts[1] * stompAmp,
      walkPose.legLifts[2] * stompAmp,
      walkPose.legLifts[3] * stompAmp,
    ];
    const stompBob = expectingOn ? walkPose.bodyOffsetY * stompAmp * 0.45 : 0;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: expectingOn ? 0.05 + stompBob : idle.bodyOffsetY * 0.3,
      torsoTiltDeg: microTilt,
      torsoScaleX: expectingOn ? 1.015 : 1,
      torsoScaleY: expectingOn ? 0.985 : 1,
      legLifts: expectingOn ? stompLifts : idle.legLifts,
      // 双手往中间微靠但保留约 1/4 在身体矩形外侧 (x=2 / x=14)，呼应第一副歌胸前手势
      leftHandReach:
        holdFront > 0.01
          ? { front: holdFront, frontX: 1.48, frontY: 4.62 + stompBob * 0.5 }
          : undefined,
      rightHandReach:
        holdFront > 0.01
          ? { front: holdFront, frontX: 12.52, frontY: 4.62 + stompBob * 0.5 }
          : undefined,
    };
    return {
      ...base,
      action: "idle",
      eyes: expectingOn ? "hopeful" : "normal",
      pose,
      lookOffset: { x: 0, y: -0.64 },
    };
  }

  // ── S015 · L050：继续双手微靠胸前 + 原生 walk 加速跺脚死盯三格检查 → 169.18s 彩球爆开彻底释放欢呼！ ──
  const solved = sec >= S015_QED_STAMP;
  // ∎ 落块前 0.22s 主角就起跳，接触帧时仍在空中
  const expecting = sec < S015_QED_STAMP - QED_HOP_LEAD;
  const tRamp = smoothStep(sec, 162.56, S015_CHK_KERNELS);
  const tiltAmp = 0.12 + 0.46 * tRamp * tRamp;
  const walkDt = Math.max(0, sec - 162.56);
  const walkTime = walkDt * (0.55 + 0.5 * tRamp);
  const walkPose = resolveClawdPose({ action: "walk", rhythm, timeSec: walkTime });
  const stompAmp = 0.25 + 0.75 * tRamp;
  const stompLifts: [number, number, number, number] = [
    walkPose.legLifts[0] * stompAmp,
    walkPose.legLifts[1] * stompAmp,
    walkPose.legLifts[2] * stompAmp,
    walkPose.legLifts[3] * stompAmp,
  ];
  const stompBob = walkPose.bodyOffsetY * stompAmp * 0.45;
  const releaseFront =
    1 - smoothStep(sec, S015_QED_STAMP - QED_HOP_LEAD - 0.04, S015_QED_STAMP - QED_HOP_LEAD + 0.12);

  const cheer =
    sec >= S015_QED_STAMP
      ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.22) *
        (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.35))
      : 0;
  const qedMotion = sampleStairMotion(sec);
  const jump = Math.min(1, qedMotion.hopY / QED_HOP_HEIGHT);
  const qedLand = qedMotion.landSquash;

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetY: expecting
      ? 0.05 + stompBob
      : idle.bodyOffsetY * 0.45 - 0.26 * jump + 0.24 * qedLand,
    torsoScaleX: expecting ? 1 : 1 + 0.07 * qedLand - 0.05 * jump,
    torsoScaleY: expecting ? 1 : 1 - 0.08 * qedLand + 0.06 * jump,
    torsoTiltDeg: expecting
      ? Math.sin(sec * 36) * tiltAmp
      : idle.torsoTiltDeg * 0.4 + Math.sin(sec * 10) * 2.5 * cheer,
    leftArmExtend: expecting ? idle.leftArmExtend : idle.leftArmExtend + 0.52 * cheer,
    rightArmExtend: expecting ? idle.rightArmExtend : idle.rightArmExtend + 0.52 * cheer,
    leftArmOffsetY: expecting ? idle.leftArmOffsetY : idle.leftArmOffsetY - 1.35 * cheer,
    rightArmOffsetY: expecting ? idle.rightArmOffsetY : idle.rightArmOffsetY - 1.35 * cheer,
    leftHandReach:
      releaseFront > 0.01
        ? { front: releaseFront, frontX: 1.48, frontY: 4.62 + stompBob * 0.5 }
        : undefined,
    rightHandReach:
      releaseFront > 0.01
        ? { front: releaseFront, frontX: 12.52, frontY: 4.62 + stompBob * 0.5 }
        : undefined,
    legLifts: expecting
      ? stompLifts
      : [jump * 0.5, jump * 0.5, jump * 0.5, jump * 0.5],
  };

  return {
    ...base,
    action: solved ? "bounce" : "idle",
    eyes: solved ? "happy" : "hopeful",
    pose,
    lookOffset: { x: 0, y: solved ? -0.15 : -0.64 },
  };
}

/**
 * 采样 #2（左助手）与 #3（右助手）在当前时刻的舞台水平位置，
 * 供位置渲染与瞬时速度检测共用，确保任意位移都自动触发原生四足交替踱步动画！
 */
function sampleAssistantsX(sec: number): { x2: number; x3: number } {
  let x2 = -254;
  let x3 = 254;

  // L039–L040：左侧 #2 踱步搬提箱到中间再踱步退回；右侧 #3 忙碌往返小碎步递 11/13/17/19，19 卡住时再凑近拨正
  if (sec >= S004_CASE_IN && sec < S006_START) {
    const carryFwd =
      smoothStep(sec, S004_CASE_IN, S004_CASE_SETTLE) *
      (1 - smoothStep(sec, S004_CASE_SETTLE + 0.08, S004_CASE_SETTLE + 0.45));
    x2 = interpolate(carryFwd, [0, 1], [-254, -172], CLAMP);

    // #3 每次递数字时往前小碎步凑近再退回拿下一枚，忙忙碌碌！
    const tossStep = Math.max(
      pulseSin(sec, S004_CHIP1_TOSS - 0.14, 0.36),
      pulseSin(sec, S004_CHIP2_TOSS - 0.14, 0.36),
      pulseSin(sec, S005_CHIP3_TOSS - 0.14, 0.36),
      pulseSin(sec, S005_CHIP4_TOSS - 0.14, 0.36),
    );
    const fixIn =
      smoothStep(sec, S005_FIX_19 - 0.26, S005_FIX_19 + 0.08) *
      (1 - smoothStep(sec, S005_FLIP_SIZE_PAGE + 0.15, S005_FLIP_SIZE_PAGE + 0.58));
    x3 = 254 - tossStep * 36 - fixIn * 70;
  } else if (sec >= S006_START && sec < S008_START) {
    // L041 靠后 #2 撕完纸踱步走到主角左旁 (-194) 并留旁；L042 中段 #3 撕完纸踱步走到主角右旁 (+194) 并留旁
    const walkIn2 =
      smoothStep(sec, S006_LEFT_WALK_START, S006_LEFT_HANDOFF) *
      (1 - smoothStep(sec, S007_END - 0.24, S007_END));
    const walkIn3 =
      smoothStep(sec, S007_RIGHT_WALK_START, S007_RIGHT_HANDOFF) *
      (1 - smoothStep(sec, S007_END - 0.24, S007_END));
    x2 = interpolate(walkIn2, [0, 1], [-254, -194], CLAMP);
    x3 = interpolate(walkIn3, [0, 1], [254, 194], CLAMP);
  } else if (sec >= S008_START && sec < S010_START) {
    // L043–L044：#2/#3 在两侧埋头奋笔疾书高速演算（稳站 ±246，给中间 dreaming 的主角留出通透舞台）
    const settle = smoothStep(sec, S008_START, S008_FRENZY_START);
    x2 = interpolate(settle, [0, 1], [-254, -246], CLAMP);
    x3 = interpolate(settle, [0, 1], [254, 246], CLAMP);
  } else if (sec >= S010_START && sec < S012_START) {
    // L045–L046：#2 与 #3 稳稳站在地面，左右交替凑近往主角脚底垫台阶！
    const push2 = Math.max(
      pulseSin(sec, S010_SWAP_THIN - 0.14, 0.34),
      pulseSin(sec, S011_STEP_1 - 0.14, 0.34),
      pulseSin(sec, S011_STEP_3_PLACE - 0.14, 0.34),
    );
    const push3 = Math.max(
      pulseSin(sec, S010_STEP2_LOCK - 0.14, 0.34),
      pulseSin(sec, S011_STEP_2 - 0.14, 0.34),
    );
    x2 = -254 + push2 * 44;
    x3 = 254 - push3 * 44;
  }

  return { x2, x3 };
}

/**
 * 中间两只研究助手（#2 蛋黄鸭舌帽构造助手、#3 粉渔夫帽检查助手）
 * 精确从 Chorus2Riemann 交接站位（#2: x=-254, #3: x=+254）接续演出，
 * 凡发生横向位移均自动切换为原生四足交替踱步小动画。
 */
export const RiemannAssistantsLayer: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec, rhythm }) => {
  const mini2Spec = MINI_CLAWD_ROSTER[1];
  const mini3Spec = MINI_CLAWD_ROSTER[2];
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const walk2Base = resolveClawdPose({
    action: "walk",
    rhythm,
    timeSec: sec * 1.18,
  });
  const walk3Base = resolveClawdPose({
    action: "walk",
    rhythm,
    timeSec: sec * 1.18 + 0.35,
  });

  // 两位小助手始终稳稳踩在舞台地面上，不再悬空上升！
  const assistY = 0;

  // L049–L050（162.56s → 169.18s）颤抖强度递增且更柔和（最大 0.88px）
  const isExpecting = sec >= 162.56 && sec < S015_QED_STAMP;
  const tRampAssist = smoothStep(sec, 162.56, S015_CHK_KERNELS);
  const shiverAmp = 0.15 + 0.72 * tRampAssist * tRampAssist;
  const tiltAmpAssist = 0.1 + 0.45 * tRampAssist * tRampAssist;
  const shiver2X = isExpecting ? Math.sin(sec * 41 + 1.2) * shiverAmp : 0;
  const shiver3X = isExpecting ? Math.sin(sec * 43 + 2.6) * shiverAmp : 0;

  // 169.18s Q.E.D. 情绪爆发：#1/#4 已提前贴近，现在只需干脆垂直跳起、互相微靠 10px 空中啪地击掌，落地即原地站稳！
  const highFiveJump = pulseSin(sec, S015_QED_STAMP, 0.34);
  const highFiveLean = pulseSin(sec, S015_QED_STAMP, 0.36);
  const hf2X = -10 * highFiveLean;
  const hf3X = 10 * highFiveLean;
  const hfY = -highFiveJump * 42;

  const { x2, x3 } = sampleAssistantsX(sec);
  const prev = sampleAssistantsX(sec - 0.04);
  const next = sampleAssistantsX(sec + 0.04);
  const vx2 = (next.x2 - prev.x2) / 0.08;
  const vx3 = (next.x3 - prev.x3) / 0.08;
  const isWalking2 = Math.abs(vx2) > 16;
  const isWalking3 = Math.abs(vx3) > 16;
  const base2 = isWalking2 ? walk2Base : idle;
  const base3 = isWalking3 ? walk3Base : idle;

  // ── #2 构造助手表情与姿态 ──
  let eyes2: ClawdEyes = "normal";
  let tilt2 = idle.torsoTiltDeg * 0.5;
  let rightArm2Y = idle.rightArmOffsetY;
  let rightArm2Ext = idle.rightArmExtend;
  let leftArm2Y = idle.leftArmOffsetY;
  let leftArm2Ext = idle.leftArmExtend;
  let look2X = 0.45;
  let look2Y = -0.1;

  if (sec < S006_START) {
    // L039 #2 顶着豆豆眼双手把提箱搬到主角胸前 → L040 句尾抬爪冒泡提醒 SIZE CHECK！
    const carryAct =
      smoothStep(sec, S004_CASE_IN, S004_CASE_IN + 0.14) *
      (1 - smoothStep(sec, S004_CASE_SETTLE, S004_CASE_SETTLE + 0.28));
    const remindAct = smoothStep(
      sec,
      S005_FLIP_SIZE_PAGE - 0.08,
      S005_FLIP_SIZE_PAGE + 0.18,
    );
    eyes2 = sec < S004_CASE_SETTLE + 0.2 ? "shock" : "normal";
    rightArm2Ext += 0.62 * carryAct + 0.52 * remindAct;
    rightArm2Y -= 0.25 * carryAct + 0.72 * remindAct;
    tilt2 = 6 * carryAct + 4.5 * remindAct;
  } else if (sec >= S006_START && sec < S008_START) {
    // L041–L042：#2 拿本子的左爪往身体收近，右爪跨到胸前握铅笔（原右臂先收起）→ 猛扬爪撕页 → 踱步递纸 → 抱厚本留在旁边看
    const writing2 = sec < S006_LEFT_TEAR;
    const tearing2 = pulseSin(sec, S006_LEFT_TEAR, 0.24);
    const handoff2 = pulseSin(sec, S006_LEFT_HANDOFF - 0.08, 0.36);
    if (writing2) {
      // 原生左爪贴着铅笔沙沙写字，原生右爪往身体收近，干干净净只有两只手
      leftArm2Ext = -0.1 + Math.sin(sec * 34) * 0.22;
      leftArm2Y += 0.22 + Math.cos(sec * 22) * 0.18;
      rightArm2Ext = -1.2;
      tilt2 = -7.2 + Math.sin(sec * 18) * 1.3;
      look2X = -0.68;
      look2Y = 0.38;
    } else if (tearing2 > 0.05) {
      leftArm2Ext = -0.34;
      leftArm2Y += 0.24;
      rightArm2Ext += 0.52 * tearing2;
      rightArm2Y -= 1.05 * tearing2;
      tilt2 = -3 + 7 * tearing2;
      look2X = -0.25;
      look2Y = -0.15;
    } else {
      leftArm2Ext = -0.34;
      leftArm2Y += 0.24;
      rightArm2Ext += 0.56 * handoff2;
      rightArm2Y -= 0.52 * handoff2;
      look2X = 0.58;
      look2Y = -0.18;
    }
  } else if (sec >= S008_START && sec < S010_START) {
    // L043–L044：#2 原生外侧左爪高速握笔奋笔疾书，内侧右爪收近身体（干净两只手），卖力肝超长辅助多项式！
    const frenzy = smoothStep(sec, S008_FRENZY_START - 0.1, S008_FRENZY_START + 0.14);
    leftArm2Ext = -0.06 + Math.sin(sec * 48) * 0.28 * frenzy;
    leftArm2Y += (0.24 + Math.cos(sec * 34) * 0.22) * frenzy;
    rightArm2Ext = -1.2 * frenzy;
    tilt2 = (-8.5 + Math.sin(sec * 24) * 2.1) * frenzy;
    look2X = -0.68;
    look2Y = 0.42;
    eyes2 = Math.sin(sec * 3.1) > 0.42 && frenzy > 0.5 ? "wince" : "normal";
  } else if (sec >= S010_START && sec < S012_START) {
    // L045–L046：#2 在地面伸出内侧右爪，把 Θ₁ / Θ₃ / Θ₅ 一块一块垫到主角脚下！
    const push2 = Math.max(
      pulseSin(sec, S010_SWAP_THIN - 0.06, 0.28),
      pulseSin(sec, S011_STEP_1 - 0.06, 0.28),
      pulseSin(sec, S011_STEP_3_PLACE - 0.06, 0.28),
    );
    rightArm2Ext += 0.62 * push2;
    rightArm2Y -= 0.42 * push2;
    tilt2 = 5.5 * push2;
    look2X = 0.56;
    look2Y = -0.35;
    eyes2 = push2 > 0.25 ? "happy" : "normal";
  } else if (sec >= S012_START && sec < S014_START) {
    // L047–L048：在地面仰望主角对消 h、炼成 Lean 程序并送去编译
    look2X = 0.48;
    look2Y = -0.58;
  } else if (sec >= S014_START && sec < S015_START) {
    // L049：162.56s 起同步切亮晶晶高光眼 + 递增柔和微颤抬头期待！
    const expectingOn = sec >= 162.56;
    eyes2 = expectingOn ? "hopeful" : "normal";
    look2X = 0.36;
    look2Y = -0.64;
    tilt2 = expectingOn ? Math.sin(sec * 35 + 1.0) * tiltAmpAssist : 0;
  } else if (sec >= S015_START) {
    // L050：#2 在 166.95s–167.85s 轻轻向左转头与 #1 对视互相缓解紧张情绪 → 168.44s 垂直跳起与 #1 击掌！
    const eyeContact2 =
      smoothStep(sec, 166.95, 167.12) * (1 - smoothStep(sec, 167.68, 167.88));
    const finalCheer =
      sec >= S015_QED_STAMP
        ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.16) *
          (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.3))
        : 0;
    leftArm2Ext += 0.72 * highFiveLean + 0.35 * finalCheer;
    rightArm2Ext += 0.3 * finalCheer;
    leftArm2Y -= 1.45 * highFiveLean + 0.4 * finalCheer;
    rightArm2Y -= 0.65 * finalCheer;
    eyes2 = finalCheer > 0.3 ? "happy" : "hopeful";
    look2X = highFiveLean > 0.2 ? -0.58 : eyeContact2 > 0.2 ? -0.74 : 0.32;
    look2Y = finalCheer > 0.3 ? -0.2 : eyeContact2 > 0.2 ? 0.02 : -0.64;
    if (highFiveLean > 0.1) {
      tilt2 = -7.5 * highFiveLean;
    } else if (eyeContact2 > 0.1) {
      tilt2 = -2.8 * eyeContact2;
    } else if (sec < S015_QED_STAMP) {
      tilt2 = Math.sin(sec * 35 + 1.0) * tiltAmpAssist;
    }
  }

  // ── #3 检查助手表情与姿态 ──
  let eyes3: ClawdEyes = "normal";
  let tilt3 = idle.torsoTiltDeg * 0.5;
  let leftArm3Y = idle.leftArmOffsetY;
  let leftArm3Ext = idle.leftArmExtend;
  let rightArm3Y = idle.rightArmOffsetY;
  let rightArm3Ext = idle.rightArmExtend;
  let look3X = -0.45;
  let look3Y = -0.12;

  if (sec >= S004_CHIP1_TOSS - 0.1 && sec < S006_START) {
    // L039–L040 #3 依次扬爪抛递 11 / 13 / 17 / 19 → 凑近拨正 19
    const tossPulse = Math.max(
      pulseSin(sec, S004_CHIP1_TOSS - 0.04, 0.24),
      pulseSin(sec, S004_CHIP2_TOSS - 0.04, 0.24),
      pulseSin(sec, S005_CHIP3_TOSS - 0.04, 0.24),
      pulseSin(sec, S005_CHIP4_TOSS - 0.04, 0.24),
    );
    const fixPulse = pulseSin(sec, S005_FIX_19, 0.32);
    leftArm3Ext += 0.56 * Math.max(tossPulse, fixPulse);
    leftArm3Y -= 0.78 * tossPulse + 0.35 * fixPulse;
    tilt3 = -5.5 * Math.max(tossPulse, fixPulse);
  } else if (sec >= S006_START && sec < S008_START) {
    // L041–L042：#3 拿本子的右爪往身体收近，左爪跨到胸前握铅笔（原左臂先收起）→ 猛扬爪撕页 → 踱步递纸 → 抱厚本留在旁边看
    const writing3 = sec < S007_RIGHT_TEAR;
    const tearing3 = pulseSin(sec, S007_RIGHT_TEAR, 0.24);
    const handoff3 = pulseSin(sec, S007_RIGHT_HANDOFF - 0.08, 0.36);
    if (writing3) {
      // 原生右爪贴着铅笔沙沙写字，原生左爪往身体收近，干干净净只有两只手
      rightArm3Ext = -0.1 + Math.sin(sec * 36 + 1.1) * 0.22;
      rightArm3Y += 0.22 + Math.cos(sec * 24 + 0.6) * 0.18;
      leftArm3Ext = -1.2;
      tilt3 = 7.2 - Math.sin(sec * 18) * 1.3;
      look3X = 0.68;
      look3Y = 0.38;
    } else if (tearing3 > 0.05) {
      rightArm3Ext = -0.34;
      rightArm3Y += 0.24;
      leftArm3Ext += 0.52 * tearing3;
      leftArm3Y -= 1.05 * tearing3;
      tilt3 = 3 - 7 * tearing3;
      look3X = 0.25;
      look3Y = -0.15;
    } else {
      rightArm3Ext = -0.34;
      rightArm3Y += 0.24;
      leftArm3Ext += 0.56 * handoff3;
      leftArm3Y -= 0.52 * handoff3;
      look3X = -0.58;
      look3Y = -0.18;
    }
  } else if (sec >= S008_START && sec < S010_START) {
    // L043–L044：#3 原生外侧右爪高速握笔奋笔疾书，内侧左爪收近身体（干净两只手），对称狂算！
    const frenzy = smoothStep(sec, S008_FRENZY_START - 0.1, S008_FRENZY_START + 0.14);
    rightArm3Ext = -0.06 + Math.sin(sec * 50 + 0.9) * 0.28 * frenzy;
    rightArm3Y += (0.24 + Math.cos(sec * 36 + 0.5) * 0.22) * frenzy;
    leftArm3Ext = -1.2 * frenzy;
    tilt3 = (8.5 - Math.sin(sec * 24 + 0.8) * 2.1) * frenzy;
    look3X = 0.68;
    look3Y = 0.42;
    eyes3 = Math.sin(sec * 3.1 + 1.5) > 0.42 && frenzy > 0.5 ? "wince" : "normal";
  } else if (sec >= S010_START && sec < S012_START) {
    // L045–L046：#3 在地面伸出内侧左爪，把 Θ₂ / Θ₄ 交替垫到主角脚下！
    const push3 = Math.max(
      pulseSin(sec, S010_STEP2_LOCK - 0.06, 0.28),
      pulseSin(sec, S011_STEP_2 - 0.06, 0.28),
    );
    leftArm3Ext += 0.62 * push3;
    leftArm3Y -= 0.42 * push3;
    tilt3 = -5.5 * push3;
    look3X = -0.56;
    look3Y = -0.35;
    eyes3 = push3 > 0.25 ? "happy" : "normal";
  } else if (sec >= S012_START && sec < S014_START) {
    // L047–L048：在地面仰望主角对消 h、炼成 Lean 程序并送去编译
    look3X = -0.48;
    look3Y = -0.58;
  } else if (sec >= S014_START && sec < S015_START) {
    // L049：162.56s 起同步切亮晶晶高光眼 + 递增柔和微颤抬头期待！
    const expectingOn = sec >= 162.56;
    eyes3 = expectingOn ? "hopeful" : "normal";
    look3X = -0.36;
    look3Y = -0.64;
    tilt3 = expectingOn ? Math.sin(sec * 37 + 2.2) * tiltAmpAssist : 0;
  } else if (sec >= S015_START) {
    // L050：#3 从 166.85s 起伸出右爪紧紧拉住 #4 的手互相打气 → 168.44s 顺势垂直跳起与 #4 空中击掌！
    const holdHand3 =
      smoothStep(sec, 166.85, 167.15) *
      (1 - smoothStep(sec, S015_QED_STAMP - 0.04, S015_QED_STAMP + 0.04));
    const finalCheer =
      sec >= S015_QED_STAMP
        ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.16) *
          (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.3))
        : 0;
    rightArm3Ext += 0.55 * holdHand3 + 0.72 * highFiveLean + 0.35 * finalCheer;
    leftArm3Ext += 0.3 * finalCheer;
    rightArm3Y += 0.28 * holdHand3 - 1.45 * highFiveLean - 0.4 * finalCheer;
    leftArm3Y -= 0.65 * finalCheer;
    eyes3 = finalCheer > 0.3 ? "happy" : "hopeful";
    look3X = highFiveLean > 0.2 ? 0.58 : -0.32;
    look3Y = finalCheer > 0.3 ? -0.2 : -0.64;
    if (highFiveLean > 0.1) {
      tilt3 = 7.5 * highFiveLean;
    } else if (sec < S015_QED_STAMP) {
      tilt3 = Math.sin(sec * 37 + 2.2) * tiltAmpAssist + 2.0 * holdHand3;
    }
  }

  const pose2: ClawdPose = {
    ...base2,
    bodyOffsetY: isWalking2 ? base2.bodyOffsetY : idle.bodyOffsetY * 0.5,
    torsoTiltDeg: tilt2 + (isWalking2 ? Math.sign(vx2) * 2.6 : 0),
    leftArmExtend: leftArm2Ext,
    rightArmExtend: rightArm2Ext,
    leftArmOffsetY: leftArm2Y,
    rightArmOffsetY: rightArm2Y,
  };

  const pose3: ClawdPose = {
    ...base3,
    bodyOffsetY: isWalking3 ? base3.bodyOffsetY : idle.bodyOffsetY * 0.5,
    torsoTiltDeg: tilt3 + (isWalking3 ? Math.sign(vx3) * 2.6 : 0),
    leftArmExtend: leftArm3Ext,
    rightArmExtend: rightArm3Ext,
    leftArmOffsetY: leftArm3Y,
    rightArmOffsetY: rightArm3Y,
  };

  return (
    <>
      <MiniClawdSlot
        member={mini2Spec}
        x={x2 + shiver2X + hf2X}
        y={assistY + hfY}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={1}
        zIndex={4}
        stoolOpacity={0}
        pose={pose2}
        eyes={eyes2}
        lookOffset={{ x: look2X, y: look2Y }}
        rhythm={rhythm}
      />
      <MiniClawdSlot
        member={mini3Spec}
        x={x3 + shiver3X + hf3X}
        y={assistY + hfY}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={1}
        zIndex={4}
        stoolOpacity={0}
        pose={pose3}
        eyes={eyes3}
        lookOffset={{ x: look3X, y: look3Y }}
        rhythm={rhythm}
      />
    </>
  );
};
