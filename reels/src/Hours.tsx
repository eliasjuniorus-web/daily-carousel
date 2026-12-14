// "Check yours: do your hours match?" A teaching Reel on made-up demo screens.
// The business shown is "Example Plumbing", a placeholder, not a client.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Hud, Tick, CoverTitle, clamp, ease, useSpring, shake, Tone } from "./brand";
import { EndCard, WipeIn } from "./endcard";
import { hoursTimeline, HoursTL, HOURS_EST, T, Enter } from "./hoursTimeline";
import { HOURS_VOICES, HoursVoice } from "./hoursVo";

const TL = React.createContext<HoursTL>(hoursTimeline(HOURS_EST));
const useTL = () => React.useContext(TL);
const out3 = Easing.out(Easing.cubic);

// ---------- demo screens ----------
type Plat = "web" | "google" | "fb";
const PLATS: Plat[] = ["web", "google", "fb"];
const PLAT: Record<Plat, string> = { web: "Your website", google: "Google", fb: "Facebook" };
const SHORT: Record<Plat, string> = { web: "Website", google: "Google", fb: "Facebook" };
// The three closing times the story is about (all pm).
const CLOSES: Record<Plat, string> = { web: "5", google: "6", fb: "4:30" };

const Glyph: React.FC<{ p: Plat; size?: number; color?: string; sw?: number }> = ({ p, size = 40, color = B.muted, sw = 2.4 }) => {
  const st = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ overflow: "visible", display: "block" }}>
      {p === "web" && <>
        <rect x="3" y="7" width="34" height="26" rx="4" {...st} />
        <path d="M3 14 H37" {...st} />
        <path d="M8 10.5 h0.01 M12 10.5 h0.01 M16 10.5 h0.01" {...st} strokeWidth={sw * 1.6} />
      </>}
      {p === "google" && <>
        <path d="M20 36 C20 36 8 24 8 15.5 A12 12 0 0 1 32 15.5 C32 24 20 36 20 36 Z" {...st} />
        <circle cx="20" cy="15.5" r="4.5" {...st} />
      </>}
      {p === "fb" && <>
        <rect x="5" y="5" width="30" height="30" rx="7" {...st} />
        <path d="M11 14 H29 M11 20 H29 M11 26 H22" {...st} />
      </>}
    </svg>
  );
};

// A closing time set as the hero of whatever it sits on: big figures and a small italic "pm".
// The figures fill the box from about 0.14 to 0.85 of `size`.
const Time: React.FC<{ v: string; size: number; color?: string; accent?: string; weight?: number }> = ({ v, size, color = B.ink, accent = B.brassDk, weight = 500 }) => (
  <span style={{ display: "inline-flex", alignItems: "baseline", whiteSpace: "nowrap", font: `${weight} ${size}px/1 ${F.head}`, letterSpacing: "-0.02em", color }}>
    {v}
    <span style={{ font: `italic ${weight} ${Math.round(size * 0.42)}px/1 ${F.head}`, letterSpacing: 0, color: accent, marginLeft: size * 0.04 }}>pm</span>
  </span>
);

// One time rolling up into the next (p 0..1).
const TimeSwap: React.FC<{ from: string; to: string; p: number; size: number }> = ({ from, to, p, size }) => (
  <span style={{ position: "relative", display: "block", height: size, overflow: "hidden" }}>
    <span style={{ display: "block", visibility: "hidden" }}><Time v={p < 0.5 ? from : to} size={size} /></span>
    <span style={{ position: "absolute", right: 0, top: 0, transform: `translateY(${-p * 100}%)`, opacity: 1 - p }}><Time v={from} size={size} /></span>
    <span style={{ position: "absolute", right: 0, top: 0, transform: `translateY(${(1 - p) * 100}%)`, opacity: p }}><Time v={to} size={size} /></span>
  </span>
);

// The made-up business, named once per screen in the label face.
const ExampleLabel: React.FC<{ top: number; color?: string; dot?: string; opacity?: number }> = ({ top, color = B.brassLt, dot = B.brass, opacity = 1 }) => (
  <div style={{ position: "absolute", left: PAD, top, display: "flex", alignItems: "center", gap: 18, font: `italic 400 44px/1 ${F.label}`, color, opacity }}>
    <span style={{ width: 14, height: 14, background: dot }} />Example Plumbing
  </div>
);

