import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { resolveClawdPose } from "../../animation/clawd/blend";
import { clamp01 } from "../../animation/clawd/motion-style";
import { POP_PALETTE } from "../../styles/palette";
import {
  BookProp,
  CoffeeProp,
  DjBoothProp,
  JuggleProp,
  KeyboardProp,
  TrumpetProp,
} from "../props";
import { Clawd3DActor } from "./Clawd3DActor";
import { ClawdBody, ClawdHandsOverlay, computeHandBoxes } from "./ClawdBody";
import { ClawdFace } from "./ClawdFace";
import { CLAWD_MODEL, getClawdViewBox } from "./model";
import { ClawdOutfitLayer, GlassesOutfit } from "./outfits";
import { useClawdRenderMode } from "./render-mode-context";
import type { ClawdProps } from "./types";

const DEFAULT_LOOK_OFFSET = { x: 0, y: 0 };

/**
 * Clawd 像素角色组合组件：
 * 将身体 (ClawdBody)、五官视线 (ClawdFace)、外观服装 (outfits) 与手持道具 (props) 组装在 16×10 坐标系中。
 */
export const Clawd: React.FC<ClawdProps> = (props) => {
  const contextMode = useClawdRenderMode();
  const resolvedMode = props.renderMode ?? contextMode;
  if (resolvedMode === "3d") {
    return <Clawd3DActor {...props} />;
  }
  return <Clawd2D {...props} />;
};

