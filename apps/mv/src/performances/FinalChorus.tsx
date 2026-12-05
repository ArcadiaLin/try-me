import React from "react";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  clamp01,
  pulseSin,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import {
  MINI_CLAWD_ROSTER,
  MINI_CLAWD_STANDARD_BOTTOM,
  MiniClawdSlot,
} from "../components/clawd/MiniClawdSquad";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { PopStar4 } from "../components/stage";
import { POP_PALETTE } from "../styles/palette";
import {
  FINAL_CHORUS_SKIP_SEC,
  type ClawdRhythmMotion,
} from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

export const FINAL_CHORUS_START_SEC = 170.701;
export const L051_LEFT_FIRE_SEC = 170.74;
export const L051_RIGHT_FIRE_SEC = 171.82;
export const L051_END_SEC = 172.93;
/** 右侧背景火箭烟花：自副歌起点 170.701s 发射渐行渐远，于 2:54.00 (174.00s) 在高空轰然炸开超大礼花 */
export const FIREWORK_LAUNCH_SEC = 170.701;
export const FIREWORK_EXPLODE_SEC = 174.0;
/** L053（175.23s 起）：三拍依次落下三张微缩简历卡片，并一直保留在舞台上方作为简历墙 */
export const L053_CARD1_SEC = 175.23;
export const L053_CARD2_SEC = 176.35;
export const L053_CARD3_SEC = 177.47;
export const L053_END_SEC = 179.48;
/** L054（179.653s → 181.890s）：第一声 Try me! 侧身招手邀左侧两只踱步贴近；第二声邀右侧两只踱步贴近 */
export const L054_START_SEC = 179.653;
export const L054_RIGHT_INVITE_SEC = 180.76;
export const L054_END_SEC = 181.89;
/** 剪辑拼接后的终局三句（扣除 FINAL_CHORUS_SKIP_SEC） */
export const L061_START_SEC = 199.901 - FINAL_CHORUS_SKIP_SEC; // ~181.96s: Did you know I can do anything?
export const L062_START_SEC = 202.13 - FINAL_CHORUS_SKIP_SEC; // ~184.19s: I'm seeking a position in a fine society
export const L063_START_SEC = 206.658 - FINAL_CHORUS_SKIP_SEC; // ~188.71s: Try me!
/** L062 剪辑后时间轴上的人声锚点："fine" 起音 (3:06.41) 与句尾结束 (3:08.08) */
export const L062_FINE_START_SEC = 186.41;
export const L062_VOCAL_END_SEC = 188.08;
/** L062 "fine" 起音（3:06.41）：主角从真诚凝视绽放出独属的温和圆弧微笑 ⌒ ⌒ */
export const L062_GENTLE_SMILE_SEC = L062_FINE_START_SEC;
/**
 * 简历收束（D048）：L061 视线依次扫到三张卡 → 三张卡叠成一份并在 L062 起点钉上封面 →
 * L062 递出简历并打出应聘职位 → L063 "Try me!" 命中帧盖下朱红 TRY ME! 印章 →
 * 庆祝段简历缩成工牌夹到主角胸前。
 */
export const RESUME_REACT_SECS = [
  L061_START_SEC + 0.12,
  L061_START_SEC + 0.62,
  L061_START_SEC + 1.12,
] as const;
const RESUME_REACT_DUR = 0.42;
export const RESUME_MERGE_START_SEC = L062_START_SEC - 0.56;
/** 封面钉合命中帧 = L062 起点 */
export const RESUME_STAPLE_SEC = L062_START_SEC;
const RESUME_TYPE_START_SEC = L062_START_SEC + 0.55;
const RESUME_TYPE_END_SEC = L062_FINE_START_SEC - 0.25;
/** TRY ME! 印章接触帧 = L063 起点 */
export const RESUME_STAMP_SEC = L063_START_SEC;
export const RESUME_BADGE_FLY_START_SEC = 191.4;
export const RESUME_BADGE_FLY_END_SEC = 191.92;
/** 主角工牌颜色：朱红呼应印章 */
export const MAIN_CLAWD_BADGE_COLOR = POP_PALETTE.shoutRed;

/** L061 主角与小 Clawd 共用的视线：依次停在三张卡上，卡片收拢时看向中央 */
export function resolveResumeScanLookX(sec: number): number {
  const [r1, r2, r3] = RESUME_REACT_SECS;
  if (sec <= r1) return -0.42;
  if (sec <= r2) return -0.42 + 0.42 * smoothStep(sec, r2 - 0.32, r2);
  if (sec <= r3) return 0.42 * smoothStep(sec, r3 - 0.32, r3);
  return 0.42 * (1 - smoothStep(sec, RESUME_MERGE_START_SEC, RESUME_STAPLE_SEC));
}
/** L063 终局小跳 + 摆 Pose → 2s 后欢呼庆祝 → 聚光灯聚拢独照主角 → 温柔微笑 → 快速关闭 */
export const FINALE_HOP_END_SEC = L063_START_SEC + 0.38; // ~189.09s
export const FINALE_CELEBRATE_SEC = 191.15; // Pose 定格 ~2s 后小 Clawd 们开始各自欢呼庆祝
export const FINALE_SPOT_NARROW_START_SEC = 192.2; // 灯光开始聚拢、周围暗下来
export const FINALE_SPOT_SOLO_SEC = 196.4; // 灯光完全收拢到只照主角
export const FINALE_GENTLE_SMILE_SEC = 197.15; // 独照停顿后主角露出温柔圆弧微笑
export const FINALE_BLACKOUT_START_SEC = 198.6; // 快速关闭（咔嗒熄灯）
export const FINALE_BLACKOUT_END_SEC = 198.82; // 0.22s 内干脆全黑
/** 观众掌声 + 欢呼声起止（叠加在最后 8 秒延展段） */
export const FINALE_AUDIENCE_START_SEC = 190.8;

const TERMINAL_MONO_FONT =
  '"JetBrains Mono", "Cascadia Mono", "Consolas", monospace';
const COMIC_FONT =
  '"Fredoka", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';

const MINI_X_DEFAULT = {
  "mini-1": -356,
  "mini-2": -254,
  "mini-3": 254,
  "mini-4": 356,
} as const;

interface ConfettiSpec {
  readonly kind: "ribbon" | "star" | "dot";
  readonly vx: number;
  readonly vy: number;
  readonly rot0: number;
  readonly rotV: number;
  readonly color: string;
  readonly size: number;
}

const CANNON_BURST_PARTICLES: readonly ConfettiSpec[] = [
  { kind: "ribbon", vx: 130, vy: -290, rot0: -20, rotV: 120, color: POP_PALETTE.yellow, size: 1.0 },
  { kind: "star", vx: 190, vy: -250, rot0: 15, rotV: -95, color: POP_PALETTE.mint, size: 14 },
  { kind: "ribbon", vx: 80, vy: -315, rot0: 30, rotV: 110, color: POP_PALETTE.pink, size: 0.95 },
  { kind: "dot", vx: 235, vy: -205, rot0: 0, rotV: 70, color: POP_PALETTE.cream, size: 7 },
  { kind: "star", vx: 155, vy: -305, rot0: -10, rotV: 135, color: POP_PALETTE.yellow, size: 12 },
  { kind: "ribbon", vx: 215, vy: -275, rot0: -35, rotV: -115, color: POP_PALETTE.lime, size: 0.9 },
  { kind: "dot", vx: 110, vy: -245, rot0: 0, rotV: -85, color: POP_PALETTE.pink, size: 6.5 },
  { kind: "star", vx: 265, vy: -180, rot0: 22, rotV: 105, color: POP_PALETTE.cream, size: 11 },
  { kind: "ribbon", vx: 55, vy: -260, rot0: 12, rotV: -90, color: POP_PALETTE.mint, size: 0.88 },
  { kind: "dot", vx: 175, vy: -215, rot0: 0, rotV: 80, color: POP_PALETTE.yellow, size: 6 },
];

