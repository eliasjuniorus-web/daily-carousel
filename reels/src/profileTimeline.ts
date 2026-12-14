// Script and timing for Reel 5, "Your Google profile: fill these in first" (particles style). Plain
// TypeScript so it can be checked with node (node --experimental-strip-types src/profileTimeline.ts).

export const PROFILE_LINES = [
  "Is your Google profile half empty?", // 0
  "Search your business name on Google.", // 1
  "Look at what shows up.", // 2
  "Empty spots make people guess.", // 3
  "Fill these in first.", // 4
  "Your main category.", // 5
  "Your hours.", // 6
  "Your phone number.", // 7
  "Your website.", // 8
  "And real photos of your work.", // 9
  "Check yours today.", // 10
  "Not sure what's missing?", // 11
  "Send me a message.", // 12
  "I'll take a look.", // 13
];

// Estimated frames per line at 30 fps until a voice is recorded.
export const PROFILE_EST = [56, 60, 40, 50, 38, 36, 24, 32, 28, 48, 36, 40, 32, 23];

export const T = 12; // frames the wipe into the end card lasts
export const END_FROM = 11; // first end-card line

// Room after each line before the next starts: the card, the typing, the scan, the fills. "Look at
// what shows up." and the list items get a beat longer to be read; the hold on the finished card is shorter.
const GAP = [16, 10, 18, 16, 14, 12, 12, 12, 12, 16, 32];

export const profileTimeline = (d: number[]) => {
  const at: number[] = [];
  let t = 6;
  for (let i = 0; i < GAP.length; i++) { at.push(t); t += d[i] + GAP[i]; }
  const worldDur = t;
  // t1: the end card's question starts as the wipe clears it, so the card is never left with only the mark
  const E = { t1: 10, t2: 0, t3: 0, url: 0, dur: 0 };
  E.t2 = E.t1 + d[END_FROM] + 6; E.t3 = E.t2 + d[END_FROM + 1] + 4; E.url = E.t3 + d[END_FROM + 2] + 2; E.dur = E.url + 62;
  const endStart = worldDur - T;
  const vo: [number, number][] = [
    ...at.map((a, i): [number, number] => [a, i]),
    [endStart + E.t1, END_FROM], [endStart + E.t2, END_FROM + 1], [endStart + E.t3, END_FROM + 2],
  ];
  return { d, at, E, worldDur, endStart, vo, total: endStart + E.dur };
};
export type ProfileTL = ReturnType<typeof profileTimeline>;

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("profileTimeline.ts")) {
  const lens = process.argv[2] ? process.argv[2].split(",").map(Number) : PROFILE_EST;
  const tl = profileTimeline(lens);
  console.log(JSON.stringify({ total: tl.total, at: tl.at, worldDur: tl.worldDur, endStart: tl.endStart, E: tl.E }));
}
