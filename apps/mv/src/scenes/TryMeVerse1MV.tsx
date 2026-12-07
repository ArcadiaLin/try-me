import { VIDEO_WIDTH, VIDEO_HEIGHT } from "../video-spec";
import { withOutputCanvas } from "../components/OutputCanvas";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  getStaticFiles,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Clawd } from "../components/clawd/Clawd";
import { ensureMvFontsLoaded } from "../styles/fonts";
import {
  DirectorNoteCard,
  LyricTerminal,
  NoteHighway,
  RhythmPopups,
  Spotlight,
  StageDeck,
  StageTrapdoor,
  Verse1Hud,
} from "../components/environment";
import {
  Chorus2RiemannPerformance,
  ChorusActivitiesPerformance,
  ChorusCoworkPerformance,
  ChorusNeedBoxPerformance,
  ChorusShowcasePerformance,
  ChorusTryMe2Performance,
  ChorusTryMePerformance,
  ExitTerminalPerformance,
  FINALE_AUDIENCE_START_SEC,
  FINALE_SPOT_NARROW_START_SEC,
  FinalChorusPerformance,
  HeyBubblePerformance,
  IntroSpotlightPerformance,
  PlayTrumpetPerformance,
  ReadBookPerformance,
  RiemannResearchPerformance,
  resolveVerse1ClawdPerformance,
  SpeakLanguagesPerformance,
  ThinkSuperstarPerformance,
  VERSE1_BASS_IN_SEC,
  VERSE1_HIGHWAY_CLOSE_SEC,
  VERSE1_PRELUDE_SIDE_X,
  Verse2BandAccompanimentPerformance,
  Verse2MottoPerformance,
  Verse2PrinciplesPerformance,
  Verse2StarryPredictPerformance,
  Verse2TopDreamGoalPerformance,
} from "../performances";
import {
  INTRO_KEYBOARD_GRID_LINES,
  INTRO_KEYBOARD_NOTES,
} from "../timeline/rhythm-timing";
import {
  beatPosition,
  finalChorusAudioEdit,
  FINAL_CHORUS_SKIP_SEC,
  FINAL_CHORUS_SMOOTH_AUDIO,
  FINALE_AUDIENCE_CHEERING_AUDIO,
  FINALE_AUDIENCE_CLAPPING_AUDIO,
  PRE_SHOW_LEAD_SEC,
  rhythmMotion,
  VERSE1_MV_DURATION_SEC,
  VERSE1_MV_FPS,
  VERSE1_MV_FRAMES,
  VERSE1_RHYTHM,
} from "../timeline/verse1";

export { VERSE1_MV_DURATION_SEC, VERSE1_MV_FPS, VERSE1_MV_FRAMES };

export interface TryMeVerse1MVProps {
  /** 是否强制静音预览（未放置私有 FLAC 音源时也会自动降级为静音预览） */
  silentPreview?: boolean;
  /** 是否显示底部调试栏（默认关闭，保持舞台下方干净留空） */
  showHud?: boolean;
  /** 局部预览起始秒数偏移（默认 0，供片段样片复用整套舞台与音频） */
  startSec?: number;
  /** 国区特供版：终端内同步显示 `// 中文` 歌词注释 */
  showZh?: boolean;
  /** 幕后解说版：右上角显示每段脚本设计与呼应的 Claude Code 功能笔记卡 */
  showDirectorNotes?: boolean;
}

function hasPrivateAudio(path = "private/audio/try-me.flac"): boolean {
  return getStaticFiles().some(
    (file) => file.name.replace(/\\/g, "/") === path,
  );
}

/** Stop the native element when a cut unmounts it during Studio playback. */
const CutSafeAudio: React.FC<React.ComponentProps<typeof Html5Audio>> = (props) => {
  const element = React.useRef<HTMLAudioElement | null>(null);
  const attachAudio = React.useCallback((audio: HTMLAudioElement | null) => {
    if (element.current && element.current !== audio) {
      element.current.pause();
    }
    element.current = audio;
  }, []);

  return <Html5Audio {...props} ref={attachAudio} />;
};