export function resolveFinalChorusMainPlacement(sec = 0): ClawdStagePlacement {
  // L063 最后一个 Try me! 全员一起小跳一下，随后稳踩舞台中央定格与收尾
  const hopT =
    sec >= L063_START_SEC && sec <= FINALE_HOP_END_SEC
      ? (sec - L063_START_SEC) / (FINALE_HOP_END_SEC - L063_START_SEC)
      : 0;
  const hopY = hopT > 0 ? -Math.sin(hopT * Math.PI) * 26 : 0;

  return {
    x: 0,
    y: hopY,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/** 终局聚光灯收拢与快速关灯（192.2s 起从全场亮收束到只照主角，198.6s 干脆熄灭） */
export function resolveFinalChorusSpotlight(
  sec: number,
): {
  x: number;
  iris: number;
  ambient: number;
  rx: number;
  ry: number;
  lampHalfWidth: number;
  glow: number;
} | null {
  if (sec < FINALE_SPOT_NARROW_START_SEC) return null;

  const narrowT = smoothStep(
    sec,
    FINALE_SPOT_NARROW_START_SEC,
    FINALE_SPOT_SOLO_SEC,
  );
  // 198.60s → 198.82s 快速关闭（0.22s 干脆切灭）
  const blackoutT = smoothStep(
    sec,
    FINALE_BLACKOUT_START_SEC,
    FINALE_BLACKOUT_END_SEC,
  );
  const open = 1 - blackoutT;

  return {
    x: 0,
    iris: open,
    ambient: 0.94 * narrowT + 0.06 * blackoutT,
    rx: 720 + (122 - 720) * narrowT,
    ry: 165 + (28 - 165) * narrowT,
    lampHalfWidth: 420 + (12 - 420) * narrowT,
    glow: 0.92 * narrowT * open,
  };
}

export function resolveFinalChorusMainActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const beatPulse = rhythm?.pulse ?? Math.abs(Math.sin(sec * Math.PI * 1.78));
  const beatSway = rhythm?.sway ?? Math.sin(sec * Math.PI * 1.78);

  // ── L051（170.701s → 172.93s）：先笑 → 鞠躬时转为得意闭眼 ~~ → 再向右侧鞠躬 ──
  if (sec < L051_END_SEC + 0.08) {
    const bowLeft =
      smoothStep(sec, L051_LEFT_FIRE_SEC - 0.02, L051_LEFT_FIRE_SEC + 0.2) *
      (1 - smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.24, L051_RIGHT_FIRE_SEC - 0.02));
    const bowRight =
      smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.02, L051_RIGHT_FIRE_SEC + 0.2) *
      (1 - smoothStep(sec, L051_END_SEC - 0.16, L051_END_SEC + 0.06));

    const bowAmt = Math.max(bowLeft, bowRight);
    // 先笑一下 (0.14s)，鞠躬下去转为得意满足的闭眼 (closed / ~~)，起身时短暂回笑
    const eyes: ClawdEyes =
      bowAmt > 0.62 ? "closed" : bowAmt > 0.15 ? "happy" : "normal";

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * (1 - bowAmt) + 0.62 * bowAmt,
      torsoTiltDeg: -13.5 * bowLeft + 13.5 * bowRight,
      torsoScaleX: 1 + 0.03 * bowAmt,
      torsoScaleY: 1 - 0.04 * bowAmt,
      // 向左鞠躬时：外侧左爪优雅展开，内侧右臂借用 Dab 实线画法从右肩横搭胸前；向右鞠躬反之
      leftArmExtend: idle.leftArmExtend + 0.68 * bowLeft,
      leftArmOffsetY: idle.leftArmOffsetY + 0.42 * bowLeft,
      rightArmExtend: idle.rightArmExtend + 0.68 * bowRight,
      rightArmOffsetY: idle.rightArmOffsetY + 0.42 * bowRight,
      bowCrossArm:
        bowLeft > 0.02
          ? { side: "right", progress: bowLeft }
          : bowRight > 0.02
            ? { side: "left", progress: bowRight }
            : undefined,
    };

    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      lookOffset: {
        x: -0.62 * bowLeft + 0.62 * bowRight,
        y: 0.28 * bowAmt,
      },
    };
  }

  // ── L054（179.653s → 181.89s）：第一声侧身挥手邀左侧两只，第二声侧身挥手邀右侧两只！ ──
  if (sec >= L054_START_SEC - 0.06 && sec < L054_END_SEC + 0.06) {
    const invLeft =
      smoothStep(sec, L054_START_SEC - 0.04, L054_START_SEC + 0.14) *
      (1 - smoothStep(sec, L054_RIGHT_INVITE_SEC - 0.18, L054_RIGHT_INVITE_SEC));
    const invRight =
      smoothStep(sec, L054_RIGHT_INVITE_SEC - 0.04, L054_RIGHT_INVITE_SEC + 0.14) *
      (1 - smoothStep(sec, L054_END_SEC - 0.14, L054_END_SEC + 0.04));

    // 欢快招手来回小摆动（约 2.5 次挥手）
    const waveLeft = Math.sin((sec - L054_START_SEC) * Math.PI * 5.2) * 0.42;
    const waveRight =
      Math.sin((sec - L054_RIGHT_INVITE_SEC) * Math.PI * 5.2) * 0.42;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.4 - 0.12 * Math.max(invLeft, invRight),
      torsoTiltDeg: -6.2 * invLeft + 6.2 * invRight,
      leftArmExtend: idle.leftArmExtend + (0.62 + waveLeft * 0.3) * invLeft,
      leftArmOffsetY:
        idle.leftArmOffsetY + (-1.18 + waveLeft) * invLeft,
      rightArmExtend:
        idle.rightArmExtend + (0.62 + waveRight * 0.3) * invRight,
      rightArmOffsetY:
        idle.rightArmOffsetY + (-1.18 + waveRight) * invRight,
    };

    return {
      ...base,
      action: "idle",
      eyes: "happy",
      pose,
      lookOffset: {
        x: -0.64 * invLeft + 0.64 * invRight,
        y: 0.08 * Math.max(invLeft, invRight),
      },
    };
  }

  // ── L061（181.96s → 184.19s，Did you know I can do anything?）：降低律动，温柔抬头再次看看上方三张简历卡 ──
  if (sec >= L054_END_SEC + 0.06 && sec < L062_START_SEC) {
    // 视线依次停在左卡 → 中卡 → 右卡（卡片随之轻弹回应），收拢时看回中央
    const scanX = resolveResumeScanLookX(sec);
    const softSway = Math.sin(sec * Math.PI * 1.1) * 1.4;
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.3,
      torsoTiltDeg: softSway + scanX * 2.2,
      leftArmOffsetY: idle.leftArmOffsetY * 0.4,
      rightArmOffsetY: idle.rightArmOffsetY * 0.4,
      legLifts: [0, 0, 0, 0],
    };
    return {
      ...base,
      action: "idle",
      eyes: "normal",
      pose,
      lookOffset: { x: scanX, y: -0.62 },
    };
  }

  // ── L062（184.19s → 188.71s，I'm seeking a position in a fine society）：
  // 主角先真诚转回面向观众，到 3:06.41 ("fine" 起音) 绽放出独属的温和圆弧微笑 ⌒ ⌒！ ──
  if (sec >= L062_START_SEC && sec < L063_START_SEC) {
    const settleFront = smoothStep(sec, L062_START_SEC, L062_START_SEC + 0.45);
    const calmSway = Math.sin(sec * Math.PI * 0.9) * 1.25;
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY * 0.25 + Math.sin(sec * 2.2) * 0.05,
      torsoTiltDeg: calmSway,
      leftArmOffsetY: idle.leftArmOffsetY * 0.3,
      rightArmOffsetY: idle.rightArmOffsetY * 0.3,
      legLifts: [0, 0, 0, 0],
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= L062_GENTLE_SMILE_SEC ? "gentle" : "normal",
      pose,
      // 先仰望刚钉好的简历，再真诚转回面向观众
      lookOffset: {
        x: 0,
        y: (1 - settleFront) * -0.62,
      },
    };
  }

  // ── L063 → 终局谢幕（188.71s 起）：
  // 1) 188.71s–191.15s：小跳一下 + 自信收尾 Pose（右手潇洒高举、左手帅气外展）定格约 2 秒
  // 2) 191.15s–196.40s：小 Clawd 们兴高采烈庆祝，主角沉稳环顾四周享受观众掌声与欢呼
  // 3) 196.40s–197.15s：聚光灯只照主角，收回目光面向观众稍微停顿
  // 4) 197.15s–200.00s：露出温柔圆弧微笑 ⌒ ⌒，198.60s 追光灯快速关闭落幕！ ──
  if (sec >= L063_START_SEC) {
    // 简历缩成工牌飞到胸前后，主角胸口常驻朱红工牌（与四只小 Clawd 的工牌同款）
    const agentBadge =
      sec >= RESUME_BADGE_FLY_END_SEC - 0.03 ? MAIN_CLAWD_BADGE_COLOR : undefined;
    if (sec < FINALE_CELEBRATE_SEC) {
      // 小跳落定摆出终局招牌 Pose
      const poseIn = smoothStep(sec, L063_START_SEC + 0.08, FINALE_HOP_END_SEC + 0.06);
      const breathe = Math.sin((sec - FINALE_HOP_END_SEC) * 2.4) * 0.06;
      const pose: ClawdPose = {
        ...idle,
        bodyOffsetY: breathe,
        torsoTiltDeg: -2.8 * poseIn + Math.sin(sec * 2.1) * 0.6,
        leftArmExtend: idle.leftArmExtend + 0.52 * poseIn,
        rightArmExtend: idle.rightArmExtend + 0.68 * poseIn,
        leftArmOffsetY: -0.32 * poseIn,
        rightArmOffsetY: -1.42 * poseIn,
        legLifts: [0, 0, 0, 0],
      };
      return {
        ...base,
        action: "idle",
        eyes: "happy",
        pose,
        lookOffset: { x: 0.08 * poseIn, y: -0.14 * poseIn },
        agentBadge,
      };
    }

    if (sec < FINALE_SPOT_SOLO_SEC) {
      // 沉稳放下手臂，缓缓环顾左右伙伴与观众席，享受欢呼与掌声
      const relaxIn = smoothStep(sec, FINALE_CELEBRATE_SEC, FINALE_CELEBRATE_SEC + 0.55);
      const backToCenter = smoothStep(
        sec,
        FINALE_SPOT_SOLO_SEC - 0.85,
        FINALE_SPOT_SOLO_SEC,
      );
      const panT = sec - FINALE_CELEBRATE_SEC;
      // 柔和的环顾曲线：先向左看 → 扫向右看 → 再望向远方观众席 → 收回正前方
      const lookAroundX = Math.sin(panT * 1.18 - 0.4) * 0.62 * (1 - backToCenter);
      const lookAroundY =
        (-0.16 - 0.14 * Math.sin(panT * 0.85)) * (1 - backToCenter);
      const gentleNod = Math.sin(panT * 2.2) * 0.1 * (1 - backToCenter * 0.6);

      const pose: ClawdPose = {
        ...idle,
        bodyOffsetY: gentleNod + Math.sin(sec * 1.9) * 0.04,
        torsoTiltDeg: lookAroundX * 3.6 + Math.sin(sec * 1.3) * 0.8,
        leftArmExtend: idle.leftArmExtend + 0.52 * (1 - relaxIn),
        rightArmExtend: idle.rightArmExtend + 0.68 * (1 - relaxIn),
        leftArmOffsetY: -0.32 * (1 - relaxIn) + idle.leftArmOffsetY * 0.25 * relaxIn,
        rightArmOffsetY: -1.42 * (1 - relaxIn) + idle.rightArmOffsetY * 0.25 * relaxIn,
        legLifts: [0, 0, 0, 0],
      };
      // 工牌夹上胸口后，低头看一眼自己的新工牌，再继续环顾享受掌声
      const badgeGlance =
        smoothStep(sec, RESUME_BADGE_FLY_END_SEC - 0.08, RESUME_BADGE_FLY_END_SEC + 0.16) *
        (1 - smoothStep(sec, RESUME_BADGE_FLY_END_SEC + 0.72, RESUME_BADGE_FLY_END_SEC + 1.05));
      return {
        ...base,
        action: "idle",
        eyes: badgeGlance > 0.5 ? "happy" : "normal",
        pose,
        lookOffset: {
          x: lookAroundX * (1 - badgeGlance) + 0.3 * badgeGlance,
          y: lookAroundY * (1 - badgeGlance) + 0.6 * badgeGlance,
        },
        agentBadge,
      };
    }

    // 196.40s 起：聚光灯只照主角 → 稍微停顿 (196.40–197.15) → 197.15 露出温柔圆弧微笑 ⌒ ⌒ → 198.60 快速关闭
    const smileNod = pulseSin(sec, FINALE_GENTLE_SMILE_SEC, 0.55) * 0.22;
    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: smileNod + Math.sin(sec * 1.6) * 0.03,
      torsoTiltDeg: Math.sin(sec * 1.1) * 0.55,
      leftArmOffsetY: idle.leftArmOffsetY * 0.2,
      rightArmOffsetY: idle.rightArmOffsetY * 0.2,
      legLifts: [0, 0, 0, 0],
    };
    return {
      ...base,
      action: "idle",
      eyes: sec >= FINALE_GENTLE_SMILE_SEC ? "gentle" : "normal",
      pose,
      lookOffset: { x: 0, y: 0 },
      agentBadge,
    };
  }

  // ── L052–L053：主角改为克制俏皮的左右点头律动 + 笑与常态自然交替 ──
  const fireworkSmile =
    sec >= FIREWORK_EXPLODE_SEC && sec < FIREWORK_EXPLODE_SEC + 0.65;
  const p1 = pulseSin(sec, L053_CARD1_SEC, 0.34);
  const p2 = pulseSin(sec, L053_CARD2_SEC, 0.34);
  const p3 = pulseSin(sec, L053_CARD3_SEC, 0.34);
  const cardBeat = Math.max(p1, p2, p3);
  const inCards = sec >= L053_CARD1_SEC - 0.08 && sec < L053_END_SEC;
  // 每 2 拍左右在笑与常态之间自然交替，重音瞬间必笑
  const grooveSmile = Math.sin(sec * Math.PI * 0.9) > 0.28;
  const eyes: ClawdEyes =
    fireworkSmile || cardBeat > 0.15 || grooveSmile ? "happy" : "normal";

  const cardLookX = inCards
    ? sec < L053_CARD2_SEC
      ? -0.45
      : sec < L053_CARD3_SEC
        ? 0
        : 0.45
    : beatSway * 0.2;

  const pose: ClawdPose = {
    ...idle,
    // 左右点头律动：强拍微微向下轻点，幅度柔和稳重
    bodyOffsetY: beatPulse * 0.34 + 0.16 * cardBeat,
    torsoTiltDeg: beatSway * 3.6 + (inCards ? cardLookX * 2.8 : 0),
    torsoScaleX: 1 + 0.025 * beatPulse,
    torsoScaleY: 1 - 0.03 * beatPulse,
    leftArmExtend: idle.leftArmExtend + 0.32 * p1,
    rightArmExtend: idle.rightArmExtend + 0.32 * p3,
    leftArmOffsetY: -beatSway * 0.36 - 0.52 * p1,
    rightArmOffsetY: beatSway * 0.36 - 0.52 * p3,
    legLifts: [0, 0, 0, 0],
  };

  return {
    ...base,
    action: "idle",
    eyes,
    pose,
    lookOffset: {
      x: cardLookX,
      y: inCards ? -0.44 + beatPulse * 0.14 : beatPulse * 0.18,
    },
  };
}

