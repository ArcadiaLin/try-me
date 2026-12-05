import { VIDEO_FPS } from "../video-spec.ts";
import {
  beatGridFrame,
  beatPosition,
  beatPulseEnvelope,
  fitBeatGrid,
  rhythmMotion,
  sampleRhythmPlan,
  sampleStageKeyboard,
  type BeatGrid,
  type ClawdRhythmMotion,
  type RhythmKey,
  type RhythmPlan,
  type StageKeyboardState,
  type StageKeyboardZoneState,
} from "./rhythm-timing.ts";
import { VERSE1_RHYTHM } from "./verse1-rhythm.ts";

export {
  beatGridFrame,
  beatPosition,
  beatPulseEnvelope,
  fitBeatGrid,
  rhythmMotion,
  sampleRhythmPlan,
  sampleStageKeyboard,
  VERSE1_RHYTHM,
  type BeatGrid,
  type ClawdRhythmMotion,
  type RhythmKey,
  type RhythmPlan,
  type StageKeyboardState,
  type StageKeyboardZoneState,
};

export type Verse1PlanId = (typeof VERSE1_RHYTHM.plans)[number]["id"];

/**
 * 终局副歌采样级剪辑：私有派生 FLAC + 40ms 互补余弦交叉淡化，原音轨不变。
 * 用户指定 181.893s / 199.823s；局部波形相关性对齐将后点微调至 199.836939s。
 * 由 tools/audio-analyzer/repair-final-chorus.py 在 44100Hz 原音源上复现。
 */
export const FINAL_CHORUS_CUT_SEC = 181.893;
export const FINAL_CHORUS_SKIP_SEC = 791328 / 44100;
export const FINAL_CHORUS_RESUME_SEC = FINAL_CHORUS_CUT_SEC + FINAL_CHORUS_SKIP_SEC;
export const FINAL_CHORUS_SMOOTH_AUDIO = "private/audio/try-me-final-chorus-smooth.flac";
/** 终局谢幕叠加音效（私有音频，与主曲同目录，静音预览时自动跳过） */
export const FINALE_AUDIENCE_CLAPPING_AUDIO = "private/audio/audience-clapping.wav";
export const FINALE_AUDIENCE_CHEERING_AUDIO = "private/audio/audience-cheering.mp3";
/** Round both endpoints independently so audio, lyrics and rhythm share one cut. */
export function finalChorusAudioEdit(fps: number) {
  const cutFrame = Math.round(FINAL_CHORUS_CUT_SEC * fps);
  const resumeFrame = Math.round(FINAL_CHORUS_RESUME_SEC * fps);
  return { cutFrame, resumeFrame, skipFrames: resumeFrame - cutFrame };
}
export const FINAL_CHORUS_CROSSFADE_SEC = 0.04;

/** 开场演出前留白（4.0s）：电子琴已在胸前，Clawd 先向观众招手 → 闭眼深呼吸 → 正式起乐 */
export const PRE_SHOW_LEAD_SEC = 4.0;
/** 开场留白 (4s) + 终局副歌合并剪辑 + 8 秒谢幕掌声与熄灯余韵总时长：204.0s (12240 帧 @ 60fps) */
export const VERSE1_MV_DURATION_SEC = 200.0 + PRE_SHOW_LEAD_SEC;
export const VERSE1_MV_FPS = VIDEO_FPS;
export const VERSE1_MV_FRAMES = Math.round(
  VERSE1_MV_DURATION_SEC * VERSE1_MV_FPS,
); // 12240

export interface Verse1EventMeta {
  id: string;
  startSec: number;
  endSec: number;
  lyric: string;
  summary: string;
}

