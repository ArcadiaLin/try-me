import React from "react";
import { interpolate } from "remotion";
import { clamp01, smoothStep } from "../../animation/clawd/motion-style";
import { POP_PALETTE } from "../../styles/palette";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 弹性 Snap-Lock 缩放曲线（过冲锁死，不抢拍） */
function snapPopScale(elapsed: number, dur = 0.17): number {
  if (elapsed <= 0) return 0;
  if (elapsed >= dur) return 1;
  const t = elapsed / dur;
  if (t < 0.52) {
    const u = t / 0.52;
    return (1 - (1 - u) ** 3) * 1.15;
  }
  const u = (t - 0.52) / 0.48;
  return 1.15 - 0.15 * (1 - (1 - u) ** 2);
}

/** 手绘四角星芒路径 */
function fourPointStarPath(r: number): string {
  const inner = r * 0.28;
  return `M 0 ${-r} Q ${inner * 0.45} ${-inner * 0.45} ${r} 0 Q ${inner * 0.45} ${inner * 0.45} 0 ${r} Q ${-inner * 0.45} ${inner * 0.45} ${-r} 0 Q ${-inner * 0.45} ${-inner * 0.45} 0 ${-r} Z`;
}

export interface ChorusGiftBoxProps {
  sec: number;
  /** Clawd 落地瞬间（用于短促漫画落地尘弧） */
  landSec: number;
  /** 礼盒从台面弹出时刻 */
  boxEnterSec: number;
  /** 礼盒“啪！”弹开并蹦出 3 枚符号的重拍时刻 */
  boxOpenSec: number;
  /** 符号收回与盒盖合上起始时刻 */
  boxCloseSec: number;
  /** 礼盒完全收起退场时刻 */
  boxExitEndSec: number;
}

/**
 * L016（'Cause I bet I got what you really need）波普魔术礼盒与三枚轻量符号：
 * - 位置放在舞台偏右前方（cx = 758, baseY = 542），与偏左站位的 Clawd（x ≈ 508）清晰分列，
 *   确保 Clawd 脸部与展示手势 100% 可读；
 * - 色彩严格使用 POP_PALETTE（薄荷汽水青盒身 + 泡泡糖粉缎带蝴蝶结 + 蛋黄/暖奶油高光与符号），
 *   统一茄紫深墨（#22182E）粗圆角轮廓 + 硬偏移投影（dx = 6, dy = 8），不触碰 Clawd 陶土橙。
 */
