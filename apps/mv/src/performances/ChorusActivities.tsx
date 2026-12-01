import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { resolveClawdPose } from "../animation/clawd/blend";
import { clamp01, smoothStep } from "../animation/clawd/motion-style";
import { Clawd } from "../components/clawd/Clawd";
import type { ClawdPose } from "../components/clawd/types";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../styles/palette";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import { MINI_CLAWD_BOTTOM, MINI_CLAWD_WIDTH } from "./ChorusCowork";
import type { ClawdActorState, ClawdStagePlacement } from "./types";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MONO_FONT =
  '"Cascadia Mono", "JetBrains Mono", Consolas, "Yu Gothic UI", "Microsoft YaHei", monospace';

/**
 * L019（Did you know I can do anything?，73.975s–76.510s）&
 * L020（Just witness this impressive list of my activities:，76.521s–80.980s）
 *
 * 采用方案 2（极客终端风）并强化双 Clawd 视线、指向手势与肢体朝向追随：
 * - L019：右侧弹出 Claude Code `/` 斜杠命令补全菜单，两个 Clawd 眼神与轻微点头逐行向下追随 6 条命令，
 *   停在 `/anything` 时齐刷刷指向右下并切笑眼得意亮相；
 * - L020：切换 `cat ./activities.md` 后，卡拍逐条亮出：
 *   - `[01] Business`（77.349s）：两大一小抬头望向右上方，右爪斜指右上 + 利落小跳；
 *   - `[02] Dancing`（78.471s）：视线与指向平移至右中，顺势带出轻快扭身双臂摆动舞感；
 *   - `[03] Throwing a party...`（79.592s）：视线落向右下方，随即双爪高举弹性欢呼；
 * - 句尾收起面板，双 Clawd 视线与身姿回正迎接 L021 Business!。
 */
export const L019_START_SEC = 73.975;
/** L019 军鼓+鼓掌重拍（"anything!"） */
export const L019_PEAK_SEC = 75.106;
export const L019_END_SEC = 76.51;
export const L020_START_SEC = 76.521;
/** L020 列表逐条点亮拍点（军鼓+鼓掌） */
export const L020_ITEM_1_SEC = 77.349;
export const L020_ITEM_2_SEC = 78.471;
export const L020_ITEM_3_SEC = 79.592;
export const L020_EXIT_START_SEC = 80.68;
export const L020_EXIT_END_SEC = 80.98;
export const L020_END_SEC = 80.98;

const MINI_HOME_X = -268;

function pulseSin(sec: number, start: number, dur: number): number {
  if (sec < start || sec > start + dur) return 0;
  return Math.sin(((sec - start) / dur) * Math.PI);
}

/** 共享的舞台偏左让位进度（L019 滑向左让位给右侧命令面板，L020 句尾保持偏左无缝交接 L021 售货机与踢钨块回正） */
function getShiftLeftT(sec: number): number {
  return smoothStep(sec, L019_START_SEC + 0.08, L019_START_SEC + 0.34);
}

/** L019 斜杠命令当前扫描到的行号（0..5，1:16 / 76.00s 精准选到 /anything） */
function getActiveSlashCmdIdx(sec: number): number {
  if (sec < 74.68) return 0;
  if (sec < 75.01) return 1;
  if (sec < 75.34) return 2;
  if (sec < 75.67) return 3;
  if (sec < 76.0) return 4;
  return 5;
}

/**
 * 统一解析右侧面板当前视觉焦点的垂直高度（以主角/小 Clawd 的视线 lookY 与指向手臂高度为输出），
 * 让两个 Clawd 的眼神、身体倾角、指向手臂严格追随 `/` 菜单下扫与 Business / Dancing / Party 逐项切换。
 */
