import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { Clawd } from "../components/clawd/Clawd";
import { Clawd3D } from "../components/clawd/Clawd3D";
import { MINI_CLAWD_ROSTER } from "../components/clawd/MiniClawdSquad";
import type { ClawdEyes, ClawdProps } from "../components/clawd/types";
import { withOutputCanvas } from "../components/OutputCanvas";
import { ensureMvFontsLoaded } from "../styles/fonts";
import {
  CLAWD_TERRACOTTA,
  CN_SANS_FONT,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../styles/palette";
import { sampleStageKeyboard } from "../timeline/rhythm-timing";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";

const PAGE_DURATION_SEC = 5;
const TOTAL_PAGES = 3;
export const CLAWD_OVERVIEW_FRAMES =
  PAGE_DURATION_SEC * TOTAL_PAGES * VIDEO_FPS; // 900 frames (15s @ 60fps)

const PANEL_BG = "#191724";
const CARD_BG = "#211F2F";
const CARD_BORDER = "rgba(255, 240, 208, 0.14)";

const SHADING_SWATCHES = [
  { label: "Top", hex: "#EC9878" },
  { label: "Front", hex: "#D87757" },
  { label: "Back", hex: "#C86D50" },
  { label: "Side", hex: "#BE684D" },
  { label: "Bottom", hex: "#A4533B" },
] as const;

const EYE_EXPRESSIONS: readonly {
  eyes: ClawdEyes;
  label: string;
  usage: string;
  overheat?: number;
}[] = [
  { eyes: "normal", label: "normal", usage: "默认黑豆眼" },
  { eyes: "happy", label: "happy ^ ^", usage: "欢呼 / 展示" },
  { eyes: "gentle", label: "gentle", usage: "温和 / 倾听" },
  { eyes: "wink", label: "wink", usage: "俏皮眨眼" },
  { eyes: "wince", label: "wince > <", usage: "空翻 / 苦恼" },
  { eyes: "closed", label: "closed", usage: "深呼吸 / Dab" },
  { eyes: "shock", label: "shock", usage: "钨块 / RH 震惊" },
  { eyes: "inspect-right", label: "inspect", usage: "放大镜审阅" },
  { eyes: "hopeful", label: "hopeful", usage: "仰望星光" },
  { eyes: "wince", label: "overheat", usage: "L013 过热涨红", overheat: 0.9 },
];

const CAST_DESCRIPTIONS: Record<string, { name: string; role: string }> = {
  "mini-1": { name: "#1 Mint Beret", role: "L017 Cowork · 键盘伴奏" },
  "mini-2": { name: "#2 Yellow Cap", role: "L023 /team · 举牌 / 助手" },
  "mini-3": { name: "#3 Pink Bucket", role: "L023 /team · 看流星 / 助手" },
  "mini-4": { name: "#4 Top Hat", role: "L023 /team · 小号 / 合成器" },
};

const PageHeader: React.FC<{
  pageIndex: number;
  title: string;
  subtitle: string;
}> = ({ pageIndex, title, subtitle }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "10px 18px",
      backgroundColor: PANEL_BG,
      border: `1.5px solid ${CARD_BORDER}`,
      borderRadius: 12,
    }}
  >
    <div>
      <div
        style={{
          fontFamily: TERMINAL_MONO_FONT,
          fontSize: 18,
          fontWeight: 800,
          color: POP_PALETTE.cream,
          letterSpacing: 0.4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: CN_SANS_FONT,
          fontSize: 12,
          color: "#94A3B8",
          marginTop: 2,
        }}
      >
        {subtitle}
      </div>
    </div>
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {["01 2D × 3D 架构", "02 4+1 全员阵容", "03 道具与招牌动作"].map(
        (tab, idx) => (
          <div
            key={tab}
            style={{
              fontFamily: CN_SANS_FONT,
              fontSize: 11.5,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 6,
              backgroundColor:
                idx === pageIndex
                  ? CLAWD_TERRACOTTA
                  : "rgba(255, 240, 208, 0.06)",
              color: idx === pageIndex ? "#12111A" : "#94A3B8",
              border:
                idx === pageIndex
                  ? `1px solid ${CLAWD_TERRACOTTA}`
                  : "1px solid rgba(255, 240, 208, 0.1)",
            }}
          >
            {tab}
          </div>
        ),
      )}
    </div>
  </div>
);

