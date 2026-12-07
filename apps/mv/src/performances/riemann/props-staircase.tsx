import React from "react";
import {
  clamp01,
  linearProg,
  smoothStep,
  snapPop,
} from "../../animation/clawd/motion-style";
import { PopStar4 } from "../../components/stage";
import { POP_PALETTE, TERMINAL_MONO_FONT } from "../../styles/palette";
import {
  RIEMANN_START_SEC,
  S010_WRITE_SQRT,
  S013_START,
  STAIR_BLOCKS,
  STAIR_COLLAPSE_END,
  STAIR_GROUND_Y,
  STAIR_LANDING_ELEV,
  STAIR_LANDING_SEC,
  STAIR_LANDING_W,
  VISTA_LINE_START,
  VISTA_STAR_GAP,
  VISTA_STAR_START,
  ZETA_ZERO_IMAG,
  stairBlockProgress,
  stairCollapseProgress,
  type StairBlockSpec,
} from "./timeline";

const COMIC_FONT =
  "'Fredoka', 'Arial Rounded MT Bold', 'Nunito', 'Microsoft YaHei', sans-serif";

/** 各级台阶顶面 y（按 STAIR_BLOCKS 顺序累加，后一级叠在前一级之上） */
const STAIR_TOPS: readonly number[] = (() => {
  const tops: number[] = [];
  let y = STAIR_GROUND_Y;
  for (const b of STAIR_BLOCKS) {
    y -= b.h;
    tops.push(y);
  }
  return tops;
})();

const SIGN_POST_X = 440;
const SIGN_BOARD_W = 132;
const SIGN_BOARD_H = 58;

const VISTA_X = 1010;
const VISTA_BOTTOM_Y = 336;
const VISTA_TOP_Y = 44;
const VISTA_IM_MIN = 10;
const VISTA_IM_MAX = 52;

function vistaStarY(im: number): number {
  return (
    VISTA_BOTTOM_Y -
    ((im - VISTA_IM_MIN) / (VISTA_IM_MAX - VISTA_IM_MIN)) *
      (VISTA_BOTTOM_Y - VISTA_TOP_Y)
  );
}