function resolvePanelFocus(sec: number) {
  const exitT = smoothStep(sec, L020_EXIT_START_SEC, L020_EXIT_END_SEC);

  // L019 斜杠命令阶梯扫描（开始时间不变，拉匀速度至 76.00s 精准停在 /anything）
  const slashProgress = interpolate(
    sec,
    [74.35, 74.68, 75.01, 75.34, 75.67, 76.0, 76.16],
    [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.0],
    CLAMP,
  );
  const inList = smoothStep(sec, L020_START_SEC + 0.18, L020_START_SEC + 0.36);

  // L020 三项切换：Business（右上）-> Dancing（右中）-> Party（右下）
  const item1W =
    smoothStep(sec, L020_ITEM_1_SEC - 0.06, L020_ITEM_1_SEC + 0.08) *
    (1 - smoothStep(sec, L020_ITEM_2_SEC - 0.08, L020_ITEM_2_SEC + 0.06));
  const item2W =
    smoothStep(sec, L020_ITEM_2_SEC - 0.06, L020_ITEM_2_SEC + 0.08) *
    (1 - smoothStep(sec, L020_ITEM_3_SEC - 0.08, L020_ITEM_3_SEC + 0.06));
  const item3W =
    smoothStep(sec, L020_ITEM_3_SEC - 0.06, L020_ITEM_3_SEC + 0.08) *
    (1 - exitT);

  // L019 视线 Y：从顶部 /code (-0.54 明显仰视) 顺着扫到底部 /anything (+0.22 明显低头看)
  const slashLookY = interpolate(slashProgress, [0, 1], [-0.54, 0.22], CLAMP);
  // L020 视线 Y：进入列表先看顶栏 (-0.52)，再依次锁定 Business (-0.48 仰视) -> Dancing (-0.08 平视) -> Party (+0.32 俯视)
  const listLookY =
    -0.52 * (1 - clamp01(item1W + item2W + item3W)) +
    -0.48 * item1W +
    -0.08 * item2W +
    0.32 * item3W;

  const lookY =
    (slashLookY * (1 - inList) + listLookY * inList) * (1 - exitT);

  // 身体仰俯角（站在左侧看右侧屏幕：看高处应微微后仰负角度，看低处应微微前倾正角度！）
  const slashTilt = interpolate(slashProgress, [0, 1], [-6.2, 4.2], CLAMP);
  const listTilt =
    -5.8 * (1 - clamp01(item1W + item2W + item3W)) +
    -6.2 * item1W +
    0.0 * item2W +
    4.6 * item3W;
  const focusTilt =
    (slashTilt * (1 - inList) + listTilt * inList) * (1 - exitT);

  // 右侧爪（靠近面板的手臂）指向高度偏移：负值越举高，正值越放低
  // Business 高举斜指右上 (-2.15) -> Dancing 平指右中 (-0.75) -> Party 指向右下 (+0.35) 再转双爪高举欢呼
  const slashArmY = interpolate(slashProgress, [0, 1], [-1.95, 0.2], CLAMP);
  const listArmY =
    -1.6 * (1 - clamp01(item1W + item2W + item3W)) +
    -2.15 * item1W +
    -0.75 * item2W +
    0.35 * item3W;
  const pointArmY =
    (slashArmY * (1 - inList) + listArmY * inList) * (1 - exitT);

  // Dancing 阶段专属轻快扭身舞动波形
  const danceWave = Math.sin((sec - L020_ITEM_2_SEC) * Math.PI * 5.6) * item2W;
  // Party 阶段先用黑豆眼看清并指向右下 [03] 约 0.34s，再转为笑眼双爪高举欢呼
  const partyCheer =
    smoothStep(sec, L020_ITEM_3_SEC + 0.34, L020_ITEM_3_SEC + 0.48) *
    (1 - exitT);

  return {
    item1W,
    item2W,
    item3W,
    lookY,
    focusTilt,
    pointArmY,
    danceWave,
    partyCheer,
    exitT,
  };
}

/**
 * L019–L020 主角舞台定位：
 * 偏左让位，且在 `/anything`、Business、Dancing、Party 每次切换瞬间给予轻快弹性小跳与轻微前倾位移。
 */
