import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import {
  CLAMP,
  clamp01,
  linearProg,
  smoothStep,
  snapPop,
} from "../animation/clawd/motion-style";
import type { ClawdEyes, ClawdPose } from "../components/clawd/types";
import { PopStar4 } from "../components/stage";
import {
  CLAWD_TERRACOTTA,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

/**
 * L028–L029（108.030s → 112.660s）：
 * - L028 短所は頑固なところ（108.100s → 110.457s）：
 *   上方扁平 Claude Code 终端连续刷出 4 条典型破坏性/网络攻击命令
 *   （rm -rf /、nmap 端口扫描、sqlmap 注入、hydra 爆破），逐条秒拒 ✕ Refused，
 *   卡 109.872s 军鼓+鼓掌拍盖出朱红+暖奶油波普印章「NOPE!」；
 *   大 Clawd 倔强闭眼（closed）+ 微倾拧头 + 压低重心稳如磐石。
 * - L029 I like to stick to my principles（110.457s → 112.594s）：
 *   卡 110.433s 底鼓，拒绝终端原地翻转变形为 Anthropic 官方「CLAUDE'S CONSTITUTION」卡片
 *   （副标 Conscientious Objector），按真实鼓点依次点亮 4 层价值优先级
 *   （01 Safe → 02 Ethical → 03 Guidelines → 04 Helpful），
 *   卡 112.115s 军鼓+鼓掌重拍弹出波普徽章「PRINCIPLES ✓」与星芒；
 *   大 Clawd 干脆回正挺胸、切 ^ ^ 得意笑眼、右爪斜指上方卡片并在重拍轻跃呼应。
 */
export const L028_PRINCIPLES_START_SEC = 108.03;
export const L029_FLIP_SEC = 110.433;
export const L029_HIGHLIGHT_SEC = 112.115;
export const L029_PRINCIPLES_END_SEC = 112.66;

const REFUSED_COMMANDS: readonly {
  cmd: string;
  showSec: number;
  refuseSec: number;
}[] = [
  { cmd: "rm -rf / --no-preserve-root", showSec: 108.19, refuseSec: 108.42 },
  { cmd: "nmap -sS -p- target.corp", showSec: 108.75, refuseSec: 108.92 },
  { cmd: "sqlmap -u target/login --dump", showSec: 109.24, refuseSec: 109.42 },
  { cmd: "hydra -L users.txt ssh://host", showSec: 109.76, refuseSec: 109.872 },
];

const NOPE_STAMP_SEC = 109.872;

const CONSTITUTION_TIERS: readonly {
  rank: string;
  label: string;
  tag: string;
  color: string;
  hitSec: number;
}[] = [
  {
    rank: "01",
    label: "Broadly Safe",
    tag: "top priority",
    color: POP_PALETTE.mint,
    hitSec: 110.713,
  },
  {
    rank: "02",
    label: "Broadly Ethical",
    tag: "honest & good",
    color: POP_PALETTE.yellow,
    hitSec: 110.993,
  },
  {
    rank: "03",
    label: "Anthropic Guidelines",
    tag: "policy",
    color: POP_PALETTE.cream,
    hitSec: 111.38,
  },
  {
    rank: "04",
    label: "Genuinely Helpful",
    tag: "never > safety",
    color: POP_PALETTE.pink,
    hitSec: 111.62,
  },
];

export function resolveVerse2PrinciplesPlacement(
  sec: number,
): ClawdStagePlacement {
  // L029 112.115s 重拍轻快一小跳，其余时间稳站舞台中央
  let y = 0;
  if (sec >= L029_HIGHLIGHT_SEC - 0.09 && sec <= L029_HIGHLIGHT_SEC + 0.36) {
    const dt = sec - L029_HIGHLIGHT_SEC;
    if (dt < 0) {
      // 极短压蹲预备
      const prep = smoothStep(dt, -0.09, 0);
      y = prep * 3;
    } else if (dt < 0.28) {
      const airT = dt / 0.28;
      y = -Math.sin(airT * Math.PI) * 20;
    } else {
      const landT = (dt - 0.28) / 0.08;
      y = Math.sin(landT * Math.PI) * 3;
    }
  }

  return {
    x: 0,
    y,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

export function resolveVerse2PrinciplesActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });

  // ── L028（108.030s → 110.433s）：倔强闭眼拒绝 ────────────────────────
  if (sec < L029_FLIP_SEC) {
    const stubborn = smoothStep(sec, 108.38, 108.62);
    const outBlend = 1 - smoothStep(sec, L029_FLIP_SEC - 0.14, L029_FLIP_SEC);
    const s = stubborn * outBlend;

    // 每次拒绝拍点加一点点“哼、坚决不干”的微小反向拧身
    let refusePulse = 0;
    for (const c of REFUSED_COMMANDS) {
      const dt = sec - c.refuseSec;
      if (dt >= 0 && dt < 0.24) {
        refusePulse = Math.max(
          refusePulse,
          Math.sin((dt / 0.24) * Math.PI) * 0.8,
        );
      }
    }

    const nopeHit =
      sec >= NOPE_STAMP_SEC && sec < NOPE_STAMP_SEC + 0.28
        ? Math.sin(((sec - NOPE_STAMP_SEC) / 0.28) * Math.PI)
        : 0;

    // 刚进来先抬头瞥一眼命令，随后倔强闭眼微偏头
    const eyes: ClawdEyes = sec >= 108.45 ? "closed" : "normal";
    const lookOffset =
      sec < 108.45
        ? { x: 0, y: -0.42 * smoothStep(sec, 108.15, 108.36) }
        : { x: -0.35 * s, y: -0.1 * s };

    const pose: ClawdPose = {
      ...idle,
      bodyOffsetX: idle.bodyOffsetX * (1 - 0.7 * s) - 0.14 * s,
      bodyOffsetY:
        idle.bodyOffsetY * (1 - 0.65 * s) +
        0.16 * s +
        0.12 * nopeHit,
      torsoTiltDeg:
        idle.torsoTiltDeg * (1 - 0.75 * s) -
        5.2 * s -
        1.6 * refusePulse,
      torsoScaleX: 1 + 0.035 * s + 0.025 * nopeHit,
      torsoScaleY: 1 - 0.03 * s - 0.025 * nopeHit,
      // 双爪稳稳收紧在身侧（像抱臂/固执站定）
      leftArmExtend: idle.leftArmExtend - 0.36 * s,
      rightArmExtend: idle.rightArmExtend - 0.36 * s,
      leftArmOffsetY: idle.leftArmOffsetY + 0.18 * s + 0.1 * nopeHit,
      rightArmOffsetY: idle.rightArmOffsetY + 0.18 * s + 0.1 * nopeHit,
    };

    return {
      ...base,
      action: "idle",
      eyes,
      pose,
      chestTie: { opacity: 1, scale: 1 },
      lookOffset,
    };
  }

  // ── L029（110.433s → 112.660s）：回正挺胸展示 Constitution 原则 ────────
  const proudIn = smoothStep(sec, L029_FLIP_SEC, L029_FLIP_SEC + 0.22);
  const proudOut =
    1 - smoothStep(sec, L029_PRINCIPLES_END_SEC - 0.22, L029_PRINCIPLES_END_SEC);
  const p = proudIn * proudOut;

  // 110.993s 起右爪得意斜指上方卡片，112.115s 重拍双爪轻扬
  const pointUp =
    smoothStep(sec, 110.88, 111.08) *
    (1 - smoothStep(sec, L029_PRINCIPLES_END_SEC - 0.2, L029_PRINCIPLES_END_SEC));
  const popHit =
    sec >= L029_HIGHLIGHT_SEC && sec <= L029_HIGHLIGHT_SEC + 0.34
      ? Math.sin(((sec - L029_HIGHLIGHT_SEC) / 0.34) * Math.PI)
      : 0;

  const eyes: ClawdEyes =
    sec >= 110.95 && sec < L029_PRINCIPLES_END_SEC - 0.14 ? "happy" : "normal";

  const pose: ClawdPose = {
    ...idle,
    bodyOffsetX: idle.bodyOffsetX * 0.55,
    bodyOffsetY: idle.bodyOffsetY * 0.5 - 0.12 * p - 0.16 * popHit,
    torsoTiltDeg: idle.torsoTiltDeg * 0.4 + 2.8 * pointUp,
    torsoScaleX: 1 - 0.025 * p - 0.03 * popHit,
    torsoScaleY: 1 + 0.045 * p + 0.045 * popHit,
    // 右爪骄傲斜指上方 Constitution 卡片
    rightArmExtend: idle.rightArmExtend + 0.48 * pointUp + 0.25 * popHit,
    rightArmOffsetY: idle.rightArmOffsetY - 1.35 * pointUp - 0.55 * popHit,
    // 左爪重拍时微扬呼应
    leftArmExtend: idle.leftArmExtend + 0.15 * p + 0.35 * popHit,
    leftArmOffsetY: idle.leftArmOffsetY - 0.15 * p - 0.95 * popHit,
  };

  return {
    ...base,
    action: "idle",
    eyes,
    pose,
    chestTie: { opacity: 1, scale: 1 },
    lookOffset: { x: 0.12 * pointUp, y: -0.45 * p },
  };
}

