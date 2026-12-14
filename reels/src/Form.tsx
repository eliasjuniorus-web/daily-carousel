// "Check yours: your form has too many boxes." Reel 4, in the paper cut-out style: a contact form
// made of torn paper, moved on twos like stop motion. The form is an example, not a client's.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { B, F, Ground, Head, Hud, Tick, CoverTitle, clamp, ease } from "./brand";
import { Handset } from "./iso";
import { EndCard, WipeIn } from "./endcard";
import { formTimeline, FORM_EST, T, type FormTL } from "./formTimeline";
import { FORM_VOICES, type FormVoice } from "./formVo";

const TL = React.createContext<FormTL>(formTimeline(FORM_EST));
const useTL = () => React.useContext(TL);

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const c01 = (x: number) => Math.max(0, Math.min(1, x));
// Stop motion: paper moves on twos, a new pose every 2 frames, with a little wobble per pose.
const useQ = () => Math.floor(useCurrentFrame() / 2) * 2;
const wob = (q: number, seed: number, amp: number) => (rng(q * 7919 + seed * 104729)() - 0.5) * amp;
const slap = (q: number, a: number) => (q < a ? 0 : q < a + 2 ? 1.14 : 1);

// A torn edge with one random stream per side, so a sheet can grow without its edges changing.
const torn = (w: number, h: number, seed: number, amp = 6, step = 18) => {
  const side = (s: number) => { const r = rng(s); const a: number[] = []; return (i: number) => { while (a.length <= i) a.push((r() - 0.5) * amp); return a[i]; }; };
  const top = side(seed), right = side(seed + 1), bot = side(seed + 2), left = side(seed + 3);
  const nx = Math.max(1, Math.round(w / step)), sx = w / nx, ny = Math.ceil(h / step);
  const pts: string[] = [];
  for (let i = 0; i < nx; i++) pts.push(`${(i * sx).toFixed(1)} ${top(i).toFixed(1)}`);
  for (let j = 0; j < ny; j++) pts.push(`${(w + right(j)).toFixed(1)} ${j * step}`);
  for (let i = nx; i > 0; i--) pts.push(`${(i * sx).toFixed(1)} ${(h + bot(i)).toFixed(1)}`);
  for (let j = ny; j > 0; j--) pts.push(`${left(j).toFixed(1)} ${Math.min(h, j * step)}`);
  return `M ${pts.join(" L ")} Z`;
};

