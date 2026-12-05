import React from "react";
import { Img, getStaticFiles, interpolate, staticFile } from "remotion";
import {
  CLAMP,
  clamp01,
  linearProg,
  smoothStep,
  snapPop,
} from "../../animation/clawd/motion-style";
import {
  CLAWD_TERRACOTTA,
  POP_PALETTE,
  TERMINAL_MONO_FONT,
} from "../../styles/palette";
import {
  LEVENT_AVATAR_PATH,
  S004_CASE_IN,
  S004_CASE_SETTLE,
  S004_CHIP1_TOSS,
  S004_CHIP2_TOSS,
  S005_CHIP3_TOSS,
  S005_CHIP4_TOSS,
  S005_FIX_19,
  S005_FLIP_SIZE_PAGE,
  S005_JAM_HIT,
  S005_SNAP_184756,
  S006_LEFT_HANDOFF,
  S006_LEFT_TEAR,
  S006_LEFT_WALK_START,
  S006_START,
  S007_END,
  S007_RIGHT_HANDOFF,
  S007_RIGHT_TEAR,
  S007_RIGHT_WALK_START,
  S009_LEVENT_PING,
  S010_END,
  S010_HINT_OPEN,
  S015_CHK_KERNELS,
  S015_EXIT_START,
  S015_QED_STAMP,
  STAIR_GROUND_Y,
} from "./timeline";

const COMIC_FONT =
  "'Fredoka', 'Arial Rounded MT Bold', 'Nunito', 'Microsoft YaHei', sans-serif";

function hasPrivateLeventAvatar(): boolean {
  try {
    return getStaticFiles().some(
      (f) => f.name.replace(/\\/g, "/") === LEVENT_AVATAR_PATH,
    );
  } catch {
    return false;
  }
}

