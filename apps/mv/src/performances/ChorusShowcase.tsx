import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdPose } from "../components/clawd/types";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion, StageKeyboardState } from "../timeline/verse1";
import { MINI_CLAWD_BOTTOM, MINI_CLAWD_WIDTH } from "./ChorusCowork";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MONO_FONT =
  '"Cascadia Mono", "JetBrains Mono", Consolas, "Yu Gothic UI", "Microsoft YaHei", monospace';

/**
 * L021–L023 活动逐项展示与多 Agent 派对高潮（80.820s → 90.250s）：
 * - L021 Business! (Project Vend 商战梗，80.82–83.46s)：自动售货机提前砸落舞台、背后展开无边框渐淡收益暴跌图，
 *   随后顶部横向 `activities.md` 导航栏移到正上方；售货机吐出实心钨块 (74 W)，Clawd 定睛一看错愕瞬间后，
 *   走过去挡住钨块用脚偷偷踢飞出画外，售货机退场；
 * - L022 Dancing! (Claude Plays 掌机方向键 × DDR 跳舞机，83.46–85.46s)：顶部高亮 [02] Dancing，
 *   舞台上方呈现 `LIVE ● Claude Plays` 4 枚波普方向箭头 (← ↓ ↑ →) + PERFECT! / COMBO 判定与脚底 4 键跳舞毯，
 *   大 Clawd 严格踩着 4 个强拍做左滑 / 压蹲 / 跳起指天 / 右滑舞步；
 * - L023 Throwing a party... with you! (85.46–90.25s)：右上角常驻 `/team` 终端炸出 3 只小 Clawd 组成 4+1 常驻乐队，
 *   同一终端无缝展开 `with you!` 人类审批选项卡，点击 `Allowed!` 全员欢呼。
 */
export const L021_START_SEC = 80.98;
/** 自动售货机与收益暴跌背景提前入场时刻 */
export const L021_VEND_DROP_SEC = 80.82;
export const L021_VOCAL_SEC = 81.15;
/** 售货机吐出实心钨块时刻（对齐 81.274s 底鼓） */
export const L021_CUBE_DISPENSE_SEC = 81.28;
/** Clawd 定睛一看出现豆豆眼错愕表情时刻（维持 0.38s，为原版一倍） */
export const L021_SHOCK_SEC = 81.72;
export const L021_SHOCK_DUR_SEC = 0.38;
/** Clawd 走到钨块前挡住并用最右足部偷偷踢飞的时刻 */
export const L021_WALK_TO_CUBE_SEC = 82.1;
export const L021_KICK_CUBE_SEC = 82.62;
export const L022_START_SEC = 83.46;
export const L022_VOCAL_SEC = 83.496;
export const L023_START_SEC = 85.46;
export const L023_VOCAL_SEC = 85.531;
/** 右上角终端执行 `/team` 回车炸出 3 只小 Clawd 的精确拍点（底鼓 85.760s） */
export const L023_TEAM_BURST_SEC = 85.76;
/** 同一终端展开 `with you!` 人类审批选项卡时刻（3 只小 Clawd 落地后） */
export const L023_WITH_YOU_PROMPT_SEC = 87.3;
/** 选项卡鼠标点击 + Clawd 双爪高举爆发时刻（对齐 "you" 爆发音 1:28.00 = 88.000s） */
export const L023_ALLOW_CLICK_SEC = 88.0;
export const L023_END_SEC = 90.25;

/** 复用前奏合成器双小节 32-slot 键位循环，驱动小 Clawd #1 弹奏 SYNTH_013 (81.277s) & SYNTH_014 (85.762s) */
const POST_CHORUS_KEYBOARD_CYCLES: readonly [number, number][] = [
  [81.277, 85.762],
  [85.762, 90.253],
];

const POST_CHORUS_SLOTS: readonly [number, number, 0 | 1 | 2, number][] = [
  [0, 1.5, 1, 0.92],
  [3, 4.5, 2, 0.98],
  [6, 7.5, 1, 0.86],
  [8, 9.5, 2, 0.96],
  [11, 12.5, 1, 0.88],
  [14, 15.5, 0, 0.9],
  [16, 17.5, 1, 0.92],
  [19, 20.5, 2, 0.98],
  [22, 23.5, 1, 0.86],
  [24, 25.5, 2, 0.96],
  [27, 28.5, 1, 0.88],
  [30, 31.5, 0, 0.88],
];

function samplePostChorusKeyboard(sec: number): StageKeyboardState {
  const slideIn = smoothStep(sec, L021_START_SEC + 0.04, 81.27);
  const unfold = smoothStep(sec, L021_START_SEC + 0.1, 81.32);
  // L023 末尾（89.88s–90.25s）轻柔收起迷你电子琴，为 L024 星空倾诉段清场
  const slideOut = 1 - smoothStep(sec, L023_END_SEC - 0.37, L023_END_SEC);
  const vis = slideIn * slideOut;

  const zones: [
    { press: number; velocity: number },
    { press: number; velocity: number },
    { press: number; velocity: number },
  ] = [
    { press: 0, velocity: 0 },
    { press: 0, velocity: 0 },
    { press: 0, velocity: 0 },
  ];

  for (const [cStart, cEnd] of POST_CHORUS_KEYBOARD_CYCLES) {
    if (sec < cStart - 0.02 || sec > cEnd + 0.06) continue;
    const slotDur = (cEnd - cStart) / 32;
    for (const [s0, s1, zIdx, vel] of POST_CHORUS_SLOTS) {
      const t0 = cStart + s0 * slotDur;
      const t1 = cStart + s1 * slotDur;
      if (sec >= t0 && sec <= t1 + 0.06) {
        const atk = smoothStep(sec, t0, t0 + 0.025);
        const rel = 1 - smoothStep(sec, t1, t1 + 0.06);
        const p = atk * rel;
        if (p > zones[zIdx].press) {
          zones[zIdx] = { press: p, velocity: vel };
        }
      }
    }
  }

  return {
    visible: vis > 0.01,
    slotOpen: vis,
    traySlide: vis,
    trayUnfold: unfold * slideOut,
    zones,
  };
}

function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

