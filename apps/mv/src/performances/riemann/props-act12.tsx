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
  S006_CATCH_6,
  S006_HAND_3,
  S006_REVEAL_DOUBLE,
  S006_START,
  S007_END,
  S007_OLD_CARD_JAM,
  S007_START,
  S007_THETA_LOCK,
  S008_BIG_BLOCK,
  S008_RULER_PRESS,
  S008_START,
  S009_LEVENT_PING,
  S009_PUT_BLOCK_DOWN,
  S009_SIT_DOWN,
  S009_START,
  S010_END,
  S010_HINT_OPEN,
  S010_START,
  S010_SWAP_THIN,
  S010_WRITE_SQRT,
  S011_STEP_1,
  S011_STEP_2,
  S011_STEP_3_PLACE,
  S012_START,
  S013_END,
  S015_CHK_KERNELS,
  S015_EXIT_START,
  S015_QED_STAMP,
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
export const V05LeventCornerTerminal: React.FC<{ sec: number }> = ({ sec }) => {
  const useImg = hasPrivateLeventAvatar();

  const exitOut = smoothStep(sec, S015_EXIT_START, S015_EXIT_START + 0.42);
  if (exitOut >= 0.99) return null;

  const pingOn = sec >= S009_LEVENT_PING && sec < S010_END + 0.2;
  const hintOpen =
    sec >= S010_HINT_OPEN && sec <= S010_END + 0.35
      ? smoothStep(sec, S010_HINT_OPEN, S010_HINT_OPEN + 0.24) *
        (1 - smoothStep(sec, S010_END - 0.15, S010_END + 0.35))
      : 0;

  const isSolved = sec >= S015_CHK_KERNELS;
  const cheerPop =
    sec >= S015_QED_STAMP
      ? snapPop(linearProg(sec, S015_QED_STAMP, S015_QED_STAMP + 0.22), 0.16)
      : 0;

  const borderColor = isSolved
    ? POP_PALETTE.lime
    : pingOn
      ? POP_PALETTE.yellow
      : POP_PALETTE.shoutRed;

  return (
    <div
      style={{
        position: "absolute",
        left: 212,
        top: 22 - exitOut * 36,
        width: 572,
        transform: `translateX(-50%) scale(${0.64 * (1 - exitOut * 0.12)})`,
        transformOrigin: "center top",
        opacity: 1 - exitOut,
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
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              flexShrink: 0,
              transform: `scale(${1 + cheerPop * 0.08})`,
            }}
          >
            <LeventAvatarCircle size={40} useImage={useImg} />
            <span
              style={{
                fontSize: 9,
                color: "rgba(255, 240, 208, 0.7)",
                fontWeight: 700,
              }}
            >
              Levent · 演绎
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

        {/* L050 证明完成：Levent 小幅回应 */}
        {cheerPop > 0.01 && (
          <div
            style={{
              marginTop: 9,
              padding: "7px 12px",
              borderRadius: 8,
              backgroundColor: "rgba(166, 232, 107, 0.16)",
              border: `1.6px solid ${POP_PALETTE.lime}`,
              fontSize: 13.5,
              fontWeight: 800,
              color: POP_PALETTE.lime,
              opacity: cheerPop,
              transform: `scale(${0.92 + 0.08 * cheerPop})`,
              transformOrigin: "left center",
            }}
          >
            Levent: &quot;Clean proof. Verified in Lean ✓&quot;
          </div>
        )}
      </div>
    </div>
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
          transform: `translate(-50%, 0) rotate(${carryTilt}deg) scale(${1 - exitT * 0.08})`,
          opacity: clamp01(carryT * 2.2) * (1 - exitT),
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
 * V02 双层点位板（L041–L042，143.987s → 148.55s）
 * - L041：a/b/c 三短柱，先递 3 枚计数片 → #3 按翻片立起第二层薄荷片 (3×2=6) → 主角爪里稳接 6 枚
 * - L042：右页露出整数空接口，#2 硬推旧模型卡顶住外沿 → 主角换接 V03 Θ 模块锁上
 */
export const V02DoublePointBoard: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S006_START - 0.1 || sec > S007_END + 0.18) return null;

  const enterT = smoothStep(sec, S006_START, S006_START + 0.24);
  const exitT = smoothStep(sec, S007_END - 0.18, S007_END + 0.14);

  // L041 双层翻片展开
  const doubleReveal = snapPop(
    linearProg(sec, S006_REVEAL_DOUBLE, S006_REVEAL_DOUBLE + 0.22),
    0.16,
  );

  // 计数片从左侧递到主角前
  const count3T = smoothStep(sec, S006_HAND_3, S006_HAND_3 + 0.26);
  const count6T = smoothStep(sec, S006_CATCH_6, S006_CATCH_6 + 0.22);
  const showChips = sec >= S006_HAND_3 && sec < S007_START + 0.1;

  // L042 右页接口展开
  const slotOpen = smoothStep(sec, S007_START, S007_START + 0.26);
  // 旧卡往里推 → 顶在接口外沿
  const oldCardPush =
    sec >= S007_START + 0.15 && sec < S007_THETA_LOCK + 0.15
      ? smoothStep(sec, S007_START + 0.15, S007_OLD_CARD_JAM) *
        (1 - smoothStep(sec, S007_THETA_LOCK - 0.1, S007_THETA_LOCK + 0.15))
      : 0;
  const oldCardJamBounce =
    sec >= S007_OLD_CARD_JAM && sec < S007_OLD_CARD_JAM + 0.35
      ? Math.sin((sec - S007_OLD_CARD_JAM) * 52) *
        4 *
        Math.exp(-(sec - S007_OLD_CARD_JAM) * 5)
      : 0;

  // Θ 模块换接锁上
  const thetaLock = snapPop(
    linearProg(sec, S007_THETA_LOCK - 0.22, S007_THETA_LOCK + 0.06),
    0.18,
  );

  const pillars = [
    { label: "a", x: 52 },
    { label: "b", x: 112 },
    { label: "c", x: 172 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: 640,
        top: 126,
        transform: `translateX(-50%) scale(${0.92 + 0.08 * enterT})`,
        opacity: enterT * (1 - exitT),
        zIndex: 7,
        pointerEvents: "none",
      }}
    >
      <svg
        width={420}
        height={176}
        viewBox="-16 -14 420 176"
        style={{ overflow: "visible" }}
      >
        {/* 主板（左页 a/b/c 三短柱） */}
        <rect
          x={6}
          y={6}
          width={224 + slotOpen * 156}
          height={142}
          rx={14}
          fill={POP_PALETTE.ink}
        />
        <rect
          x={0}
          y={0}
          width={224 + slotOpen * 156}
          height={142}
          rx={14}
          fill={POP_PALETTE.cream}
          stroke={POP_PALETTE.ink}
          strokeWidth={4.5}
        />

        {/* 深墨底线 */}
        <line
          x1={22}
          y1={108}
          x2={204}
          y2={108}
          stroke={POP_PALETTE.ink}
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* 三短柱 + 第二层薄荷翻片 */}
        {pillars.map((p) => (
          <g key={p.label}>
            {/* 第二层薄荷翻片（先藏在柱后，S006_REVEAL_DOUBLE 瞬间立起错位露出！） */}
            {doubleReveal > 0.01 && (
              <rect
                x={p.x + 8 * doubleReveal}
                y={34 - 10 * doubleReveal}
                width={20}
                height={74 * doubleReveal}
                rx={6}
                fill={POP_PALETTE.mint}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.5}
              />
            )}
            {/* 第一层蛋黄短柱 */}
            <rect
              x={p.x - 10}
              y={42}
              width={20}
              height={66}
              rx={6}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            <text
              x={p.x}
              y={128}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={14}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              {p.label}
            </text>
          </g>
        ))}

        {/* 右上角 3×2=6 标签（翻出第二层后亮出） */}
        {doubleReveal > 0.05 && (
          <g
            transform={`translate(154, 14) scale(${doubleReveal})`}
            style={{ transformOrigin: "30px 12px" }}
          >
            <rect
              x={0}
              y={0}
              width={62}
              height={24}
              rx={7}
              fill={POP_PALETTE.mintLight}
              stroke={POP_PALETTE.ink}
              strokeWidth={2.8}
            />
            <text
              x={31}
              y={16.5}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={12.5}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              3×2=6
            </text>
          </g>
        )}

        {/* L042 右页：整数情境空接口（带分界折痕） */}
        {slotOpen > 0.05 && (
          <g opacity={slotOpen}>
            <line
              x1={226}
              y1={12}
              x2={226}
              y2={130}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
              strokeDasharray="6 6"
              opacity={0.45}
            />
            <text
              x={304}
              y={26}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11.5}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              ℤ SOCKET
            </text>
            {/* 冷灰连接接口 */}
            <rect
              x={248}
              y={44}
              width={112}
              height={64}
              rx={10}
              fill="#CBD5E1"
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            <rect
              x={262}
              y={58}
              width={84}
              height={36}
              rx={6}
              fill="#1E1B2E"
              stroke={POP_PALETTE.ink}
              strokeWidth={2.5}
            />

            {/* 旧模型卡硬推顶在接口外沿 */}
            {oldCardPush > 0.02 && (
              <g
                transform={`translate(${interpolate(oldCardPush, [0, 1], [-46, 0], CLAMP) + oldCardJamBounce}, 0)`}
              >
                <rect
                  x={210}
                  y={52}
                  width={54}
                  height={48}
                  rx={6}
                  fill={POP_PALETTE.yellow}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={3.4}
                />
                <text
                  x={237}
                  y={81}
                  textAnchor="middle"
                  fontFamily={TERMINAL_MONO_FONT}
                  fontSize={11}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  OLD
                </text>
                {sec >= S007_OLD_CARD_JAM && (
                  <g
                    stroke={POP_PALETTE.shoutRed}
                    strokeWidth={3}
                    strokeLinecap="round"
                  >
                    <line x1={266} y1={46} x2={274} y2={38} />
                    <line x1={266} y1={104} x2={274} y2={112} />
                  </g>
                )}
              </g>
            )}

            {/* V03 Θ 模块换接锁入！ */}
            {thetaLock > 0.02 && (
              <g
                transform={`translate(${interpolate(thetaLock, [0, 1], [64, 0], CLAMP)}, 0)`}
              >
                <rect
                  x={260}
                  y={55}
                  width={88}
                  height={42}
                  rx={7}
                  fill={POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={3.6}
                />
                <text
                  x={304}
                  y={82}
                  textAnchor="middle"
                  fontFamily={COMIC_FONT}
                  fontSize={22}
                  fontWeight={900}
                  fill={POP_PALETTE.ink}
                >
                  Θ ✓
                </text>
              </g>
            )}
          </g>
        )}
      </svg>

      {/* L041 递给主角爪里的 3 → 6 枚计数片（悬在主角左爪下方，绝不遮挡眼睛） */}
      {showChips && (
        <div
          style={{
            position: "absolute",
            left: 102,
            top: 322,
            transform: "translateX(-50%) scale(0.86)",
            opacity: count3T,
          }}
        >
          <svg width={96} height={74} viewBox="0 0 96 74">
            {[0, 1, 2].map((i) => (
              <rect
                key={`c1-${i}`}
                x={12}
                y={52 - i * 10}
                width={72}
                height={11}
                rx={4}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.8}
              />
            ))}
            {count6T > 0.02 &&
              [3, 4, 5].map((i) => (
                <rect
                  key={`c2-${i}`}
                  x={12}
                  y={
                    52 -
                    i * 10 -
                    (1 - count6T) * 26
                  }
                  width={72}
                  height={11}
                  rx={4}
                  fill={POP_PALETTE.mint}
                  stroke={POP_PALETTE.ink}
                  strokeWidth={2.8}
                  opacity={count6T}
                />
              ))}
          </svg>
        </div>
      )}
    </div>
  );
};

