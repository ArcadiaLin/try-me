import React from "react";
import type { ClawdRhythmMotion } from "../timeline/verse1";
import {
  RiemannAssistantsLayer,
  resolveRiemannMainActor,
  resolveRiemannMainPlacement,
} from "./riemann/actors";
import {
  V01SuitcaseBoard,
  V02DoublePointBoard,
  V05LeventCornerTerminal,
} from "./riemann/props-act12";
import { V06DoubleScrolls, V07EndpointAndLean } from "./riemann/props-act3";
import { L043L044DreamingStage } from "./riemann/props-dreaming";
import {
  RiemannCriticalLineVista,
  RiemannStaircase,
} from "./riemann/props-staircase";
import { RIEMANN_END_SEC, RIEMANN_START_SEC } from "./riemann/timeline";

export {
  RIEMANN_END_SEC,
  RIEMANN_START_SEC,
  resolveRiemannMainActor,
  resolveRiemannMainPlacement,
};

/**
 * D045 人机协作研究黎曼猜想连续喜剧表演（L039 叹气结束后 137.62s → L050 170.717s）
 * - 无缝承接 Chorus2Riemann（主角 x=+76，#2=-254，#3=+254，Levent 终端悬置左上角）
 * - 外侧 #1/#4 乐手由 Verse2BandAccompaniment 持续在边台演奏
 */
export const RiemannResearchPerformance: React.FC<{
  sec: number;
  rhythm?: ClawdRhythmMotion;
  showZh?: boolean;
}> = ({ sec, rhythm, showZh = false }) => {
  if (sec < RIEMANN_START_SEC || sec >= 170.701) {
    return null;
  }

  return (
    <>
      {/* D049 L047 景色：Re(s)=½ 临界线与零点星星 (zIndex: 2) */}
      <RiemannCriticalLineVista sec={sec} />

      {/* D049 台阶主线：底座 → 草稿砖 → 休息平台 + 路牌 → Θ 模块 → ∎ (zIndex: 3) */}
      <RiemannStaircase sec={sec} />

      {/* 中间两位研究助手 #2/#3 (zIndex: 4) */}
      <RiemannAssistantsLayer sec={sec} rhythm={rhythm} />

      {/* 舞台前侧 V01 整数提箱 (zIndex: 6) */}
      <V01SuitcaseBoard sec={sec} />

      {/* V06 双纸卷比较台 (zIndex: 6) */}
      <V06DoubleScrolls sec={sec} />

      {/* 上方研究板 V02 / L043–L044 奋笔疾书与 dreaming 轨道 / 终点板与 Lean 验证终端 V07 (zIndex: 7) */}
      <V02DoublePointBoard sec={sec} />
      <L043L044DreamingStage sec={sec} />
      <V07EndpointAndLean sec={sec} />

      {/* 左上角悬置 Levent 终端 V05 (zIndex: 8) */}
      <V05LeventCornerTerminal sec={sec} showZh={showZh} />
    </>
  );
};
