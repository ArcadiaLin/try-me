import React, { useId } from "react";
import { interpolate } from "remotion";
import { POP_PALETTE } from "../../styles/palette";
import { CLAWD_MODEL } from "./model";
import type { ClawdPose } from "./types";

export interface ClawdBodyProps {
  pose: ClawdPose;
  bodyColor: string;
  outlineColor: string;
  outlineWidth: number;
  /** L013–L014 过度思考过热程度 (0 ~ 1)，驱动额头逐渐涨红 */
  overheatLevel?: number;
  /** 3D 侧身/转身量 (-1 ~ 1，>0 朝右转，<0 朝左转) */
  sideTurn?: number;
  /** 3D 仰俯角 (-1 ~ 1，<0 仰头露出底面，>0 低头露出顶面) */
  pitch?: number;
  /** 3D 侧身背侧暗橙色深度阴影颜色（默认 #BE684D） */
  sideShadeColor?: string;
}

const SWEAT_DROPS = [
  {
    start: 0.04,
    end: 0.48,
    baseX: 1.0,
    baseY: 0.4,
    dx: -1.6,
    dy: 2.3,
    scale: 1.0,
  },
  {
    start: 0.22,
    end: 0.68,
    baseX: 14.8,
    baseY: 0.2,
    dx: 1.7,
    dy: 2.4,
    scale: 0.95,
  },
  {
    start: 0.42,
    end: 0.86,
    baseX: 0.6,
    baseY: 1.6,
    dx: -1.5,
    dy: 2.2,
    scale: 0.88,
  },
] as const;

/**
 * 根据 pose 计算左右手方块（宽 2.0）在网格中的实时坐标：
 * - handHoldProgress = 0 时：左手位于 [0, 2]，右手位于 [14, 16]，完全在躯干 [2, 14] 外侧；
 * - handHoldProgress = 0 -> 1 时：左右手方块连续向躯干内侧平移至 [1.75, 3.75] 与 [12.25, 14.25]，
 *   下移至胸前书本两侧 (y = 5.05)，远端自然越过躯干边界 x=2 / x=14 与主体重合。
 */
