import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_DURATION } from "./Reel";
import { Reel2, REEL2_DURATION } from "./Reel2";

export const Root: React.FC = () => (
  <>
    <Composition id="PhoneChecks" component={Reel} durationInFrames={REEL_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PhoneChecksV2" component={Reel2} durationInFrames={REEL2_DURATION} fps={30} width={1080} height={1920} />
  </>
);
