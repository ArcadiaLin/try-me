import type {
  ClawdAction,
  ClawdEyes,
  ClawdPose,
  ClawdProp,
  ClawdProps,
} from "../components/clawd/types";
import type { StageKeyboardState } from "../timeline/verse1";

export interface ClawdStagePlacement {
  x: number;
  y: number;
  scale: number;
  /** 可选整体旋转角度（度，例如 L015 屏幕右下角近景斜探头与大跳翻身） */
  rotateDeg?: number;
  opacity: number;
  zIndex: number;
  /** 可选舞台容器裁切（例如 L064 扎进左侧台面洞口时裁掉台面以下身体） */
  clipPath?: string;
}

export interface ClawdActorState {
  action: ClawdAction;
  actionProgress: number;
  eyes: ClawdEyes;
  prop: ClawdProp;
  glassesProgress: number;
  bookProgress: number;
  trumpetProgress: number;
  keyboardState?: StageKeyboardState;
  beatPulse: number;
  lookOffset: { x: number; y: number };
  /** L013–L014 过度思考过热程度 (0 ~ 1)，驱动 Clawd 额头涨红 */
  overheatLevel?: number;
  /** 绑定在 Clawd 前胸锚点的商务领带状态（L024–L026） */
  chestTie?: ClawdProps["chestTie"];
  /** 绑定在 Clawd 右前爪锚点的暖木教鞭状态（L024–L026） */
  pointerStick?: ClawdProps["pointerStick"];
  /** 绑定在 Clawd 右眼前方的侦探放大镜状态（L017） */
  loupe?: ClawdProps["loupe"];
  /** 左胸迷你工牌（终局 D048：简历缩成工牌夹到主角胸前） */
  agentBadge?: ClawdProps["agentBadge"];
  /** 可选直接覆盖计算好的完整骨骼姿态（用于叠加碎步跳或跳洞挥手告别） */
  pose?: ClawdPose;
}

export interface Verse1StageLightingState {
  x: number;
  iris: number;
  ambient: number;
  rx: number;
  ry: number;
  lampHalfWidth: number;
  glow: number;
}

export interface Verse1StageTrapdoorState {
  x: number;
  open: number;
  sinceEnter: number;
}

export interface Verse1ClawdPerformanceState {
  placement: ClawdStagePlacement;
  actor: ClawdActorState;
  spotlight: Verse1StageLightingState;
  trapdoor: Verse1StageTrapdoorState;
}