export function computeHandBoxes(pose: ClawdPose, sideTurn = 0) {
  const hBook = pose.handHoldProgress;
  const hKey = pose.handKeyboardProgress ?? 0;
  const hTrumpet = pose.handTrumpetProgress ?? 0;
  const hPeekPaws = pose.peekPawsProgress ?? 0;
  const leftReach = pose.leftHandReach;
  const rightReach = pose.rightHandReach;
  const leftFront = leftReach?.front ?? 0;
  const rightFront = rightReach?.front ?? 0;
  const leftBehind = leftReach?.behind ?? 0;
  const rightBehind = rightReach?.behind ?? 0;
  const h = Math.max(hBook, hKey, hTrumpet, hPeekPaws, leftFront, rightFront);
  const handWidth = 2.0;
  const handHeight = interpolate(h, [0, 1], [2.0, 1.85]);

  // 3D 侧身时背侧手臂略微内收，凸显 3/4 立体层次
  const leftTuck =
    sideTurn > 0 ? sideTurn * CLAWD_MODEL.sideTurn.maxBackArmTuck : 0;
  const rightTuck =
    sideTurn < 0 ? -sideTurn * CLAWD_MODEL.sideTurn.maxBackArmTuck : 0;

  if (hPeekPaws > 0.001) {
    // 双前肢往身体内侧收进 3/4（留 1/4 探出躯干外沿），举在胸前偏下扒住视频窗口底边
    const pawW = interpolate(hPeekPaws, [0, 1], [2.0, 2.24]);
    const pawH = interpolate(hPeekPaws, [0, 1], [2.0, 2.15]);
    const pawY = interpolate(
      hPeekPaws,
      [0, 1],
      [4 + pose.bodyOffsetY, 4.68 + pose.bodyOffsetY],
    );
    return {
      h: hPeekPaws,
      left: {
        x: interpolate(hPeekPaws, [0, 1], [0, 1.44]),
        y: pawY,
        width: pawW,
        height: pawH,
      },
      right: {
        x: interpolate(hPeekPaws, [0, 1], [14, 12.32]),
        y: pawY,
        width: pawW,
        height: pawH,
      },
    };
  }

  if (hTrumpet > hBook && hTrumpet > hKey && hTrumpet > 0) {
    // 握持小号时：左手留在躯干左侧保持平衡（随 3D 右侧身微内收），右手连续平移至胸前右侧稳稳托握小号号管
    const leftOuterW = Math.max(0.6, 2 + pose.leftArmExtend - leftTuck);
    const rightStartW = Math.max(0.6, 2 + pose.rightArmExtend);
    return {
      h: hTrumpet,
      left: {
        x: Math.min(1.4, 2 - leftOuterW),
        y: 4 + pose.leftArmOffsetY,
        width: leftOuterW,
        height: 2.0,
      },
      right: {
        x: interpolate(hTrumpet, [0, 1], [14, 11.45]),
        y: interpolate(
          hTrumpet,
          [0, 1],
          [4 + pose.rightArmOffsetY, 4.18 + pose.bodyOffsetY],
        ),
        width: interpolate(hTrumpet, [0, 1], [rightStartW, 1.95]),
        height: interpolate(hTrumpet, [0, 1], [2.0, 1.65]),
      },
    };
  }

  if (hKey > hBook && hKey > 0) {
    const keyShiftX = pose.leftKeyShiftX ?? 0; // -1: 按左下侧白键 A3; 0: 按右上侧黑键 B♭3
    const lPress = pose.leftKeyPress ?? 0;
    const rPress = pose.rightKeyPress ?? 0;
    const dropA3 = Math.max(0, -keyShiftX); // 0 -> 1 当切换到 A3 白键时

    // 保持手部外侧近端与躯干边界 (x=2 / x=14) 无缝连通，同时手部底边控制在 y≈6.15–6.32，
    // 既让爪尖清晰触碰对应的 A3 白键 / B♭3 黑键 / B♭4 黑键顶端，又完整显露下方点亮的琴键本体与下沉动作：
    const handKeyH = 1.65;
    const targetLeftX = 1.68 - dropA3 * 0.68;
    const targetLeftW = 2.52 - dropA3 * 0.22;
    const targetLeftY = 4.18 + dropA3 * 0.14 + pose.bodyOffsetY + lPress * 0.34;

    const targetRightW = 2.38 + rPress * 0.1;
    const targetRightX = 12.18 - rPress * 0.18;
    const targetRightY = 4.16 + pose.bodyOffsetY + rPress * 0.36;

    return {
      h: hKey,
      left: {
        x: interpolate(hKey, [0, 1], [0, targetLeftX]),
        y: interpolate(hKey, [0, 1], [4 + pose.leftArmOffsetY, targetLeftY]),
        width: interpolate(hKey, [0, 1], [handWidth, targetLeftW]),
        height: interpolate(hKey, [0, 1], [2.0, handKeyH]),
      },
      right: {
        x: interpolate(hKey, [0, 1], [14, targetRightX]),
        y: interpolate(hKey, [0, 1], [4 + pose.rightArmOffsetY, targetRightY]),
        width: interpolate(hKey, [0, 1], [handWidth, targetRightW]),
        height: interpolate(hKey, [0, 1], [2.0, handKeyH]),
      },
    };
  }

  const baseLeftW =
    hBook > 0 ? handWidth : Math.max(0.6, 2 + pose.leftArmExtend - leftTuck);
  const baseLeftX =
    hBook > 0
      ? interpolate(hBook, [0, 1], [0, 1.75])
      : Math.min(1.4, 2 - baseLeftW);
  const baseLeftY = interpolate(
    hBook,
    [0, 1],
    [4 + pose.leftArmOffsetY, 5.05 + pose.bodyOffsetY],
  );

  let leftX = baseLeftX;
  let leftOuterWidth = baseLeftW;
  let leftY = baseLeftY;
  let leftH = handHeight;
  if (leftFront > 0.001) {
    leftX = interpolate(leftFront, [0, 1], [baseLeftX, leftReach?.frontX ?? 4.2]);
    leftY = interpolate(leftFront, [0, 1], [baseLeftY, leftReach?.frontY ?? 4.6]);
    leftOuterWidth = handWidth;
    leftH = 1.85;
  } else if (leftBehind > 0.001) {
    // 从背后拿东西：向躯干内侧缩进至 x=2，不画重叠描边
    leftX = interpolate(leftBehind, [0, 1], [baseLeftX, 2.0]);
    leftOuterWidth = interpolate(leftBehind, [0, 1], [baseLeftW, 0.12]);
  }

  const baseRightW =
    hBook > 0 ? handWidth : Math.max(0.6, 2 + pose.rightArmExtend - rightTuck);
  const baseRightX =
    hBook > 0 ? interpolate(hBook, [0, 1], [14, 12.25]) : 14;
  const baseRightY = interpolate(
    hBook,
    [0, 1],
    [4 + pose.rightArmOffsetY, 4.95 + 0.1 + pose.bodyOffsetY],
  );

  let rightX = baseRightX;
  let rightOuterWidth = baseRightW;
  let rightY = baseRightY;
  let rightH = handHeight;
  if (rightFront > 0.001) {
    rightX = interpolate(rightFront, [0, 1], [baseRightX, rightReach?.frontX ?? 12.4]);
    rightY = interpolate(rightFront, [0, 1], [baseRightY, rightReach?.frontY ?? 4.2]);
    rightOuterWidth = handWidth;
    rightH = 1.85;
  } else if (rightBehind > 0.001) {
    // 从背后拿东西：向躯干内侧缩进至 x=14，不画重叠描边
    rightX = interpolate(rightBehind, [0, 1], [baseRightX, 13.88]);
    rightOuterWidth = interpolate(rightBehind, [0, 1], [baseRightW, 0.12]);
  }

  return {
    h: Math.max(hBook, leftFront, rightFront),
    left: {
      x: leftX,
      y: leftY,
      width: leftOuterWidth,
      height: leftH,
    },
    right: {
      x: rightX,
      y: rightY,
      width: rightOuterWidth,
      height: rightH,
    },
  };
}