// A white card for one place the hours are listed. The closing time is the hero; the business name
// stays small. `dim` darkens the card, `hl` rings it in brass, `done` swaps the icon for a tick,
// `badge` swaps the days for an "Updated" pill, `flash` tints the time while it changes.
const CARD_W = 864, CARD_H = 250;
const Listing: React.FC<{
  p: Plat; top: number; time: React.ReactNode; dim?: number; hl?: number; done?: number; badge?: number; flash?: number; press?: number; x?: number; rot?: number;
}> = ({ p, top, time, dim = 0, hl = 0, done = 0, badge = 0, flash = 0, press = 0, x = 0, rot = 0 }) => (
  <div style={{ position: "absolute", left: PAD, top, width: CARD_W, height: CARD_H, borderRadius: 32, background: B.white, color: B.ink, fontFamily: F.ui,
    transform: `translateX(${x}px) rotate(${rot}deg) scale(${1 + 0.02 * hl - 0.02 * press})`,
    boxShadow: `0 44px 80px -40px rgba(0,0,0,0.75), 0 0 0 ${7 * hl}px ${B.brass}` }}>
    <div style={{ position: "absolute", left: 30, top: (CARD_H - 84) / 2, width: 84, height: 84, borderRadius: 22, background: B.tint,
      display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - Math.min(1, done * 1.4) }}>
      <Glyph p={p} size={52} color={B.ink} sw={2.6} />
    </div>
    {done > 0 && <div style={{ position: "absolute", left: 30, top: (CARD_H - 84) / 2, width: 84, height: 84 }}><Tick p={done} size={84} draw={done} /></div>}
    <div style={{ position: "absolute", left: 134, top: 52 }}>
      <div style={{ font: `600 30px/1 ${F.ui}`, letterSpacing: "0.1em", textTransform: "uppercase", color: B.muted }}>{PLAT[p]}</div>
      <div style={{ marginTop: 18, font: `500 32px/1 ${F.ui}`, color: B.ink }}>Example Plumbing</div>
      <div style={{ position: "relative", marginTop: 16, height: 50 }}>
        <span style={{ position: "absolute", left: 0, top: 10, font: `400 30px/1 ${F.ui}`, color: B.muted, whiteSpace: "nowrap", opacity: 1 - Math.min(1, badge * 2) }}>Mon – Fri</span>
        {badge > 0 && (
          <span style={{ position: "absolute", left: 0, top: 0, padding: "10px 20px", borderRadius: 999, background: B.brass, color: B.white, whiteSpace: "nowrap",
            font: `700 30px/1 ${F.ui}`, letterSpacing: "0.08em", textTransform: "uppercase", transform: `scale(${badge})`, transformOrigin: "left center" }}>Updated</span>
        )}
      </div>
    </div>
    <div style={{ position: "absolute", right: 44, top: 40, font: `italic 400 34px/1 ${F.label}`, color: B.brassDk }}>Closes</div>
    <div style={{ position: "absolute", right: 22, bottom: 14, padding: "8px 22px", borderRadius: 22, background: `rgba(176,141,87,${0.2 * flash})` }}>{time}</div>
    <div style={{ position: "absolute", inset: 0, borderRadius: 32, background: B.navy, opacity: 0.62 * dim }} />
  </div>
);

// ---------- scene wrapper: the whips between scenes and the wipe into the end card ----------
const SceneWrap: React.FC<{ id: string; dur: number; enter: Enter; exit: Enter; children: React.ReactNode }> = ({ id, dur, enter, exit, children }) => {
  const f = useCurrentFrame();
  let x = 0, blur = 0;
  if (enter === "whip" && f < T) { const p = ease(f, 0, T); x = (1 - p) * 1080; blur = Math.sin(p * Math.PI) * 42; }
  if (exit === "whip" && f > dur - T) { const p = ease(f, dur - T, dur); x = -p * 1080; blur = Math.sin(p * Math.PI) * 42; }
  const fid = `mb-${id}`;
  const body = (
    <AbsoluteFill>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={fid} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} /></filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.5 ? `url(#${fid})` : undefined }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
  return enter === "wipe" ? <WipeIn len={T}>{body}</WipeIn> : body;
};

// ---------- scene A: the hook in flash cuts ----------
// Three full-screen cards in one layout, so only the colour, the name and the closing time change
// on each cut and the mismatch reads with the sound off.
const FLASH: { tone: Tone; p: Plat; name: string }[] = [
  { tone: "navy", p: "web", name: "Your *website.*" },
  { tone: "white", p: "google", name: "Google." },
  { tone: "brass", p: "fb", name: "Facebook." },
];

