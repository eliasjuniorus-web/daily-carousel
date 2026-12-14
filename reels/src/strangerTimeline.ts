// Script and timing for Reel 3, "What a stranger sees first" (blueprint style). Plain TypeScript
// so it can be checked with node (node --experimental-strip-types src/strangerTimeline.ts).

export const STRANGER_LINES = [
  "Open your home page like a stranger would.", // 0
  "On your phone.", // 1
  "Don't scroll.", // 2
  "What can you see?", // 3
  "A big photo and a welcome don't tell them much.", // 4
  "They should see what you do.", // 5
  "Where you do it.", // 6
  "And one button to call or book.", // 7
  "All before they scroll.", // 8
  "Check the top of your home page today.", // 9
  "Not sure what a stranger sees?", // 10
  "Send me a message.", // 11
  "I'll take a look.", // 12
];

// Estimated frames per line at 30 fps until a voice is recorded.
export const STRANGER_EST = [50, 20, 22, 26, 56, 34, 24, 40, 30, 48, 38, 31, 22];

export const T = 12; // frames the wipe into the end card lasts

// Room after each drawing line before the next starts: the "don't scroll" nudge, the scan, the
// three moves above the line.
const GAP = [8, 6, 22, 28, 28, 22, 22, 24, 24, 34];

// Each of the three things starts its trip above the line MOVE_LEAD frames before its line is
// spoken and takes MOVE_LEN frames, so it lands as the line starts. The headline swaps 6 frames
// (0.2 s) after the move begins.
export const MOVE_LEAD = 14, MOVE_LEN = 15;

export const strangerTimeline = (d: number[]) => {
  const at: number[] = [];
  let t = 6;
  for (let i = 0; i < GAP.length; i++) { at.push(t); t += d[i] + GAP[i]; }
  const worldDur = t;
  const E = { t1: 16, t2: 0, t3: 0, url: 0, dur: 0 };
  E.t2 = E.t1 + d[10] + 6; E.t3 = E.t2 + d[11] + 4; E.url = E.t3 + d[12] + 2; E.dur = E.url + 62;
  const endStart = worldDur - T;
  const vo: [number, number][] = [
    ...at.map((a, i): [number, number] => [a, i]),
    [endStart + E.t1, 10], [endStart + E.t2, 11], [endStart + E.t3, 12],
  ];
  // Picture cues the drawing and the sound share.
  const cue = {
    nudge: at[2] + 2, // "Don't scroll.": the page starts to creep up...
    snap: at[2] + 14, // ...and is stopped: it snaps back and the no-scroll mark lands
    move: [5, 6, 7].map((l) => at[l] - MOVE_LEAD), // each thing leaves its place below the line
    tick: [5, 6, 7].map((l) => at[l] + d[l] - 4), // its note is ticked as its line ends
    stamp: at[9] + 34, // "Checked" lands once the last headline has built
  };
  return { d, at, E, worldDur, endStart, vo, cue, total: endStart + E.dur };
};
export type StrangerTL = ReturnType<typeof strangerTimeline>;

// @ts-ignore: only when run directly with node
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("strangerTimeline.ts")) {
  const lens = process.argv[2] ? process.argv[2].split(",").map(Number) : STRANGER_EST;
  const tl = strangerTimeline(lens);
  console.log(JSON.stringify({ total: tl.total, at: tl.at, worldDur: tl.worldDur, endStart: tl.endStart, E: tl.E, cue: tl.cue }));
}
