// Prints Reel 2's intended bright frames for master.sh, for the given voice (or none).
// node --experimental-strip-types --no-warnings scripts/contact-bright.ts holden
import { contactTimeline, contactBright, CONTACT_EST } from "../src/contactTimeline.ts";
import { CONTACT_VOICES, type ContactVoice } from "../src/contactVo.ts";
const v = process.argv[2] as ContactVoice | undefined;
console.log(contactBright(contactTimeline((v && CONTACT_VOICES[v]) || CONTACT_EST)));