const LeventAvatarCircle: React.FC<{ size: number; useImage: boolean }> = ({
  size,
  useImage,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      overflow: "hidden",
      border: `2.5px solid ${POP_PALETTE.cream}`,
      backgroundColor: "#241D35",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {useImage ? (
      <Img
        src={staticFile(LEVENT_AVATAR_PATH)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    ) : (
      <svg width={size} height={size} viewBox="0 0 48 48">
        <rect width={48} height={48} fill="#2A223D" />
        <circle cx={24} cy={20} r={9} fill={POP_PALETTE.cream} />
        <path
          d="M 10 46 C 10 34, 38 34, 38 46 Z"
          fill={POP_PALETTE.mint}
        />
      </svg>
    )}
  </div>
);

/**
 * V05：左上角 Levent 终端（像素级无缝承接 Chorus2Riemann 的 left:212, top:22, width:572, scale:0.64）
 * - L039–L044 前半：静默悬置，保持已提交的 /goal Prove the Riemann Hypothesis (RH)
 * - L044 句尾：亮起一条轻微的新消息提示点
 * - L045：下方平滑展开一条拟写研究提示（gain vs. size cost · try balancing length），不发答案
 * - L050 验证通过：边框变青柠绿、Levent 头像小幅回应 `✓ nice!` 并在收尾丝滑退出
 */
export const V05LeventCornerTerminal: React.FC<{
  sec: number;
  showZh?: boolean;
}> = ({ sec, showZh = false }) => {
  const useImg = hasPrivateLeventAvatar();

  const exitOut = smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.42);
  if (exitOut >= 0.99) return null;

  const pingOn = sec >= S009_LEVENT_PING && sec < S010_END + 0.2;
  const hintOpen =
    sec >= S010_HINT_OPEN && sec <= S010_END + 0.35
      ? smoothStep(sec, S010_HINT_OPEN, S010_HINT_OPEN + 0.24) *
        (1 - smoothStep(sec, S010_END - 0.15, S010_END + 0.35))
      : 0;

  // 与 Q.E.D. (169.18s) 同步变绿、同步展开证毕消息，并在头像旁弹出手绘波普大拇指点赞！
  const isSolved = sec >= S015_QED_STAMP;
  const cheerPop =
    sec >= S015_QED_STAMP
      ? snapPop(linearProg(sec, S015_QED_STAMP, S015_QED_STAMP + 0.2), 0.18)
      : 0;
  const cheerExpand = smoothStep(sec, S015_QED_STAMP, S015_QED_STAMP + 0.22);
  // 期待最强阶段（166.4s → 169.18s），连 Levent 的头像也跟着紧张微颤！
  const avatarTension =
    sec >= 166.4 && sec < S015_QED_STAMP
      ? smoothStep(sec, 166.4, S015_CHK_KERNELS)
      : 0;
  const avatarTremorX = Math.sin(sec * 50) * 1.45 * avatarTension;
  const avatarTremorY = Math.cos(sec * 46) * 0.85 * avatarTension;

  const borderColor = isSolved
    ? POP_PALETTE.lime
    : pingOn
      ? POP_PALETTE.yellow
      : POP_PALETTE.shoutRed;

  // D049：中段终端收成左上角小头像胶囊，只在 L044 句尾提示–L045 展开；Q.E.D. 后由头像冒出漫画气泡回应
  const collapseA =
    smoothStep(sec, S006_START + 0.2, S006_START + 0.5) *
    (1 - smoothStep(sec, S009_LEVENT_PING - 0.3, S009_LEVENT_PING - 0.02));
  const collapseB = smoothStep(sec, S010_END + 0.4, S010_END + 0.7);
  const collapsed = Math.max(collapseA, collapseB);
  const replyAt = S015_QED_STAMP + 0.45;
  const replyPop =
    sec >= replyAt ? snapPop(linearProg(sec, replyAt, replyAt + 0.22), 0.18) : 0;

  return (
    <>
    {collapsed > 0.01 && (
      <div
        style={{
          position: "absolute",
          left: 28,
          top: 18 - exitOut * 30,
          display: "flex",
          alignItems: "center",
          gap: 8,
          opacity: collapsed * (1 - exitOut),
          transform: `scale(${0.9 + 0.1 * collapsed})`,
          transformOrigin: "left top",
          zIndex: 8,
          pointerEvents: "none",
          fontFamily: TERMINAL_MONO_FONT,
        }}
      >
        <LeventAvatarCircle size={38} useImage={useImg} />
        <div
          style={{
            padding: "4px 9px",
            borderRadius: 7,
            backgroundColor: "#141122",
            border: `1.6px solid ${isSolved ? POP_PALETTE.lime : POP_PALETTE.shoutRed}`,
            fontSize: 11.5,
            fontWeight: 800,
            color: isSolved ? POP_PALETTE.lime : POP_PALETTE.cream,
            whiteSpace: "nowrap",
          }}
        >
          {isSolved ? "✓ /goal RH" : "/goal RH"}
        </div>
        {/* Q.E.D. 后一拍：Levent 的漫画回应气泡（带 > 提示符）+ 大拇指贴纸 */}
        {replyPop > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: 6,
              top: 52,
              transform: `scale(${replyPop})`,
              transformOrigin: "16px 0px",
            }}
          >
            <svg width={250} height={70} viewBox="0 0 250 70" style={{ overflow: "visible" }}>
              <path
                d="M 22 10 L 14 -6 L 36 10 Z"
                fill={POP_PALETTE.ink}
                transform="translate(5, 5)"
              />
              <rect x={5} y={15} width={226} height={48} rx={14} fill={POP_PALETTE.ink} />
              <path d="M 22 12 L 14 -6 L 38 12 Z" fill={POP_PALETTE.cream} stroke={POP_PALETTE.ink} strokeWidth={3.4} strokeLinejoin="round" />
              <rect x={0} y={10} width={226} height={48} rx={14} fill={POP_PALETTE.cream} stroke={POP_PALETTE.ink} strokeWidth={3.6} />
              <rect x={14} y={11.8} width={30} height={4} fill={POP_PALETTE.cream} />
              <text x={16} y={40} fontFamily={TERMINAL_MONO_FONT} fontSize={15} fontWeight={900}>
                <tspan fill={CLAWD_TERRACOTTA}>&gt; </tspan>
                <tspan fill={POP_PALETTE.ink}>verified. nice!</tspan>
              </text>
              <g transform={`translate(214, 14) rotate(${10 - replyPop * 4}) scale(${replyPop})`}>
                <circle cx={1.5} cy={1.5} r={15} fill={POP_PALETTE.ink} />
                <circle cx={0} cy={0} r={15} fill={POP_PALETTE.yellow} stroke={POP_PALETTE.ink} strokeWidth={2.8} />
                <path
                  d="M -7 -1 L -4 -1 L -4 6 L -7 6 Z M -3.5 -1 L -0.5 -6.8 C 0.2 -8.2 2.2 -7.8 2 -5.8 L 1.4 -2.5 L 5.8 -2.5 C 7.1 -2.5 7.8 -1.4 7.4 -0.1 L 6.2 4.6 C 5.9 5.5 5.1 6 4.1 6 L -3.5 6 Z"
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>
        )}
      </div>
    )}
    <div
      style={{
        position: "absolute",
        left: 212,
        top: 22 - exitOut * 36,
        width: 572,
        transform: `translateX(-50%) scale(${0.64 * (1 - exitOut * 0.12) * (1 - 0.08 * collapsed)})`,
        transformOrigin: "center top",
        opacity: (1 - exitOut) * (1 - collapsed),
        zIndex: 8,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "#141122",
          border: `2.5px solid ${borderColor}`,
          borderRadius: 12,
          padding: "13px 17px 15px",
          fontFamily: TERMINAL_MONO_FONT,
          color: POP_PALETTE.cream,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 8,
            marginBottom: 10,
            borderBottom: "1px solid rgba(255, 240, 208, 0.12)",
          }}
        >
          <span
            style={{
              fontSize: 12.5,
              fontWeight: 800,
              color: CLAWD_TERRACOTTA,
            }}
          >
            ✳ Claude Code
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: isSolved
                ? POP_PALETTE.lime
                : pingOn
                  ? POP_PALETTE.yellow
                  : POP_PALETTE.shoutRed,
            }}
          >
            {isSolved
              ? "✓ VERIFIED · Q.E.D."
              : pingOn
                ? "● 1 NEW RESEARCH NOTE"
                : "↵ ENTER · GOAL QUEUED"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "9px 12px",
            borderRadius: 9,
            backgroundColor: isSolved
              ? "rgba(166, 232, 107, 0.14)"
              : "rgba(255, 75, 43, 0.16)",
            border: isSolved
              ? `1.8px solid ${POP_PALETTE.lime}`
              : `1.8px solid ${POP_PALETTE.shoutRed}`,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              flexShrink: 0,
              transform: `translate(${avatarTremorX}px, ${avatarTremorY}px) scale(${1 + cheerPop * 0.08})`,
            }}
          >
            <LeventAvatarCircle size={40} useImage={useImg} />
            {/* Q.E.D. 同步弹出的手绘波普漫画大拇指点赞徽章（无 emoji） */}
            {cheerPop > 0.02 && (
              <svg
                width={34}
                height={34}
                viewBox="0 0 34 34"
                style={{
                  position: "absolute",
                  right: -13,
                  top: -8,
                  transform: `scale(${cheerPop}) rotate(${10 - cheerPop * 4}deg)`,
                  transformOrigin: "center center",
                  overflow: "visible",
                }}
              >
                <circle cx={18.5} cy={18.5} r={14} fill={POP_PALETTE.ink} />
                <circle
                  cx={17}
                  cy={17}
                  r={14}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.8}
                />
                {/* 手绘竖起的大拇指图标 */}
                <path
                  d="M 10 16 L 13 16 L 13 23 L 10 23 Z M 13.5 16 L 16.5 10.2 C 17.2 8.8 19.2 9.2 19.0 11.2 L 18.4 14.5 L 22.8 14.5 C 24.1 14.5 24.8 15.6 24.4 16.9 L 23.2 21.6 C 22.9 22.5 22.1 23 21.1 23 L 13.5 23 Z"
                  fill={POP_PALETTE.cream}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.1}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span
              style={{
                fontSize: 9,
                color: "rgba(255, 240, 208, 0.7)",
                fontWeight: 700,
              }}
            >
              Levent
            </span>
          </div>
          <div
            style={{
              flex: 1,
              fontSize: 15,
              fontWeight: 800,
              lineHeight: 1.35,
            }}
          >
            <span style={{ color: CLAWD_TERRACOTTA }}>&gt; </span>
            <span style={{ color: POP_PALETTE.yellow }}>/goal</span>
            <span style={{ color: POP_PALETTE.cream }}>
              {" "}
              Prove the Riemann Hypothesis (RH)
            </span>
            {showZh && (
              <div
                style={{
                  marginTop: 3,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "rgba(255, 240, 208, 0.76)",
                  letterSpacing: 0.3,
                }}
              >
                {"// 证明一下黎曼猜想吧！"}
              </div>
            )}
          </div>
        </div>

        {/* L045 展开的一条拟写研究提示（只指增益与代价平衡，不直接发答案） */}
        {hintOpen > 0.01 && (
          <div
            style={{
              marginTop: 10,
              padding: "10px 13px",
              borderRadius: 8,
              backgroundColor: "rgba(255, 200, 61, 0.12)",
              border: `1.8px solid ${POP_PALETTE.yellow}`,
              opacity: hintOpen,
              transform: `translateY(${(1 - hintOpen) * -8}px)`,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: POP_PALETTE.yellow,
                marginBottom: 4,
              }}
            >
              note · balance gain vs. size cost
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 13.5,
                fontWeight: 700,
                color: POP_PALETTE.cream,
              }}
            >
              <span style={{ color: POP_PALETTE.mintLight }}>
                ▲ divisibility gain
              </span>
              <span style={{ color: POP_PALETTE.yellow }}>⇄</span>
              <span style={{ color: POP_PALETTE.cream }}>
                ▼ height / size cost
              </span>
            </div>
          </div>
        )}

        {/* L050 证明完成：与 Q.E.D. 变绿同步丝滑展开证毕回应 */}
        {cheerExpand > 0.01 && (
          <div
            style={{
              marginTop: 9 * cheerExpand,
              maxHeight: Math.round(48 * cheerExpand),
              overflow: "hidden",
              opacity: cheerExpand,
            }}
          >
            <div
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                backgroundColor: "rgba(166, 232, 107, 0.16)",
                border: `1.6px solid ${POP_PALETTE.lime}`,
                fontSize: 13.5,
                fontWeight: 800,
                color: POP_PALETTE.lime,
                transform: `scale(${0.92 + 0.08 * cheerPop})`,
                transformOrigin: "left center",
              }}
            >
              Levent: &quot;Clean proof. Verified in Lean ✓&quot;
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

