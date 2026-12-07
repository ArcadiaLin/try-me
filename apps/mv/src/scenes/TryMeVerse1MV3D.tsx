import React from "react";
import { Composition } from "remotion";
import { ClawdRenderModeProvider } from "../components/clawd/render-mode-context";
import { withOutputCanvas } from "../components/OutputCanvas";
import { VERSE1_MV_FPS, VERSE1_MV_FRAMES } from "../timeline/verse1";
import { VIDEO_HEIGHT, VIDEO_WIDTH } from "../video-spec";
import { TryMeVerse1MV, type TryMeVerse1MVProps } from "./TryMeVerse1MV";

/**
 * 平行 3D 主轴：与原版 2D `TryMeVerse1MV` 共享同一套 POV 摄像头、舞台编排、动画指令与音轨，
 * 仅将角色身体框架切换为真 3D 立方体渲染（主角与全部小 Clawd 分身同步切换）。
 */
export const TryMeVerse1MV3D: React.FC<TryMeVerse1MVProps> = (props) => {
  return (
    <ClawdRenderModeProvider mode="3d">
      <TryMeVerse1MV {...props} />
    </ClawdRenderModeProvider>
  );
};

const TryMeVerse1MV3DOutput = withOutputCanvas(TryMeVerse1MV3D);

export const TryMeVerse1MV3DComposition: React.FC = () => {
  return (
    <Composition
      id="TryMeVerse1MV-3D"
      component={TryMeVerse1MV3DOutput}
      durationInFrames={VERSE1_MV_FRAMES}
      fps={VERSE1_MV_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        silentPreview: false,
        showHud: false,
        showZh: false,
        showDirectorNotes: false,
      }}
    />
  );
};

export const TryMeVerse1MV3DCNComposition: React.FC = () => {
  return (
    <Composition
      id="TryMeVerse1MV-3D-CN"
      component={TryMeVerse1MV3DOutput}
      durationInFrames={VERSE1_MV_FRAMES}
      fps={VERSE1_MV_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={{
        silentPreview: false,
        showHud: false,
        showZh: true,
        showDirectorNotes: true,
      }}
    />
  );
};
