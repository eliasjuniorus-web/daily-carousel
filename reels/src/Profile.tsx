// "Check yours: your Google profile." Reel 5, in the particles style: a business profile card whose
// five empty rows fill in with light. The business "Example Co.", its 555-01xx phone number and
// example.com are placeholders. No stars or reviews are shown.
import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, interpolateColors, spring, Easing,
  delayRender, continueRender, cancelRender,
} from "remotion";
import { B, F, PAD, Ground, Head, Hud, Tick, CoverTitle, clamp, ease } from "./brand";
import { Handset } from "./iso";
import { EndCard, WipeIn } from "./endcard";
import { profileTimeline, PROFILE_EST, T, type ProfileTL } from "./profileTimeline";
import { PROFILE_VOICES, type ProfileVoice } from "./profileVo";

const TL = React.createContext<ProfileTL>(profileTimeline(PROFILE_EST));
const useTL = () => React.useContext(TL);

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const hump = (f: number, a: number, len: number) => Math.sin(Math.PI * lin(f, a, a + len)); // 0, up to 1, back to 0
const outCubic = Easing.out(Easing.cubic);

// ---------- layout ----------
const CX0 = 96, CX1 = 960; // card and search bar, left and right
const SB0 = 560, SB1 = 644; // search bar
const CY0 = 672, CY1 = 1500; // card
const DIV = 868; // rule under the card's header
const MID: Pt = [(CX0 + CX1) / 2, (CY0 + CY1) / 2];
const RING = { x: 842, y: 770, r: 74 };
const rowC = (j: number) => (j < 4 ? 924 + j * 98 : 1314); // centre line of a row (for Photos, of its label line)
const IX = 136, LX = 200; // icons, labels
const VX = 436, VW = 480, BH = 64; // values; an empty row shows a dashed box VW x BH there
const TKX = 872; // ticks
const QX = 866; // the "?" marks stand at the right end of each box
const PH = { x: 136, y: 1350, w: 780, h: 114, tw: 183, gap: 16 }; // the photo strip
const boxOf = (j: number) => (j < 4 ? { x: VX, y: rowC(j) - BH / 2, w: VW, h: BH } : { x: PH.x, y: PH.y, w: PH.w, h: PH.h });
const VAL_DY = 16, Q_DY = 22; // text baselines, below the centre line
const VALUES = ["Roofing contractor", "Open · Closes 5 PM", "(985) 555-0123", "example.com"];
const LABELS = ["CATEGORY", "HOURS", "PHONE", "WEBSITE", "PHOTOS"];
const NAME = "Example Co.";

// Four different job photos, as line pictures on a 183 x 114 tile: a roof, a ladder, a house front
// and a before/after pair.
const PICS: { d: string; dim?: boolean; solid?: boolean }[][] = [
  [{ d: "M 24 88 L 91.5 26 L 159 88 Z" }, { d: "M 58 57 H 125" }, { d: "M 41 72.5 H 142" }, { d: "M 118 50 V 30 H 134 V 65" }],
  [{ d: "M 66 96 L 86 20" }, { d: "M 100 96 L 120 20" }, { d: "M 69.6 82.3 H 103.6" }, { d: "M 73.6 67.1 H 107.6" }, { d: "M 77.6 51.9 H 111.6" },
    { d: "M 81.6 36.7 H 115.6" }, { d: "M 40 96 H 143" }],
  [{ d: "M 44 96 V 58 L 91.5 24 L 139 58 V 96 Z" }, { d: "M 82 96 V 72 H 101 V 96" }, { d: "M 110 64 h 14 v 14 h -14 z" }, { d: "M 58 64 h 14 v 14 h -14 z" }],
  [{ d: "M 91.5 14 V 102" }, { d: "M 20 86 L 36 63 M 44 52 L 50 44 L 80 86", dim: true }, { d: "M 103 86 L 133 44 L 163 86 Z" }, { d: "M 153 18 Q 154.5 27.5 164 29 Q 154.5 30.5 153 40 Q 151.5 30.5 142 29 Q 151.5 27.5 153 18 Z", solid: true }],
];

// ---------- particles ----------
// Light only where it means something: the card's edge arriving in the first second, the search bar,
// the "?" marks, each row filling in, and the burst when 5/5 turns into a tick. A few slow motes stay
// in the margins above and below the picture, never over text.
const G = { card: 300, search: 140, q: 56, row: 150, photos: 280, burst: 110, motes: 30 };
type Pt = [number, number];
type Shapes = { card: Pt[]; search: Pt[]; q: Pt[][]; val: Pt[][] };