/** 单级台阶的外观（底座提箱 / 草稿纸砖 / Θ 模块 / ∎） */
const StairBlockShape: React.FC<{
  block: StairBlockSpec;
  index: number;
  x: number;
  y: number;
  w: number;
}> = ({ block, index, x, y, w }) => {
  const h = block.h;
  if (block.kind === "qed") {
    return (
      <g>
        <rect x={x + 5} y={y + 5} width={w} height={h} rx={6} fill="#0B0814" />
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={6}
          fill={POP_PALETTE.ink}
          stroke={POP_PALETTE.cream}
          strokeWidth={4}
        />
        <line
          x1={x + 10}
          y1={y + 7}
          x2={x + w - 10}
          y2={y + 7}
          stroke="rgba(255,240,208,0.28)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <text
          x={x + w / 2}
          y={y + h / 2 + 6}
          textAnchor="middle"
          fontFamily={COMIC_FONT}
          fontSize={17}
          fontWeight={900}
          letterSpacing="0.08em"
          fill={POP_PALETTE.cream}
        >
          Q.E.D.
        </text>
      </g>
    );
  }

  const shadow = (
    <rect x={x + 6} y={y + 5} width={w} height={h} rx={6} fill={POP_PALETTE.ink} />
  );

  if (block.kind === "case") {
    // L040 的整数提箱合盖压扁：奶油箱体 + 蛋黄扣 + 184,756 小数窗（回收热身成果）
    return (
      <g>
        {shadow}
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={6}
          fill={POP_PALETTE.cream}
          stroke={POP_PALETTE.ink}
          strokeWidth={3.6}
        />
        <rect x={x + w / 2 - 13} y={y - 3} width={26} height={9} rx={3} fill={POP_PALETTE.yellow} stroke={POP_PALETTE.ink} strokeWidth={2.2} />
        <rect x={x + 16} y={y + 4} width={66} height={h - 8} rx={3} fill="#161828" />
        <text
          x={x + 49}
          y={y + h / 2 + 3.5}
          textAnchor="middle"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={9.5}
          fontWeight={800}
          fill={POP_PALETTE.lime}
        >
          184,756
        </text>
      </g>
    );
  }

  if (block.kind === "draft") {
    // 草稿纸砖：一摞撕下的草稿页压成的厚纸块，顶边锯齿 + 横线 + 助手专属色签
    const tab = index === 1 ? POP_PALETTE.yellow : POP_PALETTE.mint;
    const teeth = Math.floor(w / 14);
    let zig = `M ${x} ${y + 3}`;
    for (let k = 0; k <= teeth; k++) {
      zig += ` L ${x + k * 14} ${y + (k % 2 === 0 ? 3 : 0)}`;
    }
    zig += ` L ${x + w} ${y + h} L ${x} ${y + h} Z`;
    return (
      <g>
        {shadow}
        <path d={zig} fill={POP_PALETTE.cream} stroke={POP_PALETTE.ink} strokeWidth={3.4} strokeLinejoin="round" />
        <line x1={x + 12} y1={y + h * 0.52} x2={x + w - 12} y2={y + h * 0.52} stroke="rgba(34,24,46,0.35)" strokeWidth={1.6} />
        <line x1={x + 12} y1={y + h * 0.8} x2={x + w * 0.62} y2={y + h * 0.8} stroke="rgba(34,24,46,0.35)" strokeWidth={1.6} />
        <rect
          x={index === 1 ? x + 10 : x + w - 46}
          y={y + 4}
          width={36}
          height={h - 7}
          rx={3}
          fill={tab}
          stroke={POP_PALETTE.ink}
          strokeWidth={2}
        />
      </g>
    );
  }

  // Θ 升阶模块（沿用 D045 造型）
  return (
    <g>
      {shadow}
      <rect x={x} y={y} width={w} height={h} rx={6} fill={POP_PALETTE.cream} stroke={POP_PALETTE.ink} strokeWidth={3.6} />
      <rect x={x + 2} y={y + 2} width={16} height={h - 4} rx={4} fill={POP_PALETTE.mint} />
      <rect x={x - 7} y={y + h / 2 - 6} width={10} height={12} rx={3} fill="#94A3B8" stroke={POP_PALETTE.ink} strokeWidth={2.4} />
      <rect x={x + w - 3} y={y + h / 2 - 6} width={10} height={12} rx={3} fill="#94A3B8" stroke={POP_PALETTE.ink} strokeWidth={2.4} />
      <text
        x={x + w / 2}
        y={y + h / 2 + 4.5}
        textAnchor="middle"
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={11.5}
        fontWeight={900}
        fill={POP_PALETTE.ink}
      >
        {block.label}
      </text>
      <rect x={x + w - 42} y={y + 3} width={30} height={h - 6} rx={4} fill={POP_PALETTE.yellow} stroke={POP_PALETTE.ink} strokeWidth={2} />
      <text
        x={x + w - 27}
        y={y + h / 2 + 4}
        textAnchor="middle"
        fontFamily={TERMINAL_MONO_FONT}
        fontSize={10}
        fontWeight={900}
        fill={POP_PALETTE.ink}
      >
        {block.pTag}
      </text>
    </g>
  );
};

/**
 * D049 台阶主线（L041 → L050 句尾）：
 * - 底座（提箱压扁）→ 两级草稿纸砖 → L043 第 2 级展开成休息平台 → L045 平台左端插 m ≍ √x 路牌 →
 *   Θ₁–Θ₅ 继续累积 → L050 superstar 拍点 ∎ 从上方落进主角脚下 → 句尾收场。
 * - 所有台阶位于主角之下（zIndex 3），∎ 下落时自然从主角身后穿过。
 */
