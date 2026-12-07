import React from "react";
import { CN_SANS_FONT, POP_PALETTE, TERMINAL_MONO_FONT } from "../../styles/palette";
import {
  cueStartFrame,
  sampleLyricTerminal,
  TERMINAL_VISIBLE_ROWS,
  VERSE1_LYRIC_CUES,
  type LyricTerminalCue,
} from "../../timeline/verse1-lyrics";
import {
  shouldWrapZhComment,
  VERSE1_LYRIC_ZH_MAP,
} from "../../timeline/verse1-lyrics-zh";

export interface LyricTerminalProps {
  frame: number;
  fps: number;
  /** 连续拍位置（beatPosition），光标按拍闪烁 */
  beatPos: number;
  cues?: readonly LyricTerminalCue[];
  /** 国区特供版：在终端内同步展示 `// 中文` 歌词注释（长句自动换行） */
  showZh?: boolean;
}

/** 与 StageDeck 台面上沿同宽，Clawd 站在终端顶边上 */
const TERMINAL_WIDTH = 1000;
const TERMINAL_HEIGHT = 183; // 195px 舞台区减去 12px 台面上沿
const ROW_HEIGHT = 27;
const LOG_TOP = 12;
const INPUT_TOP = LOG_TOP + ROW_HEIGHT * TERMINAL_VISIBLE_ROWS + 10;

const MONO_STACK = TERMINAL_MONO_FONT;

const ACCENT = "#D87757";
const GRADIENT_BG = `linear-gradient(90deg, ${POP_PALETTE.yellow} 0%, ${POP_PALETTE.pink} 36%, ${POP_PALETTE.mint} 72%, ${POP_PALETTE.lime} 100%)`;
/** L062 剪辑后时间轴上的两处人声锚点："fine" 起音 (3:06.41) 与句尾结束 (3:08.08) */
const L062_FINE_START_SEC = 186.41;
const L062_PROGRESS_END_SEC = 188.08;
/** "fine society" 胶囊左边界在整行中的视觉占比（供分段卡点对齐） */
const L062_FINE_PROGRESS = 0.68;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (c - 1) ** 3 + c1 * (c - 1) ** 2;
}

/** 手绘波普放大镜图标（置于 "seeking" 正上方） */
const SeekingLoupeIcon: React.FC<{ pop: number; sec: number }> = ({
  pop,
  sec,
}) => {
  if (pop <= 0.01) return null;
  const tilt = Math.sin(sec * 3.8) * 6;
  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 36 36"
      style={{
        display: "block",
        transform: `scale(${pop}) rotate(${tilt - 8}deg)`,
        transformOrigin: "center bottom",
        overflow: "visible",
      }}
    >
      {/* 手柄 */}
      <line
        x1={22.5}
        y1={22.5}
        x2={31.5}
        y2={31.5}
        stroke={POP_PALETTE.ink}
        strokeWidth={6.5}
        strokeLinecap="round"
      />
      <line
        x1={22.5}
        y1={22.5}
        x2={31.5}
        y2={31.5}
        stroke={ACCENT}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      {/* 镜框外圈 */}
      <circle
        cx={15}
        cy={15}
        r={10.5}
        fill={POP_PALETTE.yellow}
        stroke={POP_PALETTE.ink}
        strokeWidth={2.6}
      />
      {/* 镜片玻璃 */}
      <circle
        cx={15}
        cy={15}
        r={7.2}
        fill="#DCF9F5"
        stroke={POP_PALETTE.ink}
        strokeWidth={1.6}
      />
      {/* 镜片高光弧 */}
      <path
        d="M 10.6 13.4 A 4.8 4.8 0 0 1 15.6 10.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.1}
        strokeLinecap="round"
      />
    </svg>
  );
};

