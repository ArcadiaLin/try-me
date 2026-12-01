import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import {
  MINI_CLAWD_STANDARD_BOTTOM,
  MINI_CLAWD_STANDARD_WIDTH,
} from "../components/clawd/MiniClawdSquad";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdPose } from "../components/clawd/types";
import {
  ChorusCoworkPanel,
  ChorusQuickLearnDocs,
} from "../components/environment/ChorusCoworkStage";
import { POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * L017（I'm quick to learn and I can work with people in a team，67.495s–71.613s）：
 * - 67.18s–67.48s：无缝接管 L016 百宝箱留下的 </> 贴纸牌，在舞台右侧丝滑放大变形为 Git 项目文档窗口；
 * - 67.48s–68.05s：慢速辨认期，清晰展示目录树与 Markdown 预览；Clawd 留在左侧（x = -132）专注看向右侧；
 * - 68.05s–68.938s：极速狂滚到看不清（高速残影色条流 + 48/48 计数飙升）；
 * - 68.938s–69.45s：刹停闪出 ✓ Got it!，Clawd 笑眼点头，文档窗口向右收起，同时 Clawd 回正到舞台中央（x = 0）；
 * - 69.499s–70.620s：舞台左上方弹出 Claude Desktop `[ Chat | Cowork | Code ]` 控件，人类白色光标点击激活 Cowork 并展开协作任务卡；
 * - 70.620s–71.613s：在舞台左侧（x = -265）spawn 第 1 个小 Clawd agent（D027 跨段保留），手捧迷你任务书看向主角，
 *   71.22s–71.48s 看完后把任务书收到背面，随即留在左侧随全局节拍轻快晃动。
 */
export const L017_MORPH_START_SEC = 67.18;
export const L017_MORPH_END_SEC = 67.48;
export const L017_START_SEC = 67.495;
export const L017_FAST_SCROLL_START_SEC = 68.05;
export const L017_DOCS_DONE_SEC = 68.938;
export const L017_DOCS_EXIT_START_SEC = 69.24;
export const L017_DOCS_EXIT_END_SEC = 69.46;

export const L017_COWORK_ENTER_SEC = 69.499;
export const L017_COWORK_CLICK_SEC = 69.76;
/** 小 Clawd 从上方 Cowork 窗口探出并加速降落的起始时刻 */
export const L017_MINI_DROP_START_SEC = 70.36;
/** 小 Clawd 降落触地锁死时刻（对齐军鼓+鼓掌重拍 70.620s） */
export const L017_MINI_SPAWN_SEC = 70.62;
export const L017_TASK_STOW_START_SEC = 71.32;
export const L017_TASK_STOW_END_SEC = 71.54;
export const L017_COWORK_EXIT_START_SEC = 71.34;
export const L017_COWORK_EXIT_END_SEC = 71.58;
export const L017_END_SEC = 71.613;

const LEFT_DOCS_CLAWD_X = -132;
const MINI_CLAWD_X = -268;
/** 全曲小 Clawd Agent 统一宽度与台面基准 bottom（脚底与主角 width=310 @ bottom=162 齐平） */
export const MINI_CLAWD_WIDTH = MINI_CLAWD_STANDARD_WIDTH;
export const MINI_CLAWD_BOTTOM = MINI_CLAWD_STANDARD_BOTTOM;

/**
 * 主角 Clawd 在 L017 的舞台位置：
 * - 上半句（67.495s–69.24s）：延续 L016 的左侧站位（x = -132）看右侧 Git 文档窗口；
 * - 69.24s–69.52s：上半句完成，顺滑回正到舞台正中央（x = 0）迎接下半句 Cowork。
 */
export function resolveChorusCoworkPlacement(sec: number): ClawdStagePlacement {
  const returnToCenter = smoothStep(sec, 69.24, 69.52);
  const x = LEFT_DOCS_CLAWD_X * (1 - returnToCenter);

  // 68.938s 读完文档与 70.620s 小 Clawd spawn 时各给一次克制轻快小弹跳感
  const doneHop =
    sec >= L017_DOCS_DONE_SEC && sec <= L017_DOCS_DONE_SEC + 0.14
      ? -10 * Math.sin(clamp01((sec - L017_DOCS_DONE_SEC) / 0.14) * Math.PI)
      : 0;

  return {
    x,
    y: doneHop,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/**
 * 主角 Clawd 在 L017 的视线、表情与手势编排
 */
export function resolveChorusCoworkActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // 极速狂滚期间（68.05s–68.94s）微微前倾并带一点高频专注微点头，眼神随浏览上下微动（眼镜同步跟随）
  const fastScan =
    smoothStep(sec, L017_FAST_SCROLL_START_SEC, L017_FAST_SCROLL_START_SEC + 0.12) *
    (1 - smoothStep(sec, L017_DOCS_DONE_SEC - 0.06, L017_DOCS_DONE_SEC));
  const scanBob = fastScan * Math.sin(sec * Math.PI * 12) * 0.25;
  const browseLookOscY =
    sec >= 67.5 && sec < L017_DOCS_DONE_SEC
      ? fastScan > 0.1
        ? Math.sin(sec * Math.PI * 10) * 0.16
        : Math.sin((sec - 67.5) * Math.PI * 2.4) * 0.12
      : 0;

  // 视线：看右侧文档（带浏览微动）-> 回正看左上方 Cowork 人类光标 -> 看左侧新 spawn 的小 Clawd
  const lookX = interpolate(
    sec,
    [67.48, 69.18, 69.48, 69.65, 70.52, 70.68, 71.48, 71.62],
    [0.42, 0.42, 0, -0.24, -0.24, -0.44, -0.36, 0],
    CLAMP,
  );
  const lookY =
    interpolate(
      sec,
      [67.48, 69.18, 69.48, 69.65, 70.52, 70.68, 71.48, 71.62],
      [-0.14, -0.14, 0, -0.24, -0.22, 0.04, 0.02, 0],
      CLAMP,
    ) + browseLookOscY;

  // 前半段浏览窗口：
  // 1) 眼镜复用 L009 GlassesOutfit（actor.glassesProgress：0->1 左侧旋入配合右手抬手戴上；1->2 复用 L009 向右侧旋出退场）；
  // 2) 角色左手（画面右侧爪，靠近文档窗口）在 67.58s–69.38s 伸出握住放大镜手柄，斜向右上方对准文档窗口浏览。
  const glassesProgress =
    sec < 67.44 || sec > 69.48
      ? 0
      : sec < 68.9
        ? smoothStep(sec, 67.46, 67.78)
        : 1 + smoothStep(sec, 69.12, 69.44);

  const putGlassesArm =
    smoothStep(sec, 67.44, 67.62) * (1 - smoothStep(sec, 67.74, 67.92));
  const holdLoupeArm =
    smoothStep(sec, 67.56, 67.76) * (1 - smoothStep(sec, 69.14, 69.34));
  const loupeScanY =
    holdLoupeArm *
    (fastScan > 0.1
      ? Math.sin(sec * Math.PI * 11) * 0.42
      : Math.sin((sec - 67.7) * Math.PI * 2.2) * 0.22);

  // 人类点击 Cowork 后友好抬左爪示意；小 Clawd 降落亮相后露出 ^ ^ 笑眼热情回应
  const greetCowork =
    smoothStep(sec, L017_COWORK_CLICK_SEC, L017_COWORK_CLICK_SEC + 0.12) *
    (1 - smoothStep(sec, L017_MINI_SPAWN_SEC - 0.05, L017_MINI_SPAWN_SEC + 0.08));
  const greetMini =
    smoothStep(sec, L017_MINI_SPAWN_SEC, L017_MINI_SPAWN_SEC + 0.12) *
    (1 - smoothStep(sec, 71.36, 71.56));

  const isHappy =
    (sec >= L017_DOCS_DONE_SEC && sec < L017_DOCS_DONE_SEC + 0.36) ||
    (sec >= L017_MINI_SPAWN_SEC + 0.04 && sec < 71.42);

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetY: idle.bodyOffsetY + scanBob,
    torsoTiltDeg:
      idle.torsoTiltDeg +
      2.6 * fastScan -
      3.0 * greetMini,
    // 画面左侧爪（角色右手）：抬手配合戴上眼镜，后半句向左侧 Cowork & 小 Clawd 致意
    leftArmExtend:
      idle.leftArmExtend +
      0.22 * putGlassesArm +
      0.28 * greetCowork +
      0.34 * greetMini,
    leftArmOffsetY:
      idle.leftArmOffsetY -
      1.25 * putGlassesArm -
      0.55 * greetCowork -
      0.68 * greetMini,
    // 画面右侧爪（角色左手，靠近文档窗口）：稳稳握住放大镜手柄下端
    rightArmExtend: idle.rightArmExtend + 0.38 * holdLoupeArm,
    rightArmOffsetY: idle.rightArmOffsetY - 0.45 * holdLoupeArm + loupeScanY,
  };

  return {
    ...base,
    action: "idle",
    eyes: isHappy ? "happy" : "normal",
    glassesProgress,
    lookOffset: { x: lookX, y: lookY },
    pose,
  };
}

/**
 * L017 前半句主角放大镜道具层（眼镜已直接复用 L009 GlassesOutfit）：
 * - 入场（67.56s–67.78s）：由画面右侧爪（角色左手）自然拿出并握住手柄底部，镜片圆框斜向右上方（+38°）对准右侧 Git 项目文档窗口；
 * - 退场（69.12s–69.44s）：复用 L009 风格，与眼镜同步带着轻旋向右侧飞出淡出。
 */
const QuickLearnLoupe: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < 67.52 || sec > 69.48) return null;

  const returnToCenter = smoothStep(sec, 69.24, 69.52);
  const clawdCx = 640 + LEFT_DOCS_CLAWD_X * (1 - returnToCenter);

  // 入场：从左手爪尖弹出握稳；退场：复用 L009 向右侧旋飞离场
  const enterT = smoothStep(sec, 67.56, 67.78);
  const exitT = smoothStep(sec, 69.12, 69.44);

  const isFast = sec >= L017_FAST_SCROLL_START_SEC && sec < L017_DOCS_DONE_SEC;
  const scanOscY =
    (isFast
      ? Math.sin(sec * Math.PI * 11) * 7
      : Math.sin((sec - 67.7) * Math.PI * 2.2) * 5) *
    (1 - exitT);

  // 握持支点严格落在画面右侧爪（角色左手）的爪部中心：(clawdCx + 99, 464)
  // 旋转中心设为手柄握持处 (0, 0)，手柄向上延伸、镜片圆框在正上方，整体顺时针旋转 +38° 即完美斜向右上方对准文档！
  const gripX =
    clawdCx +
    99 +
    interpolate(enterT, [0, 1], [-18, 0], CLAMP) +
    interpolate(exitT, [0, 0.22, 1], [0, -8, 165], CLAMP);
  const gripY =
    462 +
    scanOscY +
    interpolate(enterT, [0, 1], [16, 0], CLAMP) +
    interpolate(exitT, [0, 1], [0, -28], CLAMP);
  const rotDeg =
    interpolate(enterT, [0, 1], [12, 38], CLAMP) +
    (isFast ? Math.sin(sec * Math.PI * 11) * 4 * (1 - exitT) : 0) +
    interpolate(exitT, [0, 1], [0, 28], CLAMP);
  const scale = interpolate(enterT, [0, 0.72, 1], [0.45, 1.06, 1], CLAMP);
  const opacity =
    interpolate(enterT, [0, 0.28, 1], [0, 1, 1], CLAMP) *
    interpolate(exitT, [0, 0.78, 1], [1, 1, 0], CLAMP);

  if (opacity <= 0.01) return null;

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 7,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <g
        transform={`translate(${gripX}, ${gripY}) rotate(${rotDeg}) scale(${scale})`}
        opacity={opacity}
      >
        {/* 硬阴影（手柄在 (0, 8 -> 0, -26)，镜片在 (0, -56)） */}
        <g transform="translate(4, 5)" opacity={0.78}>
          <line
            x1={0}
            y1={10}
            x2={0}
            y2={-28}
            stroke={POP_PALETTE.ink}
            strokeWidth={15}
            strokeLinecap="round"
          />
          <circle cx={0} cy={-58} r={29} fill={POP_PALETTE.ink} />
        </g>

        {/* 手柄（底部 y=+10 稳稳被左手握住，向上伸向镜片） */}
        <line
          x1={0}
          y1={10}
          x2={0}
          y2={-28}
          stroke={POP_PALETTE.ink}
          strokeWidth={16}
          strokeLinecap="round"
        />
        <line
          x1={0}
          y1={10}
          x2={0}
          y2={-28}
          stroke={POP_PALETTE.mint}
          strokeWidth={8}
          strokeLinecap="round"
        />

        {/* 镜颈金属环 */}
        <rect
          x={-7}
          y={-32}
          width={14}
          height={9}
          rx={3}
          fill={POP_PALETTE.yellow}
          stroke={POP_PALETTE.ink}
          strokeWidth={3.4}
        />

        {/* 放大镜圆框与通透反光玻璃镜片（位于手柄斜右上方，精准指向右侧文档窗口） */}
        <circle
          cx={0}
          cy={-58}
          r={27}
          fill="rgba(141, 232, 220, 0.26)"
          stroke={POP_PALETTE.ink}
          strokeWidth={7.2}
        />
        <circle
          cx={0}
          cy={-58}
          r={27}
          fill="none"
          stroke={POP_PALETTE.cream}
          strokeWidth={2.5}
        />
        {/* 月牙反光高光 */}
        <path
          d="M -13 -68 A 15 15 0 0 1 -1 -74"
          fill="none"
          stroke={POP_PALETTE.creamLight}
          strokeWidth={4.2}
          strokeLinecap="round"
          opacity={0.92}
        />
      </g>
    </svg>
  );
};

