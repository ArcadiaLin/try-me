import type {
  ClawdRhythmMotion,
  StageKeyboardState,
} from "../../timeline/rhythm-timing.ts";

export type ClawdAction =
  | "static"
  | "idle"
  | "crouch"
  | "nod"
  | "walk"
  | "wave"
  | "bounce"
  | "weight-shift"
  | "wave-step"
  | "tilt-invite"
  | "posture-nod"
  | "self-present"
  | "crouch-lean"
  | "peek-present"
  | "read-look-up"
  | "elastic-pop"
  | "stumble-left"
  | "snappy-nod"
  | "deep-breathe"
  | "superstar-dab";

export type ClawdMouth = "none" | "smile" | "talk" | "yawn" | "blush";
export type ClawdEyes =
  | "normal"
  | "happy"
  | "gentle"
  | "wink"
  | "wince"
  | "closed"
  | "shock"
  | "inspect-right"
  | "hopeful";
export type ClawdOutfit = "none" | "swag" | "gentleman" | "party";
export type ClawdProp =
  | "none"
  | "coffee"
  | "book"
  | "juggle"
  | "dj"
  | "trumpet"
  | "keyboard";

/**
 * 单侧前肢「从背后拿取 / 放到胸前指定位置（带重叠描边）」的演出参数：
 * - behind (0..1)：向躯干内侧缩进但不绘制重叠描边，表现伸手到背后拿东西
 * - front (0..1)：向躯干前方指定网格坐标 (frontX, frontY) 移动并绘制完整重叠描边
 */
export interface ClawdHandReach {
  behind?: number;
  front?: number;
  frontX?: number;
  frontY?: number;
}

/**
 * 角色骨骼与五官的标准化姿态描述（以 16×10 网格单位计）
 * 由 animation/clawd/ 动作层计算输出，交由 ClawdBody / ClawdFace 渲染。
 */