function snapPop(t: number): number {
  const c = clamp01(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  return 1 + Math.sin(c * Math.PI) * 0.18 * (1 - c * 0.4) - (1 - c) ** 3;
}

/**
 * L021–L023 主角舞台定位
 */
export function resolveChorusShowcasePlacement(
  sec: number,
): ClawdStagePlacement {
  // L021 Business (Project Vend):
  // 无缝承接 L020 句尾偏左站位 (-118px) 看着 Claudius 售货机砸在右侧、实心钨块滚落并豆豆眼错愕 0.38s；
  // 82.10–82.48s 小碎步走到舞台正中央 (x=0)，右后足正好对准稍偏右的钨块 (x=716)，82.62s 偷偷一脚踢飞，踢完后自然稳稳留在正中央！
  if (sec < L022_START_SEC) {
    const walkToCenter = smoothStep(sec, L021_WALK_TO_CUBE_SEC, 82.48);
    const x = -118 * (1 - walkToCenter);

    // 走路时的轻快碎步小颠 + 81.72s 错愕猛一激灵 + 82.62s 踢钨块微震
    const walkStepHop =
      walkToCenter > 0.02 && walkToCenter < 0.98
        ? -Math.abs(Math.sin(walkToCenter * Math.PI * 3)) * 11
        : 0;
    const shockHop = -14 * pulseSin(sec, L021_SHOCK_SEC, 0.16);
    const kickRecoil = -8 * pulseSin(sec, L021_KICK_CUBE_SEC, 0.15);

    return {
      x,
      y: walkStepHop + shockHop + kickRecoil,
      scale: 1,
      rotateDeg: 0,
      opacity: 1,
      zIndex: 5,
    };
  }

  // L022 Dancing (Claude Plays DDR): 按 1(←) -> 2(↓) -> 4(→) -> 3(↑) 顺序踩完 4 键，最后稳稳留在舞台正中央 (x=0)！
  if (sec < L023_START_SEC) {
    const x = interpolate(
      sec,
      [L022_START_SEC, 83.52, 83.92, 84.08, 84.52, 84.64, 85.06, 85.2, L023_START_SEC],
      [0, -72, -64, 0, 0, 72, 64, 0, 0],
      CLAMP,
    );
    const jumpUp = -46 * pulseSin(sec, 85.199, 0.26);
    const sideHop =
      -14 * pulseSin(sec, 83.517, 0.16) -
      14 * pulseSin(sec, 84.639, 0.16);

    return {
      x,
      y: jumpUp + sideHop,
      scale: 1,
      rotateDeg: 0,
      opacity: 1,
      zIndex: 5,
    };
  }

  // L023 Throwing a party... with you!
  // 88.564s 点击 Allowed! 瞬间向前弹性跨步放大至 1.14 面向观众欢呼，89.85s–90.25s 回落 1.0 衔接 L024
  const allowZoom =
    snapPop((sec - L023_ALLOW_CLICK_SEC) / 0.24) *
    (1 - smoothStep(sec, 89.85, L023_END_SEC));
  const hop =
    -20 * pulseSin(sec, 85.76, 0.19) -
    18 * pulseSin(sec, 86.321, 0.18) -
    18 * pulseSin(sec, 87.442, 0.18) -
    28 * pulseSin(sec, L023_ALLOW_CLICK_SEC, 0.22) -
    22 * pulseSin(sec, 89.545, 0.2);

  return {
    x: 0,
    y: hop + allowZoom * 6,
    scale: 1 + 0.14 * allowZoom,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/**
 * L021–L023 主角肢体、眼神与表情编排
 */
export function resolveChorusShowcaseActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 1. L021 Business! (Project Vend 吐钨块 -> 豆豆眼错愕维持 0.38s -> 走过去挡住用右足精准踢飞 -> 装无事笑眼)
  if (sec < L022_START_SEC) {
    const shockPulse = pulseSin(sec, L021_SHOCK_SEC, L021_SHOCK_DUR_SEC);
    const isShock =
      sec >= L021_SHOCK_SEC && sec < L021_SHOCK_SEC + L021_SHOCK_DUR_SEC;
    const kickPulse = pulseSin(sec, L021_KICK_CUBE_SEC, 0.22);
    const afterKickHappy = sec >= 82.86 && sec < 83.38;

    // 错愕时微微后仰僵住 + 双爪略抬；踢钨块时身体向左轻倾、最右侧脚 (leg4) 抬起精准踢中钨块
    const pose: ClawdPose = {
      ...idle,
      torsoTiltDeg:
        idle.torsoTiltDeg * 0.5 - 5.2 * shockPulse - 5.5 * kickPulse,
      scaleX: 1 - shockPulse * 0.04 + kickPulse * 0.04,
      scaleY: 1 / (1 - shockPulse * 0.04 + kickPulse * 0.04),
      leftArmExtend: idle.leftArmExtend + 0.22 * shockPulse,
      leftArmOffsetY: idle.leftArmOffsetY - 0.72 * shockPulse,
      rightArmExtend: idle.rightArmExtend + 0.22 * shockPulse,
      rightArmOffsetY: idle.rightArmOffsetY - 0.72 * shockPulse,
      legLifts: [
        idle.legLifts[0],
        idle.legLifts[1],
        idle.legLifts[2],
        idle.legLifts[3] + kickPulse * 1.45,
      ],
    };

    // 81.28–82.10s 紧盯右下方的实心钨块；走过去挡住踢开时假装若无其事看观众 (0, 0)
    const lookAtCube =
      smoothStep(sec, L021_CUBE_DISPENSE_SEC, L021_CUBE_DISPENSE_SEC + 0.14) *
      (1 - smoothStep(sec, L021_WALK_TO_CUBE_SEC + 0.06, L021_WALK_TO_CUBE_SEC + 0.22));

    return {
      ...base,
      action: "idle",
      eyes: isShock ? "shock" : afterKickHappy ? "happy" : "normal",
      lookOffset: {
        x: 0.62 * lookAtCube,
        y: 0.34 * lookAtCube,
      },
      pose,
    };
  }

  // 2. L022 Dancing! (Claude Plays DDR：按 1(←) -> 2(↓) -> 4(→) -> 3(↑) 踩完 4 拍，最后在正中央跳起指天收尾)
  if (sec < L023_START_SEC) {
    const leftBeat =
      smoothStep(sec, 83.48, 83.55) * (1 - smoothStep(sec, 83.95, 84.08));
    const downBeat =
      smoothStep(sec, 84.02, 84.1) * (1 - smoothStep(sec, 84.52, 84.62));
    const rightBeat =
      smoothStep(sec, 84.6, 84.68) * (1 - smoothStep(sec, 85.05, 85.16));
    const upBeat =
      smoothStep(sec, 85.15, 85.22) * (1 - smoothStep(sec, 85.4, L023_START_SEC));

    const squashY = 1 - 0.16 * downBeat + 0.1 * upBeat;
    const squashX = 1 / squashY;

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetY: idle.bodyOffsetY + 0.65 * downBeat - 0.35 * upBeat,
      torsoTiltDeg: -10.5 * leftBeat + 10.5 * rightBeat,
      scaleX: squashX,
      scaleY: squashY,
      leftArmExtend:
        idle.leftArmExtend + 0.55 * leftBeat + 0.35 * upBeat - 0.15 * rightBeat,
      leftArmOffsetY:
        idle.leftArmOffsetY -
        1.15 * leftBeat +
        0.55 * downBeat -
        1.85 * upBeat +
        0.35 * rightBeat,
      rightArmExtend:
        idle.rightArmExtend + 0.55 * rightBeat + 0.35 * upBeat - 0.15 * leftBeat,
      rightArmOffsetY:
        idle.rightArmOffsetY -
        1.15 * rightBeat +
        0.55 * downBeat -
        1.85 * upBeat +
        0.35 * leftBeat,
    };

    const lookX = -0.5 * leftBeat + 0.5 * rightBeat;
    const lookY = 0.32 * downBeat - 0.42 * upBeat;

    return {
      ...base,
      action: "idle",
      eyes: upBeat > 0.3 || rightBeat > 0.3 ? "happy" : "normal",
      lookOffset: { x: lookX, y: lookY },
      pose,
    };
  }

  // 3. L023 Throwing a party... with you!
  const teamLook =
    smoothStep(sec, L023_START_SEC, L023_START_SEC + 0.14) *
    (1 - smoothStep(sec, 86.28, 86.44));
  const promptLook =
    smoothStep(sec, L023_WITH_YOU_PROMPT_SEC, L023_WITH_YOU_PROMPT_SEC + 0.16) *
    (1 - smoothStep(sec, L023_ALLOW_CLICK_SEC - 0.04, L023_ALLOW_CLICK_SEC + 0.08));
  const allowCheer =
    smoothStep(sec, L023_ALLOW_CLICK_SEC, L023_ALLOW_CLICK_SEC + 0.12) *
    (1 - smoothStep(sec, 89.85, L023_END_SEC));
  const partyWave = Math.sin((sec - L023_START_SEC) * Math.PI * 5.2);

  // 先看右上角 /team 终端炸出 3 只小 Clawd → 短暂扫看落地的乐队伙伴 → 再看右上角 with you! 审批框 → 87.50s 点击瞬间面向观众双爪高举欢呼
  let lookX = 0;
  let lookY = -0.05;
  if (teamLook > 0.05) {
    lookX = 0.56 * teamLook;
    lookY = -0.44 * teamLook;
  } else if (sec < L023_WITH_YOU_PROMPT_SEC) {
    lookX = -0.32;
    lookY = 0.06;
  } else if (promptLook > 0.05) {
    lookX = 0.58 * promptLook;
    lookY = -0.46 * promptLook;
  } else {
    lookX = 0;
    lookY = -0.08;
  }

  const lookingAtTerm = Math.max(teamLook, promptLook);
  const cheerRaise = 0.45 * (1 - lookingAtTerm) + 1.0 * allowCheer;
  const pose: ClawdPose = {
    ...idle,
    torsoTiltDeg:
      idle.torsoTiltDeg * 0.6 +
      partyWave * 4.5 * (1 - lookingAtTerm) -
      4.2 * lookingAtTerm,
    leftArmExtend: idle.leftArmExtend + 0.35 * cheerRaise,
    leftArmOffsetY:
      idle.leftArmOffsetY -
      1.45 * cheerRaise +
      partyWave * 0.35 * (1 - lookingAtTerm),
    rightArmExtend: idle.rightArmExtend + 0.35 * cheerRaise,
    rightArmOffsetY:
      idle.rightArmOffsetY -
      1.45 * cheerRaise -
      partyWave * 0.35 * (1 - lookingAtTerm),
  };

  const isHappy =
    (sec >= 86.32 && sec < L023_WITH_YOU_PROMPT_SEC) ||
    sec >= L023_ALLOW_CLICK_SEC;

  return {
    ...base,
    action: "idle",
    eyes: isHappy ? "happy" : "normal",
    lookOffset: { x: lookX, y: lookY },
    pose,
  };
}

/**
 * 舞台顶部横向 `activities.md` 导航栏（在售货机砸下并亮出背景收益图后移至正上方，依次高亮 01 / 02 / 03）
 */
const TopActivitiesBar: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L021_START_SEC + 0.02 || sec > L023_END_SEC + 0.04) return null;

  const enterT = smoothStep(sec, L021_START_SEC + 0.04, L021_START_SEC + 0.28);
  const exitT = smoothStep(sec, L023_END_SEC - 0.28, L023_END_SEC);
  const topY = interpolate(enterT, [0, 1], [-52, 22], CLAMP) - exitT * 74;
  const opacity = clamp01(enterT * 1.8) * (1 - exitT);

  const activeIdx =
    sec < L022_START_SEC ? 0 : sec < L023_START_SEC ? 1 : 2;

  const tabs = [
    {
      idx: "01",
      title: "Business",
      color: POP_PALETTE.lime,
      bg: "rgba(166, 232, 107, 0.14)",
    },
    {
      idx: "02",
      title: "Dancing",
      color: POP_PALETTE.yellow,
      bg: "rgba(255, 200, 61, 0.16)",
    },
    {
      idx: "03",
      title: "Throwing a party...",
      color: POP_PALETTE.pink,
      bg: "rgba(255, 127, 176, 0.16)",
    },
  ] as const;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: topY,
        transform: "translateX(-50%)",
        opacity,
        zIndex: 9,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 14px",
        borderRadius: 12,
        backgroundColor: "rgba(13, 17, 25, 0.94)",
        border: "1.5px solid #2A3548",
        fontFamily: MONO_FONT,
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          color: CLAWD_TERRACOTTA,
          fontSize: 13,
          fontWeight: 700,
          marginRight: 4,
          whiteSpace: "nowrap",
        }}
      >
        activities.md
      </span>
      <span style={{ color: "#334155", fontSize: 13 }}>|</span>

      {tabs.map((tab, i) => {
        const isActive = i === activeIdx;
        return (
          <div
            key={tab.idx}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 11px",
              borderRadius: 7,
              backgroundColor: isActive ? tab.bg : "transparent",
              border: `1.5px solid ${isActive ? tab.color : "rgba(51, 65, 85, 0.45)"}`,
              opacity: isActive ? 1 : 0.45,
              transform: `scale(${isActive ? 1.03 : 0.96})`,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                color: tab.color,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              [{tab.idx}]
            </span>
            <span
              style={{
                color: isActive ? "#F8FAFC" : "#CBD5E1",
                fontSize: 14,
                fontWeight: isActive ? 800 : 600,
              }}
            >
              {tab.title}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * L021 Business! (Project Vend) 背后无边框径向渐淡「售货机收益惨跌图」
 * 复刻 L009–L010 PretrainField 的四周渐淡半透明场域风格，改为深红/洋红警示基调，
 * 表示办公室自动售货机经营收益一路暴跌。
 */
const ProjectVendProfitField: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L021_VEND_DROP_SEC || sec > L022_START_SEC + 0.14) return null;

  const opacity =
    smoothStep(sec, L021_VEND_DROP_SEC + 0.08, L021_VEND_DROP_SEC + 0.34) *
    (1 - smoothStep(sec, L022_START_SEC - 0.24, L022_START_SEC + 0.06));
  const dropProg = smoothStep(sec, L021_VEND_DROP_SEC + 0.12, 82.85);
  const cubeCrash = smoothStep(sec, L021_CUBE_DISPENSE_SEC + 0.1, L021_CUBE_DISPENSE_SEC + 0.45);

  // 收益一路向下惨跌的 K 线与折线
  const candles = [
    { x: 96, open: 84, close: 102, hi: 74, lo: 112, down: true },
    { x: 156, open: 102, close: 96, hi: 88, lo: 110, down: false },
    { x: 216, open: 96, close: 134, hi: 90, lo: 146, down: true },
    { x: 276, open: 134, close: 162, hi: 126, lo: 174, down: true },
    { x: 336, open: 162, close: 152, hi: 144, lo: 170, down: false },
    { x: 396, open: 152, close: 204, hi: 146, lo: 216, down: true },
    { x: 456, open: 204, close: 236, hi: 196, lo: 248, down: true },
    { x: 516, open: 236, close: 266 + cubeCrash * 16, hi: 228, lo: 288, down: true },
    { x: 576, open: 266 + cubeCrash * 16, close: 298 + cubeCrash * 22, hi: 258, lo: 328, down: true },
    { x: 636, open: 298 + cubeCrash * 22, close: 316 + cubeCrash * 24, hi: 290, lo: 346, down: true },
  ];

  const visibleCount = Math.max(2, Math.ceil(dropProg * candles.length));
  const linePts = candles
    .slice(0, visibleCount)
    .map((c) => `${c.x},${c.close}`)
    .join(" ");
  const tip = candles[visibleCount - 1];
  const lossVal = Math.round(18 + dropProg * 195 + cubeCrash * 142);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 315,
        width: 860,
        height: 440,
        transform: "translate(-50%, -50%)",
        opacity,
        zIndex: 1,
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse 68% 66% at 50% 52%, rgba(127, 29, 29, 0.56) 0%, rgba(127, 29, 29, 0.24) 52%, rgba(127, 29, 29, 0) 92%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 66% 64% at 50% 52%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.62) 56%, rgba(0,0,0,0) 92%)",
        maskImage:
          "radial-gradient(ellipse 66% 64% at 50% 52%, rgba(0,0,0,1) 20%, rgba(0,0,0,0.62) 56%, rgba(0,0,0,0) 92%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <svg width={760} height={380} viewBox="0 0 760 380">
        {[80, 145, 210, 275, 340].map((gy) => (
          <line
            key={`gh-${gy}`}
            x1={40}
            y1={gy}
            x2={720}
            y2={gy}
            stroke="rgba(255, 127, 176, 0.16)"
            strokeWidth={1.2}
            strokeDasharray="6 6"
          />
        ))}
        {[120, 240, 360, 480, 600].map((gx) => (
          <line
            key={`gv-${gx}`}
            x1={gx}
            y1={40}
            x2={gx}
            y2={345}
            stroke="rgba(255, 127, 176, 0.1)"
            strokeWidth={1}
          />
        ))}

        {/* K 线蜡烛图（红跌为主） */}
        {candles.slice(0, visibleCount).map((c) => {
          const top = Math.min(c.open, c.close);
          const h = Math.max(8, Math.abs(c.close - c.open));
          const col = c.down ? POP_PALETTE.shoutRedLight : POP_PALETTE.mint;
          return (
            <g key={`c-${c.x}`} opacity={0.82}>
              <line
                x1={c.x}
                y1={c.hi}
                x2={c.x}
                y2={c.lo}
                stroke={col}
                strokeWidth={2.4}
              />
              <rect
                x={c.x - 11}
                y={top}
                width={22}
                height={h}
                rx={3}
                fill={col}
              />
            </g>
          );
        })}

        {/* 收益暴跌折线 + 红点尖端 */}
        <polyline
          points={linePts}
          fill="none"
          stroke={POP_PALETTE.shoutRed}
          strokeWidth={4.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {tip && (
          <g transform={`translate(${tip.x}, ${tip.close})`}>
            <circle
              r={7}
              fill={POP_PALETTE.creamLight}
              stroke={POP_PALETTE.shoutRed}
              strokeWidth={3}
            />
          </g>
        )}

        {/* 左上角 Project Vend 收益指示 */}
        <text
          x={68}
          y={54}
          fill={POP_PALETTE.cream}
          fontFamily={MONO_FONT}
          fontSize={16}
          fontWeight={700}
          opacity={0.78}
        >
          PROJECT VEND · PROFIT
        </text>
        <text
          x={495}
          y={58}
          fill={POP_PALETTE.shoutRedLight}
          fontFamily={MONO_FONT}
          fontSize={22}
          fontWeight={800}
        >
          -${lossVal}.00 ▼
        </text>
      </svg>
    </div>
  );
};