export const TryMeVerse1MV: React.FC<TryMeVerse1MVProps> = ({
  silentPreview = false,
  showHud = false,
  startSec = 0,
  showZh = false,
  showDirectorNotes = false,
}) => {
  void ensureMvFontsLoaded();
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round(startSec * fps);
  const frame = localFrame + startFrame;
  const musicStartFrame = Math.round(PRE_SHOW_LEAD_SEC * fps);
  const musicFrame = frame - musicStartFrame;
  const sec = musicFrame / fps;
  const authoredFrame = (musicFrame * VERSE1_RHYTHM.fps) / fps;
  const { cutFrame, resumeFrame } = finalChorusAudioEdit(fps);
  const audioSec = sec + (musicFrame >= cutFrame ? FINAL_CHORUS_SKIP_SEC : 0);
  const beatPos =
    sec >= 0
      ? beatPosition(
          audioSec * VERSE1_RHYTHM.fps,
          VERSE1_RHYTHM.beatFrames,
        )
      : 0;

  // 1. 采样全局节拍律动（开场 4 秒留白期间无音乐律动）
  const rhythm = sec >= 0 ? rhythmMotion(audioSec, beatPos) : undefined;

  // 2. 编排唯一 Clawd 实例的连续舞台位置、各段动作/视线/道具、聚光灯与台面小洞状态
  const { placement, actor, spotlight, trapdoor } =
    resolveVerse1ClawdPerformance(sec, authoredFrame, rhythm);

  const hasSmoothAudio = hasPrivateAudio(FINAL_CHORUS_SMOOTH_AUDIO);
  const canPlayAudio = !silentPreview && (hasSmoothAudio || hasPrivateAudio());
  const musicSeqFrom = Math.max(0, musicStartFrame - startFrame);
  const musicTrimBefore = Math.max(0, startFrame - musicStartFrame);
  const hasClappingAudio =
    !silentPreview && hasPrivateAudio(FINALE_AUDIENCE_CLAPPING_AUDIO);
  const hasCheeringAudio =
    !silentPreview && hasPrivateAudio(FINALE_AUDIENCE_CHEERING_AUDIO);
  const audienceStartFrame =
    musicStartFrame + Math.round(FINALE_AUDIENCE_START_SEC * fps);
  const audienceSeqFrom = Math.max(0, audienceStartFrame - startFrame);
  const audienceTrimBefore = Math.max(0, startFrame - audienceStartFrame);
  const audienceVolume = (localF: number) => {
    const absMusicSec =
      (audienceStartFrame - musicStartFrame + audienceTrimBefore + localF) / fps;
    const fadeIn = Math.max(
      0,
      Math.min(1, (absMusicSec - FINALE_AUDIENCE_START_SEC) / 0.55),
    );
    const fadeOut =
      1 - Math.max(0, Math.min(1, (absMusicSec - 198.25) / 1.35));
    return fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 44%, #1E1C2A 0%, #12111A 68%, #0B0B11 100%)",
        color: "#F8FAFC",
        fontFamily: "\"Inter\", \"Noto Sans SC\", \"Hiragino Sans\", \"Microsoft YaHei\", sans-serif",
        overflow: "hidden"
      }}
    >
      {/* 派生音轨已做采样级对齐与交叉淡化，在 4 秒开场留白结束后单实例连续播放。 */}
      {canPlayAudio && hasSmoothAudio && (
        <Sequence
          key="audio-smooth-main"
          name="Main Audio (after 4s pre-show)"
          from={musicSeqFrom}
        >
          <CutSafeAudio
            src={staticFile(FINAL_CHORUS_SMOOTH_AUDIO)}
            trimBefore={musicTrimBefore}
          />
        </Sequence>
      )}
      {/* 无本地派生音轨时仍可用原音轨预览；此回退不含采样级交叉淡化。 */}
      {canPlayAudio && !hasSmoothAudio && (() => {
        const part1Duration = Math.max(0, cutFrame - musicTrimBefore);
        const part2SeqFrom = musicSeqFrom + Math.max(0, cutFrame - musicTrimBefore);
        const part2ExtraTrim = Math.max(0, musicTrimBefore - cutFrame);
        const part2AudioTrimBefore = resumeFrame + part2ExtraTrim;

        return (
          <>
            {part1Duration > 0 && (
              <Sequence
                key="audio-part-1"
                name="Audio Part 1 (0 → 3:01.893)"
                from={musicSeqFrom}
                durationInFrames={part1Duration}
              >
                <CutSafeAudio
                  src={staticFile("private/audio/try-me.flac")}
                  trimBefore={musicTrimBefore}
                  trimAfter={cutFrame}
                  volume={(f) => (f + musicTrimBefore < cutFrame ? 1 : 0)}
                />
              </Sequence>
            )}
            <Sequence
              key="audio-part-2"
              name="Audio Part 2 (aligned ending)"
              from={part2SeqFrom}
            >
              <CutSafeAudio
                src={staticFile("private/audio/try-me.flac")}
                trimBefore={part2AudioTrimBefore}
              />
            </Sequence>
          </>
        );
      })()}

      {/* 终局谢幕观众掌声 + 欢呼声双轨叠加（190.8s 淡入，198.25s–199.6s 随熄灯柔和淡出） */}
      {hasClappingAudio && (
        <Sequence
          key="finale-audience-clapping"
          name="Finale Audience Clapping"
          from={audienceSeqFrom}
        >
          <CutSafeAudio
            src={staticFile(FINALE_AUDIENCE_CLAPPING_AUDIO)}
            trimBefore={audienceTrimBefore}
            volume={(f) => audienceVolume(f) * 0.72}
          />
        </Sequence>
      )}
      {hasCheeringAudio && (
        <Sequence
          key="finale-audience-cheering"
          name="Finale Audience Cheering"
          from={audienceSeqFrom}
        >
          <CutSafeAudio
            src={staticFile(FINALE_AUDIENCE_CHEERING_AUDIO)}
            trimBefore={audienceTrimBefore}
            volume={(f) => audienceVolume(f) * 0.62}
          />
        </Sequence>
      )}

      {/* 舞台环境层：追光与固定稳固的舞台上沿 */}
      <StageDeck clawdStageX={placement.x} />

      {/* 舞台底部终端：歌词 stdout 逐句打印上滚，Clawd 站在终端顶边 */}
      <LyricTerminal
        frame={musicFrame}
        fps={fps}
        beatPos={beatPos}
        showZh={showZh}
      />

      {/* 左侧台面小洞（L064 退场入口，层级高于台面上沿） */}
      <AbsoluteFill style={{ zIndex: 4, pointerEvents: "none" }}>
        <StageTrapdoor
          x={trapdoor.x}
          open={trapdoor.open}
          sinceEnter={trapdoor.sinceEnter}
        />
      </AbsoluteFill>

      {/* 地面聚光灯圈 */}
      <Spotlight layer="floor" {...spotlight} />

      {/* 前奏中央 4 轨透视下落谱面（第 3 轨留空，bass 切入升级，18.47s 收回终端） */}
      <NoteHighway
        sec={sec}
        notes={INTRO_KEYBOARD_NOTES}
        gridLines={INTRO_KEYBOARD_GRID_LINES}
        openSec={0}
        levelUpSec={VERSE1_BASS_IN_SEC}
        closeSec={VERSE1_HIGHWAY_CLOSE_SEC}
      />

      {/* 舞台环境节奏弹出层：鼓掌、鼓组、镲片与 Bass 小图标随节奏弹出 */}
      <RhythmPopups sec={audioSec} />

      {/* 协同表演层：按时间区间安排背景、画外道具与多元素交互 */}
      <HeyBubblePerformance sec={sec} offsetX={VERSE1_PRELUDE_SIDE_X} />
      <IntroSpotlightPerformance
        sec={sec}
        clawdX={placement.x}
        layer="behind"
      />
      <IntroSpotlightPerformance
        sec={sec}
        clawdX={placement.x}
        layer="front"
      />
      <ReadBookPerformance sec={sec} />
      <ExitTerminalPerformance sec={sec} />
      <SpeakLanguagesPerformance sec={sec} />
      <PlayTrumpetPerformance
        sec={sec}
        clawdX={placement.x}
        trumpetProgress={actor.trumpetProgress ?? 0}
        beatPulse={rhythm?.pulse ?? 0}
      />
      <ThinkSuperstarPerformance sec={sec} />
      <ChorusTryMePerformance sec={sec} />
      <ChorusNeedBoxPerformance sec={sec} />
      <ChorusCoworkPerformance sec={sec} rhythm={rhythm} />
      <ChorusTryMe2Performance
        sec={sec}
        rhythm={rhythm}
        mainActor={actor}
        mainPlacement={placement}
      />
      <ChorusActivitiesPerformance sec={sec} rhythm={rhythm} />
      <ChorusShowcasePerformance sec={sec} rhythm={rhythm} />
      <Verse2StarryPredictPerformance sec={sec} rhythm={rhythm} />
      <Verse2BandAccompanimentPerformance sec={sec} rhythm={rhythm} />
      <Verse2PrinciplesPerformance sec={sec} rhythm={rhythm} />
      <Verse2MottoPerformance sec={sec} rhythm={rhythm} />
      <Verse2TopDreamGoalPerformance sec={sec} rhythm={rhythm} />
      <Chorus2RiemannPerformance sec={sec} rhythm={rhythm} showZh={showZh} />
      <RiemannResearchPerformance sec={sec} rhythm={rhythm} showZh={showZh} />
      <FinalChorusPerformance sec={sec} rhythm={rhythm} />

      {/* 全程唯一的连续 Clawd 主角实例（绝不卸载或突变尺寸；跳进洞口时裁切台面以下身体） */}
      <AbsoluteFill
        style={{
          zIndex: placement.zIndex,
          clipPath: placement.clipPath,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 162,
            transform: `translateX(-50%) translateX(${placement.x}px) translateY(${placement.y}px) rotate(${placement.rotateDeg ?? 0}deg) scale(${placement.scale})`,
            transformOrigin: "bottom center",
            opacity: placement.opacity,
          }}
        >
          <Clawd
            width={310}
            pose={actor.pose}
            action={actor.action}
            actionProgress={actor.actionProgress}
            eyes={actor.eyes}
            mouth="none"
            outfit="none"
            prop={actor.prop}
            glassesProgress={actor.glassesProgress}
            bookProgress={actor.bookProgress}
            trumpetProgress={actor.trumpetProgress}
            keyboardState={actor.keyboardState}
            beatPulse={actor.beatPulse}
            rhythm={rhythm}
            lookOffset={actor.lookOffset}
            overheatLevel={actor.overheatLevel}
            chestTie={actor.chestTie}
            pointerStick={actor.pointerStick}
            loupe={actor.loupe}
            agentBadge={actor.agentBadge}
          />
        </div>
      </AbsoluteFill>

      {/* 聚光灯空气光束与场内压暗遮罩（终局谢幕收光时提至最顶层 zIndex: 12，让卡片/小 Clawd/终端一同沉入暗场并干脆熄灯） */}
      <AbsoluteFill
        style={{
          zIndex: sec >= FINALE_SPOT_NARROW_START_SEC ? 12 : 6,
          pointerEvents: "none",
        }}
      >
        <Spotlight layer="air" {...spotlight} />
      </AbsoluteFill>

      {/* 可选右上角脚本设计 / Claude Code 功能彩蛋笔记卡（3D + CN 幕后解说轴开启） */}
      {showDirectorNotes && <DirectorNoteCard sec={sec} />}

      {/* 可选调试栏（默认关闭） */}
      {showHud && <Verse1Hud sec={sec} frame={frame} />}
    </AbsoluteFill>
  );
};

export const TryMeVerse1MVComposition: React.FC = () => {
  return (
    <Composition
      id="TryMeVerse1MV"
      component={TryMeVerse1MVOutput}
      durationInFrames={VERSE1_MV_FRAMES}
      fps={VERSE1_MV_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        silentPreview: false,
        showHud: false,
        showZh: false,
      }}
    />
  );
};

export const TryMeVerse1MVCNComposition: React.FC = () => {
  return (
    <Composition
      id="TryMeVerse1MV-CN"
      component={TryMeVerse1MVOutput}
      durationInFrames={VERSE1_MV_FRAMES}
      fps={VERSE1_MV_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        silentPreview: false,
        showHud: false,
        showZh: true,
      }}
    />
  );
};

const TryMeVerse1MVOutput = withOutputCanvas(TryMeVerse1MV);