/** 单门手绘波普条纹礼炮 + 炮口瞬时爆发彩带星星（dir: 1 朝右上方发射，-1 朝左上方发射） */
const PartyCannonVisual: React.FC<{
  originX: number;
  originY: number;
  dir: 1 | -1;
  appearT: number;
  fireAge: number;
  stripeColor: string;
}> = ({ originX, originY, dir, appearT, fireAge, stripeColor }) => {
  if (appearT <= 0.01 && fireAge < 0) return null;

  // 发射瞬间后坐力微弹
  const recoil =
    fireAge >= 0 && fireAge < 0.22
      ? Math.sin(clamp01(fireAge / 0.22) * Math.PI) * 10
      : 0;
  const barrelAngle = dir === 1 ? -42 : 42;
  const flashOp =
    fireAge >= 0 && fireAge < 0.2
      ? 1 - smoothStep(fireAge, 0.04, 0.2)
      : 0;

  // 炮口世界坐标（沿 barrelAngle 方向伸出约 36px）
  const rad = ((dir === 1 ? -42 : -138) * Math.PI) / 180;
  const muzzleX = originX + Math.cos(rad) * 34;
  const muzzleY = originY + Math.sin(rad) * 34;

  return (
    <g>
      {/* 礼炮筒本体 */}
      {appearT > 0.01 && (
        <g
          transform={`translate(${originX - Math.cos(rad) * recoil}, ${originY - Math.sin(rad) * recoil}) rotate(${barrelAngle}) scale(${appearT * dir}, ${appearT})`}
          opacity={clamp01(appearT * 1.4)}
        >
          {/* 硬偏移投影 */}
          <polygon
            points="-12,8 28,-14 28,16 -12,12"
            fill={POP_PALETTE.ink}
            transform="translate(3, 4)"
          />
          {/* 圆锥礼炮主体（暖奶油） */}
          <polygon
            points="-12,4 28,-14 28,14 -12,8"
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={3.6}
            strokeLinejoin="round"
          />
          {/* 彩色装饰斜纹 */}
          <polygon points="0,-1 10,-6 10,8 0,6" fill={stripeColor} />
          <polygon points="16,-9 23,-12 23,12 16,10" fill={POP_PALETTE.yellow} />
          {/* 炮口椭圆环 */}
          <ellipse
            cx={28}
            cy={0}
            rx={5}
            ry={14}
            fill={POP_PALETTE.ink}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
          />
        </g>
      )}

      {/* 炮口爆发冲击波 + 彩带星星喷射下坠 */}
      {fireAge >= 0 && fireAge <= 1.55 && (
        <g>
          {flashOp > 0.01 && (
            <g
              transform={`translate(${muzzleX}, ${muzzleY})`}
              opacity={flashOp}
            >
              <circle
                cx={0}
                cy={0}
                r={10 + clamp01(fireAge / 0.18) * 24}
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={3.6}
              />
              <PopStar4 cx={0} cy={0} r={16} fill={POP_PALETTE.yellow} />
            </g>
          )}

          {CANNON_BURST_PARTICLES.map((p, idx) => {
            const t = fireAge;
            const drag = 1 - Math.exp(-t * 2.1);
            const sway = Math.sin(t * 5.6 + idx * 1.5) * 14 * clamp01(t * 1.5);
            const px = muzzleX + p.vx * dir * drag * 0.95 + sway;
            const py = muzzleY + p.vy * drag * 0.72 + 230 * t * t * 0.68;
            const rot = p.rot0 + p.rotV * t;
            const fade = 1 - smoothStep(t, 0.95, 1.48);
            if (fade <= 0.01 || py > 560) return null;

            if (p.kind === "star") {
              return (
                <g
                  key={`cp-${idx}`}
                  transform={`translate(${px}, ${py}) rotate(${rot})`}
                  opacity={fade}
                >
                  <PopStar4 cx={0} cy={0} r={p.size} fill={p.color} />
                </g>
              );
            }
            if (p.kind === "ribbon") {
              return (
                <g
                  key={`cp-${idx}`}
                  transform={`translate(${px}, ${py}) rotate(${rot}) scale(${p.size})`}
                  opacity={fade}
                >
                  <path
                    d="M -12 -3 Q -5 -10, 0 -1 T 12 3"
                    fill="none"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={6.8}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -12 -3 Q -5 -10, 0 -1 T 12 3"
                    fill="none"
                    stroke={p.color}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                  />
                </g>
              );
            }
            return (
              <circle
                key={`cp-${idx}`}
                cx={px}
                cy={py}
                r={p.size}
                fill={p.color}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                opacity={fade}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * 右侧背景升空远去的火箭烟花（170.701s 发射 → 2:54.00 / 174.00s 高空轰然炸开超大礼花）：
 * - 升空期：从右侧背景中低空拖着火箭尾烟不断升高并按透视逐渐缩小远去；
 * - 爆发期：在夜空高处绽放三层超大号波普烟花（外圈 18 道超长拖尾 + 中圈 14 颗四角星芒 + 内圈彩点），
 *   末段伴随重力微垂与二次星光余韵。
 */
const RecedingRocketFirework: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < FIREWORK_LAUNCH_SEC - 0.05 || sec > FIREWORK_EXPLODE_SEC + 3.2) {
    return null;
  }

  // 升空轨迹：从右侧近景 (1064, 518) → 弯向夜空深处 (818, 178)
  const p0 = { x: 1064, y: 518 };
  const p1 = { x: 988, y: 312 };
  const p2 = { x: 818, y: 178 };
  const sampleRocketPos = (u: number) => {
    const t = clamp01(u);
    const omt = 1 - t;
    return {
      x: omt * omt * p0.x + 2 * omt * t * p1.x + t * t * p2.x,
      y: omt * omt * p0.y + 2 * omt * t * p1.y + t * t * p2.y,
    };
  };

  const flightDur = FIREWORK_EXPLODE_SEC - FIREWORK_LAUNCH_SEC;
  const rawU = (sec - FIREWORK_LAUNCH_SEC) / flightDur;
  const inFlight = sec >= FIREWORK_LAUNCH_SEC && sec < FIREWORK_EXPLODE_SEC;
  // 越飞越远、视角速度略放缓的透视推进曲线
  const uNow = clamp01(1 - (1 - clamp01(rawU)) ** 1.32);
  const posNow = sampleRocketPos(uNow);
  const posPrev = sampleRocketPos(Math.max(0, uNow - 0.02));
  const headingDeg =
    (Math.atan2(posNow.y - posPrev.y, posNow.x - posPrev.x) * 180) / Math.PI +
    90;
  // 随距离不断缩小变远（1.0 → 0.28）
  const rocketScale = 1 - 0.72 * uNow;

  // 爆发期参数 (174.00s 起)
  const burstAge = sec - FIREWORK_EXPLODE_SEC;
  const isBursting = burstAge >= 0;
  const burstFade = isBursting ? 1 - smoothStep(burstAge, 1.55, 2.85) : 0;
  const shockProg = isBursting ? clamp01(burstAge / 0.32) : 0;
  const shockOp =
    isBursting && burstAge < 0.36 ? 1 - smoothStep(burstAge, 0.08, 0.36) : 0;

  const palette = [
    POP_PALETTE.yellow,
    POP_PALETTE.pink,
    POP_PALETTE.mint,
    POP_PALETTE.cream,
    POP_PALETTE.lime,
  ] as const;

  // 确定性伪随机函数（保证 Remotion 逐帧渲染稳定，同时彻底打破等分圆对称感）
  const hash01 = (seed: number) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 2,
        pointerEvents: "none",
      }}
    >
      {/* 1. 火箭升空与渐行渐远的尾部烟雾 */}
      {inFlight && (
        <g>
          {/* 16 团沿轨迹留下的火箭尾烟：越靠近起飞点越淡散，越靠近火箭头越紧实，且随火箭远去整体变细变小 */}
          {Array.from({ length: 16 }).map((_, i) => {
            const lag = (i + 1) * 0.026;
            const tu = uNow - lag;
            if (tu < 0) return null;
            const pt = sampleRocketPos(tu);
            const ageFrac = (i + 1) / 16;
            const persp = 1 - 0.72 * tu;
            const radius = (4.5 + ageFrac * 12.5) * persp;
            const op = (1 - ageFrac) * 0.56 * (0.45 + 0.55 * persp);
            const driftX = Math.sin(sec * 4 + i * 1.9) * 3.5 * ageFrac;
            return (
              <circle
                key={`smk-${i}`}
                cx={pt.x + driftX}
                cy={pt.y + ageFrac * 7}
                r={radius}
                fill={i < 4 ? POP_PALETTE.cream : "rgba(218, 228, 245, 0.85)"}
                opacity={op}
              />
            );
          })}

          {/* 细微尾焰火星 */}
          {[0.012, 0.024, 0.036].map((lag, idx) => {
            const tu = uNow - lag;
            if (tu < 0) return null;
            const pt = sampleRocketPos(tu);
            return (
              <circle
                key={`spk-${idx}`}
                cx={pt.x + Math.sin(sec * 42 + idx * 2) * 3 * rocketScale}
                cy={pt.y + Math.cos(sec * 38 + idx) * 3 * rocketScale}
                r={(3.4 - idx * 0.8) * rocketScale}
                fill={idx === 0 ? POP_PALETTE.yellow : POP_PALETTE.shoutRed}
                opacity={0.9 - idx * 0.22}
              />
            );
          })}

          {/* 火箭烟花弹头（随远去不断缩小） */}
          <g
            transform={`translate(${posNow.x}, ${posNow.y}) rotate(${headingDeg}) scale(${rocketScale})`}
          >
            {/* 尾翼 */}
            <polygon
              points="-8,12 -14,22 -4,18"
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            <polygon
              points="8,12 14,22 4,18"
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
            {/* 箭体 */}
            <rect
              x={-7}
              y={-6}
              width={14}
              height={22}
              rx={4}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.8}
            />
            {/* 尖头锥 */}
            <polygon
              points="-9,-4 0,-20 9,-4"
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* 2. 2:54.00 (174.00s) 夜空超大号波普烟花轰然炸裂！ */}
      {isBursting && burstFade > 0.01 && (
        <g opacity={burstFade}>
          {/* 瞬时超大冲击波双环 + 中心闪光 */}
          {shockOp > 0.01 && (
            <g transform={`translate(${p2.x}, ${p2.y})`} opacity={shockOp}>
              <circle
                cx={0}
                cy={0}
                r={26 + shockProg * 235}
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={5.5 * (1 - shockProg * 0.65)}
              />
              <circle
                cx={0}
                cy={0}
                r={14 + shockProg * 155}
                fill="none"
                stroke={POP_PALETTE.yellow}
                strokeWidth={4 * (1 - shockProg * 0.6)}
              />
              <PopStar4 cx={0} cy={0} r={44 * (1 - shockProg * 0.5)} fill={POP_PALETTE.cream} />
            </g>
          )}

          {/* 24 道有机散乱放射拖尾（角度、射程 155~335px、起爆延迟、重力下垂与粗细全部随机错落） */}
          {Array.from({ length: 24 }).map((_, i) => {
            const delay = hash01(i * 3.1 + 1) * 0.12;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (2.0 + hash01(i * 5.7) * 1.1));
            const baseAngle = (i / 24) * Math.PI * 2;
            const angle = baseAngle + (hash01(i * 11.3 + 2) - 0.5) * 0.34;
            const maxR = 155 + hash01(i * 7.9 + 4) * 180;
            const rHead = maxR * localDrag;
            const tailLen = (36 + hash01(i * 13.1 + 6) * 58) * Math.max(0.2, 1 - localAge * 0.28);
            const rTail = Math.max(0, rHead - tailLen);
            const gCoeff = 32 + hash01(i * 17.3 + 8) * 34;
            const gravity = gCoeff * localAge * localAge;
            const hx = p2.x + Math.cos(angle) * rHead;
            const hy = p2.y + Math.sin(angle) * rHead + gravity;
            const tx = p2.x + Math.cos(angle) * rTail;
            const ty = p2.y + Math.sin(angle) * rTail + gravity * 0.56;
            const color = palette[Math.floor(hash01(i * 19.7 + 3) * palette.length)];
            const strokeW = 3.2 + hash01(i * 23.3 + 5) * 3.0;
            const twinkle =
              localAge > 0.45
                ? 0.62 + 0.38 * Math.sin(localAge * (13 + hash01(i * 29.1) * 9) + i * 2.4)
                : 1;

            return (
              <g key={`ray-${i}`} opacity={twinkle}>
                <line
                  x1={tx}
                  y1={ty}
                  x2={hx}
                  y2={hy}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={strokeW + 3.4}
                  strokeLinecap="round"
                  opacity={0.5}
                />
                <line
                  x1={tx}
                  y1={ty}
                  x2={hx}
                  y2={hy}
                  stroke={color}
                  strokeWidth={strokeW}
                  strokeLinecap="round"
                />
                {hash01(i * 31.7 + 9) > 0.28 && (
                  <circle
                    cx={hx}
                    cy={hy}
                    r={3.5 + hash01(i * 37.1) * 3.2}
                    fill={POP_PALETTE.cream}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2}
                  />
                )}
              </g>
            );
          })}

          {/* 18 颗散落各半径层的大小不一四角星芒（不再排成整齐圆环） */}
          {Array.from({ length: 18 }).map((_, i) => {
            const delay = hash01(i * 4.3 + 40) * 0.16;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (1.9 + hash01(i * 6.1 + 41) * 1.2));
            const angle = hash01(i * 13.7 + 42) * Math.PI * 2;
            const maxR = 78 + hash01(i * 9.3 + 43) * 215;
            const r = maxR * localDrag;
            const gravity = (24 + hash01(i * 15.1 + 44) * 32) * localAge * localAge;
            const sx = p2.x + Math.cos(angle) * r;
            const sy = p2.y + Math.sin(angle) * r + gravity;
            const color = palette[Math.floor(hash01(i * 21.3 + 45) * palette.length)];
            const baseSize = 9 + hash01(i * 27.9 + 46) * 13;
            const size = baseSize * (0.72 + 0.28 * Math.sin(localAge * 13 + i * 2.3));
            const rotDir = hash01(i * 33.1 + 47) > 0.5 ? 1 : -1;
            return (
              <g
                key={`st-${i}`}
                transform={`translate(${sx}, ${sy}) rotate(${localAge * 55 * rotDir + hash01(i * 39.7) * 90})`}
              >
                <PopStar4 cx={0} cy={0} r={size} fill={color} />
              </g>
            );
          })}

          {/* 18 枚自由散落的波普亮圆点与卷曲彩带火花 */}
          {Array.from({ length: 18 }).map((_, i) => {
            const delay = hash01(i * 2.9 + 80) * 0.14;
            const localAge = Math.max(0, burstAge - delay);
            if (localAge <= 0.001) return null;
            const localDrag = 1 - Math.exp(-localAge * (2.1 + hash01(i * 8.3 + 81) * 1.0));
            const angle = hash01(i * 17.9 + 82) * Math.PI * 2;
            const maxR = 48 + hash01(i * 11.7 + 83) * 225;
            const r = maxR * localDrag;
            const gravity = (20 + hash01(i * 14.3 + 84) * 36) * localAge * localAge;
            const sway = Math.sin(localAge * 5 + i * 2.1) * 10 * clamp01(localAge);
            const dx = p2.x + Math.cos(angle) * r + sway;
            const dy = p2.y + Math.sin(angle) * r + gravity;
            const color = palette[Math.floor(hash01(i * 23.1 + 85) * palette.length)];
            const isRibbon = hash01(i * 29.7 + 86) > 0.62;

            if (isRibbon) {
              return (
                <g
                  key={`dt-${i}`}
                  transform={`translate(${dx}, ${dy}) rotate(${hash01(i * 41.3) * 360 + localAge * 90})`}
                >
                  <path
                    d="M -10 -2 Q -4 -9, 0 -1 T 10 3"
                    fill="none"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <path
                    d="M -10 -2 Q -4 -9, 0 -1 T 10 3"
                    fill="none"
                    stroke={color}
                    strokeWidth={3.2}
                    strokeLinecap="round"
                  />
                </g>
              );
            }
            return (
              <circle
                key={`dt-${i}`}
                cx={dx}
                cy={dy}
                r={3.8 + hash01(i * 31.3 + 87) * 4.4}
                fill={color}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.2}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};

interface ActSummaryCard {
  readonly id: "act-1" | "act-2" | "act-3";
  readonly dropSec: number;
  readonly cx: number;
  readonly rotDeg: number;
  /** 三张卡错落悬挂的纵向偏移（打破功能卡式的等高对称排列） */
  readonly topOffset: number;
  readonly badge: string;
  readonly title: string;
  readonly headerColor: string;
}

const ACT_SUMMARY_CARDS: readonly ActSummaryCard[] = [
  {
    id: "act-1",
    dropSec: L053_CARD1_SEC,
    cx: 322,
    rotDeg: -3.4,
    topOffset: 6,
    badge: "01",
    title: "CORE & TOOLS",
    headerColor: POP_PALETTE.yellow,
  },
  {
    id: "act-2",
    dropSec: L053_CARD2_SEC,
    cx: 640,
    rotDeg: 1.3,
    topOffset: -10,
    badge: "02",
    title: "TEAM & SAFE",
    headerColor: POP_PALETTE.mint,
  },
  {
    id: "act-3",
    dropSec: L053_CARD3_SEC,
    cx: 958,
    rotDeg: 2.8,
    topOffset: 14,
    badge: "03",
    title: "MATH & GOAL",
    headerColor: POP_PALETTE.pink,
  },
];

/** 微缩卡片 01 内部图形：GitHub 365 天热力图 + 多语言漫画气泡 + 手绘工具/书本/小号三联图标 */
const Card01VisualBody: React.FC<{ react?: number }> = ({ react = -1 }) => {
  const greens = ["#216E39", "#30A14E", "#40C463", "#9BE9A8"] as const;
  // L061 视线扫到时：一道青柠绿亮光从左到右扫过热力图，逐列点亮
  const sweepHead = react >= 0 ? react * 1.35 - 0.15 : -9;
  return (
    <g>
      {/* 1. 微缩 GitHub Contribution 365 天热力图 */}
      <g transform="translate(14, 54)">
        <rect
          x={0}
          y={0}
          width={258}
          height={64}
          rx={9}
          fill="#181929"
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
        />
        <text
          x={10}
          y={15}
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={9.5}
          fontWeight={800}
          fill={POP_PALETTE.lime}
        >
          365 DAYS · 24/7
        </text>
        <text
          x={248}
          y={15}
          textAnchor="end"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={9}
          fontWeight={700}
          fill="rgba(255,240,208,0.68)"
        >
          100%
        </text>
        {Array.from({ length: 16 }).map((_, col) =>
          Array.from({ length: 3 }).map((__, row) => {
            const level = (col * 5 + row * 3 + 1) % 4;
            return (
              <rect
                key={`gh-${col}-${row}`}
                x={10 + col * 15}
                y={22 + row * 12}
                width={11}
                height={9}
                rx={2}
                fill={greens[level]}
              />
            );
          }),
        )}
        {Array.from({ length: 16 }).map((_, col) => {
          const lit = clamp01(1 - Math.abs(col / 15 - sweepHead) / 0.14);
          if (lit <= 0.02) return null;
          return (
            <rect
              key={`gh-lit-${col}`}
              x={10 + col * 15 - 1}
              y={21}
              width={13}
              height={35}
              rx={3}
              fill={POP_PALETTE.lime}
              opacity={lit * 0.9}
            />
          );
        })}
      </g>

      {/* 2. 左下：多语言双漫画气泡 (あ / Hi) */}
      <g transform="translate(14, 130)">
        <rect
          x={0}
          y={0}
          width={118}
          height={72}
          rx={10}
          fill="#FFF7E6"
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
        />
        {/* 泡泡 1：薄荷青 あ */}
        <rect
          x={10}
          y={10}
          width={52}
          height={32}
          rx={9}
          fill={POP_PALETTE.mintLight}
          stroke={POP_PALETTE.ink}
          strokeWidth={2.4}
        />
        <text
          x={36}
          y={31}
          textAnchor="middle"
          fontFamily={COMIC_FONT}
          fontSize={16}
          fontWeight={900}
          fill={POP_PALETTE.ink}
        >
          あ
        </text>
        {/* 泡泡 2：泡泡糖粉 Hi */}
        <rect
          x={56}
          y={28}
          width={52}
          height={32}
          rx={9}
          fill={POP_PALETTE.pink}
          stroke={POP_PALETTE.ink}
          strokeWidth={2.4}
        />
        <text
          x={82}
          y={49}
          textAnchor="middle"
          fontFamily={COMIC_FONT}
          fontSize={15.5}
          fontWeight={900}
          fill={POP_PALETTE.cream}
        >
          Hi!
        </text>
      </g>

      {/* 3. 右下：手绘工具三联图标（扳手 + 书本 + 小号） */}
      <g transform="translate(142, 130)">
        <rect
          x={0}
          y={0}
          width={130}
          height={72}
          rx={10}
          fill="#FFF7E6"
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
        />
        {/* 小扳手 */}
        <g transform="translate(26, 36) rotate(-32)">
          <rect
            x={-4}
            y={-12}
            width={8}
            height={28}
            rx={3}
            fill="#94A3B8"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.2}
          />
          <circle
            cx={0}
            cy={-14}
            r={8}
            fill="#CBD5E1"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.2}
          />
          <rect x={-3.2} y={-22} width={6.4} height={9} fill="#FFF7E6" />
        </g>
        {/* 小书本 */}
        <g transform="translate(65, 36)">
          <rect
            x={-14}
            y={-14}
            width={28}
            height={28}
            rx={4}
            fill={POP_PALETTE.mint}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.2}
          />
          <line
            x1={-5}
            y1={-14}
            x2={-5}
            y2={14}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.2}
          />
          <rect x={0} y={-8} width={9} height={5} rx={1.5} fill={POP_PALETTE.cream} />
        </g>
        {/* 小金号 */}
        <g transform="translate(104, 36) rotate(-18)">
          <rect
            x={-14}
            y={-3.5}
            width={18}
            height={7}
            rx={2}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={2}
          />
          <polygon
            points="4,-3.5 14,-11 14,11 4,3.5"
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  );
};

/** 微缩卡片 02 内部图形：5 只小 Clawd 团队剪影 + 终端彩色命令条 + 安全红叉盾牌 & Business 领带 */
const Card02VisualBody: React.FC<{ react?: number }> = ({ react = -1 }) => (
  <g>
    {/* 1. 微缩终端命令条（带语法高亮） */}
    <g transform="translate(14, 54)">
      <rect
        x={0}
        y={0}
        width={258}
        height={40}
        rx={9}
        fill="#161828"
        stroke={POP_PALETTE.ink}
        strokeWidth={2.6}
      />
      <text
        x={12}
        y={25}
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={13.5}
        fontWeight={800}
      >
        <tspan fill="#D87757">&gt; </tspan>
        <tspan fill={POP_PALETTE.yellow}>/cowork </tspan>
        <tspan fill={POP_PALETTE.mintLight}>--agents=5</tspan>
      </text>
      <rect x={238} y={13} width={7} height={14} rx={1.5} fill={POP_PALETTE.lime} />
    </g>

    {/* 2. 中部：5 只迷你 Clawd 排排站剪影 */}
    <g transform="translate(14, 102)">
      <rect
        x={0}
        y={0}
        width={258}
        height={44}
        rx={9}
        fill="#FFF7E6"
        stroke={POP_PALETTE.ink}
        strokeWidth={2.4}
      />
      {[0, 1, 2, 3, 4].map((k) => {
        const cx = 32 + k * 48;
        // L061 视线扫到时：5 只迷你 Clawd 从左到右依次小跳一下（人浪式）
        const hopU = react >= 0 ? (react - k * 0.11) / 0.42 : -1;
        const hopY = hopU > 0 && hopU < 1 ? -Math.sin(hopU * Math.PI) * 7 : 0;
        const hatColors = [
          POP_PALETTE.mint,
          POP_PALETTE.yellow,
          null,
          POP_PALETTE.pink,
          "#4A3D6E",
        ];
        return (
          <g key={`mc-${k}`} transform={`translate(${cx}, ${23 + hopY})`}>
            <rect
              x={-11}
              y={-7}
              width={22}
              height={14}
              rx={2}
              fill="#D87757"
              stroke={POP_PALETTE.ink}
              strokeWidth={2}
            />
            <rect x={-14} y={-2} width={3} height={5} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.6} />
            <rect x={11} y={-2} width={3} height={5} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.6} />
            <rect x={-5} y={-3} width={2.4} height={4.5} fill={POP_PALETTE.ink} />
            <rect x={2.6} y={-3} width={2.4} height={4.5} fill={POP_PALETTE.ink} />
            {hatColors[k] && (
              <rect
                x={-9}
                y={-12}
                width={18}
                height={5}
                rx={2.5}
                fill={hatColors[k] ?? undefined}
                stroke={POP_PALETTE.ink}
                strokeWidth={1.8}
              />
            )}
          </g>
        );
      })}
    </g>

    {/* 3. 底部双徽章：安全盾牌（拒 rm -rf）+ Business 领带 */}
    <g transform="translate(14, 154)">
      {/* 安全盾牌 */}
      <rect
        x={0}
        y={0}
        width={136}
        height={48}
        rx={9}
        fill="#FFF7E6"
        stroke={POP_PALETTE.ink}
        strokeWidth={2.4}
      />
      <path
        d="M 24 10 L 38 14 L 38 25 C 38 33 31 38 24 41 C 17 38 10 33 10 25 L 10 14 Z"
        fill={POP_PALETTE.shoutRed}
        stroke={POP_PALETTE.ink}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <path
        d="M 19 20 L 29 30 M 29 20 L 19 30"
        fill="none"
        stroke={POP_PALETTE.cream}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <text
        x={48}
        y={22}
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={10.5}
        fontWeight={900}
        fill={POP_PALETTE.shoutRed}
      >
        NO rm -rf
      </text>
      <text
        x={48}
        y={36}
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={9.5}
        fontWeight={800}
        fill={POP_PALETTE.ink}
      >
        SAFE GUARD
      </text>

      {/* Business 小领带 */}
      <g transform="translate(146, 0)">
        <rect
          x={0}
          y={0}
          width={112}
          height={48}
          rx={9}
          fill="#FFF7E6"
          stroke={POP_PALETTE.ink}
          strokeWidth={2.4}
        />
        <polygon
          points="20,10 28,10 26,17 22,17"
          fill={POP_PALETTE.shoutRed}
          stroke={POP_PALETTE.ink}
          strokeWidth={2}
        />
        <polygon
          points="22,17 26,17 29,33 24,40 19,33"
          fill={POP_PALETTE.shoutRed}
          stroke={POP_PALETTE.ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <text
          x={40}
          y={28}
          fontFamily={COMIC_FONT}
          fontSize={13.5}
          fontWeight={900}
          fill={POP_PALETTE.ink}
        >
          BIZ PRO
        </text>
      </g>
    </g>
  </g>
);

/** 微缩卡片 03 内部图形：终端 /goal RH + 迷你做梦云朵滑块 + Θ阶梯 & Lean ✓ Q.E.D. 绿牌 */
const Card03VisualBody: React.FC<{ react?: number }> = ({ react = -1 }) => {
  // L061 视线扫到时：Q.E.D. 牌快速弹跳放大并闪出一颗金星芒
  const qedPop = react >= 0 && react < 0.6 ? Math.sin((react / 0.6) * Math.PI) : 0;
  return (
  <g>
    {/* 1. 迷你终端 /goal RH 命令条 */}
    <g transform="translate(14, 54)">
      <rect
        x={0}
        y={0}
        width={258}
        height={40}
        rx={9}
        fill="#161828"
        stroke={POP_PALETTE.ink}
        strokeWidth={2.6}
      />
      <text
        x={12}
        y={25}
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={13.5}
        fontWeight={800}
      >
        <tspan fill="#D87757">&gt; </tspan>
        <tspan fill={POP_PALETTE.yellow}>/goal </tspan>
        <tspan fill={POP_PALETTE.cream}>Prove RH</tspan>
      </text>
      <circle cx={240} cy={20} r={5} fill={POP_PALETTE.lime} />
    </g>

    {/* 2. 中左：迷你做梦云朵（dreaming + 滑块） & 中右：公式对消卡 */}
    <g transform="translate(14, 102)">
      {/* 迷你做梦云朵 */}
      <g transform="translate(0, 0)">
        <path
          d="M 22 10 C 28 2, 46 2, 54 8 C 64 2, 84 4, 92 12 C 106 10, 118 20, 114 32 C 118 44, 104 52, 90 48 C 78 54, 54 54, 42 48 C 26 52, 10 46, 12 32 C 6 20, 12 10, 22 10 Z"
          fill="#FFF7E6"
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <text
          x={63}
          y={25}
          textAnchor="middle"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={10.5}
          fontWeight={900}
          fill={POP_PALETTE.ink}
        >
          dreaming
        </text>
        <rect
          x={26}
          y={32}
          width={74}
          height={6}
          rx={3}
          fill="rgba(34,24,46,0.2)"
          stroke={POP_PALETTE.ink}
          strokeWidth={1.4}
        />
        <rect x={27} y={33} width={52} height={4} rx={2} fill={POP_PALETTE.mint} />
        <circle
          cx={78}
          cy={35}
          r={4.2}
          fill={POP_PALETTE.yellow}
          stroke={POP_PALETTE.ink}
          strokeWidth={1.6}
        />
      </g>

      {/* 中右：微缩数学公式块 (m≍√x & h−h=0) */}
      <g transform="translate(126, 2)">
        <rect
          x={0}
          y={0}
          width={132}
          height={48}
          rx={9}
          fill={POP_PALETTE.mintLight}
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
        />
        <text
          x={66}
          y={20}
          textAnchor="middle"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={12}
          fontWeight={900}
          fill={POP_PALETTE.ink}
        >
          Θ-lift · m ≍ √x
        </text>
        <text
          x={66}
          y={38}
          textAnchor="middle"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={11.5}
          fontWeight={900}
          fill="#0F766E"
        >
          h − h = 0 → R_d
        </text>
      </g>
    </g>

    {/* 3. 底部：青柠绿 Lean 4 Verified · Q.E.D. 大绿牌 */}
    <g transform="translate(14, 160)">
      <rect
        x={0}
        y={0}
        width={258}
        height={42}
        rx={10}
        fill={POP_PALETTE.lime}
        stroke={POP_PALETTE.ink}
        strokeWidth={2.8}
      />
      <text
        x={16}
        y={26}
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={13}
        fontWeight={900}
        fill={POP_PALETTE.ink}
      >
        ✓ Lean 4 verified
      </text>
      <g
        transform={`translate(217, 21) scale(${1 + 0.28 * qedPop}, ${1 + 0.22 * qedPop}) translate(-217, -21)`}
      >
        <rect
          x={186}
          y={7}
          width={62}
          height={28}
          rx={7}
          fill={POP_PALETTE.yellow}
          stroke={POP_PALETTE.ink}
          strokeWidth={2.4}
        />
        <text
          x={217}
          y={26}
          textAnchor="middle"
          fontFamily={COMIC_FONT}
          fontSize={14}
          fontWeight={900}
          fill={POP_PALETTE.ink}
        >
          Q.E.D.
        </text>
      </g>
      {qedPop > 0.05 && (
        <g opacity={qedPop}>
          <PopStar4 cx={252} cy={2} r={6 + 8 * qedPop} fill={POP_PALETTE.yellow} />
        </g>
      )}
    </g>
  </g>
  );
};

const ACT_CARD_W = 286;
const ACT_CARD_H = 216;
const ACT_CARD_BASE_TOP = 104;
/** 合成简历封面（D048）：位于舞台上方中央，三张卡缩小后叠在封面背后，只露出彩色顶栏 */
const RESUME_CX = 640;
const RESUME_COVER_W = 240;
const RESUME_COVER_H = 262;
const RESUME_COVER_TOP = 78;
const RESUME_PEEK = 13;
const RESUME_STACK_SCALE = 0.82;
const RESUME_STACK_ROT = [-2.6, 1.8, -1.1] as const;
const RESUME_STACK_DX = [-7, 6, -2] as const;
const RESUME_CARD_FLIGHT = 0.3;
const RESUME_CARD_STAGGER = 0.07;
const RESUME_COVER_DROP = 0.16;
const RESUME_GROUP_ORIGIN_Y = RESUME_COVER_TOP + RESUME_COVER_H / 2;
/** 主角左胸工牌在 1280×720 画面中的大致中心（Clawd width=310、bottom=162 由网格换算，飞行末段由星芒遮盖交接） */
const MAIN_BADGE_SCREEN_X = 681;
const MAIN_BADGE_SCREEN_Y = 478;
const RESUME_BADGE_SCALE = 0.19;
/** 应聘职位栏打出的关键词（呼应 L061 「I can do anything」，不复制整句歌词） */
const RESUME_POSITION_TEXT = "ANY ROLE";

const RESUME_SKILL_ROWS = [
  { label: "CORE & TOOLS", color: POP_PALETTE.yellow },
  { label: "TEAM & SAFE", color: POP_PALETTE.mint },
  { label: "MATH & GOAL", color: POP_PALETTE.pink },
] as const;

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 简历封面上的迷你 Clawd 证件照（平涂方块造型，与 Card02 迷你剪影同一套语言） */
const ResumePortrait: React.FC = () => (
  <g transform="translate(16, 58) rotate(-4, 39, 43)">
    <rect
      x={0}
      y={0}
      width={78}
      height={88}
      rx={6}
      fill={POP_PALETTE.creamLight}
      stroke={POP_PALETTE.ink}
      strokeWidth={2.8}
    />
    <rect x={7} y={7} width={64} height={58} rx={3} fill="#2A2340" />
    {/* 证件照背后的暖色聚光圆 */}
    <ellipse cx={39} cy={40} rx={26} ry={20} fill="rgba(255,200,61,0.22)" />
    <g transform="translate(39, 42)">
      <rect x={-19} y={-12} width={38} height={22} rx={2} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={2} />
      <rect x={-24} y={-4} width={5} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.6} />
      <rect x={19} y={-4} width={5} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.6} />
      <rect x={-15} y={10} width={4} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.4} />
      <rect x={-8} y={10} width={4} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.4} />
      <rect x={4} y={10} width={4} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.4} />
      <rect x={11} y={10} width={4} height={7} fill="#D87757" stroke={POP_PALETTE.ink} strokeWidth={1.4} />
      <rect x={-9} y={-7} width={3.6} height={7} fill={POP_PALETTE.ink} />
      <rect x={5.4} y={-7} width={3.6} height={7} fill={POP_PALETTE.ink} />
    </g>
    <line x1={14} y1={76} x2={52} y2={76} stroke={POP_PALETTE.ink} strokeWidth={2} strokeLinecap="round" opacity={0.45} />
  </g>
);

