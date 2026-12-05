import React from "react";
import { interpolate } from "remotion";
import {
  CLAMP,
  clamp01,
  linearProg,
  smoothStep,
  snapPop,
} from "../../animation/clawd/motion-style";
import { PopStar4 } from "../../components/stage";
import {
  CLAWD_TERRACOTTA,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../../styles/palette";
import {
  S012_ALIGN_H,
  S012_CATCH_REM,
  S012_END,
  S012_RETRACT_SCROLLS,
  S012_SQUEEZE_IN,
  S012_START,
  S013_CLASP_LOCK,
  S013_CLASP_SHOW,
  S013_END,
  S013_START,
  S014_CARD1,
  S014_CARD2,
  S014_CARD3,
  S014_CONVERGE,
  S014_END,
  S014_START,
  S015_CHK_AXIOMS,
  S015_CHK_KERNELS,
  S015_CHK_STATEMENT,
  S015_END,
  S015_EXIT_START,
  S015_QED_STAMP,
  S015_START,
} from "./timeline";

const COMIC_FONT =
  "'Fredoka', 'Arial Rounded MT Bold', 'Nunito', 'Microsoft YaHei', sans-serif";

/**
 * V06 双纸卷比较台（L047，157.440s → 159.85s）
 * - 左右镜像巨型奶油纸卷展开，印巨大深墨主项 `h`，把主角挤在中央窄缝中只露眼睛
 * - 共同主项 `h` 对齐高亮后，两侧巨卷迅速向左右画外卷回（不跨过角色脸和手）
 * - 中间留下独立短余项纸条 `R_d` 给主角稳稳接住
 */
export const V06DoubleScrolls: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S012_START - 0.05 || sec > S012_END + 0.18) return null;

  const openT = smoothStep(sec, S012_START, S012_SQUEEZE_IN + 0.24);
  const alignT = smoothStep(sec, S012_ALIGN_H, S012_ALIGN_H + 0.22);
  const retractT = smoothStep(
    sec,
    S012_RETRACT_SCROLLS,
    S012_RETRACT_SCROLLS + 0.26,
  );

  // 两侧纸卷的内沿停在主角两侧（left inner = 576, right inner = 704，留出 128px 中缝让眼睛清晰可见！）
  const scrollWidth = interpolate(openT * (1 - retractT), [0, 1], [0, 246], CLAMP);
  const leftX = 576 - scrollWidth;
  const rightX = 704;

  // 短余项纸条在卷回瞬间显现，主角稳稳接住
  const remPop =
    sec >= S012_RETRACT_SCROLLS + 0.08
      ? snapPop(
          linearProg(
            sec,
            S012_RETRACT_SCROLLS + 0.08,
            S012_CATCH_REM + 0.12,
          ),
          0.14,
        ) *
        (1 - smoothStep(sec, S012_END - 0.12, S012_END + 0.15))
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 6,
        pointerEvents: "none",
      }}
    >
      <svg width={1280} height={720} viewBox="0 0 1280 720">
        {/* 左侧奶油巨卷 */}
        {scrollWidth > 4 && (
          <g>
            {/* 同向硬投影 */}
            <rect
              x={leftX + 7}
              y={144}
              width={scrollWidth}
              height={208}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={leftX}
              y={138}
              width={scrollWidth}
              height={208}
              rx={10}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
            />
            {/* 左侧卷轴圆筒 */}
            <rect
              x={leftX - 16}
              y={128}
              width={24}
              height={228}
              rx={11}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            {scrollWidth > 110 && (
              <g opacity={clamp01((scrollWidth - 110) / 80)}>
                <text
                  x={leftX + scrollWidth * 0.52}
                  y={174}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={12.5}
                  fontWeight={900}
                  fill="#64748B"
                >
                  UPPER BOUND
                </text>
                <text
                  x={leftX + scrollWidth * 0.52}
                  y={276}
                  textAnchor="middle"
                  fontFamily={COMIC_FONT}
                  fontSize={92}
                  fontWeight={900}
                  fill={alignT > 0.3 ? POP_PALETTE.mint : POP_PALETTE.ink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={alignT > 0.3 ? 4 : 0}
                >
                  h
                </text>
                <text
                  x={leftX + scrollWidth * 0.52}
                  y={324}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={13}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  + R_d (upper)
                </text>
              </g>
            )}
          </g>
        )}

        {/* 右侧奶油巨卷 */}
        {scrollWidth > 4 && (
          <g>
            <rect
              x={rightX + 7}
              y={144}
              width={scrollWidth}
              height={208}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={rightX}
              y={138}
              width={scrollWidth}
              height={208}
              rx={10}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
            />
            {/* 右侧卷轴圆筒 */}
            <rect
              x={rightX + scrollWidth - 8}
              y={128}
              width={24}
              height={228}
              rx={11}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            {scrollWidth > 110 && (
              <g opacity={clamp01((scrollWidth - 110) / 80)}>
                <text
                  x={rightX + scrollWidth * 0.48}
                  y={174}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={12.5}
                  fontWeight={900}
                  fill="#64748B"
                >
                  LOWER BOUND
                </text>
                <text
                  x={rightX + scrollWidth * 0.48}
                  y={276}
                  textAnchor="middle"
                  fontFamily={COMIC_FONT}
                  fontSize={92}
                  fontWeight={900}
                  fill={alignT > 0.3 ? POP_PALETTE.mint : POP_PALETTE.ink}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={alignT > 0.3 ? 4 : 0}
                >
                  h
                </text>
                <text
                  x={rightX + scrollWidth * 0.48}
                  y={324}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={13}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  + R_d (lower)
                </text>
              </g>
            )}
          </g>
        )}

        {/* 主项对齐消去瞬间：顶部短促高亮卡 h − h = 0 */}
        {alignT > 0.05 && retractT < 0.85 && (
          <g
            transform={`translate(640, 96) scale(${alignT * (1 - retractT)})`}
            style={{ transformOrigin: "0px 0px" }}
          >
            <rect
              x={-104}
              y={-22}
              width={208}
              height={44}
              rx={10}
              fill={POP_PALETTE.mintLight}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <text
              x={0}
              y={6}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={17}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              SAME h · CANCEL!
            </text>
          </g>
        )}

        {/* 卷回后中间留下的独立短余项纸条（主角稳稳接住） */}
        {remPop > 0.02 && (
          <g
            transform={`translate(640, ${interpolate(remPop, [0, 1], [312, 342], CLAMP)}) scale(${remPop})`}
            style={{ transformOrigin: "0px 0px" }}
          >
            <rect
              x={-72}
              y={-18}
              width={150}
              height={42}
              rx={8}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-76}
              y={-22}
              width={150}
              height={42}
              rx={8}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <text
              x={-1}
              y={4}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={16}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              remainder R_d
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * V07 终点研究板（L048） + L049 三张研究公式卡收拢 + L050 Lean 三格验证终端与 Q.E.D.
 */
export const V07EndpointAndLean: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S013_START - 0.05 || sec > S015_END + 0.05) return null;

  // ── L048：余项短桥 + Landau 连接扣 + 扁平复平面小图（虚线假设反例） ──
  const l048In = smoothStep(sec, S013_START, S013_START + 0.28);
  const l048Out = smoothStep(sec, S013_END - 0.2, S013_END + 0.12);
  const showL048 = sec >= S013_START && sec <= S013_END + 0.15;
  const claspIn = snapPop(
    linearProg(sec, S013_CLASP_SHOW, S013_CLASP_SHOW + 0.22),
    0.16,
  );
  const claspLocked = smoothStep(sec, S013_CLASP_LOCK, S013_CLASP_LOCK + 0.22);

  // ── L049：三张真实研究线索公式卡外围向主角收拢 ───────────────────────
  const showL049 = sec >= S014_START && sec <= S015_START + 0.2;
  const l049Out = smoothStep(sec, S014_END - 0.12, S015_START + 0.18);
  const convergeT = smoothStep(sec, S014_CONVERGE, S014_END);

  const formulaCards = [
    {
      start: S014_CARD1,
      tag: "CHAIN LENGTH",
      formula: "m ≍ √x",
      startX: 332,
      startY: 184,
      endX: 438,
      endY: 222,
      accent: POP_PALETTE.yellow,
    },
    {
      start: S014_CARD2,
      tag: "PRIME-SUM ERROR",
      formula: "R_d(y) ≤ y^(−½+ε)",
      startX: 944,
      startY: 184,
      endX: 838,
      endY: 222,
      accent: POP_PALETTE.mint,
    },
    {
      start: S014_CARD3,
      tag: "ZERO EXCLUSION",
      formula: "Re(ρ) > ½ → ⊥",
      startX: 640,
      startY: 112,
      endX: 640,
      endY: 146,
      accent: POP_PALETTE.cream,
    },
  ];

  // ── L050：Lean 极客验证终端（statement / axioms / kernels 三格）────────
  const showL050 = sec >= S015_START - 0.05;
  const leanIn = snapPop(linearProg(sec, S015_START, S015_START + 0.24), 0.1);
  const leanOut = smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.42);

  const stDone = sec >= S015_CHK_STATEMENT;
  const axDone = sec >= S015_CHK_AXIOMS;
  const knDone = sec >= S015_CHK_KERNELS;
  const qedPop =
    sec >= S015_QED_STAMP
      ? snapPop(linearProg(sec, S015_QED_STAMP, S015_QED_STAMP + 0.2), 0.2)
      : 0;
  const spinChars = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  const spinner = spinChars[Math.floor(sec * 12) % spinChars.length];

  const starBurstOpacity =
    sec >= S015_QED_STAMP && sec <= S015_QED_STAMP + 0.38
      ? 1 - smoothStep(sec, S015_QED_STAMP + 0.14, S015_QED_STAMP + 0.38)
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 7,
        pointerEvents: "none",
      }}
    >
      {/* ── L048：复平面小图 + 余项短桥 + Landau 连接扣 ── */}
      {showL048 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            opacity: l048In * (1 - l048Out),
          }}
        >
          {/* 上方扁平复平面小图（无发光 HUD） */}
          <g transform="translate(640, 152)">
            <rect
              x={-158}
              y={-56}
              width={316}
              height={112}
              rx={10}
              fill="#141122"
              stroke={POP_PALETTE.mint}
              strokeWidth={2.5}
            />
            <text
              x={-142}
              y={-34}
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11}
              fontWeight={800}
              fill={POP_PALETTE.mintLight}
            >
              CRITICAL STRIP · 0 &lt; Re(s) &lt; 1
            </text>
            {/* 临界线 Re(s)=1/2 */}
            <line
              x1={0}
              y1={-22}
              x2={0}
              y2={46}
              stroke={POP_PALETTE.lime}
              strokeWidth={2.6}
            />
            <text
              x={-8}
              y={42}
              textAnchor="end"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10.5}
              fontWeight={800}
              fill={POP_PALETTE.lime}
            >
              Re(s)=½
            </text>
            {/* 虚线假设反例（逻辑假设，非真实零点） */}
            <circle
              cx={72}
              cy={10}
              r={10}
              fill="none"
              stroke={POP_PALETTE.yellow}
              strokeWidth={2.4}
              strokeDasharray="4 3"
            />
            <text
              x={72}
              y={34}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10}
              fontWeight={700}
              fill={POP_PALETTE.yellow}
            >
              hyp. ρ?
            </text>
            {/* Landau 连接状态 */}
            <text
              x={142}
              y={-34}
              textAnchor="end"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10.5}
              fontWeight={800}
              fill={claspLocked > 0.5 ? POP_PALETTE.lime : POP_PALETTE.yellow}
            >
              {claspLocked > 0.5 ? "LANDAU LOCKED ✓" : "MISSING CLASP"}
            </text>
          </g>

          {/* 脚下短桥与右侧冷灰 Landau 连接扣 */}
          <g transform="translate(0, 0)">
            {/* 短余项桥 */}
            <rect
              x={510}
              y={404}
              width={216}
              height={20}
              rx={6}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            {/* 右侧终点平台边缘 */}
            <rect
              x={754}
              y={404}
              width={76}
              height={20}
              rx={6}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            {/* 冷灰 Landau 连接扣（先悬空在右侧，S013_CLASP_LOCK 严丝合缝锁入缺口！） */}
            {claspIn > 0.02 && (
              <g
                transform={`translate(${interpolate(claspLocked, [0, 1], [770, 722], CLAMP)}, ${interpolate(claspLocked, [0, 1], [358, 400], CLAMP)}) scale(${claspIn})`}
              >
                <rect
                  x={0}
                  y={0}
                  width={42}
                  height={28}
                  rx={6}
                  fill={claspLocked > 0.5 ? POP_PALETTE.lime : "#CBD5E1"}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={3.6}
                />
                <text
                  x={21}
                  y={18}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={10.5}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  L-K
                </text>
              </g>
            )}
          </g>
        </svg>
      )}

      {/* ── L049：三张真实研究公式卡外围向主角收拢（不复演温度计爆炸与 Dab） ── */}
      {showL049 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 1 - l049Out,
          }}
        >
          {formulaCards.map((c, idx) => {
            if (sec < c.start - 0.04) return null;
            const pop = snapPop(
              linearProg(sec, c.start, c.start + 0.22),
              0.14,
            );
            const drift = Math.sin(sec * 3.1 + idx * 2.1) * 5;
            const x = interpolate(convergeT, [0, 1], [c.startX, c.endX], CLAMP);
            const y =
              interpolate(convergeT, [0, 1], [c.startY, c.endY], CLAMP) + drift;
            return (
              <div
                key={c.tag}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  transform: `translate(-50%, -50%) scale(${pop})`,
                  backgroundColor: "#141122",
                  border: `2.4px solid ${c.accent}`,
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontFamily: TERMINAL_MONO_FONT,
                  color: POP_PALETTE.cream,
                  minWidth: 224,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: c.accent,
                    letterSpacing: "0.08em",
                    marginBottom: 4,
                  }}
                >
                  {spinner} {c.tag}
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 900,
                    color: POP_PALETTE.cream,
                  }}
                >
                  {c.formula}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── L050：Lean 极客三格核对终端 → ✓ Lean verified → Q.E.D. ── */}
      {showL050 && leanOut < 0.99 && (
        <div
          style={{
            position: "absolute",
            left: 696,
            top: 122 - leanOut * 36,
            width: 488,
            transform: `translateX(-50%) scale(${leanIn * (1 - leanOut * 0.12)})`,
            opacity: clamp01(leanIn * 1.4) * (1 - leanOut),
          }}
        >
          <div
            style={{
              backgroundColor: "#141122",
              border: `2.5px solid ${knDone ? POP_PALETTE.lime : POP_PALETTE.mint}`,
              borderRadius: 12,
              padding: "14px 18px 16px",
              fontFamily: TERMINAL_MONO_FONT,
              color: POP_PALETTE.cream,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: 8,
                marginBottom: 12,
                borderBottom: "1px solid rgba(255,240,208,0.12)",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              <span style={{ color: CLAWD_TERRACOTTA }}>
                &gt; lean4 --check shortgrh
              </span>
              <span
                style={{
                  color: knDone ? POP_PALETTE.lime : POP_PALETTE.yellow,
                }}
              >
                {knDone ? "✓ Lean verified" : `${spinner} checking kernels...`}
              </span>
            </div>

            {/* statement / axioms / kernels 三格 */}
            <div style={{ display: "flex", gap: 10 }}>
              {[
                { label: "statement", done: stDone },
                { label: "axioms", done: axDone },
                { label: "kernels", done: knDone },
              ].map((cell) => (
                <div
                  key={cell.label}
                  style={{
                    flex: 1,
                    padding: "9px 10px",
                    borderRadius: 8,
                    backgroundColor: cell.done
                      ? "rgba(166, 232, 107, 0.16)"
                      : "rgba(255, 240, 208, 0.05)",
                    border: `2px solid ${cell.done ? POP_PALETTE.lime : "rgba(255,240,208,0.22)"}`,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 900,
                      color: cell.done ? POP_PALETTE.lime : POP_PALETTE.yellow,
                    }}
                  >
                    {cell.done ? "✓" : spinner} {cell.label}
                  </div>
                </div>
              ))}
            </div>

            {/* 最后一格锁定后才亮出的 Q.E.D. 徽章（克制、不复演 Superstar 木牌与 Dab） */}
            {qedPop > 0.02 && (
              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: "8px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(166, 232, 107, 0.2)",
                  border: `2px solid ${POP_PALETTE.lime}`,
                  transform: `scale(${0.86 + 0.14 * qedPop})`,
                  opacity: qedPop,
                }}
              >
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 900,
                    color: POP_PALETTE.lime,
                  }}
                >
                  ✓ Lean verified
                </span>
                <span style={{ color: "rgba(255,240,208,0.4)" }}>·</span>
                <span
                  style={{
                    fontFamily: COMIC_FONT,
                    fontSize: 22,
                    fontWeight: 900,
                    color: POP_PALETTE.yellow,
                    letterSpacing: "0.06em",
                  }}
                >
                  Q.E.D.
                </span>
              </div>
            )}
          </div>

          {/* 极短促的四角星芒点缀（0.38s 即刻留白） */}
          {starBurstOpacity > 0.02 && (
            <svg
              width={560}
              height={160}
              viewBox="-20 -20 560 160"
              style={{
                position: "absolute",
                inset: 0,
                overflow: "visible",
                pointerEvents: "none",
              }}
            >
              <PopStar4
                cx={-6}
                cy={12}
                r={14}
                fill={POP_PALETTE.yellow}
                opacity={starBurstOpacity}
              />
              <PopStar4
                cx={526}
                cy={16}
                r={13}
                fill={POP_PALETTE.mint}
                opacity={starBurstOpacity}
              />
              <PopStar4
                cx={512}
                cy={124}
                r={10}
                fill={POP_PALETTE.lime}
                opacity={starBurstOpacity}
              />
            </svg>
          )}
        </div>
      )}
    </div>
  );
};