const Flash: React.FC<{ k: number; at: number; dur: number }> = ({ k, at, dur }) => {
  const f = useCurrentFrame() - at;
  const { w0 } = useTL().A;
  const { tone, p, name } = FLASH[k];
  const col = tone === "navy" ? B.white : B.navy;
  const accent = tone === "navy" ? B.brassLt : tone === "white" ? B.brassDk : B.navy;
  // The first card is finished on frame 0 and takes one small beat when the voice starts (w0).
  // The other two start on their cut and punch in.
  const punch = k === 0 ? 0.3 * Math.sin(interpolate(f, [w0, w0 + 10], [0, Math.PI], clamp)) : 1 - ease(f, 0, 8, 0, 1, out3);
  const rule = k === 0 ? ease(f, 2, 18, 0, 1, out3) : ease(f, 0, 10, 0, 1, out3);
  const drift = interpolate(f, [0, dur], [0, 0.035], clamp);
  return (
    <Ground tone={tone}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + drift})`, transformOrigin: "30% 52%" }}>
        <div style={{ position: "absolute", left: PAD, top: 300 }}><Glyph p={p} size={170} color={accent} sw={1.9} /></div>
        <div style={{ position: "absolute", left: PAD, top: 505, font: `500 140px/1 ${F.head}`, letterSpacing: "-0.015em", color: col, whiteSpace: "nowrap",
          transform: `scale(${1 + 0.05 * punch})`, transformOrigin: "left center" }}>
          {name.split("*").map((s, i) => (i % 2 ? <span key={i} style={{ fontStyle: "italic", color: accent }}>{s}</span> : s))}
        </div>
        <div style={{ position: "absolute", left: PAD, top: 692, width: 1080 - 2 * PAD, height: 6, background: tone === "brass" ? B.navy : B.brass,
          transform: `scaleX(${rule})`, transformOrigin: "left" }} />
        <div style={{ position: "absolute", left: PAD, top: 738, font: `italic 400 96px/1 ${F.label}`, color: accent }}>Closes</div>
        <div style={{ position: "absolute", left: PAD - 6, top: 846, transform: `scale(${1 + 0.12 * punch})`, transformOrigin: "left 55%" }}>
          <Time v={CLOSES[p]} size={340} color={col} accent={accent} />
        </div>
        <ExampleLabel top={1290} color={accent} dot={tone === "brass" ? B.navy : B.brass} />
      </div>
    </Ground>
  );
};

// Three small cards fanned like a hand: each one sits over the right edge of the one before.
const MINI_W = 350, MINI_H = 490, MINI_STEP = 262, MINI_TOP = 770;
const MiniCard: React.FC<{ p: Plat; at: number; k: number }> = ({ p, at, k }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, { damping: 20, stiffness: 260 });
  const rot = (k - 1) * 5;
  const bob = Math.sin((f + k * 40) / 15) * 4;
  return (
    <div style={{ position: "absolute", left: PAD + k * MINI_STEP, top: MINI_TOP + (k === 1 ? -22 : 0) + (1 - s) * 760 + bob, width: MINI_W, height: MINI_H, borderRadius: 32,
      background: B.white, transform: `rotate(${rot + (1 - s) * rot * 2}deg)`, boxShadow: "-18px 40px 80px -30px rgba(0,0,0,0.75), 0 0 0 1px rgba(19,35,58,0.10)",
      fontFamily: F.ui, color: B.ink }}>
      <div style={{ position: "absolute", left: 28, top: 34 }}><Glyph p={p} size={80} color={B.ink} sw={2.4} /></div>
      <div style={{ position: "absolute", left: 28, top: 144, font: `600 40px/1 ${F.ui}`, letterSpacing: "-0.005em" }}>{SHORT[p]}</div>
      <div style={{ position: "absolute", left: 28, right: 28, top: 212, height: 2, background: B.rule }} />
      <div style={{ position: "absolute", left: 28, top: 246, font: `italic 400 38px/1 ${F.label}`, color: B.brassDk }}>Closes</div>
      <div style={{ position: "absolute", left: 25, top: 304 }}><Time v={CLOSES[p]} size={118} /></div>
    </div>
  );
};

// The question arrives on a hard cut, already moving: the headline and the cards start a few
// frames before the cut, so the cut frame is never empty and everything is still 12 frames later.
const Question: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 330 }}>
        <Head text={"Do your\nhours *match?*"} start={at - 8} size={150} stagger={2} />
      </div>
      {PLATS.map((p, k) => <MiniCard key={p} p={p} k={k} at={at - 6 + k * 2} />)}
      <ExampleLabel top={1362} opacity={ease(f, at + 3, at + 10)} />
    </Ground>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { A } = useTL();
  if (f < A.c1) return <Flash k={0} at={0} dur={A.c1} />;
  if (f < A.c2) return <Flash k={1} at={A.c1} dur={A.c2 - A.c1} />;
  if (f < A.q) return <Flash k={2} at={A.c2} dur={A.q - A.c2} />;
  return <Question at={A.q} />;
};

// ---------- scene B: three places, three answers ----------
// The caption at the top changes with each voice line; the one before it is gone when the next starts.
const Caption: React.FC<{ items: [number, string][]; top: number; size: number }> = ({ items, top, size }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([at, text], k) => {
        const next = items[k + 1]?.[0] ?? Infinity;
        if (f < at - 1 || f >= next) return null;
        const out = Number.isFinite(next) ? ease(f, next - 6, next) : 0;
        return (
          <div key={k} style={{ position: "absolute", left: PAD, right: PAD, top, opacity: 1 - out, transform: `translateY(${-out * 30}px)` }}>
            <Head text={text} start={at} size={size} stagger={2} />
          </div>
        );
      })}
    </>
  );
};

const CARD_Y = [590, 904, 1218];
const NE_X = 760; // left of x=960, between the times of two cards

const NotEqual: React.FC<{ x: number; y: number; p: number; size?: number }> = ({ x, y, p, size = 122 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size, background: B.navy, border: `5px solid ${B.brassLt}`,
    display: "flex", alignItems: "center", justifyContent: "center", font: `500 ${size * 0.82}px/1 ${F.head}`, color: B.brassLt, transform: `scale(${p})`,
    boxShadow: "0 14px 34px rgba(0,0,0,0.55)" }}>
    <span style={{ transform: `translateY(${-size * 0.05}px)` }}>≠</span>
  </div>
);

const Mismatch: React.FC = () => {
  const f = useCurrentFrame();
  const { B: c } = useTL();
  const cardIn = (k: number) => useSpring(k * 3, { damping: 24, stiffness: 220 });
  const ins = [cardIn(0), cardIn(1), cardIn(2)];
  // which listing is being talked about; at `all` the three stand side by side again
  const on = [
    ease(f, c.l4 + 2, c.l4 + 10) * (1 - ease(f, c.l5, c.l5 + 8)),
    ease(f, c.l5, c.l5 + 8) * (1 - ease(f, c.l6, c.l6 + 8)),
    ease(f, c.l6, c.l6 + 8) * (1 - ease(f, c.all, c.all + 8)),
  ];
  const any = Math.min(1, on[0] + on[1] + on[2]);
  const ne1 = useSpring(c.l5 + 12, { damping: 10, stiffness: 200 }), ne2 = useSpring(c.l6 + 12, { damping: 10, stiffness: 200 });
  const cam = interpolate(f, [0, c.dur], [0, -18]);
  const sx = shake(f, c.l5 + 12, 8, 1) + shake(f, c.l6 + 12, 8, 1);
  return (
    <Ground>
      <Caption top={346} size={96} items={[
        [c.l4, "Your website says\nyou close at *five.*"], [c.l5, "Google says *six.*"], [c.l6, "Facebook still has\n*last year's.*"],
      ]} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${cam}px)` }}>
        {PLATS.map((p, k) => (
          <Listing key={p} p={p} top={CARD_Y[k]} time={<Time v={CLOSES[p]} size={144} />} hl={on[k]} dim={any * (1 - on[k])}
            x={(1 - ins[k]) * 1100} rot={(1 - ins[k]) * 6} />
        ))}
        <NotEqual x={NE_X} y={(CARD_Y[0] + CARD_H + CARD_Y[1]) / 2} p={ne1} />
        <NotEqual x={NE_X} y={(CARD_Y[1] + CARD_H + CARD_Y[2]) / 2} p={ne2} />
      </div>
    </Ground>
  );
};

