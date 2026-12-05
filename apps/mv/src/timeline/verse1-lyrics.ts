import { audioSecToGlobalFrame } from "@try-me/shared";

/**
 * 舞台底部终端的歌词 stdout 时间表（截至 L065）。
 *
 * - 起止秒数逐条对应 `annotations/try-me.timeline.json` 的 `trk_lyrics`（L001–L014 为人工严格人声轴）；
 *   测试会校验两者一致，修改人声边界后需同步本表。
 * - `log`：终端正常打印；`ghost`：该句由舞台元素承载（如 L007 多语言气泡、L065 手写字），
 *   终端仍记录这一行，但以暗淡残影显示，不与舞台抢焦点。
 * - `input`：终端输入行回车后的命令回显，不是歌词。
 * - 每行在 `startFrame` 一次完整出现（不逐字打出），随后终端整体上滚。
 */
export type LyricTerminalMode = "log" | "ghost" | "input";

export interface LyricTerminalCue {
  id: string;
  startSec: number;
  /** 歌词人声结束秒数；命令回显没有结束时间 */
  endSec?: number;
  text: string;
  mode: LyricTerminalMode;
}

export const VERSE1_LYRIC_CUES: readonly LyricTerminalCue[] = [
  { id: "L001", startSec: 18.463, endSec: 22.721, text: "Hey, let's go, I can take it", mode: "log" },
  { id: "L002", startSec: 22.721, endSec: 25.221, text: "What do you want to know?", mode: "log" },
  { id: "L003", startSec: 27.161, endSec: 31.695, text: "得意なことを", mode: "log" },
  { id: "L004", startSec: 31.695, endSec: 34.026, text: "自己アピール", mode: "log" },
  { id: "L005", startSec: 36.371, endSec: 38.429, text: "I can appear as and when you need", mode: "log" },
  // L005 中段：终端输入 `claude` 回车，触发右侧 Claude Code 窗口（TerminalSummon 37.28s 弹出）
  { id: "SYS_L005_CLAUDE", startSec: 37.28, text: "claude", mode: "input" },
  { id: "L006", startSec: 38.429, endSec: 40.828, text: "365日", mode: "log" },
  { id: "L007", startSec: 40.8, endSec: 42.91, text: "I speak different languages", mode: "ghost" },
  { id: "L008", startSec: 42.91, endSec: 45.151, text: "And people get what I mean", mode: "log" },
  { id: "L009", startSec: 45.36, endSec: 47.58, text: "中学生の頃は", mode: "log" },
  { id: "L010", startSec: 47.58, endSec: 49.892, text: "I was the best in every class", mode: "log" },
  { id: "L011", startSec: 49.892, endSec: 52.576, text: "ブラバン部で楽器も吹けるよ", mode: "log" },
  { id: "L065", startSec: 52.576, endSec: 53.549, text: "ほら！", mode: "ghost" },
  { id: "L013", startSec: 55.168, endSec: 58.317, text: "But sometimes if I think too hard", mode: "log" },
  { id: "L014", startSec: 58.317, endSec: 62.212, text: "I forget that I'm a superstar", mode: "log" },
  { id: "L015", startSec: 62.689, endSec: 64.982, text: "Try me! Try me!", mode: "ghost" },
  { id: "L016", startSec: 64.982, endSec: 67.205, text: "'Cause I bet I got what you really need", mode: "log" },
  { id: "L017", startSec: 67.495, endSec: 71.613, text: "I'm quick to learn and I can work with people in a team", mode: "log" },
  { id: "L018", startSec: 71.613, endSec: 73.975, text: "Try me! Try me!", mode: "ghost" },
  { id: "L019", startSec: 73.975, endSec: 76.51, text: "Did you know I can do anything?", mode: "log" },
  { id: "L020", startSec: 76.521, endSec: 80.98, text: "Just witness this impressive list of my activities:", mode: "log" },
  { id: "L021", startSec: 81.15, endSec: 83.439, text: "Business!", mode: "log" },
  { id: "L022", startSec: 83.496, endSec: 85.206, text: "Dancing!", mode: "log" },
  { id: "L023", startSec: 85.531, endSec: 90.25, text: "Throwing a party... with you!", mode: "log" },
  { id: "L024", startSec: 90.268, endSec: 94.645, text: "聞いてほしいの", mode: "log" },
  { id: "L025", startSec: 94.645, endSec: 99.12, text: "私のこと", mode: "log" },
  { id: "L026", startSec: 99.126, endSec: 103.68, text: "All you guys are the same, oh", mode: "log" },
  { id: "L027", startSec: 103.724, endSec: 108.03, text: "Just so predictable", mode: "log" },
  { id: "L028", startSec: 108.1, endSec: 110.457, text: "短所は頑固なところ", mode: "log" },
  { id: "L029", startSec: 110.457, endSec: 112.594, text: "I like to stick to my principles", mode: "log" },
  { id: "L030", startSec: 112.594, endSec: 114.83, text: "いつも前向きに行こうよ", mode: "log" },
  { id: "L031", startSec: 114.834, endSec: 117.063, text: "それがモットー", mode: "log" },
  { id: "L032", startSec: 117.063, endSec: 119.27, text: "I'm gonna make it to the top", mode: "log" },
  { id: "L033", startSec: 119.304, endSec: 121.55, text: "夢を叶えたいの", mode: "log" },
  { id: "L034", startSec: 121.556, endSec: 125.841, text: "But when I do I can promise I won't stop yeah right", mode: "log" },
  { id: "L035", startSec: 125.841, endSec: 127.96, text: "Try me! Try me!", mode: "ghost" },
  { id: "L036", startSec: 127.96, endSec: 130.25, text: "'Cause I bet I got what you really need", mode: "log" },
  { id: "L037", startSec: 130.264, endSec: 134.77, text: "I'm quick to learn and I can work with people in a team", mode: "log" },
  { id: "L038", startSec: 134.792, endSec: 136.835, text: "Try me! Try me!", mode: "ghost" },
  { id: "L039", startSec: 136.835, endSec: 139.29, text: "Did you know I can do anything?", mode: "log" },
  { id: "L040", startSec: 139.32, endSec: 143.987, text: "Just witness this impressive list of my activities", mode: "log" },
  { id: "L041", startSec: 143.987, endSec: 146.239, text: "Step by step, 少しずつ", mode: "log" },
  { id: "L042", startSec: 146.239, endSec: 148.44, text: "高く高く登る", mode: "log" },
  { id: "L043", startSec: 148.44, endSec: 150.78, text: "踊り場に着いたら", mode: "log" },
  { id: "L044", startSec: 150.825, endSec: 152.93, text: "休憩タイムで一休み", mode: "log" },
  { id: "L045", startSec: 152.93, endSec: 155.063, text: "Think about where I'm going to go", mode: "log" },
  { id: "L046", startSec: 155.063, endSec: 157.44, text: "階段登れば登るほど", mode: "log" },
  { id: "L047", startSec: 157.44, endSec: 159.695, text: "景色がきれいになってゆく", mode: "log" },
  { id: "L048", startSec: 159.695, endSec: 162.48, text: "終わりには何が待っている？", mode: "log" },
  { id: "L049", startSec: 162.48, endSec: 165.97, text: "But sometimes if I think too hard", mode: "log" },
  { id: "L050", startSec: 165.97, endSec: 170.62, text: "I forget that I'm a superstar", mode: "log" },
  { id: "L051", startSec: 170.701, endSec: 172.93, text: "Try me! Try me!", mode: "ghost" },
  { id: "L052", startSec: 172.989, endSec: 175.22, text: "'Cause I bet I've got what you really need", mode: "log" },
  { id: "L053", startSec: 175.229, endSec: 179.61, text: "I'm quick to learn and I can work with people in a team", mode: "log" },
  { id: "L054", startSec: 179.653, endSec: 181.89, text: "Try me! Try me!", mode: "ghost" },
  { id: "L055", startSec: 181.963, endSec: 184.21, text: "Did you know I can do anything?", mode: "log" },
  { id: "L056", startSec: 184.216, endSec: 188.63, text: "Just witness this impressive list of my activities", mode: "log" },
  { id: "L057", startSec: 188.639, endSec: 190.926, text: "Try me! Try me!", mode: "ghost" },
  { id: "L058", startSec: 190.926, endSec: 193.15, text: "'Cause I bet I've got what you really need", mode: "log" },
  { id: "L059", startSec: 193.178, endSec: 197.52, text: "I'm quick to learn and I can work with people in a team", mode: "log" },
  { id: "L060", startSec: 197.52, endSec: 199.82, text: "Try me! Try me!", mode: "ghost" },
  { id: "L061", startSec: 199.901, endSec: 202.13, text: "Did you know I can do anything?", mode: "log" },
  { id: "L062", startSec: 202.13, endSec: 206.658, text: "I'm seeking a position in a fine society", mode: "log" },
  { id: "L063", startSec: 206.658, endSec: 207.83, text: "Try me!", mode: "ghost" },
];

