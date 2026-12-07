import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Clawd } from "../components/clawd/Clawd";
import {
  LyricTerminal,
  NoteHighway,
  RhythmPopups,
  Spotlight,
  StageDeck,
  StageTrapdoor,
} from "../components/environment";
import { withOutputCanvas } from "../components/OutputCanvas";
import {
  Chorus2RiemannPerformance,
  ChorusActivitiesPerformance,
  ChorusCoworkPerformance,
  ChorusNeedBoxPerformance,
  ChorusShowcasePerformance,
  ExitTerminalPerformance,
  FINALE_SPOT_NARROW_START_SEC,
  FinalChorusPerformance,
  IntroSpotlightPerformance,
  PlayTrumpetPerformance,
  ReadBookPerformance,
  resolveVerse1ClawdPerformance,
  RiemannResearchPerformance,
  SpeakLanguagesPerformance,
  ThinkSuperstarPerformance,
  VERSE1_BASS_IN_SEC,
  VERSE1_HIGHWAY_CLOSE_SEC,
  Verse2BandAccompanimentPerformance,
  Verse2MottoPerformance,
  Verse2PrinciplesPerformance,
  Verse2StarryPredictPerformance,
  Verse2TopDreamGoalPerformance,
  type Verse1ClawdPerformanceState,
} from "../performances";
import { ensureMvFontsLoaded } from "../styles/fonts";
import {
  CLAWD_TERRACOTTA,
  CN_SANS_FONT,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../styles/palette";
import {
  INTRO_KEYBOARD_GRID_LINES,
  INTRO_KEYBOARD_NOTES,
} from "../timeline/rhythm-timing";
import {
  beatPosition,
  FINAL_CHORUS_SKIP_SEC,
  finalChorusAudioEdit,
  rhythmMotion,
  VERSE1_RHYTHM,
  type ClawdRhythmMotion,
} from "../timeline/verse1";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";

const CHAPTER_DURATION_SEC = 4;
const TOTAL_CHAPTERS = 6;
export const MV_ELEMENTS_SHOWCASE_FRAMES =
  CHAPTER_DURATION_SEC * TOTAL_CHAPTERS * VIDEO_FPS; // 1440 frames (24s @ 60fps)

const PANEL_BG = "#191724";
const CARD_BG = "#211F2F";
const CARD_BORDER = "rgba(255, 240, 208, 0.14)";

const CHAPTER_TABS = [
  "01 视觉基调与舞台",
  "02 Act I · Verse 1",
  "03 Act II · Chorus 1",
  "04 Act III · Verse 2",
  "05 Act IV · 黎曼研究",
  "06 Act V · 终局简历",
] as const;

const PALETTE_SWATCHES = [
  { name: "Clawd", hex: CLAWD_TERRACOTTA, role: "角色专属陶土橙" },
  { name: "Ink", hex: POP_PALETTE.ink, role: "茄紫深墨粗描边" },
  { name: "Cream", hex: POP_PALETTE.cream, role: "暖奶油贴纸内边" },
  { name: "Yellow", hex: POP_PALETTE.yellow, role: "蛋黄波普强调" },
  { name: "Pink", hex: POP_PALETTE.pink, role: "泡泡糖粉波普" },
  { name: "Mint", hex: POP_PALETTE.mint, role: "薄荷汽水青" },
  { name: "Lime", hex: POP_PALETTE.lime, role: "青柠终端通过" },
  { name: "Shout", hex: POP_PALETTE.shoutRed, role: "稀缺喊叫 / 印章红" },
] as const;

interface StageSampleContext {
  sec: number;
  audioSec: number;
  musicFrame: number;
  fps: number;
  beatPos: number;
  rhythm: ClawdRhythmMotion | undefined;
  state: Verse1ClawdPerformanceState;
}

function sampleStageContext(sec: number, fps: number): StageSampleContext {
  const musicFrame = Math.round(sec * fps);
  const authoredFrame = (musicFrame * VERSE1_RHYTHM.fps) / fps;
  const { cutFrame } = finalChorusAudioEdit(fps);
  const audioSec = sec + (musicFrame >= cutFrame ? FINAL_CHORUS_SKIP_SEC : 0);
  const beatPos =
    sec >= 0
      ? beatPosition(audioSec * VERSE1_RHYTHM.fps, VERSE1_RHYTHM.beatFrames)
      : 0;
  const rhythm = sec >= 0 ? rhythmMotion(audioSec, beatPos) : undefined;
  const state = resolveVerse1ClawdPerformance(sec, authoredFrame, rhythm);
  return { sec, audioSec, musicFrame, fps, beatPos, rhythm, state };
}

/**
 * 将真实 1280×720 MV 舞台按等比缩放渲染进卡片预览视口：
 * 直接复用主 MV 的真实场景组件与唯一 Clawd 编排，保证展示画面与成片 100% 同源。
 */
const MiniStageViewport: React.FC<{
  sec: number;
  width: number;
  showSpotlight?: boolean;
  showTerminal?: boolean;
  renderContent: (ctx: StageSampleContext) => React.ReactNode;
}> = ({
  sec,
  width,
  showSpotlight = true,
  showTerminal = true,
  renderContent,
}) => {
  const { fps } = useVideoConfig();
  const ctx = sampleStageContext(sec, fps);
  const { placement, actor, spotlight, trapdoor } = ctx.state;
  const scale = width / 1280;
  const height = Math.round(720 * scale);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        borderRadius: 8,
        border: "1px solid rgba(255, 240, 208, 0.14)",
        backgroundColor: "#0B0B11",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 1280,
          height: 720,
          position: "absolute",
          top: 0,
          left: 0,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          background:
            "radial-gradient(circle at 50% 44%, #1E1C2A 0%, #12111A 68%, #0B0B11 100%)",
          overflow: "hidden",
        }}
      >
        <StageDeck clawdStageX={placement.x} />
        {showTerminal && (
          <LyricTerminal
            frame={ctx.musicFrame}
            fps={fps}
            beatPos={ctx.beatPos}
            showZh={false}
          />
        )}
        <AbsoluteFill style={{ zIndex: 4, pointerEvents: "none" }}>
          <StageTrapdoor
            x={trapdoor.x}
            open={trapdoor.open}
            sinceEnter={trapdoor.sinceEnter}
          />
        </AbsoluteFill>
        {showSpotlight && <Spotlight layer="floor" {...spotlight} />}

        {renderContent(ctx)}

        <AbsoluteFill
          style={{
            zIndex: placement.zIndex,
            clipPath: placement.clipPath,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 162,
              transform: `translateX(-50%) translateX(${placement.x}px) translateY(${placement.y}px) rotate(${placement.rotateDeg ?? 0}deg) scale(${placement.scale})`,
              transformOrigin: "bottom center",
              opacity: placement.opacity,
            }}
          >
            <Clawd
              renderMode="2d"
              width={310}
              pose={actor.pose}
              action={actor.action}
              actionProgress={actor.actionProgress}
              eyes={actor.eyes}
              mouth="none"
              outfit="none"
              prop={actor.prop}
              glassesProgress={actor.glassesProgress}
              bookProgress={actor.bookProgress}
              trumpetProgress={actor.trumpetProgress}
              keyboardState={actor.keyboardState}
              beatPulse={actor.beatPulse}
              rhythm={ctx.rhythm}
              lookOffset={actor.lookOffset}
              overheatLevel={actor.overheatLevel}
              chestTie={actor.chestTie}
              pointerStick={actor.pointerStick}
              loupe={actor.loupe}
              agentBadge={actor.agentBadge}
            />
          </div>
        </AbsoluteFill>

        {showSpotlight && (
          <AbsoluteFill
            style={{
              zIndex: sec >= FINALE_SPOT_NARROW_START_SEC ? 12 : 6,
              pointerEvents: "none",
            }}
          >
            <Spotlight layer="air" {...spotlight} />
          </AbsoluteFill>
        )}
      </div>
    </div>
  );
};