// ---------- scene C: the locked door ----------
const Roll: React.FC<{ value: number; size: number; reps?: number }> = ({ value, size, reps = 4 }) => {
  const digits = Array.from({ length: 10 * reps + 1 }, (_, k) => k % 10);
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", verticalAlign: "top" }}>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${-value * size}px)` }}>
        {digits.map((d, k) => <span key={k} style={{ height: size, lineHeight: `${size}px` }}>{d}</span>)}
      </span>
    </span>
  );
};

const bez = (t: number, p: number[][]) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
};
// How far along the curve's length the point at parameter t is (0..1), so the dotted trail can be
// revealed exactly up to the moving dot.
const arcFrac = (t: number, p: number[][], n = 80) => {
  let len = 0, at = 0, prev = bez(0, p);
  for (let i = 1; i <= n; i++) {
    const q = bez(i / n, p);
    len += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    if (i / n <= t + 1e-9) at = len;
    prev = q;
  }
  return at / len;
};

// The storefront is drawn in a 400 x 400 box (ground line at y=400) and scaled up.
const STORE = { x: 408, y: 710, s: 1.4 };
const DOOR_X = STORE.x + 135 * STORE.s; // centre of the door
const NAIL_Y = STORE.y + 196 * STORE.s;
const ROUTE = [[166, 968], [120, 1190], [300, 1262], [DOOR_X - 104, 1249]];
const WALL = "#1D3352", GLASS = "rgba(174,184,198,0.14)";
const ROUTE_D = `M ${ROUTE[0].join(" ")} C ${ROUTE[1].join(" ")}, ${ROUTE[2].join(" ")}, ${ROUTE[3].join(" ")}`;