const Clawd2D: React.FC<ClawdProps> = ({
  width = 320,
  pose: externalPose,
  action = "idle",
  actionProgress,
  eyes = "normal",
  mouth = "none",
  showTalkBubble = true,
  outfit = "none",
  prop = "none",
  glassesProgress = 0,
  agentBadge,
  agentHat = "none",
  bookProgress,
  trumpetProgress,
  keyboardState,
  overheatLevel = 0,
  chestTie,
  pointerStick,
  loupe,
  beatPulse = 0,
  rhythm,
  bodyColor = CLAWD_MODEL.colors.body,
  sideShadeColor = CLAWD_MODEL.colors.sideShade,
  eyeColor = CLAWD_MODEL.colors.eye,
  outlineColor = CLAWD_MODEL.colors.outline,
  outlineWidth = CLAWD_MODEL.defaultOutlineWidth,
  lookOffset = DEFAULT_LOOK_OFFSET,
  sideTurn: explicitSideTurn,
  pitch: explicitPitch,
  showGrid = false,
  autoBlink = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const p =
    actionProgress !== undefined
      ? clamp01(actionProgress)
      : (timeSec / 3.0) % 1;

  const pose =
    externalPose ??
    resolveClawdPose({
      action,
      actionProgress,
      prop,
      bookProgress,
      trumpetProgress,
      keyboardState,
      beatPulse,
      rhythm,
      timeSec,
    });

  // 2D 轴默认保持纯 2D 原版表现（仅当显式传入 sideTurn/pitch 时才启用 2D 侧影）
  const sideTurn = explicitSideTurn ?? 0;
  const pitch = explicitPitch ?? 0;

  const { viewBoxWidth, viewBoxHeight, viewBoxString } = getClawdViewBox();
  const height = Math.round(width * (viewBoxHeight / viewBoxWidth));
  const tsx = pose.torsoScaleX ?? 1;
  const tsy = pose.torsoScaleY ?? 1;
  const hasTorsoExpand = tsx !== 1 || tsy !== 1;
  const torsoExpandTransform = hasTorsoExpand
    ? `translate(8, ${8 + pose.bodyOffsetY}) scale(${tsx}, ${tsy}) translate(-8, ${-(8 + pose.bodyOffsetY)})`
    : undefined;
  const chestAnchorTransform = `translate(${pose.bodyOffsetX}, 0) rotate(${pose.torsoTiltDeg}, ${pose.rotPivotX}, 8)${torsoExpandTransform ? ` ${torsoExpandTransform}` : ""}`;
  const pointerHandBoxes =
    pointerStick && pointerStick.opacity > 0.01
      ? computeHandBoxes(pose, sideTurn)
      : null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBoxString}
      style={{
        display: "block",
        overflow: "visible",
      }}
    >
      <g
        transform={`translate(${pose.stageOffsetX}, 0)`}
        style={{
          transformOrigin: "8px 10px",
          scale: `${pose.scaleX} ${pose.scaleY}`,
        }}
      >
        {/* 1–2 层：无缝外轮廓与实体填充身体、3D 玩偶体积光影（侧/顶/底面与四足细侧面）、过热额头涨红、踉跄汗滴 */}
        <ClawdBody
          pose={pose}
          bodyColor={bodyColor}
          sideShadeColor={sideShadeColor}
          sideTurn={sideTurn}
          pitch={pitch}
          outlineColor={outlineColor}
          outlineWidth={outlineWidth}
          overheatLevel={overheatLevel}
        />

        {/* Cowork / 多 agent 小 Clawd 左胸迷你抽象工号牌（无具体数字，随躯干同步位移动画） */}
        {agentBadge && (
          <g
            transform={`translate(${pose.bodyOffsetX + sideTurn * 0.45}, ${pose.bodyOffsetY + pitch * 0.35}) rotate(${pose.torsoTiltDeg}, ${pose.rotPivotX}, 10)`}
          >
            {/* 顶部迷你挂扣 */}
            <rect
              x={10.45}
              y={4.92}
              width={1.1}
              height={0.38}
              rx={0.14}
              fill={typeof agentBadge === "string" ? agentBadge : POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.16}
            />
            {/* 左胸暖奶油迷你工牌底（画面右侧胸口，小巧不抢视觉） */}
            <rect
              x={9.35}
              y={5.2}
              width={3.3}
              height={1.65}
              rx={0.32}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.2}
              strokeLinejoin="round"
            />
            {/* 左侧极简证件小色点 */}
            <circle
              cx={10.12}
              cy={6.02}
              r={0.34}
              fill={typeof agentBadge === "string" ? agentBadge : POP_PALETTE.mint}
            />
            {/* 右侧两条抽象模糊横线（代替具体数字/文字） */}
            <line
              x1={10.75}
              y1={5.78}
              x2={12.18}
              y2={5.78}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.24}
              strokeLinecap="round"
              opacity={0.78}
            />
            <line
              x1={10.75}
              y1={6.26}
              x2={11.78}
              y2={6.26}
              stroke={POP_PALETTE.ink}
              strokeWidth={0.22}
              strokeLinecap="round"
              opacity={0.55}
            />
          </g>
        )}

        {/* 3–4 层：眼睛、视线、眨眼与嘴部表情（同步上半身方块微膨胀与 3D 侧身/仰俯透视） */}
        <g transform={torsoExpandTransform}>
          <ClawdFace
            pose={pose}
            sideTurn={sideTurn}
            pitch={pitch}
            action={action}
            eyes={eyes}
            mouth={mouth}
            showTalkBubble={showTalkBubble}
            outfit={outfit}
            prop={prop}
            eyeColor={eyeColor}
            lookOffset={lookOffset}
            autoBlink={autoBlink}
            timeSec={timeSec}
          />
        </g>

        {/* 绑定在 Clawd 前胸偏下正中锚点 (8, 5.28) 的棕色+灰色商务领导领带 */}
        {chestTie && chestTie.opacity > 0.01 && (
          <g transform={chestAnchorTransform} opacity={chestTie.opacity}>
            <g
              transform={`translate(${8 + sideTurn * 0.55 + (chestTie.flyX ?? 0)}, ${5.28 + pitch * 0.35 + pose.bodyOffsetY + (chestTie.flyY ?? 0)}) rotate(${chestTie.flyRot ?? 0}) scale(${chestTie.scale ?? 1})`}
            >
              <defs>
                <clipPath id="clawdChestTieBladeClip">
                  <path d="M -0.42 0.52 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 Z" />
                </clipPath>
              </defs>
              {/* 轻偏移硬投影 */}
              <path
                d="M -0.56 -0.04 L 0.56 -0.04 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 L -0.42 0.52 Z"
                transform="translate(0.16, 0.18)"
                fill={POP_PALETTE.ink}
                opacity={0.36}
              />
              {/* 领带本体：深沉暖棕底色 + 冷灰/银灰商务斜条纹 */}
              <path
                d="M -0.42 0.52 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 Z"
                fill="#6B4226"
                stroke={POP_PALETTE.ink}
                strokeWidth={0.22}
                strokeLinejoin="round"
              />
              <g clipPath="url(#clawdChestTieBladeClip)">
                <line
                  x1={-1.05}
                  y1={1.08}
                  x2={1.05}
                  y2={0.56}
                  stroke="#A8B3C2"
                  strokeWidth={0.26}
                />
                <line
                  x1={-1.05}
                  y1={1.66}
                  x2={1.05}
                  y2={1.14}
                  stroke="#DCE2EA"
                  strokeWidth={0.24}
                />
                <line
                  x1={-1.05}
                  y1={2.24}
                  x2={1.05}
                  y2={1.72}
                  stroke="#94A0B0"
                  strokeWidth={0.26}
                />
              </g>
              {/* 领带外轮廓收边 */}
              <path
                d="M -0.42 0.52 L 0.42 0.52 L 0.84 1.98 L 0 2.52 L -0.84 1.98 Z"
                fill="none"
                stroke={POP_PALETTE.ink}
                strokeWidth={0.22}
                strokeLinejoin="round"
              />
              {/* 顶部暖棕领结 */}
              <path
                d="M -0.58 -0.04 Q 0 -0.18 0.58 -0.04 L 0.44 0.56 L -0.44 0.56 Z"
                fill="#56341D"
                stroke={POP_PALETTE.ink}
                strokeWidth={0.22}
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {/* 绑定在 Clawd 右前爪实时锚点的暖木教鞭（与右手从背后抽出及指黑板动态 100% 同步） */}
        {pointerStick && pointerStick.opacity > 0.01 && pointerHandBoxes && (() => {
          const totalLen = pointerStick.length ?? 14.6;
          const rear = pointerStick.rearOffset ?? -0.6;
          const tip = totalLen + rear;
          return (
            <g transform={chestAnchorTransform} opacity={pointerStick.opacity}>
              <g
                transform={`translate(${pointerHandBoxes.right.x + pointerHandBoxes.right.width * 0.65}, ${pointerHandBoxes.right.y + pointerHandBoxes.right.height * 0.48}) rotate(${pointerStick.angleDeg})`}
              >
                {/* 硬投影 */}
                <path
                  d={`M ${rear} -0.14 L ${tip} -0.18 L ${tip} 0.18 L ${rear} 0.28 Z`}
                  transform="translate(0.14, 0.22)"
                  fill={POP_PALETTE.ink}
                  opacity={0.38}
                />
                {/* 微锥度暖木教鞭杆 */}
                <path
                  d={`M ${rear} -0.24 L ${tip} -0.12 L ${tip} 0.12 L ${rear} 0.24 Z`}
                  fill="#C99259"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.18}
                  strokeLinejoin="round"
                />
                {/* 顶部亮木高光 */}
                <line
                  x1={rear + 0.6}
                  y1={-0.08}
                  x2={tip - 0.5}
                  y2={-0.04}
                  stroke="#E8BE8B"
                  strokeWidth={0.08}
                  strokeLinecap="round"
                  opacity={0.78}
                />
                {/* 末端浅色圆头 */}
                <circle
                  cx={tip}
                  cy={0}
                  r={0.21}
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.14}
                />
              </g>
            </g>
          );
        })()}

        {/* 绑定在 Clawd 右眼前方的侦探放大镜（与身体倾斜、右眼放大及右爪握持完全同步） */}
        {loupe && loupe.opacity > 0.01 && (() => {
          const lx =
            11.5 +
            lookOffset.x +
            sideTurn * 0.5 +
            (loupe.lensOffsetX ?? 0);
          const ly =
            3.0 +
            pose.bodyOffsetY +
            lookOffset.y +
            pitch * 0.36 +
            (loupe.lensOffsetY ?? 0);
          const lScale = loupe.scale ?? 1;
          const lRot = loupe.rotateDeg ?? 0;
          return (
            <g transform={chestAnchorTransform} opacity={loupe.opacity}>
              <g
                transform={`translate(${lx}, ${ly}) rotate(${lRot}) scale(${lScale})`}
              >
                {/* 硬偏移投影 */}
                <g transform="translate(0.22, 0.28)" opacity={0.34}>
                  <line
                    x1={1.42}
                    y1={1.92}
                    x2={2.95}
                    y2={3.92}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={0.95}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={2.38}
                    fill="none"
                    stroke={POP_PALETTE.ink}
                    strokeWidth={0.62}
                  />
                </g>

                {/* 手柄（从镜框右下伸出金色颈环与薄荷青握柄，末端稳稳进入右爪握持处） */}
                <line
                  x1={1.42}
                  y1={1.92}
                  x2={2.95}
                  y2={3.92}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.96}
                  strokeLinecap="round"
                />
                <line
                  x1={1.42}
                  y1={1.92}
                  x2={2.95}
                  y2={3.92}
                  stroke={POP_PALETTE.mint}
                  strokeWidth={0.48}
                  strokeLinecap="round"
                />

                {/* 镜颈金属连接环 */}
                <g transform="translate(1.68, 2.26) rotate(52)">
                  <rect
                    x={-0.36}
                    y={-0.46}
                    width={0.72}
                    height={0.92}
                    rx={0.18}
                    fill={POP_PALETTE.yellow}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={0.22}
                  />
                </g>

                {/* 通透透镜底色（微微提亮右眼区域） */}
                <circle
                  cx={0}
                  cy={0}
                  r={2.28}
                  fill="rgba(205, 252, 245, 0.22)"
                />
                {/* 茄紫深墨外轮廓圆框 + 暖奶油内贴纸边 */}
                <circle
                  cx={0}
                  cy={0}
                  r={2.38}
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.56}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={2.38}
                  fill="none"
                  stroke={POP_PALETTE.cream}
                  strokeWidth={0.2}
                />
                {/* 镜片左上月牙反光高光 */}
                <path
                  d="M -1.35 -0.82 A 1.56 1.56 0 0 1 -0.22 -1.56"
                  fill="none"
                  stroke={POP_PALETTE.creamLight}
                  strokeWidth={0.34}
                  strokeLinecap="round"
                  opacity={0.9}
                />
                <circle
                  cx={0.42}
                  cy={-1.52}
                  r={0.16}
                  fill={POP_PALETTE.creamLight}
                  opacity={0.85}
                />
              </g>
            </g>
          );
        })()}

        {/* L009–L010 / L017 白反光眼镜（同步 lookOffset 与 3D 侧身/仰俯自然移动） */}
        <GlassesOutfit
          pose={pose}
          glassesProgress={glassesProgress}
          lookOffset={{
            x: lookOffset.x + sideTurn * 0.55,
            y: lookOffset.y + pitch * 0.42,
          }}
        />

        {/* 5 层：头饰、胡须、单片镜与项链配件 */}
        <ClawdOutfitLayer
          outfit={outfit}
          mouth={mouth}
          pose={pose}
          timeSec={timeSec}
        />

        {/* Cowork / 多 agent 小 Clawd 专属波普小帽（随躯干同步位移动画） */}
        {agentHat !== "none" && (
          <g
            transform={`translate(${pose.bodyOffsetX}, ${pose.bodyOffsetY}) rotate(${pose.torsoTiltDeg}, ${pose.rotPivotX}, 10)`}
          >
            {agentHat === "beret" && (
              /* 微斜戴在头顶的薄荷汽水青小贝雷帽 */
              <g transform="translate(8.1, -0.05) rotate(-8)">
                <path
                  d="M -0.15 -2.25 Q 0.25 -3.15 0.95 -2.95"
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.48}
                  strokeLinecap="round"
                />
                <path
                  d="M -4.2 -0.35 C -4.65 -1.95, -2.2 -2.6, 0.35 -2.45 C 2.95 -2.3, 4.95 -1.5, 4.35 -0.25 C 3.95 0.38, -3.75 0.38, -4.2 -0.35 Z"
                  fill={POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.34}
                  strokeLinejoin="round"
                />
                <rect
                  x={-3.55}
                  y={-0.38}
                  width={7.1}
                  height={0.52}
                  rx={0.24}
                  fill={POP_PALETTE.mintDeep}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.26}
                />
                <path
                  d="M -2.3 -1.65 Q -0.7 -2.1 1.15 -1.85"
                  fill="none"
                  stroke={POP_PALETTE.creamLight}
                  strokeWidth={0.32}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              </g>
            )}

            {agentHat === "cap" && (
              /* 蛋黄俏皮波普鸭舌帽（微向右歪，帽檐朝右） */
              <g transform="translate(8.0, 0.05) rotate(6)">
                {/* 顶部圆扣 */}
                <circle
                  cx={-0.2}
                  cy={-2.75}
                  r={0.42}
                  fill={POP_PALETTE.orange}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.26}
                />
                {/* 帽冠 */}
                <path
                  d="M -3.85 -0.25 C -3.85 -2.35, -2.0 -2.75, 0.0 -2.75 C 2.0 -2.75, 3.65 -2.25, 3.65 -0.25 Z"
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.34}
                  strokeLinejoin="round"
                />
                {/* 侧向帽檐 */}
                <path
                  d="M -3.95 -0.28 H 5.25 C 5.55 -0.28, 5.55 0.34, 4.95 0.34 H -3.85 C -4.15 0.34, -4.2 -0.28, -3.95 -0.28 Z"
                  fill={POP_PALETTE.amberMid}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.3}
                  strokeLinejoin="round"
                />
                {/* 暖奶油高光弧 */}
                <path
                  d="M -2.2 -1.75 Q -0.6 -2.2 1.2 -1.8"
                  fill="none"
                  stroke={POP_PALETTE.creamLight}
                  strokeWidth={0.32}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              </g>
            )}

            {agentHat === "bucket" && (
              /* 泡泡糖粉波普渔夫帽（微斜俏皮） */
              <g transform="translate(7.95, 0.05) rotate(-5)">
                {/* 帽冠 */}
                <path
                  d="M -3.1 -0.55 L -2.65 -2.55 C -2.55 -2.95, 2.55 -2.95, 2.65 -2.55 L 3.1 -0.55 Z"
                  fill={POP_PALETTE.pink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.34}
                  strokeLinejoin="round"
                />
                {/* 暖奶油帽带 */}
                <rect
                  x={-2.95}
                  y={-1.08}
                  width={5.9}
                  height={0.5}
                  rx={0.18}
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.22}
                />
                {/* 下垂宽帽檐 */}
                <path
                  d="M -4.65 0.42 C -4.25 -0.65, -3.2 -0.62, 0 -0.62 C 3.2 -0.62, 4.25 -0.65, 4.65 0.42 C 4.1 0.65, -4.1 0.65, -4.65 0.42 Z"
                  fill={POP_PALETTE.pinkLight}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.32}
                  strokeLinejoin="round"
                />
              </g>
            )}

            {agentHat === "tophat" && (
              /* 茄紫深墨 + 暖奶油缎带精致派对小礼帽 */
              <g transform="translate(8.05, 0.05) rotate(7)">
                {/* 帽筒 */}
                <path
                  d="M -2.55 -0.3 L -2.85 -3.35 C -2.85 -3.65, 2.85 -3.65, 2.85 -3.35 L 2.55 -0.3 Z"
                  fill="#3B2E52"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.34}
                  strokeLinejoin="round"
                />
                {/* 蛋黄/暖奶油派对帽带 */}
                <rect
                  x={-2.62}
                  y={-1.05}
                  width={5.24}
                  height={0.62}
                  rx={0.14}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.22}
                />
                {/* 卷边帽檐 */}
                <path
                  d="M -4.25 -0.15 C -3.9 -0.55, 3.9 -0.55, 4.25 -0.15 C 4.55 0.28, 3.95 0.45, 0 0.45 C -3.95 0.45, -4.55 0.28, -4.25 -0.15 Z"
                  fill="#3B2E52"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={0.32}
                  strokeLinejoin="round"
                />
                {/* 左侧帽筒竖高光 */}
                <line
                  x1={-1.7}
                  y1={-2.85}
                  x2={-1.58}
                  y2={-1.45}
                  stroke={POP_PALETTE.creamLight}
                  strokeWidth={0.3}
                  strokeLinecap="round"
                  opacity={0.65}
                />
              </g>
            )}
          </g>
        )}

        {/* 6 层：手持与近身道具 */}
        {prop === "coffee" && (
          <CoffeeProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}
        {prop === "book" && (
          <BookProp
            pose={pose}
            bookProgress={bookProgress}
            outlineColor={outlineColor}
          />
        )}
        {prop === "keyboard" && (
          <KeyboardProp
            pose={pose}
            keyboardState={keyboardState}
            outlineColor={outlineColor}
          />
        )}
        {prop === "trumpet" && (
          <TrumpetProp
            pose={pose}
            progress={trumpetProgress !== undefined ? trumpetProgress : p}
            bodyColor={bodyColor}
          />
        )}
        {/* 当双手向胸前移动捧书、弹奏键盘或握持小号时，远端与主体/道具重合的手部色块与描边层 */}
        <ClawdHandsOverlay
          pose={pose}
          sideTurn={sideTurn}
          bodyColor={bodyColor}
          outlineColor={outlineColor}
          outlineWidth={outlineWidth}
        />
        {prop === "juggle" && (
          <JuggleProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}
        {prop === "dj" && (
          <DjBoothProp pose={pose} timeSec={timeSec} bodyColor={bodyColor} />
        )}
      </g>

      {/* 可选第 7 层：16×10 正方形像素网格 & 16×5 终端字符行辅助线 */}
      {showGrid && (
        <g pointerEvents="none">
          {Array.from({ length: 17 }).map((_, col) => (
            <line
              key={`v-${col}`}
              x1={col}
              y1={0}
              x2={col}
              y2={10}
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth={col % 2 === 0 ? 0.05 : 0.025}
            />
          ))}
          {Array.from({ length: 11 }).map((_, row) => (
            <line
              key={`h-${row}`}
              x1={0}
              y1={row}
              x2={16}
              y2={row}
              stroke={
                row % 2 === 0
                  ? "rgba(250, 204, 21, 0.55)"
                  : "rgba(56, 189, 248, 0.28)"
              }
              strokeWidth={row % 2 === 0 ? 0.06 : 0.025}
            />
          ))}
          <rect
            x={0}
            y={0}
            width={16}
            height={10}
            fill="none"
            stroke="#38bdf8"
            strokeWidth={0.07}
          />
        </g>
      )}
    </svg>
  );
};
