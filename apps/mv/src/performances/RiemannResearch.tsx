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
  V03V04StairsAndRuler,
  V05LeventCornerTerminal,
} from "./riemann/props-act12";
import { V06DoubleScrolls, V07EndpointAndLean } from "./riemann/props-act3";
import { L043L044DreamingStage } from "./riemann/props-dreaming";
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
}> = ({ sec, rhythm }) => {
  if (sec < RIEMANN_START_SEC || sec > RIEMANN_END_SEC + 0.05) {
    return null;
  }

  return (
    <>
      {/* 实体阶梯 V03 + 冷灰量尺横挡板 V04 + 小凳/超大模块 (zIndex: 3) */}
      <V03V04StairsAndRuler sec={sec} />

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
      <V05LeventCornerTerminal sec={sec} />
    </>
  );
};
