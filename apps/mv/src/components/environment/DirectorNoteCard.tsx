import React from "react";
import { clamp01 } from "../../animation/clawd/motion-style";
import { CLAWD_TERRACOTTA, CN_SANS_FONT, POP_PALETTE, TERMINAL_MONO_FONT } from "../../styles/palette";

interface DirectorNoteEntry {
  id: string;
  startSec: number;
  endSec: number;
  /** 段落标记（如 L005–L006） */
  range: string;
  /** 呼应的 Claude Code 功能 / 彩蛋标签 */
  feature: string;
  /** 主题点缀色 */
  accent: string;
  /** 本段脚本设计说明（1–2 句） */
  note: string;
}

const DIRECTOR_NOTES: readonly DirectorNoteEntry[] = [
  {
    id: "preshow",
    startSec: -4.0,
    endSec: 0.0,
    range: "PRE-SHOW",
    feature: "开场致意",
    accent: POP_PALETTE.yellow,
    note: "电子琴提前就位，Clawd 先招手再闭眼深呼吸，为全曲自我推销拉开舞台帷幕。",
  },
  {
    id: "intro",
    startSec: 0.0,
    endSec: 18.463,
    range: "INTRO",
    feature: "音游谱面 · 节拍引擎",
    accent: CLAWD_TERRACOTTA,
    note: "手眼同步弹奏三键小合成器，中央 4 轨下落谱面随 Bass 切入升级，建立精准节奏基线。",
  },
  {
    id: "l001",
    startSec: 18.463,
    endSec: 22.721,
    range: "L001",
    feature: "主动交互 · 聚光追随",
    accent: POP_PALETTE.yellow,
    note: "奋力挥爪喊出 Hey 召来聚光灯并三小跳追进光心，表现主动承接任务的元气感。",
  },
  {
    id: "l002",
    startSec: 22.721,
    endSec: 27.161,
    range: "L002",
    feature: "Prompt 提问 · 鹈鹕梗",
    accent: POP_PALETTE.mint,
    note: "卡拍弹出修 Bug、重构、量子与「画骑自行车的鹈鹕」经典 LLM 评测梗，回应用户任意提问。",
  },
  {
    id: "l003-l004",
    startSec: 27.161,
    endSec: 34.4,
    range: "L003–L004",
    feature: "Tool Use · 工具链展开",
    accent: POP_PALETTE.pink,
    note: "「とくい → 得意な」合字触发背后 6 支工具杆展开，隐喻代码、终端、检索等多工具协同调用。",
  },
  {
    id: "l064",
    startSec: 34.4,
    endSec: 36.371,
    range: "L064",
    feature: "终端待命 · Standby",
    accent: CLAWD_TERRACOTTA,
    note: "纵身跳进台面小洞潜入终端，底部切入 standby 待命，为下一句 CLI 召唤做无缝铺垫。",
  },
  {
    id: "l005-l006",
    startSec: 36.371,
    endSec: 40.828,
    range: "L005–L006",
    feature: "Claude Code CLI · 365天",
    accent: POP_PALETTE.lime,
    note: "终端输入 claude 瞬间弹窗现身，GitHub 365 天绿格热力图呼应全年无休、随叫随到。",
  },
  {
    id: "l007-l008",
    startSec: 40.828,
    endSec: 45.36,
    range: "L007–L008",
    feature: "多语言理解",
    accent: POP_PALETTE.mint,
    note: "环绕弹出多语种漫画气泡并自然领会语义，表现流畅的多语言交流与理解能力。",
  },
  {
    id: "l009-l010",
    startSec: 45.36,
    endSec: 49.892,
    range: "L009–L010",
    feature: "Pre-training · 预训练时期",
    accent: POP_PALETTE.yellow,
    note: "将「初中时门门第一」类比大模型的预训练（Pre-training）时期：在参数流背景下捧书速览，隐喻海量语料与全学科知识的打底积累。",
  },
  {
    id: "l011-l065",
    startSec: 49.892,
    endSec: 55.168,
    range: "L011–L065",
    feature: "技能编排 · Conductr 梗",
    accent: POP_PALETTE.pink,
    note: "吹响小号吹出指令谱带与两侧乐器图标（致敬虚拟乐队创意），以「ほら！」回弹帅气收束。",
  },
  {
    id: "l013-l014",
    startSec: 55.168,
    endSec: 62.689,
    range: "L013–L014",
    feature: "Spinner Verbs · 思考过热",
    accent: POP_PALETTE.yellow,
    note: "引用 Claude Code 思考等待时的经典 Spinner Verbs 趣味动词滚屏，演成「想得太入神冒烟过热」，再用 Superstar Dab 一键甩开包袱重拾自信。",
  },
  {
    id: "l015-l016",
    startSec: 62.689,
    endSec: 67.495,
    range: "L015–L016",
    feature: "需求命中 · 副歌交互",
    accent: POP_PALETTE.mint,
    note: "副歌首轮「Try me!」亮出精准匹配需求的道具盒，把产品价值转成直给的舞台交互。",
  },
  {
    id: "l017-l018",
    startSec: 67.495,
    endSec: 73.975,
    range: "L017–L018",
    feature: "代码库速读 · Subagents",
    accent: POP_PALETTE.lime,
    note: "举放大镜速通 repo/docs 文档，随后召唤小 Clawd 分身叠罗汉，表现快速上手与多智能体协作。",
  },
  {
    id: "l019-l020",
    startSec: 73.975,
    endSec: 81.15,
    range: "L019–L020",
    feature: "斜杠命令 · /anything",
    accent: POP_PALETTE.mint,
    note: "展开 Claude Code `/` 命令补全菜单选中 /anything，切出 activities.md 逐项点亮全能清单。",
  },
  {
    id: "l021",
    startSec: 81.15,
    endSec: 83.496,
    range: "L021",
    feature: "Claudius · 卖钨块亏本",
    accent: POP_PALETTE.yellow,
    note: "致敬 Anthropic 办公室售货机实验 Claudius（Project Vend）：AI 店长真的进货了一堆钨块，还贴钱低价甩卖亏本，成了 AI 圈经典商务名场面。",
  },
  {
    id: "l022",
    startSec: 83.496,
    endSec: 85.531,
    range: "L022",
    feature: "Claude Plays · 直播玩游戏",
    accent: POP_PALETTE.mint,
    note: "致敬爆火的「Claude Plays」游戏直播：上方亮起 LIVE 方向键面板，Clawd 像踩跳舞机一样跟着方向指令节拍敲出连击。",
  },
  {
    id: "l023",
    startSec: 85.531,
    endSec: 90.25,
    range: "L023",
    feature: "Claude Code · /team 功能",
    accent: POP_PALETTE.pink,
    note: "呼应 Claude Code 的 `/team` 多智能体团队功能：四只戴不同帽子、挂工牌的小 Clawd 齐齐登场，一起开起全员派对。",
  },
  {
    id: "l024-l027",
    startSec: 90.25,
    endSec: 108.03,
    range: "L024–L027",
    feature: "Next-Token · Softmax",
    accent: POP_PALETTE.yellow,
    note: "系领带变身讲师吐槽套路太好猜，并用 Decoder-only 概率条把 predictable (99.4%) 拍进空槽。",
  },
  {
    id: "l028-l029",
    startSec: 108.03,
    endSec: 112.66,
    range: "L028–L029",
    feature: "Claude's Constitution",
    accent: POP_PALETTE.mint,
    note: "秒拒 rm -rf / 等危险攻击命令，卡片翻面展示安全、伦理、准则、有用四层价值优先级。",
  },
  {
    id: "l030-l031",
    startSec: 112.66,
    endSec: 117.16,
    range: "L030–L031",
    feature: "积极迭代 · MOTTO",
    accent: POP_PALETTE.yellow,
    note: "刻意做画面减法留白，画出波普上升箭头盖章 MOTTO ✓，并与台下小乐手眼神打拍子互动。",
  },
  {
    id: "l032-l034",
    startSec: 117.16,
    endSec: 125.841,
    range: "L032–L034",
    feature: "Dreams 伏笔 · Rate Limit",
    accent: POP_PALETTE.pink,
    note: "冲顶戴冠、记忆纸片叠出梦想台阶；随后 `/goal --no-stop` 全速冲刺却被限额弹窗急刹自嘲。",
  },
  {
    id: "l035-l038",
    startSec: 125.841,
    endSec: 137.62,
    range: "L035–L038",
    feature: "/goal · 黎曼猜想接单",
    accent: CLAWD_TERRACOTTA,
    note: "刚举牌自夸「什么都能做」，Levent 便在终端敲下 `/goal Prove the Riemann Hypothesis (RH)`。主角当场震惊砸牌，拉左右小分身碰头商量却全员愣住，只能深叹一口气硬着头皮开工。",
  },
  {
    id: "l039-l040",
    startSec: 137.62,
    endSec: 143.987,
    range: "L039–L040",
    feature: "热身算例 · 提箱底座",
    accent: POP_PALETTE.mint,
    note: "先把小素数 11、13、17、19 塞进整数提箱算出热身结果 184,756，刚得意就被「SIZE CHECK · NOT YET」浇冷水；提箱随后合盖压扁，化作整座证明台阶的第 0 级底座。",
  },
  {
    id: "l041-l042",
    startSec: 143.987,
    endSec: 148.44,
    range: "L041–L042",
    feature: "Step by step · 草稿叠砖",
    accent: POP_PALETTE.yellow,
    note: "呼应歌词「一步一步向上攀登」：两位助手背对主角埋头狂写推导，把撕下的草稿页折成厚纸砖从左右塞进脚下，让抽象的数学推演变成肉眼可见、逐级累积的阶梯。",
  },
  {
    id: "l043-l044",
    startSec: 148.44,
    endSec: 152.93,
    range: "L043–L044",
    feature: "Agent Dreams · 记忆整理",
    accent: POP_PALETTE.pink,
    note: "台阶展开成拐角休息平台，主角小憩时脑中浮现过往研究片段自行重排叠合——呼应 Anthropic「Agent Dreams」记忆整理机制（整理会话线索，而非重新预训练）。",
  },
  {
    id: "l045-l046",
    startSec: 152.93,
    endSec: 157.44,
    range: "L045–L046",
    feature: "m ≍ √x · Θ 升阶接力",
    accent: POP_PALETTE.mint,
    note: "收到提示「平衡整除增益与尺寸代价」后，平台左端立起步长路牌 m ≍ √x；随后接力叠起 Θ₁–Θ₅ 升阶模块（借鉴 Stepanov 多重零点思路），第三块时主角一个眼神示意轻放。",
  },
  {
    id: "l047-l048",
    startSec: 157.44,
    endSec: 162.48,
    range: "L047–L048",
    feature: "Re(s)=½ 零点 · Lean 4",
    accent: POP_PALETTE.yellow,
    note: "主角合掌消去相同主项 h、接住余项；视野升高后右侧亮起临界线 Re(s)=½，前 10 个非平凡零点按真实间距化作一列星光（隐喻零点共线），随后将 RH_proof.lean 投进 Lean 4 验证门。",
  },
  {
    id: "l049-l050",
    startSec: 162.48,
    endSec: 170.717,
    range: "L049–L050",
    feature: "Lean 4 三锁校验 · Q.E.D.",
    accent: POP_PALETTE.lime,
    note: "关键公式汇入窗口接受 statement、axioms、kernels 三重形式化校验；小分身过早举爪被按住，直到第三把锁打开、深墨 Q.E.D. 落为最后一级台阶，全员击掌并获 Levent 点赞。",
  },
  {
    id: "l051-l061",
    startSec: 170.717,
    endSec: 184.19,
    range: "L051–L061",
    feature: "三幕战绩卡 · 全员列队",
    accent: POP_PALETTE.yellow,
    note: "烟花后依次落下核心工具、团队安全、数学目标三张战绩卡；全员列队回望，卡片随视线逐一回应。",
  },
  {
    id: "l062-l063",
    startSec: 184.19,
    endSec: 195.8,
    range: "L062–L063",
    feature: "RÉSUMÉ 盖章 · 主角工牌",
    accent: POP_PALETTE.pink,
    note: "三卡合体钉上简历封面打出 ANY ROLE，Try me! 砸下朱红印章后缩成胸前工牌，齐摆 Pose 谢幕。",
  },
];

