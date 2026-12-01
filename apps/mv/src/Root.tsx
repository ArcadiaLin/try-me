import { TryMeVerse1MVComposition } from "./scenes/TryMeVerse1MV";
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
      <ThinkToPartyShowcaseComposition />
      <FullSongPercussionComposition />
      <ClawdBasicComposition />
      <ClawdVerse1BodyComposition />
      <ClawdVerse1PropsComposition />
      <ClawdPropsComposition />
    </>
  );
};