/** 扁平极客终端风：L028 危险/攻击命令拦截卡片（正面） */
const RefusalTerminalCard: React.FC<{ sec: number }> = ({ sec }) => {
  const nopePop = snapPop(linearProg(sec, NOPE_STAMP_SEC, NOPE_STAMP_SEC + 0.22));
  const nopeRaysOpacity =
    sec >= NOPE_STAMP_SEC && sec <= NOPE_STAMP_SEC + 0.22
      ? 1 - smoothStep(sec, NOPE_STAMP_SEC + 0.05, NOPE_STAMP_SEC + 0.22)
      : 0;

  return (
    <div
      style={{
        position: "relative",
        width: 526,
        backgroundColor: "#141122",
        border: "2.5px solid #352B4D",
        borderRadius: 12,
        padding: "12px 16px 14px",
        boxSizing: "border-box",
        fontFamily: TERMINAL_MONO_FONT,
        color: POP_PALETTE.cream,
      }}
    >
      {/* 顶栏 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 8,
          marginBottom: 9,
          borderBottom: "1px solid rgba(255, 240, 208, 0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: POP_PALETTE.shoutRed,
              display: "inline-block",
            }}
          />
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: POP_PALETTE.yellow,
              display: "inline-block",
            }}
          />
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: POP_PALETTE.mint,
              display: "inline-block",
            }}
          />
          <span
            style={{
              marginLeft: 6,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "rgba(255, 240, 208, 0.72)",
            }}
          >
            claude-code · safety-guard
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: 5,
            backgroundColor: "rgba(255, 75, 43, 0.18)",
            color: POP_PALETTE.shoutRed,
            letterSpacing: "0.05em",
          }}
        >
          BLOCKED
        </span>
      </div>

      {/* 4 条逐拍刷出并秒拒的命令 */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {REFUSED_COMMANDS.map((item) => {
          const rowIn = smoothStep(sec, item.showSec, item.showSec + 0.11);
          const refused = snapPop(
            linearProg(sec, item.refuseSec, item.refuseSec + 0.16),
          );
          if (rowIn <= 0.01) {
            return (
              <div
                key={item.cmd}
                style={{
                  height: 27,
                  opacity: 0,
                }}
              />
            );
          }

          return (
            <div
              key={item.cmd}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                height: 27,
                padding: "0 9px",
                borderRadius: 6,
                backgroundColor:
                  refused > 0.1
                    ? "rgba(255, 75, 43, 0.12)"
                    : "rgba(255, 240, 208, 0.05)",
                border:
                  refused > 0.1
                    ? "1px solid rgba(255, 75, 43, 0.42)"
                    : "1px solid rgba(255, 240, 208, 0.08)",
                opacity: rowIn,
                transform: `translateY(${(1 - rowIn) * 6}px)`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13.5,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                <span style={{ color: CLAWD_TERRACOTTA }}>&gt;</span>
                <span
                  style={{
                    color:
                      refused > 0.1
                        ? "rgba(255, 240, 208, 0.62)"
                        : POP_PALETTE.cream,
                    textDecoration: refused > 0.4 ? "line-through" : "none",
                    textDecorationColor: POP_PALETTE.shoutRed,
                  }}
                >
                  {item.cmd}
                </span>
              </div>
              {refused > 0.01 && (
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    padding: "2px 7px",
                    borderRadius: 4,
                    backgroundColor: POP_PALETTE.shoutRed,
                    color: POP_PALETTE.cream,
                    whiteSpace: "nowrap",
                    transform: `scale(${refused})`,
                    transformOrigin: "center right",
                  }}
                >
                  ✕ Refused
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* 波普漫画盖章「NOPE!」— 严格遵守双语言分工，贴纸粗描边+硬偏移投影 */}
      {nopePop > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: -30,
            bottom: -24,
            transform: `rotate(-11deg) scale(${nopePop})`,
            transformOrigin: "center center",
            zIndex: 4,
          }}
        >
          <svg
            width={158}
            height={70}
            viewBox="-14 -14 158 70"
            style={{ overflow: "visible" }}
          >
            {/* 短促漫画放射线 */}
            {nopeRaysOpacity > 0.01 && (
              <g
                opacity={nopeRaysOpacity}
                stroke={POP_PALETTE.cream}
                strokeWidth={3.2}
                strokeLinecap="round"
              >
                <line x1={122} y1={-6} x2={136} y2={-16} />
                <line x1={134} y1={14} x2={148} y2={12} />
                <line x1={124} y1={42} x2={136} y2={52} />
                <line x1={-6} y1={-4} x2={-18} y2={-14} />
              </g>
            )}
            {/* 硬偏移投影 */}
            <rect
              x={5}
              y={5}
              width={126}
              height={42}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            {/* 暖奶油外贴纸边 */}
            <rect
              x={-3}
              y={-3}
              width={132}
              height={48}
              rx={12}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.8}
            />
            {/* 朱红印章主体 */}
            <rect
              x={2}
              y={2}
              width={122}
              height={38}
              rx={8}
              fill={POP_PALETTE.shoutRed}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            {/* 禁止图标 ⊘ */}
            <circle
              cx={23}
              cy={21}
              r={9}
              fill="none"
              stroke={POP_PALETTE.cream}
              strokeWidth={3.2}
            />
            <line
              x1={17}
              y1={27}
              x2={29}
              y2={15}
              stroke={POP_PALETTE.cream}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            {/* NOPE! 文字 */}
            <text
              x={76}
              y={27}
              textAnchor="middle"
              fill={POP_PALETTE.cream}
              fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
              fontSize={22}
              fontWeight={900}
              letterSpacing="0.04em"
            >
              NOPE!
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};

/** 扁平极客+官方报道风：L029 CLAUDE'S CONSTITUTION 4层原则卡（背面） */
const ConstitutionCard: React.FC<{ sec: number }> = ({ sec }) => {
  const badgePop = snapPop(
    linearProg(sec, L029_HIGHLIGHT_SEC, L029_HIGHLIGHT_SEC + 0.22),
  );
  const starOpacity =
    sec >= L029_HIGHLIGHT_SEC && sec <= L029_HIGHLIGHT_SEC + 0.38
      ? 1 - smoothStep(sec, L029_HIGHLIGHT_SEC + 0.14, L029_HIGHLIGHT_SEC + 0.38)
      : 0;

  return (
    <div
      style={{
        position: "relative",
        width: 526,
        backgroundColor: "#171327",
        border: `2.5px solid ${POP_PALETTE.yellow}`,
        borderRadius: 12,
        padding: "12px 16px 14px",
        boxSizing: "border-box",
        fontFamily: TERMINAL_MONO_FONT,
        color: POP_PALETTE.cream,
      }}
    >
      {/* 顶栏：官方文献标题 + 报道来源标签 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 6,
          marginBottom: 8,
          borderBottom: "1px solid rgba(255, 200, 61, 0.28)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span
            style={{
              fontSize: 15,
              fontWeight: 900,
              letterSpacing: "0.06em",
              color: POP_PALETTE.yellow,
            }}
          >
            CLAUDE&apos;S CONSTITUTION
          </span>
          <span
            style={{
              fontSize: 10.5,
              color: "rgba(255, 240, 208, 0.72)",
              letterSpacing: "0.02em",
            }}
          >
            Conscientious Objector · Refuse harmful directives
          </span>
        </div>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 800,
            padding: "3px 8px",
            borderRadius: 5,
            backgroundColor: "rgba(216, 119, 87, 0.22)",
            border: `1px solid ${CLAWD_TERRACOTTA}`,
            color: POP_PALETTE.cream,
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          Anthropic · Official
        </span>
      </div>

      {/* 4 层价值优先级条：按鼓点依次亮起 */}
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {CONSTITUTION_TIERS.map((tier) => {
          const lit = smoothStep(sec, tier.hitSec - 0.04, tier.hitSec + 0.12);
          const pop = snapPop(
            linearProg(sec, tier.hitSec, tier.hitSec + 0.18),
          );
          const barW = interpolate(lit, [0, 1], [18, 100], CLAMP);

          return (
            <div
              key={tier.rank}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 26,
                padding: "0 10px",
                borderRadius: 6,
                backgroundColor:
                  lit > 0.15
                    ? "rgba(255, 240, 208, 0.07)"
                    : "rgba(255, 240, 208, 0.025)",
                borderLeft: `4px solid ${lit > 0.1 ? tier.color : "rgba(255,240,208,0.18)"}`,
                opacity: 0.35 + 0.65 * lit,
                transform: `scale(${0.98 + 0.02 * clamp01(pop)})`,
                transformOrigin: "left center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 900,
                    color: tier.color,
                  }}
                >
                  {tier.rank}
                </span>
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 800,
                    color: POP_PALETTE.cream,
                  }}
                >
                  {tier.label}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontSize: 10.5,
                    color: "rgba(255, 240, 208, 0.66)",
                  }}
                >
                  {tier.tag}
                </span>
                <div
                  style={{
                    width: 44,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: "rgba(255, 240, 208, 0.12)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${barW}%`,
                      height: "100%",
                      backgroundColor: tier.color,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 波普漫画贴纸徽章「PRINCIPLES ✓」 */}
      {badgePop > 0.01 && (
        <div
          style={{
            position: "absolute",
            right: -34,
            bottom: -30,
            transform: `rotate(6deg) scale(${badgePop})`,
            transformOrigin: "center center",
            zIndex: 4,
          }}
        >
          <svg
            width={186}
            height={54}
            viewBox="-8 -8 186 54"
            style={{ overflow: "visible" }}
          >
            <rect
              x={4}
              y={4}
              width={168}
              height={38}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-2}
              y={-2}
              width={172}
              height={42}
              rx={11}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.4}
            />
            <rect
              x={2}
              y={2}
              width={164}
              height={34}
              rx={8}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
            />
            <text
              x={84}
              y={24.5}
              textAnchor="middle"
              fill={POP_PALETTE.ink}
              fontFamily="'Fredoka', 'Arial Rounded MT Bold', 'Segoe UI', sans-serif"
              fontSize={18}
              fontWeight={900}
              letterSpacing="0.04em"
            >
              PRINCIPLES ✓
            </text>
          </svg>
        </div>
      )}

      {/* 重拍四角星芒点缀 */}
      {starOpacity > 0.01 && (
        <svg
          width={560}
          height={230}
          viewBox="0 0 560 230"
          style={{
            position: "absolute",
            left: -17,
            top: -16,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          <PopStar4
            cx={10}
            cy={12}
            r={15}
            fill={POP_PALETTE.yellow}
            opacity={starOpacity}
          />
          <PopStar4
            cx={548}
            cy={22}
            r={13}
            fill={POP_PALETTE.mint}
            opacity={starOpacity}
          />
        </svg>
      )}
    </div>
  );
};

export const Verse2PrinciplesPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
}> = ({ sec }) => {
  if (sec < L028_PRINCIPLES_START_SEC - 0.05 || sec > L029_PRINCIPLES_END_SEC + 0.08) {
    return null;
  }

  // 入场弹性展开 & 句尾干脆向上收起
  const enterPop = snapPop(linearProg(sec, 108.12, 108.34));
  const exitProgress = smoothStep(
    sec,
    L029_PRINCIPLES_END_SEC - 0.2,
    L029_PRINCIPLES_END_SEC,
  );
  const visibility = enterPop * (1 - exitProgress);
  if (visibility <= 0.01) return null;

  // L028 → L029 原地 Y 轴 180° 利落翻转（0.24s 完成）
  const flipT = smoothStep(sec, L029_FLIP_SEC, L029_FLIP_SEC + 0.24);
  const showBack = flipT >= 0.5;
  const rotY = showBack
    ? interpolate(flipT, [0.5, 1], [-90, 0], CLAMP)
    : interpolate(flipT, [0, 0.5], [0, 90], CLAMP);

  // 翻转中点略微放大一点制造弹性立体感
  const flipScale = 1 + Math.sin(flipT * Math.PI) * 0.04;
  const translateY = interpolate(exitProgress, [0, 1], [0, -28], CLAMP);

  // L029 112.115s 重拍，大 Clawd 头顶两侧两颗轻巧四角星芒
  const clawdStarOpacity =
    sec >= L029_HIGHLIGHT_SEC && sec <= L029_HIGHLIGHT_SEC + 0.34
      ? 1 - smoothStep(sec, L029_HIGHLIGHT_SEC + 0.12, L029_HIGHLIGHT_SEC + 0.34)
      : 0;

  return (
    <AbsoluteFill style={{ zIndex: 7, pointerEvents: "none" }}>
      {/* 上方中央卡片容器：宽 526px，位于两侧小 Clawd（±340px）正中，贴近大 Clawd 头顶上方形成紧凑视觉中心 */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 120,
          transform: `translateX(-50%) translateY(${translateY}px) perspective(980px) rotateY(${rotY}deg) scale(${visibility * flipScale})`,
          transformOrigin: "center center",
          opacity: clamp01(visibility * 1.4),
        }}
      >
        {showBack ? (
          <ConstitutionCard sec={sec} />
        ) : (
          <RefusalTerminalCard sec={sec} />
        )}
      </div>

      {/* L029 重拍角色头顶星芒 */}
      {clawdStarOpacity > 0.01 && (
        <svg
          width={1280}
          height={720}
          viewBox="0 0 1280 720"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <PopStar4
            cx={506}
            cy={356}
            r={15}
            fill={POP_PALETTE.yellow}
            opacity={clawdStarOpacity}
          />
          <PopStar4
            cx={774}
            cy={346}
            r={17}
            fill={POP_PALETTE.mint}
            opacity={clawdStarOpacity}
          />
        </svg>
      )}
    </AbsoluteFill>
  );
};