/**
 * 3D + CN 幕后解说轴专属：右上角紧凑导演/彩蛋笔记卡。
 * - 自动随音乐时间切换当前段落的脚本意图与呼应的 Claude Code 功能；
 * - 在 L047–L050 右侧出现 Re(s)=1/2 临界线（x=1010）时自动贴右收窄避让，不遮挡零点星光；
 * - 位于 zIndex 11（高于聚光灯空气层，低于终局熄灯层 zIndex 12），谢幕收光时自然淡入暗场。
 */
export const DirectorNoteCard: React.FC<{ sec: number }> = ({ sec }) => {
  const entry = DIRECTOR_NOTES.find((n) => sec >= n.startSec && sec < n.endSec);
  if (!entry) return null;

  const enterT = clamp01((sec - entry.startSec) / 0.24);
  const enterEase = 1 - (1 - enterT) ** 3;
  // 终局谢幕聚光收窄时同步淡出，把最后独照完全留给主角
  const finaleFade =
    entry.id === "l062-l063"
      ? 1 - clamp01((sec - 193.6) / 1.4)
      : 1;
  const opacity = enterEase * finaleFade;
  if (opacity <= 0.01) return null;

  // L047–L050 右侧 x=1010 处有 Re(s)=1/2 临界线（文字右缘约 1055），卡片自动贴右收窄至 x∈[1064, 1268] 避免遮挡
  const avoidCriticalLine = sec >= 158.6 && sec < 170.72;
  const cardWidth = avoidCriticalLine ? 204 : 306;

  return (
    <div
      style={{
        position: "absolute",
        top: 16,
        right: avoidCriticalLine ? 12 : 16,
        width: cardWidth,
        zIndex: 11,
        pointerEvents: "none",
        opacity,
        transform: `translateY(${(1 - enterEase) * -8}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(11, 12, 18, 0.86)",
          border: "1.5px solid rgba(255, 240, 208, 0.2)",
          borderLeft: `4px solid ${entry.accent}`,
          borderRadius: 8,
          padding: avoidCriticalLine ? "7px 9px" : "8px 11px",
          fontFamily: TERMINAL_MONO_FONT,
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
        }}
      >
        {/* 顶栏：段落编号 + 呼应的 Claude Code 功能标签 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            marginBottom: 4,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 0.5,
              color: "rgba(148, 163, 184, 0.88)",
            }}
          >
            {"// "}
            {entry.range}
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              color: POP_PALETTE.ink,
              backgroundColor: entry.accent,
              padding: "1px 6px",
              borderRadius: 4,
              lineHeight: 1.35,
            }}
          >
            {entry.feature}
          </span>
        </div>

        {/* 正文：本段脚本想表现的内容 */}
        <div
          style={{
            fontSize: avoidCriticalLine ? 11.5 : 12.5,
            lineHeight: 1.48,
            color: "rgba(255, 240, 208, 0.92)",
            fontFamily: CN_SANS_FONT,
          }}
        >
          {entry.note}
        </div>
      </div>
    </div>
  );
};