const sample = (draw: (c: CanvasRenderingContext2D) => void, count: number, seed: number, step = 2): Pt[] => {
  const cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1920;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000"; c.strokeStyle = "#000"; c.textBaseline = "alphabetic"; c.lineCap = "round"; c.lineJoin = "round";
  draw(c);
  const data = c.getImageData(0, 0, 1080, 1920).data;
  const pts: Pt[] = [];
  for (let y = 0; y < 1920; y += step) for (let x = 0; x < 1080; x += step) if (data[(y * 1080 + x) * 4 + 3] > 110) pts.push([x, y]);
  const r = rng(seed);
  return Array.from({ length: count }, () => pts[Math.floor(r() * pts.length)] ?? [540, 960]);
};

const FONTS = ["italic 600 68px Baskervville", "500 44px 'Libre Franklin'"];
const buildShapes = (): Shapes => {
  const card = sample((c) => { c.lineWidth = 4; c.beginPath(); c.roundRect(CX0, CY0, CX1 - CX0, CY1 - CY0, 36); c.stroke(); }, G.card, 3);
  const search = sample((c) => { c.lineWidth = 4; c.beginPath(); c.roundRect(CX0, SB0, CX1 - CX0, SB1 - SB0, 42); c.stroke(); }, G.search, 7);
  const q = [0, 1, 2, 3, 4].map((j) => sample((c) => {
    const b = boxOf(j);
    c.font = FONTS[0]; c.textAlign = "center"; c.fillText("?", QX, b.y + b.h / 2 + Q_DY);
  }, G.q, 11 + j, 1));
  const val = [0, 1, 2, 3, 4].map((j) => sample((c) => {
    if (j < 4) { c.font = FONTS[1]; c.fillText(VALUES[j], VX, rowC(j) + VAL_DY); return; }
    for (let k = 0; k < 4; k++) {
      c.save(); c.translate(PH.x + k * (PH.tw + PH.gap), PH.y);
      c.lineWidth = 3; c.beginPath(); c.roundRect(0, 0, PH.tw, PH.h, 12); c.stroke();
      c.lineWidth = 4; for (const p of PICS[k]) c.stroke(new Path2D(p.d));
      c.restore();
    }
  }, j < 4 ? G.row : G.photos, 21 + j, 1));
  return { card, search, q, val };
};

const useShapes = () => {
  const [shapes, setShapes] = React.useState<Shapes | null>(null);
  const [handle] = React.useState(() => delayRender("Sampling particle shapes"));
  React.useEffect(() => {
    let tries = 0;
    const go = () => Promise.all(FONTS.map((f) => document.fonts.load(f))).then(() => {
      if (!FONTS.every((f) => document.fonts.check(f)) && tries++ < 40) { setTimeout(go, 100); return; }
      setShapes(buildShapes());
      continueRender(handle);
    }, (e) => cancelRender(e));
    go();
  }, [handle]);
  return shapes;
};

// A point a fraction t of the way round a box's edge: where a row's light starts from.
const onEdge = (b: { x: number; y: number; w: number; h: number }, t: number): Pt => {
  let d = (((t % 1) + 1) % 1) * 2 * (b.w + b.h);
  if (d < b.w) return [b.x + d, b.y];
  d -= b.w; if (d < b.h) return [b.x + b.w, b.y + d];
  d -= b.h; if (d < b.w) return [b.x + b.w - d, b.y + b.h];
  return [b.x, b.y + b.h - (d - b.w)];
};

// ---------- icons ----------
const Icon: React.FC<{ j: number; color: string; size?: number; sw?: number }> = ({ j, color, size = 44, sw = 2 }) => {
  const s = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (j === 2) return <Handset size={size} color={color} sw={sw} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {j === 0 && <><path d="M3 12V4h8l9.5 9.5-8 8z" {...s} /><circle cx={7.5} cy={8} r={1.6} {...s} /></>}
      {j === 1 && <><circle cx={12} cy={12} r={9} {...s} /><path d="M12 7v5l3.5 2" {...s} /></>}
      {j === 3 && <><circle cx={12} cy={12} r={9} {...s} /><ellipse cx={12} cy={12} rx={4} ry={9} {...s} /><path d="M3 12h18" {...s} /></>}
      {j === 4 && <><rect x={3} y={5} width={18} height={14} rx={2} {...s} /><path d="M6 16l4-5 3 3 2-2 3 4" {...s} /><circle cx={16} cy={9} r={1.4} {...s} /></>}
    </svg>
  );
};