export const RiemannStaircase: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < STAIR_BLOCKS[0].t - 0.3 || sec > STAIR_COLLAPSE_END + 0.1) return null;

  const collapse = stairCollapseProgress(sec);
  const landingOpen = snapPop(linearProg(sec, STAIR_LANDING_SEC - 0.02, STAIR_LANDING_SEC + 0.2), 0.12);

  // L045 平台左端路牌：先长出立柱，再弹出牌面，一直留到收场
  const postGrow = smoothStep(sec, S010_WRITE_SQRT - 0.1, S010_WRITE_SQRT + 0.06);
  const boardPop = snapPop(linearProg(sec, S010_WRITE_SQRT, S010_WRITE_SQRT + 0.2), 0.16);
  const landingTop = STAIR_GROUND_Y - STAIR_LANDING_ELEV;
  const postH = 116;

  // ∎ 接触帧冲击线（本拍唯一主特效）
  const qedIdx = STAIR_BLOCKS.length - 1;
  const qed = STAIR_BLOCKS[qedIdx];
  const impactAge = sec - qed.t;
  const impactT = impactAge >= 0 && impactAge <= 0.22 ? impactAge / 0.22 : -1;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 3,
        pointerEvents: "none",
      }}
    >
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {STAIR_BLOCKS.map((block, idx) => {
          const p = stairBlockProgress(block, sec);
          if (p <= 0) return null;
          let w = block.w;
          if (block.id === "draft2") {
            w = block.w + (STAIR_LANDING_W - block.w) * landingOpen;
          }
          const x = 640 - w / 2;
          let y = STAIR_TOPS[idx];
          let dx = 0;
          let opacity = 1;
          let scaleX = 1;
          if (block.kind === "qed") {
            // 从画面上方加速落下，接触帧 = superstar 拍点
            y -= (1 - p * p) * (STAIR_TOPS[idx] + 80);
          } else if (block.kind === "case") {
            scaleX = 0.86 + 0.14 * snapPop(p, 0.1);
            opacity = clamp01(p * 3);
          } else {
            const pop = snapPop(p, 0.1);
            dx = block.from * (1 - pop) * 140;
            opacity = clamp01(pop * 1.6);
          }
          // 收场：自上而下依次向两侧散落淡出
          const order = STAIR_BLOCKS.length - 1 - idx;
          const c = clamp01(collapse * 1.6 - order * 0.06);
          dx += (idx % 2 === 0 ? -1 : 1) * c * 70;
          y += c * c * 46;
          opacity *= 1 - c;
          if (opacity <= 0.01) return null;
          return (
            <g
              key={block.id}
              opacity={opacity}
              transform={`translate(${dx}, 0) translate(640, ${y}) scale(${scaleX}, 1) translate(-640, ${-y})`}
            >
              <StairBlockShape block={block} index={idx} x={x} y={y} w={w} />
              {/* 休息平台两端冷灰托架 */}
              {block.id === "draft2" && landingOpen > 0.05 && (
                <g opacity={clamp01(landingOpen)}>
                  <rect x={x + 8} y={y + block.h} width={12} height={STAIR_TOPS[0] + 18 - (y + block.h)} fill="#94A3B8" stroke={POP_PALETTE.ink} strokeWidth={2.4} />
                  <rect x={x + w - 20} y={y + block.h} width={12} height={STAIR_TOPS[0] + 18 - (y + block.h)} fill="#94A3B8" stroke={POP_PALETTE.ink} strokeWidth={2.4} />
                </g>
              )}
            </g>
          );
        })}

        {/* L045「Think about where I'm going to go」：平台左端的 m ≍ √x 路牌，指向上方 */}
        {postGrow > 0.01 && collapse < 0.99 && (
          <g opacity={1 - collapse}>
            <rect
              x={SIGN_POST_X - 5}
              y={landingTop - postH * postGrow}
              width={10}
              height={postH * postGrow}
              rx={3}
              fill="#94A3B8"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            {boardPop > 0.02 && (
              <g
                transform={`translate(${SIGN_POST_X + 22 - SIGN_BOARD_W / 2}, ${landingTop - postH - 6}) rotate(-5) scale(${boardPop})`}
              >
                <rect x={-SIGN_BOARD_W / 2 + 5} y={-SIGN_BOARD_H / 2 + 5} width={SIGN_BOARD_W} height={SIGN_BOARD_H} rx={10} fill={POP_PALETTE.ink} />
                <rect
                  x={-SIGN_BOARD_W / 2}
                  y={-SIGN_BOARD_H / 2}
                  width={SIGN_BOARD_W}
                  height={SIGN_BOARD_H}
                  rx={10}
                  fill={POP_PALETTE.mintLight}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4}
                />
                <text
                  x={-10}
                  y={-8}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={9}
                  fontWeight={900}
                  letterSpacing="0.06em"
                  fill={POP_PALETTE.ink}
                >
                  STEP SIZE
                </text>
                <text
                  x={-23}
                  y={16}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={19}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  m ≍
                </text>
                {/* 标准带顶横线（括线）的矢量根号 √x */}
                <path
                  d="M 2.5 10.5 L 5.5 10.5 L 8.5 16.5 L 13.5 1.8 L 28 1.8"
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x={20.8}
                  y={16}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={18}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  x
                </text>
                {/* 指向上方的手绘箭头 */}
                <path
                  d="M 46 14 L 46 -8 M 38 0 L 46 -12 L 54 0"
                  fill="none"
                  stroke={POP_PALETTE.ink}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </g>
        )}

        {/* ∎ 落定瞬间：两侧干脆的漫画冲击线 */}
        {impactT >= 0 && (
          <g opacity={1 - impactT}>
            {[-1, 1].map((side) =>
              [-14, 0, 14].map((dy) => {
                const baseX = 640 + side * (qed.w / 2 + 10 + impactT * 18);
                const y0 = STAIR_TOPS[qedIdx] + qed.h / 2 + dy;
                const len = 26 * (1 - impactT * 0.4);
                return (
                  <line
                    key={`qed-imp-${side}-${dy}`}
                    x1={baseX}
                    y1={y0 - dy * 0.35}
                    x2={baseX + side * len}
                    y2={y0 - dy * 0.35 + dy * 0.6}
                    stroke={POP_PALETTE.cream}
                    strokeWidth={4.4}
                    strokeLinecap="round"
                  />
                );
              }),
            )}
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * L047 后半「景色がきれいになってゆく」：背景右侧升起 Re(s)=½ 竖直临界线，
 * 前 10 个非平凡零点按真实虚部间距依次亮成一列小星星（“都排在同一条线上”的隐喻示意）。
 * L048 起转为安静背景，L050 句尾随台阶收场。
 */
export const RiemannCriticalLineVista: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < VISTA_LINE_START || sec > STAIR_COLLAPSE_END + 0.1 || sec < RIEMANN_START_SEC) {
    return null;
  }
  const drawT = smoothStep(sec, VISTA_LINE_START, VISTA_LINE_START + 0.42);
  const settle = smoothStep(sec, S013_START + 0.6, S013_START + 1.4);
  const fadeOut = stairCollapseProgress(sec);
  const masterOpacity = (1 - 0.35 * settle) * (1 - fadeOut);
  const lineTopY = VISTA_BOTTOM_Y - (VISTA_BOTTOM_Y - VISTA_TOP_Y) * drawT;
  const labelOp = smoothStep(sec, VISTA_LINE_START + 0.3, VISTA_LINE_START + 0.5);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", opacity: masterOpacity }}>
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        <line
          x1={VISTA_X}
          y1={VISTA_BOTTOM_Y + 18}
          x2={VISTA_X}
          y2={lineTopY}
          stroke="rgba(255,240,208,0.55)"
          strokeWidth={2.6}
          strokeDasharray="7 7"
          strokeLinecap="round"
        />
        <text
          x={VISTA_X}
          y={VISTA_TOP_Y - 14}
          textAnchor="middle"
          fontFamily={TERMINAL_MONO_FONT}
          fontSize={13}
          fontWeight={800}
          fill={POP_PALETTE.cream}
          opacity={labelOp * 0.85}
        >
          Re(s) = 1/2
        </text>
        {ZETA_ZERO_IMAG.map((im, k) => {
          const at = VISTA_STAR_START + k * VISTA_STAR_GAP;
          if (sec < at) return null;
          const pop = snapPop(linearProg(sec, at, at + 0.18), 0.22);
          const twinkle = 1 + 0.08 * Math.sin(sec * 3.2 + k * 1.3) * settle;
          return (
            <g key={`zero-${k}`} transform={`translate(${VISTA_X}, ${vistaStarY(im)}) scale(${pop * twinkle})`}>
              <PopStar4 cx={0} cy={0} r={k % 3 === 0 ? 10 : 8} fill={k % 2 === 0 ? POP_PALETTE.yellow : POP_PALETTE.cream} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
