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
  S012_RETRACT_SCROLLS,
  S012_START,
  S013_CLASP_SHOW,
  S013_START,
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
 * L047（157.440s → 159.695s，景色がきれいになってゆく）：
 * 1. 左右两张小巧精致的 `h` 主项卡片飞入主角两侧；
 * 2. 主角双爪向中间一合，共同主项 `h` 对消（`h − h = 0` + 漫画星芒）；
 * 3. 露出核心余项 `R_d`，经过主角关键推演直接炼成极客风 `RH_proof.lean` 程序卡，交接给 L048 送去编译。
 */
export const V06DoubleScrolls: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S012_START - 0.05 || sec > S013_CLASP_SHOW + 0.12) return null;

  const enterT = smoothStep(sec, S012_START, S012_START + 0.24);
  const mergeT = smoothStep(sec, S012_ALIGN_H - 0.16, S012_ALIGN_H + 0.2);
  const cancelFade = smoothStep(sec, S012_ALIGN_H + 0.16, S012_RETRACT_SCROLLS);

  // 两张小巧 h 卡片：从左右 (468 / 812) 飞入并向中线 (640) 合拢对消
  const cardOpacity = enterT * (1 - cancelFade);
  const leftCardX = interpolate(mergeT, [0, 1], [468, 608], CLAMP);
  const rightCardX = interpolate(mergeT, [0, 1], [812, 672], CLAMP);
  const cardY = 204;

  // 对消瞬间星芒与 h - h = 0 轻闪
  const burstProg = clamp01((sec - S012_ALIGN_H) / 0.36);
  const burstOpacity =
    sec >= S012_ALIGN_H && sec <= S012_ALIGN_H + 0.38
      ? smoothStep(burstProg, 0, 0.2) * (1 - smoothStep(burstProg, 0.55, 1))
      : 0;

  // 对消后主角关键推演 → 炼成 RH_proof.lean 程序卡，在 L048 开头向上飞进 Lean 编译窗口
  const leanCardPop =
    sec >= S012_RETRACT_SCROLLS + 0.04
      ? snapPop(
          linearProg(
            sec,
            S012_RETRACT_SCROLLS + 0.04,
            S012_CATCH_REM + 0.14,
          ),
          0.14,
        )
      : 0;
  const sendUpT = smoothStep(sec, S013_START + 0.3, S013_CLASP_SHOW + 0.04);
  const leanCardY = interpolate(sendUpT, [0, 1], [202, 168], CLAMP);
  const leanCardScale = leanCardPop * interpolate(sendUpT, [0, 1], [1, 0.72], CLAMP);
  const leanCardOpacity =
    clamp01(leanCardPop) * (1 - smoothStep(sendUpT, 0.72, 1));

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
        {/* 左侧小巧 h 主项卡 */}
        {cardOpacity > 0.01 && (
          <g
            transform={`translate(${leftCardX}, ${cardY}) rotate(${interpolate(mergeT, [0, 1], [-6, 0], CLAMP)}) scale(${0.86 + enterT * 0.14})`}
            opacity={cardOpacity}
          >
            <rect
              x={-65}
              y={-43}
              width={136}
              height={92}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-69}
              y={-47}
              width={136}
              height={92}
              rx={10}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <text
              x={-1}
              y={-26}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10.5}
              fontWeight={900}
              fill="#64748B"
            >
              UPPER
            </text>
            <text
              x={-1}
              y={14}
              textAnchor="middle"
              fontFamily={COMIC_FONT}
              fontSize={44}
              fontWeight={900}
              fill={mergeT > 0.45 ? POP_PALETTE.mint : POP_PALETTE.ink}
              stroke={POP_PALETTE.ink}
              strokeWidth={mergeT > 0.45 ? 2.5 : 0}
            >
              h
            </text>
            <text
              x={-1}
              y={34}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              + R_d
            </text>
          </g>
        )}

        {/* 右侧小巧 h 主项卡 */}
        {cardOpacity > 0.01 && (
          <g
            transform={`translate(${rightCardX}, ${cardY}) rotate(${interpolate(mergeT, [0, 1], [6, 0], CLAMP)}) scale(${0.86 + enterT * 0.14})`}
            opacity={cardOpacity}
          >
            <rect
              x={-65}
              y={-43}
              width={136}
              height={92}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-69}
              y={-47}
              width={136}
              height={92}
              rx={10}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <text
              x={-1}
              y={-26}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10.5}
              fontWeight={900}
              fill="#64748B"
            >
              LOWER
            </text>
            <text
              x={-1}
              y={14}
              textAnchor="middle"
              fontFamily={COMIC_FONT}
              fontSize={44}
              fontWeight={900}
              fill={mergeT > 0.45 ? POP_PALETTE.mint : POP_PALETTE.ink}
              stroke={POP_PALETTE.ink}
              strokeWidth={mergeT > 0.45 ? 2.5 : 0}
            >
              h
            </text>
            <text
              x={-1}
              y={34}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              + R_d
            </text>
          </g>
        )}

        {/* 主项 h 对消瞬间：短促漫画星芒 + h − h = 0 轻闪 */}
        {burstOpacity > 0.01 && (
          <g opacity={burstOpacity}>
            <PopStar4 cx={568} cy={160} r={18} fill={POP_PALETTE.yellow} />
            <PopStar4 cx={714} cy={166} r={15} fill={POP_PALETTE.mint} />
            <g transform="translate(640, 126)">
              <rect
                x={-66}
                y={-18}
                width={132}
                height={36}
                rx={9}
                fill={POP_PALETTE.mintLight}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.6}
              />
              <text
                x={0}
                y={6}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={15}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                h − h = 0 !
              </text>
            </g>
          </g>
        )}

        {/* 关键推演炼成的 RH_proof.lean 程序卡（极客终端风格，L048 向上送入 Lean 4 编译窗口） */}
        {leanCardOpacity > 0.01 && (
          <g
            transform={`translate(640, ${leanCardY}) scale(${leanCardScale})`}
            opacity={leanCardOpacity}
          >
            <rect
              x={-134}
              y={-44}
              width={268}
              height={88}
              rx={10}
              fill="rgba(16, 20, 34, 0.94)"
              stroke={POP_PALETTE.mint}
              strokeWidth={2.4}
            />
            {/* 顶栏文件名 */}
            <rect
              x={-134}
              y={-44}
              width={268}
              height={24}
              rx={9}
              fill="rgba(62, 214, 197, 0.16)"
            />
            <circle cx={-118} cy={-32} r={4} fill={POP_PALETTE.mint} />
            <text
              x={-106}
              y={-28}
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11.5}
              fontWeight={800}
              fill={POP_PALETTE.mintLight}
            >
              RH_proof.lean
            </text>
            <text
              x={122}
              y={-28}
              textAnchor="end"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10}
              fontWeight={700}
              fill={POP_PALETTE.yellow}
            >
              R_d → Lean4
            </text>
            {/* 关键代码预览 */}
            <text
              x={-118}
              y={4}
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11.5}
              fontWeight={700}
              fill={POP_PALETTE.cream}
            >
              theorem riemann_hypothesis :
            </text>
            <text
              x={-108}
              y={24}
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11.5}
              fontWeight={800}
              fill={POP_PALETTE.lime}
            >
              ∀ ρ, Re(ρ) = 1/2 := by exact ...
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