interface CompactElementCardProps {
  tag: string;
  accent: string;
  title: string;
  modulePath: string;
  sec: number;
  viewportWidth: number;
  renderContent: (ctx: StageSampleContext) => React.ReactNode;
}

const CompactElementCard: React.FC<CompactElementCardProps> = ({
  tag,
  accent,
  title,
  modulePath,
  sec,
  viewportWidth,
  renderContent,
}) => (
  <div
    style={{
      backgroundColor: CARD_BG,
      border: `1.5px solid ${CARD_BORDER}`,
      borderRadius: 12,
      padding: "8px 10px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      alignItems: "center",
      minHeight: 0,
    }}
  >
    <div
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
        <span
          style={{
            fontFamily: TERMINAL_MONO_FONT,
            fontSize: 10,
            fontWeight: 800,
            backgroundColor: accent,
            color: "#12111A",
            padding: "1px 6px",
            borderRadius: 4,
            flexShrink: 0,
          }}
        >
          {tag}
        </span>
        <span
          style={{
            fontFamily: CN_SANS_FONT,
            fontSize: 12,
            fontWeight: 700,
            color: POP_PALETTE.cream,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </span>
      </div>
      <span
        style={{
          fontFamily: TERMINAL_MONO_FONT,
          fontSize: 10,
          color: "#94A3B8",
          flexShrink: 0,
        }}
      >
        {sec.toFixed(1)}s
      </span>
    </div>

    <MiniStageViewport
      sec={sec}
      width={viewportWidth}
      renderContent={renderContent}
    />

    <div
      style={{
        width: "100%",
        fontFamily: TERMINAL_MONO_FONT,
        fontSize: 9.5,
        color: "#94A3B8",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {modulePath}
    </div>
  </div>
);

interface WideElementCardProps {
  tag: string;
  accent: string;
  title: string;
  description: string;
  highlights: readonly string[];
  modulePath: string;
  sec: number;
  renderContent: (ctx: StageSampleContext) => React.ReactNode;
}

const WideElementCard: React.FC<WideElementCardProps> = ({
  tag,
  accent,
  title,
  description,
  highlights,
  modulePath,
  sec,
  renderContent,
}) => (
  <div
    style={{
      backgroundColor: CARD_BG,
      border: `1.5px solid ${CARD_BORDER}`,
      borderRadius: 12,
      padding: "10px 12px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      gap: 8,
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            fontFamily: TERMINAL_MONO_FONT,
            fontSize: 10.5,
            fontWeight: 800,
            backgroundColor: accent,
            color: "#12111A",
            padding: "2px 7px",
            borderRadius: 4,
          }}
        >
          {tag}
        </span>
        <span
          style={{
            fontFamily: CN_SANS_FONT,
            fontSize: 13.5,
            fontWeight: 800,
            color: POP_PALETTE.cream,
          }}
        >
          {title}
        </span>
      </div>
      <span
        style={{
          fontFamily: TERMINAL_MONO_FONT,
          fontSize: 10.5,
          color: "#94A3B8",
        }}
      >
        t = {sec.toFixed(2)}s
      </span>
    </div>

    <div
      style={{
        flex: 1,
        display: "flex",
        gap: 12,
        alignItems: "center",
        minHeight: 0,
      }}
    >
      <MiniStageViewport
        sec={sec}
        width={408}
        renderContent={renderContent}
      />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "2px 0",
        }}
      >
        <div
          style={{
            fontFamily: CN_SANS_FONT,
            fontSize: 11.5,
            lineHeight: 1.5,
            color: "#CBD5E1",
          }}
        >
          {description}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {highlights.map((h) => (
            <div
              key={h}
              style={{
                fontFamily: CN_SANS_FONT,
                fontSize: 10.5,
                color: POP_PALETTE.cream,
                backgroundColor: "rgba(255, 240, 208, 0.06)",
                borderLeft: `3px solid ${accent}`,
                padding: "3px 7px",
                borderRadius: "0 4px 4px 0",
              }}
            >
              {h}
            </div>
          ))}
        </div>
        <div
          style={{
            fontFamily: TERMINAL_MONO_FONT,
            fontSize: 9.5,
            color: "#64748B",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {modulePath}
        </div>
      </div>
    </div>
  </div>
);

/**
 * MV 全片视觉元素设计展示（24 秒 @ 60fps，6 章 × 4 秒）：
 * 按全曲推进顺序集中展示「波普漫画 × 极客终端」双视觉系统、汽水糖果色板、
 * 舞台基础设施与 Act I–V 的全部标志性原创道具与舞台表演元素。
 */
export const MVElementsShowcase: React.FC = () => {
  void ensureMvFontsLoaded();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const chapterIndex = Math.min(
    TOTAL_CHAPTERS - 1,
    Math.floor(sec / CHAPTER_DURATION_SEC),
  );
  const localSec = sec - chapterIndex * CHAPTER_DURATION_SEC;
  const t = localSec / CHAPTER_DURATION_SEC;

  const lerpSec = (a: number, b: number) => interpolate(t, [0, 1], [a, b]);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 44%, #1E1C2A 0%, #12111A 68%, #0B0B11 100%)",
        padding: "18px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        color: "#F8FAFC",
      }}
    >
      {/* 顶栏与 6 章节指示器 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 16px",
          backgroundColor: PANEL_BG,
          border: `1.5px solid ${CARD_BORDER}`,
          borderRadius: 12,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: TERMINAL_MONO_FONT,
              fontSize: 16.5,
              fontWeight: 800,
              color: POP_PALETTE.cream,
              letterSpacing: 0.3,
            }}
          >
            TRY ME MV · VISUAL ELEMENTS DESIGN SHOWCASE
          </div>
          <div
            style={{
              fontFamily: CN_SANS_FONT,
              fontSize: 11.5,
              color: "#94A3B8",
              marginTop: 2,
            }}
          >
            全片核心舞台元件、原创波普道具与终端组件实时渲染总览（100% 复用成片源码）
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {CHAPTER_TABS.map((label, idx) => (
            <div
              key={label}
              style={{
                fontFamily: CN_SANS_FONT,
                fontSize: 10.5,
                fontWeight: 700,
                padding: "4px 8px",
                borderRadius: 6,
                backgroundColor:
                  idx === chapterIndex
                    ? CLAWD_TERRACOTTA
                    : "rgba(255, 240, 208, 0.06)",
                color: idx === chapterIndex ? "#12111A" : "#94A3B8",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Chapter 1: 视觉系统、汽水糖果色板与舞台基础设施 */}
      {chapterIndex === 0 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "372px 1fr",
            gap: 14,
          }}
        >
          {/* 左栏：双视觉语言 + 色板 + 字体 */}
          <div
            style={{
              backgroundColor: PANEL_BG,
              border: `1.5px solid ${CARD_BORDER}`,
              borderRadius: 12,
              padding: "14px 16px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: TERMINAL_MONO_FONT,
                  fontSize: 12.5,
                  fontWeight: 800,
                  color: POP_PALETTE.yellow,
                  marginBottom: 6,
                }}
              >
                DUAL VISUAL LANGUAGE
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  fontFamily: CN_SANS_FONT,
                  fontSize: 11,
                  lineHeight: 1.48,
                  color: "#CBD5E1",
                }}
              >
                <div
                  style={{
                    backgroundColor: CARD_BG,
                    borderLeft: `3px solid ${POP_PALETTE.pink}`,
                    padding: "6px 9px",
                    borderRadius: "0 6px 6px 0",
                  }}
                >
                  <strong style={{ color: POP_PALETTE.cream }}>
                    波普漫画 × 塑料玩具
                  </strong>
                  ：茄紫深墨粗描边 + 暖奶油贴纸边 + 硬投影，Snap-Lock 弹性过冲锁死。
                </div>
                <div
                  style={{
                    backgroundColor: CARD_BG,
                    borderLeft: `3px solid ${POP_PALETTE.mint}`,
                    padding: "6px 9px",
                    borderRadius: "0 6px 6px 0",
                  }}
                >
                  <strong style={{ color: POP_PALETTE.cream }}>
                    扁平极客终端舞台
                  </strong>
                  ：深靛黑舞台底、底部 stdout 歌词终端与等宽 HUD，无描边、克制稳定。
                </div>
              </div>
            </div>

            <div>
              <div
                style={{
                  fontFamily: TERMINAL_MONO_FONT,
                  fontSize: 12,
                  fontWeight: 800,
                  color: POP_PALETTE.mint,
                  marginBottom: 6,
                }}
              >
                CANDY SODA PALETTE (palette.ts)
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 6,
                }}
              >
                {PALETTE_SWATCHES.map((s) => (
                  <div
                    key={s.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      backgroundColor: CARD_BG,
                      padding: "5px 7px",
                      borderRadius: 6,
                      border: "1px solid rgba(255, 240, 208, 0.08)",
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 5,
                        backgroundColor: s.hex,
                        border: "1.5px solid rgba(255, 240, 208, 0.28)",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontFamily: TERMINAL_MONO_FONT,
                          fontSize: 10,
                          fontWeight: 800,
                          color: POP_PALETTE.cream,
                        }}
                      >
                        {s.name} · {s.hex}
                      </div>
                      <div
                        style={{
                          fontFamily: CN_SANS_FONT,
                          fontSize: 9.5,
                          color: "#94A3B8",
                        }}
                      >
                        {s.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#13121C",
                borderRadius: 8,
                padding: "8px 10px",
                border: "1px solid rgba(255, 240, 208, 0.08)",
                fontFamily: TERMINAL_MONO_FONT,
                fontSize: 10.5,
                color: "#CBD5E1",
              }}
            >
              <div>
                Spec: <strong style={{ color: POP_PALETTE.yellow }}>2560×1440 (2K) · 60 FPS</strong>
              </div>
              <div style={{ marginTop: 3, color: "#94A3B8" }}>
                Bundled Font: LXGW Neo XiHei (SIL OFL 1.1)
              </div>
            </div>
          </div>

          {/* 右栏：4 项核心舞台基础设施 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 12,
              minHeight: 0,
            }}
          >
            <CompactElementCard
              tag="STAGE · 01"
              accent={CLAWD_TERRACOTTA}
              title="4 轨音游下落谱面 · NoteHighway"
              modulePath="components/environment/NoteHighway.tsx"
              sec={lerpSec(10.0, 13.6)}
              viewportWidth={388}
              renderContent={(ctx) => (
                <NoteHighway
                  sec={ctx.sec}
                  notes={INTRO_KEYBOARD_NOTES}
                  gridLines={INTRO_KEYBOARD_GRID_LINES}
                  openSec={0}
                  levelUpSec={VERSE1_BASS_IN_SEC}
                  closeSec={VERSE1_HIGHWAY_CLOSE_SEC}
                />
              )}
            />
            <CompactElementCard
              tag="STAGE · 02"
              accent={POP_PALETTE.yellow}
              title="追光光束 & 台面小洞 · Spotlight / Trapdoor"
              modulePath="components/environment/Spotlight.tsx + StageTrapdoor.tsx"
              sec={lerpSec(34.65, 35.75)}
              viewportWidth={388}
              renderContent={() => null}
            />
            <CompactElementCard
              tag="STAGE · 03"
              accent={POP_PALETTE.lime}
              title="底部歌词终端 & CLI 召唤 · LyricTerminal"
              modulePath="components/environment/LyricTerminal.tsx + TerminalSummon.tsx"
              sec={lerpSec(36.85, 38.25)}
              viewportWidth={388}
              renderContent={(ctx) => <ExitTerminalPerformance sec={ctx.sec} />}
            />
            <CompactElementCard
              tag="STAGE · 04"
              accent={POP_PALETTE.mint}
              title="全曲四声部打击乐弹出 · RhythmPopups (952 hits)"
              modulePath="components/environment/RhythmPopups.tsx"
              sec={lerpSec(65.3, 67.3)}
              viewportWidth={388}
              renderContent={(ctx) => (
                <>
                  <RhythmPopups sec={ctx.audioSec} />
                  <ChorusNeedBoxPerformance sec={ctx.sec} />
                </>
              )}
            />
          </div>
        </div>
      )}

      {/* Chapter 2: Act I — Verse 1 道具与舞台元件 (3×2) */}
      {chapterIndex === 1 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(2, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          <CompactElementCard
            tag="L002"
            accent={POP_PALETTE.mint}
            title="Prompt 提问气泡 & 鹈鹕骑车梗"
            modulePath="components/environment/PromptAndSwissKnife.tsx"
            sec={lerpSec(24.7, 26.6)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <>
                <IntroSpotlightPerformance
                  sec={ctx.sec}
                  clawdX={ctx.state.placement.x}
                  layer="behind"
                />
                <IntroSpotlightPerformance
                  sec={ctx.sec}
                  clawdX={ctx.state.placement.x}
                  layer="front"
                />
              </>
            )}
          />
          <CompactElementCard
            tag="L003–L004"
            accent={POP_PALETTE.pink}
            title="「得意な ↘」与 6 支金属折臂工具开屏"
            modulePath="components/environment/PromptAndSwissKnife.tsx"
            sec={lerpSec(31.8, 33.7)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <>
                <IntroSpotlightPerformance
                  sec={ctx.sec}
                  clawdX={ctx.state.placement.x}
                  layer="behind"
                />
                <IntroSpotlightPerformance
                  sec={ctx.sec}
                  clawdX={ctx.state.placement.x}
                  layer="front"
                />
              </>
            )}
          />
          <CompactElementCard
            tag="L006"
            accent={POP_PALETTE.lime}
            title="365 日 GitHub 绿格热力图"
            modulePath="components/environment/GithubHeatmapCard.tsx"
            sec={lerpSec(38.7, 40.3)}
            viewportWidth={378}
            renderContent={(ctx) => <ExitTerminalPerformance sec={ctx.sec} />}
          />
          <CompactElementCard
            tag="L007–L008"
            accent={POP_PALETTE.mint}
            title="四语同屏漫画气泡 & 双侧听众共鸣"
            modulePath="components/environment/MultilangBubble.tsx"
            sec={lerpSec(41.5, 44.2)}
            viewportWidth={378}
            renderContent={(ctx) => <SpeakLanguagesPerformance sec={ctx.sec} />}
          />
          <CompactElementCard
            tag="L009–L010"
            accent={POP_PALETTE.yellow}
            title="预训练参数矩阵、3D 书本与能力奖章"
            modulePath="components/environment/PretrainField.tsx + BookProp.tsx"
            sec={lerpSec(46.0, 48.8)}
            viewportWidth={378}
            renderContent={(ctx) => <ReadBookPerformance sec={ctx.sec} />}
          />
          <CompactElementCard
            tag="L011–L065"
            accent={POP_PALETTE.shoutRed}
            title="小号指令谱带、4 枚工具贴纸与「ほら！」"
            modulePath="components/environment/TrumpetMagicStage.tsx + HoraCallout.tsx"
            sec={lerpSec(51.4, 53.5)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <PlayTrumpetPerformance
                sec={ctx.sec}
                clawdX={ctx.state.placement.x}
                trumpetProgress={ctx.state.actor.trumpetProgress ?? 0}
                beatPulse={ctx.rhythm?.pulse ?? 0}
              />
            )}
          />
        </div>
      )}

      {/* Chapter 3: Act II — Pre-Chorus 1 & Chorus 1 (3×2) */}
      {chapterIndex === 2 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(2, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          <CompactElementCard
            tag="L013–L014"
            accent={POP_PALETTE.yellow}
            title="Spinner Verbs 过热温度计 & Superstar 礼炮"
            modulePath="components/environment/ThinkingBubbles.tsx + SuperstarSignAndConfetti.tsx"
            sec={lerpSec(59.3, 61.9)}
            viewportWidth={378}
            renderContent={(ctx) => <ThinkSuperstarPerformance sec={ctx.sec} />}
          />
          <CompactElementCard
            tag="L016"
            accent={POP_PALETTE.mint}
            title="波普魔术礼盒开盖跃出 </> · 灯泡 · 音符"
            modulePath="components/environment/ChorusGiftBox.tsx"
            sec={lerpSec(65.8, 66.9)}
            viewportWidth={378}
            renderContent={(ctx) => <ChorusNeedBoxPerformance sec={ctx.sec} />}
          />
          <CompactElementCard
            tag="L017"
            accent={POP_PALETTE.lime}
            title="Git 文档狂滚 & Claude Desktop Cowork"
            modulePath="components/environment/ChorusCoworkStage.tsx"
            sec={lerpSec(68.4, 71.1)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <ChorusCoworkPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <CompactElementCard
            tag="L019–L020"
            accent={CLAWD_TERRACOTTA}
            title="斜杠命令菜单 /anything & activities.md"
            modulePath="performances/ChorusActivities.tsx"
            sec={lerpSec(75.5, 79.4)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <ChorusActivitiesPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <CompactElementCard
            tag="L021"
            accent={POP_PALETTE.shoutRed}
            title="Claudius 售货机 & 74 W 实心钨块商战梗"
            modulePath="performances/ChorusShowcase.tsx"
            sec={lerpSec(81.1, 82.6)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <ChorusShowcasePerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <CompactElementCard
            tag="L022–L023"
            accent={POP_PALETTE.pink}
            title="Claude Plays DDR 跳舞机 & /team 派对审批"
            modulePath="performances/ChorusShowcase.tsx"
            sec={lerpSec(84.2, 88.6)}
            viewportWidth={378}
            renderContent={(ctx) => (
              <ChorusShowcasePerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
        </div>
      )}

      {/* Chapter 4: Act III — Verse 2 (2×2 展板) */}
      {chapterIndex === 3 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 14,
          }}
        >
          <WideElementCard
            tag="L024–L027"
            accent={POP_PALETTE.yellow}
            title="课堂吊黑板 & Decoder-Only Softmax 预测条"
            description="四只小 Clawd 坐背后小板凳听课，主角系上商务领带持教鞭授课，并用自回归概率分布将 predictable (99.4%) 拍入空槽。"
            highlights={[
              "HangingRig 顶棚双绳垂吊手绘黑板",
              "TerminalCard 概率条 + Snap-Lock 落槽",
              "MiniBackStool 常驻 4 小分身课堂坐姿",
            ]}
            modulePath="performances/Verse2StarryPredict.tsx"
            sec={lerpSec(103.8, 107.2)}
            renderContent={(ctx) => (
              <Verse2StarryPredictPerformance
                sec={ctx.sec}
                rhythm={ctx.rhythm}
              />
            )}
          />
          <WideElementCard
            tag="L028–L029"
            accent={POP_PALETTE.mint}
            title="安全拒绝 & Claude's Constitution 原则翻转卡"
            description="秒拒 rm -rf / 等危险命令后，卡片原地翻转展示安全、伦理、准则、有用四层价值优先级。"
            highlights={[
              "双面 3D 翻转扁平终端原则卡",
              "4 层优先级顺序高亮展开",
              "外侧乐手持续伴奏无缝联动",
            ]}
            modulePath="performances/Verse2Principles.tsx"
            sec={lerpSec(109.1, 112.1)}
            renderContent={(ctx) => (
              <>
                <Verse2BandAccompanimentPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                />
                <Verse2PrinciplesPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
              </>
            )}
          />
          <WideElementCard
            tag="L030–L031"
            accent={POP_PALETTE.yellow}
            title="舞台减法留白 · 波普上升箭头 & MOTTO ✓"
            description="在密集信息后主动留白，仅用手绘上升趋势箭头与印章式 MOTTO ✓ 突出呼吸感与乐手眼神互动。"
            highlights={[
              "单焦点减法留白节奏控制",
              "变宽手绘漫画箭头路径生长",
              "MOTTO ✓ 盖章弹跳 + 乐手互动",
            ]}
            modulePath="performances/Verse2Motto.tsx"
            sec={lerpSec(114.2, 116.5)}
            renderContent={(ctx) => (
              <>
                <Verse2BandAccompanimentPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                />
                <Verse2MottoPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
              </>
            )}
          />
          <WideElementCard
            tag="L032–L034"
            accent={POP_PALETTE.pink}
            title="冲顶皇冠、梦想纸片台阶 & Rate Limit 急刹"
            description="性能爬坡戴冠、记忆纸片叠成台阶仰望星光（埋下 Dreaming 伏笔），随后 /goal --no-stop 冲刺被限额弹窗急刹自嘲。"
            highlights={[
              "皇冠冲顶与纸片拼阶双重隐喻",
              "积分步频连续加速跑动动画",
              "Rate Limit 终端急刹喜剧反转",
            ]}
            modulePath="performances/Verse2TopDreamGoal.tsx"
            sec={lerpSec(121.6, 125.1)}
            renderContent={(ctx) => (
              <>
                <Verse2BandAccompanimentPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                />
                <Verse2TopDreamGoalPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                />
              </>
            )}
          />
        </div>
      )}

      {/* Chapter 5: Act IV — Chorus 2 & 黎曼猜想研究台阶主线 (2×2 展板) */}
      {chapterIndex === 4 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 14,
          }}
        >
          <WideElementCard
            tag="L035–L037"
            accent={CLAWD_TERRACOTTA}
            title="超大 TRY ME! 广告牌 & Levent 黎曼接单"
            description="两只小分身吃力举起巨型波普广告牌，Levent 终端敲下 /goal Prove the Riemann Hypothesis (RH)，全员震惊砸牌。"
            highlights={[
              "真实地板旋转抬起与砸倒物理反弹",
              "Levent 终端消息卡（内置无图 SVG 兜底）",
              "主角震惊 → 两侧延迟松手喜剧节拍",
            ]}
            modulePath="performances/Chorus2Riemann.tsx"
            sec={lerpSec(130.9, 133.2)}
            renderContent={(ctx) => (
              <>
                <Verse2BandAccompanimentPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                />
                <Chorus2RiemannPerformance
                  sec={ctx.sec}
                  rhythm={ctx.rhythm}
                  showZh={false}
                />
              </>
            )}
          />
          <WideElementCard
            tag="L041–L042"
            accent={POP_PALETTE.yellow}
            title="证明即台阶 · 提箱底座 & 助手撕草稿叠砖"
            description="热身素数提箱压扁为第 0 级底座，两位助手埋头推导并把厚草稿砖从左右塞进主角脚下，化抽象证明为肉眼可见的台阶。"
            highlights={[
              "STAIR_BLOCKS 角色站位与台阶渲染同源",
              "外侧 E014 小键盘 + 8-bit 合成器双声部",
              "厚草稿纸砖逐级托起主角攀登",
            ]}
            modulePath="performances/riemann/props-staircase.tsx"
            sec={lerpSec(145.6, 147.8)}
            renderContent={(ctx) => (
              <RiemannResearchPerformance
                sec={ctx.sec}
                rhythm={ctx.rhythm}
                showZh={false}
              />
            )}
          />
          <WideElementCard
            tag="L043–L046"
            accent={POP_PALETTE.mint}
            title="Agent Dreams 休息平台、m ≍ √x 路牌 & Θ 升阶"
            description="台阶展开为休息平台让主角小憩整理研究线索，收到 Levent 提示后立起矢量根号路牌 m ≍ √x 并接力叠加 Θ₁–Θ₅ 模块。"
            highlights={[
              "Dreaming 记忆碎片重排（区分于预训练）",
              "手绘括线矢量根号 m ≍ √x 路牌",
              "Θ 模块逐级叠放 + 眼神示意轻放笑点",
            ]}
            modulePath="performances/riemann/props-dreaming.tsx + props-staircase.tsx"
            sec={lerpSec(153.6, 156.9)}
            renderContent={(ctx) => (
              <RiemannResearchPerformance
                sec={ctx.sec}
                rhythm={ctx.rhythm}
                showZh={false}
              />
            )}
          />
          <WideElementCard
            tag="L047–L050"
            accent={POP_PALETTE.lime}
            title="临界线 Re(s)=½ 零点星光 · Lean 4 三锁 & ∎"
            description="右侧亮起按真实零点间距排列的 Re(s)=½ 星列，顶棚 Lean 4 验证门依次解开 statement / axioms / kernels 三把锁，深墨 ∎ 落为最后一级。"
            highlights={[
              "前 10 个非平凡零点真实比例星光列",
              "公式 Spinner 汇入 Lean 4 三锁校验门",
              "深墨 ∎ Q.E.D. 落块 + Levent 气泡点赞",
            ]}
            modulePath="performances/riemann/props-act3.tsx + props-staircase.tsx"
            sec={lerpSec(166.5, 169.8)}
            renderContent={(ctx) => (
              <RiemannResearchPerformance
                sec={ctx.sec}
                rhythm={ctx.rhythm}
                showZh={false}
              />
            )}
          />
        </div>
      )}

      {/* Chapter 6: Act V — 终局副歌、简历收束与谢幕 (2×2 展板) */}
      {chapterIndex === 5 && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: 14,
          }}
        >
          <WideElementCard
            tag="L051–L054"
            accent={POP_PALETTE.yellow}
            title="终局礼炮烟花 & 三幕战绩卡错落垂降"
            description="礼炮烟花绽放后，依次垂降核心工具、团队安全、黎曼证明三张微缩战绩卡，错落倾角悬挂在舞台上方。"
            highlights={[
              "回溯全片三幕核心视觉意象的微缩卡片",
              "错落高度与倾角打破呆板横排",
              "全员 4+1 乐队返场齐聚台面",
            ]}
            modulePath="performances/FinalChorus.tsx"
            sec={lerpSec(175.0, 178.0)}
            renderContent={(ctx) => (
              <FinalChorusPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <WideElementCard
            tag="L061"
            accent={POP_PALETTE.mint}
            title="全员视线扫过 · 卡片逐张弹跳回应"
            description="主角与小分身视线依次掠过三张战绩卡，对应卡片实时轻弹并触发内部热力图扫亮、人浪与 Q.E.D. 闪星。"
            highlights={[
              "角色 lookOffset 与卡片微动画严格同步",
              "三张卡片随后飞向中央堆叠成册",
              "自然串联「战绩展示 → 求职简历」叙事",
            ]}
            modulePath="performances/FinalChorus.tsx"
            sec={lerpSec(182.0, 183.6)}
            renderContent={(ctx) => (
              <FinalChorusPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <WideElementCard
            tag="L062–L063"
            accent={POP_PALETTE.shoutRed}
            title="RÉSUMÉ 简历封面 & 朱红 TRY ME! 印章"
            description="三卡合体钉上含 Clawd 证件照的 RÉSUMÉ 封面，终端光标打出 POSITION: ANY ROLE，并在 Try me! 强拍盖下朱红印章。"
            highlights={[
              "全段唯一朱红重音留给 TRY ME! 印章",
              "终端打字与漫画放射线双视觉语言融合",
              "严丝合缝卡在终局副歌爆发帧",
            ]}
            modulePath="performances/FinalChorus.tsx"
            sec={lerpSec(186.5, 189.8)}
            renderContent={(ctx) => (
              <FinalChorusPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
          <WideElementCard
            tag="OUTRO"
            accent={POP_PALETTE.pink}
            title="简历化作左胸工牌 · 全员谢幕与熄灯"
            description="整份盖章简历缩小飞向主角左胸，无缝交接为朱红工牌；主角与 4 只小 Clawd 绅士鞠躬致谢，聚光灯聚拢独照后干脆熄灯。"
            highlights={[
              "简历 → agentBadge 左胸工牌无缝交接",
              "bowCrossArm 实线弯臂绅士谢幕礼",
              "聚光灯空气层提至 zIndex 12 完整收光",
            ]}
            modulePath="performances/FinalChorus.tsx"
            sec={lerpSec(191.4, 194.2)}
            renderContent={(ctx) => (
              <FinalChorusPerformance sec={ctx.sec} rhythm={ctx.rhythm} />
            )}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const MVElementsShowcaseOutput = withOutputCanvas(MVElementsShowcase);

export const MVElementsShowcaseComposition: React.FC = () => {
  return (
    <Composition
      id="MVElementsShowcase"
      component={MVElementsShowcaseOutput}
      durationInFrames={MV_ELEMENTS_SHOWCASE_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};