export function resolveChorusActivitiesPlacement(
  sec: number,
): ClawdStagePlacement {
  const shiftLeftT = getShiftLeftT(sec);
  const { item1W, item2W, item3W, danceWave } = resolvePanelFocus(sec);

  // 介绍三项时微微朝右侧面板靠拢一点点，Dancing 期间加一点左右俏皮滑步
  const leanTowardPanel = (item1W * 12 + item2W * 16 + item3W * 10) + danceWave * 7;
  const x = -118 * shiftLeftT + leanTowardPanel;

  const y =
    -16 * pulseSin(sec, L019_PEAK_SEC, 0.18) -
    15 * pulseSin(sec, L020_ITEM_1_SEC, 0.17) -
    14 * pulseSin(sec, L020_ITEM_2_SEC, 0.17) -
    22 * pulseSin(sec, L020_ITEM_3_SEC, 0.2);

  return {
    x,
    y,
    scale: 1,
    rotateDeg: 0,
    opacity: 1,
    zIndex: 5,
  };
}

/**
 * L019–L020 主角姿态、眼神与指向手势编排
 */
export function resolveChorusActivitiesActor(
  sec: number,
  rhythm: ClawdRhythmMotion | undefined,
  base: ClawdActorState,
): ClawdActorState {
  const idle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const {
    item1W,
    item2W,
    item3W,
    lookY,
    focusTilt,
    pointArmY,
    danceWave,
    partyCheer,
    exitT,
  } = resolvePanelFocus(sec);

  const panelActive =
    smoothStep(sec, L019_START_SEC + 0.22, L019_START_SEC + 0.42) * (1 - exitT);
  const anythingLock =
    smoothStep(sec, 76.0, 76.14) *
    (1 - smoothStep(sec, L019_END_SEC - 0.1, L019_END_SEC));

  // 每次条目切换的极短促弹性 squash & stretch（增强节奏感）
  const hitPulse =
    pulseSin(sec, L020_ITEM_1_SEC, 0.14) +
    pulseSin(sec, L020_ITEM_2_SEC, 0.14) +
    pulseSin(sec, L020_ITEM_3_SEC, 0.16);

  // 身体朝向：看高处仰身后倾(-)，看中段平直摆动，看低处微前倾(+)，Party 欢呼时回正
  const dirTilt =
    focusTilt * (1 - partyCheer) + danceWave * 5.2;

  // 画面左侧爪（角色右手）：平时自然配合平衡，Dancing 时交替摆动，Party 时高举欢呼
  const leftArmExtend =
    idle.leftArmExtend +
    0.22 * anythingLock +
    0.28 * item2W +
    0.36 * partyCheer;
  const leftArmOffsetY =
    idle.leftArmOffsetY -
    0.65 * anythingLock -
    0.65 * item2W +
    danceWave * 0.55 -
    1.55 * partyCheer;

  // 画面右侧爪（角色左手，面向右侧面板）：明确抬起指向当前亮起的条目高度，Party 欢呼时双爪高举
  const rightArmExtend =
    idle.rightArmExtend +
    0.55 * panelActive +
    0.18 * (item1W + item2W + item3W);
  const rightArmOffsetY =
    idle.rightArmOffsetY +
    pointArmY * panelActive * (1 - partyCheer) -
    1.55 * partyCheer -
    danceWave * 0.55;

  const pose: ClawdPose = {
    ...idle,
    torsoTiltDeg: idle.torsoTiltDeg * (1 - panelActive * 0.5) + dirTilt,
    scaleX: 1 - hitPulse * 0.06,
    scaleY: 1 / (1 - hitPulse * 0.06),
    leftArmExtend,
    leftArmOffsetY,
    rightArmExtend,
    rightArmOffsetY,
  };

  const lookX =
    interpolate(
      sec,
      [L019_START_SEC, L019_START_SEC + 0.24, L020_EXIT_START_SEC, L020_EXIT_END_SEC],
      [0, 0.62, 0.62, 0],
      CLAMP,
    );

  // 保持黑豆眼让观众清晰看见眼神逐项追随！仅在 /anything 尾声（76.14s 起）与 Party 欢呼期切 ^ ^ 笑眼
  const isHappy =
    (sec >= 76.14 && sec < L019_END_SEC) ||
    (sec >= L020_ITEM_3_SEC + 0.38 && sec < L020_EXIT_START_SEC);

  return {
    ...base,
    action: "idle",
    eyes: isHappy ? "happy" : "normal",
    lookOffset: { x: lookX, y: lookY },
    pose,
  };
}

