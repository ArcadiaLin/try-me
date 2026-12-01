import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { CLAMP } from "../../animation/clawd/motion-style";
import { CLAWD_TERRACOTTA, POP_PALETTE, TERMINAL_MONO_FONT } from "../../styles/palette";

export interface TerminalCardProps {
  /** 进退场包络 (0..1) */
  visibility: number;
  /** 顶栏左侧命令标题（自带陶土橙 `>` 提示符） */
  command: string;
  /** 顶栏右侧状态文本（如 `temp=0.0 · ✓ sampled`） */
  statusText?: string;
  statusColor?: string;
  /** 面板宽度（默认 790） */
  width?: number;
  /** 距离顶部距离（默认 28） */
  top?: number;
  /** 水平定位模式：默认居中，也可指定 left 或 right */
  left?: number | string;
  right?: number;
  zIndex?: number;
  children: React.ReactNode;
}

/**
 * 通用扁平极客终端面板框架（严格遵循 AGENTS.md 双视觉语言规范）：
 * - 扁平深靛底 + 克制细边 + 等宽字体 + 无毛玻璃、无贴纸粗描边、无红黄绿窗口圆点；
 * - 适用于 L027 Next-Token 预测面板、L037 Lean 形式化证明终端等极客数据演出层。
 */
export const TerminalCard: React.FC<TerminalCardProps> = ({
  visibility,
  command,
  statusText,
  statusColor = POP_PALETTE.mint,
  width = 790,
  top = 28,
  left = "50%",
  right,
  zIndex = 8,
  children,
}) => {
  if (visibility <= 0.01) return null;

  const panelY = interpolate(visibility, [0, 1], [-22, 0], CLAMP);
  const isCentered = right === undefined && left === "50%";

  return (
    <AbsoluteFill style={{ zIndex, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top,
          ...(right !== undefined ? { right } : { left }),
          width,
          transform: `${isCentered ? "translateX(-50%) " : ""}translateY(${panelY}px)`,
          opacity: visibility,
          fontFamily: TERMINAL_MONO_FONT,
        }}
      >
        <div
          style={{
            background: "rgba(18, 17, 29, 0.94)",
            border: "1.5px solid rgba(255, 240, 208, 0.24)",
            borderRadius: 10,
            padding: "12px 18px 14px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 12,
              letterSpacing: 0.4,
              color: "rgba(255, 240, 208, 0.62)",
              marginBottom: 10,
            }}
          >
            <span>
              <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>&gt;</span>{" "}
              {command}
            </span>
            {statusText && <span style={{ color: statusColor }}>{statusText}</span>}
          </div>
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};
