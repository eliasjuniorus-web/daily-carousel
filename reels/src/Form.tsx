// "Check yours: your form has too many boxes." Reel 4, in the paper cut-out style: a contact form
// made of torn paper, moved on twos like stop motion. The form is an example, not a client's.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease } from "./brand";
import { CoverTitle } from "./brand";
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
const SX = 120, SW = 740, SY = 600; // the sheet
const FX = 170, FW = 640, FH = 98; // a field strip
const Y0 = 716, SLOT = 110, MSG_H = 160;
const slotY = (i: number) => Y0 + i * SLOT;
const FIELD = "#E9EDF2";

const Field: React.FC<{ label: string; select?: boolean; tall?: boolean; hi?: boolean; tick?: number }> = ({ label, select, tall, hi, tick = 0 }) => (
  <>
    <div style={{ position: "absolute", left: 20, top: 12, font: `700 24px/1 ${F.ui}`, letterSpacing: "0.12em", textTransform: "uppercase", color: hi ? B.brassDk : B.muted }}>{label}</div>
    <div style={{ position: "absolute", left: 18, right: 18, top: 46, height: tall ? MSG_H - 64 : 40, borderRadius: 6, background: B.white,
      border: `${hi ? 3 : 2}px solid ${hi ? B.brass : "#9AA6B6"}` }}>
      {select && (
        <svg width={22} height={14} viewBox="0 0 22 14" style={{ position: "absolute", right: 14, top: 12 }}>
          <path d="M 2 2 L 11 11 L 20 2" stroke={B.muted} strokeWidth={3} fill="none" strokeLinecap="round" />
        </svg>
      )}
    </div>
    {tick > 0 && <div style={{ position: "absolute", right: 12, top: 4 }}><Tick p={tick} size={34} fill={B.brass} /></div>}
  </>
);

const Pointer: React.FC<{ x: number; y: number; rot: number; s: number }> = ({ x, y, rot, s }) => (
  <svg width={70} height={90} viewBox="-4 -4 70 90" style={{ position: "absolute", left: x - 4, top: y - 4, overflow: "visible",
    transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "4px 4px", filter: "drop-shadow(0 10px 8px rgba(0,0,0,0.45))" }}>
    <path d="M 0 0 L 0 62 L 16 48 L 28 76 L 40 70 L 28 43 L 50 43 Z" fill={B.white} stroke={B.navy} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);