const Storefront: React.FC = () => (
  <g transform={`translate(${STORE.x} ${STORE.y}) scale(${STORE.s})`} strokeLinejoin="round" strokeLinecap="round">
    <rect x="20" y="58" width="360" height="342" fill={WALL} stroke={B.mist} strokeWidth="4.5" />
    {/* fascia sign */}
    <rect x="44" y="96" width="312" height="48" rx="5" fill={B.navy} stroke={B.brassLt} strokeWidth="2.5" />
    <text x="200" y="128" textAnchor="middle" fontFamily={F.ui} fontWeight={700} fontSize="22" letterSpacing="2" fill={B.white}>EXAMPLE PLUMBING</text>
    {/* door with a glass pane */}
    <rect x="50" y="170" width="170" height="230" fill="#0A1524" stroke={B.mist} strokeWidth="4.5" />
    <rect x="68" y="188" width="134" height="150" fill={GLASS} stroke={B.mist} strokeWidth="3" />
    <rect x="196" y="356" width="9" height="26" rx="4.5" fill={B.brassLt} />
    {/* window */}
    <rect x="254" y="180" width="98" height="128" fill={GLASS} stroke={B.mist} strokeWidth="4.5" />
    <path d="M303 180 V308 M254 244 H352" fill="none" stroke={B.mist} strokeWidth="3" />
    <path d="M244 316 H362" fill="none" stroke={B.mist} strokeWidth="4.5" />
    {/* awning: striped canopy with a scalloped edge */}
    {Array.from({ length: 8 }, (_, k) => (
      <React.Fragment key={k}>
        <path d={`M${20 + k * 45} 8 H${20 + (k + 1) * 45} L${(k + 1) * 50} 58 H${k * 50} Z`} fill={k % 2 ? B.brassLt : B.brass} />
        <path d={`M${k * 50} 57 H${(k + 1) * 50} a25 17 0 0 1 -50 0 Z`} fill={k % 2 ? B.brassLt : B.brass} stroke={B.brassDk} strokeWidth="1.5" />
      </React.Fragment>
    ))}
    <path d="M20 8 H380 L400 58 H0 Z" fill="none" stroke={B.brassDk} strokeWidth="2.5" />
    {/* pavement */}
    <path d="M-62 400 H412" fill="none" stroke={B.mist} strokeWidth="4.5" />
  </g>
);

const Door: React.FC = () => {
  const f = useCurrentFrame();
  const { C: c } = useTL();
  const mins = ease(f, c.l7 + 20, c.l7 + 54, 0, 30, Easing.inOut(Easing.quad));
  const route = ease(f, c.l7 + 8, c.l7 + 56);
  const car = bez(route, ROUTE);
  const sign = useSpring(c.l8 + 2, { damping: 6, stiffness: 120, mass: 0.8 });
  const swing = (1 - sign) * 38;
  const sx = shake(f, c.l8 + 8, 12, 2);
  const pinIn = useSpring(c.l7 + 2, { damping: 11, stiffness: 180 });
  const size = 250;
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", left: PAD, top: 346, font: `italic 400 52px/1 ${F.label}`, color: B.white, whiteSpace: "nowrap" }}>
          So someone drives over at
        </div>
        <div style={{ position: "absolute", left: PAD - 8, top: 408, display: "flex", alignItems: "flex-start", font: `500 ${size}px/${size}px ${F.head}`,
          color: B.white, letterSpacing: "-0.02em", fontVariantNumeric: "lining-nums tabular-nums" }}>
          <span>5:</span><Roll value={mins / 10} size={size} /><Roll value={mins} size={size} />
          <span style={{ font: `italic 500 96px/1 ${F.head}`, color: B.brassLt, marginTop: size - 126, marginLeft: 18 }}>pm</span>
        </div>
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <Storefront />
          {/* the drive over: a dotted route from the pin to the door */}
          <mask id="route-so-far" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920">
            <path d={ROUTE_D} fill="none" stroke="#fff" strokeWidth={40} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcFrac(route, ROUTE)} />
          </mask>
          {route > 0 && <path d={ROUTE_D} fill="none" stroke={B.brassLt} strokeWidth={10} strokeLinecap="round" strokeDasharray="0.1 27" mask="url(#route-so-far)" />}
          <g transform={`translate(${ROUTE[0][0]} ${ROUTE[0][1] - 10}) scale(${pinIn * 1.9})`}>
            <path d="M0 0 C0 0 -22 -24 -22 -40 A22 22 0 0 1 22 -40 C22 -24 0 0 0 0 Z" fill={B.brass} stroke={B.brassLt} strokeWidth="2" />
            <circle cx="0" cy="-40" r="8" fill={B.navy} />
          </g>
          {route > 0 && route < 1 && <circle cx={car[0]} cy={car[1]} r={21} fill={B.white} stroke={B.brass} strokeWidth={8} />}
          <circle cx={DOOR_X} cy={NAIL_Y} r="8" fill={B.brassLt} />
        </svg>
        {sign > 0.01 && (
          <div style={{ position: "absolute", left: DOOR_X - 135, top: NAIL_Y + 78, width: 270, height: 108, borderRadius: 14, background: B.white,
            display: "flex", alignItems: "center", justifyContent: "center", font: `800 52px/1 ${F.ui}`, letterSpacing: "0.12em", color: B.navy,
            transformOrigin: "135px -78px", transform: `translateY(${(1 - Math.min(1, sign)) * -290}px) rotate(${swing * Math.cos(f / 3.2)}deg)`,
            boxShadow: "0 30px 50px -20px rgba(0,0,0,0.7)" }}>
            <svg width="270" height="90" viewBox="0 0 270 90" style={{ position: "absolute", left: 0, top: -80, overflow: "visible" }}>
              <path d="M 135 2 L 58 84 M 135 2 L 212 84" stroke={B.mist} strokeWidth={4} strokeLinecap="round" fill="none" />
            </svg>
            CLOSED
          </div>
        )}
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 1304 }}>
          <Head text={"And the door\nis *locked.*"} start={c.l8} size={96} stagger={2} />
        </div>
      </div>
    </Ground>
  );
};

