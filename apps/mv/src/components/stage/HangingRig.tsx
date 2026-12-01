import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { CLAMP, clamp01 } from "../../animation/clawd/motion-style";
import { POP_PALETTE } from "../../styles/palette";

export interface HangingRigProps {
  /** 进退场包络 (0..1)，0 时收在顶棚画外，1 时完全垂降到位 */
  visibility: number;
  /** 两根细吊绳的 X 坐标（1280×720 坐标系） */
  ropeXs: readonly [number, number];
  /** 吊绳底部挂环所在的 Y 坐标（即悬挂物顶边 Y） */
  attachY: number;
  /** 垂降行程（像素，默认 440） */
  dropDistance?: number;
  /** 柔和微摆角度（度，默认 0） */
  swingDeg?: number;
  /** 摆动支点 X（默认两根吊绳中点） */
  pivotX?: number;
  zIndex?: number;
  ropeColor?: string;
  children: React.ReactNode;
}

/**
 * 通用舞台顶棚双细绳垂吊容器：
 * 适用于 L024–L026 吊黑板、L037 黎曼猜想黑板、手工吊牌等所有从顶棚垂降的舞台手作布景。
 */
export const HangingRig: React.FC<HangingRigProps> = ({
  visibility,
  ropeXs,
  attachY,
  dropDistance = 440,
  swingDeg = 0,
  pivotX,
  zIndex = 4,
  ropeColor = "#C9B79C",
  children,
}) => {
  if (visibility <= 0.01) return null;

  const dropY = interpolate(visibility, [0, 1], [-dropDistance, 0], CLAMP);
  const cx = pivotX ?? (ropeXs[0] + ropeXs[1]) * 0.5;

  return (
    <AbsoluteFill style={{ zIndex, pointerEvents: "none" }}>
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${dropY}px)`,
          opacity: clamp01(visibility * 1.4),
        }}
      >
        <g transform={`rotate(${swingDeg}, ${cx}, 0)`}>
          {ropeXs.map((rx) => (
            <g key={rx}>
              <line
                x1={rx}
                y1={-40}
                x2={rx}
                y2={attachY}
                stroke={ropeColor}
                strokeWidth={3}
              />
              <circle
                cx={rx}
                cy={attachY}
                r={5.5}
                fill="#8E6842"
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
              />
            </g>
          ))}
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
