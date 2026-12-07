import { Folder } from "remotion";
import {
  TryMeVerse1MVCNComposition,
  TryMeVerse1MVComposition,
} from "./scenes/TryMeVerse1MV";
import {
  TryMeVerse1MV3DCNComposition,
  TryMeVerse1MV3DComposition,
} from "./scenes/TryMeVerse1MV3D";
import { ClawdOverviewComposition } from "./scenes/ClawdOverviewShowcase";
import { ClawdBasicComposition } from "./scenes/ClawdBasicShowcase";
import { ClawdVerse1BodyComposition } from "./scenes/ClawdVerse1BodyShowcase";
import { Clawd3DOrbitLabComposition } from "./scenes/Clawd3DOrbitLab";
import { Clawd3DActionsLabComposition } from "./scenes/Clawd3DActionsLab";
import { MVElementsShowcaseComposition } from "./scenes/MVElementsShowcase";
import { FullSongPercussionComposition } from "./scenes/FullSongPercussionShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="MV-Final">
        <TryMeVerse1MVComposition />
        <TryMeVerse1MVCNComposition />
        <TryMeVerse1MV3DComposition />
        <TryMeVerse1MV3DCNComposition />
      </Folder>

      <Folder name="Clawd-2D-3D">
        <ClawdOverviewComposition />
        <ClawdBasicComposition />
        <ClawdVerse1BodyComposition />
        <Clawd3DOrbitLabComposition />
        <Clawd3DActionsLabComposition />
      </Folder>

      <Folder name="MV-Design-Showcase">
        <MVElementsShowcaseComposition />
        <FullSongPercussionComposition />
      </Folder>
    </>
  );
};