export interface ClawdPose {
  /** 整个人物在局部 SVG 舞台上的水平侧移（如 A7 peek-present 探身） */
  stageOffsetX: number;
  /** 上半身相对足底的水平重心偏移 */
  bodyOffsetX: number;
  /** 躯干垂直偏移（>0 向下压，<0 向上挺/跃起） */
  bodyOffsetY: number;
  /** 上半身绕旋转支点的侧倾角度（度） */
  torsoTiltDeg: number;
  /** 上半身旋转支点 X（常规为躯干中心 8，stumble-left 为左足支点 4.5） */
  rotPivotX: number;
  /** 整体水平缩放（围绕地面中心 8,10） */
  scaleX: number;
  /** 整体垂直缩放（围绕地面中心 8,10） */
  scaleY: number;
  /** 上半身方块局部水平膨胀缩放（围绕躯干底边中心 (8, 8)，不拉动四条下肢，默认 1） */
  torsoScaleX?: number;
  /** 上半身方块局部垂直膨胀缩放（围绕躯干底边中心 (8, 8)，不拉动四条下肢，默认 1） */
  torsoScaleY?: number;
  /** 左臂向外伸展量（>0 向外伸，<0 向内收） */
  leftArmExtend: number;
  /** 右臂向外伸展量（>0 向外伸，<0 向内收） */
  rightArmExtend: number;
  /** 左臂垂直偏移量（包含 bodyOffsetY 与独立挥舞偏移） */
  leftArmOffsetY: number;
  /** 右臂垂直偏移量（包含 bodyOffsetY 与独立挥舞偏移） */
  rightArmOffsetY: number;
  /** 双手从身体两侧向胸前移动捧书的连续进度 (0 ~ 1)：0 在身体外侧，>0 时远端与躯干重合产生描边并捧住书本 */
  handHoldProgress: number;
  /** 双手移向身前紧凑小键盘弹奏的连续进度 (0 ~ 1) */
  handKeyboardProgress?: number;
  /** 右手移向胸前右侧稳稳握住小号的连续进度 (0 ~ 1) */
  handTrumpetProgress?: number;
  /** L014 Superstar 卡点 Dab 动作进度 (0 ~ 1)：右臂斜上伸直、左臂斜跨挡在脸前 */
  dabProgress?: number;
  /** 绅士鞠躬时内侧手臂从肩膀斜跨横搭胸前的实线弯臂（借用 Dab 实线臂画法，层次清晰） */
  bowCrossArm?: { side: "left" | "right"; progress: number };
  /** L015 底部近景扒窗探头双拳收至胸前内侧的进度 (0 ~ 1) */
  peekPawsProgress?: number;
  /** 左前肢「背后拿取 / 胸前重叠放置」动作状态 */
  leftHandReach?: ClawdHandReach;
  /** 右前肢「背后拿取 / 胸前重叠放置」动作状态 */
  rightHandReach?: ClawdHandReach;
  /** 弹键盘时左手在低音区（A3 下切 vs B♭3 基准）的水平微移 (-1 ~ 0) */
  leftKeyShiftX?: number;
  /** 弹键盘时左手下按深度 (0 ~ 1) */
  leftKeyPress?: number;
  /** 弹键盘时右手（高八度 B♭4）下按深度 (0 ~ 1) */
  rightKeyPress?: number;
  /** 四条短腿离地抬升量 [leg1(x=3), leg2(x=5), leg3(x=10), leg4(x=12)] */
  legLifts: [number, number, number, number];
  /** 是否处于整体腾空动作（walk / bounce） */
  isAirborneAction: boolean;
  /** 是否处于 stumble-left 左两足踮脚跳阶段（左足锁死 + 足尖收窄，右足悬空微外撇） */
  isStumbleHop: boolean;
  /** 动作自带的视线偏移 */
  actionLook: { x: number; y: number };
  /** L004 朝自己示意时的胸前前足内折提示线不透明度 (0 ~ 1) */
  selfPointOpacity: number;
  /** 踉跄慌乱时的汗滴进度（仅 stumble-left 时有效，null 表示不显示） */
  sweatDropsProgress: number | null;
  /** 可选 3D 侧身/转身量 (-1 ~ 1，>0 朝右转，<0 朝左转)；未设时按视线与重心自动推导 */
  sideTurn?: number;
  /** 可选 3D 仰俯角 (-1 ~ 1，<0 仰头露出底面，>0 低头露出顶面)；未设时按视线与动作自动推导 */
  pitch?: number;
}

/** Cowork / 多 agent 小 Clawd 专属波普小帽样式 */
export type ClawdAgentHat = "none" | "beret" | "cap" | "bucket" | "tophat";