// One photo tile.
const Photo: React.FC<{ k: number; x: number; y: number; o: number }> = ({ k, x, y, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect width={PH.tw} height={PH.h} rx={12} fill="rgba(12,23,40,0.5)" stroke={B.brassLt} strokeWidth={2.5} />
    {k === 3 && <path d={`M 91.5 1.5 H ${PH.tw - 12} a 10.5 10.5 0 0 1 10.5 10.5 V ${PH.h - 12} a 10.5 10.5 0 0 1 -10.5 10.5 H 91.5 Z`} fill="rgba(207,174,116,0.2)" />}
    {PICS[k].map((p, n) => (
      <path key={n} d={p.d} fill={p.solid ? B.brassLt : "none"} stroke={p.dim ? B.mist : n === 0 && k === 3 ? B.brass : B.brassLt} strokeWidth={p.solid ? 2 : 4} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={p.dim ? "7 7" : undefined} opacity={p.dim ? 0.8 : 1} />
    ))}
  </g>
);

// ---------- the scene ----------
const fillAt = (at: number[], j: number) => at[5 + j]; // each row fills on the first word of its line
const progressAt = (f: number, at: number[]) => [0, 1, 2, 3, 4].reduce((a, j) => a + ease(f, fillAt(at, j) + 4, fillAt(at, j) + 16), 0) / 5;

const Scene: React.FC<{ shapes: Shapes }> = ({ shapes }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at } = useTL();
  const sp = (a: number, damping = 12, stiffness = 170) => spring({ frame: f - a, fps, config: { damping, stiffness } });
  const A = (j: number) => fillAt(at, j);

  // cues
  const searchIn = ease(f, at[1] - 3, at[1] + 6);
  const typeFrom = at[1] + 12;
  const typed = Math.max(0, Math.min(NAME.length, Math.floor((f - typeFrom) / 2)));
  const tDone = typeFrom + NAME.length * 2 + 1; // the name is in: the card answers
  const wait = ease(f, at[1] - 2, at[1] + 8); // while the search is typed the card stands back
  const back = (g: number) => ease(f, tDone + g * 2, tDone + 9 + g * 2); // then comes up, top row first
  const vis = (g: number) => 1 - 0.72 * wait * (1 - back(g));
  const drop = (g: number) => 16 * wait * (1 - back(g));
  const scanY = lerp(CY0, CY1, ease(f, at[2] + 2, at[2] + 30));
  const scanOn = f > at[2] && f < at[2] + 34 ? Math.sin(Math.PI * lin(f, at[2], at[2] + 34)) : 0;
  const boxOut = (j: number) => ease(f, A(j) - 6, A(j) - 1);
  const valIn = (j: number) => ease(f, A(j) + 2, A(j) + 9);
  const active = (j: number) => { const e = j < 4 ? A(j + 1) : at[10]; return ease(f, A(j) - 5, A(j) + 1) * (1 - ease(f, e - 5, e + 1)); };
  const these = (j: number) => hump(f, at[4] + 8 + j * 4, 12); // "Fill these in first."
  const prog = progressAt(f, at);
  const count = [0, 1, 2, 3, 4].filter((j) => f >= A(j) + 8).length;
  const done = sp(at[10] + 4, 10, 200);
  const tBurst = at[10] + 2;
  const answer = hump(f, tDone, 14);
  const glow = Math.max(0.8 * hump(f, 10, 22), f >= tDone ? Math.exp(-(f - tDone) / 7) : 0, f >= tBurst ? Math.exp(-(f - tBurst) / 9) : 0);
  const bump: React.CSSProperties = { position: "absolute", inset: 0, transformOrigin: `${MID[0]}px ${MID[1]}px`, transform: `scale(${1 + 0.016 * answer + 0.01 * hump(f, tBurst, 14)})` };

  // particles
  const rnd = React.useMemo(() => { const r = rng(9); return Array.from({ length: 2600 }, () => [r(), r(), r()] as const); }, []);
  const dots: React.ReactNode[] = [];
  let id = 0;
  const dot = (x: number, y: number, o: number, r: number, x0?: number, y0?: number) => {
    const i = id++;
    if (o <= 0.02) return;
    const fill = i % 4 === 0 ? B.white : B.brassLt, op = Math.min(1, o) * (0.8 + 0.2 * Math.sin(f / 4 + i * 1.7));
    if (x0 !== undefined && y0 !== undefined) dots.push(<line key={`t${i}`} x1={x0} y1={y0} x2={x} y2={y} stroke={fill} strokeWidth={Math.max(1.2, r * 0.75)} strokeLinecap="round" opacity={op * 0.55} />);
    dots.push(<circle key={i} cx={x} cy={y} r={r} fill={fill} opacity={op} />);
  };
  // light in flight leaves a short streak behind it, so it reads as heading for its place, not as dust
  const fly = (pos: (ff: number) => Pt, o: number, r: number, maxLen: number) => {
    const [x, y] = pos(f), [px, py] = pos(f - 2), d = Math.hypot(x - px, y - py);
    if (d < 2.5) { dot(x, y, o, r); return; }
    const k = Math.min(1, maxLen / d);
    dot(x, y, o, r, x + (px - x) * k, y + (py - y) * k);
  };
  // the card's edge: light arrives from outside in the first second, and ripples off it when the search lands
  for (let k = 0; k < G.card; k++) {
    const [a, b, c] = rnd[k], [tx, ty] = shapes.card[k];
    const dx = tx - MID[0], dy = ty - MID[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m;
    if (f < 46) {
      const dist = 50 + 200 * a, side = (b - 0.5) * 150;
      const sx = tx + ux * dist - uy * side, sy = Math.max(600, ty + uy * dist + ux * side);
      const at0 = (ff: number) => ease(ff, -16 + c * 10, 12 + c * 10), p = at0(f);
      fly((ff) => [lerp(sx, tx, at0(ff)), lerp(sy, ty, at0(ff))], (0.5 + 0.5 * p) * (1 - ease(f, 26, 44)), lerp(2 + 2.2 * a, 1.7, p), 34);
    } else if (f >= tDone && f < tDone + 18 && k % 2 === 0) {
      const p = ease(f, tDone, tDone + 18, 0, 1, outCubic);
      dot(tx + ux * 26 * p * (0.4 + a), ty + uy * 26 * p * (0.4 + a), 0.9 * (1 - p), 1.6 + 1.6 * b);
    } else id++;
  }
  // the search bar gathers
  const tS = at[1] - 7;
  for (let k = 0; k < G.search; k++) {
    const [a, b, c] = rnd[400 + k], [tx, ty] = shapes.search[k];
    if (f < tS || f > at[1] + 18) { id++; continue; }
    const dx = tx - MID[0], dy = ty - (SB0 + SB1) / 2, m = Math.hypot(dx, dy) || 1;
    const sx = tx + (dx / m) * (30 + 70 * a), sy = Math.min(664, Math.max(552, ty + (dy / m) * (30 + 70 * a) + (b - 0.5) * 50));
    const t0 = tS + c * 5, at0 = (ff: number) => ease(ff, t0, t0 + 11), p = at0(f);
    fly((ff) => [lerp(sx, tx, at0(ff)), lerp(sy, ty, at0(ff))], lin(f, t0, t0 + 3) * (1 - ease(f, at[1] + 5, at[1] + 17)), lerp(2.6, 1.6, p), 22);
  }
  // rows: a "?" gathers in each empty box, bursts, and later the box's own edge flies in to spell the value
  for (let j = 0; j < 5; j++) {
    const bx = boxOf(j);
    const tQ = at[3] + j * 4, tOff = at[4];
    for (let k = 0; k < G.q; k++) {
      const [a, b, c] = rnd[600 + j * 60 + k], [tx, ty] = shapes.q[j][k];
      if (f < tQ || f > tOff + 16) { id++; continue; }
      if (f < tOff) {
        const t0 = tQ + c * 4, sx = lerp(640, 900, a), sy = bx.y + 6 + (bx.h - 12) * b, at0 = (ff: number) => ease(ff, t0, t0 + 11), p = at0(f);
        fly((ff) => [lerp(sx, tx, at0(ff)), lerp(sy, ty, at0(ff))], lin(f, t0, t0 + 2) * (1 - ease(f, tQ + 14, tQ + 24)), lerp(2.6, 1.5, p), 18);
      } else {
        const p = ease(f, tOff, tOff + 14, 0, 1, outCubic), ang = a * Math.PI * 2, dist = 20 + 44 * b;
        dot(tx + Math.cos(ang) * dist * p, ty + Math.sin(ang) * dist * p, 0.9 * (1 - p), 1.4 + 1.4 * c);
      }
    }
    const n = j < 4 ? G.row : G.photos, a0 = A(j);
    for (let k = 0; k < n; k++) {
      const [a, b, c] = rnd[1000 + j * 300 + k], [tx, ty] = shapes.val[j][k];
      const t0 = a0 - 6 + c * 4;
      if (f < t0 || f > a0 + 16) { id++; continue; }
      const [sx, sy] = onEdge(bx, a), at0 = (ff: number) => ease(ff, t0, t0 + 10), p = at0(f);
      fly((ff) => { const q = at0(ff); return [lerp(sx, tx, q), lerp(sy, ty, q) - Math.sin(Math.PI * q) * 10 * (b - 0.5)]; },
        lin(f, t0, t0 + 2) * (1 - ease(f, a0 + 7, a0 + 16)), lerp(2.2 + 1.4 * b, 1.4, p), 26);
    }
  }
  // 5/5: the ring throws off its light
  for (let k = 0; k < G.burst; k++) {
    const [a, b, c] = rnd[2500 + (k % 100)];
    if (f < tBurst || f > tBurst + 24) { id++; continue; }
    const ang = (k / G.burst) * Math.PI * 2 + c * 0.4, at0 = (ff: number) => ease(ff, tBurst, tBurst + 24, 0, 1, outCubic), p = at0(f);
    fly((ff) => { const rr = RING.r + (12 + 62 * a) * at0(ff); return [RING.x + Math.cos(ang) * rr, RING.y + Math.sin(ang) * rr]; }, 1 - p * p, 1.6 + 2.2 * b, 16);
  }
  // a few slow motes in the margins
  const motes: React.ReactNode[] = [];
  for (let k = 0; k < G.motes; k++) {
    const [a, b, c] = rnd[2300 + k];
    const y = (k % 2 ? 60 + 150 * a : 1580 + 280 * a) + Math.cos(f / 70 + k * 2) * 14, x = 40 + 1000 * b + Math.sin(f / 60 + k) * 30;
    motes.push(<circle key={k} cx={x} cy={y} r={2 + 2.5 * c} fill={B.brassLt} opacity={(0.14 + 0.2 * c) * (0.7 + 0.3 * Math.sin(f / 24 + k))} />);
  }

  const typing = f >= typeFrom - 2 && f < tDone;
  const cardEdge = 0.85 - 0.4 * wait * (1 - back(0)) + 0.2 * glow;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "blur(3px)" }}>{motes}</svg>

      {/* the card: a lighter panel with a solid brass edge, there from the first frame */}
      <div style={bump}>
        <div style={{ position: "absolute", left: CX0, top: CY0, width: CX1 - CX0, height: CY1 - CY0, borderRadius: 36, boxSizing: "border-box", overflow: "hidden",
          background: "linear-gradient(180deg, #24395B 0%, #1B2F4E 100%)", border: `4px solid rgba(207,174,116,${cardEdge})`, opacity: 1 - 0.25 * wait * (1 - back(0)),
          boxShadow: `0 40px 90px rgba(3,8,16,0.5), 0 0 ${24 + 60 * glow}px rgba(207,174,116,${0.1 + 0.5 * glow})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: DIV - CY0 - 3, background: "rgba(252,253,254,0.035)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: DIV - CY0 - 3, height: 2, background: "rgba(207,174,116,0.4)" }} />
          {scanOn > 0.01 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: scanY - CY0 - 90, height: 180, opacity: scanOn,
              background: "linear-gradient(to bottom, rgba(207,174,116,0) 0%, rgba(207,174,116,0.26) 50%, rgba(207,174,116,0) 100%)" }} />
          )}
        </div>
      </div>

      {/* the search bar */}
      <div style={{ position: "absolute", left: CX0, top: SB0, width: CX1 - CX0, height: SB1 - SB0, borderRadius: 42, boxSizing: "border-box",
        border: `3px solid rgba(207,174,116,${typing ? 1 : 0.75})`, background: "#1E3353", opacity: searchIn * ease(f, at[4], at[4] + 14, 1, 0.62),
        boxShadow: typing ? "0 0 36px rgba(207,174,116,0.35)" : "0 0 0 rgba(207,174,116,0)", display: "flex", alignItems: "center", paddingLeft: 30 }}>
        <svg width={40} height={40} viewBox="0 0 44 44" style={{ flex: "none" }}>
          <circle cx={20} cy={20} r={14} fill="none" stroke={B.brassLt} strokeWidth={4} /><path d="M 30.5 30.5 L 40 40" stroke={B.brassLt} strokeWidth={4} strokeLinecap="round" />
        </svg>
        <div style={{ marginLeft: 20, font: `500 40px/1 ${F.ui}`, color: B.white, whiteSpace: "pre" }}>
          {NAME.slice(0, typed)}
          <span style={{ display: "inline-block", width: 3, height: 40, marginLeft: 4, verticalAlign: "top", background: B.brassLt, opacity: f < tDone + 16 && Math.floor(f / 8) % 2 === 0 ? 1 : 0 }} />
        </div>
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "blur(6px)", opacity: 0.85 }}>{dots}</svg>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{dots}</svg>

      {/* what is on the card */}
      <div style={bump}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <g opacity={vis(0)} transform={`translate(0 ${drop(0)})`}>
            <text x={IX} y={774} style={{ font: `500 72px ${F.head}` }} fill={B.white}>{NAME}</text>
            <text x={IX + 2} y={828} style={{ font: `italic 400 34px ${F.label}` }} fill={B.brassLt}>Business profile</text>
            <circle cx={RING.x} cy={RING.y} r={RING.r} fill="rgba(15,29,48,0.4)" stroke="rgba(207,174,116,0.3)" strokeWidth={10} />
            {prog > 0.002 && (
              <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke={B.brassLt} strokeWidth={10} strokeLinecap="round" pathLength={1}
                strokeDasharray={`${prog} 1`} transform={`rotate(-90 ${RING.x} ${RING.y})`} />
            )}
            <g transform={`translate(${RING.x} ${RING.y}) scale(${1 + 0.16 * hump(f, 60, 14) + 0.2 * Math.max(0, ...[0, 1, 2, 3, 4].map((j) => hump(f, A(j) + 8, 10)))})`} opacity={1 - Math.min(1, done)}>
              <text x={0} y={17} textAnchor="middle" style={{ font: `600 48px ${F.ui}`, letterSpacing: "0.02em" }} fill={count ? B.brassLt : B.white}>{count}/5</text>
            </g>
          </g>

          {[0, 1, 2, 3, 4].map((j) => {
            const cy = rowC(j), bx = boxOf(j), a0 = A(j), v = valIn(j);
            const lit = Math.max(hump(f, 24 + j * 7, 14), scanOn * Math.exp(-(((scanY - (bx.y + bx.h / 2)) / 70) ** 2)));
            const band = Math.max(active(j), 0.9 * these(j));
            const qIn = sp(at[3] + j * 4 + 8, 11, 220), qOut = ease(f, at[4], at[4] + 5);
            return (
              <g key={j} opacity={vis(j + 1)} transform={`translate(0 ${drop(j + 1)})`}>
                {band > 0.01 && (
                  <g opacity={band}>
                    <rect x={CX0 + 14} y={cy - (j < 4 ? 45 : 40)} width={CX1 - CX0 - 28} height={j < 4 ? 90 : 210} rx={16} fill="rgba(252,253,254,0.075)" />
                    <rect x={CX0 + 14} y={cy - (j < 4 ? 45 : 40) + 14} width={6} height={(j < 4 ? 90 : 210) - 28} rx={3} fill={B.brassLt} />
                  </g>
                )}
                <g transform={`translate(${IX} ${cy - 22})`} opacity={0.8 + 0.2 * v}><Icon j={j} color={B.brassLt} /></g>
                <text x={LX} y={cy + 12} style={{ font: `700 34px ${F.ui}`, letterSpacing: "0.06em" }} fill={interpolateColors(v, [0, 1], [B.white, B.brassLt])}>{LABELS[j]}</text>
                {boxOut(j) < 0.99 && (
                  <g opacity={1 - boxOut(j)}>
                    <rect x={bx.x} y={bx.y} width={bx.w} height={bx.h} rx={14} fill={lit > 0.01 ? `rgba(207,174,116,${0.22 * lit})` : "rgba(12,23,40,0.42)"} stroke={B.brassLt} strokeWidth={2.5 + lit}
                      strokeDasharray="12 9" strokeLinecap="round" opacity={0.82 + 0.18 * lit} />
                    <text x={bx.x + 24} y={bx.y + bx.h / 2 + 11} style={{ font: `italic 400 34px ${F.label}` }} fill={B.brassLt}>Not added</text>
                    {qIn > 0.01 && qOut < 0.99 && (
                      <text x={0} y={Q_DY} textAnchor="middle" style={{ font: `italic 600 68px ${F.head}`, filter: "drop-shadow(0 0 9px rgba(207,174,116,0.75))" }} fill={B.brassLt} opacity={Math.min(1, qIn * 1.5) * (1 - qOut)}
                        transform={`translate(${QX} ${bx.y + bx.h / 2}) scale(${qIn * (1 - 0.3 * qOut)})`}>?</text>
                    )}
                  </g>
                )}
                {j < 4
                  ? v > 0.01 && <text x={VX} y={cy + VAL_DY} style={{ font: `500 44px ${F.ui}` }} fill={B.white} opacity={v}>{VALUES[j]}</text>
                  : [0, 1, 2, 3].map((k) => <Photo key={k} k={k} x={PH.x + k * (PH.tw + PH.gap)} y={PH.y} o={ease(f, a0 + 2 + k * 1.5, a0 + 9 + k * 1.5)} />)}
              </g>
            );
          })}
        </svg>
        {[0, 1, 2, 3, 4].map((j) => f >= A(j) + 8 && (
          <div key={j} style={{ position: "absolute", left: TKX, top: rowC(j) - 22 }}><Tick p={sp(A(j) + 8)} size={44} /></div>
        ))}
        {done > 0.01 && <div style={{ position: "absolute", left: RING.x - 52, top: RING.y - 52 }}><Tick p={done} size={104} /></div>}
      </div>
    </AbsoluteFill>
  );
};

const World: React.FC = () => {
  const shapes = useShapes();
  return shapes ? <Scene shapes={shapes} /> : null;
};

// ---------- words ----------
// Each headline is the spoken line. "\n" keeps every break two words or more.
const CAP: { text: string; size: number; stagger: number }[] = [
  { text: "Is your Google\nprofile *half empty?*", size: 100, stagger: 4 },
  { text: "Search your business\nname on *Google.*", size: 88, stagger: 2 },
  { text: "Look at what *shows up.*", size: 88, stagger: 1 },
  { text: "Empty spots make\npeople *guess.*", size: 88, stagger: 2 },
  { text: "Fill these in *first.*", size: 96, stagger: 2 },
];
// The list keeps "Your" in place and swaps only what follows it.
const TAILS = ["main *category.*", "*hours.*", "*phone number.*", "*website.*"];
const CAP_END: { text: string; size: number; stagger: number }[] = [
  { text: "And *real photos*\nof your work.", size: 88, stagger: 2 },
  { text: "Check yours *today.*", size: 96, stagger: 2 },
];
const CAP_TOP = 344;

// One word that rises from under its own line: the list's moving part. No blur.
const Up: React.FC<{ w: string; it?: boolean; start: number }> = ({ w, it, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - start, fps, config: { damping: 200, stiffness: 240 } });
  return (
    <span style={{ display: "inline-block", overflow: "hidden", padding: "0 0.1em 0.14em", margin: "0 -0.1em -0.14em" }}>
      <span style={{ display: "inline-block", fontStyle: it ? "italic" : "normal", color: it ? B.brassLt : undefined, transform: `translateY(${(1 - p) * 115}%)`, opacity: f < start ? 0 : 1 }}>{w}</span>
    </span>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  // when each headline starts to arrive; the one before it has left by then
  const starts = [-24, at[1] - 2, at[2] - 3, at[3] - 2, at[4] - 2, at[5] - 2, at[9] - 2, at[10] - 2, 1e9];
  const block = (n: number, node: React.ReactNode) => {
    const from = starts[n], to = starts[n + 1];
    if (f < from || f >= to) return null;
    const out = ease(f, to - 5, to);
    return <div key={n} style={{ position: "absolute", left: PAD, right: PAD, top: CAP_TOP, opacity: 1 - out, transform: `translateY(${-out * 26}px)` }}>{node}</div>;
  };
  return (
    <>
      {CAP.map((c, i) => block(i, <Head text={c.text} start={starts[i]} size={c.size} stagger={c.stagger} slam={i === 0} />))}
      {block(5, (
        <div style={{ display: "flex", columnGap: "0.26em", font: `500 96px/1.02 ${F.head}`, letterSpacing: "-0.015em", color: B.white, whiteSpace: "nowrap" }}>
          <Up w="Your" start={starts[5]} />
          <div style={{ position: "relative" }}>
            {TAILS.map((t, k) => {
              const s = at[5 + k] - (k ? 4 : 2), e = k < 3 ? at[6 + k] - 4 : 1e9;
              if (f < s || f > e + 2) return null;
              const out = k < 3 ? ease(f, e - 3, e + 2) : 0;
              let on = false;
              return (
                <div key={k} style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", padding: "0 0.2em 0.16em", margin: "0 -0.2em -0.16em" }}>
                  <div style={{ display: "flex", columnGap: "0.26em", opacity: 1 - out, transform: `translateY(${-out * 70}%)` }}>
                    {t.split(" ").map((raw, n) => {
                      if (raw.startsWith("*")) on = true;
                      const it = on;
                      if (raw.endsWith("*")) on = false;
                      return <Up key={n} w={raw.replace(/\*/g, "")} it={it} start={s + (k ? 0 : 2) + n * 2} />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {CAP_END.map((c, i) => block(6 + i, <Head text={c.text} start={starts[6 + i]} size={c.size} stagger={c.stagger} />))}
    </>
  );
};

// The shared "Check yours" strip counts the five rows; it steps aside for "Check yours today."
const Strip: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  const from = at[5] - 6, to = at[10] - 4;
  let step = 1;
  for (let j = 0; j < 5; j++) if (f >= at[5 + j] - 4) step = j + 1;
  return <Hud show={ease(f, from, from + 10) * (1 - ease(f, to - 8, to))} step={step} total={5} progress={progressAt(f, at)} />;
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: ProfileTL, voiced: boolean): Hit[] => {
  const { at, endStart: s, E } = tl;
  const typeFrom = at[1] + 12, tDone = typeFrom + NAME.length * 2 + 1;
  const list: Hit[] = [
    [0, "boom", 0.4], [0, "whoosh", 0.3], [16, "pop", 0.35], ...[0, 1, 2, 3, 4].map((j): Hit => [27 + j * 7, "tick", 0.18]), [62, "pop", 0.25],
    [at[1] - 8, "whoosh", 0.3], ...[0, 4, 8, 12, 16, 20].map((a): Hit => [typeFrom + a, "key", 0.3]), [tDone, "pop", 0.45], [tDone + 1, "ding", 0.25],
    [at[2] + 2, "riser", 0.22], [at[2] + 30, "ding", 0.25],
    ...[0, 1, 2, 3, 4].map((j): Hit => [at[3] + j * 4 + 9, "pop", 0.3]),
    [at[4], "whoosh", 0.4], ...[0, 1, 2, 3, 4].map((j): Hit => [at[4] + 11 + j * 4, "tick", 0.25]),
    ...[0, 1, 2, 3, 4].flatMap((j): Hit[] => [[at[5 + j] - 5, "whoosh", 0.25], [at[5 + j] + 8, "tick", 0.5]]),
    [at[10] + 2, "boom", 0.5], [at[10] + 4, "ding", 0.45],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.6], [s + E.t2 + 22, "pop", 0.4],
  ];
  return voiced ? list.map(([a, n, v]): Hit => [a, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: ProfileVoice }> = ({ voice }) => {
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
          <Audio src={staticFile(`vo/profile-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

export const profileDuration = (voice?: ProfileVoice) => profileTimeline((voice && PROFILE_VOICES[voice]) || PROFILE_EST).total;

export const Profile: React.FC<{ voice?: ProfileVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => profileTimeline((voice && PROFILE_VOICES[voice]) || PROFILE_EST), [voice]);
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        <Sequence name="Light" durationInFrames={tl.worldDur}>
          <Ground grid={false}><World /><Captions /><Strip /></Ground>
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head={"Not sure\nwhat's *missing?*"} c={tl.E} /></WipeIn>
        </Sequence>
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560: the profile card, half filled in.
const COVER = { x: 96, y: 900, w: 888, h: 660, head: 156, row: 94 };
const COVER_ROWS: (string | null)[] = ["Roofing contractor", "Open · Closes 5 PM", null, null, null];

export const ProfileCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"Is your\nGoogle profile\n*half empty?*"} size={140} />
    <div style={{ position: "absolute", left: COVER.x, top: COVER.y, width: COVER.w, height: COVER.h, borderRadius: 44, boxSizing: "border-box",
      background: "linear-gradient(180deg, #2A446C 0%, #1E3558 100%)", border: `6px solid ${B.brassLt}`,
      boxShadow: "0 50px 110px rgba(3,8,16,0.6), 0 0 70px rgba(207,174,116,0.28)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(${COVER.x} ${COVER.y})`}>
        <text x={48} y={104} style={{ font: `500 84px ${F.head}` }} fill={B.white}>{NAME}</text>
        <circle cx={COVER.w - 100} cy={80} r={50} fill="rgba(15,29,48,0.4)" stroke="rgba(207,174,116,0.3)" strokeWidth={14} />
        <circle cx={COVER.w - 100} cy={80} r={50} fill="none" stroke={B.brassLt} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="0.4 1"
          transform={`rotate(-90 ${COVER.w - 100} 80)`} />
        <text x={COVER.w - 100} y={94} textAnchor="middle" style={{ font: `700 40px ${F.ui}` }} fill={B.white}>2/5</text>
        <rect x={0} y={COVER.head - 2} width={COVER.w} height={3} fill="rgba(207,174,116,0.45)" />
        {COVER_ROWS.map((v, k) => {
          const cy = COVER.head + 18 + COVER.row / 2 + k * COVER.row;
          return (
            <g key={k}>
              <g transform={`translate(48 ${cy - 28})`}><Icon j={k} color={B.brassLt} size={56} sw={2.2} /></g>
              {v ? (
                <>
                  <text x={132} y={cy + 19} style={{ font: `500 54px ${F.ui}` }} fill={B.white}>{v}</text>
                  <g transform={`translate(${COVER.w - 48 - 64} ${cy - 32})`}>
                    <circle cx={32} cy={32} r={32} fill={B.brass} />
                    <path d="M18 33 L27.5 42.5 L46 22.5" fill="none" stroke={B.white} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </>
              ) : (
                <>
                  <rect x={132} y={cy - 35} width={COVER.w - 132 - 48} height={70} rx={16} fill="rgba(12,23,40,0.45)" stroke={B.brassLt} strokeWidth={4}
                    strokeDasharray="18 13" strokeLinecap="round" />
                  <text x={162} y={cy + 15} style={{ font: `italic 400 44px ${F.label}` }} fill={B.brassLt}>Not added</text>
                </>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  </Ground>
);