/** 手绘人类社会符号（三人并肩小图标 + 温暖联结弧，置于 "fine society" 正上方） */
const HumanSocietyIcon: React.FC<{ pop: number; sec: number }> = ({
  pop,
  sec,
}) => {
  if (pop <= 0.01) return null;
  const bob = Math.sin(sec * 2.6) * 1.2;
  return (
    <svg
      width={66}
      height={40}
      viewBox="0 0 60 36"
      style={{
        display: "block",
        transform: `translateY(${bob}px) scale(${pop})`,
        transformOrigin: "center bottom",
        overflow: "visible",
      }}
    >
      {/* 顶部细小温暖联结弧（象征社群与联结） */}
      <path
        d="M 13 9 Q 30 1 47 9"
        fill="none"
        stroke={POP_PALETTE.yellow}
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeDasharray="3.2 3.2"
        opacity={0.9}
      />
      {/* 左侧同伴 */}
      <circle
        cx={13}
        cy={14.5}
        r={4.3}
        fill={POP_PALETTE.pink}
        stroke={POP_PALETTE.ink}
        strokeWidth={2}
      />
      <path
        d="M 5.5 31 C 5.5 23.5, 20.5 23.5, 20.5 31 Z"
        fill={POP_PALETTE.pink}
        stroke={POP_PALETTE.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* 右侧同伴 */}
      <circle
        cx={47}
        cy={14.5}
        r={4.3}
        fill={POP_PALETTE.mint}
        stroke={POP_PALETTE.ink}
        strokeWidth={2}
      />
      <path
        d="M 39.5 31 C 39.5 23.5, 54.5 23.5, 54.5 31 Z"
        fill={POP_PALETTE.mint}
        stroke={POP_PALETTE.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* 中央主角位人类剪影（略高、暖奶油色居中突出） */}
      <circle
        cx={30}
        cy={11.8}
        r={5.1}
        fill={POP_PALETTE.cream}
        stroke={POP_PALETTE.ink}
        strokeWidth={2.2}
      />
      <path
        d="M 20.2 32 C 20.2 22.2, 39.8 22.2, 39.8 32 Z"
        fill={POP_PALETTE.cream}
        stroke={POP_PALETTE.ink}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface HeroLyricRowProps {
  filled: boolean;
  showIcons?: boolean;
  seekingPop?: number;
  societyPop?: number;
  sec?: number;
}

/** L062 放大歌词单层排版（底色未唱层 & 彩色渐变已唱层共用同一 DOM 几何，确保像素级对齐） */
const HeroLyricRow: React.FC<HeroLyricRowProps> = ({
  filled,
  showIcons = false,
  seekingPop = 0,
  societyPop = 0,
  sec = 0,
}) => {
  const leftPlainStyle: React.CSSProperties = filled
    ? {
        backgroundImage: `linear-gradient(90deg, ${POP_PALETTE.cream} 0%, ${POP_PALETTE.yellow} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        fontWeight: 700,
      }
    : {
        color: "rgba(226, 232, 240, 0.3)",
        fontWeight: 700,
      };

  const midPlainStyle: React.CSSProperties = filled
    ? {
        backgroundImage: `linear-gradient(90deg, ${POP_PALETTE.pink} 0%, ${POP_PALETTE.mint} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        fontWeight: 700,
      }
    : {
        color: "rgba(226, 232, 240, 0.3)",
        fontWeight: 700,
      };

  const seekingPillStyle: React.CSSProperties = filled
    ? {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 11px 3px",
        margin: "0 4px",
        borderRadius: 7,
        backgroundColor: POP_PALETTE.yellow,
        color: POP_PALETTE.ink,
        fontWeight: 800,
        boxShadow: `0 2px 0 ${POP_PALETTE.ink}`,
      }
    : {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 11px 3px",
        margin: "0 4px",
        borderRadius: 7,
        backgroundColor: "rgba(255, 200, 61, 0.14)",
        color: "rgba(255, 240, 208, 0.42)",
        fontWeight: 800,
        boxShadow: "0 2px 0 rgba(34, 24, 46, 0.55)",
      };

  const societyPillStyle: React.CSSProperties = filled
    ? {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 11px 3px",
        margin: "0 0 0 4px",
        borderRadius: 7,
        backgroundColor: POP_PALETTE.mint,
        color: POP_PALETTE.ink,
        fontWeight: 800,
        boxShadow: `0 2px 0 ${POP_PALETTE.ink}`,
      }
    : {
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 11px 3px",
        margin: "0 0 0 4px",
        borderRadius: 7,
        backgroundColor: "rgba(62, 214, 197, 0.14)",
        color: "rgba(255, 240, 208, 0.42)",
        fontWeight: 800,
        boxShadow: "0 2px 0 rgba(34, 24, 46, 0.55)",
      };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontSize: 28,
        lineHeight: 1.15,
        letterSpacing: 0.25,
        whiteSpace: "nowrap",
      }}
    >
      <span style={leftPlainStyle}>{"I'm\u00A0"}</span>
      <span style={seekingPillStyle}>
        <span style={{ position: "relative", display: "inline-block" }}>
          {showIcons && (
            <span
              style={{
                position: "absolute",
                left: "50%",
                bottom: "100%",
                transform: "translateX(-50%) translateY(-4px)",
                pointerEvents: "none",
              }}
            >
              <SeekingLoupeIcon pop={seekingPop} sec={sec} />
            </span>
          )}
          seeking
        </span>
        {"\u00A0a position"}
      </span>
      <span style={midPlainStyle}>{"\u00A0in a\u00A0"}</span>
      <span style={societyPillStyle}>
        {showIcons && (
          <span
            style={{
              position: "absolute",
              left: "50%",
              bottom: "100%",
              transform: "translateX(-50%) translateY(-5px)",
              pointerEvents: "none",
            }}
          >
            <HumanSocietyIcon pop={societyPop} sec={sec} />
          </span>
        )}
        fine society
      </span>
    </div>
  );
};