/**
 * L021 Business! (Project Vend) 自动售货机提前砸落 + 吐出实心钨块 (74 W) + Clawd 错愕与偷偷踢飞
 * 售货机与钨块位于 zIndex: 4（主角 zIndex: 5 之后），让主角走过去时能自然挡住钨块再一脚踢飞！
 */
const VendingMachineAndTungsten: React.FC<{
  sec: number;
  placement: ClawdStagePlacement;
}> = ({ sec, placement }) => {
  if (sec < L021_VEND_DROP_SEC - 0.02 || sec > L022_START_SEC + 0.08) {
    return null;
  }

  // 1. 自动售货机：80.82–81.04s 从上方砸落台面（带压扁回弹与落地尘弧），83.08–83.42s 向右上方轻巧退场
  const dropT = clamp01((sec - L021_VEND_DROP_SEC) / 0.22);
  const dropY = interpolate(dropT * dropT, [0, 1], [-460, 0], CLAMP);
  const landSquash = pulseSin(sec, L021_VEND_DROP_SEC + 0.22, 0.14);
  const dispenseShake = pulseSin(sec, L021_CUBE_DISPENSE_SEC, 0.14);
  const exitT = smoothStep(sec, 83.06, 83.42);
  const vendX = 955 + exitT * 360;
  const vendBaseY = 548;
  const vendScaleY = 1 - landSquash * 0.12 - dispenseShake * 0.04;
  const vendScaleX = 1 / vendScaleY;
  const vendRot = Math.sin(dispenseShake * Math.PI * 3) * 2.5;
  const dustT = clamp01((sec - (L021_VEND_DROP_SEC + 0.21)) / 0.24);

  // 2. 实心钨块 (74 W)：81.28s 从取货口吐出滚落停在稍偏右 (x=716)，正好对准站在正中的 Clawd 发力踢脚的最右足部 (leg4 ≈ 724)！
  const showCube = sec >= L021_CUBE_DISPENSE_SEC && sec <= 83.2;
  const dispenseT = clamp01((sec - L021_CUBE_DISPENSE_SEC) / 0.34);
  const kickT = clamp01((sec - L021_KICK_CUBE_SEC) / 0.42);
  const isKicked = sec >= L021_KICK_CUBE_SEC;

  // 吐出路径：从售货机取货口 (925, 505) 滚跳两下停在 (716, 524)
  const cubeIdleX = interpolate(dispenseT, [0, 0.65, 1], [925, 756, 716], CLAMP);
  const bounce1 = Math.sin(clamp01(dispenseT / 0.65) * Math.PI) * -34;
  const bounce2 =
    dispenseT > 0.65
      ? Math.sin(((dispenseT - 0.65) / 0.35) * Math.PI) * -10
      : 0;
  const cubeIdleY = 524 + bounce1 + bounce2;

  // 踢飞路径：从右足尖 (716, 524) 嗖地飞向右上方画外 (1360, 340) 并翻滚
  const cubeX = isKicked
    ? interpolate(kickT, [0, 1], [716, 1360], CLAMP)
    : cubeIdleX;
  const cubeY = isKicked
    ? interpolate(kickT, [0, 1], [524, 340], CLAMP) -
      Math.sin(kickT * Math.PI) * 95
    : cubeIdleY;
  const cubeRot = isKicked
    ? kickT * 420
    : interpolate(dispenseT, [0, 1], [120, 0], CLAMP);

  // 3. 错愕惊叹号（随豆豆眼错愕维持 0.38s）与 踢脚漫画“嗖”线（82.62–82.82s）
  const shockElapsed = sec - L021_SHOCK_SEC;
  const showShockFx = shockElapsed >= 0 && shockElapsed <= L021_SHOCK_DUR_SEC + 0.04;
  const kickFxElapsed = sec - L021_KICK_CUBE_SEC;
  const showKickFx = kickFxElapsed >= 0 && kickFxElapsed <= 0.2;

  return (
    <>
      {/* 售货机与钨块图层 (zIndex: 4，位于大 Clawd 背后，大 Clawd 走过去时正好挡住钨块！) */}
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 4,
          pointerEvents: "none",
        }}
      >
        {/* 售货机落地尘弧 */}
        {dustT > 0 && dustT < 1 && (
          <g opacity={1 - dustT}>
            <ellipse
              cx={vendX - 88 - dustT * 34}
              cy={vendBaseY - 4}
              rx={16 + dustT * 18}
              ry={7 + dustT * 5}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
            <ellipse
              cx={vendX + 88 + dustT * 34}
              cy={vendBaseY - 4}
              rx={16 + dustT * 18}
              ry={7 + dustT * 5}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
          </g>
        )}

        {/* 波普塑料玩具风自动售货机 */}
        <g
          transform={`translate(${vendX}, ${vendBaseY + dropY}) rotate(${vendRot}) scale(${vendScaleX}, ${vendScaleY})`}
          opacity={1 - exitT}
        >
          {/* 硬投影 */}
          <rect
            x={-84}
            y={-286}
            width={176}
            height={286}
            rx={16}
            fill={POP_PALETTE.ink}
            opacity={0.9}
          />
          {/* 机身本体（薄荷汽水青 + 茄紫深墨粗轮廓） */}
          <rect
            x={-90}
            y={-292}
            width={176}
            height={286}
            rx={16}
            fill={POP_PALETTE.mint}
            stroke={POP_PALETTE.ink}
            strokeWidth={6}
          />
          {/* 顶部灯箱招牌 Claudius */}
          <rect
            x={-76}
            y={-278}
            width={148}
            height={32}
            rx={7}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={4}
          />
          <text
            x={-2}
            y={-256}
            textAnchor="middle"
            fill={POP_PALETTE.ink}
            fontFamily={MONO_FONT}
            fontSize={16.5}
            fontWeight={900}
            letterSpacing={0.8}
          >
            Claudius
          </text>

          {/* 玻璃商品橱窗 */}
          <rect
            x={-76}
            y={-236}
            width={106}
            height={146}
            rx={8}
            fill="#1D263B"
            stroke={POP_PALETTE.ink}
            strokeWidth={4.5}
          />
          {/* 三排糖果色零食/饮料 */}
          {[-204, -158, -112].map((sy, rowIdx) => (
            <g key={`shelf-${rowIdx}`}>
              <line
                x1={-72}
                y1={sy + 14}
                x2={26}
                y2={sy + 14}
                stroke={POP_PALETTE.cream}
                strokeWidth={3}
              />
              {[-60, -34, -8].map((sx, colIdx) => {
                const itemCols = [
                  POP_PALETTE.yellow,
                  POP_PALETTE.pink,
                  POP_PALETTE.cream,
                  POP_PALETTE.orange,
                ];
                return (
                  <rect
                    key={`it-${rowIdx}-${colIdx}`}
                    x={sx}
                    y={sy - 10}
                    width={18}
                    height={22}
                    rx={4}
                    fill={itemCols[(rowIdx * 2 + colIdx) % itemCols.length]}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2.8}
                  />
                );
              })}
            </g>
          ))}
          {/* 玻璃斜反光高光 */}
          <line
            x1={-66}
            y1={-222}
            x2={-42}
            y2={-198}
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.45}
          />

          {/* 右侧数字小键盘面板 */}
          <rect
            x={38}
            y={-228}
            width={34}
            height={78}
            rx={6}
            fill="#2B213B"
            stroke={POP_PALETTE.ink}
            strokeWidth={3.5}
          />
          <rect
            x={44}
            y={-220}
            width={22}
            height={14}
            rx={3}
            fill={POP_PALETTE.shoutRedLight}
          />
          {[0, 1, 2].map((r) =>
            [0, 1].map((c) => (
              <rect
                key={`btn-${r}-${c}`}
                x={45 + c * 11}
                y={-198 + r * 13}
                width={8}
                height={8}
                rx={2}
                fill={POP_PALETTE.cream}
              />
            )),
          )}

          {/* 下方黑色取货口 */}
          <rect
            x={-74}
            y={-72}
            width={118}
            height={48}
            rx={8}
            fill="#141926"
            stroke={POP_PALETTE.ink}
            strokeWidth={4.5}
          />
          <line
            x1={-64}
            y1={-60}
            x2={34}
            y2={-60}
            stroke="#334155"
            strokeWidth={3}
          />
        </g>

        {/* 沉甸甸的 3D 冷灰拉丝实心钨块 (74 W) */}
        {showCube && (
          <g transform={`translate(${cubeX}, ${cubeY}) rotate(${cubeRot})`}>
            {/* 顶面（亮冷灰） */}
            <polygon
              points="-24,-18 -8,-30 28,-30 12,-18"
              fill="#CBD5E1"
              stroke={POP_PALETTE.ink}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            {/* 右侧面（暗冷灰） */}
            <polygon
              points="12,-18 28,-30 28,8 12,20"
              fill="#64748B"
              stroke={POP_PALETTE.ink}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            {/* 正面（中冷灰拉丝） */}
            <rect
              x={-24}
              y={-18}
              width={36}
              height={38}
              rx={2}
              fill="#94A3B8"
              stroke={POP_PALETTE.ink}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            {/* 钨元素原子序数 74 & 符号 W */}
            <text
              x={-18}
              y={-5}
              fill={POP_PALETTE.ink}
              fontFamily={MONO_FONT}
              fontSize={9.5}
              fontWeight={800}
            >
              74
            </text>
            <text
              x={-6}
              y={13}
              textAnchor="middle"
              fill={POP_PALETTE.ink}
              fontFamily={MONO_FONT}
              fontSize={20}
              fontWeight={900}
            >
              W
            </text>
          </g>
        )}
      </svg>

      {/* 前景漫画反应层 (zIndex: 8)：Clawd 错愕惊叹线 + 偷偷踢飞“嗖”线 */}
      {(showShockFx || showKickFx) && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 8,
            pointerEvents: "none",
          }}
        >
          {/* 81.72s 定睛一看豆豆眼错愕瞬间：头顶左侧炸出漫画 "!" 惊叹线（持续 0.38s） */}
          {showShockFx && (() => {
            const st = clamp01(shockElapsed / (L021_SHOCK_DUR_SEC + 0.04));
            const s = snapPop(st / 0.28) * (1 - smoothStep(st, 0.78, 1));
            const sx = 640 + placement.x - 108;
            const sy = 376 + placement.y;
            return (
              <g transform={`translate(${sx}, ${sy}) rotate(-14) scale(${s})`}>
                <rect
                  x={-7}
                  y={-36}
                  width={14}
                  height={28}
                  rx={6}
                  fill={POP_PALETTE.shoutRed}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.5}
                />
                <circle
                  cx={0}
                  cy={6}
                  r={7.5}
                  fill={POP_PALETTE.shoutRed}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.5}
                />
              </g>
            );
          })()}

          {/* 82.62s 右足 (x≈724) 精准踢中钨块时的极短促漫画踢腿速度弧线 */}
          {showKickFx && (() => {
            const kt = clamp01(kickFxElapsed / 0.2);
            const op = interpolate(kt, [0, 0.2, 0.7, 1], [0, 1, 0.9, 0], CLAMP);
            return (
              <g opacity={op} strokeLinecap="round" fill="none">
                <path
                  d="M 720 530 Q 756 518 778 494"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={8}
                />
                <path
                  d="M 720 530 Q 756 518 778 494"
                  stroke={POP_PALETTE.cream}
                  strokeWidth={3.8}
                />
                <path
                  d="M 730 542 Q 766 532 790 510"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={6.5}
                />
                <path
                  d="M 730 542 Q 766 532 790 510"
                  stroke={POP_PALETTE.yellow}
                  strokeWidth={3}
                />
              </g>
            );
          })()}
        </svg>
      )}
    </>
  );
};