/** 迷你波普纸质任务书（Clipboard），加宽加高以严丝合缝接上小 Clawd 扒窗式双前肢 */
const MiniTaskClipboard: React.FC<{
  x: number;
  y: number;
  scale: number;
  rotateDeg: number;
  opacity: number;
  checkedCount: number;
}> = ({ x, y, scale, rotateDeg, opacity, checkedCount }) => {
  if (opacity <= 0.01 || scale <= 0.02) return null;
  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      <g
        transform={`translate(${x}, ${y}) rotate(${rotateDeg}) scale(${scale})`}
        opacity={opacity}
      >
        {/* 硬偏移投影 */}
        <rect
          x={-37}
          y={-34}
          width={74}
          height={68}
          rx={9}
          fill={POP_PALETTE.ink}
          transform="translate(4, 5)"
        />
        {/* 纸板暖奶油底（宽 74px，左右两侧正好接上小 Clawd 扒窗式双前肢） */}
        <rect
          x={-37}
          y={-34}
          width={74}
          height={68}
          rx={9}
          fill={POP_PALETTE.cream}
          stroke={POP_PALETTE.ink}
          strokeWidth={4.4}
          strokeLinejoin="round"
        />
        {/* 顶部薄荷汽水青小夹子 */}
        <rect
          x={-16}
          y={-40}
          width={32}
          height={12}
          rx={4}
          fill={POP_PALETTE.mint}
          stroke={POP_PALETTE.ink}
          strokeWidth={3.6}
        />
        {/* 3 条清晰任务勾选行 */}
        {[0, 1, 2].map((row) => {
          const ry = -14 + row * 17;
          const done = row < checkedCount;
          return (
            <g key={row}>
              <rect
                x={-25}
                y={ry - 5.5}
                width={11}
                height={11}
                rx={2.5}
                fill={done ? POP_PALETTE.lime : POP_PALETTE.creamLight}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.5}
              />
              {done && (
                <path
                  d={`M -23 ${ry} L -20 ${ry + 3} L -16 ${ry - 3.5}`}
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <line
                x1={-8}
                y1={ry}
                x2={25 - (row === 2 ? 8 : 0)}
                y2={ry}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={0.8}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

export interface ChorusCoworkPerformanceProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
}

/**
 * L017 协同表演层：
 * - 右侧 Git 项目文档窗口（无缝承接 L016 </> 贴纸牌放大展开）；
 * - 左上方 Claude Desktop Cowork 控件 + 人类白色鼠标光标 + 人类协作任务卡；
 * - 左侧第 1 个小 Clawd agent（D027 跨段保留）：手捧任务书看向主角 -> 看完后收到背面 -> 随节拍在左侧轻晃。
 */
export const ChorusCoworkPerformance: React.FC<ChorusCoworkPerformanceProps> = ({
  sec,
  rhythm,
}) => {
  // L018 (71.613s) 起由 ChorusTryMe2Performance 无缝接管第 1 个小 Clawd 的后续跨段演出
  const showMini = sec >= L017_MINI_DROP_START_SEC - 0.01 && sec < L017_END_SEC;

  // 小 Clawd 三段弹性降落（告别僵硬直落）：
  // 1) 70.36s–70.44s：从 Cowork 卡片底边轻蹬探出（小幅上提 -14px）
  // 2) 70.44s–70.620s：三次加速俯冲落地，伴随纵向拉长 + 轻微前倾
  // 3) 70.620s–70.82s：触地挤压 -> 回弹一小跳 (-18px) -> 稳稳落定
  const sinceStart = sec - L017_MINI_DROP_START_SEC;
  const sinceLand = sec - L017_MINI_SPAWN_SEC;

  let miniDropY = -245;
  let dropScaleX = 1;
  let dropScaleY = 1;
  let dropRot = 0;

  if (showMini) {
    if (sec < 70.44) {
      const u = clamp01(sinceStart / 0.08);
      miniDropY = -236 - 16 * Math.sin(u * Math.PI);
      dropScaleX = 1 + 0.06 * Math.sin(u * Math.PI);
      dropScaleY = 1 - 0.06 * Math.sin(u * Math.PI);
      dropRot = -6 * u;
    } else if (sec < L017_MINI_SPAWN_SEC) {
      const u = clamp01((sec - 70.44) / (L017_MINI_SPAWN_SEC - 70.44));
      const fallEase = u ** 2.4;
      miniDropY = interpolate(fallEase, [0, 1], [-236, 0], CLAMP);
      const stretch = Math.sin(u * Math.PI) * 0.16;
      dropScaleX = 1 - stretch * 0.78;
      dropScaleY = 1 + stretch;
      dropRot = interpolate(u, [0, 1], [-6, 3], CLAMP);
    } else if (sinceLand < 0.22) {
      // 触地弹性压扁 (0..0.07s) -> 小弹跳离地 (0.07..0.17s) -> 轻稳锁死 (0.17..0.22s)
      if (sinceLand < 0.07) {
        const u = sinceLand / 0.07;
        const sq = Math.sin(u * Math.PI) * 0.17;
        miniDropY = 0;
        dropScaleX = 1 + sq;
        dropScaleY = 1 - sq * 0.85;
        dropRot = 3 * (1 - u);
      } else if (sinceLand < 0.17) {
        const u = (sinceLand - 0.07) / 0.1;
        miniDropY = -18 * Math.sin(u * Math.PI);
        const st = Math.sin(u * Math.PI) * 0.08;
        dropScaleX = 1 - st * 0.8;
        dropScaleY = 1 + st;
        dropRot = 0;
      } else {
        const u = (sinceLand - 0.17) / 0.05;
        const sq2 = Math.sin(u * Math.PI) * 0.06;
        miniDropY = 0;
        dropScaleX = 1 + sq2;
        dropScaleY = 1 - sq2 * 0.85;
        dropRot = 0;
      }
    } else {
      miniDropY = 0;
    }
  }

  const miniOpacity = showMini ? clamp01(sinceStart / 0.05) : 0;

  // 任务书收起到背面的进度（0 = 扒窗式双前肢捧在胸前，1 = 收到背后藏起）
  const stowT = smoothStep(sec, L017_TASK_STOW_START_SEC, L017_TASK_STOW_END_SEC);
  const isStowedBehind = stowT > 0.48;

  // 收起任务书后，小 Clawd 跟着全局节奏轻快地左右轻晃（D027 留驻伴舞）
  const danceGain = smoothStep(sec, L017_TASK_STOW_END_SEC - 0.04, L017_TASK_STOW_END_SEC + 0.14);
  const miniIdle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const danceSway = (rhythm?.sway ?? Math.sin(sec * Math.PI * 3.5)) * 3.8 * danceGain;
  const danceBounce = (rhythm?.pulse ?? 0) * 0.36 * danceGain;

  // 小 Clawd 与主角确认切微笑表情时（71.08s–71.373s，0.75 倍速舒展点头）配一次肯定点头动作
  const miniNodDur = 0.22 / 0.75;
  const miniNod =
    sec >= 71.08 && sec <= 71.08 + miniNodDur
      ? Math.sin(clamp01((sec - 71.08) / miniNodDur) * Math.PI)
      : 0;

  const miniHoldGain = 1 - stowT;
  const miniPose: ClawdPose = {
    ...miniIdle,
    bodyOffsetX: miniIdle.bodyOffsetX * danceGain + danceSway * 0.18,
    bodyOffsetY: miniIdle.bodyOffsetY * danceGain + danceBounce + miniNod * 0.68,
    torsoTiltDeg:
      miniIdle.torsoTiltDeg * danceGain +
      danceSway * 1.15 +
      dropRot +
      miniNod * 5.2,
    scaleX: dropScaleX * (1 + danceBounce * 0.06) * (1 + miniNod * 0.06),
    scaleY: dropScaleY * (1 - danceBounce * 0.05) * (1 - miniNod * 0.08),
    // 复用 L015 扒窗双前肢样式（peekPawsProgress）：双前肢 3/4 收进胸前，严丝合缝夹住大号胸前文档左右两侧！
    peekPawsProgress: miniHoldGain,
  };

  // 小 Clawd 眼神变化：
  // 1) 出场与落地初段（70.36s–70.92s）：眼神明显向下看着胸前的大号文档（lookY = +0.36）；
  // 2) 70.92s–71.08s：抬头转向右侧主角 Clawd（lookX = +0.46, lookY = -0.06）；
  // 3) 71.08s–71.38s：切换 ^ ^ 开心笑眼并配合点头回应主角，随后把文档收到背面随拍轻晃！
  const miniLookX = interpolate(
    sec,
    [L017_MINI_DROP_START_SEC, 70.9, 71.05, L017_TASK_STOW_END_SEC, L017_TASK_STOW_END_SEC + 0.18],
    [0, 0, 0.46, 0.44, 0.24],
    CLAMP,
  );
  const miniLookY =
    interpolate(
      sec,
      [L017_MINI_DROP_START_SEC, 70.9, 71.05, L017_TASK_STOW_END_SEC],
      [0.36, 0.36, -0.06, -0.04],
      CLAMP,
    ) +
    miniNod * 0.28;
  const miniHappy = sec >= 71.08 && sec < L017_TASK_STOW_END_SEC + 0.06;

  // 胸前文档坐标（适配 MINI_CLAWD_WIDTH = 148、bottom = 174，宽度 74 * 0.76 ≈ 56px 正好卡在扒窗双前肢之间）
  const clipX = 372;
  const clipY =
    518 +
    miniDropY +
    miniNod * 4.5 +
    interpolate(stowT, [0, 0.45, 1], [0, -14, -22], CLAMP) +
    Math.sin(Math.max(0, sinceLand) * Math.PI * 4) * 1.2 * miniHoldGain;
  const clipScale = interpolate(stowT, [0, 0.5, 1], [0.76, 0.68, 0.34], CLAMP);
  const clipRot = dropRot * 0.6 + interpolate(stowT, [0, 1], [0, -10], CLAMP);
  const clipOpacity = miniOpacity * (1 - smoothStep(stowT, 0.72, 1));
  const clipChecked = sec >= 70.86 ? 2 : 1;

  // 降落瞬间的极短促向下漫画速度线（增强灵动下坠感）
  const showDropLines = sec >= 70.44 && sec <= 70.64;
  const dropLineT = clamp01((sec - 70.44) / 0.2);

  return (
    <>
      {/* 1. L017 前半句：右侧 Git 项目文档窗口 + 主角左手放大镜（眼镜已由 L009 GlassesOutfit 直接渲染） */}
      <ChorusQuickLearnDocs
        sec={sec}
        morphStartSec={L017_MORPH_START_SEC}
        morphEndSec={L017_MORPH_END_SEC}
        fastScrollStartSec={L017_FAST_SCROLL_START_SEC}
        doneSec={L017_DOCS_DONE_SEC}
        exitStartSec={L017_DOCS_EXIT_START_SEC}
        exitEndSec={L017_DOCS_EXIT_END_SEC}
      />
      <QuickLearnLoupe sec={sec} />

      {/* 2. L017 后半句：左上方 Claude Desktop Cowork 控件 + 人类光标 + 任务卡 */}
      <ChorusCoworkPanel
        sec={sec}
        panelEnterSec={L017_COWORK_ENTER_SEC}
        clickSec={L017_COWORK_CLICK_SEC}
        spawnSec={L017_MINI_SPAWN_SEC}
        exitStartSec={L017_COWORK_EXIT_START_SEC}
        exitEndSec={L017_COWORK_EXIT_END_SEC}
      />

      {/* 降落途中的短促漫画向下速度线 */}
      {showDropLines && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 6,
            pointerEvents: "none",
          }}
        >
          <g opacity={(1 - dropLineT) * 0.85}>
            {[-58, 58].map((dx, i) => (
              <line
                key={i}
                x1={372 + dx}
                y1={285 + dropLineT * 110}
                x2={372 + dx}
                y2={345 + dropLineT * 135}
                stroke={i === 0 ? POP_PALETTE.yellow : POP_PALETTE.mint}
                strokeWidth={4 * (1 - dropLineT * 0.4)}
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      )}

      {/* 3. 第 1 个小 Clawd Agent（从上方 Cowork 窗口弹性降落至舞台左侧，扒窗式双前肢捧大号文档 -> 收到背面 -> 随拍轻晃） */}
      {showMini && miniOpacity > 0.01 && (
        <>
          {/* 任务书收到背面阶段：渲染在小 Clawd 背后（zIndex: 4） */}
          {isStowedBehind && (
            <AbsoluteFill style={{ zIndex: 4, pointerEvents: "none" }}>
              <MiniTaskClipboard
                x={clipX}
                y={clipY}
                scale={clipScale}
                rotateDeg={clipRot}
                opacity={clipOpacity}
                checkedCount={clipChecked}
              />
            </AbsoluteFill>
          )}

          {/* 小 Clawd 本体（zIndex: 5，复用 peekPawsProgress 扒窗前肢紧贴大号文档） */}
          <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: MINI_CLAWD_BOTTOM,
                transform: `translateX(-50%) translateX(${MINI_CLAWD_X}px) translateY(${miniDropY}px)`,
                transformOrigin: "bottom center",
                opacity: miniOpacity,
              }}
            >
              <Clawd
                width={MINI_CLAWD_WIDTH}
                pose={miniPose}
                action="idle"
                actionProgress={0}
                eyes={miniHappy ? "happy" : "normal"}
                mouth="none"
                outfit="none"
                prop="none"
                agentBadge
                agentHat="beret"
                lookOffset={{ x: miniLookX, y: miniLookY }}
                rhythm={rhythm}
              />
            </div>
          </AbsoluteFill>

          {/* 大号任务书捧在胸前阶段：渲染在小 Clawd 躯干前方（zIndex: 6） */}
          {!isStowedBehind && (
            <AbsoluteFill style={{ zIndex: 6, pointerEvents: "none" }}>
              <MiniTaskClipboard
                x={clipX}
                y={clipY}
                scale={clipScale}
                rotateDeg={clipRot}
                opacity={clipOpacity}
                checkedCount={clipChecked}
              />
            </AbsoluteFill>
          )}
        </>
      )}
    </>
  );
};
