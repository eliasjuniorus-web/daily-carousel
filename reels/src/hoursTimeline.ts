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
export type Enter = "start" | "whip" | "cut" | "wipe";
export type Scene = { name: string; start: number; dur: number; enter: Enter; exit: Enter };

export const hoursTimeline = (d: number[]) => {
  const A = { w0: 4, c1: 0, c2: 0, q: 0, dur: 0 };
  A.c1 = A.w0 + d[0] + 4; A.c2 = A.c1 + d[1] + 4; A.q = A.c2 + d[2] + 4; A.dur = A.q + d[3] + 14;
  const Bc = { l4: 12, l5: 0, l6: 0, dur: 0 };
  Bc.l5 = Bc.l4 + d[4] + 6; Bc.l6 = Bc.l5 + d[5] + 6; Bc.dur = Bc.l6 + d[6] + 18;
  const C = { l7: 10, l8: 0, dur: 0 };
  C.l8 = C.l7 + d[7] + 4; C.dur = C.l8 + d[8] + 26;
  const D = { l9: 10, r0: 0, r1: 0, r2: 0, dur: 0 };
  D.r0 = D.l9 + d[9] + 6; D.r1 = D.r0 + d[10] + 6; D.r2 = D.r1 + d[11] + 6; D.dur = D.r2 + d[12] + 36;
  const E = { l13: 8, l14: 0, dur: 0 };
  E.l14 = E.l13 + d[13] + 6; E.dur = E.l14 + d[14] + 30;
  const Fe = { t15: 16, t16: 0, t17: 0, url: 0, dur: 0 };
  Fe.t16 = Fe.t15 + d[15] + 6; Fe.t17 = Fe.t16 + d[16] + 4; Fe.url = Fe.t17 + d[17] + 2; Fe.dur = Fe.url + 62;

  const sA = 0, sB = sA + A.dur - T, sC = sB + Bc.dur - T, sD = sC + C.dur - T, sE = sD + D.dur, sF = sE + E.dur - T;
  const scenes: Scene[] = [
    { name: "Hook", start: sA, dur: A.dur, enter: "start", exit: "whip" },
    { name: "Mismatch", start: sB, dur: Bc.dur, enter: "whip", exit: "whip" },
    { name: "Locked door", start: sC, dur: C.dur, enter: "whip", exit: "whip" },
    { name: "Checklist", start: sD, dur: D.dur, enter: "whip", exit: "cut" },
    { name: "Change all", start: sE, dur: E.dur, enter: "cut", exit: "wipe" },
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

// Frames that are meant to be bright (the white "Google." card and the flash on each hard cut),
// for master.sh's EXPECT_BRIGHT.
export const hoursBright = (tl: HoursTL) =>
  [[tl.A.c1, tl.A.c2 + 4], [tl.A.q, tl.A.q + 4], [tl.scenes[4].start, tl.scenes[4].start + 4]].map(([a, b]) => `${a}-${b}`).join(",");

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("hoursTimeline.ts")) {
  // node --experimental-strip-types src/hoursTimeline.ts [bright] [comma-separated line lengths]
  const lens = process.argv[3] ? process.argv[3].split(",").map(Number) : HOURS_EST;
  const tl = hoursTimeline(lens);
  if (process.argv[2] === "bright") console.log(hoursBright(tl));
  else console.log(JSON.stringify({ total: tl.total, scenes: tl.scenes, A: tl.A, B: tl.B, C: tl.C, D: tl.D, E: tl.E, F: tl.F }));
}