export const ChorusGiftBox: React.FC<ChorusGiftBoxProps> = ({
  sec,
  landSec,
  boxEnterSec,
  boxOpenSec,
  boxCloseSec,
  boxExitEndSec,
}) => {
  if (sec < landSec - 0.02 || sec > boxExitEndSec + 0.04) return null;

  // 1. Clawd 弹回舞台中央的短促漫画落地尘弧（~0.18s）
  const landT = clamp01((sec - landSec) / 0.18);
  const showLandDust = sec >= landSec && sec <= landSec + 0.2;

  // 2. 礼盒进出场与蓄力弹性
  const boxVisible = sec >= boxEnterSec - 0.01 && sec <= boxExitEndSec + 0.02;
  const sinceEnter = sec - boxEnterSec;
  const enterScale = snapPopScale(sinceEnter, 0.18);
  const exitT = smoothStep(sec, boxCloseSec + 0.12, boxExitEndSec);
  const exitScale = 1 - exitT;
  const baseScale = enterScale * exitScale;

  // 开盖前 0.18s 俏皮蓄力下压 + 轻微抖动（“里面有好东西快憋不住了”）
  const anticRaw = clamp01((sec - (boxOpenSec - 0.18)) / 0.18);
  const isAntic = sec >= boxOpenSec - 0.18 && sec < boxOpenSec;
  const anticSquash = isAntic ? Math.sin(anticRaw * Math.PI * 0.5) * 0.11 : 0;
  const anticWiggle = isAntic ? Math.sin(anticRaw * Math.PI * 6) * 2.8 * anticRaw : 0;

  // 开盖瞬间（boxOpenSec）弹性弹冲（体积守恒）
  const sinceOpen = sec - boxOpenSec;
  const openPop =
    sinceOpen >= 0 && sinceOpen < 0.2
      ? Math.sin((sinceOpen / 0.2) * Math.PI) * 0.14 * (1 - sinceOpen / 0.2)
      : 0;

  // 66.555s / 66.695s 双底鼓轻快小弹性呼应
  const doubleKickBump =
    (sec >= 66.54 && sec <= 66.66
      ? Math.sin(clamp01((sec - 66.54) / 0.12) * Math.PI) * 0.045
      : 0) +
    (sec >= 66.68 && sec <= 66.8
      ? Math.sin(clamp01((sec - 66.68) / 0.12) * Math.PI) * 0.055
      : 0);

  const boxSx = baseScale * (1 + anticSquash - openPop * 0.85 + doubleKickBump);
  const boxSy = baseScale * (1 - anticSquash * 0.9 + openPop - doubleKickBump * 0.8);

  // 盒盖开启进度（0 = 合上, 1 = 弹开悬停）
  const lidOpenProgress =
    sec < boxOpenSec
      ? 0
      : sec < boxCloseSec
        ? snapPopScale(sinceOpen, 0.18)
        : 1 - smoothStep(sec, boxCloseSec, boxCloseSec + 0.12);

  // 盒盖开启后的轻微悬停浮动
  const lidHover =
    sec >= boxOpenSec + 0.14 && sec < boxCloseSec
      ? Math.sin((sec - boxOpenSec) * Math.PI * 4.2) * 3.2
      : 0;

  // 盒口开盖瞬间的极短促（0.20s）漫画放射线
  const openBurstT = clamp01(sinceOpen / 0.2);
  const showOpenBurst = sinceOpen >= 0 && sinceOpen <= 0.21;

  // 礼盒基准位置（稳稳站在舞台台面 y = 534，与 Clawd 脚底齐平）
  const boxCx = 762;
  const boxBaseY = 534;

  // 3 枚从盒中呈扇形跃出的波普轻量符号（位于盒盖之上，确保 100% 无遮挡）
  const items = [
    {
      id: "code",
      delay: 0.0,
      tx: -112,
      ty: -158,
      rot: -13,
      phase: 0.2,
    },
    {
      id: "bulb",
      delay: 0.025,
      tx: -4,
      ty: -206,
      rot: 2,
      phase: 1.4,
    },
    {
      id: "note",
      delay: 0.05,
      tx: 108,
      ty: -154,
      rot: 13,
      phase: 2.7,
    },
  ] as const;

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
      {/* 1. Clawd 弹回中央的短促漫画落地尘弧 */}
      {showLandDust && (
        <g opacity={(1 - landT) * 0.9}>
          <path
            d={`M ${564 - landT * 24} 534 Q ${544 - landT * 28} ${522 - landT * 8} ${524 - landT * 34} 530`}
            fill="none"
            stroke={POP_PALETTE.cream}
            strokeWidth={5 * (1 - landT * 0.45)}
            strokeLinecap="round"
          />
          <path
            d={`M ${716 + landT * 24} 534 Q ${736 + landT * 28} ${522 - landT * 8} ${756 + landT * 34} 530`}
            fill="none"
            stroke={POP_PALETTE.cream}
            strokeWidth={5 * (1 - landT * 0.45)}
            strokeLinecap="round"
          />
          <line
            x1={556 - landT * 18}
            y1={516 - landT * 6}
            x2={536 - landT * 30}
            y2={508 - landT * 12}
            stroke={POP_PALETTE.yellow}
            strokeWidth={4.5 * (1 - landT * 0.5)}
            strokeLinecap="round"
          />
          <line
            x1={724 + landT * 18}
            y1={516 - landT * 6}
            x2={744 + landT * 30}
            y2={508 - landT * 12}
            stroke={POP_PALETTE.mint}
            strokeWidth={4.5 * (1 - landT * 0.5)}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* 2. 波普魔术礼盒 + 3 枚跃出符号 */}
      {boxVisible && baseScale > 0.02 && (
        <g transform={`translate(${boxCx}, ${boxBaseY})`}>
          {/* 地面硬阴影（不随旋转倾斜） */}
          <ellipse
            cx={6}
            cy={4}
            rx={82 * baseScale}
            ry={14 * baseScale}
            fill={POP_PALETTE.ink}
            opacity={0.72 * baseScale}
          />

          {/* 盒口开盖瞬间极短促漫画放射线（0.20s，瞬时爆出后即留白） */}
          {showOpenBurst && (
            <g transform="translate(0, -104)" opacity={(1 - openBurstT) * 0.95}>
              {[
                { ang: -148, len: 42, c: POP_PALETTE.yellow },
                { ang: -120, len: 50, c: POP_PALETTE.cream },
                { ang: -90, len: 56, c: POP_PALETTE.yellow },
                { ang: -60, len: 50, c: POP_PALETTE.pink },
                { ang: -32, len: 42, c: POP_PALETTE.mint },
              ].map((ray, i) => {
                const rad = (ray.ang * Math.PI) / 180;
                const d0 = 26 + openBurstT * 34;
                const d1 = d0 + ray.len * (1 - openBurstT * 0.35);
                return (
                  <line
                    key={i}
                    x1={Math.cos(rad) * d0}
                    y1={Math.sin(rad) * d0}
                    x2={Math.cos(rad) * d1}
                    y2={Math.sin(rad) * d1}
                    stroke={ray.c}
                    strokeWidth={5.5 * (1 - openBurstT * 0.45)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          {/* 3 枚从盒口跃出的波普轻量符号（位于盒身与盒盖之间，收起时钻回盒内） */}
          {items.map((item) => {
            const itemSince = sinceOpen - item.delay;
            const popIn =
              sec < boxOpenSec + item.delay
                ? 0
                : snapPopScale(itemSince, 0.2);
            // code (</>) 贴纸牌留在半空无缝交接给 L017 放大为 Git 文档窗口；灯泡与音符正常钻回礼盒收起
            const popOut =
              item.id === "code"
                ? sec >= boxCloseSec + 0.21
                  ? 0
                  : 1
                : sec >= boxCloseSec
                  ? 1 - smoothStep(sec, boxCloseSec, boxCloseSec + 0.11)
                  : 1;
            const prog = popIn * popOut;
            if (prog <= 0.02) return null;

            const settle = smoothStep(itemSince, 0.18, 0.28) * (item.id === "code" ? 1 - smoothStep(sec, boxCloseSec + 0.06, boxCloseSec + 0.2) : popOut);
            const bobY =
              Math.sin(Math.max(0, itemSince) * Math.PI * 4.4 + item.phase) *
                5.5 *
                settle -
              doubleKickBump * 180 * settle;
            const bobRot =
              Math.cos(Math.max(0, itemSince) * Math.PI * 3.1 + item.phase) *
              3.5 *
              settle;

            const ix = item.tx * Math.min(1.06, prog);
            const iy = -94 + (item.ty + 94) * prog + bobY;
            const s = Math.min(1.08, prog);

            return (
              <g
                key={item.id}
                transform={`translate(${ix}, ${iy}) rotate(${item.rot + bobRot}) scale(${s})`}
              >
                {item.id === "code" && (
                  /* 代码火花 </> 圆角贴纸小牌 */
                  <g>
                    <rect
                      x={-36}
                      y={-25}
                      width={76}
                      height={54}
                      rx={15}
                      fill={POP_PALETTE.ink}
                      transform="translate(5, 6)"
                    />
                    <rect
                      x={-38}
                      y={-27}
                      width={76}
                      height={54}
                      rx={15}
                      fill={POP_PALETTE.cream}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={5}
                      strokeLinejoin="round"
                    />
                    <rect
                      x={-31}
                      y={-20}
                      width={62}
                      height={40}
                      rx={10}
                      fill={POP_PALETTE.lime}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={3}
                    />
                    {/* 手绘 </> 折线 */}
                    <path
                      d="M -14 -7 L -23 0 L -14 7 M 14 -7 L 23 0 L 14 7 M 4 -9 L -4 9"
                      fill="none"
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}

                {item.id === "bulb" && (
                  /* 主角：手绘波普创意小灯泡（蛋黄玻璃球 + 暖奶油高光 + 短光芒） */
                  <g>
                    {/* 硬阴影 */}
                    <g transform="translate(5, 6)">
                      <circle cx={0} cy={-6} r={28} fill={POP_PALETTE.ink} />
                      <rect x={-13} y={18} width={26} height={16} rx={6} fill={POP_PALETTE.ink} />
                    </g>
                    {/* 外围暖奶油贴纸描边感 */}
                    <circle
                      cx={0}
                      cy={-6}
                      r={28}
                      fill={POP_PALETTE.yellow}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={5}
                    />
                    {/* 灯泡玻璃高光弧 */}
                    <path
                      d="M -14 -17 A 16 16 0 0 1 -2 -24"
                      fill="none"
                      stroke={POP_PALETTE.creamLight}
                      strokeWidth={5.5}
                      strokeLinecap="round"
                    />
                    {/* 内部小灯丝 */}
                    <path
                      d="M -7 4 L -7 -4 Q 0 -10 7 -4 L 7 4"
                      fill="none"
                      stroke={POP_PALETTE.ink}
                      strokeWidth={3.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* 金属螺口 */}
                    <rect
                      x={-13}
                      y={18}
                      width={26}
                      height={15}
                      rx={5}
                      fill={POP_PALETTE.cream}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4.5}
                    />
                    <line
                      x1={-11}
                      y1={25}
                      x2={11}
                      y2={25}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                    {/* 顶部 3 根迷你发亮短线 */}
                    {[
                      { x1: 0, y1: -41, x2: 0, y2: -51 },
                      { x1: -26, y1: -31, x2: -33, y2: -38 },
                      { x1: 26, y1: -31, x2: 33, y2: -38 },
                    ].map((l, idx) => (
                      <line
                        key={idx}
                        x1={l.x1}
                        y1={l.y1}
                        x2={l.x2}
                        y2={l.y2}
                        stroke={POP_PALETTE.yellow}
                        strokeWidth={4.8}
                        strokeLinecap="round"
                      />
                    ))}
                  </g>
                )}

                {item.id === "note" && (
                  /* 泡泡糖粉波普双音符 + 迷你四角星芒 */
                  <g>
                    {/* 硬阴影 */}
                    <g transform="translate(5, 6)">
                      <ellipse cx={-16} cy={18} rx={12} ry={9} transform="rotate(-18 -16 18)" fill={POP_PALETTE.ink} />
                      <ellipse cx={16} cy={12} rx={12} ry={9} transform="rotate(-18 16 12)" fill={POP_PALETTE.ink} />
                      <path
                        d="M -7 16 L -7 -20 L 25 -26 L 25 10"
                        fill="none"
                        stroke={POP_PALETTE.ink}
                        strokeWidth={11}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                    {/* 音符干与横梁 */}
                    <path
                      d="M -7 16 L -7 -20 L 25 -26 L 25 10"
                      fill="none"
                      stroke={POP_PALETTE.ink}
                      strokeWidth={12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -7 16 L -7 -20 L 25 -26 L 25 10"
                      fill="none"
                      stroke={POP_PALETTE.pink}
                      strokeWidth={5.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <ellipse
                      cx={-16}
                      cy={18}
                      rx={12}
                      ry={9}
                      transform="rotate(-18 -16 18)"
                      fill={POP_PALETTE.pink}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4.5}
                    />
                    <ellipse
                      cx={16}
                      cy={12}
                      rx={12}
                      ry={9}
                      transform="rotate(-18 16 12)"
                      fill={POP_PALETTE.pink}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4.5}
                    />
                    {/* 附带一枚迷你星芒 */}
                    <g transform="translate(-26, -18) rotate(-14)">
                      <path
                        d={fourPointStarPath(12)}
                        fill={POP_PALETTE.cream}
                        stroke={POP_PALETTE.ink}
                        strokeWidth={3}
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                )}
              </g>
            );
          })}

          {/* 礼盒主体（底边对齐 y=0，带弹性缩放与蓄力微晃） */}
          <g transform={`rotate(${anticWiggle}) scale(${boxSx}, ${boxSy})`}>
            {/* 盒身内部暗口（开盖时显露暖蛋黄发光感） */}
            {lidOpenProgress > 0.05 && (
              <ellipse
                cx={0}
                cy={-96}
                rx={64}
                ry={12}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={4.5}
              />
            )}

            {/* 盒身硬偏移投影 */}
            <rect
              x={-68}
              y={-96}
              width={136}
              height={96}
              rx={14}
              fill={POP_PALETTE.ink}
              transform="translate(6, 7)"
            />

            {/* 盒身主色（薄荷汽水青） */}
            <rect
              x={-68}
              y={-96}
              width={136}
              height={96}
              rx={14}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={5}
              strokeLinejoin="round"
            />

            {/* 盒身右侧塑料感暗面分层 */}
            <path
              d="M 38 -93 L 54 -93 Q 65 -93 65 -82 L 65 -14 Q 65 -3 54 -3 L 38 -3 Z"
              fill={POP_PALETTE.mintDeep}
              opacity={0.45}
            />

            {/* 盒身左侧暖奶油塑料高光条 */}
            <rect
              x={-56}
              y={-82}
              width={11}
              height={54}
              rx={5.5}
              fill={POP_PALETTE.creamLight}
              opacity={0.62}
            />

            {/* 盒身中央竖向泡泡糖粉缎带 */}
            <rect
              x={-16}
              y={-96}
              width={32}
              height={96}
              fill={POP_PALETTE.pink}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
            />
            {/* 缎带高光 */}
            <line
              x1={-7}
              y1={-88}
              x2={-7}
              y2={-10}
              stroke={POP_PALETTE.creamLight}
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity={0.55}
            />

            {/* 独立盒盖 + 蝴蝶结（开盖时向右外侧完全翻折 148° 垂落盒旁，100% 让出上方 3 枚符号区） */}
            <g
              transform={`translate(${interpolate(lidOpenProgress, [0, 1.15], [0, 38], CLAMP)}, ${interpolate(lidOpenProgress, [0, 1.15], [0, 56], CLAMP) + lidHover * 0.5}) rotate(${interpolate(lidOpenProgress, [0, 1.15], [0, 148], CLAMP)}, 70, -96)`}
            >
              {/* 盒盖硬阴影 */}
              <rect
                x={-78}
                y={-124}
                width={156}
                height={34}
                rx={11}
                fill={POP_PALETTE.ink}
                transform="translate(5, 6)"
              />
              {/* 盒盖主体 */}
              <rect
                x={-78}
                y={-124}
                width={156}
                height={34}
                rx={11}
                fill={POP_PALETTE.mintLight}
                stroke={POP_PALETTE.ink}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              {/* 盒盖中央粉缎带 */}
              <rect
                x={-18}
                y={-124}
                width={36}
                height={34}
                fill={POP_PALETTE.pink}
                stroke={POP_PALETTE.ink}
                strokeWidth={4.5}
              />
              {/* 盒盖左侧塑料高光 */}
              <line
                x1={-64}
                y1={-113}
                x2={-32}
                y2={-113}
                stroke={POP_PALETTE.creamLight}
                strokeWidth={4.5}
                strokeLinecap="round"
                opacity={0.78}
              />

              {/* 顶部圆润波普蝴蝶结 */}
              <g transform="translate(0, -124)">
                {/* 左耳 */}
                <path
                  d="M -4 0 C -22 -28, -54 -22, -46 -2 C -42 8, -18 6, -4 0 Z"
                  fill={POP_PALETTE.pink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.8}
                  strokeLinejoin="round"
                />
                {/* 右耳 */}
                <path
                  d="M 4 0 C 22 -28, 54 -22, 46 -2 C 42 8, 18 6, 4 0 Z"
                  fill={POP_PALETTE.pink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.8}
                  strokeLinejoin="round"
                />
                {/* 中央结扣 */}
                <rect
                  x={-12}
                  y={-10}
                  width={24}
                  height={16}
                  rx={7}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.5}
                />
              </g>
            </g>
          </g>
        </g>
      )}
    </svg>
  );
};