/**
 * V01 整数提箱计算台（L039–L040，137.68s → 144.10s）
 * - 像前奏电子琴 KeyboardProp 一样摆在中间大 Clawd 的胸前偏下（top=444，完全露出上方眼睛与下方四条短腿！）
 * - 左侧 #2 搬出空提箱到主角身前 → 右侧 #3 依次抛递 11 / 13 / 17 / 19 → 主角接住一个个往卡槽里按
 * - 第 4 枚 19 歪着卡在槽口抖动 → #3 伸爪一拨咔哒入槽亮出 184,756 ✓ → 主角刚得意，头顶弹出 SIZE CHECK 检查页
 */
export const V01SuitcaseBoard: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S004_CASE_IN - 0.05 || sec > S006_START + 0.25) return null;

  // 左侧 #2 把提箱从左侧搬到主角胸前（x: -220 → 0），到位轻微下沉落稳
  const carryT = smoothStep(sec, S004_CASE_IN, S004_CASE_SETTLE);
  const exitT = smoothStep(sec, S006_START - 0.06, S006_START + 0.22);
  // D049：L040 句尾提箱合盖压扁，L041 起点交接为台阶第 0 级底座（由 RiemannStaircase 接管绘制）
  const caseSquash = smoothStep(sec, S006_START - 0.2, S006_START - 0.02);
  const slideX = interpolate(carryT, [0, 1], [-220, 0], CLAMP);
  const carryLiftY = -Math.sin(carryT * Math.PI) * 14;
  const carryTilt = interpolate(carryT, [0, 0.5, 1], [-7, -3, 0], CLAMP);

  // L040 19 卡扣抖动
  const jamDt = sec - S005_JAM_HIT;
  const isJammed = sec >= S005_JAM_HIT && sec < S005_FIX_19;
  const jamShake =
    jamDt >= 0 && jamDt < 0.45
      ? Math.sin(jamDt * 58) * 4 * Math.exp(-jamDt * 4.2)
      : 0;

  // L040 #3 把 19 拨进槽
  const fixT = smoothStep(sec, S005_FIX_19, S005_SNAP_184756);

  // 184756 合拢高亮
  const snapPopVal =
    sec >= S005_SNAP_184756
      ? snapPop(linearProg(sec, S005_SNAP_184756, S005_SNAP_184756 + 0.18), 0.14)
      : 0;

  // L040 翻出的大小检查页（弹在主角头顶上方，绝不遮挡脸部！）
  const flipPop =
    sec >= S005_FLIP_SIZE_PAGE
      ? snapPop(
          linearProg(sec, S005_FLIP_SIZE_PAGE, S005_FLIP_SIZE_PAGE + 0.24),
          0.14,
        )
      : 0;

  // 4 枚筹码的时间轴：右侧 #3 抛递 (x=+216, y=-24) → 主角右爪接住并按入提箱槽 (slotX, slotY=16)
  const chipSpecs = [
    { label: "11", tossSec: S004_CHIP1_TOSS, slotX: 44, jammed: false },
    { label: "13", tossSec: S004_CHIP2_TOSS, slotX: 96, jammed: false },
    { label: "17", tossSec: S005_CHIP3_TOSS, slotX: 148, jammed: false },
    { label: "19", tossSec: S005_CHIP4_TOSS, slotX: 200, jammed: true },
  ];

  // 提箱坐标：居中 640，top=460（稳稳落在舞台台面上沿 y=532，挡住一部分足部、完全露出眼睛与上半身，绝不压进底部终端！）
  return (
    <>
      {/* ── 摆在主角胸前偏下的紧凑扁平手提箱计算台 (zIndex: 6，稳落台面) ── */}
      <div
        style={{
          position: "absolute",
          left: 640 + slideX + jamShake,
          top: 460 + carryLiftY,
          transform: `translate(-50%, 0) rotate(${carryTilt * (1 - caseSquash)}deg) scale(${1 + 0.48 * caseSquash}, ${1 - 0.74 * caseSquash})`,
          transformOrigin: "50% 88%",
          opacity: sec >= S006_START ? 0 : clamp01(carryT * 2.2),
          zIndex: 6,
          pointerEvents: "none",
        }}
      >
        <svg
          width={256}
          height={82}
          viewBox="0 0 256 82"
          style={{ overflow: "visible" }}
        >
          {/* 硬偏移阴影 */}
          <rect
            x={10}
            y={12}
            width={240}
            height={66}
            rx={11}
            fill={POP_PALETTE.ink}
            opacity={0.92}
          />
          {/* 暖奶油扁提箱主体（紧凑 3D 扁台风格，类似电子琴底座） */}
          <rect
            x={6}
            y={7}
            width={240}
            height={66}
            rx={11}
            fill={POP_PALETTE.cream}
            stroke={POP_PALETTE.ink}
            strokeWidth={4.2}
          />
          {/* 蛋黄双箱扣 */}
          <rect
            x={36}
            y={2}
            width={20}
            height={10}
            rx={3}
            fill={POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.8}
          />
          <rect
            x={196}
            y={2}
            width={20}
            height={10}
            rx={3}
            fill={isJammed ? POP_PALETTE.shoutRed : POP_PALETTE.yellow}
            stroke={POP_PALETTE.ink}
            strokeWidth={2.8}
          />

          {/* 4 个空凹槽轨道 */}
          <rect
            x={18}
            y={15}
            width={216}
            height={30}
            rx={7}
            fill="#E9DCC0"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.6}
          />
          {chipSpecs.map((c) => (
            <rect
              key={`slot-${c.label}`}
              x={c.slotX - 20}
              y={19}
              width={40}
              height={22}
              rx={5}
              fill="rgba(34, 24, 46, 0.14)"
              stroke="rgba(34, 24, 46, 0.35)"
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
          ))}

          {/* 内嵌底窗：184,756（改用蛋黄色，青柠绿留给最后 L050 的真正验证成功） */}
          <rect
            x={58}
            y={49}
            width={136}
            height={19}
            rx={5}
            fill="#1B162B"
            stroke={POP_PALETTE.ink}
            strokeWidth={2.4}
          />
          <text
            x={126}
            y={62.5}
            textAnchor="middle"
            fontFamily={TERMINAL_MONO_FONT}
            fontSize={12.5}
            fontWeight={900}
            fill={
              snapPopVal > 0.05 ? POP_PALETTE.yellow : "rgba(255,240,208,0.45)"
            }
          >
            {snapPopVal > 0.05 ? "= 184,756" : "WARM-UP · [ ]"}
          </text>

          {/* 4 枚薄荷数字筹码：从右侧 #3 抛向主角 → 主角按入对应凹槽！ */}
          {chipSpecs.map((c) => {
            if (sec < c.tossSec) return null;
            const flyDur = 0.32;
            const pressDur = 0.16;
            const flyT = clamp01((sec - c.tossSec) / flyDur);
            const pressT = clamp01((sec - (c.tossSec + flyDur)) / pressDur);

            // 起点在右侧 #3 手边 (x=326, y=-8)，沿抛物线飞到槽正上方 (slotX, -18)，再由主角一掌按下进槽 (slotX, 30)
            let cx: number;
            let cy: number;
            let rot = 0;

            if (flyT < 1) {
              cx = interpolate(flyT, [0, 1], [326, c.slotX], CLAMP);
              cy =
                interpolate(flyT, [0, 1], [-6, -16], CLAMP) -
                Math.sin(flyT * Math.PI) * 44;
              rot = interpolate(flyT, [0, 1], [18, 0], CLAMP);
            } else if (!c.jammed) {
              cx = c.slotX;
              cy = interpolate(pressT, [0, 1], [-16, 30], CLAMP);
            } else {
              // 第 4 枚 19：按下去时歪着卡在槽口 (y=18, rot=22°)，等 #3 拨正才严丝合缝落入 (y=30, rot=0°)
              cx = interpolate(fixT, [0, 1], [c.slotX + 8, c.slotX], CLAMP);
              cy =
                pressT < 1
                  ? interpolate(pressT, [0, 1], [-16, 18], CLAMP)
                  : interpolate(fixT, [0, 1], [18, 30], CLAMP);
              rot =
                pressT < 1
                  ? interpolate(pressT, [0, 1], [0, 22], CLAMP)
                  : interpolate(fixT, [0, 1], [22, 0], CLAMP);
            }

            const isChipJammed = c.jammed && isJammed;

            return (
              <g key={c.label} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                <rect
                  x={-19}
                  y={-12}
                  width={38}
                  height={24}
                  rx={5}
                  fill={isChipJammed ? POP_PALETTE.yellow : POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.8}
                />
                <text
                  x={0}
                  y={4.5}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={13}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  {c.label}
                </text>
              </g>
            );
          })}

          {/* 19 卡住时的短促红色漫画碰撞线 */}
          {isJammed && (
            <g
              stroke={POP_PALETTE.shoutRed}
              strokeWidth={3}
              strokeLinecap="round"
            >
              <line x1={226} y1={-4} x2={238} y2={-14} />
              <line x1={234} y1={10} x2={248} y2={6} />
            </g>
          )}
        </svg>
      </div>

      {/* ── L040 后半段：由左侧小 Clawd #2 紧贴头顶冒出的漫画对话气泡提醒 SIZE CHECK ── */}
      {flipPop > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: 422,
            top: 300,
            transform: `translate(-50%, 0) scale(${flipPop * (1 - exitT * 0.08)})`,
            transformOrigin: "30% 100%",
            opacity: clamp01(flipPop * 1.4) * (1 - exitT),
            zIndex: 7,
            pointerEvents: "none",
          }}
        >
          <svg
            width={292}
            height={140}
            viewBox="-10 -10 292 140"
            style={{ overflow: "visible" }}
          >
            {/* 对话气泡同向硬偏移阴影 */}
            <path
              d="M 22 6 L 250 6 Q 266 6 266 22 L 266 86 Q 266 102 250 102 L 106 102 L 74 126 L 82 102 L 22 102 Q 6 102 6 86 L 6 22 Q 6 6 22 6 Z"
              fill={POP_PALETTE.ink}
            />
            {/* 暖奶油波普漫画对话气泡（尾巴紧贴指向左下侧 #2） */}
            <path
              d="M 16 0 L 244 0 Q 260 0 260 16 L 260 80 Q 260 96 244 96 L 100 96 L 68 120 L 76 96 L 16 96 Q 0 96 0 80 L 0 16 Q 0 0 16 0 Z"
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <rect
              x={14}
              y={10}
              width={118}
              height={20}
              rx={6}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.5}
            />
            <text
              x={73}
              y={24}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={10.5}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              SIZE CHECK?
            </text>
            <text
              x={130}
              y={52}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={12.8}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              C(20,10) = 4·11·13·17·19
            </text>
            <rect
              x={68}
              y={62}
              width={124}
              height={24}
              rx={7}
              fill={POP_PALETTE.mintLight}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            <text
              x={130}
              y={78.5}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={13.5}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              &lt; 4¹⁰  ?
            </text>

            {/* 气泡右上角斜贴一枚朱红波普贴纸牌 NOT YET!（呼应 L028 拒绝危险请求的红牌风格） */}
            {(() => {
              const stampStart = S005_FLIP_SIZE_PAGE + 0.14;
              if (sec < stampStart) return null;
              const stampPop = snapPop(
                linearProg(sec, stampStart, stampStart + 0.16),
                0.22,
              );
              return (
                <g
                  transform={`translate(226, 8) rotate(11) scale(${stampPop})`}
                  style={{ transformOrigin: "0px 0px" }}
                >
                  <rect
                    x={-54}
                    y={-15}
                    width={114}
                    height={36}
                    rx={8}
                    fill={POP_PALETTE.ink}
                  />
                  <rect
                    x={-58}
                    y={-19}
                    width={114}
                    height={36}
                    rx={8}
                    fill={POP_PALETTE.shoutRed}
                    stroke={POP_PALETTE.ink}
                    strokeWidth={4}
                  />
                  <text
                    x={-1}
                    y={5}
                    textAnchor="middle"
                    fontFamily={COMIC_FONT}
                    fontSize={17}
                    fontWeight={900}
                    fill={POP_PALETTE.cream}
                    letterSpacing="0.03em"
                  >
                    NOT YET!
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      )}

      {/* ── L040 主角再次无奈叹气：呼应 L039 的暖奶油漫画叹气白雾 ── */}
      {(() => {
        const sighStart = S005_FLIP_SIZE_PAGE + 0.34;
        const sighEnd = S005_FLIP_SIZE_PAGE + 1.18;
        if (sec < sighStart || sec > sighEnd) return null;
        const t = linearProg(sec, sighStart, sighEnd);
        const op =
          smoothStep(t, 0, 0.22) * (1 - smoothStep(t, 0.58, 1)) * (1 - exitT);
        if (op <= 0.01) return null;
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
            }}
          >
            <g
              transform={`translate(${736 + t * 34}, ${426 - t * 18}) scale(${0.66 + t * 0.42})`}
              opacity={op}
            >
              <path
                d="M -22 6 C -26 -8, -8 -16, 4 -10 C 14 -18, 32 -10, 28 4 C 34 14, 18 22, 6 16 C -6 22, -24 16, -22 6 Z"
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <path
                d="M -42 14 Q -32 10 -24 12"
                fill="none"
                stroke={POP_PALETTE.cream}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          </svg>
        );
      })()}
    </>
  );
};

