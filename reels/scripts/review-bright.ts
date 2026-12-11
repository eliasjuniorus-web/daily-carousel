// Prints the reviews Reel's intended brightness cuts for master.sh, for the given voice (or none).
// node --experimental-strip-types --no-warnings scripts/review-bright.ts holden
import { reviewTimeline, reviewBright, REVIEW_EST } from "../src/reviewTimeline.ts";
import { REVIEW_VOICES, type ReviewVoice } from "../src/reviewVo.ts";
const v = process.argv[2] as ReviewVoice | undefined;
console.log(reviewBright(reviewTimeline((v && REVIEW_VOICES[v]) || REVIEW_EST)));
