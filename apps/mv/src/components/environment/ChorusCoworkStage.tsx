import React from "react";
import { interpolate } from "remotion";
import { clamp01, smoothStep } from "../../animation/clawd/motion-style";
import { CLAWD_TERRACOTTA, POP_PALETTE } from "../../styles/palette";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const MONO_FONT =
  '"JetBrains Mono", "Cascadia Code", "Fira Code", "Consolas", monospace';

/** 弹性 Snap-Lock 缩放曲线 */
function snapPopScale(elapsed: number, dur = 0.16): number {
  if (elapsed <= 0) return 0;
  if (elapsed >= dur) return 1;
  const t = elapsed / dur;
  if (t < 0.52) {
    const u = t / 0.52;
    return (1 - (1 - u) ** 3) * 1.12;
  }
  const u = (t - 0.52) / 0.48;
  return 1.12 - 0.12 * (1 - (1 - u) ** 2);
}

/** 手绘四角星芒路径 */
function fourPointStarPath(r: number): string {
  const inner = r * 0.28;
  return `M 0 ${-r} Q ${inner * 0.45} ${-inner * 0.45} ${r} 0 Q ${inner * 0.45} ${inner * 0.45} 0 ${r} Q ${-inner * 0.45} ${inner * 0.45} ${-r} 0 Q ${-inner * 0.45} ${-inner * 0.45} 0 ${-r} Z`;
}

const DOC_FILES = [
  "README.md",
  "architecture.md",
  "api-spec.md",
  "roadmap.md",
  "decisions.md",
  "timeline.md",
  "contributing.md",
  "changelog.md",
] as const;

const DOC_PREVIEW_LINES = [
  { kind: "h1", text: "# Architecture Overview" },
  { kind: "p", text: "Core pipeline & state flow" },
  { kind: "h2", text: "## 1. Modules & Entry" },
  { kind: "code", text: "export function resolveStage()" },
  { kind: "p", text: "Deterministic frame mapping" },
  { kind: "h2", text: "## 2. Agent Contracts" },
  { kind: "code", text: "validate(schema, payload)" },
  { kind: "p", text: "Idempotent batch operations" },
  { kind: "h2", text: "## 3. Sync & Verification" },
  { kind: "code", text: "npm run lint && check:repo" },
  { kind: "p", text: "Zero private asset leakage" },
  { kind: "h2", text: "## 4. Timeline Specs" },
  { kind: "code", text: "fps: 60, width: 2560" },
  { kind: "p", text: "Frame-exact cue alignment" },
] as const;

export interface ChorusQuickLearnDocsProps {
  sec: number;
  /** 从 L016 </> 贴纸接管并开始变形放大的时刻 */
  morphStartSec: number;
  /** 完全展开成 Git 文档窗口（开始慢速辨认期）的时刻 */
  morphEndSec: number;
  /** 开始极速狂滚到看不清的时刻 */
  fastScrollStartSec: number;
  /** 极速狂滚刹停并显示 ✓ 完成的时刻 */
  doneSec: number;
  /** 窗口开始向右收起的时刻 */
  exitStartSec: number;
  /** 窗口完全消失的时刻 */
  exitEndSec: number;
}

/**
 * L017 前半句（I'm quick to learn）：
 * - 承接 L016 百宝箱留下的 </> 青柠贴纸小牌（起始中心 650, 376），在舞台右侧（中心 915, 290）
 *   丝滑放大并变形为克制扁平的 Git 项目文档窗口（保留青柠绿分支/高亮作为色彩血脉延续，
 *   遵守 AGENTS.md 终端语言与漫画语言分工，不把文档窗口画成粗黑边贴纸）；
 * - 先慢速清晰展示目录树 + Markdown 预览，再指数级狂飙滚动成残影色条流，最后刹停闪出 ✓ 48 docs indexed。
 */
