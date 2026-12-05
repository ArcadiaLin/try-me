/**
 * E014 桥段双乐手精确时间轴数据（严格对齐 annotations/try-me.timeline.json）：
 * 1. `trk_e014_grid_v1`：E014 低音键盘 · 重复节奏与长音（53 个音，音高 C3 / C#3 / D#3 / E3 + 末尾 C3 & C#3 长音）
 * 2. `trk_e014_chip_confirmed_v1`：E014 8-bit 音色 · 人工确认音型与末尾双音（35 个点，含 31 个重复点 + 4 个末尾快连击点）
 */

export type E014BassNoteName = "C3" | "C#3" | "D#3" | "E3";

export interface E014BassEvent {
  readonly sec: number;
  readonly note: E014BassNoteName;
  /** 是否为长按持续音（159.661s C3、160.913s C#3） */
  readonly isLong?: boolean;
  /** 长音结束/释放时间（秒） */
  readonly holdEndSec?: number;
}

export interface E014ChipEvent {
  readonly sec: number;
  /** 对应 4 枚方形触发键的索引 (0..3) */
  readonly padIdx: 0 | 1 | 2 | 3;
  readonly isDoubleEnd?: boolean;
}

export const E014_DRAW_SEC = 143.45;
export const E014_RELEASE_SEC = 162.18;

/** 53 个低音键盘事件（严格来自 trk_e014_grid_v1） */
export const E014_BASS_EVENTS: readonly E014BassEvent[] = [
  // 第 1 轮 (15 音)
  { sec: 144.077, note: "C3" },
  { sec: 144.357, note: "C#3" },
  { sec: 144.638, note: "C#3" },
  { sec: 145.198, note: "C#3" },
  { sec: 145.759, note: "C#3" },
  { sec: 146.039, note: "C#3" },
  { sec: 146.18, note: "D#3" },
  { sec: 146.32, note: "C#3" },
  { sec: 146.46, note: "C3" },
  { sec: 146.6, note: "C#3" },
  { sec: 146.88, note: "C#3" },
  { sec: 147.254, note: "E3" },
  { sec: 147.628, note: "E3" },
  { sec: 148.002, note: "C3" },
  { sec: 148.282, note: "C#3" },
  // 第 2 轮 (15 音)
  { sec: 148.563, note: "C3" },
  { sec: 148.843, note: "C#3" },
  { sec: 149.123, note: "C#3" },
  { sec: 149.684, note: "C#3" },
  { sec: 150.245, note: "C#3" },
  { sec: 150.525, note: "C#3" },
  { sec: 150.665, note: "D#3" },
  { sec: 150.806, note: "C#3" },
  { sec: 150.946, note: "C3" },
  { sec: 151.086, note: "C#3" },
  { sec: 151.366, note: "C#3" },
  { sec: 151.74, note: "E3" },
  { sec: 152.114, note: "E3" },
  { sec: 152.488, note: "C3" },
  { sec: 152.768, note: "C#3" },
  // 第 3 轮 (15 音)
  { sec: 153.049, note: "C3" },
  { sec: 153.329, note: "C#3" },
  { sec: 153.609, note: "C#3" },
  { sec: 154.17, note: "C#3" },
  { sec: 154.731, note: "C#3" },
  { sec: 155.011, note: "C#3" },
  { sec: 155.151, note: "D#3" },
  { sec: 155.292, note: "C#3" },
  { sec: 155.432, note: "C3" },
  { sec: 155.572, note: "C#3" },
  { sec: 155.852, note: "C#3" },
  { sec: 156.226, note: "E3" },
  { sec: 156.6, note: "E3" },
  { sec: 156.974, note: "C3" },
  { sec: 157.254, note: "C#3" },
  // 第 4 轮 (6 音)
  { sec: 157.535, note: "C3" },
  { sec: 157.815, note: "C#3" },
  { sec: 158.095, note: "C#3" },
  { sec: 158.656, note: "C#3" },
  { sec: 159.217, note: "C#3" },
  { sec: 159.497, note: "C#3" },
  // 末尾两个长音：C3 按住至 C#3 起点释放；C#3 按住至收琴前释放
  { sec: 159.661, note: "C3", isLong: true, holdEndSec: 160.905 },
  { sec: 160.913, note: "C#3", isLong: true, holdEndSec: 162.15 },
];

