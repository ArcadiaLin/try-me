import {
  TryMeVerse1MVCNComposition,
  TryMeVerse1MVComposition,
} from "./scenes/TryMeVerse1MV";
import { TryMeVerse1MV3DComposition } from "./scenes/TryMeVerse1MV3D";
import { Clawd3DActionsLabComposition } from "./scenes/Clawd3DActionsLab";
import { Clawd3DOrbitLabComposition } from "./scenes/Clawd3DOrbitLab";
import { ThinkToPartyShowcaseComposition } from "./scenes/ThinkToPartyShowcase";
import { FullSongPercussionComposition } from "./scenes/FullSongPercussionShowcase";
import { ClawdBasicComposition } from "./scenes/ClawdBasicShowcase";
import { ClawdVerse1BodyComposition } from "./scenes/ClawdVerse1BodyShowcase";
import { ClawdVerse1PropsComposition } from "./scenes/ClawdVerse1PropsShowcase";
import { ClawdPropsComposition } from "./scenes/ClawdPropsShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <TryMeVerse1MVComposition />
      <TryMeVerse1MVCNComposition />
      <TryMeVerse1MV3DComposition />
      <Clawd3DActionsLabComposition />
      <Clawd3DOrbitLabComposition />
      <ThinkToPartyShowcaseComposition />
      <FullSongPercussionComposition />
      <ClawdBasicComposition />
      <ClawdVerse1BodyComposition />
      <ClawdVerse1PropsComposition />
      <ClawdPropsComposition />
    </>
  );
};
