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
  S008_BIG_BLOCK,
  S008_RULER_PRESS,
  S008_START,
  S009_LEVENT_PING,
  S009_PUT_BLOCK_DOWN,
  S009_SIT_DOWN,
  S009_START,
  S010_START,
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
  S012_SQUEEZE_IN,
  S012_START,
  S013_CLASP_LOCK,
  S013_CLASP_SHOW,
  S013_END,
  S013_START,
  S013_STEP_ATTEMPT,
  S014_START,
  S015_CHK_KERNELS,
  S015_EXIT_START,
  S015_PREMATURE_CHEER,
  S015_QED_STAMP,
  S015_START,
  S015_WAIT_HUSH,
} from "./timeline";

/**
 * 计算当前主角踩在 V03 阶梯上的累积升高量（像素，正值代表向上抬升）
 */
function sampleStairElevation(sec: number): number {
  const e1 = smoothStep(sec, S008_START, S008_START + 0.24) * 26;
  const e2 = smoothStep(sec, S008_START + 0.14, S008_START + 0.38) * 28;
  const e3 = smoothStep(sec, S011_STEP_1, S011_STEP_1 + 0.24) * 26;
  const e4 = smoothStep(sec, S011_STEP_2, S011_STEP_2 + 0.24) * 24;
  const e5 = smoothStep(sec, S011_STEP_3_PLACE, S011_STEP_3_PLACE + 0.24) * 24;
  const backDown = smoothStep(sec, S013_END - 0.3, S014_START + 0.15);
  return (e1 + e2 + e3 + e4 + e5) * (1 - backDown);
}