export const VERSE1_EVENTS: readonly Verse1EventMeta[] = [
  {
    id: "L066",
    startSec: 0.0,
    endSec: 18.224,
    lyric: "(Intro — 前奏合成器律动)",
    summary: "呼吸眨眼待机 → 贴地左右换重心",
  },
  {
    id: "L001",
    startSec: 18.525,
    endSec: 22.721,
    lyric: "Hey, let's go, I can take it",
    summary: "看向观众短挥手 → 重心前送 → 自信小幅蹲起",
  },
  {
    id: "L002",
    startSec: 22.721,
    endSec: 25.221,
    lyric: "What do you want to know?",
    summary: "轻侧身歪头 + 前足邀请提问 → 留白停顿与视线回正",
  },
  {
    id: "L003",
    startSec: 27.161,
    endSec: 31.695,
    lyric: "得意なことを",
    summary: "收拢姿态 → 抬头挺身 → 两次差幅点头",
  },
  {
    id: "L004",
    startSec: 31.695,
    endSec: 34.026,
    lyric: "自己アピール",
    summary: "前足朝胸口示意 → 向外展开展示 → 平滑回稳",
  },
  {
    id: "L064",
    startSec: 34.026,
    endSec: 36.371,
    lyric: "(间奏 — 蹲下缩入后台待命)",
    summary: "贴地蹲起 → 缩小钻入地面命令行待命框 [ > _ ]",
  },
  {
    id: "L005",
    startSec: 36.371,
    endSec: 38.429,
    lyric: "I can appear as and when you need",
    summary:
      "Web / Desktop / CLI 三端依次唤出 → 从终端跃出至左侧落地左倾踉跄 (> <)",
  },
  {
    id: "L006",
    startSec: 38.429,
    endSec: 40.828,
    lyric: "365日",
    summary:
      "稳住重心看向右侧 GitHub 热力图 (1→365) → 句尾「日」字轻快双拍明显点头",
  },
  {
    id: "L007",
    startSec: 40.8,
    endSec: 42.91,
    lyric: "I speak different languages",
    summary: "五行气泡四语同时打字推进 + 第五行 ...（Clawd 不张嘴）",
  },
  {
    id: "L008",
    startSec: 42.91,
    endSec: 45.151,
    lyric: "And people get what I mean",
    summary: "气泡平滑移至正上方 + 两侧极简听众滑入点头回应 → 退场",
  },
  {
    id: "L009",
    startSec: 45.36,
    endSec: 47.58,
    lyric: "中学生の頃は",
    summary: "眼镜与3D立体书同时入场 + 双手滑向胸前捧书 + 背后深绿参数场",
  },
  {
    id: "L010",
    startSec: 47.58,
    endSec: 49.892,
    lyric: "I was the best in every class",
    summary: "三项能力汇成 TOP CLASS 小奖章 + 抬头挺身 → 镜右书左同时退场",
  },
  {
    id: "L011",
    startSec: 49.892,
    endSec: 52.576,
    lyric: "ブラバン部で楽器も吹けるよ",
    summary: "小号从右滑入接住 → 抬起吹奏飘出音符 → 放低向右送出",
  },
  {
    id: "L065",
    startSec: 52.576,
    endSec: 53.549,
    lyric: "(ほら！)",
    summary: "极速贴地回弹 + ^ ^ 微笑弯眼 + 右上红底黄边手写『ほら！』",
  },
  {
    id: "L013",
    startSec: 55.168,
    endSec: 58.317,
    lyric: "But sometimes if I think too hard",
    summary: "放松闭眼深呼吸 + 小幅跟拍 + 终端状态词思考气泡渐显并持续轻微浮动",
  },
  {
    id: "L014",
    startSec: 58.317,
    endSec: 62.212,
    lyric: "I forget that I'm a superstar",
    summary: "气泡停转瘪掉清场 → superstar 卡点突然摆出 Dab 短暂得意定姿 → 收势",
  },
  {
    id: "L069",
    startSec: 62.212,
    endSec: 62.689,
    lyric: "(间奏 — 回归基础站姿迎接副歌)",
    summary: "Dab 收势完毕，回归干净待机站姿衔接 L015",
  },
  {
    id: "L015",
    startSec: 62.689,
    endSec: 64.982,
    lyric: "Try me! Try me!",
    summary: "超快速缩回终端 → 右下角近景探头（不招手）→ 缩回后从视频底边 3/4 终端宽度双拳扒窗钻出 + ±30° 错落卡通歌词",
  },
  {
    id: "L016",
    startSec: 64.982,
    endSec: 67.205,
    lyric: "'Cause I bet I got what you really need",
    summary: "底边缩回 → 弹回舞台中央并偏左让位 → 右侧弹出波普魔术礼盒，66.134s 重拍弹开跃出 </> / 灯泡 / 音符（</> 无缝交接给 L017）",
  },
  {
    id: "L017",
    startSec: 67.495,
    endSec: 71.613,
    lyric: "I'm quick to learn and I can work with people in a team",
    summary: "L016 </> 贴纸在右侧放大为 Git 文档窗口（先慢看后狂滚）→ Clawd 回中 → Cowork 控件与人类光标点击协作 → 左侧 spawn 小 Clawd 捧任务书看向主角并收到背面随拍轻晃",
  },
  {
    id: "L018",
    startSec: 71.613,
    endSec: 73.975,
    lyric: "Try me! Try me!",
    summary: "第一声主角中央弹跳高举右爪亮相 + 小 Clawd 齐跳呼应 → 小 Clawd 抛物线跃上主角头顶叠罗汉高举双爪（双底鼓共振）+ 两组对称 TRY ME! 大字 → 句尾跳回左侧",
  },
  {
    id: "L019",
    startSec: 73.975,
    endSec: 76.51,
    lyric: "Did you know I can do anything?",
    summary: "主角与左侧小 Clawd 轻巧偏左让位，右侧弹出 Claude Code `/` 斜杠命令补全菜单并高速扫过各项停在高亮 /anything",
  },
  {
    id: "L020",
    startSec: 76.521,
    endSec: 80.98,
    lyric: "Just witness this impressive list of my activities:",
    summary: "右侧面板切换为 `cat ./activities.md`，卡拍逐行亮出 [01] Business / [02] Dancing / [03] Throwing a party... 衔接 L021",
  },
  {
    id: "L021",
    startSec: 81.15,
    endSec: 83.439,
    lyric: "Business!",
    summary: "Project Vend 商战梗：自动售货机砸落舞台、背后展开收益暴跌图，售货机吐出实心钨块 (74 W)，Clawd 错愕后走过去挡住用脚偷偷踢飞",
  },
  {
    id: "L022",
    startSec: 83.496,
    endSec: 85.206,
    lyric: "Dancing!",
    summary: "Claude Plays DDR 跳舞机：上方亮起 ← ↓ ↑ → 方向键与 PERFECT! / COMBO 判定，脚底亮起 4 键跳舞毯，主角卡拍左滑 / 压蹲 / 跳起 / 右滑",
  },
  {
    id: "L023",
    startSec: 85.531,
    endSec: 90.25,
    lyric: "Throwing a party... with you!",
    summary: "右上角常驻 `/team` 终端炸出 3 只小 Clawd 组成 4+1 常驻乐队不退场，同一终端展开 `with you!` 人类审批框点击 Allowed! 全员欢呼",
  },
  {
    id: "L024",
    startSec: 90.268,
    endSec: 94.645,
    lyric: "聞いてほしいの",
    summary: "派对狂欢轻柔收束、收起乐器，顶部垂降波普舞台星空布景；随下行合成器至 1:33.667 一颗流星划过，大 Clawd 轻柔环顾 4 只小 Clawd，#3 渔夫帽分心追看流星",
  },
  {
    id: "L025",
    startSec: 94.645,
    endSec: 99.12,
    lyric: "私のこと",
    summary: "大 Clawd 胸前系上波普小领带、挺胸深吸一口气安详闭眼；台下 4 只小 Clawd 同步完全一致地歪头与模仿",
  },
  {
    id: "L026",
    startSec: 99.126,
    endSec: 103.68,
    lyric: "All you guys are the same, oh",
    summary: "大 Clawd 睁眼扫视 4 只小 Clawd 发现它们头顶冒出完全一样的反应气泡，无奈摊爪吐槽；句尾星空布景与领带收起",
  },
  {
    id: "L027",
    startSec: 103.724,
    endSec: 108.03,
    lyric: "Just so predictable",
    summary: "舞台上方展开 Decoder-only 模型 Next-Token 预测流与 Softmax Top-3 概率条，卡重拍 predictable (99.4%) 弹性落槽锁死",
  },
  {
    id: "L028",
    startSec: 108.1,
    endSec: 110.457,
    lyric: "短所は頑固なところ",
    summary: "四只小 Clawd 下凳排开律动，#1 拿出玩具口风琴开始 E003 演奏",
  },
  {
    id: "L029",
    startSec: 110.457,
    endSec: 112.594,
    lyric: "I like to stick to my principles",
    summary: "#1 口风琴 E004 半音上行演奏，大 Clawd 中央基础律动",
  },
  {
    id: "L030",
    startSec: 112.594,
    endSec: 114.83,
    lyric: "いつも前向きに行こうよ",
    summary: "#1 口风琴 E005 短应答，大 Clawd 中央基础律动",
  },
  {
    id: "L031",
    startSec: 114.834,
    endSec: 117.063,
    lyric: "それがモットー",
    summary: "#2 拿出彩色马林巴敲奏 E006（E3-F3-F3-G3-G♯3-G♯3）",
  },
  {
    id: "L032",
    startSec: 117.063,
    endSec: 119.27,
    lyric: "I'm gonna make it to the top",
    summary: "#1 口风琴 E007 演奏，大 Clawd 中央基础律动",
  },
  {
    id: "L033",
    startSec: 119.304,
    endSec: 121.55,
    lyric: "夢を叶えたいの",
    summary: "#1 口风琴 E008 演奏，大 Clawd 中央基础律动",
  },
  {
    id: "L034",
    startSec: 121.556,
    endSec: 125.841,
    lyric: "But when I do I can promise I won't stop (yeah right)",
    summary: "#1 口风琴 E009 尾句上行，#4 准备管乐效果器",
  },
  {
    id: "L035",
    startSec: 125.841,
    endSec: 127.96,
    lyric: "Try me! Try me!",
    summary: "副歌 2 开场：#4 拿出铜管吹奏 E010 管乐效果器长音铺垫",
  },
  {
    id: "L036",
    startSec: 127.96,
    endSec: 130.25,
    lyric: "'Cause I bet I got what you really need",
    summary: "#4 续接 E011 管乐效果器短衔接，大 Clawd 中央基础律动",
  },
  {
    id: "L037",
    startSec: 130.264,
    endSec: 134.77,
    lyric: "I'm quick to learn and I can work with people in a team",
    summary: "#2 亮出银色小三角铁卡 4 声下行敲击 E012（E4-C4-B3-A3）",
  },
  {
    id: "L038",
    startSec: 134.792,
    endSec: 136.835,
    lyric: "Try me! Try me!",
    summary: "副歌 2 第二声 Try me!，小乐队保持持器律动",
  },
  {
    id: "L039",
    startSec: 136.835,
    endSec: 139.29,
    lyric: "Did you know I can do anything?",
    summary: "#3 拿出塑料竖笛按 4/2 拍上行吹奏 E013（B3-C4-D4-E4）",
  },
  {
    id: "L040",
    startSec: 139.32,
    endSec: 143.987,
    lyric: "Just witness this impressive list of my activities",
    summary: "副歌 2 收束，4 只小 Clawd 持乐器齐声律动收尾",
  },
] as const;

/**
 * 根据当前帧采样指定动作计划 (planId) 的重定时进度
 */
export function sampleVerse1PlanProgress(
  authoredFrame: number,
  planId: Verse1PlanId,
): number {
  const plan = VERSE1_RHYTHM.plans.find((p) => p.id === planId);
  if (!plan) {
    throw new Error(`Unknown Verse 1 rhythm plan: ${planId}`);
  }
  return sampleRhythmPlan(authoredFrame, plan);
}

/**
 * 查找当前秒数激活的歌词事件（供 HUD 检视栏显示）
 */
export function findActiveVerse1Event(sec: number): Verse1EventMeta {
  return (
    VERSE1_EVENTS.find((ev) => sec >= ev.startSec && sec < ev.endSec) ??
    VERSE1_EVENTS.slice()
      .reverse()
      .find((ev) => sec >= ev.startSec) ??
    VERSE1_EVENTS[0]
  );
}