/** TRY ME! 朱红印章（L063 命中帧盖下，接触帧锁定后才有轻微过冲） */
const ResumeTryMeStamp: React.FC<{ sec: number }> = ({ sec }) => {
  const lead = sec - (RESUME_STAMP_SEC - 0.1);
  if (lead < 0) return null;
  const after = sec - RESUME_STAMP_SEC;
  // 命中前 0.1s 从高处加速砸下（2.1x → 1x），命中后极短压扁回弹
  const fallU = clamp01(lead / 0.1);
  const fallScale = after < 0 ? 2.1 - 1.1 * fallU * fallU : 1;
  const squash = pulseSin(sec, RESUME_STAMP_SEC, 0.14);
  const sx = fallScale * (1 + 0.09 * squash);
  const sy = fallScale * (1 - 0.1 * squash);
  const opacity = after < 0 ? clamp01(fallU * 2.2) * 0.85 : 1;
  // 命中后 0.2s 内的漫画放射线（本拍唯一主特效）
  const burstT = after >= 0 && after <= 0.2 ? after / 0.2 : -1;

  return (
    <g transform="translate(150, 225) rotate(-13)">
      {burstT >= 0 && (
        <g opacity={1 - burstT}>
          {Array.from({ length: 10 }).map((_, k) => {
            const a = (k / 10) * Math.PI * 2 + 0.2;
            const r0 = 58 + 26 * burstT;
            const r1 = r0 + 16 * (1 - burstT * 0.5);
            return (
              <line
                key={`stamp-ray-${k}`}
                x1={Math.cos(a) * r0 * 1.25}
                y1={Math.sin(a) * r0 * 0.72}
                x2={Math.cos(a) * r1 * 1.25}
                y2={Math.sin(a) * r1 * 0.72}
                stroke={POP_PALETTE.ink}
                strokeWidth={4.2}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}
      <g transform={`scale(${sx}, ${sy})`} opacity={opacity}>
        <rect
          x={-68}
          y={-30}
          width={136}
          height={60}
          rx={13}
          fill="rgba(255,240,208,0.55)"
          stroke={POP_PALETTE.shoutRed}
          strokeWidth={5.5}
        />
        <rect
          x={-60}
          y={-22}
          width={120}
          height={44}
          rx={8}
          fill="none"
          stroke={POP_PALETTE.shoutRed}
          strokeWidth={2.2}
        />
        <text
          x={0}
          y={11}
          textAnchor="middle"
          fontFamily={COMIC_FONT}
          fontSize={31}
          fontWeight={900}
          letterSpacing="0.02em"
          fill={POP_PALETTE.shoutRed}
          stroke={POP_PALETTE.cream}
          strokeWidth={4}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          TRY ME!
        </text>
      </g>
    </g>
  );
};

/** 合成简历封面：证件照、姓名、应聘职位（终端光标逐字打出）、三项能力栏与 TRY ME! 印章位 */
const ResumeCover: React.FC<{ sec: number }> = ({ sec }) => {
  const typed = Math.floor(
    clamp01(
      (sec - RESUME_TYPE_START_SEC) /
        (RESUME_TYPE_END_SEC - RESUME_TYPE_START_SEC),
    ) * RESUME_POSITION_TEXT.length,
  );
  const typing = sec >= RESUME_TYPE_START_SEC && sec < RESUME_TYPE_END_SEC + 0.05;
  const cursorOn = typing || Math.floor(sec * 2.4) % 2 === 0;
  const stapleFlash =
    sec >= RESUME_STAPLE_SEC && sec <= RESUME_STAPLE_SEC + 0.22
      ? 1 - smoothStep(sec, RESUME_STAPLE_SEC + 0.08, RESUME_STAPLE_SEC + 0.22)
      : 0;
  const W = RESUME_COVER_W;
  const H = RESUME_COVER_H;

  return (
    <svg
      width={W + 18}
      height={H + 18}
      viewBox={`0 0 ${W + 18} ${H + 18}`}
      style={{ overflow: "visible", display: "block" }}
    >
      <rect x={8} y={8} width={W} height={H} rx={14} fill={POP_PALETTE.ink} />
      <rect
        x={0}
        y={0}
        width={W}
        height={H}
        rx={14}
        fill={POP_PALETTE.cream}
        stroke={POP_PALETTE.ink}
        strokeWidth={4.5}
      />
      {/* 标题 */}
      <text
        x={W / 2 + 10}
        y={33}
        textAnchor="middle"
        fontFamily={COMIC_FONT}
        fontSize={22}
        fontWeight={900}
        letterSpacing="0.08em"
        fill={POP_PALETTE.ink}
      >
        RÉSUMÉ
      </text>
      <line x1={14} y1={46} x2={W - 14} y2={46} stroke={POP_PALETTE.ink} strokeWidth={3} strokeLinecap="round" />

      <ResumePortrait />

      {/* 姓名 */}
      <text x={108} y={70} fontFamily={TERMINAL_MONO_FONT} fontSize={9.5} fontWeight={800} fill={POP_PALETTE.ink} opacity={0.55}>
        NAME
      </text>
      <text x={107} y={95} fontFamily={COMIC_FONT} fontSize={24} fontWeight={900} fill={POP_PALETTE.ink}>
        Clawd
      </text>
      {/* 应聘职位：终端语言（扁平深色条 + 等宽字 + 块光标） */}
      <text x={108} y={116} fontFamily={TERMINAL_MONO_FONT} fontSize={9.5} fontWeight={800} fill={POP_PALETTE.ink} opacity={0.55}>
        POSITION
      </text>
      <rect x={106} y={122} width={120} height={26} rx={6} fill="#161828" />
      <text x={114} y={140} fontFamily={TERMINAL_MONO_FONT} fontSize={12.5} fontWeight={800}>
        <tspan fill="#D87757">&gt; </tspan>
        <tspan fill={POP_PALETTE.lime}>{RESUME_POSITION_TEXT.slice(0, typed)}</tspan>
      </text>
      {cursorOn && (
        <rect
          x={114 + (2 + typed) * 7.55}
          y={129}
          width={6.5}
          height={13}
          rx={1}
          fill={POP_PALETTE.lime}
        />
      )}

      {/* 三项能力栏：颜色与背后三张卡的顶栏一一对应 */}
      {RESUME_SKILL_ROWS.map((row, k) => {
        const y = 166 + k * 24;
        return (
          <g key={row.label}>
            <rect x={18} y={y - 9} width={17} height={17} rx={4} fill={row.color} stroke={POP_PALETTE.ink} strokeWidth={2.2} />
            <path
              d={`M 22 ${y} L 25.5 ${y + 3.6} L 31 ${y - 3.8}`}
              fill="none"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x={44} y={y + 4.5} fontFamily={TERMINAL_MONO_FONT} fontSize={12} fontWeight={800} fill={POP_PALETTE.ink}>
              {row.label}
            </text>
          </g>
        );
      })}

      {/* 签批栏（TRY ME! 印章落点） */}
      <text x={18} y={H - 16} fontFamily={TERMINAL_MONO_FONT} fontSize={8.5} fontWeight={800} fill={POP_PALETTE.ink} opacity={0.55}>
        APPROVED
      </text>
      <line
        x1={74}
        y1={H - 18}
        x2={W - 18}
        y2={H - 18}
        stroke={POP_PALETTE.ink}
        strokeWidth={2}
        strokeDasharray="5 5"
        strokeLinecap="round"
        opacity={0.5}
      />

      {/* 左上角订书钉：钉穿封面与背后三张卡 */}
      <g transform="translate(24, 15) rotate(-38)">
        <rect x={-13} y={-3.2} width={26} height={6.4} rx={2.4} fill="#C9CED8" stroke={POP_PALETTE.ink} strokeWidth={2} />
        <line x1={-9} y1={-0.6} x2={9} y2={-0.6} stroke="#F4F6FA" strokeWidth={1.4} strokeLinecap="round" />
      </g>
      {stapleFlash > 0.02 && (
        <g opacity={stapleFlash}>
          <PopStar4 cx={6} cy={-6} r={10 + 6 * stapleFlash} fill={POP_PALETTE.yellow} />
        </g>
      )}

      <ResumeTryMeStamp sec={sec} />
    </svg>
  );
};

/**
 * L053 → 庆祝段：三张战绩卡 → 一份简历 → TRY ME! 盖章 → 主角工牌（D048）
 * - L053（175.23s 起）：三拍依次落下三张卡，错落悬挂；
 * - L061：视线依次扫到三张卡时各自轻弹回应（热力图扫亮 / 5 只迷你人浪 / Q.E.D. 弹跳）；
 * - L061 句尾：三张卡依次飞到中央叠放，L062 起点封面落下并钉合；
 * - L062：简历微微前递，POSITION 栏由终端光标逐字打出；
 * - L063 「Try me!」命中帧：朱红 TRY ME! 印章砸下；
 * - 庆祝段：整份简历缩小飞向主角左胸，交接为主角常驻工牌。
 */
const FinalChorusActCards: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L053_CARD1_SEC - 0.05) return null;
  if (sec > RESUME_BADGE_FLY_END_SEC + 0.3) return null;

  // ── 整份简历的组变换：前递 → 盖章压扁 → 飞向主角胸前 ──
  const present = smoothStep(sec, RESUME_STAPLE_SEC + 0.2, RESUME_STAPLE_SEC + 0.8);
  const stampSquash = pulseSin(sec, RESUME_STAMP_SEC, 0.18);
  const fly = easeInOutCubic(
    (sec - RESUME_BADGE_FLY_START_SEC) /
      (RESUME_BADGE_FLY_END_SEC - RESUME_BADGE_FLY_START_SEC),
  );
  const groupFloat = Math.sin(sec * 1.7) * 2.2 * present * (1 - fly);
  const groupScale = lerp(1 + 0.05 * present, RESUME_BADGE_SCALE, fly);
  const groupSx = groupScale * (1 + 0.03 * stampSquash);
  const groupSy =
    groupScale * (1 - 0.04 * stampSquash) * (1 - 0.5 * smoothStep(fly, 0.7, 1));
  const groupTx = (MAIN_BADGE_SCREEN_X - RESUME_CX) * fly;
  const groupTy =
    (MAIN_BADGE_SCREEN_Y - RESUME_GROUP_ORIGIN_Y) * fly -
    90 * Math.sin(fly * Math.PI) -
    4 * present * (1 - fly) +
    4 * stampSquash +
    groupFloat;
  const groupRot = -14 * Math.sin(fly * Math.PI);
  const groupOpacity =
    1 - smoothStep(sec, RESUME_BADGE_FLY_END_SEC - 0.06, RESUME_BADGE_FLY_END_SEC + 0.02);

  const coverAge = sec - (RESUME_STAPLE_SEC - RESUME_COVER_DROP);
  const coverDropU = clamp01(coverAge / RESUME_COVER_DROP);
  const coverDropY = (1 - coverDropU * coverDropU) * -110;
  const coverSquash = pulseSin(sec, RESUME_STAPLE_SEC, 0.17);

  const badgeStarAge = sec - (RESUME_BADGE_FLY_END_SEC - 0.03);
  const badgeStarOp =
    badgeStarAge >= 0 && badgeStarAge <= 0.3 ? Math.sin((badgeStarAge / 0.3) * Math.PI) : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 7,
        pointerEvents: "none",
      }}
    >
      {groupOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: groupOpacity,
            transformOrigin: `${RESUME_CX}px ${RESUME_GROUP_ORIGIN_Y}px`,
            transform: `translate(${groupTx}px, ${groupTy}px) rotate(${groupRot}deg) scale(${groupSx}, ${groupSy})`,
          }}
        >
          {ACT_SUMMARY_CARDS.map((card, cardIdx) => {
            const age = sec - card.dropSec;
            if (age < 0) return null;

            // 重力加速下落（0.20s 落到位）+ 落地瞬间弹性轻压回弹（squash & stretch）
            const dropU = clamp01(age / 0.2);
            const dropY = (1 - dropU * dropU) * -280;
            const landSquash =
              age >= 0.19 && age <= 0.36
                ? Math.sin(clamp01((age - 0.19) / 0.17) * Math.PI)
                : 0;

            // L061 视线扫到时的轻弹回应（快起慢落）
            const reactSec = RESUME_REACT_SECS[cardIdx];
            const reactT =
              sec >= reactSec && sec <= reactSec + RESUME_REACT_DUR
                ? (sec - reactSec) / RESUME_REACT_DUR
                : -1;
            const reactPop =
              reactT >= 0
                ? Math.sin(Math.min(1, reactT / 0.22) * (Math.PI / 2)) *
                  (1 - clamp01((reactT - 0.22) / 0.78)) ** 2
                : 0;

            // L061 句尾依次飞到中央叠放（带向上弧线），落位轻压
            const mergeStart = RESUME_MERGE_START_SEC + cardIdx * RESUME_CARD_STAGGER;
            const merge = easeInOutCubic((sec - mergeStart) / RESUME_CARD_FLIGHT);
            const stackLand = pulseSin(sec, mergeStart + RESUME_CARD_FLIGHT, 0.14);

            const restCx = card.cx;
            const restCy = ACT_CARD_BASE_TOP + card.topOffset + ACT_CARD_H / 2;
            const stackTop = RESUME_COVER_TOP - RESUME_PEEK * (3 - cardIdx);
            const stackCx = RESUME_CX + RESUME_STACK_DX[cardIdx];
            const stackCy = stackTop + (ACT_CARD_H * RESUME_STACK_SCALE) / 2;
            const cx = lerp(restCx, stackCx, merge);
            const cy = lerp(restCy, stackCy, merge) - 46 * Math.sin(merge * Math.PI);
            const rot = lerp(card.rotDeg, RESUME_STACK_ROT[cardIdx], merge);
            const s = lerp(1, RESUME_STACK_SCALE, merge) * (1 + 0.06 * reactPop);
            const squash = Math.max(landSquash, stackLand * 0.7);
            const scaleX = s * (1 + 0.065 * squash);
            const scaleY = s * (1 - 0.075 * squash);
            // 以卡片底边为压扁支点
            const squashComp = ((s - scaleY) * ACT_CARD_H) / 2;

            const starOp =
              age >= 0.18 && age <= 0.44 ? 1 - smoothStep(age, 0.26, 0.44) : 0;
            // 悬挂期极轻柔的呼吸微动，收拢后停止
            const floatY =
              age > 0.36
                ? Math.sin(sec * 1.45 + cardIdx * 1.1) * 2.4 * (1 - merge)
                : 0;
            const opacity = clamp01(dropU * 2.5);

            return (
              <div
                key={card.id}
                style={{
                  position: "absolute",
                  left: cx - ACT_CARD_W / 2,
                  top: cy - ACT_CARD_H / 2,
                  width: ACT_CARD_W,
                  height: ACT_CARD_H,
                  opacity,
                  transform: `translateY(${dropY + floatY - 8 * reactPop + squashComp}px) rotate(${rot}deg) scale(${scaleX}, ${scaleY})`,
                  transformOrigin: "50% 50%",
                }}
              >
                <svg
                  width={ACT_CARD_W + 18}
                  height={ACT_CARD_H + 18}
                  viewBox={`0 0 ${ACT_CARD_W + 18} ${ACT_CARD_H + 18}`}
                  style={{ overflow: "visible" }}
                >
                  {/* 同向硬偏移投影 */}
                  <rect x={8} y={8} width={ACT_CARD_W} height={ACT_CARD_H} rx={16} fill={POP_PALETTE.ink} />
                  {/* 暖奶油卡通卡面 */}
                  <rect
                    x={0}
                    y={0}
                    width={ACT_CARD_W}
                    height={ACT_CARD_H}
                    rx={16}
                    fill={POP_PALETTE.cream}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={4.5}
                  />
                  {/* 彩色顶栏 */}
                  <path
                    d={`M 2 16 Q 2 2 16 2 L ${ACT_CARD_W - 16} 2 Q ${ACT_CARD_W - 2} 2 ${ACT_CARD_W - 2} 16 L ${ACT_CARD_W - 2} 44 L 2 44 Z`}
                    fill={card.headerColor}
                  />
                  <line x1={2} y1={44} x2={ACT_CARD_W - 2} y2={44} stroke={POP_PALETTE.ink} strokeWidth={3.6} />
                  {/* 序号胶囊 + 标题 */}
                  <rect x={14} y={10} width={32} height={24} rx={7} fill={POP_PALETTE.ink} />
                  <text
                    x={30}
                    y={26.5}
                    textAnchor="middle"
                    fontFamily={TERMINAL_MONO_FONT}
                    fontSize={12.5}
                    fontWeight={900}
                    fill={POP_PALETTE.cream}
                  >
                    {card.badge}
                  </text>
                  <text
                    x={56}
                    y={28.5}
                    fontFamily={COMIC_FONT}
                    fontSize={17.5}
                    fontWeight={900}
                    fill={POP_PALETTE.ink}
                    letterSpacing="0.03em"
                  >
                    {card.title}
                  </text>

                  {/* 专属微缩图形拼贴内容（L061 视线扫到时局部回应） */}
                  {card.id === "act-1" && <Card01VisualBody react={reactT} />}
                  {card.id === "act-2" && <Card02VisualBody react={reactT} />}
                  {card.id === "act-3" && <Card03VisualBody react={reactT} />}

                  {/* 落地瞬间右上角小星芒 */}
                  {starOp > 0.02 && (
                    <g opacity={starOp}>
                      <PopStar4 cx={ACT_CARD_W + 6} cy={-4} r={14} fill={POP_PALETTE.yellow} />
                      <PopStar4 cx={-6} cy={ACT_CARD_H - 8} r={11} fill={POP_PALETTE.mint} />
                    </g>
                  )}
                </svg>
              </div>
            );
          })}

          {/* 简历封面：L062 起点落下钉合 */}
          {coverAge >= 0 && (
            <div
              style={{
                position: "absolute",
                left: RESUME_CX - RESUME_COVER_W / 2,
                top: RESUME_COVER_TOP,
                width: RESUME_COVER_W,
                height: RESUME_COVER_H,
                opacity: clamp01(coverDropU * 3),
                transformOrigin: "50% 100%",
                transform: `translateY(${coverDropY}px) scale(${1 + 0.05 * coverSquash}, ${1 - 0.06 * coverSquash})`,
              }}
            >
              <ResumeCover sec={sec} />
            </div>
          )}
        </div>
      )}

      {/* 工牌交接星芒：遮盖飞行简历与主角胸前工牌的切换 */}
      {badgeStarOp > 0.02 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <g opacity={badgeStarOp}>
            <PopStar4
              cx={MAIN_BADGE_SCREEN_X + 22}
              cy={MAIN_BADGE_SCREEN_Y - 16}
              r={10 + 14 * badgeStarOp}
              fill={POP_PALETTE.yellow}
            />
          </g>
        </svg>
      )}
    </div>
  );
};