const Paper: React.FC<{ x: number; y: number; w: number; h: number; color: string; seed: number; rot?: number; s?: number; lift?: number;
  children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, color, seed, rot = 0, s = 1, lift = 1, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${s})`,
    filter: `drop-shadow(0 ${10 * lift}px ${10 * lift}px rgba(0,0,0,0.42))`, ...style }}>
    <svg width={w + 20} height={h + 20} viewBox={`-10 -10 ${w + 20} ${h + 20}`} style={{ position: "absolute", left: -10, top: -10 }}>
      <path d={torn(w, h, seed)} fill={color} />
    </svg>
    <div style={{ position: "relative", width: w, height: h }}>{children}</div>
  </div>
);

// ---------- the form ----------
// Sized for a phone: the sheet fills the safe width and six boxes plus Send end just above y=1520.
const SX = 60, SW = 960, SY = 578, HEAD = 144; // the sheet and its header
const FX = 100, FW = 880, FH = 104; // a field strip
const Y0 = SY + HEAD, SLOT = 112, MSG_H = 144;
const slotY = (i: number) => Y0 + i * SLOT;
const SEND_W = 270, SEND_H = 72, SEND_GAP = 8, FOOT = 20;
const FIELD = "#E6EBF1", LINE = "#77859A";
const CLOSE = { x: SX + SW - 58, y: SY + 56, r: 33 }; // the close button in the sheet's corner
const TAG = { x: 590, y: 563, w: 322, h: 140 }; // the tag that counts the boxes
const CARD = { x: 150, y: 1186, w: 720, h: 236 }; // "For the first call"
const PX = FX + FW - 150; // where the pointer rests on a box
const restY = (i: number) => slotY(i) + 62;
const LATER = ["Address", "Company", "How did you hear about us?"];
// Where the three cut strips lie until the first call: a loose pile under the short form, each at
// its own small angle. At this size their labels are still just over 30 px.
const PILE = [{ cx: 500, y: 1246, r: -2.2 }, { cx: 458, y: 1322, r: 1.8 }, { cx: 492, y: 1402, r: -1.0 }];
const PILE_S = 0.9;

// The plan, in frames. The picture and the sound both read it, so a hit moves with its event.
const plan = (tl: FormTL) => {
  const { at, d } = tl;
  const A = at[7]; // "Every extra box is one more reason to leave."
  const G = at[13] + d[13]; // the quiet after "Count yours today."
  const cutAt = (k: number) => at[8] + 6 + k * 18; // scissors pass k starts; they cut from the bottom box up
  // the visitor's beats are written for the recorded line (101 frames to the next caption) and
  // squeeze to fit a shorter one
  const span = Math.min(1, (at[8] - 2 - A) / 101), v = (x: number) => A + Math.round(x * span);
  return {
    tagAt: 12, // the tag lands, still asking "?"
    hopAt: (i: number) => 18 + i * 8, // the hook: the pointer runs down the six empty boxes
    homeAt: at[1] - 12, // and goes back to the top for "Name."
    // the visitor: fills in two boxes, slows on the third, looks at the rest, closes the page
    A, emailAt: v(12), phoneAt: v(24), typeAt: [v(4), v(16), v(28)], waverAt: v(30), lookAt: (k: number) => v(44 + k * 6),
    backAt: v(62), closeAt: v(72), dimAt: v(76), litAt: at[8] - 2,
    cutAt, fallAt: (k: number) => cutAt(k) + 10, landAt: (k: number) => cutAt(k) + 16, // cut, dropped, down on the pile
    tuckAt: (j: number) => at[12] + 12 + j * 4, // strip j is filed on the card
    slideAt: at[10] + 4, mergeAt: at[10] + 10, msgAt: at[11] + 4,
    pulses: [at[13] + 4, at[13] + 16, at[13] + 28], // "Count yours today.": the tag beats three times
    G, clickAt: G + 4, liftAt: G + 8, foldAt: G + 12, flyAt: G + 16, sentAt: G + 22, flyLen: 24,
  };
};

const squiggle = (len: number) => { let p = "M 2 14 q 7 -17 14 0"; for (let x = 16; x < len - 12; x += 14) p += " t 14 0"; return p; };

const Field: React.FC<{ label: string; select?: boolean; tall?: boolean; hi?: boolean; tick?: number; ink?: number }> = ({ label, select, tall, hi, tick = 0, ink = 0 }) => (
  <>
    <div style={{ position: "absolute", left: 22, top: 9, whiteSpace: "nowrap", font: `700 34px/1 ${F.ui}`, letterSpacing: "0.08em", textTransform: "uppercase", color: B.ink }}>{label}</div>
    <div style={{ position: "absolute", left: 18, right: 18, top: 50, height: tall ? MSG_H - 60 : 44, boxSizing: "border-box", borderRadius: 7, background: B.white,
      border: `${hi ? 4 : 3}px solid ${hi ? B.brass : LINE}` }}>
      {select && (
        <svg width={30} height={18} viewBox="0 0 30 18" style={{ position: "absolute", right: 16, top: 10 }}>
          <path d="M 3 3 L 15 15 L 27 3" stroke={B.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {ink > 8 && (
        <svg width={ink} height={28} viewBox={`0 0 ${ink} 28`} style={{ position: "absolute", left: 14, top: 5 }}>
          <path d={squiggle(ink)} stroke={B.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        </svg>
      )}
    </div>
    {tick > 0 && <div style={{ position: "absolute", right: 28, top: 4 }}><Tick p={tick} size={42} fill={B.brass} /></div>}
  </>
);

const Pointer: React.FC<{ x: number; y: number; rot: number; s: number }> = ({ x, y, rot, s }) => (
  <svg width={70} height={90} viewBox="-4 -4 70 90" style={{ position: "absolute", left: x - 4, top: y - 4, overflow: "visible",
    transform: `rotate(${rot}deg) scale(${s * 1.4})`, transformOrigin: "4px 4px", filter: "drop-shadow(0 10px 8px rgba(0,0,0,0.45))" }}>
    <path d="M 0 0 L 0 62 L 16 48 L 28 76 L 40 70 L 28 43 L 50 43 Z" fill={B.white} stroke={B.navy} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);

const Scissors: React.FC<{ x: number; y: number; open: number; dir: number; s?: number; rot?: number }> = ({ x, y, open, dir, s = 1.8, rot = 0 }) => (
  <svg width={170} height={110} viewBox="0 0 170 110" style={{ position: "absolute", left: x - 70, top: y - 55, overflow: "visible",
    transform: `rotate(${rot}deg) scaleX(${dir}) scale(${s})`, transformOrigin: "70px 55px", filter: "drop-shadow(0 12px 10px rgba(0,0,0,0.5))" }}>
    <g transform={`rotate(${-open} 70 55)`}>
      <path d="M 44 46 L 70 55" stroke={B.brass} strokeWidth={10} strokeLinecap="round" />
      <circle cx={30} cy={38} r={19} fill={B.brass} stroke={B.navy} strokeWidth={3} />
      <circle cx={30} cy={38} r={8} fill={B.navy} />
      <path d="M 66 50 L 166 52 L 70 62 Z" fill={B.white} stroke={B.navy} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <g transform={`rotate(${open} 70 55)`}>
      <path d="M 44 64 L 70 55" stroke={B.brass} strokeWidth={10} strokeLinecap="round" />
      <circle cx={30} cy={72} r={19} fill={B.brass} stroke={B.navy} strokeWidth={3} />
      <circle cx={30} cy={72} r={8} fill={B.navy} />
      <path d="M 66 60 L 166 58 L 70 48 Z" fill={B.mist} stroke={B.navy} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <circle cx={70} cy={55} r={5} fill={B.navy} />
  </svg>
);

const Plane: React.FC<{ x: number; y: number; rot: number; s: number }> = ({ x, y, rot, s }) => (
  <svg width={300} height={170} viewBox="0 0 300 170" style={{ position: "absolute", left: x - 150, top: y - 85, overflow: "visible",
    transform: `rotate(${rot}deg) scale(${s})`, filter: "drop-shadow(0 16px 12px rgba(0,0,0,0.45))" }}>
    <path d="M 0 66 L 300 4 L 96 112 Z" fill={B.white} />
    <path d="M 96 112 L 300 4 L 128 166 Z" fill="#CBD3DD" />
    <path d="M 96 112 L 300 4" stroke={B.navy} strokeWidth={2} />
  </svg>
);

// The tag: a hole for its string, the count, and what is being counted.
const CountTag: React.FC<{ x: number; y: number; rot: number; s: number; text: string; style?: React.CSSProperties }> = ({ x, y, rot, s, text, style }) => (
  <Paper x={x} y={y} w={TAG.w} h={TAG.h} color={B.brass} seed={51} rot={rot} s={s} lift={1.3} style={style}>
    <div style={{ position: "absolute", left: 14, top: TAG.h / 2 - 17, width: 34, height: 34, borderRadius: 34, boxSizing: "border-box", background: B.navy, border: `8px solid ${B.brassLt}` }} />
    <div style={{ position: "absolute", left: 52, width: 100, top: 2, textAlign: "center", font: `500 134px/1 ${F.head}`, color: B.navy }}>{text}</div>
    <div style={{ position: "absolute", left: 160, top: TAG.h / 2 - 17, font: `800 34px/1 ${F.ui}`, letterSpacing: "0.14em", color: B.navy }}>BOXES</div>
  </Paper>
);

const Board: React.FC = () => {
  const q = useQ();
  const tl = useTL();
  const { at } = tl;
  const P = plan(tl);

  // the Send button moves up as boxes go and down when one is added; the sheet follows it
  const sendKeys: [number, number, number][] = [
    // one pose after a strip comes loose the button hops up into its place, and the strip is already below it
    ...[0, 1, 2].map((k): [number, number, number] => [P.fallAt(k), P.fallAt(k) + 2, slotY(5 - k) + SEND_GAP]),
    [P.msgAt - 2, P.msgAt, slotY(2) + MSG_H + 10 + SEND_GAP],
  ];
  let sendY = slotY(6) + SEND_GAP;
  for (const [a, b, v] of sendKeys) if (q > a) sendY = lerp(sendY, v, c01((q - a) / (b - a)));
  sendY = Math.round(sendY);
  const sheetH = sendY + SEND_H + FOOT - SY;

  // the count on the tag: "?" until the counting starts; hidden while phone and email become one box
  const changes: [number, number][] = [
    ...[1, 2, 3, 4, 5, 6].map((i): [number, number] => [at[i], i]),
    [P.fallAt(0), 5], [P.fallAt(1), 4], [P.fallAt(2), 3], [P.msgAt, 3], ...P.pulses.map((a): [number, number] => [a, 3]),
  ];
  let count = 0, changed = -99;
  for (const [a, n] of changes) if (q >= a) { count = n; changed = a; }
  const pop = q - changed < 2 ? 1.22 : q - changed < 4 ? 1.06 : 1;
  const tagYank = q >= P.slideAt && q < P.slideAt + 2; // one pose of being pulled off
  const beatAt = P.pulses.filter((a) => q >= a).pop();
  const beat = beatAt !== undefined && q - beatAt < 4 ? Math.floor((q - beatAt) / 2) : -1; // pose 0 or 1 of a beat
  const tagOn = q >= P.tagAt && !(q >= P.slideAt + 2 && q < P.msgAt);
  const tagShake = q >= P.dimAt && q < P.dimAt + 12 ? ((q / 2) % 2 ? 6 : -6) : 0;

  // the visitor gives up: the form goes dark and sags until the scissors come
  const dim = q < P.dimAt || q >= P.litAt + 2 ? 0 : q < P.dimAt + 2 || q >= P.litAt ? 0.5 : 1;
  const inkP = (k: number) => (q >= P.litAt + 2 || q < P.typeAt[k] ? 0 : q < P.typeAt[k] + 2 ? 0.5 : 1);
  const closeHot = q >= P.closeAt - 4 && q < P.litAt + 2, closeDown = q >= P.closeAt && q < P.litAt + 2;

  // the boxes
  const tickP = (a: number) => (q < a ? 0 : q < a + 2 ? 1.25 : 1);
  const phoneY = lerp(slotY(2), slotY(1), c01((q - P.slideAt) / 6));
  type FS = { key: string; label: string; y: number; s: number; on: boolean; select?: boolean; tall?: boolean; hi?: boolean; tick?: number; ink?: number; seed: number };
  const fields: FS[] = [
    { key: "name", label: "Name", y: slotY(0), s: slap(q, at[1]), on: true, hi: q >= at[9], tick: tickP(at[9] + 6), ink: 260 * inkP(0), seed: 11 },
    { key: "email", label: "Email", y: slotY(1), s: slap(q, at[2]), on: q < P.mergeAt, ink: 380 * inkP(1), seed: 15 },
    { key: "phone", label: "Phone", y: phoneY, s: slap(q, at[3]), on: q < P.mergeAt, ink: 86 * inkP(2), seed: 19 },
    { key: "pe", label: "Phone or email", y: slotY(1), s: slap(q, P.mergeAt), on: q >= P.mergeAt, hi: true, tick: tickP(at[10] + tl.d[10] - 2), seed: 23 },
    { key: "msg", label: "What do you need?", y: slotY(2), s: slap(q, P.msgAt), on: q >= P.msgAt, tall: true, hi: true, tick: tickP(at[11] + tl.d[11] - 2), seed: 27 },
  ];
  // the three that go are cut from the bottom up, so the sheet gets shorter and nothing has to shift
  const cut: FS[] = LATER.map((label, j) => ({ key: label, label, y: slotY(3 + j), s: slap(q, at[4 + j]), on: q < P.fallAt(2 - j), select: j === 2, seed: 31 + j * 4 }));
  // Once cut, a strip drops onto the pile under the form (three poses in the air, left end first so
  // it never covers the Send button, then a slap as it lands) and lies there, dimmed, while the
  // three that stay are named. When the card for the first call has slid in behind the pile, each
  // strip lifts and straightens, folds to its label, and is filed on the card.
  type Loose = { x: number; y: number; w: number; h: number; rot: number; s: number; lift: number; dim: boolean; fold: boolean; air: boolean };
  const loose = (j: number): Loose | null => {
    const F0 = P.fallAt(2 - j), T1 = P.tuckAt(j);
    if (q < F0 || q >= T1) return null;
    const pl = PILE[j], t = q - F0;
    const rx = pl.cx - FW / 2, ry = pl.y - (FH * (1 - PILE_S)) / 2; // at rest on the pile
    const row = { x: CARD.x + CARD.w / 2, y: CARD.y + 104 + j * 50 }; // the middle of its line on the card
    if (t < 6) {
      const e = [0.03, 0.7, 0.92][Math.floor(t / 2)], tilt = [4.5, 3.5, 4][j]; // floor: a timeline with odd starts still gets a pose
      return { x: lerp(FX, rx, e), y: lerp(slotY(3 + j), ry, e), w: FW, h: FH, rot: pl.r * e - tilt * Math.sin(Math.PI * e), s: lerp(1, PILE_S, e), lift: 2.2, dim: false, fold: false, air: t < 4 };
    }
    if (q >= T1 - 2) return { x: lerp(pl.cx, row.x, 0.8) - 390, y: lerp(pl.y + 47, row.y, 0.8) - 29, w: 780, h: 58, rot: -1.4, s: PILE_S, lift: 1.4, dim: false, fold: true, air: true };
    if (q >= T1 - 4) return { x: rx, y: ry, w: FW, h: FH, rot: lerp(pl.r, -1.4, 0.6), s: 0.95, lift: 2, dim: false, fold: false, air: false };
    return { x: rx, y: ry, w: FW, h: FH, rot: pl.r, s: PILE_S * (t < 8 ? 1.07 : 1), lift: t < 8 ? 1.2 : 0.5, dim: t >= 8, fold: false, air: false };
  };
  // the six empty boxes: outlines until each one is named
  const hover = q >= P.hopAt(0) && q < P.homeAt ? Math.min(5, Math.floor((q - P.hopAt(0)) / 8)) : -1;

  // the scissors: three passes from the bottom box up, left to right, back, and again
  const scis = (() => {
    const a = [0, 1, 2].map(P.cutAt), ys = [0, 1, 2].map((k) => slotY(5 - k) + FH / 2);
    const L = FX - 60, R = FX + FW + 30, ends = [[L, R], [R, L], [L, R]];
    if (q < a[0] - 8 || q > a[2] + 20) return null;
    if (q < a[0]) return { x: lerp(-200, L, c01((q - a[0] + 8) / 8)), y: ys[0], dir: 1, cutting: false };
    for (let k = 0; k < 3; k++) {
      if (q < a[k] + 10) return { x: lerp(ends[k][0], ends[k][1], c01((q - a[k]) / 10)), y: ys[k], dir: k % 2 ? -1 : 1, cutting: true };
      // up to the next box in one pose, so the blades are clear of the Send button as it hops up;
      // on the left they wait a little outside the sheet, off the next label
      if (k < 2 && q < a[k + 1]) return { x: ends[k][1] - (k === 1 && q >= a[k] + 12 ? 110 : 0), y: lerp(ys[k], ys[k + 1], c01((q - a[k] - 10) / 2)), dir: (k + 1) % 2 ? -1 : 1, cutting: false };
    }
    return { x: lerp(R, 1300, c01((q - a[2] - 10) / 8)), y: ys[2], dir: 1, cutting: false };
  })();

  // the pointer: counts the boxes, plays the visitor who gives up, and comes back to press Send
  const ptr = (() => {
    const at_ = (x: number, y: number, rot = -8, s = 1) => ({ x: x + wob(q, 5, 4), y, rot, s });
    const hop = (since: number) => (since < 2 ? -20 : 0);
    if (q < at[1] - 2) { // the hook: in from the right, down the six empty boxes, back to the top
      if (q < 10) { const p = c01(q / 8); return at_(lerp(968, PX, p), lerp(1010, restY(0), p), lerp(14, -8, p)); }
      if (q < P.hopAt(0)) return at_(PX, restY(0));
      if (q >= P.homeAt) return at_(PX, lerp(restY(5), restY(0), c01((q - P.homeAt + 2) / 6)));
      const n = Math.min(5, Math.floor((q - P.hopAt(0)) / 8));
      return at_(PX, restY(n) + hop(q - P.hopAt(n)));
    }
    if (q < P.A - 6) { // the count: up, then down on the box as it is named
      let n = 1;
      for (let i = 1; i <= 6; i++) if (q >= at[i] - 2) n = i;
      return at_(PX, restY(n - 1) + (q < at[n] ? -22 : 0));
    }
    if (q < P.dimAt + 12) { // the visitor
      const A = P.A;
      if (q < A + 2) return at_(PX, lerp(restY(5), restY(0), c01((q - A + 8) / 6)));
      if (q < P.emailAt) return at_(PX, restY(0));
      if (q < P.phoneAt) return at_(PX, restY(1) + hop(q - P.emailAt));
      if (q < P.lookAt(0)) return at_(PX + (q >= P.waverAt ? ((q / 2) % 2 ? 18 : -18) : 0), restY(2) + hop(q - P.phoneAt));
      if (q < P.backAt) { const k = q >= P.lookAt(2) ? 2 : q >= P.lookAt(1) ? 1 : 0; return at_(PX, restY(3 + k) + hop(q - P.lookAt(k))); }
      const cx = CLOSE.x - 8, cy = CLOSE.y - 6;
      if (q < P.closeAt) { const p = c01((q - P.backAt + 2) / (P.closeAt - P.backAt)), e = p * p; return at_(lerp(PX, cx, e), lerp(restY(5), cy, e), lerp(-8, 4, p)); }
      if (q < P.dimAt + 2) return at_(cx, cy, 4, q < P.closeAt + 4 ? 0.84 : 1);
      const p = c01((q - P.dimAt) / 10);
      return at_(lerp(cx, 1180, p), lerp(cy, 470, p), lerp(4, 30, p));
    }
    if (q >= P.G - 10 && q < P.liftAt + 12) { // back to press Send, then out of the picture
      const sx = FX + 180, sy = sendY + 40;
      if (q < P.liftAt + 2) { const p = c01((q - P.G + 10) / 8); return at_(lerp(1130, sx, p), lerp(1000, sy, p), lerp(16, -8, p), q >= P.clickAt && q < P.clickAt + 4 ? 0.84 : 1); }
      const o = c01((q - P.liftAt) / 10);
      return at_(lerp(sx, -150, o), lerp(sy, sy + 90, o));
    }
    return null;
  })();
  const pressed = q >= P.clickAt && q < P.clickAt + 4;

  // the message leaves: a copy of the short form lifts off, folds into a plane and flies out
  // to the right, under the tag
  const LX = SX + SW / 2, LY = 890;
  const flyT = c01((q - P.flyAt) / P.flyLen);
  const P0 = [LX, LY], P1 = [840, 1030], P2 = [1380, 770];
  const bez = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * P0[i] + 2 * (1 - t) * t * P1[i] + t * t * P2[i]);
  const [px, py] = bez(flyT);
  const [tx, ty] = [0, 1].map((i) => 2 * (1 - flyT) * (P1[i] - P0[i]) + 2 * flyT * (P2[i] - P1[i]));
  const trail = Array.from({ length: 24 }, (_, i) => bez((flyT * i) / 23)).map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join(" L ");

  // the rest, kept for the first call
  const cardY = q < at[12] + 2 ? 2000 : CARD.y + Math.max(0, (at[12] + 8 - q) * 120);

  const box = (fs: FS) => fs.on && fs.s > 0 && (
    <Paper key={fs.key} x={FX + wob(q, fs.seed, 1.6)} y={fs.y + wob(q, fs.seed + 1, 1.6)} w={FW} h={fs.tall ? MSG_H : FH} color={FIELD}
      seed={fs.seed} rot={wob(q, fs.seed + 2, 0.4)} s={fs.s} lift={0.5 + (fs.s - 1) * 4}>
      <Field label={fs.label} select={fs.select} tall={fs.tall} hi={fs.hi} tick={fs.tick} ink={fs.ink} />
    </Paper>
  );

  return (
    <AbsoluteFill>
      {/* the form */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${LX}px ${SY + sheetH / 2}px`,
        filter: dim ? `brightness(${1 - 0.6 * dim}) saturate(${1 - 0.5 * dim})` : undefined,
        transform: dim ? `translateY(${12 * dim}px) rotate(${-1.2 * dim}deg)` : undefined }}>
        <Paper x={SX + wob(q, 1, 1)} y={SY} w={SW} h={sheetH} color={B.white} seed={3} rot={wob(q, 2, 0.3)} lift={1.6}>
          <div style={{ position: "absolute", left: 46, top: 30, font: `800 30px/1 ${F.ui}`, letterSpacing: "0.16em", color: B.muted }}>EXAMPLE CO.</div>
          <div style={{ position: "absolute", left: 44, top: 66, font: `500 68px/1 ${F.head}`, color: B.navy }}>Contact <span style={{ fontStyle: "italic", color: B.brassDk }}>us</span></div>
          <svg width={SW} height={SLOT * 6 + HEAD} style={{ position: "absolute", left: 0, top: 0 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (q < at[i + 1] || (i === 2 && q >= P.mergeAt && q < P.msgAt)) && (
              <rect key={i} x={FX - SX + 5} y={slotY(i) - SY + 5} width={FW - 10} height={FH - 10} rx={10} fill={i === hover ? "rgba(176,141,87,0.16)" : "rgba(19,35,58,0.03)"}
                stroke={i === hover ? B.brass : "#9FABBB"} strokeWidth={i === hover ? 5 : 3} strokeDasharray="18 12" />
            ))}
          </svg>
          <Paper x={CLOSE.x - SX - CLOSE.r} y={CLOSE.y - SY - CLOSE.r} w={CLOSE.r * 2} h={CLOSE.r * 2} color={closeDown ? B.brassDk : closeHot ? B.navy : FIELD} seed={47}
            rot={wob(q, 48, 2)} s={closeDown && q < P.closeAt + 4 ? 0.9 : closeHot ? 1.25 : 1} lift={closeHot ? 0.8 : 0.3}>
            <svg width={CLOSE.r * 2} height={CLOSE.r * 2} viewBox="-33 -33 66 66" style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M -13 -13 L 13 13 M 13 -13 L -13 13" stroke={closeHot ? B.white : B.muted} strokeWidth={6} strokeLinecap="round" />
            </svg>
          </Paper>
        </Paper>
        {fields.map(box)}
        {cut.map(box)}
        {q < P.sentAt ? (
          <Paper x={FX + wob(q, 41, 1.4)} y={sendY + (pressed ? 5 : 0)} w={SEND_W} h={SEND_H} color={pressed ? B.brassDk : B.brass} seed={43} rot={wob(q, 42, 0.5)} lift={pressed ? 0.2 : 0.8}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `800 34px/1 ${F.ui}`, letterSpacing: "0.2em", color: B.navy }}>SEND</div>
          </Paper>
        ) : (
          <Paper x={FX - 6} y={sendY - 18} w={336} h={102} color={B.brass} seed={61} rot={-3 + wob(q, 62, 0.5)} s={slap(q, P.sentAt)} lift={1.3}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
              <Tick p={1} size={58} fill={B.navy} stroke={B.brassLt} />
              <span style={{ font: `italic 500 70px/1 ${F.head}`, color: B.navy, marginTop: -8 }}>Sent</span>
            </div>
          </Paper>
        )}
      </div>
      {q >= P.closeAt && q < P.closeAt + 4 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k * Math.PI) / 4 + 0.4; return (
            <path key={k} d={`M ${CLOSE.x + Math.cos(a) * 56} ${CLOSE.y + Math.sin(a) * 56} L ${CLOSE.x + Math.cos(a) * 84} ${CLOSE.y + Math.sin(a) * 84}`} stroke={B.brassLt} strokeWidth={7} strokeLinecap="round" />
          ); })}
        </svg>
      )}

      {/* the tag that counts; on "Count yours today." it beats, with a few lines flying off it */}
      {beat >= 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[-160, -125, -90, -55, -28].map((deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a), o = beat * 10, tx = TAG.x + TAG.w / 2, ty = TAG.y + TAG.h / 2; return (
            <path key={deg} d={`M ${tx + c * (206 + o)} ${ty + sn * (100 + o)} L ${tx + c * (236 + o)} ${ty + sn * (124 + o)}`} stroke={B.brassLt} strokeWidth={7} strokeLinecap="round" />
          ); })}
        </svg>
      )}
      {(tagOn || tagYank) && (
        <CountTag x={TAG.x + tagShake} y={TAG.y - (tagYank ? 46 : 0)} rot={(tagYank ? 16 : 3) + wob(q, 52, 1) + tagShake * 0.3} s={tagYank ? 0.94 : slap(q, P.tagAt) * pop}
          text={count ? String(count) : "?"} style={tagYank ? { opacity: 0.6 } : undefined} />
      )}

      {/* for the first call */}
      {cardY < 2000 && (
        <Paper x={CARD.x} y={cardY} w={CARD.w} h={CARD.h} color={B.brassLt} seed={71} rot={-1.4 + wob(q, 72, 0.5)} lift={1.2}>
          <div style={{ position: "absolute", left: 28, top: 14, display: "flex", alignItems: "center", gap: 16 }}>
            <Handset size={46} color={B.navy} sw={2.2} />
            <span style={{ font: `italic 500 56px/1 ${F.head}`, color: B.navy }}>For the first call</span>
          </div>
          {LATER.map((l, k) => q >= at[12] + 12 + k * 4 && (
            <Paper key={l} x={24 + wob(q, 80 + k, 2)} y={82 + k * 50} w={CARD.w - 48} h={44} color={B.white} seed={81 + k * 3} rot={wob(q, 90 + k, 0.6)} s={slap(q, at[12] + 12 + k * 4)} lift={0.4}>
              <div style={{ position: "absolute", left: 18, top: 7, whiteSpace: "nowrap", font: `700 30px/1 ${F.ui}`, letterSpacing: "0.08em", textTransform: "uppercase", color: B.ink }}>{l}</div>
            </Paper>
          ))}
        </Paper>
      )}

      {/* the cut strips: in the air, on the pile in front of the card, then filed on it */}
      {[0, 1, 2].map((j) => ({ j, l: loose(j) })).sort((a, b) => Number(a.l?.air ?? false) - Number(b.l?.air ?? false)).map(({ j, l }) => {
        const label = LATER[j], seed = 31 + j * 4;
        return l && (
          <Paper key={label} x={l.x + wob(q, seed, 1.2)} y={l.y + wob(q, seed + 1, 1.2)} w={l.w} h={l.h} color={FIELD} seed={seed} rot={l.rot + wob(q, seed + 2, 0.3)} s={l.s} lift={l.lift}
            style={l.dim ? { filter: "brightness(0.8) saturate(0.85) drop-shadow(0 5px 5px rgba(0,0,0,0.42))" } : undefined}>
            {l.fold
              ? <div style={{ position: "absolute", left: 22, top: 12, whiteSpace: "nowrap", font: `700 34px/1 ${F.ui}`, letterSpacing: "0.08em", textTransform: "uppercase", color: B.ink }}>{label}</div>
              : <Field label={label} select={j === 2} />}
          </Paper>
        );
      })}

      {/* the message: lifted, folded, flown */}
      {q >= P.liftAt && q < P.foldAt && (
        <Paper x={LX - 230} y={LY - 165} w={460} h={330} color={B.white} seed={63} rot={q < P.liftAt + 2 ? -3 : 4} s={q < P.liftAt + 2 ? 0.94 : 1.06} lift={q < P.liftAt + 2 ? 2 : 3.4}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ position: "absolute", left: 30, right: 30, top: 32 + k * 92, height: k === 2 ? 84 : 74, boxSizing: "border-box", borderRadius: 8, background: FIELD, border: `4px solid ${B.brass}` }} />
          ))}
        </Paper>
      )}
      {q >= P.foldAt && q < P.flyAt && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 22px 16px rgba(0,0,0,0.45))" }}>
          {q < P.foldAt + 2 ? (
            <>
              <path d={`M ${LX - 240} ${LY - 150} L ${LX + 240} ${LY - 150} L ${LX + 150} ${LY + 60} L ${LX} ${LY + 170} L ${LX - 150} ${LY + 60} Z`} fill={B.white} />
              <path d={`M ${LX - 240} ${LY - 150} L ${LX} ${LY + 170} L ${LX + 240} ${LY - 150}`} stroke="#CBD3DD" strokeWidth={4} fill="none" />
            </>
          ) : (
            <>
              <path d={`M ${LX - 270} ${LY - 110} L ${LX + 270} ${LY - 110} L ${LX} ${LY + 160} Z`} fill={B.white} />
              <path d={`M ${LX} ${LY - 110} L ${LX} ${LY + 160}`} stroke="#CBD3DD" strokeWidth={4} />
            </>
          )}
        </svg>
      )}
      {q >= P.flyAt && flyT < 1 && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {flyT > 0 && <path d={`M ${trail}`} stroke={B.brassLt} strokeWidth={6} strokeDasharray="18 14" fill="none" />}
          </svg>
          <Plane x={px} y={py} rot={flyT > 0 ? (Math.atan2(ty, tx) * 180) / Math.PI + 12 : -6} s={lerp(1.5, 0.9, flyT)} />
        </>
      )}

      {/* the scissors and the pointer go over everything */}
      {scis?.cutting && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${scis.dir > 0 ? FX - 10 : FX + FW + 10} ${scis.y} H ${scis.x}`} stroke={B.brassDk} strokeWidth={4} strokeDasharray="12 9" />
        </svg>
      )}
      {scis && <Scissors x={scis.x} y={scis.y} dir={scis.dir} open={scis.cutting ? ((q / 2) % 2 ? 20 : 3) : 12} />}
      {ptr && <Pointer {...ptr} />}
    </AbsoluteFill>
  );
};

// ---------- words, on torn paper strips ----------
// Line breaks are set by hand so no strip ends on a one-word line.
const CAP: Record<number, string> = {
  0: "Count the *boxes*\non your contact form.",
  7: "Every extra box is one\nmore reason to *leave.*",
  8: "Ask only what you need\nto *call them back.*",
  9: "A *name.*",
  10: "A *phone* or an *email.*",
  11: "And *what they need.*",
  12: "The rest can wait\nfor the *first call.*",
  13: "Count yours *today.*",
};
const BLOCKS = [0, 7, 8, 9, 10, 11, 12, 13];
const TILT = [-1.2, 1.0, -0.8, 1.2, -1.0, 0.8, -1.2, 1.0];

const Captions: React.FC = () => {
  const q = useQ();
  const { at } = useTL();
  return (
    <>
      {BLOCKS.map((l, i) => {
        const from = i ? at[l] - 2 : 0, to = i < BLOCKS.length - 1 ? at[BLOCKS[i + 1]] - 2 : 1e9;
        if (q < from || q >= to + 4) return null;
        const yank = q >= to ? (q - to + 2) / 2 : 0; // 1, 2: torn off upward
        const two = CAP[l].includes("\n"), size = two ? 78 : 90;
        const h = two ? 200 : 148;
        return (
          <Paper key={l} x={70} y={338 - yank * 90} w={940} h={h} color={B.white} seed={101 + l * 5} rot={TILT[i] + wob(q, 200 + l, 0.4) - yank * 5}
            s={i ? slap(q, from) : 1} lift={1.2} style={{ opacity: yank ? 1 - yank * 0.35 : 1 }}>
            <div style={{ position: "absolute", left: 44, right: 30, top: two ? 17 : 22 }}>
              <Head text={CAP[l]} start={-1000} size={size} color={B.navy} accent={B.brassDk} />
            </div>
          </Paper>
        );
      })}
    </>
  );
};

// The shared "Check yours" strip: on from the first frame, its rule fills as the Reel moves on,
// and the counter shows while the three boxes worth keeping are named.
const Strip: React.FC = () => {
  const f = useCurrentFrame();
  const { at, worldDur, endStart } = useTL();
  const step = f < at[9] - 2 ? undefined : f < at[10] - 2 ? 1 : f < at[11] - 2 ? 2 : 3;
  return <Hud show={1 - ease(f, endStart, endStart + 8)} step={step} total={step ? 3 : undefined} progress={f / worldDur} />;
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: FormTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E } = tl;
  const P = plan(tl);
  const list: Hit[] = [
    [0, "boom", 0.4], [2, "whoosh", 0.25], [P.tagAt, "pop", 0.45],
    ...[0, 1, 2, 3, 4, 5].map((i): Hit => [P.hopAt(i), "tick", 0.2]),
    ...[7, 8, 9, 10, 11, 12, 13].map((l): Hit => [at[l] - 2, "pop", 0.22]),
    ...[1, 2, 3, 4, 5, 6].flatMap((i): Hit[] => [[at[i] - 2, "tap", 0.35], [at[i], "pop", 0.45]]),
    // the visitor gives up
    ...P.typeAt.flatMap((a, k): Hit[] => (k < 2 ? [[a, "key", 0.35], [a + 3, "key", 0.3]] : [[a, "key", 0.3]])),
    [P.waverAt + 2, "tick", 0.3], ...[0, 1, 2].map((k): Hit => [P.lookAt(k), "tick", 0.3]),
    [P.closeAt, "tap", 0.6], [P.dimAt, "whoosh", 0.35],
    ...[0, 1, 2].flatMap((k): Hit[] => [[P.cutAt(k), "key", 0.4], [P.cutAt(k) + 4, "key", 0.4], [P.cutAt(k) + 8, "key", 0.4], [P.cutAt(k) + 10, "whoosh", 0.22]]),
    ...[0, 1, 2].map((k): Hit => [P.landAt(k), "tap", 0.3]), // each strip lands on the pile
    [at[9] + 6, "tick", 0.5],
    [P.slideAt, "whoosh", 0.2], [P.mergeAt, "pop", 0.45], [at[10] + d[10] - 2, "tick", 0.5],
    [P.msgAt, "pop", 0.45], [at[11] + d[11] - 2, "tick", 0.5],
    [at[12] + 2, "whoosh", 0.3], ...[12, 16, 20].map((a): Hit => [at[12] + a, "pop", 0.3]),
    ...P.pulses.map((a): Hit => [a, "tick", 0.4]),
    [P.clickAt, "tap", 0.6], [P.liftAt, "key", 0.4], [P.foldAt, "key", 0.4], [P.flyAt, "whoosh", 0.45], [P.sentAt, "ding", 0.4],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.5], [s + E.t2 + 22, "pop", 0.4], // the boom is kept under the voice, which now starts 2 frames after it
  ];
  return voiced ? list.map(([a, n, v]): Hit => [a, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: FormVoice }> = ({ voice }) => {
  const tl = useTL();
  const d = tl.d;
  const duck = (f: number) => voice
    ? Math.max(0, ...tl.vo.map(([at, id]) => interpolate(f, [at - 5, at, at + d[id], at + d[id] + 10], [0, 1, 1, 0], clamp)))
    : 0;
  const music = (f: number) => interpolate(duck(f), [0, 1], [0.3, 0.11]) * interpolate(f, [0, 3, tl.total - 45, tl.total - 1], [0, 1, 1, 0], clamp);
  return (
    <>
      <Audio src={staticFile("music/bed.wav")} volume={music} />
      {hits(tl, !!voice).map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.max(0, at)} durationInFrames={45} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
      ))}
      {voice && tl.vo.map(([at, id]) => (
        <Sequence key={`v${id}`} from={at} durationInFrames={d[id] + 2} layout="none">
          <Audio src={staticFile(`vo/form-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

export const formDuration = (voice?: FormVoice) => formTimeline((voice && FORM_VOICES[voice]) || FORM_EST).total;

export const Form: React.FC<{ voice?: FormVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => formTimeline((voice && FORM_VOICES[voice]) || FORM_EST), [voice]);
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        <Sequence name="Paper" durationInFrames={tl.worldDur}>
          <Ground grid={false}><Board /><Captions /></Ground>
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head="Not sure what to *cut?*" c={tl.E} /></WipeIn>
        </Sequence>
        <Strip />
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560: the six-box form and the tag at 6.
const COVER_BOXES = ["Name", "Email", "Phone", "Address", "Company", "How did you hear?"];
export const FormCover: React.FC = () => (
  <Ground grid={false}>
    {/* at the default 150 px neither "Too many boxes" nor "on your form?" fits on one line (the last
        word wrapped under the picture), so the title is set in three lines, a little smaller */}
    <CoverTitle text={"Too many\n*boxes*\non your form?"} size={140} />
    <Paper x={92} y={900} w={650} h={656} color={B.white} seed={3} rot={-1} lift={2}>
      <div style={{ position: "absolute", left: 34, top: 18, font: `500 64px/1 ${F.head}`, color: B.navy }}>Contact <span style={{ fontStyle: "italic", color: B.brassDk }}>us</span></div>
      {COVER_BOXES.map((l, k) => (
        <Paper key={l} x={28} y={96 + k * 80} w={594} h={68} color={FIELD} seed={11 + k * 4} rot={k % 2 ? 0.3 : -0.3} lift={0.5}>
          <div style={{ position: "absolute", inset: 8, boxSizing: "border-box", borderRadius: 8, background: B.white, border: `4px solid ${LINE}` }} />
          <div style={{ position: "absolute", left: 26, top: 18, whiteSpace: "nowrap", font: `700 32px/1 ${F.ui}`, letterSpacing: "0.08em", textTransform: "uppercase", color: B.ink }}>{l}</div>
        </Paper>
      ))}
      <Paper x={28} y={580} w={220} h={56} color={B.brass} seed={43} rot={-0.6} lift={0.6}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `800 30px/1 ${F.ui}`, letterSpacing: "0.2em", textIndent: "0.2em", color: B.navy }}>SEND</div>
      </Paper>
    </Paper>
    <Paper x={672} y={1040} w={320} h={356} color={B.brass} seed={51} rot={6} lift={2.4}>
      <div style={{ position: "absolute", left: 138, top: 18, width: 44, height: 44, borderRadius: 44, boxSizing: "border-box", background: B.navy, border: `10px solid ${B.brassLt}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", font: `500 270px/1 ${F.head}`, color: B.navy }}>6</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 286, textAlign: "center", font: `800 46px/1 ${F.ui}`, letterSpacing: "0.2em", textIndent: "0.2em", color: B.navy }}>BOXES</div>
    </Paper>
  </Ground>
);
