// Script and timing for Reel 2, "Can customers reach you?" (isometric 3D style). Plain
// TypeScript so it can be checked with node (node --experimental-strip-types src/contactTimeline.ts).

export const CONTACT_LINES = [
  "Someone wants to call you.", // 0
  "Can they?", // 1
  "Open your contact page on your phone.", // 2
  "Check three things.", // 3
  "Tap your phone number.", // 4
  "It should start a call.", // 5
  "Send yourself a message through the form.", // 6
  "Did it arrive?", // 7
  "Tap your address.", // 8
  "It should open a map.", // 9
  "If one is broken, they call someone else.", // 10
  "Check all three today.", // 11
  "Not sure yours work?", // 12
  "Send me a message.", // 13
  "I'll take a look.", // 14
];

// Estimated frames per line at 30 fps until a voice is recorded.
export const CONTACT_EST = [40, 22, 52, 28, 34, 34, 56, 24, 28, 32, 60, 36, 34, 31, 22];

export const T = 12; // frames the wipe into the end card lasts

// Frames of room after each world line before the next one starts, so the animation for that
// line can play: the call travelling, the envelope flying, the roads drawing.
const GAP = [8, 14, 4, 16, 18, 14, 30, 14, 26, 14, 22, 34];

export const contactTimeline = (d: number[]) => {
  const at: number[] = [];
  let t = 6;
  for (let i = 0; i < GAP.length; i++) { at.push(t); t += d[i] + GAP[i]; }
  const worldDur = t;
  const E = { t1: 16, t2: 0, t3: 0, url: 0, dur: 0 };
  E.t2 = E.t1 + d[12] + 6; E.t3 = E.t2 + d[13] + 4; E.url = E.t3 + d[14] + 2; E.dur = E.url + 62;
  const endStart = worldDur - T;
  const vo: [number, number][] = [
    ...at.map((a, i): [number, number] => [a, i]),
    [endStart + E.t1, 12], [endStart + E.t2, 13], [endStart + E.t3, 14],
  ];
  return { d, at, E, worldDur, endStart, vo, total: endStart + E.dur };
};
export type ContactTL = ReturnType<typeof contactTimeline>;

// Frames meant to be bright (the flash on "Can they?"), for master.sh's EXPECT_BRIGHT.
export const contactBright = (tl: ContactTL) => `${tl.at[1]}-${tl.at[1] + 4}`;

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("contactTimeline.ts")) {
  const lens = process.argv[3] ? process.argv[3].split(",").map(Number) : CONTACT_EST;
  const tl = contactTimeline(lens);
  if (process.argv[2] === "bright") console.log(contactBright(tl));
  else console.log(JSON.stringify({ total: tl.total, at: tl.at, worldDur: tl.worldDur, endStart: tl.endStart, E: tl.E }));
}