interface AxiomFormulaStreamItem {
  readonly label: string;
  readonly kind: "axiom" | "formula";
  readonly startSec: number;
  readonly startX: number;
  readonly startY: number;
  readonly ctrlX: number;
  readonly ctrlY: number;
}

/**
 * L049（162.56s → 166.8s）：公理系统与关键公式放慢速度，从舞台四周优雅飞向正上方的 Lean 4 编译窗口 (640, 236)
 */
const AXIOM_FORMULA_STREAM: readonly AxiomFormulaStreamItem[] = [
  { label: "propext", kind: "axiom", startSec: 162.58, startX: 168, startY: 286, ctrlX: 336, ctrlY: 204 },
  { label: "ζ(s) = Σ n⁻ˢ", kind: "formula", startSec: 162.92, startX: 1112, startY: 282, ctrlX: 936, ctrlY: 202 },
  { label: "Quot.sound", kind: "axiom", startSec: 163.28, startX: 192, startY: 368, ctrlX: 386, ctrlY: 312 },
  { label: "ξ(s) = ξ(1−s)", kind: "formula", startSec: 163.64, startX: 1094, startY: 364, ctrlX: 896, ctrlY: 308 },
  { label: "Classical.choice", kind: "axiom", startSec: 164.0, startX: 176, startY: 234, ctrlX: 364, ctrlY: 186 },
  { label: "Aux Poly F(t)", kind: "formula", startSec: 164.36, startX: 1116, startY: 230, ctrlX: 914, ctrlY: 184 },
  { label: "m ≍ √x", kind: "formula", startSec: 164.72, startX: 220, startY: 342, ctrlX: 416, ctrlY: 282 },
  { label: "h − h = 0", kind: "formula", startSec: 165.06, startX: 1066, startY: 338, ctrlX: 862, ctrlY: 278 },
  { label: "R_d(y) ≤ y^(−½+ε)", kind: "formula", startSec: 165.4, startX: 188, startY: 294, ctrlX: 378, ctrlY: 244 },
  { label: "Landau bound", kind: "axiom", startSec: 165.72, startX: 1096, startY: 292, ctrlX: 884, ctrlY: 242 },
];

