import React from "react";
import { interpolate } from "remotion";
import { CLAWD_MODEL } from "./model";
import type {
  ClawdAction,
  ClawdEyes,
  ClawdMouth,
  ClawdOutfit,
  ClawdPose,
  ClawdProp,
} from "./types";

export interface ClawdFaceProps {
  pose: ClawdPose;
  sideTurn?: number;
  pitch?: number;
  action: ClawdAction;
  eyes: ClawdEyes;
  mouth: ClawdMouth;
  showTalkBubble: boolean;
  outfit: ClawdOutfit;
  prop: ClawdProp;
  eyeColor: string;
  lookOffset: { x: number; y: number };
  autoBlink: boolean;
  timeSec: number;
}

export const ClawdFace: React.FC<ClawdFaceProps> = ({
  pose,
  sideTurn = 0,
  pitch = 0,
  action,
  eyes,
  mouth,
  showTalkBubble,
  outfit,
  prop,
  eyeColor,
  lookOffset,
  autoBlink,
  timeSec,
}) => {
  const { bodyOffsetX, bodyOffsetY, torsoTiltDeg, rotPivotX, actionLook } =
    pose;

  // 1. 自动眨眼（inspect-right 眯眼凑近观察时不眨眼）
  let eyeScaleY = 1;
  if (
    autoBlink &&
    action !== "static" &&
    outfit !== "swag" &&
    eyes !== "inspect-right" &&
    eyes !== "hopeful"
  ) {
    const blinkCycle = timeSec % 3.2;
    if (blinkCycle > 2.95 && blinkCycle < 3.11) {
      const blinkProgress = (blinkCycle - 2.95) / 0.16;
      eyeScaleY = interpolate(blinkProgress, [0, 0.5, 1], [1, 0.08, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  // 2. 视线合成（含读书视线与点头微视线）
  const readingLookX =
    prop === "book" && action !== "read-look-up"
      ? Math.sin(timeSec * Math.PI * 2.5) * 0.35
      : 0;
  const readingLookY =
    prop === "book" && action !== "read-look-up" ? 0.25 : 0;
  const nodLookY =
    action === "nod"
      ? Math.abs(Math.sin(timeSec * Math.PI * 3.56)) * 0.22
      : 0;

  const isHappyFlatEyes = mouth === "smile" && outfit === "none";
  const isYawnEyes = mouth === "yawn";
  const baseEyeHeight = isYawnEyes
    ? CLAWD_MODEL.eyes.yawnHeight
    : isHappyFlatEyes
      ? CLAWD_MODEL.eyes.happyFlatHeight
      : CLAWD_MODEL.eyes.normalHeight;
  const baseEyeWidth = isYawnEyes
    ? CLAWD_MODEL.eyes.yawnWidth
    : isHappyFlatEyes
      ? CLAWD_MODEL.eyes.happyFlatWidth
      : CLAWD_MODEL.eyes.normalWidth;

  const absTurn = Math.abs(sideTurn);
  const turnShiftX = sideTurn * CLAWD_MODEL.sideTurn.maxEyeShiftX;
  const pitchShiftY = pitch * CLAWD_MODEL.pitch.maxEyeShiftY;
  const halfSpacing =
    3.5 * (1 - absTurn * CLAWD_MODEL.sideTurn.eyeSpacingCompress);
  const exprLeftCx = 8 - halfSpacing;
  const exprRightCx = 8 + halfSpacing;

  const eyeHeight = baseEyeHeight * eyeScaleY;
  const eyeY =
    2 +
    bodyOffsetY +
    (2 - eyeHeight) / 2 +
    pitchShiftY +
    lookOffset.y +
    actionLook.y +
    readingLookY +
    nodLookY;
  const leftEyeX =
    exprLeftCx -
    baseEyeWidth / 2 +
    turnShiftX +
    lookOffset.x +
    actionLook.x +
    readingLookX +
    bodyOffsetX;
  const rightEyeX =
    exprRightCx -
    baseEyeWidth / 2 +
    turnShiftX +
    lookOffset.x +
    actionLook.x +
    readingLookX +
    bodyOffsetX;

  const talkOpen =
    mouth === "talk"
      ? 0.45 + Math.abs(Math.sin(timeSec * Math.PI * 9)) * 0.75
      : 0.9;
  const yawnOpen =
    mouth === "yawn"
      ? 0.6 + Math.abs(Math.sin(timeSec * Math.PI * 1.6)) * 1.45
      : 1.2;

  return (
    <>
      {/* 眼部与表情符号层 */}
      {outfit === "swag" ? (
        <g
          transform={`translate(${bodyOffsetX + turnShiftX * 0.55}, ${bodyOffsetY + pitchShiftY}) rotate(${torsoTiltDeg}, 8, 8)`}
        >
          <rect x={2} y={1.55} width={12} height={0.5} fill="#14131D" />
          <rect x={2.7} y={1.9} width={3.4} height={1.85} fill="#14131D" />
          <rect x={3.25} y={2.25} width={0.55} height={0.55} fill="#FFFFFF" />
          <rect x={9.5} y={1.9} width={3.4} height={1.85} fill="#14131D" />
          <rect x={10.05} y={2.25} width={0.55} height={0.55} fill="#FFFFFF" />
        </g>
      ) : eyes === "wink" ? (
        /* Ciallo～(∠・ω< )⌒★ 俏皮单眼 wink：左眼圆睁 + 右眼 `<` 眨眼 */
        <g
          transform={`translate(${bodyOffsetX + turnShiftX + lookOffset.x + actionLook.x}, ${bodyOffsetY + pitchShiftY + lookOffset.y + actionLook.y}) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)`}
        >
          <rect
            x={exprLeftCx - baseEyeWidth * 0.5}
            y={CLAWD_MODEL.eyes.baseY}
            width={baseEyeWidth}
            height={baseEyeHeight}
            fill={eyeColor}
          />
          <polyline
            points={`${exprRightCx + 0.85},1.86 ${exprRightCx - 0.65},2.62 ${exprRightCx + 0.85},3.38`}
            fill="none"
            stroke={eyeColor}
            strokeWidth={0.56}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : eyes === "gentle" ? (
        /* 温和圆弧笑眼 ⌒ ⌒（用于终局 L062 真诚致意，柔和圆润而非尖角 ^ ^） */
        <g
          transform={`translate(${bodyOffsetX + turnShiftX + lookOffset.x + actionLook.x}, ${bodyOffsetY + pitchShiftY + lookOffset.y + actionLook.y}) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)`}
        >
          <g
            fill="none"
            stroke={eyeColor}
            strokeWidth={0.54}
            strokeLinecap="round"
          >
            <path
              d={`M ${exprLeftCx - 0.92},3.04 Q ${exprLeftCx},1.68 ${exprLeftCx + 0.92},3.04`}
            />
            <path
              d={`M ${exprRightCx - 0.92},3.04 Q ${exprRightCx},1.68 ${exprRightCx + 0.92},3.04`}
            />
          </g>
        </g>
      ) : mouth === "blush" || eyes === "happy" ? (
        <g
          transform={`translate(${bodyOffsetX + turnShiftX + lookOffset.x + actionLook.x}, ${bodyOffsetY + pitchShiftY + lookOffset.y + actionLook.y}) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)`}
        >
          <g
            fill="none"
            stroke={eyeColor}
            strokeWidth={0.58}
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <polyline
              points={`${exprLeftCx - 0.9},3.15 ${exprLeftCx},1.95 ${exprLeftCx + 0.9},3.15`}
            />
            <polyline
              points={`${exprRightCx - 0.9},3.15 ${exprRightCx},1.95 ${exprRightCx + 0.9},3.15`}
            />
          </g>
          {mouth === "blush" && (
            <>
              <rect
                x={exprLeftCx - 1.9}
                y={3.45}
                width={1.4}
                height={0.65}
                fill={CLAWD_MODEL.colors.blush}
              />
              <rect
                x={exprRightCx + 0.5}
                y={3.45}
                width={1.4}
                height={0.65}
                fill={CLAWD_MODEL.colors.blush}
              />
            </>
          )}
        </g>
      ) : eyes === "closed" ? (
        <g
          transform={`translate(${bodyOffsetX + turnShiftX + lookOffset.x + actionLook.x}, ${bodyOffsetY + pitchShiftY + lookOffset.y + actionLook.y}) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)`}
          fill="none"
          stroke={eyeColor}
          strokeWidth={0.56}
          strokeLinecap="round"
        >
          <path
            d={`M ${exprLeftCx - 1.05} 2.72 Q ${exprLeftCx} 3.16 ${exprLeftCx + 1.05} 2.72`}
          />
          <path
            d={`M ${exprRightCx - 1.05} 2.72 Q ${exprRightCx} 3.16 ${exprRightCx + 1.05} 2.72`}
          />
        </g>
      ) : eyes === "inspect-right" ? (
        /* 侦探放大镜凑近细看：左眼缩成一条水平细横线，右眼在放大镜镜片下明显放大并随视线扫视 */
        <g
          transform={`rotate(${torsoTiltDeg}, ${rotPivotX + bodyOffsetX}, 8)`}
          fill={eyeColor}
        >
          {/* 左眼：缩成一条更长的水平细缝（眯眼专注） */}
          <rect
            x={leftEyeX - 0.65}
            y={eyeY + eyeHeight * 0.5 - 0.17}
            width={baseEyeWidth + 1.3}
            height={0.34}
            rx={0.12}
          />
          {/* 右眼：透过放大镜适度放大（比常规眼大一圈、镜片内留白舒展） */}
          <rect
            x={rightEyeX - 0.26}
            y={eyeY - 0.32}
            width={baseEyeWidth * 1.52}
            height={baseEyeHeight * 1.32}
            rx={0.2}
          />
          {/* 右眼内极小的高光点，强化“透过放大镜仔细端详”的透镜反光感 */}
          <rect
            x={rightEyeX - 0.04}
            y={eyeY - 0.1}
            width={0.3}
            height={0.3}
            rx={0.07}
            fill="#FFF7E2"
            opacity={0.72}
          />
        </g>
      ) : eyes === "shock" ? (
        <g
          transform={`rotate(${torsoTiltDeg}, ${rotPivotX + bodyOffsetX}, 8)`}
          fill={eyeColor}
        >
          <circle cx={leftEyeX + 0.5} cy={eyeY + 0.95} r={0.38} />
          <circle cx={rightEyeX + 0.5} cy={eyeY + 0.95} r={0.38} />
        </g>
      ) : eyes === "wince" ? (
        <g
          transform={`translate(${bodyOffsetX + turnShiftX}, ${bodyOffsetY + pitchShiftY}) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)`}
          fill="none"
          stroke={eyeColor}
          strokeWidth={0.58}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <polyline
            points={`${exprLeftCx - 1.35},1.75 ${exprLeftCx + 0.25},2.6 ${exprLeftCx - 1.35},3.45`}
          />
          <polyline
            points={`${exprRightCx + 1.35},1.75 ${exprRightCx - 0.25},2.6 ${exprRightCx + 1.35},3.45`}
          />
        </g>
      ) : (
        <g
          transform={`rotate(${torsoTiltDeg}, ${rotPivotX + bodyOffsetX}, 8)`}
          fill={eyeColor}
        >
          <rect
            x={leftEyeX}
            y={eyeY}
            width={baseEyeWidth}
            height={eyeHeight}
          />
          <rect
            x={rightEyeX}
            y={eyeY}
            width={
              outfit === "gentleman" ? baseEyeWidth * 0.75 : baseEyeWidth
            }
            height={outfit === "gentleman" ? eyeHeight * 0.75 : eyeHeight}
          />
          {eyes === "hopeful" && (
            <>
              {/* 殷切期待的亮晶晶高光点（左上主高光 + 右下微光点，带轻呼吸闪烁） */}
              <circle
                cx={leftEyeX + baseEyeWidth * 0.34}
                cy={eyeY + eyeHeight * 0.28}
                r={0.27 + Math.sin(timeSec * 9.5) * 0.03}
                fill="#FFF7E6"
              />
              <circle
                cx={leftEyeX + baseEyeWidth * 0.7}
                cy={eyeY + eyeHeight * 0.68}
                r={0.13}
                fill="#FFF7E6"
                opacity={0.85}
              />
              <circle
                cx={rightEyeX + baseEyeWidth * 0.34}
                cy={eyeY + eyeHeight * 0.28}
                r={0.27 + Math.sin(timeSec * 9.5) * 0.03}
                fill="#FFF7E6"
              />
              <circle
                cx={rightEyeX + baseEyeWidth * 0.7}
                cy={eyeY + eyeHeight * 0.68}
                r={0.13}
                fill="#FFF7E6"
                opacity={0.85}
              />
            </>
          )}
        </g>
      )}

      {/* 嘴部表情 */}
      {(mouth === "smile" || mouth === "blush") && outfit !== "gentleman" && (
        <g
          transform={`translate(${bodyOffsetX}, ${bodyOffsetY})`}
          fill="#000000"
        >
          <rect x={6.4} y={3.55} width={0.65} height={0.65} />
          <rect x={7.05} y={4.15} width={1.9} height={0.65} />
          <rect x={8.95} y={3.55} width={0.65} height={0.65} />
        </g>
      )}

      {mouth === "blush" && (
        <g
          transform={`translate(${15.2 + bodyOffsetX}, ${-0.6 + Math.sin(timeSec * Math.PI * 3) * 0.4})`}
        >
          <path
            d="M 1.4 0.6 C 1.4 0, 0 0, 0 1.0 C 0 2.0, 1.4 2.6, 1.4 3.2 C 1.4 2.6, 2.8 2.0, 2.8 1.0 C 2.8 0, 1.4 0, 1.4 0.6 Z"
            fill="#E05252"
          />
          <rect x={0.45} y={0.65} width={0.4} height={0.4} fill="#FFFFFF" />
        </g>
      )}

      {mouth === "yawn" && (
        <g transform={`translate(${bodyOffsetX}, ${bodyOffsetY})`}>
          <rect
            x={6.6}
            y={3.2 + (2.0 - yawnOpen) / 2}
            width={2.8}
            height={yawnOpen}
            fill="#000000"
          />
          <text
            x={15.0}
            y={0.8 - ((timeSec * 0.7) % 1) * 1.6}
            fill="#93C5FD"
            fontSize={2.1}
            fontWeight="bold"
            fontFamily="monospace"
            opacity={1 - ((timeSec * 0.7) % 1) * 0.6}
          >
            Z
          </text>
          <text
            x={16.8}
            y={-0.6 - (((timeSec * 0.7 + 0.5) % 1) * 1.4)}
            fill="#93C5FD"
            fontSize={1.5}
            fontWeight="bold"
            fontFamily="monospace"
            opacity={1 - ((timeSec * 0.7 + 0.5) % 1) * 0.6}
          >
            z
          </text>
        </g>
      )}

      {mouth === "talk" && (
        <g transform={`translate(${bodyOffsetX}, ${bodyOffsetY})`}>
          {outfit !== "gentleman" && (
            <rect
              x={7.0}
              y={3.65 + (1.1 - talkOpen) / 2}
              width={2.0}
              height={talkOpen}
              fill="#000000"
            />
          )}
          {showTalkBubble && (
            <g
              transform={`translate(14.5, ${-1.8 + Math.sin(timeSec * Math.PI * 4) * 0.2})`}
            >
              <rect
                x={0}
                y={0}
                width={3.2}
                height={3.2}
                rx={0.4}
                fill="#FFFFFF"
                stroke="#11131F"
                strokeWidth={0.18}
              />
              <polygon points="0.4,3.1 -0.3,3.8 1.2,3.1" fill="#FFFFFF" />
              <rect
                x={1.35}
                y={0.55}
                width={0.45}
                height={1.35}
                fill="#000000"
              />
              <rect
                x={1.35}
                y={2.25}
                width={0.45}
                height={0.45}
                fill="#000000"
              />
            </g>
          )}
        </g>
      )}
    </>
  );
};