// ---------- scene D: check all three ----------
const COLS = [470, 670, 870];
const ROWS = [860, 1030, 1200];
const ROW_LABEL = ["Hours", "Phone", "Address"];
const LINE_X = PAD + 262; // the connector starts clear of the widest label ("Address")

const Checklist: React.FC = () => {
  const f = useCurrentFrame();
  const { D: c } = useTL();
  const rows = [c.r0, c.r1, c.r2];
  const tickAt = (r: number, k: number) => rows[r] + 6 + k * 4;
  const ticks = ROWS.map((_, r) => COLS.map((__, k) => useSpring(tickAt(r, k), { damping: 11, stiffness: 210 })));
  const done = ticks.flat().filter((p) => p > 0.5).length;
  const pulse = 1 + 0.03 * Math.sin(Math.min(1, Math.max(0, (f - (tickAt(2, 2) + 6)) / 14)) * Math.PI);
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 346 }}>
        <Head text={"Check all\n*three* today."} start={c.l9 - 2} size={116} stagger={2} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pulse})`, transformOrigin: "540px 1000px" }}>
        {COLS.map((x, k) => {
          const p = PLATS[k];
          return (
            <div key={p} style={{ position: "absolute", left: x - 100, width: 200, top: 628, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <Glyph p={p} size={60} color={B.brassLt} sw={2.2} />
              <span style={{ font: `600 32px/1 ${F.ui}`, color: B.white }}>{SHORT[p]}</span>
            </div>
          );
        })}
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          {[775, 945, 1115, 1285].map((y, k) => (
            <path key={y} d={`M ${PAD} ${y} H ${960}`} stroke="rgba(207,174,116,0.26)" strokeWidth={2} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - ease(f, k * 2, 14 + k * 2)} />
          ))}
          {ROWS.map((y, r) => (
            <path key={y} d={`M ${LINE_X} ${y} H ${COLS[2]}`} stroke={B.brass} strokeWidth={4} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - ease(f, rows[r], rows[r] + 12)} opacity={0.75} />
          ))}
        </svg>
        {ROWS.map((y, r) => {
          const on = ease(f, rows[r], rows[r] + 8);
          return (
            <React.Fragment key={y}>
              <div style={{ position: "absolute", left: PAD, top: y - 44, font: `italic 500 64px/88px ${F.head}`,
                color: on > 0.5 ? B.white : B.mist, opacity: 0.6 + 0.4 * on, transform: `translateX(${on * 8}px)` }}>{ROW_LABEL[r]}</div>
              {COLS.map((x, k) => (
                <React.Fragment key={x}>
                  <div style={{ position: "absolute", left: x - 44, top: y - 44, width: 88, height: 88, borderRadius: 88, border: `3px solid rgba(207,174,116,0.5)`,
                    background: B.navy }} />
                  <div style={{ position: "absolute", left: x - 44, top: y - 44, width: 88, height: 88 }}>
                    <Tick p={ticks[r][k]} size={88} draw={ticks[r][k]} stroke={B.navy} />
                  </div>
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: PAD, top: 1316, display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ font: `500 104px/1 ${F.head}`, color: B.brassLt, minWidth: 56, textAlign: "right" }}>{done}</span>
          <span style={{ font: `italic 400 44px/1 ${F.label}`, color: B.white }}>of 9 checked</span>
        </div>
      </div>
    </Ground>
  );
};

// ---------- scene E: change one, change them all ----------
// All three listings start with the same closing time. The website's is tapped and changed on
// "Change one."; Google's and then Facebook's are tapped and changed on "Change them all.".
const E_Y = [606, 902, 1198];
const OLD = "5", NEW = "6";
const TAP_X = PAD + CARD_W - 124, TAP_DY = 156; // on the closing time

const TapRing: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame() - at;
  if (f < -5 || f > 16) return null;
  const down = ease(f, -5, 0, 0, 1, out3), up = ease(f, 3, 9);
  const ring = ease(f, 0, 15, 0, 1, out3);
  return (
    <>
      {f >= 0 && <div style={{ position: "absolute", left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: 230, border: `9px solid ${B.brass}`,
        opacity: 1 - ring, transform: `scale(${0.3 + 0.7 * ring})` }} />}
      <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 76, background: "rgba(176,141,87,0.5)",
        border: `5px solid ${B.brass}`, opacity: down * (1 - up), transform: `scale(${1.5 - 0.5 * down})` }} />
    </>
  );
};

const ChangeAll: React.FC = () => {
  const f = useCurrentFrame();
  const { E: c } = useTL();
  const taps = [c.tapW, c.tapG, c.tapF];
  const badges = taps.map((t) => useSpring(t + 9, { damping: 12, stiffness: 220 }));
  const ticks = [0, 1, 2].map((k) => useSpring(c.done + k * 3, { damping: 14, stiffness: 240 }));
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 340 }}>
        <Head text="Change *one.*" start={c.l13} size={112} stagger={3} />
        <Head text="Change them *all.*" start={c.l14} size={112} stagger={3} />
      </div>
      {PLATS.map((p, k) => {
        const t = taps[k];
        const swap = ease(f, t + 3, t + 12);
        const hl = ease(f, t - 3, t + 2) * (1 - ease(f, t + 14, t + 24));
        const press = ease(f, t - 1, t + 2) * (1 - ease(f, t + 2, t + 7));
        const flash = ease(f, t + 2, t + 8) * (1 - ease(f, t + 18, t + 30));
        return (
          <Listing key={p} p={p} top={E_Y[k]} time={<TimeSwap from={OLD} to={NEW} p={swap} size={144} />} hl={hl} press={press} flash={flash}
            badge={badges[k]} done={ticks[k]} />
        );
      })}
      {taps.map((t, k) => <TapRing key={k} at={t} x={TAP_X} y={E_Y[k] + TAP_DY} />)}
    </Ground>
  );
};

// ---------- scene F: the shared end card ----------
// The question starts rising 4 frames before it is spoken (t15), so its first word is already there
// when the wipe uncovers the headline and no frame of the wipe shows an empty card.
const End: React.FC = () => {
  const { F: c } = useTL();
  return <EndCard head={"Not sure\nyours *match?*"} c={{ t1: c.t15 - 4, t2: c.t16, t3: c.t17, url: c.url }} />;
};

// ---------- overlay: the shared "Check yours" strip ----------
// On from the first listing scene. It is drawn under the end card, so the wipe covers it.
const Strip: React.FC = () => {
  const f = useCurrentFrame();
  const s = useTL().scenes;
  const from = s[1].start, to = s[5].start;
  if (f >= to + T) return null;
  return <Hud show={ease(f, from, from + 10)} progress={interpolate(f, [from, to], [0, 1], clamp)} />;
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: HoursTL, voiced: boolean): Hit[] => {
  const [sA, sB, sC, sD, sE, sF] = tl.scenes.map((s) => s.start);
  const { A, B: b, C: c, D: d, E: e, F: fe } = tl;
  const list: Hit[] = [
    // hook: a hit on each flash card, then the three small cards land
    [sA + A.w0, "boom", 0.5], [sA + A.w0, "tick", 0.6], [sA + A.c1, "tick", 0.6], [sA + A.c1, "boom", 0.35],
    [sA + A.c2, "tick", 0.6], [sA + A.c2, "boom", 0.35], [sA + A.q, "boom", 0.3], [sA + A.q, "tick", 0.5],
    [sA + A.q + 2, "pop", 0.35], [sA + A.q + 5, "pop", 0.35], [sA + A.q + 8, "pop", 0.35],
    // listings: cards in, a tick as each one is picked out, a pop on each "not equal"
    [sB - 2, "whoosh", 0.55], [sB + 8, "pop", 0.3], [sB + 11, "pop", 0.3], [sB + 14, "pop", 0.3], [sB + b.l4 + 6, "tick", 0.4],
    [sB + b.l5 + 2, "tick", 0.4], [sB + b.l5 + 12, "pop", 0.45], [sB + b.l5 + 12, "tick", 0.5],
    [sB + b.l6 + 2, "tick", 0.4], [sB + b.l6 + 12, "pop", 0.45], [sB + b.l6 + 12, "tick", 0.5],
    // locked door: pin, the clock rolling, the sign dropping
    [sC - 2, "whoosh", 0.55], [sC + c.l7 + 2, "pop", 0.35],
    ...Array.from({ length: 16 }, (_, k): Hit => [sC + c.l7 + 22 + k * 2, "key", 0.16]),
    [sC + c.l8 + 6, "boom", 0.6], [sC + c.l8 + 8, "tap", 0.7],
    // checklist
    [sD - 2, "whoosh", 0.55],
    ...[d.r0, d.r1, d.r2].flatMap((r): Hit[] => [[sD + r, "whoosh", 0.18], ...[0, 1, 2].map((k): Hit => [sD + r + 6 + k * 4, "pop", 0.38])]),
    [sD + d.r2 + 18, "ding", 0.45],
    // change one, change them all: a tap, the time rolling over and the "Updated" pill, three times
    [sE - 2, "whoosh", 0.55],
    ...[e.tapW, e.tapG, e.tapF].flatMap((t): Hit[] => [[sE + t, "tap", 0.6], [sE + t + 4, "tick", 0.45], [sE + t + 9, "pop", 0.35]]),
    ...[0, 1, 2].map((k): Hit => [sE + e.done + k * 3, "pop", 0.4]), [sE + e.done + 9, "ding", 0.4],
    // end card: the question is spoken from the frame the mark lands, so the boom is kept under the
    // voice; the web address arrives 16 frames after "Send me a message." starts
    [sF - 22, "riser", 0.4], [sF + 8, "boom", 0.5], [sF + fe.t16 + 22, "pop", 0.4],
  ];
  return voiced ? list.map(([at, n, v]): Hit => [at, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: HoursVoice }> = ({ voice }) => {
  const tl = useTL();
  const d = tl.d;
  const duck = (f: number) => voice
    ? Math.max(0, ...tl.vo.map(([at, id]) => interpolate(f, [at - 5, at, at + d[id], at + d[id] + 10], [0, 1, 1, 0], clamp)))
    : 0;
  const music = (f: number) => interpolate(duck(f), [0, 1], [0.3, 0.11]) * interpolate(f, [0, 3, tl.total - 45, tl.total - 1], [0, 1, 1, 0], clamp);
  return (
    <>
      <Audio src={staticFile("music/bed.wav")} volume={music} />
      {hits(tl, !!voice).map(([at, name, vol], k) => (
        <Sequence key={k} from={at} durationInFrames={45} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
      ))}
      {voice && tl.vo.map(([at, id]) => (
        <Sequence key={`v${id}`} from={at} durationInFrames={d[id] + 2} layout="none">
          <Audio src={staticFile(`vo/hours-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

