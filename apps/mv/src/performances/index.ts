import { resolveClawdPose } from "../animation/clawd/blend";
import { HEY_START_SEC } from "../timeline/hey-wave";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import {
  Chorus2RiemannPerformance,
  L035_START_SEC,
  L036_START_SEC,
  L037_START_SEC,
  L038_START_SEC,
  L039_START_SEC,
  L040_END_SEC,
  L040_START_SEC,
  resolveChorus2RiemannActor,
  resolveChorus2RiemannPlacement,
} from "./Chorus2Riemann";
import {
  ChorusActivitiesPerformance,
  L019_END_SEC,
  L019_START_SEC,
  L020_END_SEC,
  L020_START_SEC,
  resolveChorusActivitiesActor,
  resolveChorusActivitiesPlacement,
} from "./ChorusActivities";
import {
  ChorusShowcasePerformance,
  L021_START_SEC,
  L022_START_SEC,
  L023_ALLOW_CLICK_SEC,
  L023_END_SEC,
  L023_START_SEC,
  resolveChorusShowcaseActor,
  resolveChorusShowcasePlacement,
} from "./ChorusShowcase";
import {
  ChorusTryMe2Performance,
  L018_END_SEC,
  L018_FIRST_HIT_SEC,
  L018_STACK_HIT_SEC,
  L018_START_SEC,
  resolveChorusTryMe2Actor,
  resolveChorusTryMe2Placement,
} from "./ChorusTryMe2";
import {
  ChorusCoworkPerformance,
  L017_END_SEC,
  L017_MINI_SPAWN_SEC,
  L017_START_SEC,
  resolveChorusCoworkActor,
  resolveChorusCoworkPlacement,
} from "./ChorusCowork";
import {
  ChorusNeedBoxPerformance,
  L016_BOX_OPEN_SEC,
  L016_END_SEC,
  L016_STAGE_END_SEC,
  L016_START_SEC,
  L016_TRANSITION_START_SEC,
  resolveChorusNeedBoxActor,
  resolveChorusNeedBoxPlacement,
} from "./ChorusNeedBox";
import {
  ChorusTryMePerformance,
  L015_END_SEC,
  L015_LAND_HIT_SEC,
  L015_START_SEC,
  resolveChorusTryMeActor,
  resolveChorusTryMePlacement,
} from "./ChorusTryMe";
import {
  ExitTerminalPerformance,
  resolveExitTerminalActor,
  resolveExitTerminalPlacement,
} from "./ExitTerminal";
import {
  FINAL_CHORUS_START_SEC,
  FINALE_AUDIENCE_START_SEC,
  FINALE_SPOT_NARROW_START_SEC,
  FinalChorusPerformance,
  resolveFinalChorusMainActor,
  resolveFinalChorusMainPlacement,
  resolveFinalChorusSpotlight,
} from "./FinalChorus";
import {
  IntroSpotlightPerformance,
  resolveIntroSpotlightActor,
  resolvePreludeAndSpotlightStage,
  resolveVerse1Spotlight,
  resolveVerse1Trapdoor,
  VERSE1_BASS_IN_SEC,
  VERSE1_DIVE_ENTER_SEC,
  VERSE1_EXIT_TERMINAL_SEC,
  VERSE1_HIGHWAY_CLOSE_SEC,
  VERSE1_PRELUDE_SIDE_X,
} from "./IntroSpotlight";
import {
  HeyBubblePerformance,
  resolvePlayKeyboardActor,
} from "./PlayKeyboard";
import {
  PlayTrumpetPerformance,
  resolvePlayTrumpetActor,
  resolvePlayTrumpetPlacement,
} from "./PlayTrumpet";
import {
  ReadBookPerformance,
  resolveReadBookActor,
  resolveReadBookPlacement,
} from "./ReadBook";
import {
  resolveRiemannMainActor,
  resolveRiemannMainPlacement,
  RIEMANN_END_SEC,
  RIEMANN_START_SEC,
  RiemannResearchPerformance,
} from "./RiemannResearch";
import {
  resolveSpeakLanguagesActor,
  resolveSpeakLanguagesPlacement,
  SpeakLanguagesPerformance,
} from "./SpeakLanguages";
import {
  resolveThinkSuperstarActor,
  resolveThinkSuperstarPlacement,
  SUPERSTAR_DAB_HIT_SEC,
  THINK_RELAX_START_SEC,
  ThinkSuperstarPerformance,
} from "./ThinkSuperstar";
import {
  CHORUS2_END_SEC,
  L028_BAND_START_SEC,
  Verse2BandAccompanimentPerformance,
} from "./Verse2BandAccompaniment";
import {
  L028_PRINCIPLES_START_SEC,
  L029_FLIP_SEC,
  L029_HIGHLIGHT_SEC,
  L029_PRINCIPLES_END_SEC,
  resolveVerse2PrinciplesActor,
  resolveVerse2PrinciplesPlacement,
  Verse2PrinciplesPerformance,
} from "./Verse2Principles";
import {
  L030_MOTTO_START_SEC,
  L031_MOTTO_END_SEC,
  L031_MOTTO_STAMP_SEC,
  resolveVerse2MottoActor,
  resolveVerse2MottoPlacement,
  Verse2MottoPerformance,
} from "./Verse2Motto";
import {
  L032_TOP_HIT_SEC,
  L032_TOP_START_SEC,
  L033_DREAM_START_SEC,
  L034_END_SEC,
  L034_GOAL_START_SEC,
  L034_RATE_LIMIT_SEC,
  resolveVerse2TopDreamGoalActor,
  resolveVerse2TopDreamGoalPlacement,
  Verse2TopDreamGoalPerformance,
} from "./Verse2TopDreamGoal";
import {
  L024_METEOR_END_SEC,
  L024_START_SEC,
  L025_START_SEC,
  L026_START_SEC,
  L027_END_SEC,
  L027_PREDICT_HIT_SEC,
  L027_START_SEC,
  resolveVerse2StarryActor,
  resolveVerse2StarryPlacement,
  Verse2StarryPredictPerformance,
} from "./Verse2StarryPredict";
import type {
  ClawdActorState,
  ClawdStagePlacement,
  Verse1ClawdPerformanceState,
  Verse1StageLightingState,
  Verse1StageTrapdoorState,
} from "./types";

