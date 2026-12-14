// Script and timing for Reel 6, "Asking for reviews without the awkward part" (kinetic type). Plain
// TypeScript so it can be checked with node (node --experimental-strip-types src/reviewTimeline.ts).

export const REVIEW_LINES = [
  "Ask right after the job.", // 0
  "While it's still fresh.", // 1
  "Send one short text.", // 2
  "Thank them by name.", // 3
  "Add one link to your Google reviews.", // 4
  "Ask every customer.", // 5
  "And don't offer anything for it.", // 6
  "Every job.", // 7
  "Same day.", // 8
  "Not sure how to ask?", // 9
  "Send me a message.", // 10
  "I'll take a look.", // 11
];

// Estimated frames per line at 30 fps until a voice is recorded.
export const REVIEW_EST = [50, 44, 40, 38, 64, 40, 54, 24, 26, 38, 32, 23];

export const T = 12; // frames the wipe into the end card lasts
export const END_FROM = 9; // first end-card line
export const FLASH = 14; // frames a full-screen word holds before its scene

// Room after each line before the next starts. The long ones are there so a picture can finish and
// then hold long enough to read: the stacked hook (0), the timeline (1), "Sent" (4), the grid of nine
// (5), the crossed-out gift (6) and the recap list (8).
const GAP = [40, 25, 20, 12, 24, 30, 16, 4, 88];

export type Tone = "navy" | "brass";
export const reviewTimeline = (d: number[]) => {
  const at: number[] = [];
  let t = 6;
  for (let i = 0; i < GAP.length; i++) { at.push(t); t += d[i] + GAP[i]; }
  const worldDur = t;
  // t1: the question starts as the wipe (T frames) finishes, so the card is not left empty
  const E = { t1: T, t2: 0, t3: 0, url: 0, dur: 0 };
  E.t2 = E.t1 + d[END_FROM] + 6; E.t3 = E.t2 + d[END_FROM + 1] + 4; E.url = E.t3 + d[END_FROM + 2] + 2; E.dur = E.url + 62;
  const endStart = worldDur - T;
  const vo: [number, number][] = [
    ...at.map((a, i): [number, number] => [a, i]),
    [endStart + E.t1, END_FROM], [endStart + E.t2, END_FROM + 1], [endStart + E.t3, END_FROM + 2],
  ];
  // the scenes, each a hard cut: [first frame, scene, background]
  const scenes: [number, string, Tone][] = [
    [0, "ask", "navy"],
    [at[0] + Math.round(d[0] * 0.24), "right", "brass"],
    [at[0] + Math.round(d[0] * 0.56), "job", "navy"],
    [at[0] + d[0] - 3, "stack", "navy"], // on the last word, so the whole hook line can hold a second
    [at[1] - 2, "fresh", "navy"],
    [at[2] - 2, "one", "brass"],
    [at[2] + FLASH, "bubble", "navy"],
    [at[5] - 2, "every", "brass"],
    [at[5] + FLASH, "grid", "navy"],
    [at[6] - 2, "anything", "navy"],
    [at[7] - 2, "everyjob", "brass"],
    [at[8] - 2, "sameday", "navy"],
    [at[8] + d[8] + 4, "recap", "navy"],
  ];
  return { d, at, E, worldDur, endStart, vo, scenes, total: endStart + E.dur };
};
export type ReviewTL = ReturnType<typeof reviewTimeline>;

// The frames where the background cuts between navy and brass, for master.sh's EXPECT_BRIGHT.
export const reviewBright = (tl: ReviewTL) =>
  tl.scenes.filter((s, i) => i > 0 && s[2] !== tl.scenes[i - 1][2]).map(([a]) => `${a}-${a}`).join(",");

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("reviewTimeline.ts")) {
  const lens = process.argv[2] ? process.argv[2].split(",").map(Number) : REVIEW_EST;
  const tl = reviewTimeline(lens);
  console.log(JSON.stringify({ total: tl.total, at: tl.at, worldDur: tl.worldDur, endStart: tl.endStart, E: tl.E, bright: reviewBright(tl) }));
}