export function resolveRiemannMainPlacement(sec: number): ClawdStagePlacement {
  // 从 Chorus2Riemann 叹气原地 x=+76 丝滑过渡到舞台中央研究位 x=0，迎接 #2 搬来的提箱
  const toCenter = smoothStep(sec, S004_START, S004_CASE_SETTLE);
  let x = interpolate(toCenter, [0, 1], [76, 0], CLAMP);

  // L047 纸卷抽离时轻晃一下
  if (sec >= S012_RETRACT_SCROLLS && sec <= S012_CATCH_REM + 0.25) {
    const dt = sec - S012_RETRACT_SCROLLS;
    x += Math.sin(dt * 34) * 10 * Math.exp(-dt * 4.5);
  }

  // L048 抬脚试跨向右侧终点，看到缺扣后老老实实收回来
  if (sec >= S013_STEP_ATTEMPT && sec <= S013_CLASP_LOCK) {
    const stepOut =
      smoothStep(sec, S013_STEP_ATTEMPT, S013_STEP_ATTEMPT + 0.24) *
      (1 - smoothStep(sec, S013_CLASP_SHOW + 0.2, S013_CLASP_SHOW + 0.55));
    x += stepOut * 28;
  }

  const elev = sampleStairElevation(sec);
  let y = -elev;

  // L050 Q.E.D. 最终克制释放轻跃
  if (sec >= S015_QED_STAMP && sec <= S015_QED_STAMP + 0.45) {
    y -= pulseSin(sec, S015_QED_STAMP, 0.36) * 22;
  }

  // L047 镜头微拉远（三只略缩小，突出巨型双纸卷）
  const pullBack =
    sec >= S012_START && sec <= S014_START
      ? smoothStep(sec, S012_START, S012_START + 0.3) *
        (1 - smoothStep(sec, S013_END - 0.28, S014_START))
      : 0;
  const scale = interpolate(pullBack, [0, 1], [1, 0.88], CLAMP);

  return {
    x,
    y,
    scale,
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

  // ── S006 + S007 · L041–L042：先看 #2 写完撕页递给左手 → 专注看左草稿一阵 → 等 L042 中段 #3 撕页递给右手后左看看右看看 ──
  if (sec < S008_START) {
    const holdLeft = smoothStep(
      sec,
      S006_LEFT_HANDOFF - 0.1,
      S006_LEFT_HANDOFF + 0.12,
    );
    const holdRight = smoothStep(
      sec,
      S007_RIGHT_HANDOFF - 0.1,
      S007_RIGHT_HANDOFF + 0.12,
    );

    let lookSide = 0;
    if (sec < S006_LEFT_WALK_START) {
      // 两位助手背身埋头写时，主角好奇瞄左边
      lookSide = -0.35;
    } else if (sec < S007_RIGHT_WALK_START) {
      // 拿到左手草稿后，先专心低头看左手草稿一阵
      lookSide = -0.56;
    } else if (sec < S007_RIGHT_HANDOFF) {
      // 看到右侧 #3 踱步过来，转头看向右边接纸
      lookSide = 0.54;
    } else {
      // 两手都有草稿后，认真左看看、右看看
      lookSide = Math.sin((sec - S007_RIGHT_HANDOFF) * 4.6) * 0.58;
    }

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.45,
      torsoTiltDeg: idle.torsoTiltDeg * 0.25 + lookSide * 4.2,
      leftArmExtend: idle.leftArmExtend + 0.44 * holdLeft,
      leftArmOffsetY:
        idle.leftArmOffsetY -
        0.3 * holdLeft -
        (holdLeft > 0.5 && lookSide < -0.15 ? 0.22 : 0),
      rightArmExtend: idle.rightArmExtend + 0.44 * holdRight,
      rightArmOffsetY:
        idle.rightArmOffsetY -
        0.3 * holdRight -
        (holdRight > 0.5 && lookSide > 0.15 ? 0.22 : 0),
    };
    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: {
        x: lookSide,
        y: holdLeft > 0.5 ? 0.3 : 0.1,
      },
    };
  }

  // ── S008 · L043：刚抬头准备得意 → 横挡板挤过来被迫缩脖子 ──────────────────
  if (sec < S009_START) {
    const press = smoothStep(sec, S008_RULER_PRESS, S008_RULER_PRESS + 0.26);
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.3 + 0.46 * press,
      torsoScaleX: 1 + 0.11 * press,
      torsoScaleY: 1 - 0.16 * press,
      torsoTiltDeg: -3.2 * (1 - press) + 2.5 * press,
      leftArmOffsetY: idle.leftArmOffsetY - 0.45 * press,
      rightArmOffsetY: idle.rightArmOffsetY - 0.45 * press,
    };
    return {
      ...base,
      action: "idle",
      eyes: press > 0.45 ? "wince" : "normal",
      pose,
      lookOffset: { x: 0.2 * press, y: -0.58 },
    };
  }

  // ── S009 · L044：安静低谷——坐小凳喘气 → 与 #2 视线相遇各自移开停住 → 句尾看左上提示 ──
  if (sec < S010_START) {
    const sit = smoothStep(sec, S009_START + 0.08, S009_SIT_DOWN);
    const lookAway =
      sec >= S009_PUT_BLOCK_DOWN + 0.25 && sec < S009_LEVENT_PING;
    const lookPing = sec >= S009_LEVENT_PING;

    const eyes: ClawdEyes =
      sec < S009_PUT_BLOCK_DOWN ? "closed" : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: 0.32 * sit + Math.sin(sec * 2.4) * 0.05,
      torsoTiltDeg: 2.2 * sit,
      torsoScaleX: 1 + 0.03 * sit,
      torsoScaleY: 1 - 0.05 * sit,
      legLifts: [0.35 * sit, 0.35 * sit, 0.35 * sit, 0.35 * sit],
    };
    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: {
        x: lookPing ? -0.55 : lookAway ? 0.42 : -0.35,
        y: lookPing ? -0.55 : 0.08,
      },
    };
  }

  // ── S010 · L045：看 Levent 提示 → 写 m ≍ √x → 轻按回 #2 的超大块、递薄块 ──
  if (sec < S011_START) {
    const swap = smoothStep(sec, S010_SWAP_THIN - 0.14, S010_SWAP_THIN + 0.16);
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.4,
      torsoTiltDeg: -3.8 * swap,
      leftArmExtend: idle.leftArmExtend + 0.55 * swap,
      leftArmOffsetY: idle.leftArmOffsetY + 0.38 * swap,
      rightArmExtend: idle.rightArmExtend + 0.28 * (1 - swap),
      rightArmOffsetY: idle.rightArmOffsetY - 0.5 * (1 - swap),
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= S010_SWAP_THIN + 0.35 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: sec < S010_WRITE_SQRT ? -0.52 : -0.38,
        y: sec < S010_WRITE_SQRT ? -0.52 : 0.12,
      },
    };
  }

  // ── S011 · L046：三步顺滑接力，第三块一个眼神让 #2 收力轻放 ───────────────
  if (sec < S012_START) {
    const p1 = pulseSin(sec, S011_STEP_1, 0.24);
    const p2 = pulseSin(sec, S011_STEP_2, 0.24);
    const p3 = pulseSin(sec, S011_STEP_3_PLACE, 0.24);
    const pulse = Math.max(p1, p2, p3);
    const glanceLeft =
      sec >= S011_STEP_3_GLANCE && sec < S011_STEP_3_PLACE;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.4 - 0.22 * pulse,
      torsoTiltDeg: glanceLeft ? -3.5 : 2.5 * pulse,
      leftArmExtend: idle.leftArmExtend + 0.3 * pulse,
      rightArmExtend: idle.rightArmExtend + 0.3 * pulse,
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= S011_STEP_3_PLACE + 0.1 ? "happy" : "normal",
      pose,
      lookOffset: {
        x: glanceLeft ? -0.62 : 0.15,
        y: glanceLeft ? 0.05 : -0.15,
      },
    };
  }

  // ── S012 · L047：被双纸卷挤出中缝 → 卷回轻晃 → 稳接余项恢复正经 ────────────
  if (sec < S013_START) {
    const squeezed =
      smoothStep(sec, S012_SQUEEZE_IN, S012_SQUEEZE_IN + 0.22) *
      (1 - smoothStep(sec, S012_RETRACT_SCROLLS, S012_RETRACT_SCROLLS + 0.14));
    const wobbleDt = sec - S012_RETRACT_SCROLLS;
    const wobble =
      wobbleDt >= 0 && wobbleDt < 0.42
        ? Math.sin(wobbleDt * 38) * 9 * Math.exp(-wobbleDt * 4.5)
        : 0;
    const catchRem = smoothStep(sec, S012_CATCH_REM - 0.1, S012_CATCH_REM + 0.12);

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 + 0.1 * catchRem,
      torsoScaleX: 1 - 0.1 * squeezed,
      torsoScaleY: 1 + 0.08 * squeezed,
      torsoTiltDeg: wobble,
      leftArmExtend: idle.leftArmExtend - 0.3 * squeezed + 0.35 * catchRem,
      rightArmExtend: idle.rightArmExtend - 0.3 * squeezed + 0.35 * catchRem,
      leftArmOffsetY: idle.leftArmOffsetY - 0.35 * catchRem,
      rightArmOffsetY: idle.rightArmOffsetY - 0.35 * catchRem,
    };
    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: {
        x: sec >= S012_ALIGN_H && sec < S012_RETRACT_SCROLLS ? 0 : 0.05,
        y: sec >= S012_CATCH_REM ? 0.18 : -0.2,
      },
    };
  }

  // ── S013 · L048：抬爪要跨过终点 → 看一眼缺扣，收回脚先小心接好扣子 ──────────
  if (sec < S014_START) {
    const attempt =
      smoothStep(sec, S013_STEP_ATTEMPT, S013_STEP_ATTEMPT + 0.22) *
      (1 - smoothStep(sec, S013_CLASP_SHOW + 0.15, S013_CLASP_SHOW + 0.45));
    const lockClasp = smoothStep(sec, S013_CLASP_LOCK - 0.22, S013_CLASP_LOCK);

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.35 + 0.12 * lockClasp,
      torsoTiltDeg: 5.2 * attempt + 3.5 * lockClasp,
      rightArmExtend: idle.rightArmExtend + 0.42 * attempt + 0.48 * lockClasp,
      rightArmOffsetY: idle.rightArmOffsetY - 0.45 * attempt + 0.25 * lockClasp,
      legLifts: [0, 0, 0.35 * attempt, 0.55 * attempt],
    };
    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: { x: 0.52, y: lockClasp > 0.2 ? 0.32 : -0.1 },
    };
  }

  // ── S014 · L049：这次真的在想（克制紧绷微颤，不复演温度计爆炸与 Dab） ───────
  if (sec < S015_START) {
    const dt = sec - S014_START;
    const focusT = smoothStep(sec, S014_START, S014_START + 0.5);
    const microVib = Math.sin(dt * 42) * 0.9 * focusT;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.2 + 0.1 * focusT,
      torsoTiltDeg: microVib,
      torsoScaleX: 1 - 0.02 * focusT,
      torsoScaleY: 1 + 0.02 * focusT,
      leftArmExtend: idle.leftArmExtend - 0.2 * focusT,
      rightArmExtend: idle.rightArmExtend - 0.2 * focusT,
    };
    return {
      ...base,
      action: "idle",
      eyes: dt > 1.4 ? "wince" : "closed",
      pose,
      lookOffset: { x: 0, y: -0.35 },
    };
  }

  // ── S015 · L050：死盯三格检查 → 真正等完才释放欢呼！ ──────────────────────
  const solved = sec >= S015_CHK_KERNELS;
  const cheer =
    sec >= S015_QED_STAMP
      ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.22) *
        (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.35))
      : 0;
  const jump = pulseSin(sec, S015_QED_STAMP, 0.36);

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetY: idle.bodyOffsetY * 0.45 - 0.26 * jump,
    torsoTiltDeg: idle.torsoTiltDeg * 0.4 + Math.sin(sec * 10) * 2.5 * cheer,
    leftArmExtend: idle.leftArmExtend + 0.52 * cheer,
    rightArmExtend: idle.rightArmExtend + 0.52 * cheer,
    leftArmOffsetY: idle.leftArmOffsetY - 1.35 * cheer,
    rightArmOffsetY: idle.rightArmOffsetY - 1.35 * cheer,
    legLifts: [jump * 0.4, jump * 0.4, jump * 0.4, jump * 0.4],
  };

  return {
    ...base,
    action: solved ? "bounce" : "idle",
    eyes: solved ? "happy" : "normal",
    pose,
    lookOffset: { x: 0, y: solved ? -0.15 : -0.58 },
  };
}

