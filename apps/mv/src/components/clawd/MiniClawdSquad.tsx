import React from "react";
import { AbsoluteFill } from "remotion";
import { POP_PALETTE } from "../../styles/palette";
import type { ClawdRhythmMotion } from "../../timeline/verse1";
import { Clawd } from "./Clawd";
import type { ClawdAgentHat, ClawdEyes, ClawdPose, ClawdProps } from "./types";

/** 全片常驻小 Clawd 统一标准缩尺与台面底边基准（D040） */
export const MINI_CLAWD_STANDARD_WIDTH = 148;
export const MINI_CLAWD_STANDARD_BOTTOM = 174;

export interface MiniClawdRosterItem {
  readonly id: "mini-1" | "mini-2" | "mini-3" | "mini-4";
  readonly hat: Exclude<ClawdAgentHat, "none">;
  readonly badgeColor: string;
  /** L023 派对平排站位 X（相对舞台中线 640） */
  readonly partyX: number;
  /** L024+ 课堂坐背后小凳子站位 X（靠舞台两侧，#2/#3 紧靠 #1/#4 后排略有重叠） */
  readonly seatX: number;
  /** 坐背后小凳子时的 bottom（前排 +12，后排 +20，错落 8px） */
  readonly seatBottom: number;
  /** 坐背后小凳子时的缩放（前排 0.94，后排 0.89 体现景深） */
  readonly seatScale: number;
  /** 坐背后小凳子时的层级（前排 6，后排 4） */
  readonly seatZIndex: number;
  /** 是否在舞台左侧组 */
  readonly isLeftGroup: boolean;
}

/**
 * 全片 4 只常驻小 Clawd 的唯一身份配置表（从 L017 / L023 延续至后续所有段落）：
 * - #1 薄荷贝雷帽（L017 首个 Cowork 分身）
 * - #2 蛋黄鸭舌帽（L023 `/team`）
 * - #3 泡泡糖粉渔夫帽（L023 `/team`，L024 走神看流星担当）
 * - #4 奶油小礼帽（L023 `/team`）
 */
export const MINI_CLAWD_ROSTER: readonly MiniClawdRosterItem[] = [
  {
    id: "mini-1",
    hat: "beret",
    badgeColor: POP_PALETTE.mint,
    partyX: -388,
    seatX: -444,
    seatBottom: MINI_CLAWD_STANDARD_BOTTOM + 12,
    seatScale: 0.94,
    seatZIndex: 6,
    isLeftGroup: true,
  },
  {
    id: "mini-2",
    hat: "cap",
    badgeColor: POP_PALETTE.yellow,
    partyX: -215,
    seatX: -384,
    seatBottom: MINI_CLAWD_STANDARD_BOTTOM + 20,
    seatScale: 0.89,
    seatZIndex: 4,
    isLeftGroup: true,
  },
  {
    id: "mini-3",
    hat: "bucket",
    badgeColor: POP_PALETTE.pink,
    partyX: 215,
    seatX: 384,
    seatBottom: MINI_CLAWD_STANDARD_BOTTOM + 20,
    seatScale: 0.89,
    seatZIndex: 4,
    isLeftGroup: false,
  },
  {
    id: "mini-4",
    hat: "tophat",
    badgeColor: POP_PALETTE.cream,
    partyX: 385,
    seatX: 444,
    seatBottom: MINI_CLAWD_STANDARD_BOTTOM + 12,
    seatScale: 0.94,
    seatZIndex: 6,
    isLeftGroup: false,
  },
] as const;

/**
 * 渲染在小 Clawd 背后的暖木小板凳（不遮挡前身，配合变短的四条小腿表现腿悬空端坐）
 */
export const MiniBackStool: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <svg
      width={116}
      height={46}
      viewBox="0 0 116 46"
      style={{
        position: "absolute",
        left: "50%",
        bottom: -2,
        transform: "translateX(-50%)",
        opacity,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      {/* 两条微斜短凳腿（稳稳落到台面上沿） */}
      <path
        d="M 28 16 L 18 44 L 28 44 L 37 16 Z"
        fill="#8E5E32"
        stroke={POP_PALETTE.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M 88 16 L 98 44 L 88 44 L 79 16 Z"
        fill="#8E5E32"
        stroke={POP_PALETTE.ink}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* 横梁 */}
      <rect
        x={28}
        y={28}
        width={60}
        height={6}
        rx={2}
        fill="#7D5028"
        stroke={POP_PALETTE.ink}
        strokeWidth={2.5}
      />
      {/* 暖木圆凳面（两侧微露凳角，明确看出坐在背后小凳子上） */}
      <rect
        x={10}
        y={6}
        width={96}
        height={13}
        rx={6}
        fill="#BF874E"
        stroke={POP_PALETTE.ink}
        strokeWidth={3.2}
      />
    </svg>
  );
};

export interface MiniClawdSlotProps {
  member: MiniClawdRosterItem;
  x: number;
  y?: number;
  bottom?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotateDeg?: number;
  transformOrigin?: string;
  zIndex?: number;
  opacity?: number;
  /** 背后小板凳不透明度（0 表示不显示） */
  stoolOpacity?: number;
  pose?: ClawdPose;
  eyes?: ClawdEyes;
  prop?: ClawdProps["prop"];
  keyboardState?: ClawdProps["keyboardState"];
  beatPulse?: number;
  lookOffset?: { x: number; y: number };
  rhythm?: ClawdRhythmMotion;
  /** 可选附加在头顶的装饰插槽（如好奇星芒、迷你波普气泡） */
  overhead?: React.ReactNode;
}

/**
 * 单个常驻小 Clawd 通用舞台容器：
 * 统一处理定位、层级、背后小凳子与头顶气泡/星芒插槽，供后续所有 4+1 群像段落直接复用。
 */
export const MiniClawdSlot: React.FC<MiniClawdSlotProps> = ({
  member,
  x,
  y = 0,
  bottom = MINI_CLAWD_STANDARD_BOTTOM,
  scale = 1,
  scaleX,
  scaleY,
  rotateDeg = 0,
  transformOrigin = "bottom center",
  zIndex = 5,
  opacity = 1,
  stoolOpacity = 0,
  pose,
  eyes = "normal",
  prop = "none",
  keyboardState,
  beatPulse = 0,
  lookOffset,
  rhythm,
  overhead,
}) => {
  const sx = scaleX ?? scale;
  const sy = scaleY ?? scale;
  return (
    <AbsoluteFill style={{ zIndex, opacity, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom,
          transform: `translateX(-50%) translateX(${x}px) translateY(${y}px) rotate(${rotateDeg}deg) scale(${sx}, ${sy})`,
          transformOrigin,
        }}
      >
        {stoolOpacity > 0.01 && <MiniBackStool opacity={stoolOpacity} />}
        {overhead}
        <div style={{ position: "relative", zIndex: 1 }}>
          <Clawd
            width={MINI_CLAWD_STANDARD_WIDTH}
            pose={pose}
            action="idle"
            eyes={eyes}
            prop={prop}
            keyboardState={keyboardState}
            beatPulse={beatPulse}
            agentBadge={member.badgeColor}
            agentHat={member.hat}
            lookOffset={lookOffset}
            rhythm={rhythm}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
