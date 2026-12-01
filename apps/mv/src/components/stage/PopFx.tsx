import React from "react";
import { snapPop } from "../../animation/clawd/motion-style";
import { POP_PALETTE, TERMINAL_MONO_FONT } from "../../styles/palette";

/** 生成手绘波普四角星芒路径 */
export function popStar4Path(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`;
}

export interface PopStar4Props {
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

/** 波普漫画四角星芒原语 */
export const PopStar4: React.FC<PopStar4Props> = ({
  cx,
  cy,
  r,
  fill = POP_PALETTE.yellow,
  stroke,
  strokeWidth = 0,
  opacity = 1,
}) => (
  <path
    d={popStar4Path(cx, cy, r)}
    fill={fill}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinejoin="round"
    opacity={opacity}
  />
);

export interface PopSparkleBurstProps {
  opacity: number;
  stars: readonly { x: number; y: number; r: number; color: string }[];
}

/** 0.2s 短促四角星芒爆散群组（用于重拍命中瞬时点缀） */
export const PopSparkleBurst: React.FC<PopSparkleBurstProps> = ({
  opacity,
  stars,
}) => {
  if (opacity <= 0.02) return null;
  return (
    <g opacity={opacity}>
      {stars.map((sp, i) => (
        <PopStar4 key={i} cx={sp.x} cy={sp.y} r={sp.r} fill={sp.color} />
      ))}
    </g>
  );
};

export interface PopSpeechBubbleProps {
  text: string;
  /** 进退场包络 (0..1) */
  visibility: number;
  width?: number;
  height?: number;
  fill?: string;
  fontSize?: number;
  topOffset?: number;
}

/**
 * 角色头顶带尖尾的波普漫画迷你气泡（暖奶油底 + 茄紫深墨粗描边 + 硬投影）
 */
export const PopSpeechBubble: React.FC<PopSpeechBubbleProps> = ({
  text,
  visibility,
  width = 84,
  height = 42,
  fill = POP_PALETTE.cream,
  fontSize = 13,
  topOffset = -54,
}) => {
  if (visibility <= 0.02) return null;
  const boxW = width - 10;
  const boxH = height - 14;
  const midX = 3 + boxW / 2;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: topOffset,
        transform: `translateX(-50%) scale(${0.6 + 0.4 * snapPop(visibility)})`,
        transformOrigin: "bottom center",
        opacity: visibility,
        zIndex: 2,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <rect
          x={6}
          y={5}
          width={boxW}
          height={boxH}
          rx={10}
          fill={POP_PALETTE.ink}
        />
        <rect
          x={3}
          y={2}
          width={boxW}
          height={boxH}
          rx={10}
          fill={fill}
          stroke={POP_PALETTE.ink}
          strokeWidth={3}
        />
        <path
          d={`M ${midX - 6} ${boxH + 2} L ${midX} ${height - 3} L ${midX + 6} ${boxH + 2} Z`}
          fill={fill}
          stroke={POP_PALETTE.ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <rect
          x={midX - 7}
          y={boxH - 2}
          width={14}
          height={5}
          fill={fill}
        />
        <text
          x={midX}
          y={boxH * 0.72}
          textAnchor="middle"
          fill={POP_PALETTE.ink}
          fontSize={fontSize}
          fontWeight={800}
          fontFamily={TERMINAL_MONO_FONT}
        >
          {text}
        </text>
      </svg>
    </div>
  );
};
