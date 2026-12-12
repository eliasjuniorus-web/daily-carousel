// Script and timing for Reel 4, "Your form has too many boxes" (paper cut-out style). Plain
// TypeScript so it can be checked with node (node --experimental-strip-types src/formTimeline.ts).

export const FORM_LINES = [
  "Count the boxes on your contact form.", // 0
  "Name.", // 1
  "Email.", // 2
  "Phone.", // 3
  "Address.", // 4
  "Company.", // 5
  "How did you hear about us?", // 6
  "Every extra box is one more reason to leave.", // 7
  "Ask only what you need to call them back.", // 8
  "A name.", // 9
  "A phone or an email.", // 10
  "And what they need.", // 11
  "The rest can wait for the first call.", // 12
  "Count yours today.", // 13
  "Not sure what to cut?", // 14
  "Send me a message.", // 15
  "I'll take a look.", // 16
];

// Estimated frames per line at 30 fps until a voice is recorded.
export const FORM_EST = [66, 18, 18, 18, 22, 22, 40, 56, 56, 20, 36, 30, 50, 34, 36, 31, 22];

export const T = 12; // frames the wipe into the end card lasts
export const END_FROM = 14; // first end-card line

// Room after each line before the next starts: quick for the count, and a long quiet after
// "Count yours today." for the click on Send, the fold, the paper plane and "Sent".
const GAP = [10, 4, 4, 4, 4, 4, 12, 10, 10, 10, 12, 12, 14, 72];

export const formTimeline = (d: number[]) => {
  const at: number[] = [];
  let t = 6;
  for (let i = 0; i < GAP.length; i++) { at.push(t); t += d[i] + GAP[i]; }
  const worldDur = t;
  // The end card's first line starts just before the wipe (T frames) has crossed the frame, so the
  // card is not left as an empty ground: its first word is rising as the wipe ends.
  const E = { t1: 10, t2: 0, t3: 0, url: 0, dur: 0 };
  E.t2 = E.t1 + d[END_FROM] + 6; E.t3 = E.t2 + d[END_FROM + 1] + 4; E.url = E.t3 + d[END_FROM + 2] + 2; E.dur = E.url + 62;
  const endStart = worldDur - T;
  const vo: [number, number][] = [
    ...at.map((a, i): [number, number] => [a, i]),
    [endStart + E.t1, END_FROM], [endStart + E.t2, END_FROM + 1], [endStart + E.t3, END_FROM + 2],
  ];
  return { d, at, E, worldDur, endStart, vo, total: endStart + E.dur };
};
export type FormTL = ReturnType<typeof formTimeline>;

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("formTimeline.ts")) {
  const lens = process.argv[2] ? process.argv[2].split(",").map(Number) : FORM_EST;
  const tl = formTimeline(lens);
  console.log(JSON.stringify({ total: tl.total, at: tl.at, worldDur: tl.worldDur, endStart: tl.endStart, E: tl.E }));
}