/** 35 个 8-bit 确认音点（严格来自 trk_e014_chip_confirmed_v1） */
export const E014_CHIP_EVENTS: readonly E014ChipEvent[] = [
  // 第 1 轮 (9 音)
  { sec: 144.357, padIdx: 0 },
  { sec: 144.638, padIdx: 1 },
  { sec: 145.058, padIdx: 2 },
  { sec: 146.039, padIdx: 3 },
  { sec: 146.6, padIdx: 1 },
  { sec: 147.161, padIdx: 2 },
  { sec: 147.441, padIdx: 3 },
  { sec: 147.722, padIdx: 2 },
  { sec: 148.142, padIdx: 0 },
  // 第 2 轮 (9 音)
  { sec: 148.8429, padIdx: 0 },
  { sec: 149.1239, padIdx: 1 },
  { sec: 149.5439, padIdx: 2 },
  { sec: 150.5249, padIdx: 3 },
  { sec: 151.0859, padIdx: 1 },
  { sec: 151.6469, padIdx: 2 },
  { sec: 151.9269, padIdx: 3 },
  { sec: 152.2079, padIdx: 2 },
  { sec: 152.6279, padIdx: 0 },
  // 第 3 轮 (9 音)
  { sec: 153.3288, padIdx: 0 },
  { sec: 153.6098, padIdx: 1 },
  { sec: 154.0298, padIdx: 2 },
  { sec: 155.0108, padIdx: 3 },
  { sec: 155.5718, padIdx: 1 },
  { sec: 156.1328, padIdx: 2 },
  { sec: 156.4128, padIdx: 3 },
  { sec: 156.6938, padIdx: 2 },
  { sec: 157.1138, padIdx: 0 },
  // 第 4 轮 (4 音)
  { sec: 157.8147, padIdx: 0 },
  { sec: 158.0957, padIdx: 1 },
  { sec: 158.5157, padIdx: 2 },
  { sec: 159.4967, padIdx: 3 },
  // 末尾两组快连击双音（与左侧键盘手 C3 / C#3 长按并置）
  { sec: 159.723, padIdx: 1, isDoubleEnd: true },
  { sec: 160.055, padIdx: 2, isDoubleEnd: true },
  { sec: 161.031, padIdx: 2, isDoubleEnd: true },
  { sec: 161.219, padIdx: 3, isDoubleEnd: true },
];

export interface SampledE014BassState {
  active: boolean;
  /** 当前被按下的音高（null 表示未按键） */
  pressedNote: E014BassNoteName | null;
  /** 按键下压强度 0..1 */
  pressDepth: number;
  /** 是否处于末尾长音按住状态 */
  isLongHold: boolean;
  /** 距离最近命中时间的秒数（用于短促音符高光） */
  sinceHit: number;
}

export function sampleE014BassState(sec: number): SampledE014BassState {
  if (sec < E014_DRAW_SEC || sec > E014_RELEASE_SEC + 0.1) {
    return {
      active: false,
      pressedNote: null,
      pressDepth: 0,
      isLongHold: false,
      sinceHit: 99,
    };
  }

  for (let i = E014_BASS_EVENTS.length - 1; i >= 0; i--) {
    const ev = E014_BASS_EVENTS[i];
    const dt = sec - ev.sec;
    if (dt < 0) continue;

    if (ev.isLong && ev.holdEndSec !== undefined) {
      if (sec <= ev.holdEndSec) {
        const attack = Math.min(1, dt / 0.045);
        const release =
          sec > ev.holdEndSec - 0.08
            ? Math.max(0, (ev.holdEndSec - sec) / 0.08)
            : 1;
        return {
          active: true,
          pressedNote: ev.note,
          pressDepth: Math.min(attack, release),
          isLongHold: true,
          sinceHit: dt,
        };
      }
      break;
    }

    // 短音：避免与下一个音重叠，最短保持 0.11s、最长 0.20s，干脆按下并回弹
    const nextEv = E014_BASS_EVENTS[i + 1];
    const gapToNext = nextEv ? nextEv.sec - ev.sec : 0.25;
    const dur = Math.min(0.18, Math.max(0.095, gapToNext * 0.72));
    if (dt <= dur) {
      const attack = Math.min(1, dt / 0.028);
      const decay =
        dt > dur * 0.45 ? Math.max(0, 1 - (dt - dur * 0.45) / (dur * 0.55)) : 1;
      return {
        active: true,
        pressedNote: ev.note,
        pressDepth: Math.min(attack, decay),
        isLongHold: false,
        sinceHit: dt,
      };
    }
    break;
  }

  return {
    active: false,
    pressedNote: null,
    pressDepth: 0,
    isLongHold: false,
    sinceHit: 99,
  };
}

export interface SampledE014ChipState {
  active: boolean;
  pressedPad: 0 | 1 | 2 | 3 | null;
  pressDepth: number;
  sinceHit: number;
  /** 最近一次按的键位（未命中时让左爪停在附近待命，不乱晃） */
  lastPad: 0 | 1 | 2 | 3;
}

export function sampleE014ChipState(sec: number): SampledE014ChipState {
  if (sec < E014_DRAW_SEC || sec > E014_RELEASE_SEC + 0.1) {
    return {
      active: false,
      pressedPad: null,
      pressDepth: 0,
      sinceHit: 99,
      lastPad: 0,
    };
  }

  let lastPad: 0 | 1 | 2 | 3 = 0;
  for (let i = E014_CHIP_EVENTS.length - 1; i >= 0; i--) {
    const ev = E014_CHIP_EVENTS[i];
    const dt = sec - ev.sec;
    if (dt < 0) continue;
    lastPad = ev.padIdx;

    // 末尾双音连击间隔最小约 0.188s，用 0.12s 干脆点按并回弹，保证两声清清楚楚分开
    const nextEv = E014_CHIP_EVENTS[i + 1];
    const gapToNext = nextEv ? nextEv.sec - ev.sec : 0.22;
    const dur = Math.min(0.135, Math.max(0.085, gapToNext * 0.64));
    if (dt <= dur) {
      const attack = Math.min(1, dt / 0.022);
      const decay =
        dt > dur * 0.35 ? Math.max(0, 1 - (dt - dur * 0.35) / (dur * 0.65)) : 1;
      return {
        active: true,
        pressedPad: ev.padIdx,
        pressDepth: Math.min(attack, decay),
        sinceHit: dt,
        lastPad,
      };
    }
    break;
  }

  return {
    active: false,
    pressedPad: null,
    pressDepth: 0,
    sinceHit: 99,
    lastPad,
  };
}