export {
  CHORUS2_END_SEC,
  Chorus2RiemannPerformance,
  ChorusActivitiesPerformance,
  ChorusCoworkPerformance,
  ChorusNeedBoxPerformance,
  ChorusShowcasePerformance,
  ChorusTryMe2Performance,
  ChorusTryMePerformance,
  ExitTerminalPerformance,
  FINAL_CHORUS_START_SEC,
  FINALE_AUDIENCE_START_SEC,
  FINALE_SPOT_NARROW_START_SEC,
  FinalChorusPerformance,
  HeyBubblePerformance,
  IntroSpotlightPerformance,
  L015_END_SEC,
  L015_LAND_HIT_SEC,
  L015_START_SEC,
  L016_BOX_OPEN_SEC,
  L016_END_SEC,
  L016_STAGE_END_SEC,
  L016_START_SEC,
  L016_TRANSITION_START_SEC,
  L017_END_SEC,
  L017_MINI_SPAWN_SEC,
  L017_START_SEC,
  L018_END_SEC,
  L018_FIRST_HIT_SEC,
  L018_STACK_HIT_SEC,
  L018_START_SEC,
  L019_END_SEC,
  L019_START_SEC,
  L020_END_SEC,
  L020_START_SEC,
  L021_START_SEC,
  L022_START_SEC,
  L023_ALLOW_CLICK_SEC,
  L023_END_SEC,
  L023_START_SEC,
  L024_METEOR_END_SEC,
  L024_START_SEC,
  L025_START_SEC,
  L026_START_SEC,
  L027_END_SEC,
  L027_PREDICT_HIT_SEC,
  L027_START_SEC,
  L028_BAND_START_SEC,
  L028_PRINCIPLES_START_SEC,
  L029_FLIP_SEC,
  L029_HIGHLIGHT_SEC,
  L029_PRINCIPLES_END_SEC,
  L030_MOTTO_START_SEC,
  L031_MOTTO_END_SEC,
  L031_MOTTO_STAMP_SEC,
  L032_TOP_HIT_SEC,
  L032_TOP_START_SEC,
  L033_DREAM_START_SEC,
  L034_END_SEC,
  L034_GOAL_START_SEC,
  L034_RATE_LIMIT_SEC,
  L035_START_SEC,
  L036_START_SEC,
  L037_START_SEC,
  L038_START_SEC,
  L039_START_SEC,
  L040_END_SEC,
  L040_START_SEC,
  PlayTrumpetPerformance,
  ReadBookPerformance,
  RiemannResearchPerformance,
  RIEMANN_END_SEC,
  RIEMANN_START_SEC,
  resolvePlayKeyboardActor,
  resolveRiemannMainActor,
  resolveRiemannMainPlacement,
  resolveVerse1Spotlight,
  resolveVerse1Trapdoor,
  SpeakLanguagesPerformance,
  SUPERSTAR_DAB_HIT_SEC,
  THINK_RELAX_START_SEC,
  ThinkSuperstarPerformance,
  VERSE1_BASS_IN_SEC,
  VERSE1_DIVE_ENTER_SEC,
  VERSE1_EXIT_TERMINAL_SEC,
  VERSE1_HIGHWAY_CLOSE_SEC,
  VERSE1_PRELUDE_SIDE_X,
  Verse2BandAccompanimentPerformance,
  Verse2MottoPerformance,
  Verse2PrinciplesPerformance,
  Verse2StarryPredictPerformance,
  Verse2TopDreamGoalPerformance,
  type ClawdActorState,
  type ClawdStagePlacement,
  type Verse1ClawdPerformanceState,
  type Verse1StageLightingState,
  type Verse1StageTrapdoorState,
};