/**
 * 舞台底部终端：歌词像 stdout 一句一句打印、整体上滚；底部常驻 `>` 输入行。
 * 在 L062（I'm seeking a position in a fine society）进入终局特写模式：
 * 上方历史行缩小收拢、本句放大并以汽水糖果彩色渐变扫过进度，最后一个 Try me! 不再上滚覆盖。
 */
export const LyricTerminal: React.FC<LyricTerminalProps> = ({
  frame,
  fps,
  beatPos,
  cues,
  showZh = false,
}) => {
  const activeCues = cues ?? VERSE1_LYRIC_CUES;
  const l062Cue = activeCues.find((c) => c.id === "L062");
  const l062Frame = l062Cue ? cueStartFrame(l062Cue, fps) : Infinity;
  const inFinaleFocus = frame >= l062Frame;

  // 终局特写模式下忽略 L063，不让最后一个 Try me! 把放大的 L062 顶走
  const effectiveCues = inFinaleFocus
    ? activeCues.filter((c) => c.id !== "L063")
    : activeCues;

  const { lines, input } = sampleLyricTerminal(frame, fps, effectiveCues);
  const cursorOn = input.typing || beatPos % 1 < 0.5;

  if (inFinaleFocus && l062Cue) {
    const sec = frame / fps;
    const enterT = clamp01((frame - l062Frame) / (fps * 0.34));
    const enterEase = 1 - (1 - enterT) ** 3;
    const l062StartSec = l062Frame / fps;
    // 按 3:06.41 ("fine" 起音) 与 3:08.08 (句尾) 两段线性映射歌词进度
    const progress =
      sec <= L062_FINE_START_SEC
        ? clamp01((sec - l062StartSec) / Math.max(0.01, L062_FINE_START_SEC - l062StartSec)) *
          L062_FINE_PROGRESS
        : L062_FINE_PROGRESS +
          clamp01(
            (sec - L062_FINE_START_SEC) /
              Math.max(0.01, L062_PROGRESS_END_SEC - L062_FINE_START_SEC),
          ) *
            (1 - L062_FINE_PROGRESS);

    // 图标随人声精准弹入：seeking 扫到时弹放大镜，3:06.41 "fine" 起音瞬间弹人类社会图标
    const seekingPop = easeOutBack((progress - 0.08) / 0.14);
    const societyPop = easeOutBack((sec - L062_FINE_START_SEC) / 0.24);

    // 上方缩小保留的历史行（剔除 L062 本身，保留其前 2 条如 L054 / L061）
    const priorLines = lines
      .filter((l) => l.cue.id !== "L062")
      .slice(-2);

    return (
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: 0,
          width: TERMINAL_WIDTH,
          height: TERMINAL_HEIGHT,
          transform: "translateX(-50%)",
          backgroundColor: "#0B0C12",
          borderLeft: "1.5px solid rgba(148, 163, 184, 0.22)",
          borderRight: "1.5px solid rgba(148, 163, 184, 0.22)",
          fontFamily: MONO_STACK,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        {/* 上方缩小收拢的历史行 */}
        <div
          style={{
            position: "absolute",
            left: 30,
            right: 30,
            top: 7,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            opacity: 0.42 - enterEase * 0.08,
          }}
        >
          {priorLines.map(({ cue }, idx) => (
            <div
              key={cue.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                lineHeight: 1.25,
                color: "#94A3B8",
                opacity: idx === 0 ? 0.52 : 0.85,
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  backgroundColor: "#64748B",
                  flex: "0 0 auto",
                }}
              />
              <span>{cue.text}</span>
            </div>
          ))}
        </div>

        {/* 中央放大的 L062 彩色渐变进度歌词 + 词组底色加粗 + 放大镜 / 人类社会图标 */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: showZh ? 62 : 76,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${0.92 + 0.08 * enterEase})`,
            transformOrigin: "center center",
            opacity: enterEase,
          }}
        >
          <div style={{ position: "relative", display: "inline-block" }}>
            {/* 底层：未唱到的暗淡底稿 + 悬浮图标（不受裁切遮挡） */}
            <HeroLyricRow
              filled={false}
              showIcons
              seekingPop={seekingPop}
              societyPop={societyPop}
              sec={sec}
            />
            {/* 顶层：彩色渐变 + 底色加粗胶囊，按歌词进度自左向右平滑揭开 */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                clipPath: `inset(-6px ${(1 - progress) * 100}% -6px 0)`,
              }}
            >
              <HeroLyricRow filled />
            </div>
          </div>

          {/* 歌词下方细长彩色渐变进度轨 */}
          <div
            style={{
              marginTop: showZh ? 9 : 12,
              width: 780,
              height: 4,
              borderRadius: 999,
              backgroundColor: "rgba(148, 163, 184, 0.16)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: "100%",
                borderRadius: 999,
                backgroundImage: GRADIENT_BG,
              }}
            />
          </div>

          {/* 国区特供版：L062 放大句中文注释 */}
          {showZh && VERSE1_LYRIC_ZH_MAP.L062 && (
            <div
              style={{
                marginTop: 6,
                fontSize: 15.5,
                letterSpacing: 0.6,
                color: "rgba(255, 240, 208, 0.9)",
                lineHeight: 1.2,
                fontFamily: CN_SANS_FONT,
              }}
            >
              {"// "}
              {VERSE1_LYRIC_ZH_MAP.L062}
            </div>
          )}
        </div>

        {/* 底部退隐的 `>` 输入行（保持终端骨架，但不抢戏） */}
        <div
          style={{
            position: "absolute",
            left: 18,
            right: 18,
            bottom: 10,
            height: 24,
            border: "1px solid rgba(148, 163, 184, 0.18)",
            borderRadius: 5,
            display: "flex",
            alignItems: "center",
            padding: "0 10px",
            gap: 8,
            fontSize: 13,
            color: "#64748B",
            opacity: 0.45,
          }}
        >
          <span>{">"}</span>
          <span
            style={{
              display: "inline-block",
              width: 7,
              height: 13,
              backgroundColor: cursorOn ? "#94A3B8" : "transparent",
            }}
          />
        </div>
      </div>
    );
  }

  // 国区特供版：若当前最新行的中文注释会溢出单行，则整区向上让出 1 个紧凑行位（22px）给最新行换行显示
  const newestLine = lines.find((l) => l.isNewest);
  const newestZh =
    showZh && newestLine && newestLine.cue.mode !== "input"
      ? VERSE1_LYRIC_ZH_MAP[newestLine.cue.id]
      : undefined;
  const newestWrapped = Boolean(
    newestLine && newestZh && shouldWrapZhComment(newestLine.cue.text, newestZh),
  );
  const wrapShiftY = newestWrapped ? 22 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 0,
        width: TERMINAL_WIDTH,
        height: TERMINAL_HEIGHT,
        transform: "translateX(-50%)",
        backgroundColor: "#0B0C12",
        borderLeft: "1.5px solid rgba(148, 163, 184, 0.22)",
        borderRight: "1.5px solid rgba(148, 163, 184, 0.22)",
        fontFamily: MONO_STACK,
        zIndex: 2,
        pointerEvents: "none",
      }}
    >
      {/* stdout 历史区 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: LOG_TOP,
          height: ROW_HEIGHT * TERMINAL_VISIBLE_ROWS,
          overflow: "hidden",
        }}
      >
        {lines.map(({ cue, row, depthOpacity, isNewest }) => {
          const isGhost = cue.mode === "ghost";
          const isInput = cue.mode === "input";
          const opacity = depthOpacity * (isGhost ? 0.38 : 1);
          const zhText =
            showZh && !isInput ? VERSE1_LYRIC_ZH_MAP[cue.id] : undefined;
          const isLong = Boolean(zhText && shouldWrapZhComment(cue.text, zhText));
          const showInlineZh = Boolean(zhText && !isLong);
          const showWrappedZh = Boolean(zhText && isLong && isNewest);
          const lineTop = row * ROW_HEIGHT - wrapShiftY;
          return (
            <React.Fragment key={cue.id}>
              <div
                style={{
                  position: "absolute",
                  left: 30,
                  right: 30,
                  top: lineTop,
                  height: ROW_HEIGHT,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  opacity,
                  whiteSpace: "nowrap",
                }}
              >
                {isInput ? (
                  <span
                    style={{
                      width: 8,
                      textAlign: "center",
                      color: "#64748B",
                      fontSize: 18,
                    }}
                  >
                    {">"}
                  </span>
                ) : (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      flex: "0 0 auto",
                      backgroundColor:
                        isNewest && !isGhost ? ACCENT : "#94A3B8",
                    }}
                  />
                )}
                <span
                  style={{
                    fontSize: 19,
                    letterSpacing: 0.2,
                    color: isInput ? "#94A3B8" : "#E8EAF0",
                  }}
                >
                  {cue.text}
                </span>
                {showInlineZh && (
                  <span
                    style={{
                      marginLeft: 6,
                      fontSize: 15.5,
                      letterSpacing: 0.3,
                      fontFamily: CN_SANS_FONT,
                      color: isNewest
                        ? "rgba(255, 240, 208, 0.82)"
                        : "rgba(148, 163, 184, 0.8)",
                    }}
                  >
                    {"// "}
                    {zhText}
                  </span>
                )}
              </div>
              {showWrappedZh && (
                <div
                  style={{
                    position: "absolute",
                    left: 50,
                    right: 30,
                    top: lineTop + ROW_HEIGHT - 3,
                    height: 22,
                    display: "flex",
                    alignItems: "center",
                    opacity,
                    whiteSpace: "nowrap",
                    fontSize: 15.5,
                    letterSpacing: 0.3,
                    fontFamily: CN_SANS_FONT,
                    color: "rgba(255, 240, 208, 0.82)",
                  }}
                >
                  {"// "}
                  {zhText}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* `>` 输入行 */}
      <div
        style={{
          position: "absolute",
          left: 18,
          right: 18,
          top: INPUT_TOP,
          height: 34,
          border: `1px solid ${
            input.standby ? ACCENT : "rgba(148, 163, 184, 0.32)"
          }`,
          borderRadius: 6,
          display: "flex",
          alignItems: "center",
          padding: "0 12px",
          gap: 10,
          fontSize: 17,
          color: "#E8EAF0",
        }}
      >
        <span style={{ color: "#64748B" }}>{">"}</span>
        <span style={{ display: "flex", alignItems: "center" }}>
          {input.text}
          <span
            style={{
              display: "inline-block",
              width: 9,
              height: 19,
              marginLeft: input.text ? 1 : 0,
              backgroundColor: cursorOn ? "#CBD5E1" : "transparent",
            }}
          />
        </span>
        {input.standby && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 13,
              letterSpacing: 0.6,
              color: ACCENT,
            }}
          >
            standby
          </span>
        )}
      </div>
    </div>
  );
};
