// "Check yours: your Google profile." Reel 5, in the particles style: a business profile card made of
// light. The business "Example Co.", its 555-01xx phone number and example.com are placeholders.
// No stars or reviews are shown.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, delayRender, continueRender, cancelRender } from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease } from "./brand";
import { CoverTitle } from "./brand";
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

// ---------- layout ----------
const CX0 = 120, CX1 = 960; // card and search bar, left and right
const SB0 = 610, SB1 = 706; // search bar
const CY0 = 752, CY1 = 1480; // card
const RING = { x: 872, y: 826, r: 50 };
const rowY = (j: number) => 934 + j * 104;
const VX = 236; // where row values start
const VALUES = ["Roofing contractor", "Open · Closes 5 PM", "(985) 555-0123", "example.com"];
const LABELS = ["Category", "Hours", "Phone", "Website", "Photos"];
const TILE = { w: 120, h: 80, gap: 134 };

// ---------- particles ----------
// Groups, in order: card outline, the name, the search bar, five rows, the ring, loose dust.
const G = { card: 420, head: 200, search: 260, rows: [150, 150, 150, 150, 170], ring: 200, dust: 400 };
const N = G.card + G.head + G.search + G.rows.reduce((a, b) => a + b, 0) + G.ring + G.dust;
type Pt = [number, number];
type Shapes = { card: Pt[]; head: Pt[]; search: Pt[]; q: Pt[][]; val: Pt[][]; ring: Pt[] };

const sample = (draw: (c: CanvasRenderingContext2D) => void, count: number, seed: number, step = 2): Pt[] => {
  const cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1920;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000"; c.strokeStyle = "#000"; c.textBaseline = "top";
  draw(c);
  const data = c.getImageData(0, 0, 1080, 1920).data;
  const pts: Pt[] = [];
  for (let y = 0; y < 1920; y += step) for (let x = 0; x < 1080; x += step) if (data[(y * 1080 + x) * 4 + 3] > 110) pts.push([x, y]);
  const r = rng(seed);
  return Array.from({ length: count }, () => pts[Math.floor(r() * pts.length)] ?? [540, 960]);
};