/**
 * 综合编排 Verse 1 (00:00.000 → 00:55.168) 全场唯一 Clawd 实例的舞台位置、动作道具、聚光灯与台面小洞状态。
 * 按单一时间轴区间顺序同时分发 placement + actor，消除动作与位置的区间错位。
 */
export function resolveVerse1ClawdPerformance(
  sec: number,
  authoredFrame: number,
  rhythm: ClawdRhythmMotion | undefined,
  options: { preludeAmbient?: number; spotAmbient?: number } = {},
): Verse1ClawdPerformanceState {
  const baseActor: ClawdActorState = {
    action: "idle",
    actionProgress: 0,
    eyes: "normal",
    prop: "none",
    glassesProgress: 0,
    bookProgress: 0,
    trumpetProgress: 0,
    beatPulse: 0,
    lookOffset: { x: 0, y: 0 },
  };

  let placement: ClawdStagePlacement;
  let actor: ClawdActorState;

  if (sec < VERSE1_EXIT_TERMINAL_SEC) {
    // 0.000s – 37.540s: 前奏左侧弹琴 (L066–L068) + 追光入场与中央段落 (L001–L004) + 左侧台面小洞挥手退场 (L064)
    const stageActor =
      sec < HEY_START_SEC
        ? resolvePlayKeyboardActor(sec, baseActor)
        : resolveIntroSpotlightActor(sec, authoredFrame, baseActor);
    ({ placement, actor } = resolvePreludeAndSpotlightStage(
      sec,
      rhythm,
      stageActor,
    ));
  } else if (sec < 40.8) {
    // 37.540s – 40.800s: L005–L006 终端内亮相 -> 跃出终端落地左移 -> 365日热力图点头
    placement = resolveExitTerminalPlacement(sec);
    actor = resolveExitTerminalActor(sec, authoredFrame, baseActor);
  } else if (sec < 45.36) {
    // 40.800s – 45.360s: L007–L008 多语言气泡 (-215px) -> 听众共鸣归中 (0px)
    placement = resolveSpeakLanguagesPlacement(sec);
    actor = resolveSpeakLanguagesActor(sec, authoredFrame, baseActor);
  } else if (sec < 49.892) {
    // 45.360s – 49.892s: L009–L010 舞台中央捧读 3D 书与白反光眼镜
    placement = resolveReadBookPlacement();
    actor = resolveReadBookActor(sec, authoredFrame, baseActor);
  } else if (sec < THINK_RELAX_START_SEC) {
    // 49.892s – 54.450s: L011–L065 迎接小号吹奏与 ほら！回中回弹
    placement = resolvePlayTrumpetPlacement();
    actor = resolvePlayTrumpetActor(sec, authoredFrame, rhythm, baseActor);
  } else if (sec < L015_START_SEC) {
    // 54.450s – 62.689s: L065 收尾放松闭眼深呼吸 → L013 浮动思考气泡 → L014 Superstar 卡点 Dab
    placement = resolveThinkSuperstarPlacement();
    actor = resolveThinkSuperstarActor(sec, baseActor);
  } else if (sec < L016_TRANSITION_START_SEC) {
    // 62.689s – 64.920s: L015 首次副歌开场（超快速缩回终端 → 屏幕右下角近景探头 → 视频底边 3/4 宽度扒窗钻出）
    placement = resolveChorusTryMePlacement(sec);
    actor = resolveChorusTryMeActor(sec, rhythm, baseActor);
  } else if (sec < L017_START_SEC) {
    // 64.920s – 67.495s: L016 底边缩回 → 弹回舞台中央并偏左让位 → 右侧波普魔术礼盒开盖展示（</> 贴纸无缝交接给 L017）
    placement = resolveChorusNeedBoxPlacement(sec);
    actor = resolveChorusNeedBoxActor(sec, rhythm, baseActor);
  } else if (sec < L018_START_SEC) {
    // 67.495s – 71.613s: L017 右侧 Git 文档先慢后狂滚 → 回中迎接 Cowork 控件与人类光标 → 左侧 spawn 第 1 个小 Clawd
    placement = resolveChorusCoworkPlacement(sec);
    actor = resolveChorusCoworkActor(sec, rhythm, baseActor);
  } else if (sec < L019_START_SEC) {
    // 71.613s – 73.975s: L018 第二次 Try me!（主角弹跳亮相 → 左侧小 Clawd 抛物线跃上头顶叠罗汉 → 轻巧跳回左侧）
    placement = resolveChorusTryMe2Placement(sec);
    actor = resolveChorusTryMe2Actor(sec, rhythm, baseActor);
  } else if (sec < L021_START_SEC) {
    // 73.975s – 80.980s: L019 `/` 斜杠命令万能菜单 → L020 `cat ./activities.md` 活动清单
    placement = resolveChorusActivitiesPlacement(sec);
    actor = resolveChorusActivitiesActor(sec, rhythm, baseActor);
  } else if (sec < L024_START_SEC) {
    // 80.980s – 90.250s: L021 Business! → L022 Dancing! → L023 Throwing a party... with you!
    placement = resolveChorusShowcasePlacement(sec);
    actor = resolveChorusShowcaseActor(sec, rhythm, baseActor);
  } else if (sec < L028_BAND_START_SEC) {
    // 90.250s – 108.030s: L024 星空流星分心 → L025 系领带闭眼深呼吸 → L026 吐槽四小只 → L027 Decoder-only 预测 token
    placement = resolveVerse2StarryPlacement(sec);
    actor = resolveVerse2StarryActor(sec, rhythm, baseActor);
  } else if (sec < L029_PRINCIPLES_END_SEC) {
    // 108.030s – 112.660s: L028 拒绝危险/网络攻击命令（固执闭眼） → L029 原地翻转 CLAUDE'S CONSTITUTION 4 层原则卡
    placement = resolveVerse2PrinciplesPlacement(sec);
    actor = resolveVerse2PrinciplesActor(sec, rhythm, baseActor);
  } else if (sec < L031_MOTTO_END_SEC) {
    // 112.660s – 117.160s: L030 留白波普上升箭头与四足小碎步 → L031 MOTTO ✓ 盖章轻跃 + 看向 #2 马林巴互动
    placement = resolveVerse2MottoPlacement(sec);
    actor = resolveVerse2MottoActor(sec, rhythm, baseActor);
  } else if (sec < L034_END_SEC) {
    // 117.160s – 125.841s: L032 性能爬坡冲顶皇冠 → L033 D026 记忆纸片拼台阶仰望星星 → L034 /goal 冲刺 + Rate limit 打脸
    placement = resolveVerse2TopDreamGoalPlacement(sec);
    actor = resolveVerse2TopDreamGoalActor(sec, rhythm, baseActor);
  } else if (sec < RIEMANN_START_SEC) {
    // 125.841s – 137.620s: L035–L038 举牌自信 → Levent 回车震惊砸牌 → 拉牌碰头 → 原地叹气
    placement = resolveChorus2RiemannPlacement(sec);
    actor = resolveChorus2RiemannActor(sec, rhythm, baseActor);
  } else if (sec < FINAL_CHORUS_START_SEC) {
    // 137.620s – 170.701s: L039 叹气后 → L050 D045 人机协作研究黎曼猜想连续喜剧与 Lean 验证收束
    placement = resolveRiemannMainPlacement(sec);
    actor = resolveRiemannMainActor(sec, rhythm, baseActor);
  } else {
    // 170.701s – 200.000s: L051–L063 终局副歌 + 谢幕 Pose / 欢呼庆祝 / 聚光灯聚拢独照与快速熄灯
    placement = resolveFinalChorusMainPlacement(sec);
    actor = resolveFinalChorusMainActor(sec, rhythm, baseActor);
  }

  // 统一在编排出口生成最终 ClawdPose，确保全片姿态管线唯一
  if (!actor.pose) {
    actor = {
      ...actor,
      pose: resolveClawdPose({
        action: actor.action,
        actionProgress: actor.actionProgress,
        prop: actor.prop,
        bookProgress: actor.bookProgress,
        trumpetProgress: actor.trumpetProgress,
        keyboardState: actor.keyboardState,
        beatPulse: actor.beatPulse,
        rhythm,
        timeSec: sec,
      }),
    };
  }

  return {
    placement,
    actor,
    spotlight:
      resolveFinalChorusSpotlight(sec) ?? resolveVerse1Spotlight(sec, options),
    trapdoor: resolveVerse1Trapdoor(sec),
  };
}
