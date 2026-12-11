import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_DURATION } from "./Reel";
import { Reel2, REEL2_DURATION, timeline } from "./Reel2";
import { Hours, hoursDuration } from "./Hours";
import { Sampler, SAMPLER_DURATION } from "./Sampler";
import { Contact, contactDuration } from "./Contact";
import { Stranger, strangerDuration } from "./Stranger";

const V = { fps: 30, width: 1080, height: 1920 } as const;

export const Root: React.FC = () => (
  <>
    <Composition id="PhoneChecks" component={Reel} durationInFrames={REEL_DURATION} {...V} />
    <Composition id="PhoneChecksV2" component={Reel2} durationInFrames={REEL2_DURATION} {...V} />
    <Composition id="PhoneChecksVoiceHolden" component={Reel2} durationInFrames={timeline("holden").total}
      defaultProps={{ voice: "holden" as const }} {...V} />
    <Composition id="PhoneChecksVoiceReid" component={Reel2} durationInFrames={timeline("reid").total}
      defaultProps={{ voice: "reid" as const }} {...V} />
    <Composition id="CheckHours" component={Hours} durationInFrames={hoursDuration()} {...V} />
    <Composition id="CheckHoursHolden" component={Hours} durationInFrames={hoursDuration("holden")}
      defaultProps={{ voice: "holden" as const }} {...V} />
    <Composition id="CheckContact" component={Contact} durationInFrames={contactDuration()} {...V} />
    <Composition id="CheckContactHolden" component={Contact} durationInFrames={contactDuration("holden")}
      defaultProps={{ voice: "holden" as const }} {...V} />
    <Composition id="CheckStranger" component={Stranger} durationInFrames={strangerDuration()} {...V} />
    <Composition id="CheckStrangerHolden" component={Stranger} durationInFrames={strangerDuration("holden")}
      defaultProps={{ voice: "holden" as const }} {...V} />
    <Composition id="StyleSampler" component={Sampler} durationInFrames={SAMPLER_DURATION} {...V} />
  </>
);