/**
 * L022 Dancing! (方案 A：Claude Plays 掌机方向键 × DDR 跳舞机)
 * 舞台上方呈现 `LIVE ● Claude Plays` 4 枚波普方向箭头 (← ↓ ↑ →) + PERFECT! / COMBO 判定，
 * 脚底配 4 键迷你跳舞毯，严格对齐 4 个强拍 (83.517s / 84.078s / 84.639s / 85.199s)。
 */
const ClaudePlaysDanceFx: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L022_START_SEC - 0.06 || sec > L023_START_SEC + 0.14) return null;

  const enterT = smoothStep(sec, L022_START_SEC - 0.04, L022_START_SEC + 0.14);
  const exitT = smoothStep(sec, L023_START_SEC - 0.12, L023_START_SEC + 0.08);
  const env = enterT * (1 - exitT);
  if (env <= 0.01) return null;

  // 物理排布仍为 ← ↓ ↑ → (索引 0, 1, 2, 3)，但踩踏触发顺序改为 1(←) -> 2(↓) -> 4(→) -> 3(↑)，
  // 让 Clawd 踩完 4 个键位后最后一拍 ↑ 稳稳留在舞台正中央！
  const arrows = [
    { id: "left", hitSec: 83.517, order: 1, rot: 180, color: POP_PALETTE.mint, x: -135 },
    { id: "down", hitSec: 84.078, order: 2, rot: 90, color: POP_PALETTE.yellow, x: -45 },
    { id: "up", hitSec: 85.199, order: 4, rot: -90, color: POP_PALETTE.pink, x: 45 },
    { id: "right", hitSec: 84.639, order: 3, rot: 0, color: POP_PALETTE.lime, x: 135 },
  ] as const;

  let combo = 0;
  let lastHitSec = -1;
  let activeArrowIdx = -1;
  for (let i = 0; i < arrows.length; i++) {
    if (sec >= arrows[i].hitSec - 0.02 && arrows[i].hitSec >= lastHitSec) {
      combo = arrows[i].order;
      lastHitSec = arrows[i].hitSec;
      activeArrowIdx = i;
    }
  }
  const perfectElapsed = sec - lastHitSec;
  const showPerfect = lastHitSec > 0 && perfectElapsed >= 0 && perfectElapsed <= 0.34;
  const perfectT = clamp01(perfectElapsed / 0.34);

  return (
    <>
      {/* 背后层 (zIndex: 2)：LIVE · Claude Plays 极客跳舞机场域 + 脚底 4 键迷你跳舞毯 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 230,
          width: 720,
          height: 280,
          transform: "translate(-50%, -50%)",
          opacity: env,
          zIndex: 2,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 68% 66% at 50% 50%, rgba(30, 41, 59, 0.72) 0%, rgba(15, 23, 42, 0.32) 55%, rgba(15, 23, 42, 0) 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 68% at 50% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.68) 65%, rgba(0,0,0,0) 95%)",
          maskImage:
            "radial-gradient(ellipse 68% 68% at 50% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.68) 65%, rgba(0,0,0,0) 95%)",
        }}
      />

      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 8,
          opacity: env,
          pointerEvents: "none",
        }}
      >
        {/* 顶栏小标：LIVE ● Claude Plays · DDR + COMBO */}
        <g transform="translate(640, 124)">
          <rect
            x={-216}
            y={-18}
            width={432}
            height={34}
            rx={8}
            fill="rgba(13, 17, 25, 0.92)"
            stroke="#2A3548"
            strokeWidth={1.6}
          />
          <circle cx={-194} cy={-1} r={5} fill={POP_PALETTE.shoutRed} />
          <text
            x={-182}
            y={4}
            fill="#F8FAFC"
            fontFamily={MONO_FONT}
            fontSize={13.5}
            fontWeight={700}
          >
            LIVE · Claude Plays DDR
          </text>
          <text
            x={198}
            y={4}
            textAnchor="end"
            fill={POP_PALETTE.yellow}
            fontFamily={MONO_FONT}
            fontSize={13.5}
            fontWeight={800}
          >
            COMBO ×{combo}
          </text>
        </g>

        {/* 中央 4 枚波普方向键箭头 (← ↓ ↑ →) */}
        <g transform="translate(640, 214)">
          {arrows.map((ar, idx) => {
            const hitAge = sec - ar.hitSec;
            const isActive = idx === activeArrowIdx && hitAge >= -0.02 && hitAge < 0.54;
            const hitPop = pulseSin(sec, ar.hitSec, 0.24);
            const ringT = clamp01(hitAge / 0.28);
            const sc = isActive ? 1.14 + hitPop * 0.2 : 0.9;

            return (
              <g key={ar.id} transform={`translate(${ar.x}, 0)`}>
                {/* 命中瞬间的短促外圈判定环 */}
                {hitAge >= 0 && ringT < 1 && (
                  <circle
                    cx={0}
                    cy={0}
                    r={32 + ringT * 24}
                    fill="none"
                    stroke={ar.color}
                    strokeWidth={4}
                    opacity={1 - ringT}
                  />
                )}

                {/* 底座圆角方框 */}
                <rect
                  x={-34}
                  y={-34}
                  width={68}
                  height={68}
                  rx={14}
                  fill={isActive ? "rgba(34, 24, 46, 0.95)" : "rgba(15, 23, 42, 0.72)"}
                  stroke={isActive ? ar.color : "#334155"}
                  strokeWidth={isActive ? 3.5 : 2}
                />

                {/* 波普粗描边方向箭头（基准朝右，按 rot 旋转为 ← ↓ ↑ →） */}
                <g transform={`scale(${sc}) rotate(${ar.rot})`}>
                  <path
                    d="M -18 -8 H 2 V -18 L 22 0 L 2 18 V 8 H -18 Z"
                    fill={isActive ? ar.color : "#475569"}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={4.5}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            );
          })}

          {/* 命中瞬间弹出的 PERFECT! 判定字 */}
          {showPerfect && (
            <g
              transform={`translate(${arrows[activeArrowIdx].x}, ${-54 - perfectT * 12}) scale(${snapPop(perfectT / 0.35)})`}
              opacity={interpolate(perfectT, [0, 0.15, 0.72, 1], [0, 1, 1, 0], CLAMP)}
            >
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={MONO_FONT}
                fontSize={16}
                fontWeight={900}
                fill={POP_PALETTE.ink}
                stroke={POP_PALETTE.ink}
                strokeWidth={6}
                strokeLinejoin="round"
              >
                PERFECT!
              </text>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fontFamily={MONO_FONT}
                fontSize={16}
                fontWeight={900}
                fill={arrows[activeArrowIdx].color}
              >
                PERFECT!
              </text>
            </g>
          )}
        </g>

        {/* 台面上沿脚底 4 键迷你跳舞毯 */}
        <g transform="translate(640, 534)">
          {arrows.map((ar, i) => {
            const lit = i === activeArrowIdx;
            const px = (i - 1.5) * 86;
            return (
              <rect
                key={`pad-${ar.id}`}
                x={px - 36}
                y={-7}
                width={72}
                height={14}
                rx={4}
                fill={lit ? ar.color : "#1E293B"}
                stroke={POP_PALETTE.ink}
                strokeWidth={3}
                opacity={lit ? 0.96 : 0.65}
              />
            );
          })}
        </g>
      </svg>
    </>
  );
};