/**
 * 右侧扁平极客终端面板（L019 `/` 斜杠命令补全菜单 → L020 `cat ./activities.md` 活动清单）
 */
const SlashActivitiesPanel: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < L019_START_SEC + 0.16 || sec > L020_EXIT_END_SEC + 0.04) {
    return null;
  }

  const enterT = smoothStep(sec, L019_START_SEC + 0.18, L019_START_SEC + 0.36);
  const exitT = smoothStep(sec, L020_EXIT_START_SEC, L020_EXIT_END_SEC);
  const panelScale =
    interpolate(enterT, [0, 0.72, 1], [0.9, 1.02, 1], CLAMP) *
    (1 - exitT * 0.1);
  const panelX = 720 + interpolate(enterT, [0, 1], [36, 0], CLAMP) + exitT * 60;
  const panelY = 128;
  const panelW = 436;
  const panelH = 354;
  const opacity = clamp01(enterT * 2.2) * (1 - exitT);

  const isListMode = sec >= L020_START_SEC + 0.24;

  const slashCommands = [
    { cmd: "/code", desc: "Write & ship full-stack apps" },
    { cmd: "/write", desc: "Draft docs, lyrics & stories" },
    { cmd: "/music", desc: "Compose chords & synth loops" },
    { cmd: "/math", desc: "Prove ζ(s)=0 · Lean ✓" },
    { cmd: "/design", desc: "Craft UI & vector graphics" },
    { cmd: "/anything", desc: "Do literally everything", special: true },
  ];

  const activeCmdIdx = getActiveSlashCmdIdx(sec);

  const activityRows = [
    {
      idx: "01",
      title: "Business",
      tag: "ready",
      tagColor: POP_PALETTE.lime,
      at: L020_ITEM_1_SEC,
    },
    {
      idx: "02",
      title: "Dancing",
      tag: "groovy",
      tagColor: POP_PALETTE.yellow,
      at: L020_ITEM_2_SEC,
    },
    {
      idx: "03",
      title: "Throwing a party...",
      tag: "with you!",
      tagColor: POP_PALETTE.pink,
      at: L020_ITEM_3_SEC,
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: panelX,
        top: panelY,
        width: panelW,
        height: panelH,
        transform: `scale(${panelScale})`,
        transformOrigin: "top center",
        opacity,
        zIndex: 8,
        pointerEvents: "none",
        backgroundColor: "#11131B",
        border: "1.5px solid rgba(148, 163, 184, 0.3)",
        borderRadius: 10,
        fontFamily: MONO_FONT,
        color: "#E2E8F0",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* 扁平顶栏（遵循终端语言规范，无窗口圆点或发光） */}
      <div
        style={{
          height: 36,
          padding: "0 14px",
          backgroundColor: "#181B26",
          borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          color: "#94A3B8",
        }}
      >
        <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>
          {isListMode ? "claude — activities.md" : "claude — commands"}
        </span>
        <span style={{ fontSize: 12, color: POP_PALETTE.mint }}>
          {isListMode ? "3 items" : "6 matches"}
        </span>
      </div>

      {/* 输入命令提示行 */}
      <div
        style={{
          padding: "10px 14px",
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          backgroundColor: "#0D0F16",
          fontSize: 15,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ color: CLAWD_TERRACOTTA, fontWeight: 700 }}>&gt;</span>
        <span style={{ color: "#F8FAFC" }}>
          {isListMode ? "cat ./activities.md" : "/"}
        </span>
        {!isListMode && (
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 16,
              backgroundColor: CLAWD_TERRACOTTA,
              opacity: Math.floor(sec * 4) % 2 === 0 ? 1 : 0.2,
            }}
          />
        )}
      </div>

      {!isListMode ? (
        <div
          style={{
            padding: "8px 10px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            flex: 1,
          }}
        >
          {slashCommands.map((c, idx) => {
            const selected = idx === activeCmdIdx;
            return (
              <div
                key={c.cmd}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "6px 10px",
                  borderRadius: 6,
                  backgroundColor: selected
                    ? c.special
                      ? "rgba(216, 119, 87, 0.24)"
                      : "rgba(62, 214, 197, 0.14)"
                    : "transparent",
                  border: selected
                    ? `1px solid ${c.special ? CLAWD_TERRACOTTA : POP_PALETTE.mint}`
                    : "1px solid transparent",
                  fontSize: 14,
                }}
              >
                <span
                  style={{
                    color: selected
                      ? c.special
                        ? CLAWD_TERRACOTTA
                        : POP_PALETTE.mint
                      : "#CBD5E1",
                    fontWeight: selected ? 700 : 500,
                  }}
                >
                  {c.cmd}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: selected ? "#F8FAFC" : "#64748B",
                  }}
                >
                  {c.desc}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            flex: 1,
          }}
        >
          <div style={{ fontSize: 13, color: "#94A3B8" }}>
            # impressive list of my activities
          </div>
          {activityRows.map((row) => {
            const active = sec >= row.at;
            const rowIn = active ? smoothStep(sec, row.at, row.at + 0.14) : 0;
            return (
              <div
                key={row.idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: 6,
                  backgroundColor: active
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.015)",
                  borderLeft: `3px solid ${active ? row.tagColor : "#334155"}`,
                  opacity: active ? 0.3 + 0.7 * rowIn : 0.28,
                  transform: `translateX(${active ? (1 - rowIn) * 14 : 10}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      color: row.tagColor,
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    [{row.idx}]
                  </span>
                  <span
                    style={{ color: "#F8FAFC", fontSize: 18, fontWeight: 700 }}
                  >
                    {row.title}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#0B0C12",
                    backgroundColor: row.tagColor,
                    padding: "2px 8px",
                    borderRadius: 4,
                    opacity: active ? 1 : 0,
                  }}
                >
                  {row.tag}
                </span>
              </div>
            );
          })}
          <div
            style={{
              marginTop: "auto",
              fontSize: 12,
              color: "#64748B",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>status: ready</span>
            <span style={{ color: POP_PALETTE.lime }}>0 limits</span>
          </div>
        </div>
      )}
    </div>
  );
};

export interface ChorusActivitiesPerformanceProps {
  sec: number;
  rhythm?: ClawdRhythmMotion;
}

/**
 * L019–L020 协同演出层（同时无缝接管 sec >= L019_START_SEC 的第 1 个小 Clawd Agent 跨段留驻）
 */
export const ChorusActivitiesPerformance: React.FC<
  ChorusActivitiesPerformanceProps
> = ({ sec, rhythm }) => {
  if (sec < L019_START_SEC || sec >= L020_END_SEC) return null;

  const shiftLeftT = getShiftLeftT(sec);
  const {
    item1W,
    item2W,
    item3W,
    lookY,
    focusTilt,
    pointArmY,
    danceWave,
    partyCheer,
    exitT,
  } = resolvePanelFocus(sec);

  const panelActive =
    smoothStep(sec, L019_START_SEC + 0.22, L019_START_SEC + 0.42) * (1 - exitT);

  // 小 Clawd 也跟着条目切换产生微靠拢 + Dancing 滑步 + 分拍弹性小跳
  const miniX = MINI_HOME_X - 64 * shiftLeftT + danceWave * 8;
  const miniHop =
    -15 * pulseSin(sec, L019_PEAK_SEC, 0.17) -
    14 * pulseSin(sec, 75.667, 0.15) -
    16 * pulseSin(sec, L020_ITEM_1_SEC, 0.16) -
    16 * pulseSin(sec, L020_ITEM_2_SEC, 0.16) -
    22 * pulseSin(sec, L020_ITEM_3_SEC, 0.19);

  const miniIdle = resolveClawdPose({ action: "idle", rhythm, timeSec: sec });
  const miniDanceSway = (rhythm?.sway ?? Math.sin(sec * Math.PI * 3.5)) * 3.8;
  const miniDanceBounce = (rhythm?.pulse ?? 0) * 0.36;

  // 小 Clawd 仰俯倾角与指向手势同步追随（Business 仰头后靠高指 -> Dancing 欢快扭摆 -> Party 俯看右下再双爪高举）
  const miniDirTilt =
    focusTilt * 1.15 * (1 - partyCheer) + danceWave * 7.2;

  const miniPose: ClawdPose = {
    ...miniIdle,
    bodyOffsetX: miniIdle.bodyOffsetX + miniDanceSway * 0.18,
    bodyOffsetY: miniIdle.bodyOffsetY + miniDanceBounce,
    torsoTiltDeg:
      miniIdle.torsoTiltDeg * 0.5 + miniDanceSway * 0.7 + miniDirTilt,
    // 画面左侧爪：Dancing 交替摆动，Party 高举欢呼
    leftArmExtend:
      miniIdle.leftArmExtend + 0.25 * item2W + 0.38 * partyCheer,
    leftArmOffsetY:
      miniIdle.leftArmOffsetY -
      0.55 * item2W +
      danceWave * 0.65 -
      1.55 * partyCheer,
    // 画面右侧爪（朝向右侧面板）：主动指向当前亮起的条目高度，Party 欢呼时高举
    rightArmExtend:
      miniIdle.rightArmExtend +
      0.52 * panelActive +
      0.18 * (item1W + item2W + item3W),
    rightArmOffsetY:
      miniIdle.rightArmOffsetY +
      pointArmY * 0.95 * panelActive * (1 - partyCheer) -
      1.55 * partyCheer -
      danceWave * 0.65,
  };

  // 小 Clawd 个子更矮，看同一右侧面板条目时视线仰角略高于主角 (-0.08)
  const miniLookX = interpolate(
    sec,
    [L019_START_SEC, L019_START_SEC + 0.24, L020_EXIT_START_SEC, L020_EXIT_END_SEC],
    [0.24, 0.65, 0.65, 0.24],
    CLAMP,
  );
  const miniLookY = (lookY - 0.08 * panelActive) * (1 - exitT);

  // 同样保持黑豆眼让视线追随一目了然，仅在 /anything 尾声（76.14s 起）与 Party 欢呼时切笑眼
  const miniHappy =
    (sec >= 76.14 && sec < L019_END_SEC) ||
    (sec >= L020_ITEM_3_SEC + 0.38 && sec < L020_EXIT_START_SEC);

  return (
    <>
      <SlashActivitiesPanel sec={sec} />

      {/* 第 1 个小 Clawd Agent（无缝接管 L018 留驻，视线与指向手势严格追随右侧命令与活动清单） */}
      <AbsoluteFill style={{ zIndex: 5, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: MINI_CLAWD_BOTTOM,
            transform: `translateX(-50%) translateX(${miniX}px) translateY(${miniHop}px)`,
            transformOrigin: "bottom center",
          }}
        >
          <Clawd
            width={MINI_CLAWD_WIDTH}
            pose={miniPose}
            action="idle"
            actionProgress={0}
            eyes={miniHappy ? "happy" : "normal"}
            mouth="none"
            outfit="none"
            prop="none"
            agentBadge
            agentHat="beret"
            lookOffset={{ x: miniLookX, y: miniLookY }}
            rhythm={rhythm}
          />
        </div>
      </AbsoluteFill>
    </>
  );
};
