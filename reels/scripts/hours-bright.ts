// Prints the hours Reel's intended bright frames for master.sh, for the given voice (or none).
// node --experimental-strip-types --no-warnings scripts/hours-bright.ts holden
import { hoursTimeline, hoursBright, HOURS_EST } from "../src/hoursTimeline.ts";
import { HOURS_VOICES, type HoursVoice } from "../src/hoursVo.ts";
const v = process.argv[2] as HoursVoice | undefined;
console.log(hoursBright(hoursTimeline((v && HOURS_VOICES[v]) || HOURS_EST)));
