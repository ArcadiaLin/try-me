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
  const leanCardY = interpolate(sendUpT, [0, 1], [202, 118], CLAMP);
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
 * L049（162.56s → 166.8s），D049：只保留 4 条与台阶成果对应的线索，从舞台两侧飞进顶端的 Lean 编译窗口
 * （m ≍ √x 从平台路牌处出发），不再满场飞小标签。
 */
const AXIOM_FORMULA_STREAM: readonly AxiomFormulaStreamItem[] = [
  { label: "m ≍ √x", kind: "formula", startSec: 162.7, startX: 396, startY: 352, ctrlX: 420, ctrlY: 200 },
  { label: "h − h = 0", kind: "formula", startSec: 163.5, startX: 1086, startY: 300, ctrlX: 900, ctrlY: 190 },
  { label: "R_d(y) ≤ y^(−½+ε)", kind: "formula", startSec: 164.3, startX: 196, startY: 290, ctrlX: 360, ctrlY: 170 },
  { label: "Classical.choice", kind: "axiom", startSec: 165.1, startX: 1096, startY: 236, ctrlX: 900, ctrlY: 150 },
];

const AXIOM_FLIGHT_DUR = 1.28;

/** D049：终点之门上的三把锁（未通过合上、通过后锁梁弹开），扁平终端语言，无贴纸描边 */
const CheckLockIcon: React.FC<{ open: boolean }> = ({ open }) => {
  const color = open ? POP_PALETTE.lime : POP_PALETTE.yellow;
  return (
    <svg width={12} height={14} viewBox="0 0 12 14" style={{ overflow: "visible", flexShrink: 0 }}>
      <path
        d="M 3 6 L 3 4 A 3 3 0 0 1 9 4 L 9 6"
        transform={open ? "translate(3, -3) rotate(18, 3, 6)" : undefined}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <rect x={1.5} y={6} width={9} height={7} rx={1.6} fill={color} />
    </svg>
  );
};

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

  const spinChars = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  const spinner = spinChars[Math.floor(sec * 12) % spinChars.length];

  const targetX = 640;
  const targetY = 100;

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

      {/* ── D049：台阶顶端上方的「终点之门」：Lean 4 编译 & 最终核验终端（上移到 top: 34，给站在顶端的主角留出头顶空间） ── */}
      {winOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 410 + leanTremorX,
            top: 26 + leanTremorY,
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
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 11,
                    fontWeight: 800,
                    color: cell.done ? POP_PALETTE.lime : "#CBD5E1",
                  }}
                >
                  <CheckLockIcon open={cell.done} />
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

          {/* D049：不再展开「✓ Lean verified」横幅，避免窗口向下长高压到站在顶端的主角；通过状态由顶栏 VERIFIED 与三把锁呈现 */}
        </div>
      )}

    </div>
  );
};