/**
 * 采样 #2（左助手）与 #3（右助手）在当前时刻的舞台水平位置，
 * 供位置渲染与瞬时速度检测共用，确保任意位移都自动触发原生四足交替踱步动画！
 */
function sampleAssistantsX(sec: number): { x2: number; x3: number } {
  const pullOut =
    sec >= S012_START && sec <= S014_START
      ? smoothStep(sec, S012_START, S012_START + 0.28) *
        (1 - smoothStep(sec, S013_END - 0.25, S014_START))
      : 0;

  let x2 = -254 - pullOut * 34;
  let x3 = 254 + pullOut * 34;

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
  } else if (sec >= S011_START && sec < S012_START) {
    // L046：三步默契接力递薄模块，#2 随三步轻快凑近递送
    const relay2 = Math.max(
      pulseSin(sec, S011_STEP_1 - 0.14, 0.34),
      pulseSin(sec, S011_STEP_2 - 0.14, 0.34),
      pulseSin(sec, S011_STEP_3_PLACE - 0.18, 0.38),
    );
    x2 = -254 + relay2 * 30;
  } else if (sec >= S013_START && sec < S014_START) {
    // L048：#3 踱步凑近递出 Landau 连接扣，锁上后再退回
    const claspStep =
      smoothStep(sec, S013_CLASP_SHOW - 0.18, S013_CLASP_SHOW + 0.12) *
      (1 - smoothStep(sec, S013_CLASP_LOCK + 0.15, S013_END - 0.1));
    x3 = 254 + pullOut * 34 - claspStep * 42;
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

  const elev = sampleStairElevation(sec);
  // 助手在低台或随登阶跟在左右两侧（比主角略低半阶以突出层次）
  const assistY = -elev * 0.65;

  // L047 拉远时助手稍微外撤让位给巨卷，L049–L050 回归标准站位
  const pullOut =
    sec >= S012_START && sec <= S014_START
      ? smoothStep(sec, S012_START, S012_START + 0.28) *
        (1 - smoothStep(sec, S013_END - 0.25, S014_START))
      : 0;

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
  } else if (sec >= S008_BIG_BLOCK && sec < S009_START) {
    // L043 惯性塞上超大块
    rightArm2Ext += 0.42;
    rightArm2Y -= 0.5;
  } else if (sec >= S009_START && sec < S010_START) {
    // L044 看见主角坐下，慢慢放下大块，对视后移开视线
    const away = sec >= S009_PUT_BLOCK_DOWN + 0.22;
    look2X = away ? -0.45 : 0.45;
    look2Y = 0.12;
  } else if (sec >= S010_SWAP_THIN && sec < S011_START) {
    // L045 接过薄块认真点头
    const nod = pulseSin(sec, S010_SWAP_THIN + 0.35, 0.26);
    tilt2 = 5.5 * nod;
    eyes2 = "happy";
  } else if (sec >= S011_START && sec < S012_START) {
    // L046 第三块差点发力猛推，被主角一眼看住立刻收力轻放
    const overPush =
      smoothStep(sec, S011_STEP_3_GLANCE - 0.12, S011_STEP_3_GLANCE + 0.08) *
      (1 - smoothStep(sec, S011_STEP_3_GLANCE + 0.14, S011_STEP_3_PLACE));
    rightArm2Ext += 0.5 * overPush;
    tilt2 = 7 * overPush;
  } else if (sec >= S014_START && sec < S015_START) {
    // L049 先伸爪想递，见主角凝神又轻轻收回
    const tryHand =
      smoothStep(sec, S014_START + 0.4, S014_START + 0.7) *
      (1 - smoothStep(sec, S014_START + 1.1, S014_START + 1.45));
    rightArm2Ext += 0.45 * tryHand;
    rightArm2Y -= 0.3 * tryHand;
  } else if (sec >= S015_START) {
    // L050 喜剧神来之笔：前两格亮绿时 #2 已经高举双爪欢呼，瞄到第三格还在转，默默放下！
    const premature =
      smoothStep(sec, S015_PREMATURE_CHEER, S015_PREMATURE_CHEER + 0.16) *
      (1 - smoothStep(sec, S015_WAIT_HUSH, S015_WAIT_HUSH + 0.22));
    const finalCheer =
      sec >= S015_QED_STAMP
        ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.2) *
          (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.3))
        : 0;
    const raise = Math.max(premature, finalCheer);
    leftArm2Ext += 0.5 * raise;
    rightArm2Ext += 0.5 * raise;
    leftArm2Y -= 1.25 * raise;
    rightArm2Y -= 1.25 * raise;
    eyes2 = raise > 0.35 ? "happy" : "normal";
    look2Y = raise > 0.35 ? -0.15 : -0.58;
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
  } else if (sec >= S008_RULER_PRESS && sec < S009_START) {
    // L043 从侧面伸爪拦住下一块
    leftArm3Ext += 0.52;
    leftArm3Y -= 0.45;
    tilt3 = -4.5;
  } else if (sec >= S013_CLASP_SHOW && sec < S014_START) {
    // L048 递来未锁的 Landau 连接扣
    leftArm3Ext += 0.52;
    leftArm3Y -= 0.35;
  } else if (sec >= S015_START) {
    // L050 全程冷静盯终端，直到 Q.E.D. 才一起释放欢呼
    const finalCheer =
      sec >= S015_QED_STAMP
        ? smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.2) *
          (1 - smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.3))
        : 0;
    leftArm3Ext += 0.5 * finalCheer;
    rightArm3Ext += 0.5 * finalCheer;
    leftArm3Y -= 1.25 * finalCheer;
    rightArm3Y -= 1.25 * finalCheer;
    eyes3 = finalCheer > 0.35 ? "happy" : "normal";
    look3Y = finalCheer > 0.35 ? -0.15 : -0.58;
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

  const scaleAssist = interpolate(pullOut, [0, 1], [1, 0.88], CLAMP);

  return (
    <>
      <MiniClawdSlot
        member={mini2Spec}
        x={x2}
        y={assistY}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={scaleAssist}
        zIndex={4}
        stoolOpacity={0}
        pose={pose2}
        eyes={eyes2}
        lookOffset={{ x: look2X, y: look2Y }}
        rhythm={rhythm}
      />
      <MiniClawdSlot
        member={mini3Spec}
        x={x3}
        y={assistY}
        bottom={MINI_CLAWD_STANDARD_BOTTOM}
        scale={scaleAssist}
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