/**
 * V03 Θ 升阶实体台阶 + V04 冷灰机械量尺与大小代价横挡板（L042 尾 → L048 尾）
 * - 每次扣合 Θ 模块才生出已完成的阶梯，不提前长完整楼梯
 * - L043：#2 塞进超大块 → 右侧冷灰量尺横挡板逼近主角头顶，迫使主角缩脖子
 * - L044：挡板退开但刻度保留；主角坐平台小凳，#2 把超大块慢慢放到地上
 * - L045：板上写下 `m ≍ √x`，轻按回超大块并递出薄模块
 * - L046：三块薄 Θ 模块顺滑接力，阶梯与 p 幂约束带同步累积
 */
export const V03V04StairsAndRuler: React.FC<{ sec: number }> = ({ sec }) => {
  if (sec < S007_THETA_LOCK - 0.1 || sec > S013_END + 0.1) return null;

  const step1 = snapPop(
    linearProg(sec, S007_THETA_LOCK, S007_THETA_LOCK + 0.24),
    0.12,
  );
  const step2 = snapPop(
    linearProg(sec, S008_START, S008_START + 0.26),
    0.1,
  );
  const step3 = snapPop(
    linearProg(sec, S011_STEP_1, S011_STEP_1 + 0.22),
    0.12,
  );
  const step4 = snapPop(
    linearProg(sec, S011_STEP_2, S011_STEP_2 + 0.22),
    0.12,
  );
  const step5 = snapPop(
    linearProg(sec, S011_STEP_3_PLACE, S011_STEP_3_PLACE + 0.22),
    0.12,
  );

  // L047 拉远时台阶整体轻微缩小下沉，给双纸卷腾空间
  const pullBackT =
    sec >= S012_START
      ? smoothStep(sec, S012_START, S012_START + 0.3) *
        (1 - smoothStep(sec, S013_END - 0.35, S013_END))
      : 0;
  const fadeOut = smoothStep(sec, S013_END - 0.3, S013_END);

  // V04 机械量尺与横挡板（L043 出现并逼近，L044 退开留刻度，贯穿至 L046 尾）
  const rulerIn = smoothStep(sec, S008_START + 0.1, S008_START + 0.36);
  const rulerOut = smoothStep(sec, S012_START - 0.1, S012_START + 0.22);
  const rulerOpacity = rulerIn * (1 - rulerOut);

  // 横挡板在 L043 压低逼近主角，L044 退回上方安全高度
  const barPress =
    smoothStep(sec, S008_RULER_PRESS, S008_RULER_PRESS + 0.28) *
    (1 - smoothStep(sec, S009_START, S009_START + 0.36));
  const barY = interpolate(barPress, [0, 1], [176, 232], CLAMP);

  // L043–L045 那块惹祸的超大示意模块（先被塞进台面 → L044 被 #2 放到地上 → L045 被主角按回地面后淡出）
  const bigBlockIn = smoothStep(sec, S008_BIG_BLOCK, S008_BIG_BLOCK + 0.2);
  const bigBlockPutDown = smoothStep(
    sec,
    S009_PUT_BLOCK_DOWN,
    S009_PUT_BLOCK_DOWN + 0.32,
  );
  const bigBlockTryLift =
    sec >= S010_WRITE_SQRT && sec < S010_SWAP_THIN + 0.3
      ? smoothStep(sec, S010_WRITE_SQRT + 0.1, S010_SWAP_THIN - 0.1) *
        (1 - smoothStep(sec, S010_SWAP_THIN, S010_SWAP_THIN + 0.22))
      : 0;
  const bigBlockOut = smoothStep(sec, S010_END - 0.2, S010_END + 0.1);
  const showBigBlock =
    sec >= S008_BIG_BLOCK && sec <= S010_END + 0.12 && bigBlockOut < 0.99;

  // L044 平台休息小凳
  const stoolOpacity =
    sec >= S009_START && sec <= S010_START + 0.25
      ? smoothStep(sec, S009_START, S009_SIT_DOWN) *
        (1 - smoothStep(sec, S010_START - 0.08, S010_START + 0.22))
      : 0;

  // L045 主角在板上写下 m ≍ √x
  const sqrtBadge =
    sec >= S010_WRITE_SQRT && sec <= S012_START + 0.1
      ? snapPop(linearProg(sec, S010_WRITE_SQRT, S010_WRITE_SQRT + 0.2), 0.14) *
        (1 - smoothStep(sec, S012_START - 0.2, S012_START + 0.1))
      : 0;

  const builtSteps = [
    { pop: step1, y: 506, w: 340, label: "Θ₁", pTag: "p¹" },
    { pop: step2, y: 478, w: 310, label: "Θ₂ · PLATFORM", pTag: "p²" },
    { pop: step3, y: 452, w: 274, label: "Θ₃", pTag: "p³" },
    { pop: step4, y: 428, w: 242, label: "Θ₄", pTag: "p⁴" },
    { pop: step5, y: 404, w: 212, label: "Θ₅", pTag: "pᵐ" },
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `scale(${1 - pullBackT * 0.08})`,
        transformOrigin: "640px 532px",
        opacity: 1 - fadeOut,
        zIndex: 3,
        pointerEvents: "none",
      }}
    >
      <svg
        width={1280}
        height={720}
        viewBox="0 0 1280 720"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* V03 实体阶梯（中央 55% 区域内，底部严格贴住台面 y=532，绝不挡住外侧 #1/#4） */}
        {builtSteps.map((s, idx) => {
          if (s.pop <= 0.01) return null;
          const x = 640 - s.w / 2;
          return (
            <g
              key={idx}
              transform={`translate(0, ${(1 - s.pop) * 20})`}
              opacity={clamp01(s.pop * 1.4)}
            >
              {/* 硬阴影 */}
              <rect
                x={x + 6}
                y={s.y + 5}
                width={s.w}
                height={26}
                rx={7}
                fill={POP_PALETTE.ink}
              />
              {/* 奶油平板主体 */}
              <rect
                x={x}
                y={s.y}
                width={s.w}
                height={26}
                rx={7}
                fill={POP_PALETTE.cream}
                stroke={POP_PALETTE.ink}
                strokeWidth={3.8}
              />
              {/* 薄荷端面 */}
              <rect
                x={x + 2}
                y={s.y + 2}
                width={18}
                height={22}
                rx={4}
                fill={POP_PALETTE.mint}
              />
              {/* 两端冷灰连接扣 */}
              <rect
                x={x - 7}
                y={s.y + 6}
                width={10}
                height={14}
                rx={3}
                fill="#94A3B8"
                stroke={POP_PALETTE.ink}
                strokeWidth={2.5}
              />
              <rect
                x={x + s.w - 3}
                y={s.y + 6}
                width={10}
                height={14}
                rx={3}
                fill="#94A3B8"
                stroke={POP_PALETTE.ink}
                strokeWidth={2.5}
              />
              {/* 侧边 Θ 标记与 p 幂约束带 */}
              <text
                x={640}
                y={s.y + 17.5}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={12}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                {s.label}
              </text>
              <rect
                x={x + s.w - 44}
                y={s.y + 4}
                width={32}
                height={18}
                rx={5}
                fill={POP_PALETTE.yellow}
                stroke={POP_PALETTE.ink}
                strokeWidth={2}
              />
              <text
                x={x + s.w - 28}
                y={s.y + 16.5}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={10.5}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                {s.pTag}
              </text>
            </g>
          );
        })}

        {/* L044 平台小凳 */}
        {stoolOpacity > 0.01 && (
          <g opacity={stoolOpacity}>
            <rect
              x={608}
              y={456}
              width={64}
              height={12}
              rx={4}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.2}
            />
            <line
              x1={620}
              y1={468}
              x2={616}
              y2={478}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <line
              x1={660}
              y1={468}
              x2={664}
              y2={478}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* L043–L045 那块超大示意模块（惹祸 → 放下 → L045 试探举起被轻按回地面） */}
        {showBigBlock && (
          <g
            transform={`translate(${interpolate(bigBlockPutDown, [0, 1], [442, 418], CLAMP)}, ${
              interpolate(bigBlockPutDown, [0, 1], [358, 480], CLAMP) -
              bigBlockTryLift * 32
            })`}
            opacity={bigBlockIn * (1 - bigBlockOut)}
          >
            <rect
              x={4}
              y={4}
              width={76}
              height={44}
              rx={8}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={0}
              y={0}
              width={76}
              height={44}
              rx={8}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3.6}
            />
            <text
              x={38}
              y={27}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={14}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              Θ MAX
            </text>
          </g>
        )}

        {/* V04 冷灰机械量尺 + 硬边透视大小代价横挡板（位于右侧平台边缘 x=826） */}
        {rulerOpacity > 0.01 && (
          <g opacity={rulerOpacity}>
            {/* 立柱量尺 */}
            <rect
              x={826}
              y={136}
              width={26}
              height={394}
              rx={6}
              fill="#94A3B8"
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            {/* 刻度线 */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
              <line
                key={k}
                x1={826}
                y1={164 + k * 36}
                x2={k % 2 === 0 ? 842 : 836}
                y2={164 + k * 36}
                stroke={POP_PALETTE.ink}
                strokeWidth={2.8}
              />
            ))}
            <text
              x={839}
              y={124}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={11.5}
              fontWeight={900}
              fill="#CBD5E1"
            >
              SIZE COST
            </text>

            {/* 可移动硬边透视横挡板（L043 逼近主角头顶，L044 退开留刻度） */}
            <g transform={`translate(0, ${barY})`}>
              {/* 危险斜纹警示端 */}
              <polygon
                points="526,6 828,6 828,28 536,28"
                fill={POP_PALETTE.ink}
              />
              <polygon
                points="520,0 826,0 826,24 530,24"
                fill={barPress > 0.3 ? POP_PALETTE.yellow : "#CBD5E1"}
                stroke={POP_PALETTE.ink}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              {/* 机械滑套 */}
              <rect
                x={818}
                y={-6}
                width={42}
                height={36}
                rx={6}
                fill="#64748B"
                stroke={POP_PALETTE.ink}
                strokeWidth={3.8}
              />
              <text
                x={674}
                y={16.5}
                textAnchor="middle"
                fontFamily={TERMINAL_MONO_FONT}
                fontSize={12}
                fontWeight={900}
                fill={POP_PALETTE.ink}
              >
                {barPress > 0.3 ? "HEIGHT / SIZE LIMIT ▼" : "COST SCALE"}
              </text>
            </g>
          </g>
        )}

        {/* L045 主角写下的 m ≍ √x 目标牌（位于退开的横挡板上方，零重叠） */}
        {sqrtBadge > 0.02 && (
          <g
            transform={`translate(640, 114) scale(${sqrtBadge})`}
            style={{ transformOrigin: "0px 0px" }}
          >
            <rect
              x={-68}
              y={-22}
              width={142}
              height={46}
              rx={10}
              fill={POP_PALETTE.ink}
            />
            <rect
              x={-72}
              y={-26}
              width={142}
              height={46}
              rx={10}
              fill={POP_PALETTE.mintLight}
              stroke={POP_PALETTE.ink}
              strokeWidth={4}
            />
            <text
              x={-1}
              y={4}
              textAnchor="middle"
              fontFamily={TERMINAL_MONO_FONT}
              fontSize={20}
              fontWeight={900}
              fill={POP_PALETTE.ink}
            >
              m ≍ √x
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