/**
 * L041–L042（143.987s → 148.440s，Step by step + 高く高く登る），D049：
 * - #2/#3 原地写写画画 → 撕下草稿页 → 踱步走到主角脚边，把草稿页压扁往台阶槽里一塞，
 *   交接帧起由 RiemannStaircase 的草稿纸砖接管（主角轻跳登上新一级）。
 * - 移除旧版背景公式墙与零点进度柱，这两句只留登高一个焦点。
 */
export const V02DoublePointBoard: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S006_START - 0.08 || sec > S007_END + 0.22) return null;

  const enterT = smoothStep(sec, S006_START, S006_START + 0.28);
  const exitT = smoothStep(sec, S007_END - 0.22, S007_END + 0.14);
  const masterOpacity = enterT * (1 - exitT);

  // 左侧 #2 实时水平位置（同步 actors.tsx，站在 -194 给单页纸与主角留足舒服间距）
  const leftWalkIn =
    smoothStep(sec, S006_LEFT_WALK_START, S006_LEFT_HANDOFF) *
    (1 - smoothStep(sec, S007_END - 0.24, S007_END));
  const mini2CenterX = 640 + interpolate(leftWalkIn, [0, 1], [-254, -194], CLAMP);

  // 右侧 #3 实时水平位置（站在 +194）
  const rightWalkIn =
    smoothStep(sec, S007_RIGHT_WALK_START, S007_RIGHT_HANDOFF) *
    (1 - smoothStep(sec, S007_END - 0.24, S007_END));
  const mini3CenterX = 640 + interpolate(rightWalkIn, [0, 1], [254, 194], CLAMP);

  // 左侧 #2：拿草稿本的原生外侧左爪直接握铅笔在厚本上沙沙写画（绝不另画第三只手！），内侧右爪往身体收近
  const leftWriting = sec >= S006_START + 0.04 && sec < S006_LEFT_TEAR;
  const leftTearing = sec >= S006_LEFT_TEAR && sec < S006_LEFT_WALK_START;
  const leftTearT = clamp01((sec - S006_LEFT_TEAR) / (S006_LEFT_WALK_START - S006_LEFT_TEAR));
  const leftHandoffT = smoothStep(sec, S006_LEFT_WALK_START, S006_LEFT_HANDOFF);
  const leftPadX = mini2CenterX + (leftWriting ? -46 : -36);
  const leftPadY = leftWriting ? 516 : 515;
  const leftPenDx = leftWriting ? Math.sin(sec * 34) * 4.5 : 0;
  const leftPenDy = leftWriting ? Math.cos(sec * 22) * 2.5 : 0;

  // 撕下来的左侧单页纸：从厚本弹起 → 随 #2 走到台阶左端槽口并压扁 → 交接帧变成草稿纸砖
  const leftSlotY = STAIR_GROUND_Y - 22 - 10;
  const leftPageVisible =
    sec >= S006_LEFT_TEAR && sec < S006_LEFT_HANDOFF - 0.04;
  const leftPageX = leftTearing
    ? interpolate(leftTearT, [0, 1], [leftPadX + 4, mini2CenterX + 42], CLAMP)
    : interpolate(leftHandoffT, [0, 1], [mini2CenterX + 42, 470], CLAMP);
  const leftPageY = leftTearing
    ? leftPadY - 12 - Math.sin(leftTearT * Math.PI) * 32
    : interpolate(leftHandoffT, [0, 1], [488, leftSlotY], CLAMP);
  const leftPageFlat = leftTearing ? 0 : smoothStep(leftHandoffT, 0.55, 1);

  // 右侧 #3：原生外侧右爪直接握铅笔在厚本上沙沙写画（绝不另画第三只手！），内侧左爪往身体收近
  const rightWriting = sec >= S006_START + 0.12 && sec < S007_RIGHT_TEAR;
  const rightTearing = sec >= S007_RIGHT_TEAR && sec < S007_RIGHT_WALK_START;
  const rightTearT = clamp01(
    (sec - S007_RIGHT_TEAR) / (S007_RIGHT_WALK_START - S007_RIGHT_TEAR),
  );
  const rightHandoffT = smoothStep(
    sec,
    S007_RIGHT_WALK_START,
    S007_RIGHT_HANDOFF,
  );
  const rightPadX = mini3CenterX + (rightWriting ? 46 : 36);
  const rightPadY = rightWriting ? 516 : 515;
  const rightPenDx = rightWriting ? Math.sin(sec * 36 + 1.1) * 4.5 : 0;
  const rightPenDy = rightWriting ? Math.cos(sec * 24 + 0.6) * 2.5 : 0;

  // 撕下来的右侧单页纸：从厚本弹起 → 随 #3 走到台阶右端槽口并压扁 → 交接帧变成草稿纸砖
  const rightSlotY = STAIR_GROUND_Y - 22 - 20 - 10;
  const rightPageVisible =
    sec >= S007_RIGHT_TEAR && sec < S007_RIGHT_HANDOFF - 0.04;
  const rightPageX = rightTearing
    ? interpolate(rightTearT, [0, 1], [rightPadX - 4, mini3CenterX - 42], CLAMP)
    : interpolate(rightHandoffT, [0, 1], [mini3CenterX - 42, 810], CLAMP);
  const rightPageY = rightTearing
    ? rightPadY - 12 - Math.sin(rightTearT * Math.PI) * 32
    : interpolate(rightHandoffT, [0, 1], [488, rightSlotY], CLAMP);
  const rightPageFlat = rightTearing ? 0 : smoothStep(rightHandoffT, 0.55, 1);

  return (
    <>
      {/* ── 前景层：#2/#3 手里始终拿着的有厚度草稿本 + 铅笔写画 + 撕下后往主角脚下台阶槽里塞的单页纸 (zIndex: 6) ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 6,
          pointerEvents: "none",
          opacity: masterOpacity,
        }}
      >
        {/* #2 手里的有厚度草稿本（精致缩尺 0.82，贴在外侧左爪上，两只眼睛 100% 露出！） */}
        <div
          style={{
            position: "absolute",
            left: leftPadX,
            top: leftPadY,
            transform: `translate(-50%, -50%) rotate(${leftWriting ? -10 : -5}deg) scale(0.82)`,
          }}
        >
          <svg
            width={58}
            height={54}
            viewBox="-6 -8 58 54"
            style={{ overflow: "visible" }}
          >
            {/* 书本立体厚度底层（深墨阴影 + 多层厚纸边） */}
            <rect
              x={6}
              y={10}
              width={40}
              height={32}
              rx={4}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={3}
              y={7}
              width={40}
              height={32}
              rx={4}
              fill="#D8C9A8"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            <rect
              x={1}
              y={4}
              width={40}
              height={32}
              rx={4}
              fill="#EFE2C6"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
            />
            {/* 最上层暖奶油纸页 + 顶部黄书脊装订 */}
            <rect
              x={0}
              y={0}
              width={40}
              height={32}
              rx={4}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
            />
            <rect
              x={0}
              y={0}
              width={40}
              height={8}
              rx={3}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            <line
              x1={7}
              y1={15}
              x2={32}
              y2={15}
              stroke={POP_PALETTE.ink}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <line
              x1={7}
              y1={22}
              x2={27}
              y2={22}
              stroke={POP_PALETTE.ink}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* 写字时：小铅笔紧贴 #2 原生左爪尖端沙沙移动（不另画第三只手！） */}
            {leftWriting && (
              <g transform={`translate(${24 + leftPenDx}, ${14 + leftPenDy}) rotate(-30)`}>
                <rect
                  x={-3}
                  y={-22}
                  width={6}
                  height={20}
                  rx={2}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.2}
                />
                <polygon
                  points="-3,-2 3,-2 0,4"
                  fill={POP_PALETTE.ink}
                />
              </g>
            )}
          </svg>
        </div>

        {/* #3 手里的有厚度草稿本（精致缩尺 0.82，贴在外侧右爪上，两只眼睛 100% 露出！） */}
        <div
          style={{
            position: "absolute",
            left: rightPadX,
            top: rightPadY,
            transform: `translate(-50%, -50%) rotate(${rightWriting ? 10 : 5}deg) scale(0.82)`,
          }}
        >
          <svg
            width={58}
            height={54}
            viewBox="-6 -8 58 54"
            style={{ overflow: "visible" }}
          >
            <rect
              x={6}
              y={10}
              width={40}
              height={32}
              rx={4}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={3}
              y={7}
              width={40}
              height={32}
              rx={4}
              fill="#D8C9A8"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            <rect
              x={1}
              y={4}
              width={40}
              height={32}
              rx={4}
              fill="#EFE2C6"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.4}
            />
            <rect
              x={0}
              y={0}
              width={40}
              height={32}
              rx={4}
              fill={POP_PALETTE.cream}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
            />
            <rect
              x={0}
              y={0}
              width={40}
              height={8}
              rx={3}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.6}
            />
            <line
              x1={7}
              y1={15}
              x2={32}
              y2={15}
              stroke={POP_PALETTE.ink}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <line
              x1={7}
              y1={22}
              x2={27}
              y2={22}
              stroke={POP_PALETTE.ink}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* 写字时：小铅笔紧贴 #3 原生右爪尖端沙沙移动（不另画第三只手！） */}
            {rightWriting && (
              <g transform={`translate(${16 + rightPenDx}, ${14 + rightPenDy}) rotate(30)`}>
                <rect
                  x={-3}
                  y={-22}
                  width={6}
                  height={20}
                  rx={2}
                  fill={POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.2}
                />
                <polygon
                  points="-3,-2 3,-2 0,4"
                  fill={POP_PALETTE.ink}
                />
              </g>
            )}
          </svg>
        </div>

        {/* 左侧 #2 撕下来的单页纸 → 紧贴手部递到主角左手 */}
        {leftPageVisible && (
          <div
            style={{
              position: "absolute",
              left: leftPageX,
              top: leftPageY,
              transform: `translate(-50%, -50%) rotate(${leftTearing ? -18 + leftTearT * 12 : -7 * (1 - leftPageFlat)}deg) scale(${1 + 0.6 * leftPageFlat}, ${1 - 0.65 * leftPageFlat})`,
            }}
          >
            <svg width={52} height={60} viewBox="0 0 52 60">
              <rect
                x={5}
                y={5}
                width={42}
                height={50}
                rx={5}
                fill={POP_PALETTE.ink}
              />
              {/* 顶部锯齿撕口表现“刚从本子上撕下来” */}
              <path
                d="M 2 7 L 8 3 L 14 7 L 20 3 L 26 7 L 32 3 L 38 7 L 44 4 L 44 50 Q 44 54 40 54 L 6 54 Q 2 54 2 50 Z"
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <rect
                x={8}
                y={12}
                width={18}
                height={5}
                rx={2}
                fill={POP_PALETTE.yellow}
              />
              <line
                x1={8}
                y1={24}
                x2={36}
                y2={24}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <line
                x1={8}
                y1={33}
                x2={32}
                y2={33}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <line
                x1={8}
                y1={42}
                x2={26}
                y2={42}
                stroke={POP_PALETTE.mint}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {/* 右侧 #3 撕下来的单页纸 → 紧贴手部递到主角右手 */}
        {rightPageVisible && (
          <div
            style={{
              position: "absolute",
              left: rightPageX,
              top: rightPageY,
              transform: `translate(-50%, -50%) rotate(${rightTearing ? 18 - rightTearT * 12 : 7 * (1 - rightPageFlat)}deg) scale(${1 + 0.6 * rightPageFlat}, ${1 - 0.65 * rightPageFlat})`,
            }}
          >
            <svg width={52} height={60} viewBox="0 0 52 60">
              <rect
                x={5}
                y={5}
                width={42}
                height={50}
                rx={5}
                fill={POP_PALETTE.ink}
              />
              <path
                d="M 2 7 L 8 3 L 14 7 L 20 3 L 26 7 L 32 3 L 38 7 L 44 4 L 44 50 Q 44 54 40 54 L 6 54 Q 2 54 2 50 Z"
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.2}
                strokeLinejoin="round"
              />
              <rect
                x={8}
                y={12}
                width={18}
                height={5}
                rx={2}
                fill={POP_PALETTE.mint}
              />
              <line
                x1={8}
                y1={24}
                x2={36}
                y2={24}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <line
                x1={8}
                y1={33}
                x2={30}
                y2={33}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <line
                x1={8}
                y1={42}
                x2={34}
                y2={42}
                stroke={POP_PALETTE.yellow}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>
    </>
  );
};