export const ClawdBody: React.FC<ClawdBodyProps> = ({
  pose,
  bodyColor,
  outlineColor,
  outlineWidth,
  overheatLevel = 0,
  sideTurn = 0,
  pitch = 0,
  sideShadeColor = CLAWD_MODEL.colors.sideShade,
}) => {
  const overheatGradId = useId();
  const clampedHeat = Math.max(0, Math.min(1, overheatLevel));
  const {
    bodyOffsetX,
    bodyOffsetY,
    torsoTiltDeg,
    rotPivotX,
    legLifts,
    isAirborneAction,
    isStumbleHop,
    sweatDropsProgress,
  } = pose;

  const { armInset, hipInset, legBaseX } = CLAWD_MODEL.joints;
  const hands = computeHandBoxes(pose, sideTurn);
  const dab = pose.dabProgress ?? 0;
  const bowCross = pose.bowCrossArm;
  const bowCrossLeft =
    bowCross?.side === "left" ? Math.max(0, Math.min(1, bowCross.progress)) : 0;
  const bowCrossRight =
    bowCross?.side === "right" ? Math.max(0, Math.min(1, bowCross.progress)) : 0;

  // 3D 长方体深度面参数（参考实体 3D 玩偶体积关系：侧面 #BE684D、顶面受光 #E99374、底面阴影 #AE5B42）
  const absTurn = Math.abs(sideTurn);
  const sidePanelWidth = absTurn * CLAWD_MODEL.sideTurn.maxSideWidth;
  const legSideWidth = absTurn * CLAWD_MODEL.sideTurn.maxLegSideWidth;
  const armSideWidth = absTurn * CLAWD_MODEL.sideTurn.maxArmSideWidth;
  const topBevelH =
    pitch > 0 ? pitch * CLAWD_MODEL.pitch.maxTopHeight : 0;
  const bottomBevelH =
    pitch < 0 ? -pitch * CLAWD_MODEL.pitch.maxBottomHeight : 0;
  const armTopBevelH =
    pitch > 0 ? pitch * CLAWD_MODEL.pitch.maxArmBevelHeight : 0;
  const armBottomBevelH =
    pitch < 0 ? -pitch * CLAWD_MODEL.pitch.maxArmBevelHeight : 0;
  const topHighlightColor = CLAWD_MODEL.colors.topHighlight;
  const bottomShadeColor = CLAWD_MODEL.colors.bottomShade;

  // 位于躯干外侧 (x < 2 或 x > 14) 的手臂部分与躯干无缝融合，共享外轮廓
  const leftProtrudeX = Math.min(2, hands.left.x);
  const leftProtrudeW = Math.max(0, 2 - leftProtrudeX) + armInset;
  const rightProtrudeRight = Math.max(14, hands.right.x + hands.right.width);
  const rightProtrudeX = 14 - armInset;
  const rightProtrudeW = Math.max(0, rightProtrudeRight - 14) + armInset;

  const tsx = pose.torsoScaleX ?? 1;
  const tsy = pose.torsoScaleY ?? 1;
  const torsoExpandSuffix =
    tsx !== 1 || tsy !== 1
      ? ` translate(8, ${8 + bodyOffsetY}) scale(${tsx}, ${tsy}) translate(-8, ${-(8 + bodyOffsetY)})`
      : "";
  const upperBodyTransform = `translate(${bodyOffsetX}, 0) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)${torsoExpandSuffix}`;
  const tiltRad = (torsoTiltDeg * Math.PI) / 180;

  // Dab 姿势右侧伸直臂（向画面右上方斜伸，保持 Clawd 短萌手臂比例，与躯干无缝融合共享外轮廓）
  const dabRightAngle = interpolate(dab, [0, 1], [0, -34]);
  const dabRightLen = interpolate(dab, [0, 1], [2.0, 3.3]);
  const dabRightH = interpolate(dab, [0, 1], [2.0, 1.82]);
  const dabRightPivotY = 4.2 + bodyOffsetY;
  // Dab 或左臂斜跨鞠躬时收回常规左短臂；右臂斜跨鞠躬时收回常规右短臂（改由 ClawdHandsOverlay 画实线弯臂）
  const leftNormalScale = Math.max(0, 1 - Math.max(dab, bowCrossLeft) * 2.2);
  const rightNormalScale = Math.max(0, 1 - bowCrossRight * 2.2);

  const legConfigs = legBaseX.map((baseX, idx) => {
    const cx = baseX + 0.5;
    const torsoBottomAtLeg =
      8 + bodyOffsetY + (cx - rotPivotX) * Math.tan(tiltRad);
    const hipY = torsoBottomAtLeg - hipInset;
    const lift = legLifts[idx];
    const footY = isAirborneAction
      ? 10 + Math.min(0, bodyOffsetY) - lift
      : 10 - lift;
    const isRightLeg = baseX >= 10;
    const hipX = isStumbleHop
      ? baseX
      : baseX + (isAirborneAction ? bodyOffsetX : bodyOffsetX * 0.78);
    const footX = isStumbleHop
      ? isRightLeg
        ? baseX + 0.35
        : baseX
      : baseX + (isAirborneAction ? bodyOffsetX : bodyOffsetX * 0.22);
    return {
      baseX,
      hipX,
      hipY,
      footX,
      footY,
      torsoBottomAtLeg,
      points: `${hipX},${hipY} ${hipX + 1},${hipY} ${footX + 1},${footY} ${footX},${footY}`,
    };
  });

  const renderBodyParts = (fill: string, stroke?: string, strokeWidth = 0) => (
    <g
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    >
      {/* 上半身（躯干 + 伸出躯干外侧的手臂部分） */}
      <g transform={upperBodyTransform}>
        <rect x={2} y={bodyOffsetY} width={12} height={8} />
        {leftProtrudeW > armInset && leftNormalScale > 0.01 && (
          <rect
            x={2 - (2 - leftProtrudeX) * leftNormalScale}
            y={hands.left.y}
            width={(2 - leftProtrudeX) * leftNormalScale + armInset}
            height={hands.left.height}
          />
        )}
        {dab > 0.01 ? (
          <g transform={`rotate(${dabRightAngle}, ${14 - armInset}, ${dabRightPivotY})`}>
            <rect
              x={14 - armInset}
              y={dabRightPivotY - dabRightH * 0.5}
              width={dabRightLen + armInset}
              height={dabRightH}
            />
          </g>
        ) : (
          rightProtrudeW > armInset &&
          rightNormalScale > 0.01 && (
            <rect
              x={rightProtrudeX}
              y={hands.right.y}
              width={(rightProtrudeRight - 14) * rightNormalScale + armInset}
              height={hands.right.height}
            />
          )
        )}
      </g>

      {/* 四条腿: 顶部髋锚点内嵌于倾斜躯干内部并随身体拉伸，底端足尖锚定地面 y=10 */}
      <g>
        {legConfigs.map((leg) => (
          <polygon key={leg.baseX} points={leg.points} />
        ))}
      </g>
    </g>
  );

  // 躯干 3D 长方体顶点（确保顶面、侧面、底面共享棱线，呈现真实积木体积）
  const yTop = bodyOffsetY;
  const yBot = 8 + bodyOffsetY;
  const frontLeftX = sideTurn > 0 ? 2 + sidePanelWidth : 2;
  const frontRightX = sideTurn < 0 ? 14 - sidePanelWidth : 14;
  const frontTopY = yTop + topBevelH;
  const frontBotY = yBot - bottomBevelH;

  const leftArmOuterX = 2 - (2 - leftProtrudeX) * leftNormalScale;
  const leftArmOuterW = (2 - leftProtrudeX) * leftNormalScale;
  const rightArmOuterW = rightProtrudeRight - 14;
  const has3DShading =
    sidePanelWidth > 0.06 || topBevelH > 0.04 || bottomBevelH > 0.04;

  return (
    <>
      {/* 第 1 层：无缝外轮廓层 */}
      {outlineWidth > 0 &&
        renderBodyParts(outlineColor, outlineColor, outlineWidth * 2)}

      {/* 第 2 层：实体填充层 */}
      {renderBodyParts(bodyColor)}

      {/* 第 2.2 层：3D 玩偶体积光影（四足局部细侧面 + 腹下接缝影 + 躯干与双臂的侧/顶/底三面） */}
      {has3DShading && (
        <g pointerEvents="none">
          {/* 1. 四条独立 3D 方柱短足：每条腿保持正面亮橙，仅在转向同侧露出一道细侧面阴影 + 躯干底沿投影 */}
          <g>
            {legConfigs.map((leg) => {
              const shadowTopY = Math.max(leg.hipY, leg.torsoBottomAtLeg - 0.05);
              const shadowBotY = Math.min(leg.footY, shadowTopY + 0.36 + bottomBevelH * 0.25);
              const legLen = Math.max(0.01, leg.footY - leg.hipY);
              const tTop = (shadowTopY - leg.hipY) / legLen;
              const tBot = (shadowBotY - leg.hipY) / legLen;
              const sxTop = leg.hipX + (leg.footX - leg.hipX) * tTop;
              const sxBot = leg.hipX + (leg.footX - leg.hipX) * tBot;

              return (
                <g key={`leg-3d-${leg.baseX}`}>
                  {legSideWidth > 0.04 &&
                    (sideTurn > 0 ? (
                      <polygon
                        points={`${leg.hipX},${leg.hipY} ${leg.hipX + legSideWidth},${leg.hipY} ${leg.footX + legSideWidth},${leg.footY} ${leg.footX},${leg.footY}`}
                        fill={sideShadeColor}
                      />
                    ) : (
                      <polygon
                        points={`${leg.hipX + 1 - legSideWidth},${leg.hipY} ${leg.hipX + 1},${leg.hipY} ${leg.footX + 1},${leg.footY} ${leg.footX + 1 - legSideWidth},${leg.footY}`}
                        fill={sideShadeColor}
                      />
                    ))}
                  {shadowBotY > shadowTopY + 0.02 && (
                    <polygon
                      points={`${sxTop},${shadowTopY} ${sxTop + 1},${shadowTopY} ${sxBot + 1},${shadowBotY} ${sxBot},${shadowBotY}`}
                      fill={bottomShadeColor}
                      opacity={0.45 + (bottomBevelH > 0 ? 0.25 : 0)}
                    />
                  )}
                </g>
              );
            })}
          </g>

          {/* 2. 上半身 3D 方块面（躯干 + 双臂） */}
          <g transform={upperBodyTransform}>
            {/* 双臂：保持正面亮橙，仅在外端加细侧厚边、顶面受光条或底面阴影条 */}
            {leftProtrudeW > armInset &&
              leftNormalScale > 0.01 &&
              leftArmOuterW > 0.15 && (
                <>
                  {sideTurn > 0 && armSideWidth > 0.04 && (
                    <rect
                      x={leftArmOuterX}
                      y={hands.left.y}
                      width={Math.min(armSideWidth, leftArmOuterW * 0.45)}
                      height={hands.left.height}
                      fill={sideShadeColor}
                    />
                  )}
                  {armTopBevelH > 0.03 && (
                    <rect
                      x={leftArmOuterX}
                      y={hands.left.y}
                      width={leftArmOuterW}
                      height={Math.min(armTopBevelH, hands.left.height * 0.35)}
                      fill={topHighlightColor}
                    />
                  )}
                  {armBottomBevelH > 0.03 && (
                    <rect
                      x={leftArmOuterX}
                      y={
                        hands.left.y +
                        hands.left.height -
                        Math.min(armBottomBevelH, hands.left.height * 0.35)
                      }
                      width={leftArmOuterW}
                      height={Math.min(
                        armBottomBevelH,
                        hands.left.height * 0.35,
                      )}
                      fill={bottomShadeColor}
                    />
                  )}
                </>
              )}

            {dab <= 0.01 &&
              rightProtrudeW > armInset &&
              rightArmOuterW > 0.15 && (
                <>
                  {sideTurn < 0 && armSideWidth > 0.04 && (
                    <rect
                      x={
                        rightProtrudeRight -
                        Math.min(armSideWidth, rightArmOuterW * 0.45)
                      }
                      y={hands.right.y}
                      width={Math.min(armSideWidth, rightArmOuterW * 0.45)}
                      height={hands.right.height}
                      fill={sideShadeColor}
                    />
                  )}
                  {armTopBevelH > 0.03 && (
                    <rect
                      x={14}
                      y={hands.right.y}
                      width={rightArmOuterW}
                      height={Math.min(armTopBevelH, hands.right.height * 0.35)}
                      fill={topHighlightColor}
                    />
                  )}
                  {armBottomBevelH > 0.03 && (
                    <rect
                      x={14}
                      y={
                        hands.right.y +
                        hands.right.height -
                        Math.min(armBottomBevelH, hands.right.height * 0.35)
                      }
                      width={rightArmOuterW}
                      height={Math.min(
                        armBottomBevelH,
                        hands.right.height * 0.35,
                      )}
                      fill={bottomShadeColor}
                    />
                  )}
                </>
              )}

            {/* 躯干侧面（共享 3D 棱角） */}
            {sidePanelWidth > 0.06 &&
              (sideTurn > 0 ? (
                <polygon
                  points={`2,${yTop} ${frontLeftX},${frontTopY} ${frontLeftX},${frontBotY} 2,${yBot}`}
                  fill={sideShadeColor}
                />
              ) : (
                <polygon
                  points={`14,${yTop} ${frontRightX},${frontTopY} ${frontRightX},${frontBotY} 14,${yBot}`}
                  fill={sideShadeColor}
                />
              ))}

            {/* 躯干顶面（低头时露出受光面） */}
            {topBevelH > 0.04 && (
              <polygon
                points={`2,${yTop} 14,${yTop} ${frontRightX},${frontTopY} ${frontLeftX},${frontTopY}`}
                fill={topHighlightColor}
              />
            )}

            {/* 躯干底面（仰头时露出腹底阴影面） */}
            {bottomBevelH > 0.04 && (
              <polygon
                points={`2,${yBot} 14,${yBot} ${frontRightX},${frontBotY} ${frontLeftX},${frontBotY}`}
                fill={bottomShadeColor}
              />
            )}
          </g>
        </g>
      )}

      {/* 第 2.5 层：L013–L014 过度思考过热时额头逐渐涨红（随躯干同步位移/倾斜/颤抖） */}
      {clampedHeat > 0.01 && (
        <>
          <defs>
            <linearGradient
              id={overheatGradId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor={POP_PALETTE.shoutRed}
                stopOpacity={0.95}
              />
              <stop
                offset="42%"
                stopColor={POP_PALETTE.shoutRedLight}
                stopOpacity={0.62}
              />
              <stop
                offset="100%"
                stopColor={POP_PALETTE.shoutRedLight}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <g transform={upperBodyTransform}>
            <rect
              x={2}
              y={bodyOffsetY}
              width={12}
              height={4.8 + clampedHeat * 1.4}
              fill={`url(#${overheatGradId})`}
              opacity={clampedHeat * 0.88}
            />
          </g>
        </>
      )}

      {/* 踉跄慌乱时的汗滴特效 (stumble-left) */}
      {sweatDropsProgress !== null && (
        <g>
          {SWEAT_DROPS.map((d, i) => {
            const dp = Math.max(
              0,
              Math.min(1, (sweatDropsProgress - d.start) / (d.end - d.start)),
            );
            if (dp <= 0 || dp >= 1) return null;
            const x = d.baseX + bodyOffsetX + d.dx * dp;
            const y = d.baseY + bodyOffsetY + d.dy * dp * dp;
            const op = dp < 0.2 ? dp / 0.2 : dp > 0.75 ? (1 - dp) / 0.25 : 1;
            return (
              <g
                key={i}
                transform={`translate(${x}, ${y}) scale(${d.scale})`}
                opacity={op}
              >
                <path
                  d="M 0 -0.7 C 0.42 -0.1 0.52 0.35 0.52 0.62 A 0.52 0.52 0 1 1 -0.52 0.62 C -0.52 0.35 -0.42 -0.1 0 -0.7 Z"
                  fill={CLAWD_MODEL.colors.sweatFill}
                  stroke={outlineColor}
                  strokeWidth={0.18}
                />
                <circle
                  cx={-0.16}
                  cy={0.55}
                  r={0.14}
                  fill={CLAWD_MODEL.colors.sweatHighlight}
                />
              </g>
            );
          })}
        </g>
      )}
    </>
  );
};

/**
 * 当双手向胸前移动 (handHoldProgress > 0)、手部方块的远端越过躯干边界 (x=2 / x=14) 与主体/道具重合时：
 * - 重合区域保持 100% 实体橙色填充（绝不做透明度淡入）；
 * - 仅在与主体/书本重合的三条远端边（上、内侧远端、下）自然浮现轮廓边框，近端与躯干外侧突出部无缝连通！
 */
export const ClawdHandsOverlay: React.FC<ClawdBodyProps> = ({
  pose,
  bodyColor,
  outlineColor,
  outlineWidth,
  sideTurn = 0,
}) => {
  const dab = pose.dabProgress ?? 0;
  const bowCross = pose.bowCrossArm;
  const bowCrossP = bowCross ? Math.max(0, Math.min(1, bowCross.progress)) : 0;
  const hands = computeHandBoxes(pose, sideTurn);
  if (hands.h <= 0.001 && dab <= 0.001 && bowCrossP <= 0.001) return null;

  const { bodyOffsetX, bodyOffsetY, torsoTiltDeg, rotPivotX } = pose;
  const tsx = pose.torsoScaleX ?? 1;
  const tsy = pose.torsoScaleY ?? 1;
  const torsoExpandSuffix =
    tsx !== 1 || tsy !== 1
      ? ` translate(8, ${8 + bodyOffsetY}) scale(${tsx}, ${tsy}) translate(-8, ${-(8 + bodyOffsetY)})`
      : "";
  const upperBodyTransform = `translate(${bodyOffsetX}, 0) rotate(${torsoTiltDeg}, ${rotPivotX}, 8)${torsoExpandSuffix}`;
  // 与 ClawdBody 外轮廓（双倍居中描边被实体层遮去内半边 → 实际外露厚度 = outlineWidth）保持完全一致
  const strokeW = outlineWidth;
  const halfStroke = outlineWidth * 0.5;

  // L014 Superstar Dab：左前爪抬起并斜跨挡在脸前下方（paintOrder="stroke fill" 保证外露轮廓与身体同宽）
  if (dab > 0.001) {
    const armLen = interpolate(dab, [0, 1], [2.0, 4.2]);
    const armH = 1.76;
    const shoulderX = 1.95;
    const shoulderY = interpolate(dab, [0, 1], [4.9 + bodyOffsetY, 4.35 + bodyOffsetY]);
    const armAngle = interpolate(dab, [0, 1], [0, -20]);
    const x0 = shoulderX - 0.45 * dab;
    const x1 = shoulderX + armLen;
    const y0 = shoulderY - armH * 0.5;

    return (
      <g transform={upperBodyTransform}>
        <g transform={`rotate(${armAngle}, ${shoulderX}, ${shoulderY})`}>
          <rect
            x={x0}
            y={y0}
            width={x1 - x0}
            height={armH}
            fill={bodyColor}
            stroke={outlineColor}
            strokeWidth={outlineWidth * 2}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
        </g>
      </g>
    );
  }

  // 绅士鞠躬斜跨实线弯臂（借用 Dab 画法，从肩膀连续横搭到胸前中央，轮廓清晰）
  if (bowCross && bowCrossP > 0.001) {
    const armLen = interpolate(bowCrossP, [0, 1], [2.0, 5.25]);
    const armH = 1.76;
    const isLeft = bowCross.side === "left";
    const shoulderX = isLeft ? 1.95 : 14.05;
    const shoulderY = interpolate(
      bowCrossP,
      [0, 1],
      [4.95 + bodyOffsetY, 5.18 + bodyOffsetY],
    );
    const armAngle = interpolate(bowCrossP, [0, 1], [0, isLeft ? 8 : -8]);
    const x0 = isLeft ? shoulderX - 0.38 * bowCrossP : shoulderX - armLen;
    const width = armLen + 0.38 * bowCrossP;
    const y0 = shoulderY - armH * 0.5;

    return (
      <g transform={upperBodyTransform}>
        <g transform={`rotate(${armAngle}, ${shoulderX}, ${shoulderY})`}>
          <rect
            x={x0}
            y={y0}
            width={width}
            height={armH}
            fill={bodyColor}
            stroke={outlineColor}
            strokeWidth={outlineWidth * 2}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
        </g>
      </g>
    );
  }

  // 单侧前肢 front 重叠态（如从背后拿出领带放到胸前、抽出教鞭握在身前）：
  // 使用 paintOrder="stroke fill" 绘制完整四边闭合等粗边框，绝不缺边
  const leftReachFront = pose.leftHandReach?.front ?? 0;
  const rightReachFront = pose.rightHandReach?.front ?? 0;
  if (leftReachFront > 0.001 || rightReachFront > 0.001) {
    return (
      <g transform={upperBodyTransform}>
        {leftReachFront > 0.001 && (
          <rect
            x={hands.left.x}
            y={hands.left.y}
            width={hands.left.width}
            height={hands.left.height}
            fill={bodyColor}
            stroke={outlineColor}
            strokeWidth={outlineWidth * 2}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
        )}
        {rightReachFront > 0.001 && (
          <rect
            x={hands.right.x}
            y={hands.right.y}
            width={hands.right.width}
            height={hands.right.height}
            fill={bodyColor}
            stroke={outlineColor}
            strokeWidth={outlineWidth * 2}
            strokeLinejoin="round"
            paintOrder="stroke fill"
          />
        )}
      </g>
    );
  }

  // 左手与主体 (x >= 2) 重合的远端区间 [leftOverlapX0, leftOverlapX1]
  const leftOverlapX0 = Math.max(2, hands.left.x);
  const leftOverlapX1 = hands.left.x + hands.left.width;
  const leftOverlapW = Math.max(0, leftOverlapX1 - leftOverlapX0);

  // 右手与主体 (x <= 14) 重合的远端区间 [rightOverlapX0, rightOverlapX1]
  const rightOverlapX0 = hands.right.x;
  const rightOverlapX1 = Math.min(14, hands.right.x + hands.right.width);
  const rightOverlapW = Math.max(0, rightOverlapX1 - rightOverlapX0);

  return (
    <g transform={upperBodyTransform}>
      {/* 左手：身体外侧无缝衔接段 + 躯干内侧重合描边段（描边中心外移 halfStroke，与外侧黑边 0 错位、等粗） */}
      <rect
        x={hands.left.x}
        y={hands.left.y}
        width={hands.left.width}
        height={hands.left.height}
        fill={bodyColor}
      />
      {outlineWidth > 0 && leftOverlapW > 0.02 && (
        <path
          d={
            hands.left.x > 2.02
              ? `M ${leftOverlapX0 - halfStroke} ${hands.left.y - halfStroke} H ${leftOverlapX1 + halfStroke} V ${
                  hands.left.y + hands.left.height + halfStroke
                } H ${leftOverlapX0 - halfStroke} Z`
              : `M ${leftOverlapX0} ${hands.left.y - halfStroke} H ${leftOverlapX1 + halfStroke} V ${
                  hands.left.y + hands.left.height + halfStroke
                } H ${leftOverlapX0}`
          }
          fill="none"
          stroke={outlineColor}
          strokeWidth={strokeW}
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
      )}

      {/* 右手：身体外侧无缝衔接段 + 躯干内侧重合描边段 */}
      <rect
        x={hands.right.x}
        y={hands.right.y}
        width={hands.right.width}
        height={hands.right.height}
        fill={bodyColor}
      />
      {outlineWidth > 0 && rightOverlapW > 0.02 && (
        <path
          d={
            hands.right.x + hands.right.width < 13.98
              ? `M ${rightOverlapX1 + halfStroke} ${hands.right.y - halfStroke} H ${rightOverlapX0 - halfStroke} V ${
                  hands.right.y + hands.right.height + halfStroke
                } H ${rightOverlapX1 + halfStroke} Z`
              : `M ${rightOverlapX1} ${hands.right.y - halfStroke} H ${rightOverlapX0 - halfStroke} V ${
                  hands.right.y + hands.right.height + halfStroke
                } H ${rightOverlapX1}`
          }
          fill="none"
          stroke={outlineColor}
          strokeWidth={strokeW}
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};