/**
 * L023 Throwing a party... 舞台上方两串糖果色波普三角形彩旗 + Allowed! 彩带星芒
 */
const PartyBuntingAndConfetti: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L023_START_SEC - 0.04 || sec > L023_END_SEC + 0.04) return null;

  const enterT = smoothStep(sec, L023_START_SEC, L023_START_SEC + 0.24);
  const exitT = smoothStep(sec, L023_END_SEC - 0.26, L023_END_SEC);
  const env = enterT * (1 - exitT);
  const dropY = interpolate(enterT, [0, 1], [-80, 0], CLAMP) - exitT * 85;
  const flagColors = [
    POP_PALETTE.pink,
    POP_PALETTE.yellow,
    POP_PALETTE.mint,
    POP_PALETTE.cream,
  ];

  // `/team` 炸出 3 只小 Clawd 的短促漫画放射线（0.24s，位于右上角终端底边中央）
  const teamBurstElapsed = sec - L023_TEAM_BURST_SEC;
  const showTeamBurst = teamBurstElapsed >= 0 && teamBurstElapsed <= 0.26;

  // Allowed! 点击瞬间爆出轻盈彩带与星芒
  const burstElapsed = sec - L023_ALLOW_CLICK_SEC;
  const showBurst = burstElapsed >= 0 && burstElapsed <= 1.25;

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 8,
        pointerEvents: "none",
      }}
    >
      {/* 顶部左侧波普三角彩旗（避开右上角常驻 /team 终端区域） */}
      <g transform={`translate(0, ${dropY})`} opacity={env}>
        <path
          d="M -10 82 Q 150 132 315 62"
          fill="none"
          stroke={POP_PALETTE.ink}
          strokeWidth={5.5}
        />
        {[0.14, 0.32, 0.5, 0.68, 0.86].map((t, i) => {
          const x = -10 + 325 * t;
          const y = 82 * (1 - t) ** 2 + 2 * 132 * (1 - t) * t + 62 * t * t;
          const sway = Math.sin(sec * 7 + i) * 4;
          return (
            <g key={`lf-${i}`} transform={`translate(${x}, ${y}) rotate(${sway})`}>
              <polygon
                points="-17,0 17,0 0,32"
                fill={flagColors[i % flagColors.length]}
                stroke={POP_PALETTE.ink}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            </g>
          );
        })}
      </g>

      {/* /team 炸出 3 只小 Clawd 瞬间的短促漫画放射线与星芒 */}
      {showTeamBurst &&
        (() => {
          const tt = clamp01(teamBurstElapsed / 0.26);
          const op = interpolate(tt, [0, 0.14, 0.65, 1], [0, 1, 0.95, 0], CLAMP);
          const ext = interpolate(tt, [0, 0.4, 1], [0.2, 1.08, 1.28], CLAMP);
          const cx = 1024;
          const cy = 205;
          const rays = [125, 148, 170, 95, 65, 38];
          return (
            <g opacity={op}>
              {rays.map((deg, i) => {
                const rad = (deg * Math.PI) / 180;
                const r0 = 18 + ext * 12;
                const r1 = r0 + (i % 2 === 0 ? 44 : 30) * ext;
                const x1 = cx + Math.cos(rad) * r0;
                const y1 = cy + Math.sin(rad) * r0;
                const x2 = cx + Math.cos(rad) * r1;
                const y2 = cy + Math.sin(rad) * r1;
                return (
                  <g key={`tb-${deg}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={9}
                      strokeLinecap="round"
                    />
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={i % 2 === 0 ? POP_PALETTE.yellow : POP_PALETTE.pink}
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </g>
          );
        })()}

      {/* Allowed! 瞬间爆出的波普彩纸与手绘四角星芒 */}
      {showBurst &&
        (() => {
          const bt = clamp01(burstElapsed / 1.25);
          const fade = interpolate(bt, [0, 0.1, 0.72, 1], [0, 1, 0.95, 0], CLAMP);
          const pieces = [
            { x0: 640, y0: 360, vx: -260, vy: -290, col: POP_PALETTE.yellow, star: true },
            { x0: 640, y0: 360, vx: -140, vy: -340, col: POP_PALETTE.pink, star: false },
            { x0: 640, y0: 360, vx: 155, vy: -335, col: POP_PALETTE.mint, star: true },
            { x0: 640, y0: 360, vx: 270, vy: -280, col: POP_PALETTE.cream, star: false },
            { x0: 640, y0: 360, vx: -340, vy: -210, col: POP_PALETTE.lime, star: false },
            { x0: 640, y0: 360, vx: 335, vy: -205, col: POP_PALETTE.yellow, star: false },
            { x0: 640, y0: 360, vx: -40, vy: -360, col: POP_PALETTE.pink, star: true },
            { x0: 640, y0: 360, vx: 55, vy: -350, col: POP_PALETTE.mint, star: false },
          ];

          return (
            <g opacity={fade}>
              {pieces.map((p, i) => {
                const x = p.x0 + p.vx * bt;
                const y = p.y0 + p.vy * bt + 290 * bt * bt;
                const rot = bt * (i % 2 === 0 ? 220 : -240);
                return p.star ? (
                  <g
                    key={`cf-${i}`}
                    transform={`translate(${x}, ${y}) rotate(${rot})`}
                  >
                    <path
                      d="M 0 -14 Q 3 -3 14 0 Q 3 3 0 14 Q -3 3 -14 0 Q -3 -3 0 -14 Z"
                      fill={p.col}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={3}
                      strokeLinejoin="round"
                    />
                  </g>
                ) : (
                  <rect
                    key={`cf-${i}`}
                    x={-8}
                    y={-5}
                    width={16}
                    height={10}
                    rx={2.5}
                    fill={p.col}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={3}
                    transform={`translate(${x}, ${y}) rotate(${rot})`}
                  />
                );
              })}
            </g>
          );
        })()}
    </svg>
  );
};

/**
 * L023 右上角常驻 Claude Code 终端：
 * 1. 前半段 (85.46s–87.85s)：执行 `> /team` 在 85.76s 炸出 3 只小 Clawd 掉到舞台指定位置；
 * 2. 后半段 (87.85s–90.25s)：同一终端不关闭，下方无缝展开 `with you!` 权限审批选项卡 + 人类光标点击确认。
 */
const PartyTeamTerminal: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L023_START_SEC - 0.04 || sec > L023_END_SEC + 0.04) {
    return null;
  }

  const enterT = smoothStep(sec, L023_START_SEC, L023_START_SEC + 0.18);
  const exitT = smoothStep(sec, L023_END_SEC - 0.24, L023_END_SEC);
  const scale =
    interpolate(enterT, [0, 0.72, 1], [0.88, 1.03, 1], CLAMP) *
    (1 - exitT * 0.12);
  const opacity = clamp01(enterT * 2.2) * (1 - exitT);

  const cmdText = "/team --party 3";
  const typedLen = Math.round(
    interpolate(
      sec,
      [L023_START_SEC + 0.06, L023_TEAM_BURST_SEC - 0.03],
      [0, cmdText.length],
      CLAMP,
    ),
  );
  const isTeamSpawned = sec >= L023_TEAM_BURST_SEC;
  const promptExpand = smoothStep(
    sec,
    L023_WITH_YOU_PROMPT_SEC,
    L023_WITH_YOU_PROMPT_SEC + 0.2,
  );
  const isAllowed = sec >= L023_ALLOW_CLICK_SEC;

  // 人类白色鼠标光标：从终端右上外侧移入 → 停在 "1. Yes, let's party!" → 88.564s 点击按下 → 滑出
  const cursorMoveT = smoothStep(
    sec,
    L023_WITH_YOU_PROMPT_SEC + 0.16,
    L023_ALLOW_CLICK_SEC - 0.08,
  );
  const cursorExitT = smoothStep(
    sec,
    L023_ALLOW_CLICK_SEC + 0.45,
    L023_ALLOW_CLICK_SEC + 0.78,
  );
  const cursorX =
    interpolate(cursorMoveT, [0, 1], [378, 206], CLAMP) + cursorExitT * 64;
  const cursorY =
    interpolate(cursorMoveT, [0, 1], [96, 166], CLAMP) + cursorExitT * 26;
  const cursorOpacity =
    clamp01(cursorMoveT * 2.5) * (1 - cursorExitT) * (1 - exitT);
  const clickPress = pulseSin(sec, L023_ALLOW_CLICK_SEC - 0.03, 0.12);
  const clickRingT = clamp01((sec - L023_ALLOW_CLICK_SEC) / 0.26);

  return (
    <div
      style={{
        position: "absolute",
        right: 48,
        top: 86,
        width: 416,
        transform: `scale(${scale})`,
        transformOrigin: "top right",
        opacity,
        zIndex: 10,
        borderRadius: 12,
        backgroundColor: "rgba(13, 17, 25, 0.96)",
        border: `1.5px solid ${
          isAllowed
            ? POP_PALETTE.lime
            : promptExpand > 0.1
              ? CLAWD_TERRACOTTA
              : "#2A3548"
        }`,
        fontFamily: MONO_FONT,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* 顶栏 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "7px 14px",
          backgroundColor: "#141A26",
          borderBottom: "1px solid #263143",
          fontSize: 12,
        }}
      >
        <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>
          claude — team
        </span>
        <span
          style={{
            color: isAllowed
              ? POP_PALETTE.lime
              : promptExpand > 0.1
                ? POP_PALETTE.yellow
                : POP_PALETTE.mint,
            fontWeight: 700,
          }}
        >
          {isAllowed
            ? "✓ Allowed!"
            : promptExpand > 0.1
              ? "confirm"
              : isTeamSpawned
                ? "4 agents active"
                : "spawning..."}
        </span>
      </div>

      {/* 上半部：/team 命令与炸出结果（始终保留不关闭） */}
      <div
        style={{
          padding: "10px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 5,
          borderBottom: promptExpand > 0.05 ? "1px solid #263143" : "none",
        }}
      >
        <div style={{ fontSize: 13.5, fontWeight: 700, color: "#F8FAFC" }}>
          <span style={{ color: CLAWD_TERRACOTTA }}>&gt; </span>
          {cmdText.slice(0, typedLen)}
          {!isTeamSpawned && (
            <span style={{ color: POP_PALETTE.yellow }}>▌</span>
          )}
        </div>
        {isTeamSpawned && (
          <div style={{ fontSize: 12, color: POP_PALETTE.mint, fontWeight: 600 }}>
            ✓ Spawned 3 party agents (cap, bucket, tophat)
          </div>
        )}
      </div>

      {/* 下半部：同一终端内无缝展开 `with you!` 人类审批选项卡 */}
      {promptExpand > 0.02 && (
        <div
          style={{
            padding: "10px 14px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 5,
            opacity: promptExpand,
            maxHeight: 175 * promptExpand,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: CLAWD_TERRACOTTA,
              fontWeight: 700,
            }}
          >
            PartyTool(guest=&quot;you&quot;)
          </div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#F8FAFC",
              marginBottom: 2,
            }}
          >
            Clawd wants to throw a party with you!
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "5px 9px",
              borderRadius: 6,
              backgroundColor: isAllowed
                ? "rgba(166, 232, 107, 0.22)"
                : "rgba(216, 119, 87, 0.2)",
              border: `1px solid ${isAllowed ? POP_PALETTE.lime : CLAWD_TERRACOTTA}`,
              color: isAllowed ? POP_PALETTE.lime : "#FFFFFF",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            <span>❯ 1. Yes, let&apos;s party!</span>
            {isAllowed && (
              <span style={{ fontSize: 11.5, color: POP_PALETTE.lime }}>
                [Enter]
              </span>
            )}
          </div>

          <div
            style={{
              padding: "3px 9px",
              color: "#94A3B8",
              fontSize: 12,
              opacity: isAllowed ? 0.35 : 0.8,
            }}
          >
            &nbsp;&nbsp;2. Yes, and don&apos;t ask again
          </div>

          <div
            style={{
              padding: "3px 9px",
              color: "#64748B",
              fontSize: 12,
              opacity: isAllowed ? 0.25 : 0.65,
            }}
          >
            &nbsp;&nbsp;3. No (esc)
          </div>
        </div>
      )}

      {/* 人类白色鼠标光标 + 点击波纹 */}
      {cursorOpacity > 0.01 && (
        <svg
          width={416}
          height={280}
          viewBox="0 0 416 280"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "visible",
            pointerEvents: "none",
          }}
        >
          {sec >= L023_ALLOW_CLICK_SEC && clickRingT < 1 && (
            <circle
              cx={cursorX + 4}
              cy={cursorY + 4}
              r={6 + clickRingT * 24}
              fill="none"
              stroke={POP_PALETTE.lime}
              strokeWidth={2.5}
              opacity={1 - clickRingT}
            />
          )}
          <g
            transform={`translate(${cursorX}, ${cursorY}) scale(${1 - clickPress * 0.16})`}
            opacity={cursorOpacity}
          >
            <path
              d="M 0 0 L 0 22 L 5.8 16.8 L 10.2 25 L 13.8 23.2 L 9.4 15 L 16.5 14.8 Z"
              fill="#FFFFFF"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
          </g>
        </svg>
      )}
    </div>
  );
};

export interface ChorusShowcasePerformanceProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
}

/**
 * L021–L023 协同演出层：
 * - 顶部横向 activities.md 导航栏
 * - 左侧小 Clawd #1（薄荷贝雷帽）掏出迷你电子琴伴奏
 * - L021 股票 K 线背景 + 领带公文包
 * - L022 波普迪斯科球 + 扫光 + 舞池格
 * - L023 彩旗 + 3 只新小 Clawd 乐队 + 左上角终端权限审批框 + 彩带星芒
 */
export const ChorusShowcasePerformance: React.FC<
  ChorusShowcasePerformanceProps
> = ({ sec, rhythm }) => {
  if (sec < L021_VEND_DROP_SEC - 0.04 || sec >= L023_END_SEC) return null;

  const mainPlacement = resolveChorusShowcasePlacement(sec);
  const keyboardState = samplePostChorusKeyboard(sec);
  const z0 = keyboardState.zones[0].press;
  const z1 = keyboardState.zones[1].press;
  const z2 = keyboardState.zones[2].press;

  // 1. 左侧小 Clawd #1（薄荷贝雷帽 + 迷你电子琴，无缝承接 L020 偏左位 -332 滑至 -388 伴奏，常驻至 L024）
  const mini1MoveT = smoothStep(sec, L021_START_SEC, L021_START_SEC + 0.34);
  const mini1X = interpolate(mini1MoveT, [0, 1], [-332, -388], CLAMP);
  const mini1Happy =
    sec >= L023_ALLOW_CLICK_SEC ||
    (sec >= L022_START_SEC && sec < L023_START_SEC);
  const mini1LookX = z0 > 0.15 ? -0.3 : z2 > z1 ? 0.3 : 0.1;

  // 2. 新增 3 只派对小 Clawd：从右上角 `/team` 终端底边炸出沿抛物线掉到指定位置，并常驻舞台不退场！
  const allowCheer = sec >= L023_ALLOW_CLICK_SEC;

  const renderPartyMember = (spec: {
    id: string;
    spawnSec: number;
    flightDur: number;
    homeX: number;
    arcLift: number;
    spinDeg: number;
    hat: "cap" | "bucket" | "tophat";
    badgeColor: string;
    role: "groove" | "chill" | "hype";
  }) => {
    if (sec < spec.spawnSec) return null;

    // 起点：右上角 /team 终端底边下方（相对舞台中线 640 为 +384，相对脚底 546 为 -295，避免向上撞到顶部导航栏）
    const startX = 384;
    const startY = -295;
    const flightT = clamp01((sec - spec.spawnSec) / spec.flightDur);
    const landed = flightT >= 1;

    // 水平匀速飞向目标位，垂直走带初速上抛的重力抛物线；落地后常驻舞台不退场
    const x = startX + (spec.homeX - startX) * flightT;
    const flightY =
      startY * (1 - flightT * flightT) -
      Math.sin(flightT * Math.PI) * spec.arcLift;
    const beatHop = landed
      ? spec.role === "chill"
        ? -12 * pulseSin(sec, L023_ALLOW_CLICK_SEC, 0.2)
        : -14 * pulseSin(sec, 86.321, 0.16) -
          14 * pulseSin(sec, 87.442, 0.16) -
          22 * pulseSin(sec, L023_ALLOW_CLICK_SEC, 0.2) -
          18 * pulseSin(sec, 89.545, 0.18)
      : 0;
    const y = (landed ? 0 : flightY) + beatHop;

    // 落地瞬间弹性压扁回弹 + 飞行途中围绕自身质心旋转完整一圈 (360°)
    const landSec = spec.spawnSec + spec.flightDur;
    const landSquash = pulseSin(sec, landSec, 0.14);
    const scaleY = landed
      ? 1 - landSquash * 0.16
      : interpolate(flightT, [0, 0.18, 0.85, 1], [0.42, 1.06, 1.04, 0.96], CLAMP);
    const scaleX = landed ? 1 / scaleY : scaleY;
    const airRot = landed ? 0 : flightT * spec.spinDeg;

    const baseIdle = resolveClawdPose({
      action: "idle",
      rhythm,
      timeSec: sec + (spec.role === "hype" ? 0.12 : 0.24),
    });

    const isGroove = spec.role === "groove";
    const isChill = spec.role === "chill";
    const isHype = spec.role === "hype";

    // 第 2 个 (groove)：节奏感左右轻摆打拍子；第 3 个 (chill)：常态轻微律动；第 4 个 (hype)：快速高能扭身挥爪
    const groove = Math.sin(
      (sec - spec.spawnSec) * Math.PI * (isHype ? 6.8 : isGroove ? 4.4 : 2.8),
    );
    const chillCheerWindow =
      sec >= L023_ALLOW_CLICK_SEC && sec < L023_ALLOW_CLICK_SEC + 0.7;

    const pose: ClawdPose =
      isChill && landed
        ? {
            ...baseIdle,
            torsoTiltDeg: baseIdle.torsoTiltDeg * 0.75 + groove * 1.6,
            leftArmOffsetY:
              baseIdle.leftArmOffsetY - (chillCheerWindow ? 0.65 : 0),
            rightArmOffsetY:
              baseIdle.rightArmOffsetY - (chillCheerWindow ? 0.65 : 0),
          }
        : isGroove && landed
          ? {
              ...baseIdle,
              torsoTiltDeg: baseIdle.torsoTiltDeg * 0.65 + groove * 4.6,
              leftArmExtend: baseIdle.leftArmExtend + (allowCheer ? 0.3 : 0.16),
              leftArmOffsetY:
                baseIdle.leftArmOffsetY -
                (allowCheer ? 1.25 : 0.65) +
                groove * 0.38,
              rightArmExtend: baseIdle.rightArmExtend + (allowCheer ? 0.3 : 0.16),
              rightArmOffsetY:
                baseIdle.rightArmOffsetY -
                (allowCheer ? 1.25 : 0.65) -
                groove * 0.38,
            }
          : {
              ...baseIdle,
              torsoTiltDeg: landed
                ? baseIdle.torsoTiltDeg * 0.55 + groove * 7.2
                : 0,
              leftArmExtend:
                baseIdle.leftArmExtend + (!landed || allowCheer || isHype ? 0.35 : 0.2),
              leftArmOffsetY:
                baseIdle.leftArmOffsetY -
                (!landed ? 1.4 : allowCheer ? 1.55 : 1.3) +
                (landed ? groove * 0.52 : 0),
              rightArmExtend:
                baseIdle.rightArmExtend + (!landed || allowCheer || isHype ? 0.35 : 0.2),
              rightArmOffsetY:
                baseIdle.rightArmOffsetY -
                (!landed ? 1.4 : allowCheer ? 1.55 : 1.3) -
                (landed ? groove * 0.52 : 0),
            };

    // 空中旋转时切 > < (wince) 慌张可爱表情，落地后恢复各自身份神情
    const memberEyes = !landed
      ? "wince"
      : isChill
        ? chillCheerWindow
          ? "happy"
          : "normal"
        : isHype || allowCheer
          ? "happy"
          : "normal";

    return (
      <AbsoluteFill
        key={spec.id}
        style={{
          zIndex: landed ? 5 : 11,
          opacity: clamp01(flightT * 6),
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: MINI_CLAWD_BOTTOM,
            transform: `translateX(-50%) translateX(${x}px) translateY(${y}px) rotate(${airRot}deg) scale(${scaleX}, ${scaleY})`,
            transformOrigin: landed ? "bottom center" : "center center",
          }}
        >
          <Clawd
            width={MINI_CLAWD_WIDTH}
            pose={pose}
            action="idle"
            eyes={memberEyes}
            prop="none"
            agentBadge={spec.badgeColor}
            agentHat={spec.hat}
            lookOffset={{ x: allowCheer ? 0 : spec.homeX < 0 ? 0.3 : -0.3, y: -0.08 }}
            rhythm={rhythm}
          />
        </div>
      </AbsoluteFill>
    );
  };

  return (
    <>
      {/* 顶部横向 activities.md 导航栏 */}
      <TopActivitiesBar sec={sec} />

      {/* L021 Business! (Project Vend) 收益暴跌场域 + 自动售货机砸落与实心钨块喜剧 */}
      <ProjectVendProfitField sec={sec} />
      <VendingMachineAndTungsten sec={sec} placement={mainPlacement} />

      {/* L022 Dancing! (Claude Plays DDR) 4 方向键跳舞机 + 脚底跳舞毯 */}
      <ClaudePlaysDanceFx sec={sec} />

      {/* L023 Throwing a party... 彩旗 + /team 放射线 + Allowed! 彩带星芒 */}
      <PartyBuntingAndConfetti sec={sec} />

      {/* L023 右上角常驻终端（/team 炸出 3 只小 Clawd → 不关闭，无缝展开 with you! 选项卡） */}
      <PartyTeamTerminal sec={sec} />

      {/* 小 Clawd #1（薄荷贝雷帽，左侧弹奏迷你 3D 电子琴伴奏） */}
      {sec >= L021_START_SEC && (
        <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: MINI_CLAWD_BOTTOM,
              transform: `translateX(-50%) translateX(${mini1X}px)`,
              transformOrigin: "bottom center",
            }}
          >
            <Clawd
              width={MINI_CLAWD_WIDTH}
              action="idle"
              eyes={mini1Happy ? "happy" : "normal"}
              prop="keyboard"
              keyboardState={keyboardState}
              beatPulse={z2 * 0.14}
              agentBadge={POP_PALETTE.mint}
              agentHat="beret"
              lookOffset={{ x: mini1LookX, y: 0.2 }}
              rhythm={rhythm}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* L023 从右上角 /team 终端底边炸出、高抛空翻 360° 并掉到指定位置的 3 只小 Clawd */}
      {renderPartyMember({
        id: "mini-2-cap",
        spawnSec: L023_TEAM_BURST_SEC,
        flightDur: 0.62,
        homeX: -215,
        arcLift: 165,
        spinDeg: -360,
        hat: "cap",
        badgeColor: POP_PALETTE.yellow,
        role: "groove",
      })}
      {renderPartyMember({
        id: "mini-3-bucket",
        spawnSec: L023_TEAM_BURST_SEC + 0.06,
        flightDur: 0.52,
        homeX: 215,
        arcLift: 125,
        spinDeg: -360,
        hat: "bucket",
        badgeColor: POP_PALETTE.pink,
        role: "chill",
      })}
      {renderPartyMember({
        id: "mini-4-tophat",
        spawnSec: L023_TEAM_BURST_SEC + 0.11,
        flightDur: 0.46,
        homeX: 385,
        arcLift: 98,
        spinDeg: 360,
        hat: "tophat",
        badgeColor: POP_PALETTE.cream,
        role: "hype",
      })}
    </>
  );
};