const AXIOM_FLIGHT_DUR = 1.28;

/** 确定性庆祝彩带、星星与彩屑定义（用于 L050 彩球爆开，保证 Remotion 逐帧确定性渲染） */
const KUSUDAMA_CONFETTI = [
  { kind: "ribbon", vx: -245, vy: -195, rot0: -25, rotV: 110, color: POP_PALETTE.yellow, size: 1.05 },
  { kind: "star", vx: -188, vy: -240, rot0: 12, rotV: -85, color: POP_PALETTE.mint, size: 14 },
  { kind: "ribbon", vx: -140, vy: -275, rot0: 35, rotV: 95, color: POP_PALETTE.pink, size: 0.95 },
  { kind: "dot", vx: -96, vy: -220, rot0: 0, rotV: 60, color: POP_PALETTE.cream, size: 7 },
  { kind: "star", vx: -52, vy: -285, rot0: -18, rotV: 130, color: POP_PALETTE.yellow, size: 16 },
  { kind: "ribbon", vx: -14, vy: -250, rot0: 20, rotV: -105, color: POP_PALETTE.lime, size: 1.0 },
  { kind: "star", vx: 38, vy: -278, rot0: 8, rotV: 120, color: POP_PALETTE.pink, size: 15 },
  { kind: "ribbon", vx: 82, vy: -236, rot0: -32, rotV: -90, color: POP_PALETTE.mint, size: 1.05 },
  { kind: "dot", vx: 128, vy: -260, rot0: 0, rotV: -75, color: POP_PALETTE.yellow, size: 7.5 },
  { kind: "ribbon", vx: 172, vy: -225, rot0: 28, rotV: 115, color: POP_PALETTE.cream, size: 0.92 },
  { kind: "star", vx: 218, vy: -205, rot0: -14, rotV: -110, color: POP_PALETTE.lime, size: 13 },
  { kind: "ribbon", vx: 256, vy: -180, rot0: 42, rotV: 100, color: POP_PALETTE.pink, size: 1.0 },
  { kind: "dot", vx: -270, vy: -145, rot0: 0, rotV: 90, color: POP_PALETTE.mint, size: 6.5 },
  { kind: "star", vx: -120, vy: -170, rot0: 25, rotV: -100, color: POP_PALETTE.cream, size: 11 },
  { kind: "ribbon", vx: -68, vy: -190, rot0: -40, rotV: 125, color: POP_PALETTE.yellow, size: 0.88 },
  { kind: "ribbon", vx: 64, vy: -195, rot0: 36, rotV: -120, color: POP_PALETTE.pink, size: 0.9 },
  { kind: "star", vx: 136, vy: -172, rot0: -22, rotV: 95, color: POP_PALETTE.yellow, size: 12 },
  { kind: "dot", vx: 274, vy: -148, rot0: 0, rotV: -85, color: POP_PALETTE.lime, size: 6.5 },
] as const;

/**
 * L048 → L050（159.695s → 170.717s）：
 * - L048：正上方中央展开 Lean 4 编译终端，接住主角送上去的 `RH_proof.lean` 开始编译；
 * - L049：各种公理系统（propext / Quot.sound / Classical.choice）与关键公式从四周汇聚吸入编译窗口，
 *   舞台下方五只 Clawd 齐刷刷亮晶晶微颤仰望；
 * - L050：同一编译窗口平滑进入 `statement / axioms / kernels` 三格最终核验 → ✓ Lean verified → Q.E.D.！
 */