/**
 * Clawd 2D & 3D 角色形象设计全览（15 秒 @ 60fps，3 页 × 5 秒）：
 * - Page 1 (0–5s)：2D 矢量骨骼蓝图（16×10 网格 + ASCII 原型）× 真 3D 7 立方体平涂环绕 + 全片 9 种眼神与过热态
 * - Page 2 (5–10s)：4+1 主角与常驻小 Clawd 分身阵容（上排 2D、下排 3D 同契约实时对照）
 * - Page 3 (10–15s)：8 组 MV 标志性手持道具、穿戴配件与招牌动作（每格 2D / 3D 并排展示）
 */
export const ClawdOverviewShowcase: React.FC = () => {
  void ensureMvFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const pageIndex = Math.min(
    TOTAL_PAGES - 1,
    Math.floor(sec / PAGE_DURATION_SEC),
  );
  const localSec = sec - pageIndex * PAGE_DURATION_SEC;

  // Page 1: 3D orbit angles (start at 35° 3/4 view so volumetric faces show immediately) & live 2D look
  const orbitYaw = interpolate(localSec, [0, PAGE_DURATION_SEC], [35, 395]);
  const orbitPitch =
    10 + Math.sin((localSec / PAGE_DURATION_SEC) * Math.PI * 2) * 18;
  const demoSideTurn = Math.sin(localSec * Math.PI * 0.8 + 0.55) * 0.48;
  const lookX = Math.sin(localSec * Math.PI * 0.9) * 0.35;
  const lookY = Math.cos(localSec * Math.PI * 0.9) * 0.14;

  // Page 3: shared dynamic states for held props & actions
  const keyboardState = sampleStageKeyboard(2.2 + (localSec % 4.0));
  const readProg = (localSec % 4.0) / 4.0;
  const baseIdle = resolveClawdPose({
    action: "idle",
    prop: "none",
    timeSec: sec,
  });
  const peekPose = {
    ...baseIdle,
    peekPawsProgress: 1,
  };
  const loupePose = {
    ...baseIdle,
    torsoTiltDeg: -4,
    rightHandReach: {
      front: 1,
      frontX: 13.6,
      frontY: 5.4,
    },
  };
  const lecturerPose = {
    ...baseIdle,
    rightHandReach: {
      front: 1,
      frontX: 12.2,
      frontY: 4.4,
    },
  };
  const bowPose = {
    ...baseIdle,
    torsoTiltDeg: 6,
    bowCrossArm: { side: "right" as const, progress: 1 },
  };

  const signatureCards: {
    tag: string;
    title: string;
    props: Partial<ClawdProps>;
  }[] = [
    {
      tag: "INTRO",
      title: "合成器弹奏 · Keyboard",
      props: {
        action: "idle",
        prop: "keyboard",
        keyboardState,
      },
    },
    {
      tag: "L009–L010",
      title: "预训练捧书 · Book & Glasses",
      props: {
        action: "read-look-up",
        actionProgress: readProg,
        prop: "book",
        bookProgress: 1,
        glassesProgress: 1,
      },
    },
    {
      tag: "L011–L065",
      title: "铜管调用 · Trumpet",
      props: {
        action: "idle",
        prop: "trumpet",
        trumpetProgress: 0.5,
      },
    },
    {
      tag: "L014",
      title: "卡点爆发 · Superstar Dab",
      props: {
        action: "superstar-dab",
        actionProgress: 0.55,
        eyes: "closed",
      },
    },
    {
      tag: "L015",
      title: "破框扒窗 · Peek Paws",
      props: {
        pose: peekPose,
        eyes: "happy",
      },
    },
    {
      tag: "L017",
      title: "代码速读 · Detective Loupe",
      props: {
        pose: loupePose,
        eyes: "inspect-right",
        loupe: { opacity: 1, scale: 1 },
      },
    },
    {
      tag: "L025–L026",
      title: "讲师装束 · Tie & Pointer",
      props: {
        pose: lecturerPose,
        chestTie: { opacity: 1 },
        pointerStick: { opacity: 1, angleDeg: -22, length: 6.5 },
      },
    },
    {
      tag: "FINALE",
      title: "谢幕工牌 · Bow & Hired Badge",
      props: {
        pose: bowPose,
        eyes: "happy",
        agentBadge: POP_PALETTE.shoutRed,
      },
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 44%, #1E1C2A 0%, #12111A 68%, #0B0B11 100%)",
        padding: "20px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        color: "#F8FAFC",
      }}
    >
      {pageIndex === 0 && (
        <>
          <PageHeader
            pageIndex={0}
            title="CLAWD CHARACTER SHEET · 2D VECTOR × 3D CUBOID ARCHITECTURE"
            subtitle="共享同一套 16×10 骨骼姿态契约（ClawdPose / ClawdProps），支持 2D 经典描边与真 3D 无框平涂无缝切换"
          />

          {/* 上半：2D vs 3D 左右核心架构对照 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              flex: 1,
              minHeight: 0,
            }}
          >
            {/* 左侧：2D 蓝图 + 活体演示 */}
            <div
              style={{
                backgroundColor: CARD_BG,
                border: `1.5px solid ${CARD_BORDER}`,
                borderRadius: 14,
                padding: "14px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 14,
                    fontWeight: 800,
                    color: POP_PALETTE.yellow,
                  }}
                >
                  2D MAIN AXIS · 16×10 SVG SKELETON
                </span>
                <span
                  style={{
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 11,
                    color: POP_PALETTE.mint,
                  }}
                >
                  #D87757 + #11131F Outline
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  padding: "6px 0",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <Clawd
                    renderMode="2d"
                    width={210}
                    action="static"
                    showGrid={true}
                    autoBlink={false}
                  />
                  <div
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 11,
                      color: "#94A3B8",
                      marginTop: 6,
                    }}
                  >
                    Blueprint Grid (viewBox 0 0 16 10)
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <Clawd
                    renderMode="2d"
                    width={210}
                    action="wave"
                    eyes="normal"
                    lookOffset={{ x: lookX, y: lookY }}
                  />
                  <div
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 11,
                      color: "#94A3B8",
                      marginTop: 6,
                    }}
                  >
                    Live Vector Rig (Wave + Gaze)
                  </div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#13121C",
                  border: "1px solid rgba(255, 240, 208, 0.08)",
                  borderRadius: 8,
                  padding: "8px 12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontFamily: TERMINAL_MONO_FONT,
                  fontSize: 11,
                  color: "#CBD5E1",
                }}
              >
                <span>
                  ASCII Origin:{" "}
                  <strong style={{ color: CLAWD_TERRACOTTA }}>
                    ▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝
                  </strong>
                </span>
                <span style={{ color: "#94A3B8" }}>
                  Torso 12×8 · Arms 2×2 · 4 Legs 1×2
                </span>
              </div>
            </div>

            {/* 右侧：3D 7立方体实时环绕 + 平涂色板 */}
            <div
              style={{
                backgroundColor: CARD_BG,
                border: `1.5px solid ${CARD_BORDER}`,
                borderRadius: 14,
                padding: "14px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 14,
                    fontWeight: 800,
                    color: POP_PALETTE.mint,
                  }}
                >
                  3D PARALLEL AXIS · 7 DISJOINT CUBOIDS
                </span>
                <span
                  style={{
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 11,
                    color: POP_PALETTE.pink,
                  }}
                >
                  YAW {Math.round(orbitYaw)}° · PITCH{" "}
                  {orbitPitch >= 0 ? "+" : ""}
                  {Math.round(orbitPitch)}°
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                  padding: "2px 0",
                }}
              >
                <Clawd3D
                  width={235}
                  yawDeg={orbitYaw}
                  pitchDeg={orbitPitch}
                  eyes="normal"
                />
                <div style={{ textAlign: "center" }}>
                  <Clawd
                    renderMode="3d"
                    width={205}
                    action="wave"
                    eyes="happy"
                    sideTurn={0.42}
                    pitch={0.18}
                  />
                  <div
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 11,
                      color: "#94A3B8",
                      marginTop: 4,
                    }}
                  >
                    Shared Stage POV Actor
                  </div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#13121C",
                  border: "1px solid rgba(255, 240, 208, 0.08)",
                  borderRadius: 8,
                  padding: "7px 12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {SHADING_SWATCHES.map((s) => (
                    <div
                      key={s.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        fontFamily: TERMINAL_MONO_FONT,
                        fontSize: 10.5,
                        color: "#CBD5E1",
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 3,
                          backgroundColor: s.hex,
                          display: "inline-block",
                        }}
                      />
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
                <span
                  style={{
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 10.5,
                    color: "#94A3B8",
                  }}
                >
                  4-Plane BSP · No Outline
                </span>
              </div>
            </div>
          </div>

          {/* 底部：全片 9 种眼部表情 + 过热态一览 */}
          <div
            style={{
              backgroundColor: PANEL_BG,
              border: `1.5px solid ${CARD_BORDER}`,
              borderRadius: 12,
              padding: "10px 14px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
                fontFamily: TERMINAL_MONO_FONT,
                fontSize: 11.5,
                color: POP_PALETTE.cream,
              }}
            >
              <span>MV EXPRESSION LIBRARY · 9 EYE STATES + OVERHEAT FLUSH</span>
              <span style={{ color: "#94A3B8" }}>
                apps/mv/src/components/clawd/ClawdFace.tsx
              </span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(10, 1fr)",
                gap: 8,
              }}
            >
              {EYE_EXPRESSIONS.map((item) => (
                <div
                  key={`${item.eyes}-${item.label}`}
                  style={{
                    backgroundColor: CARD_BG,
                    border: "1px solid rgba(255, 240, 208, 0.1)",
                    borderRadius: 8,
                    padding: "6px 4px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Clawd
                    renderMode="2d"
                    width={78}
                    action="static"
                    autoBlink={false}
                    eyes={item.eyes}
                    overheatLevel={item.overheat ?? 0}
                  />
                  <div
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 10,
                      fontWeight: 700,
                      color: item.overheat
                        ? POP_PALETTE.shoutRedLight
                        : POP_PALETTE.cream,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: CN_SANS_FONT,
                      fontSize: 9.5,
                      color: "#94A3B8",
                    }}
                  >
                    {item.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {pageIndex === 1 && (
        <>
          <PageHeader
            pageIndex={1}
            title="THE 4+1 CAST · MAIN CLAWD & MINI CLAWD SQUAD (2D VS 3D PARITY)"
            subtitle="主角与 4 只常驻小 Clawd 分身在 2D 主轴与 3D 平行轴共享同一份帽子、工牌与律动编排（MINI_CLAWD_ROSTER）"
          />

          {/* 上排：2D 全员 */}
          {(["2d", "3d"] as const).map((mode) => (
            <div
              key={mode}
              style={{
                flex: 1,
                backgroundColor: PANEL_BG,
                border: `1.5px solid ${
                  mode === "2d"
                    ? "rgba(255, 200, 61, 0.28)"
                    : "rgba(62, 214, 197, 0.28)"
                }`,
                borderRadius: 14,
                padding: "12px 18px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontFamily: TERMINAL_MONO_FONT,
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                <span
                  style={{
                    color:
                      mode === "2d" ? POP_PALETTE.yellow : POP_PALETTE.mint,
                  }}
                >
                  {mode === "2d"
                    ? "▸ 2D VECTOR MODE (TryMeVerse1MV)"
                    : "▸ 3D CUBOID MODE (TryMeVerse1MV-3D)"}
                </span>
                <span style={{ fontSize: 11, color: "#94A3B8" }}>
                  Main width=310 · Mini width=148 · Shared Hats & Badges
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1.25fr 1fr 1fr 1fr 1fr",
                  gap: 12,
                  alignItems: "end",
                  flex: 1,
                  paddingTop: 6,
                }}
              >
                {/* 主角 */}
                <div
                  style={{
                    backgroundColor: CARD_BG,
                    border: `1.5px solid rgba(216, 119, 87, 0.45)`,
                    borderRadius: 10,
                    padding: "10px 8px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 12,
                      fontWeight: 800,
                      color: CLAWD_TERRACOTTA,
                    }}
                  >
                    MAIN CLAWD
                  </div>
                  <Clawd
                    renderMode={mode}
                    width={165}
                    action="idle"
                    eyes="happy"
                    agentBadge={POP_PALETTE.shoutRed}
                    sideTurn={mode === "3d" ? demoSideTurn : undefined}
                    pitch={mode === "3d" ? 0.16 : undefined}
                  />
                  <div
                    style={{
                      fontFamily: CN_SANS_FONT,
                      fontSize: 10.5,
                      color: "#CBD5E1",
                    }}
                  >
                    全曲唯一连续主角 · 终局朱红工牌
                  </div>
                </div>

                {/* 4 只常驻小 Clawd */}
                {MINI_CLAWD_ROSTER.map((member, idx) => {
                  const info = CAST_DESCRIPTIONS[member.id];
                  return (
                    <div
                      key={`${mode}-${member.id}`}
                      style={{
                        backgroundColor: CARD_BG,
                        border: `1px solid ${CARD_BORDER}`,
                        borderRadius: 10,
                        padding: "10px 8px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                        height: "100%",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: TERMINAL_MONO_FONT,
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: member.badgeColor,
                        }}
                      >
                        {info.name}
                      </div>
                      <Clawd
                        renderMode={mode}
                        width={126}
                        action={idx % 2 === 0 ? "nod" : "bounce"}
                        eyes={idx === 2 ? "hopeful" : "normal"}
                        agentHat={member.hat}
                        agentBadge={member.badgeColor}
                        sideTurn={
                          mode === "3d"
                            ? (idx < 2 ? 0.45 : -0.45) + demoSideTurn * 0.35
                            : undefined
                        }
                        pitch={mode === "3d" ? 0.16 : undefined}
                      />
                      <div
                        style={{
                          fontFamily: CN_SANS_FONT,
                          fontSize: 10.5,
                          color: "#94A3B8",
                          textAlign: "center",
                        }}
                      >
                        {info.role}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}

      {pageIndex === 2 && (
        <>
          <PageHeader
            pageIndex={2}
            title="MV WEARABLES, HELD PROPS & SIGNATURE POSES · 2D / 3D SIDE-BY-SIDE"
            subtitle="全曲 8 组核心角色穿戴道具与肢体动作在 2D 与 3D 两种身体框架下的实时同屏展示"
          />

          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(2, minmax(0, 1fr))",
              gap: 12,
            }}
          >
            {signatureCards.map((card) => (
              <div
                key={card.tag}
                style={{
                  backgroundColor: CARD_BG,
                  border: `1.5px solid ${CARD_BORDER}`,
                  borderRadius: 12,
                  padding: "10px 12px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  minHeight: 0,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontFamily: TERMINAL_MONO_FONT,
                      fontSize: 10,
                      fontWeight: 800,
                      backgroundColor: CLAWD_TERRACOTTA,
                      color: "#12111A",
                      padding: "1px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {card.tag}
                  </span>
                  <span
                    style={{
                      fontFamily: CN_SANS_FONT,
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: POP_PALETTE.cream,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {card.title}
                  </span>
                </div>

                {/* 2D (左) × 3D (右) 并排实演 */}
                <div
                  style={{
                    flex: 1,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 6,
                    alignItems: "center",
                    justifyItems: "center",
                    margin: "4px 0",
                    backgroundColor: "#14131E",
                    borderRadius: 8,
                    border: "1px solid rgba(255, 240, 208, 0.07)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Clawd renderMode="2d" width={116} {...card.props} />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Clawd renderMode="3d" width={116} {...card.props} />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-around",
                    fontFamily: TERMINAL_MONO_FONT,
                    fontSize: 10,
                    color: "#94A3B8",
                  }}
                >
                  <span style={{ color: POP_PALETTE.yellow }}>2D</span>
                  <span style={{ color: POP_PALETTE.mint }}>3D</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

const ClawdOverviewShowcaseOutput = withOutputCanvas(ClawdOverviewShowcase);

export const ClawdOverviewComposition: React.FC = () => {
  return (
    <Composition
      id="ClawdOverview"
      component={ClawdOverviewShowcaseOutput}
      durationInFrames={CLAWD_OVERVIEW_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
