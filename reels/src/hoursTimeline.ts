// Script and timing for the "Do your hours match?" Reel. Plain TypeScript so it can be
// checked with node (node --experimental-strip-types src/hoursTimeline.ts).

export const HOURS_LINES = [
  "Your website.", // 0
  "Google.", // 1
  "Facebook.", // 2
  "Do your hours match?", // 3
  "Your website says you close at five.", // 4
  "Google says six.", // 5
  "Facebook still has last year's.", // 6
  "So someone drives over at five thirty.", // 7
  "And the door is locked.", // 8
  "Check all three today.", // 9
  "Hours.", // 10
  "Phone number.", // 11
  "Address.", // 12
  "Change one.", // 13
  "Change them all.", // 14
  "Not sure yours match?", // 15
  "Send me a message.", // 16
  "I'll take a look.", // 17
];

// Estimated frames per line at 30 fps, used until a voice is recorded. A recorded voice
// replaces these with the measured length of each line.
export const HOURS_EST = [24, 18, 22, 40, 66, 32, 48, 62, 44, 40, 16, 22, 20, 26, 30, 40, 32, 26];

export const T = 12; // frames a whip or wipe between scenes lasts
export const HOLD = 38; // frames a finished picture stays still before its scene leaves (over 1.2 s)
export type Enter = "start" | "whip" | "wipe";
export type Scene = { name: string; start: number; dur: number; enter: Enter; exit: Enter };

export const hoursTimeline = (d: number[]) => {
  // Hook: three flash cards cut on the three names, then a hard cut to the question. The first
  // card is complete on frame 0; the voice starts at w0. The question is settled 12 frames after
  // q and then holds for HOLD before the whip.
  const A = { w0: 4, c1: 0, c2: 0, q: 0, dur: 0 };
  A.c1 = A.w0 + d[0] + 4; A.c2 = A.c1 + d[1] + 4; A.q = A.c2 + d[2] + 4; A.dur = A.q + 12 + HOLD + T;
  // Three listings, one line each; `all` is where the three stand side by side again.
  const Bc = { l4: 12, l5: 0, l6: 0, all: 0, dur: 0 };
  Bc.l5 = Bc.l4 + d[4] + 6; Bc.l6 = Bc.l5 + d[5] + 6; Bc.all = Bc.l6 + d[6] - 16; Bc.dur = Bc.l6 + d[6] + 22;
  // The locked door: the headline is in 22 frames after l8, then holds for HOLD.
  const C = { l7: 10, l8: 0, dur: 0 };
  C.l8 = C.l7 + d[7] + 4; C.dur = C.l8 + 22 + HOLD + T;
  const D = { l9: 10, r0: 0, r1: 0, r2: 0, dur: 0 };
  D.r0 = D.l9 + d[9] + 6; D.r1 = D.r0 + d[10] + 6; D.r2 = D.r1 + d[11] + 6; D.dur = D.r2 + d[12] + 34;
  // Change one, change them all: the website listing is tapped on "Change one.", Google and then
  // Facebook on "Change them all."; `done` is the first of the three ticks, which are all in 12
  // frames later and then hold for HOLD before the wipe.
  const E = { l13: 14, l14: 0, tapW: 0, tapG: 0, tapF: 0, done: 0, dur: 0 };
  E.l14 = E.l13 + d[13] + 6; E.tapW = E.l13 + 8; E.tapG = E.l14 + 2; E.tapF = E.tapG + 11; E.done = E.tapF + 15;
  E.dur = E.done + 12 + HOLD + T;
  const Fe = { t15: 8, t16: 0, t17: 0, url: 0, dur: 0 }; // the question starts as the wipe uncovers it
  Fe.t16 = Fe.t15 + d[15] + 6; Fe.t17 = Fe.t16 + d[16] + 4; Fe.url = Fe.t17 + d[17] + 2; Fe.dur = Fe.url + 50;

  const sA = 0, sB = sA + A.dur - T, sC = sB + Bc.dur - T, sD = sC + C.dur - T, sE = sD + D.dur - T, sF = sE + E.dur - T;
  const scenes: Scene[] = [
    { name: "Hook", start: sA, dur: A.dur, enter: "start", exit: "whip" },
    { name: "Mismatch", start: sB, dur: Bc.dur, enter: "whip", exit: "whip" },
    { name: "Locked door", start: sC, dur: C.dur, enter: "whip", exit: "whip" },
    { name: "Checklist", start: sD, dur: D.dur, enter: "whip", exit: "whip" },
    { name: "Change all", start: sE, dur: E.dur, enter: "whip", exit: "wipe" },
    { name: "End", start: sF, dur: Fe.dur, enter: "wipe", exit: "start" },
  ];
  const vo: [number, number][] = [
    [sA + A.w0, 0], [sA + A.c1, 1], [sA + A.c2, 2], [sA + A.q, 3],
    [sB + Bc.l4, 4], [sB + Bc.l5, 5], [sB + Bc.l6, 6],
    [sC + C.l7, 7], [sC + C.l8, 8],
    [sD + D.l9, 9], [sD + D.r0, 10], [sD + D.r1, 11], [sD + D.r2, 12],
    [sE + E.l13, 13], [sE + E.l14, 14],
    [sF + Fe.t15, 15], [sF + Fe.t16, 16], [sF + Fe.t17, 17],
  ];
  return { d, A, B: Bc, C, D, E, F: Fe, scenes, vo, total: sF + Fe.dur };
};
export type HoursTL = ReturnType<typeof hoursTimeline>;

// Frames that are meant to be bright, for master.sh's EXPECT_BRIGHT: the white "Google." card and
// the brass "Facebook." card of the hook. The hard cuts into them (c1), between them (c2) and back
// to navy (q) are the only sudden brightness changes; every other scene change is a whip or a wipe
// between navy scenes.
export const hoursBright = (tl: HoursTL) => `${tl.A.c1}-${tl.A.q - 1}`;

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("hoursTimeline.ts")) {
  // node --experimental-strip-types src/hoursTimeline.ts [bright] [comma-separated line lengths]
  const lens = process.argv[3] ? process.argv[3].split(",").map(Number) : HOURS_EST;
  const tl = hoursTimeline(lens);
  if (process.argv[2] === "bright") console.log(hoursBright(tl));
  else console.log(JSON.stringify({ total: tl.total, scenes: tl.scenes, A: tl.A, B: tl.B, C: tl.C, D: tl.D, E: tl.E, F: tl.F, vo: tl.vo }));
}