export interface ClawdProps {
  /** 渲染宽度（像素），高度按比例自动计算 */
  width?: number;
  /** 可选直接传入计算好的骨骼姿态；未传时根据 action + actionProgress 自动求解 */
  pose?: ClawdPose;
  /** 预设肢体动作模式（包含基础循环与 Verse 1 叙事单次动作 A1–A9） */
  action?: ClawdAction;
  /**
   * 叙事型动作进度 (0 ~ 1)。
   * 传入时按句内时间进度精确驱动单次动作阶段；未传入时按默认周期自动循环演示。
   */
  actionProgress?: number;
  /** 眼部原子状态（默认 normal 竖直像素眼；happy 为 ^ ^ 微笑弯眼；wince 为 > < 踉跄眼） */
  eyes?: ClawdEyes;
  /** 嘴部与五官表情（无 / 像素微笑 / 说话方嘴 / 打哈欠 / 弯眼腮红） */
  mouth?: ClawdMouth;
  /** mouth="talk" 时是否显示右上角内置小叹号气泡 */
  showTalkBubble?: boolean;
  /** 换装造型（原版 / Superstar 潮人墨镜反戴帽 / 绅士高礼帽单片镜 / 派对尖顶帽） */
  outfit?: ClawdOutfit;
  /** 手持或场景道具（无 / 端咖啡 / 捧书阅读 / 杂耍抛球 / DJ 打碟台 / 铜管小号 / 身前小合成器键盘） */
  prop?: ClawdProp;
  /** L009–L010 / L017 白反光眼镜进出场进度 (0 ~ 2) */
  glassesProgress?: number;
  /** Cowork / 多 agent 场景下小 Clawd 左胸迷你抽象工号牌（true 使用默认薄荷青，也可传色值），随躯干同步位移动画 */
  agentBadge?: boolean | string;
  /** Cowork / 多 agent 场景下小 Clawd 佩戴的波普小帽（随躯干同步位移动画） */
  agentHat?: ClawdAgentHat;
  /** L009–L010 书本进出场进度 (0 ~ 2) */
  bookProgress?: number;
  /** L011 小号吹奏全流程进度 (0 ~ 1) */
  trumpetProgress?: number;
  /** 前奏/间奏紧凑合成器键盘状态 */
  keyboardState?: StageKeyboardState;
  /** L013–L014 过度思考过热程度 (0 ~ 1)，驱动额头逐渐涨红 */
  overheatLevel?: number;
  /** 绑定在 Clawd 前胸正中锚点的棕+灰商务领导领带（随躯干位移、倾斜与吸气膨胀同步运动） */
  chestTie?: {
    opacity: number;
    flyX?: number;
    flyY?: number;
    flyRot?: number;
    scale?: number;
  };
  /** 绑定在 Clawd 右前爪实时锚点的暖木教鞭（随右手从背后抽出及指黑板动态完全同步） */
  pointerStick?: {
    opacity: number;
    angleDeg: number;
    length?: number;
    /** 握持点到木棍尾部的偏移量（网格单位，负值表示尾部露在手后，用于恒定棍长指近处） */
    rearOffset?: number;
  };
  /** 绑定在 Clawd 右眼与右前爪的侦探放大镜（与身体倾斜、右眼放大及右爪握持完全同步，不戴帽） */
  loupe?: {
    opacity: number;
    /** 镜片相对右眼默认中心 (11.5, 3.0) 的附加偏移（网格单位） */
    lensOffsetX?: number;
    lensOffsetY?: number;
    /** 整体缩放（用于抽出/收起时的弹性缩放，默认 1） */
    scale?: number;
    /** 附加旋转角（度，围绕镜片中心） */
    rotateDeg?: number;
  };
  /** 外部节拍脉冲强度 (0 ~ 1)，用于和音乐拍点同步弹跳 */
  beatPulse?: number;
  /** 可选的连续拍点律动；未传时保持现有小样与踮脚跳原表现 */
  rhythm?: ClawdRhythmMotion;
  /** 身体主色（默认 #D87757 陶土橙） */
  bodyColor?: string;
  /** 眼睛颜色（默认 #000000） */
  eyeColor?: string;
  /** 外轮廓描边颜色（默认 #11131F） */
  outlineColor?: string;
  /** 外轮廓描边宽度（以 16x10 网格单位计，设为 0 则关闭描边） */
  outlineWidth?: number;
  /** 眼神看向的偏移量（以网格为单位，范围约 -0.5 ~ 0.5） */
  lookOffset?: { x: number; y: number };
  /** 是否叠加显示 16x10 像素网格与坐标辅助线 */
  showGrid?: boolean;
  /** 是否开启自动眨眼 */
  autoBlink?: boolean;
  /** 显式覆盖 3D 侧身/转身量 (-1 ~ 1，设为 0 可锁定纯正脸)；3D 模式下未传时自动推导 */
  sideTurn?: number;
  /** 显式覆盖 3D 仰俯角 (-1 ~ 1，<0 仰头，>0 低头，设为 0 锁定平视)；3D 模式下未传时自动推导 */
  pitch?: number;
  /** 3D 侧身背侧暗橙色深度阴影颜色（默认 #BE684D） */
  sideShadeColor?: string;
  /** 显式覆盖渲染身体框架（默认跟随 ClawdRenderModeContext：2d 经典平面 / 3d 真立体立方体） */
  renderMode?: "2d" | "3d";
}