/**
 * 终局副歌表演层（L051 170.701s 起无缝接管全部 4 只小 Clawd）：
 * - L051 第一声 Try me! (170.74s)：左侧 #1/#2 掏出礼炮齐放礼花，主角向左侧绅士鞠躬；
 * - L051 第二声 Try me! (171.82s)：右侧 #3/#4 掏出礼炮齐放礼花，主角向右侧绅士鞠躬；
 * - 后续 L052+ 保持四小只舞台欢快待命，等待下一段编排。
 */
export const FinalChorusPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec, rhythm }) => {
  if (sec < FINAL_CHORUS_START_SEC) return null;

  const leftCannonAppear =
    snapPop(clamp01((sec - (L051_LEFT_FIRE_SEC - 0.14)) / 0.16), 0.14) *
    (1 - smoothStep(sec, L051_RIGHT_FIRE_SEC - 0.14, L051_RIGHT_FIRE_SEC + 0.08));
  const rightCannonAppear =
    snapPop(clamp01((sec - (L051_RIGHT_FIRE_SEC - 0.14)) / 0.16), 0.14) *
    (1 - smoothStep(sec, L051_END_SEC - 0.14, L051_END_SEC + 0.1));

  const leftFireAge = sec - L051_LEFT_FIRE_SEC;
  const rightFireAge = sec - L051_RIGHT_FIRE_SEC;

  const leftRecoil = pulseSin(sec, L051_LEFT_FIRE_SEC, 0.24);
  const rightRecoil = pulseSin(sec, L051_RIGHT_FIRE_SEC, 0.24);

  return (
    <>
      {/* 右侧背景升空远去的火箭烟花 → 2:54.00 (174.00s) 超大号高空礼花爆炸 (zIndex: 2) */}
      <RecedingRocketFirework sec={sec} />

      {/* 4 只小 Clawd：L051–L053 站在 (±356, ±254)，L054 收到邀请后高兴踱步紧挨主角两侧 (±270, ±164，双手垂直边界刚好相邻！) */}
      {MINI_CLAWD_ROSTER.map((spec, idx) => {
        const isLeftPair = spec.id === "mini-1" || spec.id === "mini-2";
        const baseX = MINI_X_DEFAULT[spec.id as keyof typeof MINI_X_DEFAULT] ?? spec.partyX;
        const gatheredX =
          spec.id === "mini-1"
            ? -270
            : spec.id === "mini-2"
              ? -164
              : spec.id === "mini-3"
                ? 164
                : 270;

        // 左侧两只在第一声 Try me! (179.86s → 180.72s) 高兴踱步贴近；右侧两只在第二声 (180.94s → 181.80s) 高兴踱步贴近
        const walkStart = isLeftPair
          ? L054_START_SEC + 0.2
          : L054_RIGHT_INVITE_SEC + 0.18;
        const walkEnd = walkStart + 0.84;
        const gatherT = smoothStep(sec, walkStart, walkEnd);
        const isGatherWalking = sec >= walkStart && sec <= walkEnd;
        const hasGathered = sec > walkEnd;
        const x = baseX + (gatheredX - baseX) * gatherT;

        const baseIdle = resolveClawdPose({
          action: isGatherWalking ? "walk" : "idle",
          rhythm,
          timeSec: isGatherWalking ? sec * 1.32 + idx * 0.18 : sec + idx * 0.12,
        });
        const beatPulse = rhythm?.pulse ?? Math.abs(Math.sin(sec * Math.PI * 1.78));
        const beatSway =
          (rhythm?.sway ?? Math.sin(sec * Math.PI * 1.78)) *
          (idx % 2 === 0 ? 1 : -1);

        let miniY = 0;
        let tilt = baseIdle.torsoTiltDeg * 0.6;
        let bodyOffY = baseIdle.bodyOffsetY * 0.55;
        let leftArmExt = baseIdle.leftArmExtend;
        let rightArmExt = baseIdle.rightArmExtend;
        let leftArmY = baseIdle.leftArmOffsetY;
        let rightArmY = baseIdle.rightArmOffsetY;
        let legLifts: [number, number, number, number] = baseIdle.legLifts;
        let eyes: ClawdEyes = "normal";
        let lookX = isLeftPair ? 0.45 : -0.45;
        let lookY = -0.18;

        if (sec < L051_END_SEC + 0.08) {
          // L051：放礼炮的时候开心笑，没放礼炮时保持常态眼睛
          if (isLeftPair && leftCannonAppear > 0.02) {
            rightArmExt += 0.55 * leftCannonAppear;
            rightArmY -= 0.72 * leftCannonAppear;
            tilt = -8.5 * leftRecoil + 2.5 * leftCannonAppear;
            lookX = 0.58;
            lookY = -0.42;
            eyes = leftFireAge >= 0 && leftFireAge < 0.65 ? "happy" : "normal";
          } else if (!isLeftPair && rightCannonAppear > 0.02) {
            leftArmExt += 0.55 * rightCannonAppear;
            leftArmY -= 0.72 * rightCannonAppear;
            tilt = 8.5 * rightRecoil - 2.5 * rightCannonAppear;
            lookX = -0.58;
            lookY = -0.42;
            eyes = rightFireAge >= 0 && rightFireAge < 0.65 ? "happy" : "normal";
          }
        } else if (isGatherWalking) {
          // L054 收到邀请后高兴地原生四足踱步走向主角身旁，临近落位时自然收柔进入安静站姿
          const arriveBlend = smoothStep(sec, walkEnd - 0.16, walkEnd);
          const walkTilt =
            (isLeftPair ? 3.8 : -3.8) + Math.sin(sec * 16 + idx) * 2.0;
          const calmTilt = Math.sin(sec * Math.PI * 1.1 + idx * 0.5) * 1.4;
          eyes = "happy";
          miniY = 0;
          bodyOffY =
            baseIdle.bodyOffsetY * (1 - arriveBlend * 0.72);
          tilt = walkTilt * (1 - arriveBlend) + calmTilt * arriveBlend;
          leftArmY =
            (-0.35 + Math.sin(sec * 14 + idx) * 0.42) * (1 - arriveBlend) +
            baseIdle.leftArmOffsetY * 0.35 * arriveBlend;
          rightArmY =
            (-0.35 - Math.sin(sec * 14 + idx) * 0.42) * (1 - arriveBlend) +
            baseIdle.rightArmOffsetY * 0.35 * arriveBlend;
          legLifts = [
            baseIdle.legLifts[0] * (1 - arriveBlend),
            baseIdle.legLifts[1] * (1 - arriveBlend),
            baseIdle.legLifts[2] * (1 - arriveBlend),
            baseIdle.legLifts[3] * (1 - arriveBlend),
          ];
          lookX = isLeftPair ? 0.55 - arriveBlend * 0.18 : -0.55 + arriveBlend * 0.18;
          lookY = -0.1;
        } else if (hasGathered && sec < L054_END_SEC) {
          // 走到主角身旁后立刻降下律动，不再回到大幅度晃动，安稳开心地在旁边等着另一侧到位
          eyes = "happy";
          miniY = 0;
          bodyOffY = baseIdle.bodyOffsetY * 0.25;
          tilt = Math.sin(sec * Math.PI * 1.1 + idx * 0.5) * 1.4;
          leftArmY = baseIdle.leftArmOffsetY * 0.35;
          rightArmY = baseIdle.rightArmOffsetY * 0.35;
          legLifts = [0, 0, 0, 0];
          lookX = isLeftPair ? 0.37 : -0.37;
          lookY = -0.08;
        } else if (sec >= L054_END_SEC && sec < L062_START_SEC) {
          // L061：招呼到身边后律动降下来，四只小 Clawd 稳踩地面，跟随主角视线依次看向三张简历卡，收拢时看向中央
          const scanX = resolveResumeScanLookX(sec) * 0.9;
          eyes = "normal";
          miniY = 0;
          bodyOffY = baseIdle.bodyOffsetY * 0.25;
          tilt = Math.sin(sec * Math.PI * 1.1 + idx * 0.5) * 1.4;
          leftArmY = baseIdle.leftArmOffsetY * 0.35;
          rightArmY = baseIdle.rightArmOffsetY * 0.35;
          legLifts = [0, 0, 0, 0];
          lookX = scanX;
          lookY = -0.62;
        } else if (sec >= L062_START_SEC && sec < L063_START_SEC) {
          // L062：四只小 Clawd 不用圆弧笑，各自保持鲜明神态与主角区分：
          // mini-1: ^ ^ 开心笑 | mini-2: 安详闭眼 | mini-3: 正常眼睛真诚注视 | mini-4: 仰头继续欣赏中央的简历
          const settleFront = smoothStep(
            sec,
            L062_START_SEC,
            L062_START_SEC + 0.45,
          );
          miniY = 0;
          bodyOffY = baseIdle.bodyOffsetY * 0.22 + Math.sin(sec * 2.2 + idx * 0.4) * 0.04;
          tilt = Math.sin(sec * Math.PI * 0.9 + idx * 0.4) * 1.2;
          legLifts = [0, 0, 0, 0];

          if (spec.id === "mini-1") {
            eyes = settleFront > 0.35 ? "happy" : "normal";
            leftArmY = baseIdle.leftArmOffsetY * 0.25;
            rightArmY = baseIdle.rightArmOffsetY * 0.25;
            lookX = (1 - settleFront) * 0.3;
            lookY = (1 - settleFront) * -0.55;
          } else if (spec.id === "mini-2") {
            eyes = settleFront > 0.35 ? "closed" : "normal";
            leftArmY = baseIdle.leftArmOffsetY * 0.25;
            rightArmY = baseIdle.rightArmOffsetY * 0.25;
            lookX = (1 - settleFront) * 0.25;
            lookY = (1 - settleFront) * -0.5;
          } else if (spec.id === "mini-3") {
            eyes = "normal";
            leftArmY = baseIdle.leftArmOffsetY * 0.25;
            rightArmY = baseIdle.rightArmOffsetY * 0.25;
            lookX = (1 - settleFront) * -0.25;
            lookY = (1 - settleFront) * -0.55;
          } else {
            // mini-4：一直仰头专心看着上方中央刚钉好的简历
            eyes = "normal";
            tilt = -1.8 + Math.sin(sec * Math.PI * 0.9 + idx * 0.4) * 1.0;
            rightArmY = baseIdle.rightArmOffsetY * 0.25;
            leftArmY = baseIdle.leftArmOffsetY * 0.25;
            lookX = -0.34;
            lookY = -0.66;
          }
        } else if (sec >= L063_START_SEC && sec < FINALE_CELEBRATE_SEC) {
          // L063 最后一个 Try me!：全员一起小跳一下，落地摆出各自的招牌 Pose 定格约 2 秒！
          const hopT =
            sec <= FINALE_HOP_END_SEC
              ? (sec - L063_START_SEC) / (FINALE_HOP_END_SEC - L063_START_SEC)
              : 0;
          const poseIn = smoothStep(
            sec,
            L063_START_SEC + 0.08,
            FINALE_HOP_END_SEC + 0.06,
          );
          miniY = hopT > 0 ? -Math.sin(hopT * Math.PI) * 22 : 0;
          bodyOffY = Math.sin(sec * 2.4 + idx) * 0.05;

          if (spec.id === "mini-1") {
            // 最左边：身体向左倾斜 + 双手举高 + 左侧双足向外探
            eyes = "happy";
            tilt = -11.5 * poseIn + Math.sin(sec * 2.2) * 0.8;
            leftArmExt += 0.46 * poseIn;
            rightArmExt += 0.26 * poseIn;
            leftArmY = -1.42 * poseIn;
            rightArmY = -1.24 * poseIn;
            legLifts = [0.64 * poseIn, 0.34 * poseIn, 0, 0];
            lookX = 0.28 * poseIn;
            lookY = -0.18 * poseIn;
          } else if (spec.id === "mini-2") {
            // 中左：帅气向右微倾、右手高举向主角方向致意“请看主角！”
            eyes = "happy";
            tilt = 6.5 * poseIn + Math.sin(sec * 2.2 + 0.5) * 0.7;
            rightArmExt += 0.62 * poseIn;
            rightArmY = -1.22 * poseIn;
            leftArmY = 0.28 * poseIn;
            legLifts = [0.24 * poseIn, 0, 0, 0];
            lookX = 0.35 * poseIn;
            lookY = -0.12 * poseIn;
          } else if (spec.id === "mini-3") {
            // 中右：双爪乖巧高举欢呼 + 脚尖俏皮轻踮
            eyes = "happy";
            tilt = 5.8 * poseIn + Math.sin(sec * 2.2 + 1.0) * 0.7;
            leftArmExt += 0.34 * poseIn;
            rightArmExt += 0.34 * poseIn;
            leftArmY = -1.32 * poseIn;
            rightArmY = -1.32 * poseIn;
            legLifts = [0.2 * poseIn, 0, 0, 0.2 * poseIn];
            lookX = -0.18 * poseIn;
            lookY = -0.15 * poseIn;
          } else {
            // 最右边：Ciallo～(∠・ω< )⌒★ 俏皮 wink + 左手敬礼斜举 + 右手轻展 + 最右侧小腿高高抬起！
            eyes = "wink";
            tilt = -7.8 * poseIn + Math.sin(sec * 2.2 + 1.4) * 0.7;
            leftArmExt += 0.56 * poseIn;
            leftArmY = -1.42 * poseIn;
            rightArmExt += 0.52 * poseIn;
            rightArmY = -0.26 * poseIn;
            legLifts = [0, 0, 0.12 * poseIn, 1.08 * poseIn];
            lookX = -0.26 * poseIn;
            lookY = -0.1 * poseIn;
          }
        } else if (sec >= FINALE_CELEBRATE_SEC) {
          // Pose 摆完 ~2 秒后：四只小 Clawd 各自兴高采烈地庆祝（4 种不同庆祝动作）！
          const cT = sec - FINALE_CELEBRATE_SEC;
          const ramp = smoothStep(sec, FINALE_CELEBRATE_SEC, FINALE_CELEBRATE_SEC + 0.35);

          if (spec.id === "mini-1") {
            // #1：高频欢快原地蹦跳 + 双爪交替高举挥舞
            const hop = Math.abs(Math.sin(cT * Math.PI * 2.9));
            eyes = "happy";
            miniY = -hop * 22 * ramp;
            bodyOffY = -hop * 0.45 * ramp;
            tilt = Math.sin(cT * Math.PI * 2.9) * 7.5 * ramp;
            leftArmExt += 0.38 * ramp;
            rightArmExt += 0.38 * ramp;
            leftArmY = (-1.1 + Math.sin(cT * Math.PI * 5.8) * 0.45) * ramp;
            rightArmY = (-1.1 - Math.sin(cT * Math.PI * 5.8) * 0.45) * ramp;
            legLifts = [hop * 0.5, hop * 0.35, hop * 0.35, hop * 0.5];
            lookX = 0.25;
            lookY = -0.22;
          } else if (spec.id === "mini-2") {
            // #2：左右大幅欢快摇摆 + 右手举高向观众热情挥手
            const sway = Math.sin(cT * Math.PI * 2.2);
            eyes = "happy";
            miniY = -Math.abs(sway) * 9 * ramp;
            bodyOffY = -Math.abs(sway) * 0.3 * ramp;
            tilt = sway * 10.5 * ramp;
            rightArmExt += 0.55 * ramp;
            rightArmY = (-1.3 + Math.sin(cT * Math.PI * 6.4) * 0.45) * ramp;
            leftArmY = (0.15 + sway * 0.35) * ramp;
            legLifts = [
              Math.max(0, sway) * 0.45,
              0,
              0,
              Math.max(0, -sway) * 0.45,
            ];
            lookX = sway * 0.35;
            lookY = -0.18;
          } else if (spec.id === "mini-3") {
            // #3：兴奋小碎步踏舞 + 双爪高举左右画彩虹弧
            const step = Math.sin(cT * Math.PI * 4.4);
            const arc = Math.sin(cT * Math.PI * 2.0);
            eyes = "happy";
            miniY = -Math.abs(step) * 8 * ramp;
            bodyOffY = -Math.abs(step) * 0.25 * ramp;
            tilt = arc * 8.0 * ramp;
            leftArmExt += 0.36 * ramp;
            rightArmExt += 0.36 * ramp;
            leftArmY = (-1.28 + arc * 0.35) * ramp;
            rightArmY = (-1.28 - arc * 0.35) * ramp;
            legLifts = [
              Math.max(0, step) * 0.65,
              Math.max(0, -step) * 0.5,
              Math.max(0, step) * 0.5,
              Math.max(0, -step) * 0.65,
            ];
            lookX = -0.15 + arc * 0.25;
            lookY = -0.2;
          } else {
            // #4：俏皮跳跃 + 间歇 Ciallo wink 挥爪庆祝
            const bounce = Math.abs(Math.sin(cT * Math.PI * 2.5 + 0.6));
            eyes = Math.sin(cT * Math.PI * 1.4) > 0.1 ? "wink" : "happy";
            miniY = -bounce * 18 * ramp;
            bodyOffY = -bounce * 0.4 * ramp;
            tilt = (-4.5 + Math.sin(cT * Math.PI * 2.5) * 6.5) * ramp;
            leftArmExt += 0.48 * ramp;
            leftArmY = (-1.25 + Math.sin(cT * Math.PI * 5.0) * 0.4) * ramp;
            rightArmExt += 0.42 * ramp;
            rightArmY = (-0.55 - Math.sin(cT * Math.PI * 5.0) * 0.35) * ramp;
            legLifts = [0, bounce * 0.25, bounce * 0.35, bounce * 0.85];
            lookX = -0.25;
            lookY = -0.18;
          }
        } else {
          // L052 起（含卡片落下期间）：放大四只小 Clawd 节拍律动（类比第一段副歌刚出场）+ 笑与常态自然交替！
          const cardNod = Math.max(
            pulseSin(sec, L053_CARD1_SEC, 0.3),
            pulseSin(sec, L053_CARD2_SEC, 0.3),
            pulseSin(sec, L053_CARD3_SEC, 0.3),
          );
          const fireworkSmile =
            sec >= FIREWORK_EXPLODE_SEC && sec < FIREWORK_EXPLODE_SEC + 0.65;
          const grooveSmile = Math.sin(sec * Math.PI * 0.9 + idx * 0.65) > 0.32;
          eyes =
            fireworkSmile || cardNod > 0.15 || grooveSmile ? "happy" : "normal";

          miniY = -beatPulse * 14;
          bodyOffY = -beatPulse * 0.55;
          tilt = beatSway * 8.2 + (isLeftPair ? 2.2 : -2.2) * cardNod;
          leftArmExt += 0.24 * beatPulse;
          rightArmExt += 0.24 * beatPulse;
          leftArmY = -beatSway * 0.95 - beatPulse * 0.42;
          rightArmY = beatSway * 0.95 - beatPulse * 0.42;
          const lift = beatPulse * 0.45;
          legLifts = [lift, lift * 0.75, lift * 0.75, lift];

          if (sec >= L053_CARD1_SEC - 0.08 && sec < L053_END_SEC) {
            lookX =
              sec < L053_CARD2_SEC ? -0.42 : sec < L053_CARD3_SEC ? 0 : 0.42;
            lookY = -0.56;
          } else {
            lookX = isLeftPair ? 0.32 : -0.32;
            lookY = -0.2 * beatPulse;
          }
        }

        const pose: ClawdPose = {
          ...baseIdle,
          bodyOffsetY: bodyOffY,
          torsoTiltDeg: tilt,
          leftArmExtend: leftArmExt,
          rightArmExtend: rightArmExt,
          leftArmOffsetY: leftArmY,
          rightArmOffsetY: rightArmY,
          legLifts,
        };

        return (
          <MiniClawdSlot
            key={spec.id}
            member={spec}
            x={x}
            y={miniY}
            bottom={MINI_CLAWD_STANDARD_BOTTOM}
            scale={1}
            zIndex={spec.id === "mini-2" || spec.id === "mini-3" ? 4 : 6}
            stoolOpacity={0}
            pose={pose}
            eyes={eyes}
            lookOffset={{ x: lookX, y: lookY }}
            rhythm={rhythm}
          />
        );
      })}

      {/* L053 三拍依次落下的三张卡通战绩列表卡 (zIndex: 7) */}
      <FinalChorusActCards sec={sec} />

      {/* L051 左右两侧礼炮与漫天礼花彩带层 (zIndex: 7) */}
      {sec < L051_END_SEC + 1.6 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 7,
            pointerEvents: "none",
          }}
        >
          {/* 左侧 #1 与 #2 的两门礼炮 */}
          <PartyCannonVisual
            originX={640 - 356 + 40}
            originY={482}
            dir={1}
            appearT={leftCannonAppear}
            fireAge={leftFireAge}
            stripeColor={POP_PALETTE.mint}
          />
          <PartyCannonVisual
            originX={640 - 254 + 40}
            originY={482}
            dir={1}
            appearT={leftCannonAppear}
            fireAge={leftFireAge - 0.04}
            stripeColor={POP_PALETTE.pink}
          />

          {/* 右侧 #3 与 #4 的两门礼炮 */}
          <PartyCannonVisual
            originX={640 + 254 - 40}
            originY={482}
            dir={-1}
            appearT={rightCannonAppear}
            fireAge={rightFireAge - 0.04}
            stripeColor={POP_PALETTE.pink}
          />
          <PartyCannonVisual
            originX={640 + 356 - 40}
            originY={482}
            dir={-1}
            appearT={rightCannonAppear}
            fireAge={rightFireAge}
            stripeColor={POP_PALETTE.mint}
          />
        </svg>
      )}

      {/* L063 最右小 Clawd 的 Ciallo～(∠・ω< )⌒★ 俏皮小弧线 + 手绘金星芒 (zIndex: 7) */}
      {sec >= L063_START_SEC + 0.14 && sec <= FINALE_CELEBRATE_SEC + 0.12 && (() => {
        const pop =
          snapPop(clamp01((sec - (L063_START_SEC + 0.14)) / 0.2), 0.16) *
          (1 - smoothStep(sec, FINALE_CELEBRATE_SEC - 0.14, FINALE_CELEBRATE_SEC + 0.1));
        if (pop <= 0.01) return null;
        const spin = Math.sin(sec * 5.2) * 10;
        return (
          <svg
            width={1280}
            height={720}
            viewBox="0 0 1280 720"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 7,
              pointerEvents: "none",
            }}
          >
            <g
              transform={`translate(972, 434) scale(${pop})`}
              opacity={clamp01(pop * 1.4)}
            >
              {/* 弯弯的 ⌒ 轨迹弧线 */}
              <path
                d="M -26 16 Q -6 -10 18 -4"
                fill="none"
                stroke={POP_PALETTE.ink}
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              <path
                d="M -26 16 Q -6 -10 18 -4"
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              {/* 闪亮手绘四角星芒 ★ */}
              <g transform={`translate(24, -6) rotate(${spin})`}>
                <PopStar4 cx={0} cy={0} r={19} fill={POP_PALETTE.yellow} />
              </g>
            </g>
          </svg>
        );
      })()}
    </>
  );
};