export const ChorusQuickLearnDocs: React.FC<ChorusQuickLearnDocsProps> = ({
  sec,
  morphStartSec,
  morphEndSec,
  fastScrollStartSec,
  doneSec,
  exitStartSec,
  exitEndSec,
}) => {
  if (sec < morphStartSec - 0.01 || sec > exitEndSec + 0.03) return null;

  // 起点与 L016 ChorusGiftBox 中 code 符号位置严格对齐：(762 - 112, 534 - 158) = (650, 376)
  const startCx = 650;
  const startCy = 376;
  const targetCx = 918;
  const targetCy = 294;

  const morphT = smoothStep(sec, morphStartSec, morphEndSec);
  const exitT = smoothStep(sec, exitStartSec, exitEndSec);

  const cx = interpolate(morphT, [0, 1], [startCx, targetCx], CLAMP) + exitT * 96;
  const cy = interpolate(morphT, [0, 1], [startCy, targetCy], CLAMP) - exitT * 14;
  const w = interpolate(morphT, [0, 1], [76, 476], CLAMP) * (1 - exitT * 0.25);
  const h = interpolate(morphT, [0, 1], [54, 296], CLAMP) * (1 - exitT * 0.25);
  const opacity = 1 - exitT;

  // 贴纸风外壳在变形前半段迅速淡出，扁平文档窗口内容在后半段清晰显露
  const stickerAlpha = 1 - smoothStep(morphT, 0.15, 0.62);
  const windowAlpha = smoothStep(morphT, 0.32, 0.85);

  // 滚动节奏：慢速辨认期（清晰可读） -> 极速狂滚期（指数飙升 + 高速残影） -> 刹停完成
  const isFast = sec >= fastScrollStartSec && sec < doneSec;
  const isDone = sec >= doneSec;

  const slowElapsed = clamp01(
    (sec - morphEndSec) / Math.max(0.01, fastScrollStartSec - morphEndSec),
  );
  const fastElapsed = clamp01(
    (sec - fastScrollStartSec) / Math.max(0.01, doneSec - fastScrollStartSec),
  );

  // 慢速阶段高亮从第 0 行缓慢走到第 2 行；极速阶段疯狂飞滚
  const activeFileIndex = isDone
    ? DOC_FILES.length - 1
    : isFast
      ? Math.floor(2 + fastElapsed * fastElapsed * 56) % DOC_FILES.length
      : Math.min(2, Math.floor(slowElapsed * 2.6));

  // 右侧预览区滚动偏移
  const slowScrollPx = slowElapsed * 26;
  const fastScrollPx = 26 + fastElapsed ** 2.3 * 1650;
  const scrollPx = isDone ? 120 : isFast ? fastScrollPx : slowScrollPx;

  // 极速残影强度（越滚越模糊到看不清）
  const blurIntensity = isFast ? smoothStep(fastElapsed, 0.12, 0.45) : 0;

  // 已读文档计数：2/48 -> 48/48
  const docsRead = isDone
    ? 48
    : isFast
      ? Math.min(48, Math.round(3 + fastElapsed ** 1.7 * 45))
      : Math.min(3, 1 + Math.floor(slowElapsed * 2.6));

  // 完成瞬间的 ✓ 徽章弹性弹出
  const donePop = isDone ? snapPopScale(sec - doneSec, 0.16) : 0;

  const x0 = cx - w / 2;
  const y0 = cy - h / 2;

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
      <defs>
        <clipPath id="l017-doc-body-clip">
          <rect x={x0 + 1} y={y0 + 36} width={Math.max(1, w - 2)} height={Math.max(1, h - 37)} rx={6} />
        </clipPath>
      </defs>

      <g opacity={opacity}>
        {/* 阶段 A：扁平极客 Git 项目文档窗口主体（随 morphT 清晰成形） */}
        {windowAlpha > 0.02 && (
          <g opacity={windowAlpha}>
            {/* 柔和深色底托，保持终端语言克制扁平，无粗贴纸边 */}
            <rect
              x={x0}
              y={y0}
              width={w}
              height={h}
              rx={10}
              fill="#11131C"
              stroke="rgba(166, 232, 107, 0.42)"
              strokeWidth={1.6}
            />

            {/* 顶部精简 Repo 路径栏 */}
            <path
              d={`M ${x0 + 10} ${y0} L ${x0 + w - 10} ${y0} Q ${x0 + w} ${y0} ${x0 + w} ${y0 + 10} L ${x0 + w} ${y0 + 36} L ${x0} ${y0 + 36} L ${x0} ${y0 + 10} Q ${x0} ${y0} ${x0 + 10} ${y0} Z`}
              fill="#191D2B"
            />
            <line
              x1={x0}
              y1={y0 + 36}
              x2={x0 + w}
              y2={y0 + 36}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth={1}
            />

            {/* 顶栏左侧：青柠绿 </> 血脉标识 + repo/docs */}
            <rect
              x={x0 + 12}
              y={y0 + 9}
              width={26}
              height={18}
              rx={4}
              fill="rgba(166, 232, 107, 0.16)"
              stroke={POP_PALETTE.lime}
              strokeWidth={1.2}
            />
            <text
              x={x0 + 25}
              y={y0 + 21.5}
              textAnchor="middle"
              fontFamily={MONO_FONT}
              fontSize={10}
              fontWeight={700}
              fill={POP_PALETTE.lime}
            >
              {"</>"}
            </text>
            <text
              x={x0 + 47}
              y={y0 + 22}
              fontFamily={MONO_FONT}
              fontSize={12.5}
              fontWeight={600}
              fill="#E2E8F0"
            >
              repo/docs/
            </text>
            <rect
              x={x0 + 132}
              y={y0 + 10}
              width={48}
              height={16}
              rx={4}
              fill="rgba(62, 214, 197, 0.14)"
            />
            <text
              x={x0 + 156}
              y={y0 + 21.5}
              textAnchor="middle"
              fontFamily={MONO_FONT}
              fontSize={10.5}
              fill={POP_PALETTE.mint}
            >
              main
            </text>

            {/* 顶栏右侧：实时读取进度 / 完成标 */}
            <text
              x={x0 + w - 14}
              y={y0 + 22}
              textAnchor="end"
              fontFamily={MONO_FONT}
              fontSize={11.5}
              fontWeight={700}
              fill={isDone ? POP_PALETTE.lime : "#94A3B8"}
            >
              {isDone ? "✓ 48/48 indexed" : `${docsRead}/48 docs`}
            </text>

            {/* 主体内容区（左目录树 + 右 Markdown 预览） */}
            <g clipPath="url(#l017-doc-body-clip)">
              {/* 左右分隔线 */}
              <line
                x1={x0 + 154}
                y1={y0 + 36}
                x2={x0 + 154}
                y2={y0 + h}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1}
              />

              {/* 左侧 Git 文件目录树 */}
              <g>
                <text
                  x={x0 + 14}
                  y={y0 + 56}
                  fontFamily={MONO_FONT}
                  fontSize={10.5}
                  fontWeight={700}
                  fill="#64748B"
                >
                  ▾ docs/
                </text>
                {DOC_FILES.map((file, idx) => {
                  const rowY = y0 + 70 + idx * 26;
                  const isActive = idx === activeFileIndex;
                  return (
                    <g key={file}>
                      {isActive && (
                        <rect
                          x={x0 + 8}
                          y={rowY - 12}
                          width={138}
                          height={21}
                          rx={4}
                          fill="rgba(166, 232, 107, 0.16)"
                        />
                      )}
                      <text
                        x={x0 + 22}
                        y={rowY + 2}
                        fontFamily={MONO_FONT}
                        fontSize={11.5}
                        fontWeight={isActive ? 700 : 400}
                        fill={isActive ? POP_PALETTE.lime : "#94A3B8"}
                        opacity={1 - blurIntensity * 0.45}
                      >
                        {file}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* 右侧文档内容区：慢速清晰文本 → 极速模糊色条流 */}
              <g>
                {/* 清晰文本层（极速滚动时淡出成残影） */}
                {1 - blurIntensity * 0.88 > 0.04 && (
                  <g opacity={1 - blurIntensity * 0.88}>
                    {DOC_PREVIEW_LINES.map((line, idx) => {
                      const ly = y0 + 62 + idx * 24 - (scrollPx % 160);
                      const fill =
                        line.kind === "h1"
                          ? POP_PALETTE.cream
                          : line.kind === "h2"
                            ? POP_PALETTE.mint
                            : line.kind === "code"
                              ? POP_PALETTE.lime
                              : "#94A3B8";
                      return (
                        <text
                          key={idx}
                          x={x0 + 170}
                          y={ly}
                          fontFamily={MONO_FONT}
                          fontSize={line.kind === "h1" ? 13.5 : 11.5}
                          fontWeight={line.kind === "h1" || line.kind === "h2" ? 700 : 400}
                          fill={fill}
                        >
                          {line.text}
                        </text>
                      );
                    })}
                  </g>
                )}

                {/* 极速狂滚时的竖向残影色条流（快到看不清字！） */}
                {blurIntensity > 0.05 && (
                  <g opacity={blurIntensity * 0.92}>
                    {Array.from({ length: 14 }, (_, i) => {
                      const speedOffset = ((scrollPx * 1.4 + i * 31) % 280) - 20;
                      const barW = 70 + ((i * 53) % 195);
                      const barH = i % 3 === 0 ? 11 : 7;
                      const barColor =
                        i % 4 === 0
                          ? POP_PALETTE.lime
                          : i % 4 === 1
                            ? POP_PALETTE.mint
                            : i % 4 === 2
                              ? POP_PALETTE.cream
                              : "#64748B";
                      return (
                        <g key={i}>
                          <rect
                            x={x0 + 170}
                            y={y0 + 46 + speedOffset}
                            width={barW}
                            height={barH}
                            rx={3}
                            fill={barColor}
                            opacity={0.72}
                          />
                          {/* 向上拉丝拖尾 */}
                          <rect
                            x={x0 + 170}
                            y={y0 + 46 + speedOffset + barH}
                            width={barW * 0.76}
                            height={14}
                            rx={2}
                            fill={barColor}
                            opacity={0.18}
                          />
                        </g>
                      );
                    })}
                    {/* 右侧高速滚动条滑块狂飙 */}
                    <rect
                      x={x0 + w - 9}
                      y={y0 + 44 + ((scrollPx * 0.9) % (h - 90))}
                      width={4}
                      height={36}
                      rx={2}
                      fill={POP_PALETTE.lime}
                    />
                  </g>
                )}
              </g>
            </g>

            {/* 读完刹停瞬间：右下角干脆弹出青柠绿 ✓ Got it! 胶囊 */}
            {isDone && donePop > 0.02 && (
              <g
                transform={`translate(${x0 + w - 76}, ${y0 + h - 30}) scale(${donePop})`}
              >
                <rect
                  x={-58}
                  y={-15}
                  width={116}
                  height={30}
                  rx={8}
                  fill={POP_PALETTE.lime}
                  stroke="#0F172A"
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={4.5}
                  textAnchor="middle"
                  fontFamily={MONO_FONT}
                  fontSize={13}
                  fontWeight={800}
                  fill="#0F172A"
                >
                  ✓ Got it!
                </text>
              </g>
            )}
          </g>
        )}

        {/* 阶段 B：变形起始瞬间保留 L016 </> 波普贴纸外观并丝滑淡出，实现零跳变交接 */}
        {stickerAlpha > 0.02 && (
          <g
            transform={`translate(${cx}, ${cy}) rotate(${interpolate(morphT, [0, 0.5], [-13, 0], CLAMP)}) scale(${w / 76}, ${h / 54})`}
            opacity={stickerAlpha}
          >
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
      </g>
    </svg>
  );
};

export interface ChorusCoworkPanelProps {
  sec: number;
  /** Cowork 切换控件入场时刻 */
  panelEnterSec: number;
  /** 人类鼠标光标点击激活 Cowork 的时刻 */
  clickSec: number;
  /** 左侧小 Clawd spawn 亮相并打勾第一项的时刻 */
  spawnSec: number;
  /** 控件与人类光标收起时刻 */
  exitStartSec: number;
  /** 控件完全消失时刻 */
  exitEndSec: number;
}

/**
 * L017 后半句（and I can work with people in a team）：
 * - 舞台左上方展示极具辨识度的 Claude Desktop 顶部三段切换控件 `[ Chat | Cowork | Code ]`；
 * - 画外人类白色鼠标光标移入并点击激活 `Cowork`（高亮为 Claude 陶土橙 #D87757），
 *   下方展开人类协作指令卡（人类头像圆标 + `📁 project/` + 3 条待办清单），
 *   并在 70.620s 小 Clawd spawn 瞬间于左侧台面爆出短促召唤星芒、第一项待办同步打勾 ☑。
 */
export const ChorusCoworkPanel: React.FC<ChorusCoworkPanelProps> = ({
  sec,
  panelEnterSec,
  clickSec,
  spawnSec,
  exitStartSec,
  exitEndSec,
}) => {
  if (sec < panelEnterSec - 0.02 || sec > exitEndSec + 0.04) return null;

  const enterScale = snapPopScale(sec - panelEnterSec, 0.16);
  const exitT = smoothStep(sec, exitStartSec, exitEndSec);
  const scale = enterScale * (1 - exitT * 0.22);
  const opacity = clamp01((sec - panelEnterSec) / 0.05) * (1 - exitT);

  const isCoworkActive = sec >= clickSec;
  const cardOpenT = isCoworkActive ? smoothStep(sec, clickSec, clickSec + 0.16) : 0;
  const isSpawned = sec >= spawnSec;

  // 面板位于舞台中上方偏左（中心 x = 428, y = 148），正下方衔接左侧 spawn 的小 Clawd (x = 375)
  const panelCx = 428;
  const switcherY = 122;

  // 人类白色鼠标光标轨迹：从右侧进入 -> 精准落到 Cowork 按钮中心 -> 点击按压 -> 轻抬退开
  const cursorMoveT = smoothStep(sec, panelEnterSec + 0.04, clickSec - 0.02);
  const cursorX = interpolate(cursorMoveT, [0, 1], [590, panelCx + 6], CLAMP);
  const cursorY = interpolate(cursorMoveT, [0, 1], [202, switcherY + 4], CLAMP);
  const clickPress =
    sec >= clickSec - 0.03 && sec <= clickSec + 0.09
      ? Math.sin(clamp01((sec - (clickSec - 0.03)) / 0.12) * Math.PI)
      : 0;

  // 点击瞬间的涟漪圆环
  const clickRippleT = clamp01((sec - clickSec) / 0.2);
  const showClickRipple = sec >= clickSec && sec <= clickSec + 0.21;

  // 小 Clawd 在左侧台面 (x = 640 - 265 = 375, y = 472) spawn 瞬间的短促星芒
  const spawnFxT = clamp01((sec - spawnSec) / 0.22);
  const showSpawnFx = sec >= spawnSec && sec <= spawnSec + 0.24;

  return (
    <svg
      width={1280}
      height={720}
      viewBox="0 0 1280 720"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 8,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      {/* 1. 左侧台面小 Clawd spawn 瞬间的极短促星芒与脉冲弧 */}
      {showSpawnFx && (
        <g transform="translate(375, 466)" opacity={1 - spawnFxT}>
          {[
            { ang: -155, len: 28, c: POP_PALETTE.yellow },
            { ang: -115, len: 34, c: POP_PALETTE.mint },
            { ang: -65, len: 34, c: POP_PALETTE.pink },
            { ang: -25, len: 28, c: POP_PALETTE.yellow },
          ].map((ray, i) => {
            const rad = (ray.ang * Math.PI) / 180;
            const d0 = 38 + spawnFxT * 24;
            const d1 = d0 + ray.len * (1 - spawnFxT * 0.35);
            return (
              <line
                key={i}
                x1={Math.cos(rad) * d0}
                y1={Math.sin(rad) * d0}
                x2={Math.cos(rad) * d1}
                y2={Math.sin(rad) * d1}
                stroke={ray.c}
                strokeWidth={5 * (1 - spawnFxT * 0.4)}
                strokeLinecap="round"
              />
            );
          })}
          <g transform={`translate(-66, -54) scale(${1 - spawnFxT * 0.35})`}>
            <path
              d={fourPointStarPath(14)}
              fill={POP_PALETTE.yellow}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
          <g transform={`translate(66, -48) scale(${1 - spawnFxT * 0.35})`}>
            <path
              d={fourPointStarPath(12)}
              fill={POP_PALETTE.mint}
              stroke={POP_PALETTE.ink}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* 2. Claude Desktop Cowork 控件 + 人类协作任务卡 */}
      <g
        transform={`translate(${panelCx}, ${switcherY - exitT * 18}) scale(${scale})`}
        opacity={opacity}
      >
        {/* 顶部三段切换胶囊：[ Chat ] [ Cowork ] [ Code ] */}
        <rect
          x={-168}
          y={-24}
          width={336}
          height={48}
          rx={14}
          fill="#161822"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1.5}
        />

        {/* 选中滑块（从 Chat 顺滑切到 Cowork，亮起 Claude 陶土橙 #D87757） */}
        <rect
          x={interpolate(cardOpenT, [0, 1], [-162, -55], CLAMP)}
          y={-18}
          width={110}
          height={36}
          rx={10}
          fill={isCoworkActive ? CLAWD_TERRACOTTA : "#282C3C"}
        />

        {/* Tab 1: Chat */}
        <g transform="translate(-108, 0)">
          <rect
            x={-36}
            y={-7}
            width={14}
            height={11}
            rx={3}
            fill="none"
            stroke={!isCoworkActive ? "#FFF7E6" : "#94A3B8"}
            strokeWidth={1.8}
          />
          <text
            x={8}
            y={4.5}
            textAnchor="middle"
            fontFamily={MONO_FONT}
            fontSize={13}
            fontWeight={600}
            fill={!isCoworkActive ? "#FFF7E6" : "#94A3B8"}
          >
            Chat
          </text>
        </g>

        {/* Tab 2: Cowork（明确标识：协作双人/工作区星芒图标 + Cowork 标签） */}
        <g transform="translate(0, 0)">
          {/* 极简 Cowork 图标：小文件夹/工作区 + 协同双点 */}
          <g transform="translate(-36, 0)">
            <rect
              x={-8}
              y={-6}
              width={16}
              height={12}
              rx={3}
              fill="none"
              stroke={isCoworkActive ? "#FFF7E6" : "#CBD5E1"}
              strokeWidth={1.8}
            />
            <circle cx={-2.8} cy={0} r={2} fill={isCoworkActive ? "#FFF7E6" : "#CBD5E1"} />
            <circle cx={3.2} cy={0} r={2} fill={isCoworkActive ? "#FFF7E6" : "#CBD5E1"} />
          </g>
          <text
            x={14}
            y={4.5}
            textAnchor="middle"
            fontFamily={MONO_FONT}
            fontSize={13.5}
            fontWeight={800}
            fill={isCoworkActive ? "#FFFFFF" : "#CBD5E1"}
          >
            Cowork
          </text>
        </g>

        {/* Tab 3: Code */}
        <g transform="translate(110, 0)">
          <text
            x={-2}
            y={4.5}
            textAnchor="middle"
            fontFamily={MONO_FONT}
            fontSize={13}
            fontWeight={600}
            fill="#94A3B8"
          >
            {"</> Code"}
          </text>
        </g>

        {/* 点击 Cowork 瞬间的短促涟漪反馈 */}
        {showClickRipple && (
          <circle
            cx={6}
            cy={4}
            r={8 + clickRippleT * 26}
            fill="none"
            stroke={POP_PALETTE.cream}
            strokeWidth={2.5 * (1 - clickRippleT)}
            opacity={1 - clickRippleT}
          />
        )}

        {/* 下方展开的 Cowork 人类协作任务卡（明确体现人类发起任务 + 本地文件夹 + 待办清单） */}
        {cardOpenT > 0.02 && (
          <g
            transform={`translate(0, ${38 + (1 - cardOpenT) * -10}) scale(1, ${0.7 + 0.3 * cardOpenT})`}
            opacity={cardOpenT}
          >
            <rect
              x={-168}
              y={0}
              width={336}
              height={118}
              rx={12}
              fill="#141620"
              stroke="rgba(216, 119, 87, 0.5)"
              strokeWidth={1.5}
            />

            {/* 人类协作行：极简人类头像圆标 + 请求文本 */}
            <circle cx={-144} cy={24} r={11} fill={POP_PALETTE.mint} />
            <circle cx={-144} cy={21} r={3.6} fill="#141620" />
            <path
              d="M -150 30 Q -144 25 -138 30"
              fill="none"
              stroke="#141620"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <text
              x={-125}
              y={22}
              fontFamily={MONO_FONT}
              fontSize={11.5}
              fontWeight={700}
              fill="#F8FAFC"
            >
              Human ·
            </text>
            {/* 手绘极简矢量文件夹图标（替代 Emoji） */}
            <path
              d="M -69 14 L -64 14 L -62 16 L -55 16 L -55 23 L -69 23 Z"
              fill={POP_PALETTE.yellow}
              stroke="#141620"
              strokeWidth={1}
              strokeLinejoin="round"
            />
            <text
              x={-50}
              y={22}
              fontFamily={MONO_FONT}
              fontSize={11.5}
              fontWeight={700}
              fill={POP_PALETTE.cream}
            >
              project/
            </text>
            <text
              x={-125}
              y={37}
              fontFamily={MONO_FONT}
              fontSize={11}
              fill="#94A3B8"
            >
              &quot;Let&apos;s ship this feature together!&quot;
            </text>

            <line
              x1={-154}
              y1={49}
              x2={154}
              y2={49}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1}
            />

            {/* Cowork 实时 To-Do 清单 */}
            {[
              { label: "Spawn teammate agent", done: isSpawned },
              { label: "Split docs & build tasks", done: sec >= spawnSec + 0.35 },
              { label: "Review deliverables", done: false },
            ].map((task, idx) => {
              const ty = 67 + idx * 20;
              return (
                <g key={task.label}>
                  <rect
                    x={-150}
                    y={ty - 10}
                    width={12}
                    height={12}
                    rx={3}
                    fill={task.done ? POP_PALETTE.lime : "none"}
                    stroke={task.done ? POP_PALETTE.lime : "#64748B"}
                    strokeWidth={1.5}
                  />
                  {task.done && (
                    <path
                      d={`M -148 ${ty - 4} L -145 ${ty - 1} L -140 ${ty - 8}`}
                      fill="none"
                      stroke="#141620"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  <text
                    x={-130}
                    y={ty}
                    fontFamily={MONO_FONT}
                    fontSize={11.5}
                    fill={task.done ? POP_PALETTE.cream : "#CBD5E1"}
                  >
                    {task.label}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </g>

      {/* 3. 人类白色指针光标（点击后自然淡出） */}
      {sec < spawnSec + 0.25 && (
        <g
          transform={`translate(${cursorX}, ${cursorY}) scale(${1 - clickPress * 0.18})`}
          opacity={opacity * (1 - smoothStep(sec, spawnSec - 0.1, spawnSec + 0.18))}
        >
          <path
            d="M 0 0 L 0 24 L 6.5 18.5 L 11.5 28 L 15 26.2 L 10 16.8 L 18 16.5 Z"
            fill="#FFFFFF"
            stroke="#11131C"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};