const SCENES = [Hook, Mismatch, Door, Checklist, ChangeAll, End];

export const hoursDuration = (voice?: HoursVoice) => hoursTimeline((voice && HOURS_VOICES[voice]) || HOURS_EST).total;

export const Hours: React.FC<{ voice?: HoursVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => hoursTimeline((voice && HOURS_VOICES[voice]) || HOURS_EST), [voice]);
  const scenes = tl.scenes.map((s, k) => {
    const S = SCENES[k];
    return (
      <Sequence key={s.name} name={s.name} from={s.start} durationInFrames={s.dur}>
        <SceneWrap id={String(k)} dur={s.dur} enter={s.enter} exit={s.exit}><S /></SceneWrap>
      </Sequence>
    );
  });
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        {scenes.slice(0, -1)}
        <Strip />
        {scenes[scenes.length - 1]}
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; below it,
// inside y 900 to 1560, the Reel's picture: three listings with three different closing times.
export const HoursCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"Do your\nhours *match?*"} />
    {PLATS.map((p, k) => (
      <div key={p} style={{ position: "absolute", left: PAD, top: 900 + k * 222, width: 1080 - 2 * PAD, height: 196, borderRadius: 36, background: B.white,
        boxShadow: "0 44px 80px -40px rgba(0,0,0,0.8)", display: "flex", alignItems: "center", color: B.ink }}>
        <div style={{ marginLeft: 36 }}><Glyph p={p} size={84} color={B.ink} sw={2.8} /></div>
        <div style={{ marginLeft: 24, font: `600 52px/1 ${F.ui}`, letterSpacing: "-0.01em" }}>{SHORT[p]}</div>
        <div style={{ position: "absolute", right: 40, top: 18 }}><Time v={CLOSES[p]} size={158} weight={600} /></div>
      </div>
    ))}
  </Ground>
);