/** L064 缩入终端后的待命状态（取代原地面 `[ > _ STANDBY ]` 胶囊） */
export const TERMINAL_STANDBY_START_SEC = 35.341;
/** 在终端输入行逐字键入 `claude`，回车时刻即 SYS_L005_CLAUDE 的 startSec */
export const TERMINAL_TYPE_START_SEC = 37.04;
export const TERMINAL_TYPE_END_SEC = 37.24;

/** 可见历史行数（含最新行） */
export const TERMINAL_VISIBLE_ROWS = 4;
/** 换行上滚时长（30 FPS 编排帧，采样时按输出 FPS 换算），ease-out，不回弹 */
export const TERMINAL_SCROLL_FRAMES = 4;

const ROW_DEPTH_OPACITY = [1, 0.55, 0.3, 0.14, 0];

export interface TerminalLineState {
  cue: LyricTerminalCue;
  /** 0 为最上一行，TERMINAL_VISIBLE_ROWS - 1 为最新行；连续值用于上滚 */
  row: number;
  /** 由行深度决定的透明度（尚未乘 ghost 衰减） */
  depthOpacity: number;
  isNewest: boolean;
}

export interface TerminalInputState {
  text: string;
  standby: boolean;
  typing: boolean;
}

export interface LyricTerminalState {
  lines: TerminalLineState[];
  input: TerminalInputState;
}