const Scissors: React.FC<{ x: number; y: number; open: number; dir: number }> = ({ x, y, open, dir }) => (
  <svg width={170} height={110} viewBox="0 0 170 110" style={{ position: "absolute", left: x - 70, top: y - 55, overflow: "visible",
    transform: `scaleX(${dir}) scale(1.8)`, transformOrigin: "70px 55px", filter: "drop-shadow(0 12px 10px rgba(0,0,0,0.5))" }}>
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

const Board: React.FC = () => {
  const q = useQ();
  const { at, d } = useTL();

  // the plan, in frames
  const cutAt = (k: number) => at[8] + 6 + k * 18; // scissors pass k starts
  const fallAt = (k: number) => cutAt(k) + 10;
  const collapse = cutAt(2) + 12;
  const mergeAt = at[10] + 10, msgAt = at[11] + 4;
  const leave = at[7] + Math.round(d[7] * 0.55);
  const foldAt = at[13] + 12, sentAt = foldAt + 22;

  // the Send button moves down as boxes arrive and up as they go; the sheet follows it
  const sendKeys: [number, number, number][] = [
    ...[1, 2, 3, 4, 5, 6].map((i): [number, number, number] => [at[i] - 2, at[i], slotY(i) + 14]),
    [collapse, collapse + 6, slotY(3) + 14],
    [mergeAt, mergeAt + 4, slotY(2) + 14],
    [at[11], at[11] + 2, slotY(2) + MSG_H + 18],
  ];
  let sendY = slotY(0) + 14;
  for (const [a, b, v] of sendKeys) if (q > a) sendY = lerp(sendY, v, c01((q - a) / (b - a)));
  sendY = Math.round(sendY);
  const sheetH = sendY + 64 + 40 - SY;
  const sheetIn = q < 0 ? 0 : q < 8 ? (8 - q) * 120 : 0;

  // the count on the tag
  const changes: [number, number][] = [
    ...[1, 2, 3, 4, 5, 6].map((i): [number, number] => [at[i], i]),
    [fallAt(0), 5], [fallAt(1), 4], [fallAt(2), 3], [mergeAt, 2], [msgAt, 3],
  ];
  let count = 0, changed = -99;
  for (const [a, n] of changes) if (q >= a) { count = n; changed = a; }
  const pop = q - changed < 2 ? 1.22 : q - changed < 4 ? 1.06 : 1;
  const tagIn = slap(q, at[0] + 18);
  const tagShake = q >= at[7] + 4 && q < at[7] + 16 ? ((q / 2) % 2 ? 5 : -5) : 0;

  // the boxes
  const fall = (k: number) => { const t = q - fallAt(k); const sg = k % 2 ? -1 : 1; return t < 0 ? { dy: 0, dx: 0, r: 0 } : { dy: 1.6 * t * t + 6 * t, dx: sg * 4 * t, r: sg * 2.4 * t }; };
  const tickP = (a: number) => (q < a ? 0 : q < a + 2 ? 1.25 : 1);
  const phoneY = lerp(slotY(2), slotY(1), c01((q - (at[10] + 4)) / 6));
  type FS = { key: string; label: string; y: number; dx?: number; r?: number; s: number; on: boolean; select?: boolean; tall?: boolean; hi?: boolean; tick?: number; seed: number };
  const fields: FS[] = [
    { key: "name", label: "Name", y: slotY(0), s: slap(q, at[1]), on: true, hi: q >= at[9], tick: tickP(at[9] + 6), seed: 11 },
    { key: "email", label: "Email", y: slotY(1), s: slap(q, at[2]), on: q < mergeAt, seed: 15 },
    { key: "phone", label: "Phone", y: phoneY, s: slap(q, at[3]), on: q < mergeAt, seed: 19 },
    { key: "pe", label: "Phone or email", y: slotY(1), s: slap(q, mergeAt), on: q >= mergeAt, hi: true, tick: tickP(at[10] + d[10] - 2), seed: 23 },
    { key: "msg", label: "What do you need?", y: slotY(2), s: slap(q, msgAt), on: q >= msgAt, tall: true, hi: true, tick: tickP(at[11] + d[11] - 2), seed: 27 },
  ];
  const cut: FS[] = ["Address", "Company", "How did you hear about us?"].map((label, k) => {
    const fl = fall(k);
    return { key: label, label, y: slotY(3 + k) + fl.dy, dx: fl.dx, r: fl.r, s: slap(q, at[4 + k]), on: fl.dy < 1400, select: k === 2, seed: 31 + k * 4 };
  });

  // the scissors: three passes, left to right, back, and again
  const scis = (() => {
    const a = [0, 1, 2].map(cutAt), ys = [0, 1, 2].map((k) => slotY(3 + k) + FH / 2);
    const L = FX - 60, R = FX + FW + 30, ends = [[L, R], [R, L], [L, R]];
    if (q < a[0] - 8 || q > a[2] + 20) return null;
    if (q < a[0]) return { x: lerp(-200, L, c01((q - a[0] + 8) / 8)), y: ys[0], dir: 1, cutting: false };
    for (let k = 0; k < 3; k++) {
      if (q < a[k] + 10) return { x: lerp(ends[k][0], ends[k][1], c01((q - a[k]) / 10)), y: ys[k], dir: k % 2 ? -1 : 1, cutting: true };
      if (k < 2 && q < a[k + 1]) return { x: ends[k][1], y: lerp(ys[k], ys[k + 1], c01((q - a[k] - 10) / 6)), dir: (k + 1) % 2 ? -1 : 1, cutting: false };
    }
    return { x: lerp(R, 1300, c01((q - a[2] - 10) / 8)), y: ys[2], dir: 1, cutting: false };
  })();

  // the pointer: hops to each new box, leaves on "leave", comes back to press Send
  const ptr = (() => {
    if (q < at[1] || q >= foldAt) return null;
    let n = 1;
    for (let i = 1; i <= 6; i++) if (q >= at[i]) n = i;
    let x = 690 + wob(q, 5, 4), y = slotY(n - 1) + 70 + (q - at[n] < 2 ? -18 : 0), rot = -8, s = 1;
    if (q >= at[7] + 4 && q < leave) x += (q / 2) % 2 ? 12 : -12;
    if (q >= leave && q < at[13] - 6) {
      const p = c01((q - leave) / 8);
      if (p >= 1) return null;
      x = lerp(x, 1250, p); y = lerp(y, y - 160, p); rot = lerp(-8, 30, p);
    }
    if (q >= at[13] - 6) {
      const p = c01((q - at[13] + 6) / 10);
      x = lerp(1250, FX + 150, p); y = lerp(820, sendY + 40, p); rot = lerp(30, -8, p);
      if (q >= at[13] + 6 && q < at[13] + 10) s = 0.86;
    }
    return { x, y, rot, s };
  })();
  const pressed = q >= at[13] + 6 && q < foldAt;

  // the fold and the flight
  const cx = SX + SW / 2, cy = SY + sheetH / 2;
  const formPose = q < foldAt ? 0 : q < foldAt + 2 ? 1 : 2;
  const flyT = c01((q - foldAt - 6) / 22);
  const P0 = [cx, cy], P1 = [820, cy + 80], P2 = [1320, 230];
  const bez = (t: number) => [0, 1].map((i) => (1 - t) ** 2 * P0[i] + 2 * (1 - t) * t * P1[i] + t * t * P2[i]);
  const [px, py] = bez(flyT);
  const [tx, ty] = [0, 1].map((i) => 2 * (1 - flyT) * (P1[i] - P0[i]) + 2 * flyT * (P2[i] - P1[i]));
  const trail = Array.from({ length: 24 }, (_, i) => bez((flyT * i) / 23)).map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join(" L ");

  // the rest, kept for the first call
  const cardY = q < at[12] + 2 ? 2000 : 1236 + Math.max(0, (at[12] + 8 - q) * 120);
  const later = ["Address", "Company", "How did you hear about us?"];

  const box = (fs: FS) => fs.on && fs.s > 0 && (
    <Paper key={fs.key} x={FX + (fs.dx ?? 0) + wob(q, fs.seed, 1.6)} y={fs.y + wob(q, fs.seed + 1, 1.6)} w={FW} h={fs.tall ? MSG_H : FH} color={FIELD}
      seed={fs.seed} rot={(fs.r ?? 0) + wob(q, fs.seed + 2, 0.6)} s={fs.s} lift={0.5 + (fs.s - 1) * 4 + (fs.r ? 1.5 : 0)}>
      <Field label={fs.label} select={fs.select} tall={fs.tall} hi={fs.hi} tick={fs.tick} />
    </Paper>
  );

  return (
    <AbsoluteFill>
      {/* the form, folded into a plane on Send */}
      {formPose < 2 && (
        <div style={{ position: "absolute", inset: 0, transform: formPose === 1 ? "scaleY(0.5) rotate(-3deg)" : undefined, transformOrigin: `${cx}px ${cy}px` }}>
          <Paper x={SX + wob(q, 1, 1)} y={SY + sheetIn} w={SW} h={sheetH} color={B.white} seed={3} rot={wob(q, 2, 0.4)} lift={1.6}>
            <div style={{ position: "absolute", left: 50, top: 22, font: `800 17px/1 ${F.ui}`, letterSpacing: "0.2em", color: B.muted }}>EXAMPLE CO.</div>
            <div style={{ position: "absolute", left: 48, top: 44, font: `500 56px/1 ${F.head}`, color: B.navy }}>Contact <span style={{ fontStyle: "italic", color: B.brassDk }}>us</span></div>
          </Paper>
          {sheetIn === 0 && (
            <>
              {fields.map(box)}
              {cut.filter((c) => !c.r).map(box)}
              <Paper x={FX + wob(q, 41, 1.4)} y={sendY + (pressed ? 4 : 0)} w={220} h={64} color={pressed ? B.brassDk : B.brass} seed={43} rot={wob(q, 42, 0.6)} lift={pressed ? 0.3 : 0.8}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `800 26px/1 ${F.ui}`, letterSpacing: "0.2em", color: B.navy }}>SEND</div>
              </Paper>
            </>
          )}
        </div>
      )}
      {formPose === 2 && q < foldAt + 4 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 16px 12px rgba(0,0,0,0.45))" }}>
          <path d={`M ${cx - 280} ${cy - 120} L ${cx + 280} ${cy - 120} L ${cx} ${cy + 170} Z`} fill={B.white} />
          <path d={`M ${cx} ${cy - 120} L ${cx} ${cy + 170}`} stroke="#CBD3DD" strokeWidth={3} />
        </svg>
      )}
      {q >= sentAt && (
        <Paper x={330} y={860} w={420} h={140} color={B.brass} seed={61} rot={-4 + wob(q, 62, 0.6)} s={slap(q, sentAt)} lift={1.4}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
            <Tick p={1} size={62} fill={B.navy} stroke={B.brassLt} />
            <span style={{ font: `italic 500 76px/1 ${F.head}`, color: B.navy }}>Sent</span>
          </div>
        </Paper>
      )}

      {/* the tag that counts */}
      {tagIn > 0 && (
        <Paper x={852 + tagShake} y={636} w={170} h={160} color={B.brass} seed={51} rot={5 + wob(q, 52, 1.2) + tagShake * 0.4} s={tagIn * pop} lift={1.3}>
          <div style={{ position: "absolute", left: 76, top: 14, width: 18, height: 18, borderRadius: 18, background: B.navy }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", font: `800 18px/1 ${F.ui}`, letterSpacing: "0.22em", color: B.navy }}>BOXES</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 66, textAlign: "center", font: `500 88px/1 ${F.head}`, color: B.navy }}>{count}</div>
        </Paper>
      )}

      {/* for the first call */}
      {cardY < 2000 && (
        <Paper x={210} y={cardY} w={660} h={262} color={B.brassLt} seed={71} rot={-2.5 + wob(q, 72, 0.8)} lift={1.2}>
          <div style={{ position: "absolute", left: 28, top: 22, display: "flex", alignItems: "center", gap: 14 }}>
            <Handset size={40} color={B.navy} sw={2.2} />
            <span style={{ font: `italic 500 52px/1 ${F.head}`, color: B.navy }}>For the first call</span>
          </div>
          {later.map((l, k) => q >= at[12] + 12 + k * 4 && (
            <Paper key={l} x={28 + wob(q, 80 + k, 2)} y={92 + k * 54} w={600} h={44} color={B.white} seed={81 + k * 3} rot={wob(q, 90 + k, 0.8)} s={slap(q, at[12] + 12 + k * 4)} lift={0.4}>
              <div style={{ position: "absolute", left: 18, top: 11, font: `700 22px/1 ${F.ui}`, letterSpacing: "0.12em", textTransform: "uppercase", color: B.muted }}>{l}</div>
            </Paper>
          ))}
        </Paper>
      )}

      {/* falling strips and the plane go over everything */}
      {q >= foldAt + 4 && flyT < 1 && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {flyT > 0 && <path d={`M ${trail}`} stroke={B.brassLt} strokeWidth={5} strokeDasharray="16 12" fill="none" />}
          </svg>
          <Plane x={px} y={py} rot={flyT > 0 ? (Math.atan2(ty, tx) * 180) / Math.PI : -14} s={lerp(1.5, 0.7, flyT)} />
        </>
      )}
      {cut.filter((c) => c.r).map(box)}
      {scis?.cutting && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${scis.dir > 0 ? FX - 10 : FX + FW + 10} ${scis.y} H ${scis.x}`} stroke={B.brassDk} strokeWidth={3} strokeDasharray="10 8" />
        </svg>
      )}
      {scis && <Scissors x={scis.x} y={scis.y} dir={scis.dir} open={scis.cutting ? ((q / 2) % 2 ? 20 : 3) : 12} />}
      {ptr && <Pointer {...ptr} />}
    </AbsoluteFill>
  );
};

// ---------- words, on torn paper strips ----------
const CAP: Record<number, string> = {
  0: "Count the *boxes* on your contact form.",
  7: "Every extra box is one more reason to *leave.*",
  8: "Ask only what you need to *call them back.*",
  9: "A *name.*",
  10: "A *phone* or an *email.*",
  11: "And *what they need.*",
  12: "The rest can wait for the *first call.*",
  13: "Count yours *today.*",
};
const ROWS: Record<number, number> = { 0: 2, 7: 2, 8: 2, 9: 1, 10: 1, 11: 1, 12: 2, 13: 1 };
const BLOCKS = [0, 7, 8, 9, 10, 11, 12, 13];
const TILT = [-1.4, 1.0, -0.8, 1.2, -1.0, 0.8, -1.2, 1.0];

const Captions: React.FC = () => {
  const q = useQ();
  const { at } = useTL();
  return (
    <>
      {BLOCKS.map((l, i) => {
        const from = at[l] - 2, to = i < BLOCKS.length - 1 ? at[BLOCKS[i + 1]] - 2 : 1e9;
        if (q < from || q >= to + 4) return null;
        const yank = q >= to ? (q - to + 2) / 2 : 0; // 1, 2: torn off upward
        const h = 44 + ROWS[l] * 82;
        return (
          <Paper key={l} x={70} y={340 - yank * 90} w={940} h={h} color={B.white} seed={101 + l * 5} rot={TILT[i] + wob(q, 200 + l, 0.5) - yank * 5}
            s={slap(q, from)} lift={1.2} style={{ opacity: yank ? 1 - yank * 0.35 : 1 }}>
            <div style={{ position: "absolute", left: 44, right: 40, top: 20 }}>
              <Head text={CAP[l]} start={-1000} size={78} color={B.navy} accent={B.brassDk} />
            </div>
          </Paper>
        );
      })}
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const { at, worldDur } = useTL();
  const from = at[9] - 6, to = worldDur - 4;
  const show = ease(f, from, from + 10) * (1 - ease(f, to - 10, to));
  if (show <= 0) return null;
  const step = f < at[10] - 4 ? 1 : f < at[11] - 4 ? 2 : 3;
  return (
    <AbsoluteFill style={{ opacity: show, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: PAD, top: 262, display: "flex", alignItems: "center", gap: 14, font: `italic 400 30px/1 ${F.label}`, color: B.brassLt }}>
        <span style={{ width: 10, height: 10, background: B.brass }} />Check yours
      </div>
      <div style={{ position: "absolute", right: PAD, top: 268, font: `600 22px/1 ${F.ui}`, letterSpacing: "0.22em", color: B.mist }}>0{step} / 03</div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: FormTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E } = tl;
  const cutAt = (k: number) => at[8] + 6 + k * 18;
  const foldAt = at[13] + 12;
  const list: Hit[] = [
    [0, "boom", 0.4], [2, "whoosh", 0.3], [at[0] + 18, "pop", 0.4],
    ...[0, 7, 8, 9, 10, 11, 12, 13].map((l): Hit => [at[l] - 2, "pop", 0.22]),
    ...[1, 2, 3, 4, 5, 6].flatMap((i): Hit[] => [[at[i] - 2, "tap", 0.35], [at[i], "pop", 0.45]]),
    [at[7] + 4, "tick", 0.3], [at[7] + Math.round(d[7] * 0.55), "whoosh", 0.35],
    ...[0, 1, 2].flatMap((k): Hit[] => [[cutAt(k), "key", 0.4], [cutAt(k) + 4, "key", 0.4], [cutAt(k) + 8, "key", 0.4], [cutAt(k) + 10, "whoosh", 0.22]]),
    [cutAt(2) + 12, "pop", 0.35],
    [at[9] + 6, "tick", 0.5],
    [at[10] + 4, "whoosh", 0.2], [at[10] + 10, "pop", 0.45], [at[10] + d[10] - 2, "tick", 0.5],
    [at[11] + 4, "pop", 0.45], [at[11] + d[11] - 2, "tick", 0.5],
    [at[12] + 2, "whoosh", 0.3], ...[12, 16, 20].map((a): Hit => [at[12] + a, "pop", 0.3]),
    [at[13] + 6, "tap", 0.6], [foldAt, "key", 0.4], [foldAt + 2, "key", 0.4], [foldAt + 6, "whoosh", 0.45], [foldAt + 22, "ding", 0.4],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.7], [s + E.t2 + 22, "pop", 0.4],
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
        <Hud />
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560.
export const FormCover: React.FC = () => (
  <Ground grid={false}>
    <CoverTitle text={"Too many *boxes*\non your form?"} />
  </Ground>
);
