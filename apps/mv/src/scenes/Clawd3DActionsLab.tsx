import React from "react";
import {
  AbsoluteFill,
  Composition,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { Clawd } from "../components/clawd/Clawd";
import { withOutputCanvas } from "../components/OutputCanvas";
import { ensureMvFontsLoaded } from "../styles/fonts";
import { POP_PALETTE } from "../styles/palette";
import { sampleStageKeyboard } from "../timeline/rhythm-timing";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";

/**
 * 3D 身体框架全动作审核台（8 秒 @ 60fps）：
 * 集中展示手臂伸长、挥手、四足行走、跳跃，以及 2D 主轴中的全部手臂互动动作
 * （捧书、弹键盘、握小号、Superstar Dab、L015 扒窗与背后抽出教鞭/领带）在真 3D 身体框架上的表现。
 */
export const Clawd3DActionsLab: React.FC = () => {
  void ensureMvFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const loopP = (sec % 3.0) / 3.0;
  const slowP = (sec % 4.0) / 4.0;

  // 键盘弹奏实时按键状态（直接采样真实前奏合成器乐段）
  const keyboardState = sampleStageKeyboard(3.0 + (sec % 6.0));

  // L015 扒窗 + 背后抽出教鞭演示姿态
  const baseIdle = resolveClawdPose({
    action: "idle",
    prop: "none",
    timeSec: sec,
  });
  const reachCycle = (sec % 4.0) / 4.0;
  const reachPose =
    reachCycle < 0.5
      ? {
          ...baseIdle,
          peekPawsProgress: Math.sin((reachCycle / 0.5) * Math.PI),
        }
      : {
          ...baseIdle,
          rightHandReach:
            reachCycle < 0.7
              ? { behind: Math.sin(((reachCycle - 0.5) / 0.2) * Math.PI) }
              : {
                  front: Math.sin(((reachCycle - 0.7) / 0.3) * Math.PI),
                  frontX: 12.2,
                  frontY: 4.1,
                },
        };

  const cardStyle: React.CSSProperties = {
    background: "rgba(30, 28, 44, 0.74)",
    border: "1.5px solid rgba(255, 240, 208, 0.14)",
    borderRadius: 14,
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
  };

  const titleStyle: React.CSSProperties = {
    fontFamily: "monospace",
    fontSize: 13,
    fontWeight: 800,
    color: POP_PALETTE.cream,
    letterSpacing: 0.4,
  };

  const subStyle: React.CSSProperties = {
    fontFamily: "monospace",
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 2,
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 44%, #221F33 0%, #141220 70%, #0A0A10 100%)",
        padding: "22px 32px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: POP_PALETTE.cream,
          }}
        >
          CLAWD 3D ACTIONS REVIEW · ALL 2D INTERACTIONS ON 3D BODY
        </div>
        <div style={{ fontSize: 12, color: POP_PALETTE.mint }}>
          Shared POV Camera · True-3D Z-Forward Hands · No Outline
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "1fr 1fr 1fr",
          gap: 14,
          flex: 1,
        }}
      >
        {/* 1. 手臂伸长 + 挥手 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>1. WAVE & ARM EXTEND</div>
            <div style={subStyle}>手臂伸长与挥手（sideTurn 自动联动）</div>
          </div>
          <Clawd renderMode="3d" width={150} action="wave" eyes="happy" />
        </div>

        {/* 2. 侧身伸臂邀请 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>2. TILT-INVITE (A3)</div>
            <div style={subStyle}>歪身伸臂 + 3D 侧身深度</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            action="tilt-invite"
            actionProgress={loopP}
          />
        </div>

        {/* 3. 四足行走 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>3. WALK (4-LEG GAIT)</div>
            <div style={subStyle}>前后错位四足 3D 交替行走</div>
          </div>
          <Clawd renderMode="3d" width={150} action="walk" sideTurn={0.45} />
        </div>

        {/* 4. 跳跃与弹性缩放 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>4. JUMP / BOUNCE</div>
            <div style={subStyle}>腾空四足离地 + 落地压缩</div>
          </div>
          <Clawd renderMode="3d" width={150} action="bounce" eyes="happy" />
        </div>

        {/* 5. 胸前捧书阅读 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>5. BOOK HOLD & GLASSES</div>
            <div style={subStyle}>双臂前伸至 Z 前景层捧书 + 低头顶面</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            action="read-look-up"
            actionProgress={slowP}
            prop="book"
            bookProgress={1}
            glassesProgress={1}
          />
        </div>

        {/* 6. 弹奏键盘 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>6. PLAY KEYBOARD</div>
            <div style={subStyle}>双臂前伸按黑白键 + 微微俯视</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            action="idle"
            prop="keyboard"
            keyboardState={keyboardState}
          />
        </div>

        {/* 7. 握持小号吹奏 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>7. PLAY TRUMPET</div>
            <div style={subStyle}>右手前伸握号管 + 3/4 右侧身</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            action="idle"
            prop="trumpet"
            trumpetProgress={0.5}
          />
        </div>

        {/* 8. L014 Superstar Dab */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>8. SUPERSTAR DAB</div>
            <div style={subStyle}>右臂斜伸 + 左臂 Z 前景斜跨埋脸</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            action="superstar-dab"
            actionProgress={0.55}
            eyes="closed"
          />
        </div>

        {/* 9. L015 扒窗 & 背后抽出领带/教鞭 */}
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div style={titleStyle}>9. PEEK PAWS & REACH</div>
            <div style={subStyle}>胸前扒窗 / 背后拿取领带与教鞭</div>
          </div>
          <Clawd
            renderMode="3d"
            width={150}
            pose={reachPose}
            chestTie={{ opacity: reachCycle >= 0.5 ? 1 : 0 }}
            pointerStick={{
              opacity: reachCycle >= 0.7 ? 1 : 0,
              angleDeg: -24,
              length: 7.5,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Clawd3DActionsLabOutput = withOutputCanvas(Clawd3DActionsLab);

export const Clawd3DActionsLabComposition: React.FC = () => {
  return (
    <Composition
      id="Clawd3DActionsLab"
      component={Clawd3DActionsLabOutput}
      durationInFrames={480}
      fps={60}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