export const V07EndpointAndLean: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S013_START + 0.15 || sec > S015_END + 0.05) return null;

  const winIn = snapPop(
    linearProg(sec, S013_START + 0.24, S013_START + 0.48),
    0.08,
  );
  const winOut = smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.42);
  const winOpacity = clamp01(winIn) * (1 - winOut);

  const receivedLean = sec >= S013_CLASP_SHOW;
  const inL049 = sec >= S014_START && sec < S015_START;
  const inL050 = sec >= S015_START;

  // 编译进度：L048 收到文件 0%→22%，L049 公理公式持续吸入 22%→82%，L050 三格逐项完成 82%→100%
  let compilePct = 0;
  if (receivedLean) {
    if (sec < S014_START) {
      compilePct = interpolate(sec, [S013_CLASP_SHOW, S014_START], [4, 24], CLAMP);
    } else if (sec < S015_START) {
      compilePct = interpolate(sec, [S014_START, S015_START], [24, 82], CLAMP);
    } else if (sec < S015_CHK_STATEMENT) {
      compilePct = 85;
    } else if (sec < S015_CHK_AXIOMS) {
      compilePct = 91;
    } else if (sec < S015_CHK_KERNELS) {
      compilePct = 96;
    } else {
      compilePct = 100;
    }
  }

  // 每当有公理/公式被吸入时，给编译框一个轻快的脉冲反馈
  let absorbPulse = 0;
  for (const item of AXIOM_FORMULA_STREAM) {
    const arriveSec = item.startSec + AXIOM_FLIGHT_DUR;
    if (sec >= arriveSec - 0.04 && sec <= arriveSec + 0.16) {
      absorbPulse = Math.max(
        absorbPulse,
        Math.sin(clamp01((sec - (arriveSec - 0.04)) / 0.2) * Math.PI),
      );
    }
  }

  // 最强阶段（166.4s → 169.18s）Lean 编译程序本身也略微抖动
  const leanTension =
    sec >= 166.4 && sec < S015_QED_STAMP
      ? smoothStep(sec, 166.4, S015_CHK_KERNELS)
      : 0;
  const leanTremorX = Math.sin(sec * 52) * 1.15 * leanTension;
  const leanTremorY = Math.cos(sec * 47) * 0.65 * leanTension;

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

  const targetX = 640;
  const targetY = 236;

  // 庆祝大圆球（くす玉）蓄力与爆开参数：168.08s 悬落 → 168.44s (2:48.44 superstar) 咔嚓爆开，彩带与星星下坠！
  const ballPreIn =
    sec >= S015_QED_STAMP - 0.36 && sec < S015_QED_STAMP
      ? smoothStep(sec, S015_QED_STAMP - 0.36, S015_QED_STAMP - 0.14)
      : 0;
  const burstAge = sec - S015_QED_STAMP;
  const isBursting = burstAge >= 0 && sec <= S015_END + 0.05;
  const shellFade = 1 - smoothStep(burstAge, 0.18, 0.56);
  const highFiveAge = sec - (S015_QED_STAMP + 0.08);
  const highFiveProg = clamp01(highFiveAge / 0.26);
  const highFiveFlash =
    highFiveAge >= 0 && highFiveAge <= 0.28
      ? smoothStep(highFiveProg, 0, 0.16) * (1 - smoothStep(highFiveProg, 0.52, 1))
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
      {/* ── L049：各种公理系统 & 关键公式放慢速度从舞台四周飞向正上方的 Lean 4 编译程序 ── */}
      {sec >= S014_START - 0.05 && sec <= S014_END + 1.45 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{ position: "absolute", inset: 0 }}
        >
          {AXIOM_FORMULA_STREAM.map((item) => {
            const age = sec - item.startSec;
            if (age < 0 || age > AXIOM_FLIGHT_DUR + 0.06) return null;
            const rawT = clamp01(age / AXIOM_FLIGHT_DUR);
            // 舒缓优雅的缓入加速弧线
            const t = rawT * rawT * (1.6 - 0.6 * rawT);
            const omt = 1 - t;
            const x =
              omt * omt * item.startX +
              2 * omt * t * item.ctrlX +
              t * t * targetX;
            const y =
              omt * omt * item.startY +
              2 * omt * t * item.ctrlY +
              t * t * targetY;
            const op =
              smoothStep(rawT, 0, 0.16) * (1 - smoothStep(rawT, 0.78, 1));
            const sc = interpolate(rawT, [0, 0.72, 1], [0.92, 1, 0.45], CLAMP);
            const accent =
              item.kind === "axiom" ? POP_PALETTE.yellow : POP_PALETTE.mint;
            const pillW = Math.max(106, item.label.length * 8.2 + 26);

            return (
              <g
                key={`${item.label}-${item.startSec}`}
                transform={`translate(${x}, ${y}) scale(${sc})`}
                opacity={op}
              >
                <rect
                  x={-pillW / 2}
                  y={-15}
                  width={pillW}
                  height={30}
                  rx={6}
                  fill="rgba(18, 22, 36, 0.92)"
                  stroke={accent}
                  strokeWidth={1.6}
                />
                <text
                  x={0}
                  y={4.5}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={12}
                  fontWeight={800}
                  fill={item.kind === "axiom" ? POP_PALETTE.yellow : POP_PALETTE.cream}
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      {/* ── 正上方居中（降低至 top: 158，更贴近五只视线）：Lean 4 编译 & 最终核验终端 ── */}
      {winOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 410 + leanTremorX,
            top: 158 + leanTremorY,
            width: 460,
            borderRadius: 11,
            background: "rgba(15, 17, 29, 0.94)",
            border: `2px solid ${
              knDone
                ? POP_PALETTE.lime
                : absorbPulse > 0.2
                  ? POP_PALETTE.yellow
                  : receivedLean
                    ? POP_PALETTE.mint
                    : "rgba(148, 163, 184, 0.45)"
            }`,
            padding: "13px 18px 15px",
            boxSizing: "border-box",
            fontFamily: TERMINAL_MONO_FONT,
            opacity: winOpacity,
            transform: `scale(${winIn * (1 + absorbPulse * 0.02)})`,
            transformOrigin: "center top",
          }}
        >
          {/* 顶栏 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
              fontSize: 11.5,
              fontWeight: 800,
              letterSpacing: "0.04em",
            }}
          >
            <span
              style={{
                color: knDone ? POP_PALETTE.lime : POP_PALETTE.mintLight,
              }}
            >
              {knDone ? "● LEAN 4 · VERIFIED" : "● LEAN 4 · BUILD & KERNEL CHECK"}
            </span>
            <span
              style={{
                color: knDone ? POP_PALETTE.lime : CLAWD_TERRACOTTA,
              }}
            >
              {receivedLean ? `${Math.round(compilePct)}%` : "WAITING"}
            </span>
          </div>

          {/* 命令行 */}
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: POP_PALETTE.cream,
              marginBottom: 10,
              paddingBottom: 8,
              borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>
              <span style={{ color: CLAWD_TERRACOTTA }}>&gt; </span>
              lean4 build RH_proof.lean
            </span>
            <span
              style={{
                fontSize: 11,
                color: knDone
                  ? POP_PALETTE.lime
                  : inL049
                    ? POP_PALETTE.yellow
                    : "rgba(182, 208, 224, 0.72)",
              }}
            >
              {knDone
                ? "0 errors"
                : inL050
                  ? `${spinner} verifying`
                  : inL049
                    ? `${spinner} ingesting axioms`
                    : receivedLean
                      ? `${spinner} compiling`
                      : "ready"}
            </span>
          </div>

          {/* 编译进度条 */}
          <div
            style={{
              height: 6,
              borderRadius: 99,
              background: "rgba(138, 170, 210, 0.18)",
              marginBottom: 11,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${compilePct}%`,
                height: "100%",
                borderRadius: 99,
                background: knDone ? POP_PALETTE.lime : POP_PALETTE.mint,
              }}
            />
          </div>

          {/* statement / axioms / kernels 三格核验 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 9,
            }}
          >
            {[
              { label: "statement", done: stDone },
              { label: "axioms", done: axDone },
              { label: "kernels", done: knDone },
            ].map((cell) => (
              <div
                key={cell.label}
                style={{
                  padding: "7px 9px",
                  borderRadius: 7,
                  background: cell.done
                    ? "rgba(166, 232, 107, 0.14)"
                    : "rgba(255, 255, 255, 0.04)",
                  border: `1.5px solid ${
                    cell.done
                      ? POP_PALETTE.lime
                      : inL050 || inL049
                        ? "rgba(148, 163, 184, 0.34)"
                        : "rgba(148, 163, 184, 0.18)"
                  }`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: cell.done ? POP_PALETTE.lime : "#CBD5E1",
                  }}
                >
                  {cell.label}
                </span>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 900,
                    color: cell.done ? POP_PALETTE.lime : POP_PALETTE.yellow,
                  }}
                >
                  {cell.done ? "✓" : receivedLean ? spinner : "·"}
                </span>
              </div>
            ))}
          </div>

          {/* 最终 ✓ Lean verified 横幅 */}
          {knDone && (
            <div
              style={{
                marginTop: 11,
                padding: "7px 12px",
                borderRadius: 7,
                background: "rgba(166, 232, 107, 0.18)",
                border: `1.5px solid ${POP_PALETTE.lime}`,
                color: POP_PALETTE.lime,
                fontSize: 13.5,
                fontWeight: 900,
                textAlign: "center",
                letterSpacing: "0.04em",
              }}
            >
              ✓ Lean verified · Riemann Hypothesis
            </div>
          )}
        </div>
      )}

      {/* ── Q.E.D. 情绪爆发：舞台中央庆祝大圆球（くす玉）爆开 + 彩带星星下坠 + 两侧击掌星芒 ── */}
      {(ballPreIn > 0.01 || isBursting) && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 1 - winOut * 0.65,
          }}
        >
          {/* 1. 爆发前瞬间落悬蓄力的庆祝圆球 (168.78s → 169.18s) */}
          {ballPreIn > 0.01 && !isBursting && (
            <g
              transform={`translate(640, ${interpolate(ballPreIn, [0, 1], [60, 126], CLAMP)}) scale(${0.85 + ballPreIn * 0.18 + Math.sin(sec * 50) * 0.03})`}
            >
              <line
                x1={0}
                y1={-120}
                x2={0}
                y2={-34}
                stroke={POP_PALETTE.cream}
                strokeWidth={3}
              />
              <circle
                cx={4}
                cy={4}
                r={34}
                fill={POP_PALETTE.ink}
              />
              <circle
                cx={0}
                cy={0}
                r={34}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={4.2}
              />
              <path
                d="M 0 -34 L 0 34"
                stroke={POP_PALETTE.ink}
                strokeWidth={3}
                strokeDasharray="6 4"
              />
              <circle cx={-12} cy={-10} r={5} fill={POP_PALETTE.cream} />
              <circle cx={14} cy={8} r={4.5} fill={POP_PALETTE.pink} />
            </g>
          )}

          {/* 2. 169.18s 咔嚓爆开：左右两半圆壳弹开 + 18 枚手绘彩带/星星/彩屑优雅下坠 */}
          {isBursting && (
            <>
              {/* 两半裂开的彩球壳 */}
              {shellFade > 0.01 && (
                <g opacity={shellFade}>
                  <g
                    transform={`translate(${640 - burstAge * 135}, ${126 - Math.sin(clamp01(burstAge / 0.45) * Math.PI) * 26 + burstAge * 70}) rotate(${-burstAge * 115})`}
                  >
                    <path
                      d="M 0 -34 A 34 34 0 0 0 0 34 Z"
                      fill={POP_PALETTE.yellow}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -6 -24 A 24 24 0 0 0 -6 24"
                      fill="none"
                      stroke={POP_PALETTE.cream}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </g>
                  <g
                    transform={`translate(${640 + burstAge * 135}, ${126 - Math.sin(clamp01(burstAge / 0.45) * Math.PI) * 26 + burstAge * 70}) rotate(${burstAge * 115})`}
                  >
                    <path
                      d="M 0 -34 A 34 34 0 0 1 0 34 Z"
                      fill={POP_PALETTE.cream}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 6 -24 A 24 24 0 0 1 6 24"
                      fill="none"
                      stroke={POP_PALETTE.pink}
                      strokeWidth={3}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              )}

              {/* 喷涌并缓缓下坠的彩带、四角星芒与彩屑 */}
              {KUSUDAMA_CONFETTI.map((c, idx) => {
                const t = burstAge;
                const drag = 1 - Math.exp(-t * 1.9);
                const sway = Math.sin(t * 5.2 + idx * 1.7) * 18 * clamp01(t * 1.4);
                const px = 640 + c.vx * drag * 1.18 + sway;
                const py = 128 + c.vy * drag * 0.55 + 210 * t * t * 0.72;
                const rot = c.rot0 + c.rotV * t;
                const fade = 1 - smoothStep(t, 1.05, 1.55);
                if (fade <= 0.01 || py > 610) return null;

                if (c.kind === "star") {
                  return (
                    <g
                      key={`cf-${idx}`}
                      transform={`translate(${px}, ${py}) rotate(${rot})`}
                      opacity={fade}
                    >
                      <PopStar4 cx={0} cy={0} r={c.size} fill={c.color} />
                    </g>
                  );
                }
                if (c.kind === "ribbon") {
                  return (
                    <g
                      key={`cf-${idx}`}
                      transform={`translate(${px}, ${py}) rotate(${rot}) scale(${c.size})`}
                      opacity={fade}
                    >
                      <path
                        d="M -14 -4 Q -6 -12, 0 -2 T 14 4"
                        fill="none"
                        stroke={POP_PALETTE.ink}
                        strokeWidth={7.5}
                        strokeLinecap="round"
                      />
                      <path
                        d="M -14 -4 Q -6 -12, 0 -2 T 14 4"
                        fill="none"
                        stroke={c.color}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                    </g>
                  );
                }
                return (
                  <circle
                    key={`cf-${idx}`}
                    cx={px}
                    cy={py}
                    r={c.size}
                    fill={c.color}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={2.6}
                    opacity={fade}
                  />
                );
              })}

              {/* 两侧两对小 Clawd 垂直跳起击掌接触点的干脆爆发音动效（冲击波环 + 放射短线 + PA!） */}
              {highFiveFlash > 0.02 &&
                [
                  { cx: 335, cy: 406, rot: -10 },
                  { cx: 945, cy: 406, rot: 10 },
                ].map((hf) => (
                  <g
                    key={`hf-${hf.cx}`}
                    transform={`translate(${hf.cx}, ${hf.cy})`}
                    opacity={highFiveFlash}
                  >
                    {/* 扩散冲击波圆环 */}
                    <circle
                      cx={0}
                      cy={0}
                      r={10 + highFiveProg * 28}
                      fill="none"
                      stroke={POP_PALETTE.cream}
                      strokeWidth={3.5 * (1 - highFiveProg * 0.6)}
                    />
                    {/* 6 道干脆的漫画放射短线 */}
                    {[0, 60, 120, 180, 240, 300].map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const r1 = 12 + highFiveProg * 14;
                      const r2 = 22 + highFiveProg * 22;
                      return (
                        <line
                          key={deg}
                          x1={Math.cos(rad) * r1}
                          y1={Math.sin(rad) * r1}
                          x2={Math.cos(rad) * r2}
                          y2={Math.sin(rad) * r2}
                          stroke={POP_PALETTE.yellow}
                          strokeWidth={3.2}
                          strokeLinecap="round"
                        />
                      );
                    })}
                    {/* 居中爆发拟声字 PA! */}
                    <text
                      x={0}
                      y={-18 - highFiveProg * 10}
                      textAnchor="middle"
                      fontFamily={COMIC_FONT}
                      fontSize={19}
                      fontWeight={900}
                      fill={POP_PALETTE.yellow}
                      stroke={POP_PALETTE.ink}
                      strokeWidth={4.5}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      transform={`rotate(${hf.rot})`}
                    >
                      PA!
                    </text>
                  </g>
                ))}
            </>
          )}
        </svg>
      )}

      {/* ── Q.E.D. 克制波普贴纸徽章与四角星芒（位于降低后的编译终端右上角） ── */}
      {qedPop > 0.02 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 1 - winOut,
          }}
        >
          {starBurstOpacity > 0.01 && (
            <g opacity={starBurstOpacity}>
              <PopStar4 cx={896} cy={162} r={20} fill={POP_PALETTE.yellow} />
              <PopStar4 cx={392} cy={188} r={17} fill={POP_PALETTE.mint} />
              <PopStar4 cx={906} cy={274} r={15} fill={POP_PALETTE.pink} />
            </g>
          )}
          <g
            transform={`translate(848, 162) rotate(8) scale(${qedPop})`}
            style={{ transformOrigin: "0px 0px" }}
          >
            <rect
              x={-52}
              y={-21}
              width={110}
              height={46}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-56}
              y={-25}
              width={110}
              height={46}
              rx={10}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.2}
            />
            <text
              x={-1}
              y={6}
              textAnchor="middle"
              fontFamily={COMIC_FONT}
              fontSize={24}
              fontWeight={900}
              fill={POP_PALETTE.ink}
              letterSpacing="0.06em"
            >
              Q.E.D.
            </text>
          </g>
        </svg>
      )}
    </div>
  );
};