const FONTS = ["500 60px Baskervville", "italic 500 76px Baskervville", "500 38px 'Libre Franklin'"];
const buildShapes = (): Shapes => {
  const card = sample((c) => {
    c.lineWidth = 5; c.beginPath(); c.roundRect(CX0, CY0, CX1 - CX0, CY1 - CY0, 36); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(CX0 + 40, 900); c.lineTo(CX1 - 40, 900); c.stroke();
  }, G.card, 3);
  const head = sample((c) => { c.font = FONTS[0]; c.fillText("Example Co.", 168, 796); }, G.head, 5);
  const search = sample((c) => {
    c.lineWidth = 5; c.beginPath(); c.roundRect(CX0, SB0, CX1 - CX0, SB1 - SB0, 48); c.stroke();
    c.beginPath(); c.arc(184, 652, 17, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(197, 665); c.lineTo(210, 678); c.stroke();
  }, G.search, 7);
  const q = G.rows.map((n, j) => sample((c) => { c.font = FONTS[1]; c.fillText("?", VX + 14, rowY(j) + 18); }, n, 11 + j));
  const val = G.rows.map((n, j) => sample((c) => {
    if (j < 4) { c.font = FONTS[2]; c.fillText(VALUES[j], VX, rowY(j) + 34); return; }
    c.lineWidth = 4;
    for (let k = 0; k < 4; k++) {
      const x = VX + k * TILE.gap, y = rowY(j) + 30;
      c.beginPath(); c.roundRect(x, y, TILE.w, TILE.h, 10); c.stroke();
      c.beginPath(); c.moveTo(x + 22, y + 64); c.lineTo(x + 50, y + 36); c.lineTo(x + 68, y + 52); c.lineTo(x + 82, y + 40); c.lineTo(x + 100, y + 64); c.stroke();
    }
  }, n, 21 + j));
  const r = rng(31);
  const ring = Array.from({ length: G.ring }, (_, k): Pt => {
    const a = -Math.PI / 2 + (k / G.ring) * Math.PI * 2, rr = RING.r + (r() - 0.5) * 6;
    return [RING.x + Math.cos(a) * rr, RING.y + Math.sin(a) * rr];
  });
  return { card, head, search, q, val, ring };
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

// ---------- icons ----------
const Icon: React.FC<{ j: number; color: string }> = ({ j, color }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (j === 2) return <Handset size={40} color={color} sw={2} />;
  return (
    <svg width={40} height={40} viewBox="0 0 24 24">
      {j === 0 && <><path d="M3 12V4h8l9.5 9.5-8 8z" {...s} /><circle cx={7.5} cy={8} r={1.6} {...s} /></>}
      {j === 1 && <><circle cx={12} cy={12} r={9} {...s} /><path d="M12 7v5l3.5 2" {...s} /></>}
      {j === 3 && <><circle cx={12} cy={12} r={9} {...s} /><ellipse cx={12} cy={12} rx={4} ry={9} {...s} /><path d="M3 12h18" {...s} /></>}
      {j === 4 && <><rect x={3} y={5} width={18} height={14} rx={2} {...s} /><path d="M6 16l4-5 3 3 2-2 3 4" {...s} /><circle cx={16} cy={9} r={1.4} {...s} /></>}
    </svg>
  );
};

// ---------- the scene ----------
const Scene: React.FC<{ shapes: Shapes }> = ({ shapes }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at } = useTL();
  const sp = (a: number, damping = 12, stiffness = 170) => spring({ frame: f - a, fps, config: { damping, stiffness } });

  // cues
  const cardIn = ease(f, at[0] + 30, at[0] + 44), headIn = ease(f, at[0] + 32, at[0] + 44);
  const searchIn = ease(f, at[1] + 14, at[1] + 26);
  const typeFrom = at[1] + 12, NAME = "Example Co.";
  const typed = Math.max(0, Math.min(NAME.length, Math.floor((f - typeFrom) / 2)));
  const scanY = lerp(CY0, CY1, ease(f, at[2] + 2, at[2] + 30));
  const scanOn = f > at[2] && f < at[2] + 34 ? Math.sin(Math.PI * Math.min(1, (f - at[2]) / 34)) : 0;
  const fillAt = (j: number) => at[5 + j];
  const valIn = (j: number) => ease(f, fillAt(j) + 22, fillAt(j) + 32);
  const filled = [0, 1, 2, 3, 4].map((j) => ease(f, fillAt(j) + 14, fillAt(j) + 30));
  const prog = filled.reduce((a, b) => a + b, 0) / 5;
  const count = filled.filter((x) => x >= 0.5).length;
  const done = sp(at[10] + 4, 10, 200);
  const burst = Math.sin(Math.PI * ease(f, at[10] + 2, at[10] + 24));

  // particles
  const start = React.useMemo(() => { const r = rng(9); return Array.from({ length: N }, () => [r() * 1080, 220 + r() * 1480, r()] as const); }, []);
  type Phase = [number, Pt[] | null]; // null: back to dust
  const plan: { n: number; phases: Phase[]; crisp?: (k: number) => number; ring?: boolean }[] = [
    { n: G.card, phases: [[at[0] + 2, shapes.card]], crisp: () => cardIn },
    { n: G.head, phases: [[at[0] + 12, shapes.head]], crisp: () => headIn },
    { n: G.search, phases: [[at[1] - 4, shapes.search]], crisp: () => searchIn },
    ...G.rows.map((n, j) => ({ n, phases: [[at[3] + j * 4, shapes.q[j]], [at[4] + 2, null], [fillAt(j), shapes.val[j]]] as Phase[], crisp: () => valIn(j) })),
    { n: G.ring, phases: [[at[0] + 18, shapes.ring]], ring: true },
    { n: G.dust, phases: [] },
  ];
  const dots: React.ReactNode[] = [];
  let i = 0;
  for (const g of plan) {
    const cr = g.crisp ? g.crisp(0) : 0;
    for (let k = 0; k < g.n; k++, i++) {
      const [sx, sy, z] = start[i];
      const ang = f / 30 + i * 2.39, sw = 36 + 34 * z;
      const dust = (): Pt => [sx + Math.sin(ang) * sw + Math.sin(f / 90 + i) * 24, sy + Math.cos(ang * 1.13) * sw];
      let [x, y] = dust(), s = 0;
      const del = (k % 20) * 0.7;
      for (const [t, pts] of g.phases) {
        const p = ease(f, t + del, t + del + 24);
        if (p <= 0) continue;
        const [tx, ty] = pts ? pts[k] : dust();
        x = lerp(x, tx, p); y = lerp(y, ty, p); s = lerp(s, pts ? 1 : 0, p);
      }
      // a "?" wobbles until it bursts
      if (k < g.n && g.phases.length === 3 && f < at[4] + 2) { x += Math.sin(f / 4 + k) * 1.5 * s; y += Math.cos(f / 5 + k) * 1.5 * s; }
      let col = i % 4 === 0 ? B.white : B.brassLt, o = lerp(0.55, 1, s), r = lerp(1.3 + z * 1.6, 1.8 + z * 2.2, s);
      if (g.ring) {
        const on = k / G.ring < prog;
        col = on ? B.brassLt : B.mist; o = s * (on ? 1 : 0.22); r = on ? 2.4 + z : 1.4;
        if (burst > 0) { const dx = x - RING.x, dy = y - RING.y, m = Math.hypot(dx, dy) || 1; x += (dx / m) * 70 * burst * (0.5 + z); y += (dy / m) * 70 * burst * (0.5 + z); }
      } else {
        o *= 1 - 0.65 * cr * s;
        if (s > 0.5) { x += Math.sin(f / 7 + i) * 0.7; y += Math.cos(f / 9 + i) * 0.7; }
      }
      const boost = scanOn * Math.exp(-(((y - scanY) / 46) ** 2)) * (x > CX0 && x < CX1 ? 1 : 0);
      dots.push(<circle key={i} cx={x} cy={y} r={r * (1 + boost)} fill={col} opacity={Math.min(1, o + boost * 0.6) * (0.78 + 0.22 * Math.sin(f / 5 + i))} />);
    }
  }

  const labelIn = (j: number) => ease(f, at[4] + 4 + j * 5, at[4] + 14 + j * 5);
  return (
    <AbsoluteFill>
      {/* the card behind the particles */}
      <div style={{ position: "absolute", left: CX0, top: CY0, width: CX1 - CX0, height: CY1 - CY0, borderRadius: 36, background: "rgba(19,35,58,0.6)",
        border: "1.5px solid rgba(207,174,116,0.32)", opacity: cardIn, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 900 - CY0, height: 1.5, background: "rgba(207,174,116,0.25)" }} />
        {scanOn > 0.01 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: scanY - CY0 - 80, height: 160, opacity: scanOn,
            background: "linear-gradient(to bottom, rgba(207,174,116,0) 0%, rgba(207,174,116,0.2) 50%, rgba(207,174,116,0) 100%)" }} />
        )}
      </div>
      <div style={{ position: "absolute", left: CX0, top: SB0, width: CX1 - CX0, height: SB1 - SB0, borderRadius: 48, border: "2px solid rgba(207,174,116,0.5)",
        background: "rgba(19,35,58,0.6)", opacity: searchIn }} />

      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, filter: "blur(7px)", opacity: 0.85 }}>{dots}</svg>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke="rgba(207,174,116,0.16)" strokeWidth={8} opacity={ease(f, at[0] + 24, at[0] + 40)} />
        {dots}
      </svg>

      {/* crisp layer */}
      <div style={{ position: "absolute", left: 168, top: 796, font: `500 60px/1 ${F.head}`, color: B.white, opacity: headIn }}>Example Co.</div>
      <div style={{ position: "absolute", left: 168, top: 868, font: `700 15px/1 ${F.ui}`, letterSpacing: "0.2em", color: B.mist, opacity: headIn * 0.8 }}>BUSINESS PROFILE</div>
      <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: "absolute", left: 162, top: 630, opacity: searchIn }}>
        <circle cx={22} cy={22} r={15} fill="none" stroke={B.brassLt} strokeWidth={3.5} /><path d="M 33 33 L 42 42" stroke={B.brassLt} strokeWidth={3.5} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 236, top: 638, font: `500 38px/1 ${F.ui}`, color: B.white, opacity: searchIn }}>
        {NAME.slice(0, typed)}
        <span style={{ display: "inline-block", width: 3, height: 38, marginLeft: 4, verticalAlign: "top", background: B.brassLt, opacity: f < typeFrom + NAME.length * 2 + 20 && Math.floor(f / 8) % 2 === 0 ? 1 : 0 }} />
      </div>
      <div style={{ position: "absolute", left: RING.x - 60, width: 120, top: RING.y - 15, textAlign: "center", font: `600 28px/30px ${F.ui}`, letterSpacing: "0.04em",
        color: count ? B.brassLt : B.mist, opacity: ease(f, at[0] + 30, at[0] + 40) * (1 - Math.min(1, done)) }}>{count}/5</div>
      {done > 0.01 && <div style={{ position: "absolute", left: RING.x - 30, top: RING.y - 30 }}><Tick p={done} size={60} /></div>}

      {[0, 1, 2, 3, 4].map((j) => {
        const y = rowY(j), on = filled[j];
        return (
          <React.Fragment key={j}>
            <div style={{ position: "absolute", left: 166, top: y + 30, opacity: cardIn * (0.45 + 0.55 * on) }}><Icon j={j} color={on > 0.5 ? B.brassLt : B.mist} /></div>
            <div style={{ position: "absolute", left: VX, top: y + 4, font: `700 19px/1 ${F.ui}`, letterSpacing: "0.16em", textTransform: "uppercase",
              color: on > 0.5 ? B.brassLt : B.mist, opacity: labelIn(j) }}>{LABELS[j]}</div>
            <svg width={1080} height={120} style={{ position: "absolute", left: 0, top: y }}>
              <path d={`M ${VX} 66 H ${VX + 440}`} stroke={B.mist} strokeWidth={2.5} strokeDasharray="3 9" strokeLinecap="round" opacity={0.4 * cardIn * (1 - valIn(j))} />
            </svg>
            {j < 4 ? (
              <div style={{ position: "absolute", left: VX, top: y + 34, font: `500 38px/1 ${F.ui}`, color: B.white, opacity: valIn(j) }}>{VALUES[j]}</div>
            ) : (
              [0, 1, 2, 3].map((k) => (
                <div key={k} style={{ position: "absolute", left: VX + k * TILE.gap, top: y + 30, width: TILE.w, height: TILE.h, borderRadius: 10,
                  border: `2px solid ${B.brassLt}`, background: "rgba(207,174,116,0.12)", opacity: ease(f, fillAt(4) + 20 + k * 3, fillAt(4) + 30 + k * 3) }}>
                  <svg width={TILE.w} height={TILE.h} viewBox={`0 0 ${TILE.w} ${TILE.h}`}>
                    <path d="M 22 64 L 50 36 L 68 52 L 82 40 L 100 64" fill="none" stroke={B.brassLt} strokeWidth={2.5} strokeLinejoin="round" />
                  </svg>
                </div>
              ))
            )}
            {f >= fillAt(j) + 24 && <div style={{ position: "absolute", left: 868, top: y + 34 }}><Tick p={sp(fillAt(j) + 24)} size={36} /></div>}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const World: React.FC = () => {
  const shapes = useShapes();
  return shapes ? <Scene shapes={shapes} /> : null;
};

// ---------- words ----------
const CAP = [
  "Is your Google profile *half empty?*",
  "Search your business name on *Google.*",
  "Look at what *shows up.*",
  "Empty spots make people *guess.*",
  "Fill these in *first.*",
  "Your main *category.*",
  "Your *hours.*",
  "Your *phone number.*",
  "Your *website.*",
  "And real *photos* of your work.",
  "Check yours *today.*",
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  return (
    <>
      {CAP.map((_, i) => {
        const from = at[i] - 2, to = i < CAP.length - 1 ? at[i + 1] - 4 : 1e9;
        if (f < from || f > to + 8) return null;
        const out = ease(f, to - 4, to + 6);
        return (
          <div key={i} style={{ position: "absolute", left: PAD, right: PAD, top: 350, opacity: 1 - out, transform: `translateY(${-out * 40}px)`,
            filter: out > 0.01 ? `blur(${out * 8}px)` : undefined }}>
            <Head text={CAP[i]} start={at[i]} size={i === 0 ? 100 : 80} stagger={i === 0 ? 4 : 3} slam={i === 0} />
          </div>
        );
      })}
    </>
  );
};

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const { at, worldDur } = useTL();
  const from = at[5] - 6, to = worldDur - 4;
  const show = ease(f, from, from + 10) * (1 - ease(f, to - 10, to));
  if (show <= 0) return null;
  let step = 1;
  for (let j = 0; j < 5; j++) if (f >= at[5 + j] - 4) step = j + 1;
  return (
    <AbsoluteFill style={{ opacity: show, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: PAD, top: 262, display: "flex", alignItems: "center", gap: 14, font: `italic 400 30px/1 ${F.label}`, color: B.brassLt }}>
        <span style={{ width: 10, height: 10, background: B.brass }} />Check yours
      </div>
      <div style={{ position: "absolute", right: PAD, top: 268, font: `600 22px/1 ${F.ui}`, letterSpacing: "0.22em", color: B.mist }}>0{step} / 05</div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 312, height: 1.5, background: "rgba(207,174,116,0.35)", transform: `scaleX(${ease(f, from, from + 22)})`, transformOrigin: "left" }} />
    </AbsoluteFill>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: ProfileTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E } = tl;
  const list: Hit[] = [
    [0, "boom", 0.4], [0, "riser", 0.25], [at[0] + 4, "whoosh", 0.35], [at[0] + 32, "pop", 0.4],
    [at[1] - 4, "whoosh", 0.3], ...[0, 4, 8, 12, 16, 20].map((a): Hit => [at[1] + 12 + a, "key", 0.3]),
    [at[2] + 2, "riser", 0.22], [at[2] + 32, "ding", 0.28],
    ...[0, 1, 2, 3, 4].map((j): Hit => [at[3] + j * 4 + 18, "pop", 0.3]),
    [at[4] + 2, "whoosh", 0.4], ...[0, 1, 2, 3, 4].map((j): Hit => [at[4] + 6 + j * 5, "tick", 0.25]),
    ...[0, 1, 2, 3, 4].flatMap((j): Hit[] => [[at[5 + j], "whoosh", 0.25], [at[5 + j] + 24, "tick", 0.5]]),
    [at[10] + 2, "boom", 0.5], [at[10] + 4, "ding", 0.45],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.7], [s + E.t2 + 22, "pop", 0.4],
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
          <Ground grid={false}><World /><Captions /></Ground>
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head="Not sure what's *missing?*" c={tl.E} /></WipeIn>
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
export const ProfileCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"Is your Google\nprofile *half empty?*"} />
  </Ground>
);
