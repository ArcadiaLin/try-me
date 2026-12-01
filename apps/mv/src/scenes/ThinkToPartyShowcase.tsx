import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { withOutputCanvas } from "../components/OutputCanvas";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../styles/palette";
import { VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";
import { TryMeVerse1MV, type TryMeVerse1MVProps } from "./TryMeVerse1MV";

/**
 * 专门用于导出展示的连续片段：从 L013 "think too hard" (54.80s) 至 L023 派对收尾 (90.25s)
 * 左上角附带极简终端风设计思路与彩蛋导览卡，不遮挡舞台主体与顶部导航栏。
 */
export const THINK_TO_PARTY_START_SEC = 54.8;
export const THINK_TO_PARTY_END_SEC = 90.25;
export const THINK_TO_PARTY_FRAMES = Math.round(
  (THINK_TO_PARTY_END_SEC - THINK_TO_PARTY_START_SEC) * VIDEO_FPS,
);

const MONO_FONT =
  '"Cascadia Mono", "JetBrains Mono", Consolas, "PingFang SC", "Microsoft YaHei", monospace';

interface DesignNoteSpec {
  id: string;
  startSec: number;
  endSec: number;
  tag: string;
  title: string;
  body: string;
  accent: string;
}

const DESIGN_NOTES: readonly DesignNoteSpec[] = [
  {
    id: "L013",
    startSec: 54.8,
    endSec: 58.32,
    tag: "L013",
    title: "过度思考过热",
    body: "Claude Code 陶土棕状态词逼近 + Thinking Effort 温度计 (low→max) 升温，同步额头涨红与头顶喷蒸汽。",
    accent: CLAWD_TERRACOTTA,
  },
  {
    id: "L014",
    startSec: 58.32,
    endSec: 62.69,
    tag: "L014",
    title: "Superstar 卡点爆发",
    body: "1:01:01 强拍一帧清场：温度计与状态词原地爆散为漫画烟雾，礼炮齐射，Clawd 弹跳酷闭眼 Dab。",
    accent: POP_PALETTE.yellow,
  },
  {
    id: "L015",
    startSec: 62.69,
    endSec: 64.98,
    tag: "L015",
    title: "Try me! 破框互动",
    body: "极速缩回终端后打破舞台边界：先从右下角近景探头，再从底边双拳扒窗钻出，配 ±30° 贴纸大字。",
    accent: POP_PALETTE.pink,
  },
  {
    id: "L016",
    startSec: 64.98,
    endSec: 67.49,
    tag: "L016",
    title: "波普魔术礼盒",
    body: "糖果色礼盒卡拍弹开跃出 </>、灯泡与音符；保留 </> 贴纸无缝交接给下一句。",
    accent: POP_PALETTE.mint,
  },
  {
    id: "L017",
    startSec: 67.49,
    endSec: 71.61,
    tag: "L017",
    title: "快速读文档 × Cowork",
    body: "</> 变形为 Git 文档先慢看后狂滚；人类光标激活 Claude Cowork，召唤第 1 只贝雷帽小 Clawd 协作。",
    accent: POP_PALETTE.lime,
  },
  {
    id: "L018",
    startSec: 71.61,
    endSec: 73.98,
    tag: "L018",
    title: "双人叠罗汉接力",
    body: "与 L015 独角戏形成反差：小 Clawd 沿动态虚线抛物线跃上主角头顶叠罗汉，双底鼓共振。",
    accent: POP_PALETTE.yellow,
  },
  {
    id: "L019",
    startSec: 73.98,
    endSec: 76.51,
    tag: "L019",
    title: "/ 斜杠菜单 & 黎曼彩蛋",
    body: "1:16 精准扫至 /anything；/math 埋入「Prove ζ(s)=0 · Lean ✓」致敬 Anthropic 黎曼猜想形式化证明。",
    accent: CLAWD_TERRACOTTA,
  },
  {
    id: "L020",
    startSec: 76.51,
    endSec: 80.82,
    tag: "L020",
    title: "cat ./activities.md",
    body: "切换活动清单卡拍点亮三项预告，双 Clawd 眼神与身体仰俯角逐行追随。",
    accent: POP_PALETTE.mint,
  },
  {
    id: "L021",
    startSec: 80.82,
    endSec: 83.46,
    tag: "L021",
    title: "Project Vend 商战梗",
    body: "致敬官方实验「Claudius 售货机」：收益暴跌还吐出实心钨块 (74 W)，豆豆眼错愕后悄悄踢飞；小 Clawd 开始弹琴伴奏。",
    accent: POP_PALETTE.shoutRedLight,
  },
  {
    id: "L022",
    startSec: 83.46,
    endSec: 85.46,
    tag: "L022",
    title: "Claude Plays DDR",
    body: "致敬官方直播「Claude Plays Pokémon」方向键操控，做成 DDR 跳舞机：按 ← ↓ → ↑ 踩满 4 拍收在正中。",
    accent: POP_PALETTE.yellow,
  },
  {
    id: "L023",
    startSec: 85.46,
    endSec: 90.25,
    tag: "L023",
    title: "/team 常驻乐队 × 审批",
    body: "右上角终端 /team 炸出 3 只空翻小 Clawd 组成 4+1 常驻乐队；同一终端弹出审批框，1:28.00 人类点击 Allowed! 全员开趴。",
    accent: POP_PALETTE.pink,
  },
] as const;

const DesignNoteOverlay: React.FC<{ sec: number }> = ({ sec }) => {
  const note =
    DESIGN_NOTES.find((n) => sec >= n.startSec && sec < n.endSec) ??
    DESIGN_NOTES[DESIGN_NOTES.length - 1];
  if (!note) return null;

  const fadeIn = smoothStep(sec, note.startSec, note.startSec + 0.16);
  const fadeOut = 1 - smoothStep(sec, note.endSec - 0.12, note.endSec);
  const opacity = clamp01(fadeIn * fadeOut);

  return (
    <AbsoluteFill style={{ zIndex: 30, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 18,
          width: 280,
          padding: "9px 12px",
          borderRadius: 10,
          backgroundColor: "rgba(11, 15, 24, 0.86)",
          border: "1px solid rgba(148, 163, 184, 0.25)",
          borderLeft: `3.5px solid ${note.accent}`,
          fontFamily: MONO_FONT,
          opacity,
          transform: `translateY(${(1 - fadeIn) * -4}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: "#0B0F18",
              backgroundColor: note.accent,
              padding: "1px 6px",
              borderRadius: 4,
              letterSpacing: 0.4,
            }}
          >
            {note.tag}
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: 0.2,
            }}
          >
            {note.title}
          </span>
        </div>
        <div
          style={{
            fontSize: 11.5,
            lineHeight: 1.48,
            color: "#CBD5E1",
            fontWeight: 500,
          }}
        >
          {note.body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ThinkToPartyShowcaseScene: React.FC<
  Omit<TryMeVerse1MVProps, "startSec">
> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = THINK_TO_PARTY_START_SEC + frame / fps;

  return (
    <AbsoluteFill>
      <TryMeVerse1MV {...props} startSec={THINK_TO_PARTY_START_SEC} />
      <DesignNoteOverlay sec={sec} />
    </AbsoluteFill>
  );
};

const ThinkToPartyShowcaseOutput = withOutputCanvas(ThinkToPartyShowcaseScene);

export const ThinkToPartyShowcaseComposition: React.FC = () => {
  return (
    <Composition
      id="ThinkToPartyShowcase"
      component={ThinkToPartyShowcaseOutput}
      durationInFrames={THINK_TO_PARTY_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        silentPreview: false,
        showHud: false,
      }}
    />
  );
};
