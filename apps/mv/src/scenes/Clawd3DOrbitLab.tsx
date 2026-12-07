import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Clawd3D } from "../components/clawd/Clawd3D";
import { withOutputCanvas } from "../components/OutputCanvas";
import { ensureMvFontsLoaded } from "../styles/fonts";
import { POP_PALETTE } from "../styles/palette";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";

/**
 * Clawd 真 3D 全景环绕测试轴（12 秒 @ 60fps）：
 * - 0.0s – 4.0s：360° 水平全景环绕观测（正面 → 右 3/4 → 纯右侧 → 背面 → 左 3/4 → 纯左侧 → 正面）
 * - 4.0s – 7.0s：仰俯视角扫查（平视 → +36° 俯视/低头 → -30° 仰视/仰头 → 平视）
 * - 7.0s – 10.0s：对角线 3D 环绕 + 挥手与四足踏步测试（验证运动态下的肢体 3D 遮挡关系）
 * - 10.0s – 12.0s：六视角同步定格对照板（正面 / 右 3/4 / 纯侧面 / 俯视 / 仰视 / 背面）
 */
export const Clawd3DOrbitLab: React.FC = () => {
  void ensureMvFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  let phaseTitle = "";
  let yawDeg = 0;
  let pitchDeg = 0;
  let bodyOffsetY = 0;
  let leftArmOffsetY = 0;
  let rightArmOffsetY = 0;
  let legLifts: [number, number, number, number] = [0, 0, 0, 0];
  const isContactSheet = sec >= 10;

  if (sec < 4) {
    phaseTitle = "PHASE 1 · 360° HORIZONTAL ORBIT (NO OUTLINE)";
    yawDeg = interpolate(sec, [0, 4], [0, 360]);
    pitchDeg = 8;
  } else if (sec < 7) {
    phaseTitle = "PHASE 2 · PITCH SWEEP (LOOK DOWN +36° ↔ LOOK UP -30°)";
    yawDeg = 28;
    pitchDeg = interpolate(sec, [4, 5.0, 6.2, 7.0], [8, 36, -30, 0]);
  } else if (sec < 10) {
    phaseTitle = "PHASE 3 · 3D DIAGONAL ORBIT + LIMB MOTION";
    const t = sec - 7;
    yawDeg = Math.sin(t * Math.PI * 0.67) * 65;
    pitchDeg = Math.sin(t * Math.PI * 1.33) * 24;
    const walkPhase = t * Math.PI * 4.5;
    bodyOffsetY = -Math.abs(Math.sin(walkPhase)) * 0.25;
    leftArmOffsetY = Math.sin(walkPhase) * 0.45;
    rightArmOffsetY = -Math.sin(walkPhase) * 0.45;
    const liftA = Math.max(0, Math.sin(walkPhase)) * 0.65;
    const liftB = Math.max(0, -Math.sin(walkPhase)) * 0.65;
    legLifts = [liftA, liftB, liftA, liftB];
  } else {
    phaseTitle = "PHASE 4 · 6-ANGLE VOLUMETRIC CONTACT SHEET";
  }

  const presetViews = [
    { label: "FRONT (0°, 0°)", yaw: 0, pitch: 0 },
    { label: "3/4 RIGHT (+35°, +8°)", yaw: 35, pitch: 8 },
    { label: "SIDE (+90°, +6°)", yaw: 90, pitch: 6 },
    { label: "LOOK DOWN (+30°, +34°)", yaw: 30, pitch: 34 },
    { label: "LOOK UP (-30°, -28°)", yaw: -30, pitch: -28 },
    { label: "BACK (180°, +8°)", yaw: 180, pitch: 8 },
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 48%, #221F33 0%, #141220 68%, #0A0A10 100%)",
        padding: "28px 40px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* 顶部 HUD */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "monospace",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: POP_PALETTE.cream,
              letterSpacing: 0.5,
            }}
          >
            CLAWD 3D PANORAMIC ORBIT LAB
          </div>
          <div
            style={{
              fontSize: 13,
              color: POP_PALETTE.mint,
              marginTop: 4,
            }}
          >
            {phaseTitle}
          </div>
        </div>

        {!isContactSheet && (
          <div
            style={{
              display: "flex",
              gap: 18,
              background: "rgba(15, 14, 24, 0.72)",
              border: "1.5px solid rgba(255, 240, 208, 0.2)",
              borderRadius: 10,
              padding: "8px 16px",
              fontSize: 15,
              color: POP_PALETTE.cream,
            }}
          >
            <span>
              YAW: <strong style={{ color: POP_PALETTE.yellow }}>{Math.round(yawDeg)}°</strong>
            </span>
            <span>
              PITCH:{" "}
              <strong style={{ color: POP_PALETTE.pink }}>
                {pitchDeg >= 0 ? "+" : ""}
                {Math.round(pitchDeg)}°
              </strong>
            </span>
            <span style={{ color: "#94A3B8" }}>t = {sec.toFixed(2)}s</span>
          </div>
        )}
      </div>

      {/* 主展示区 */}
      {isContactSheet ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 18,
            flex: 1,
            marginTop: 18,
          }}
        >
          {presetViews.map((v) => (
            <div
              key={v.label}
              style={{
                background: "rgba(30, 28, 44, 0.7)",
                border: "1.5px solid rgba(255, 240, 208, 0.14)",
                borderRadius: 14,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
              }}
            >
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 14,
                  fontWeight: 700,
                  color: POP_PALETTE.cream,
                }}
              >
                {v.label}
              </div>
              <Clawd3D width={250} yawDeg={v.yaw} pitchDeg={v.pitch} />
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* 地面环绕参考圆环（位于脚底平面） */}
          <svg
            width={760}
            height={220}
            viewBox="0 0 760 220"
            style={{
              position: "absolute",
              bottom: 30,
              pointerEvents: "none",
              opacity: 0.34,
              zIndex: 0,
            }}
          >
            <ellipse
              cx={380}
              cy={110}
              rx={320}
              ry={Math.max(24, Math.abs(Math.sin((pitchDeg * Math.PI) / 180)) * 96 + 26)}
              fill="none"
              stroke={POP_PALETTE.mint}
              strokeWidth={2}
              strokeDasharray="8 8"
            />
          </svg>

          <div style={{ position: "relative", zIndex: 1 }}>
            <Clawd3D
              width={520}
              yawDeg={yawDeg}
              pitchDeg={pitchDeg}
              bodyOffsetY={bodyOffsetY}
              leftArmOffsetY={leftArmOffsetY}
              rightArmOffsetY={rightArmOffsetY}
              legLifts={legLifts}
            />
          </div>
        </div>
      )}

      {/* 底部色板与几何标注 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "monospace",
          fontSize: 12,
          color: "#94A3B8",
        }}
      >
        <span>
          7 Disjoint Cuboids · Torso 12×8×4 · Arms 2×2×2 (centered Z) · 4 Legs 1×2×1.4 (staggered Z)
        </span>
        <span>
          Flat Shading · Top #EC9878 · Front #D87757 · Side #BE684D · Bottom #A4533B · Outline: OFF
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Clawd3DOrbitLabOutput = withOutputCanvas(Clawd3DOrbitLab);

export const Clawd3DOrbitLabComposition: React.FC = () => {
  return (
    <Composition
      id="Clawd3DOrbitLab"
      component={Clawd3DOrbitLabOutput}
      durationInFrames={720}
      fps={60}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