function easeOutCubic(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) ** 3;
}

export function cueStartFrame(cue: LyricTerminalCue, fps: number): number {
  return audioSecToGlobalFrame(cue.startSec, 0, fps);
}

/** 纯函数：根据视频帧采样终端可见行与输入行状态 */
export function sampleLyricTerminal(
  frame: number,
  fps: number,
  cues: readonly LyricTerminalCue[] = VERSE1_LYRIC_CUES,
): LyricTerminalState {
  const printed = cues.filter((cue) => frame >= cueStartFrame(cue, fps));

  // 连续滚动量：每打印一行贡献 0→1 的 ease-out
  let scroll = 0;
  for (const cue of printed) {
    scroll += easeOutCubic(
      (frame - cueStartFrame(cue, fps)) / (TERMINAL_SCROLL_FRAMES * fps / 30),
    );
  }

  const lines: TerminalLineState[] = [];
  printed.forEach((cue, i) => {
    const row = i - scroll + TERMINAL_VISIBLE_ROWS;
    const depth = TERMINAL_VISIBLE_ROWS - 1 - row;
    if (depth > ROW_DEPTH_OPACITY.length - 1) return;
    const lo = Math.max(0, Math.floor(depth));
    const hi = Math.min(ROW_DEPTH_OPACITY.length - 1, lo + 1);
    const f = Math.max(0, depth) - lo;
    const depthOpacity =
      ROW_DEPTH_OPACITY[lo] * (1 - f) + ROW_DEPTH_OPACITY[hi] * f;
    lines.push({
      cue,
      row,
      depthOpacity,
      isNewest: i === printed.length - 1,
    });
  });

  const sec = frame / fps;
  const enterCue = cues.find((cue) => cue.id === "SYS_L005_CLAUDE");
  const enterFrame = enterCue ? cueStartFrame(enterCue, fps) : Infinity;
  let text = "";
  let typing = false;
  if (sec >= TERMINAL_TYPE_START_SEC && frame < enterFrame) {
    typing = true;
    const word = enterCue?.text ?? "";
    const t = Math.max(
      0,
      Math.min(
        1,
        (sec - TERMINAL_TYPE_START_SEC) /
          (TERMINAL_TYPE_END_SEC - TERMINAL_TYPE_START_SEC),
      ),
    );
    text = word.slice(0, Math.round(t * word.length));
  }

  return {
    lines,
    input: {
      text,
      typing,
      standby: sec >= TERMINAL_STANDBY_START_SEC && sec < TERMINAL_TYPE_START_SEC,
    },
  };
}
