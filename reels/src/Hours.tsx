// "Check yours: do your hours match?" A teaching Reel on made-up demo screens.
// The business shown is "Example Plumbing", a placeholder, not a client.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Flip, Tick, clamp, ease, useSpring, shake, Tone } from "./brand";
import { CoverTitle } from "./brand";
import { hoursTimeline, HoursTL, HOURS_EST, T, Enter } from "./hoursTimeline";
import { HOURS_VOICES, HoursVoice } from "./hoursVo";

const TL = React.createContext<HoursTL>(hoursTimeline(HOURS_EST));
const useTL = () => React.useContext(TL);

// ---------- demo screens ----------
type Plat = "web" | "google" | "fb";
const PLAT: Record<Plat, string> = { web: "Your website", google: "Google profile", fb: "Facebook page" };
const SHORT: Record<Plat, string> = { web: "Website", google: "Google", fb: "Facebook" };

const Glyph: React.FC<{ p: Plat; size?: number; color?: string; draw?: number; sw?: number }> = ({ p, size = 40, color = B.muted, draw = 1, sw = 2.4 }) => {
  const st = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw };
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ overflow: "visible" }}>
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

// A white card for one place the hours are listed. `hl` draws the highlight box, `tick` the brass tick.
const HoursCard: React.FC<{
  p: Plat; value: React.ReactNode; hl?: number; tick?: number; compact?: boolean; style?: React.CSSProperties; chip?: number;
}> = ({ p, value, hl = 0, tick = 0, compact, style, chip = 0 }) => {
  const h = compact ? 190 : 250;
  const rowTop = compact ? 96 : 160;
  return (
    <div style={{ position: "absolute", width: 880, height: h, borderRadius: 30, background: B.white, color: B.ink,
      boxShadow: "0 50px 90px -40px rgba(0,0,0,0.75), 0 0 0 1px rgba(19,35,58,0.06)", fontFamily: F.ui, ...style }}>
      <div style={{ position: "absolute", left: 40, top: 30, display: "flex", alignItems: "center", gap: 14 }}>
        <Glyph p={p} size={34} />
        <span style={{ font: `600 22px/1 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", color: B.muted }}>{PLAT[p]}</span>
      </div>
      {chip > 0 && (
        <div style={{ position: "absolute", right: 36, top: 24, padding: "10px 18px", borderRadius: 999, background: B.brass, color: B.white,
          font: `700 18px/1 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", transform: `scale(${chip})` }}>Updated</div>
      )}
      {!compact && <div style={{ position: "absolute", left: 40, top: 82, font: `600 40px/1 ${F.ui}`, letterSpacing: "-0.01em" }}>Example Plumbing</div>}
      <div style={{ position: "absolute", left: 40, right: 40, top: rowTop, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ font: `400 32px/1 ${F.ui}`, color: B.muted }}>Mon – Fri</span>
        <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: -18, right: -18, top: -6, bottom: -6, borderRadius: 14, background: B.tint,
              border: `2.5px solid ${B.brass}`, opacity: Math.min(1, hl * 1.5), transform: `scale(${1.15 - 0.15 * hl})` }} />
            <span style={{ position: "relative", font: `600 38px/1.1 ${F.ui}`, color: B.ink }}>{value}</span>
          </span>
          {compact && <span style={{ width: 44, height: 44, marginLeft: 8 }}>{tick > 0 && <Tick p={tick} size={44} />}</span>}
        </span>
      </div>
    </div>
  );
};

// ---------- scene wrapper: whips, cuts and the wipe into the end card ----------
const SceneWrap: React.FC<{ id: string; dur: number; enter: Enter; exit: Enter; children: React.ReactNode }> = ({ id, dur, enter, exit, children }) => {
  const f = useCurrentFrame();
  let x = 0, blur = 0, scale = 1, clip: string | undefined;
  if (enter === "whip" && f < T) { const p = ease(f, 0, T); x = (1 - p) * 1080; blur = Math.sin(p * Math.PI) * 42; }
  if (exit === "whip" && f > dur - T) { const p = ease(f, dur - T, dur); x = -p * 1080; blur = Math.sin(p * Math.PI) * 42; }
  if (enter === "cut") scale = 1 + 0.08 * (1 - ease(f, 0, 9, 0, 1, Easing.out(Easing.cubic)));
  if (enter === "wipe" && f < T) clip = `inset(${(1 - ease(f, 0, T)) * 100}% 0 0 0)`;
  const fid = `mb-${id}`;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={fid} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} /></filter>
      </svg>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${scale})`, filter: blur > 0.5 ? `url(#${fid})` : undefined }}>
        {children}
      </AbsoluteFill>
      {enter === "wipe" && f < T + 2 && (
        <div style={{ position: "absolute", left: 0, right: 0, height: 26, background: B.brass, top: `${(1 - ease(f, 0, T)) * 1920 - 13}px` }} />
      )}
    </AbsoluteFill>
  );
};

// ---------- scene A: hook in flash cuts ----------
const Flash: React.FC<{ tone: Tone; glyph: Plat; word: string; size: number; dark?: boolean; at: number }> = ({ tone, glyph, word, size, dark, at }) => {
  const f = useCurrentFrame();
  const draw = ease(f, at, at + 14);
  const col = dark ? B.navy : B.white;
  return (
    <Ground tone={tone}>
      <div style={{ position: "absolute", left: PAD, top: 470, opacity: 0.95 }}>
        <Glyph p={glyph} size={200} color={dark ? B.navy : B.brassLt} draw={draw} sw={1.6} />
      </div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 760 }}>
        <Head slam text={word} start={at} size={size} color={col} accent={dark ? B.navy : B.brassLt} stagger={4} lineHeight={0.98} />
      </div>
    </Ground>
  );
};

const MiniCard: React.FC<{ p: Plat; hours: string; at: number; x: number; rot: number }> = ({ p, hours, at, x, rot }) => {
  const s = useSpring(at, { damping: 14, stiffness: 120 });
  const f = useCurrentFrame();
  const bob = Math.sin((f + x) / 16) * 6;
  return (
    <div style={{ position: "absolute", left: x - 135, top: 860 + (1 - s) * 900 + bob, width: 270, height: 400, borderRadius: 28, background: B.white,
      transform: `rotate(${rot * s + (1 - s) * rot * 3}deg)`, boxShadow: "0 50px 80px -30px rgba(0,0,0,0.7)", fontFamily: F.ui, color: B.ink }}>
      <div style={{ position: "absolute", left: 30, top: 34 }}><Glyph p={p} size={56} /></div>
      <div style={{ position: "absolute", left: 30, top: 116, font: `600 21px/1 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", color: B.muted }}>{SHORT[p]}</div>
      <div style={{ position: "absolute", left: 30, top: 170, font: `400 24px/1 ${F.ui}`, color: B.muted }}>Closes at</div>
      <div style={{ position: "absolute", left: 28, top: 206, font: `500 92px/1 ${F.head}`, letterSpacing: "-0.02em" }}>{hours}</div>
      <div style={{ position: "absolute", left: 30, bottom: 34, font: `italic 400 20px/1 ${F.label}`, color: B.brassDk }}>Example Plumbing</div>
    </div>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { A } = useTL();
  if (f < A.c1) return <Flash tone="navy" glyph="web" word="Your *website.*" size={168} at={A.w0} />;
  if (f < A.c2) return <Flash tone="white" glyph="google" word="Google." size={236} dark at={A.c1} />;
  if (f < A.q) return <Flash tone="brass" glyph="fb" word="Facebook." size={200} dark at={A.c2} />;
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 360 }}>
        <Head text="Do your hours *match?*" start={A.q} size={136} stagger={4} />
      </div>
      <MiniCard p="web" hours="5pm" at={A.q + 6} x={252} rot={-7} />
      <MiniCard p="fb" hours="4:30" at={A.q + 14} x={828} rot={7} />
      <MiniCard p="google" hours="6pm" at={A.q + 10} x={540} rot={0} />
    </Ground>
  );
};

// ---------- scene B: three places, three answers ----------
// The caption at the top changes with each voice line.
const Caption: React.FC<{ items: [number, string][]; top: number; size: number }> = ({ items, top, size }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([at, text], k) => {
        const next = items[k + 1]?.[0] ?? Infinity;
        if (f < at - 1 || f >= next + 8) return null;
        const out = Number.isFinite(next) ? ease(f, next, next + 8) : 0;
        return (
          <div key={k} style={{ position: "absolute", left: PAD, right: PAD, top, opacity: 1 - out, transform: `translateY(${-out * 40}px)` }}>
            <Head text={text} start={at} size={size} stagger={3} />
          </div>
        );
      })}
    </>
  );
};

const CARD_Y = [530, 810, 1090];
const VAL_X = 948, VAL_DY = 195;
const curve = (y1: number, y2: number, x = VAL_X) => `M ${x} ${y1} C ${x + 80} ${y1}, ${x + 80} ${y2}, ${x} ${y2}`;

const NotEqual: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 68, background: B.navy, border: `2.5px solid ${B.brassLt}`,
    display: "flex", alignItems: "center", justifyContent: "center", font: `500 52px/1 ${F.head}`, color: B.brassLt, transform: `scale(${p})`,
    boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
    <span style={{ transform: "translateY(-3px)" }}>≠</span>
  </div>
);

const Mismatch: React.FC = () => {
  const f = useCurrentFrame();
  const { B: c } = useTL();
  const cardIn = (k: number) => useSpring(4 + k * 5, { damping: 17, stiffness: 120 });
  const ins = [cardIn(0), cardIn(1), cardIn(2)];
  const hl = [ease(f, c.l4 + 10, c.l4 + 20), ease(f, c.l5 + 16, c.l5 + 26), ease(f, c.l6 + 16, c.l6 + 26)];
  const line1 = ease(f, c.l5 + 2, c.l5 + 18), line2 = ease(f, c.l6 + 2, c.l6 + 18);
  const ne1 = useSpring(c.l5 + 14, { damping: 10, stiffness: 200 }), ne2 = useSpring(c.l6 + 14, { damping: 10, stiffness: 200 });
  const cam = interpolate(f, [0, c.dur], [0, -24]);
  const ys = CARD_Y.map((y) => y + VAL_DY);
  const sx = shake(f, c.l5 + 14, 8, 1) + shake(f, c.l6 + 14, 8, 1);
  return (
    <Ground>
      <Caption top={340} size={92} items={[[c.l4, "Website: *5pm.*"], [c.l5, "Google: *6pm.*"], [c.l6, "Facebook: *last year's.*"]]} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${cam}px)` }}>
        <HoursCard p="web" value="8am – 5pm" hl={hl[0]} style={{ left: 100, top: CARD_Y[0], transform: `translateX(${(1 - ins[0]) * 1100}px) rotate(${(1 - ins[0]) * 8}deg)` }} />
        <HoursCard p="google" value="8am – 6pm" hl={hl[1]} style={{ left: 100, top: CARD_Y[1], transform: `translateX(${(1 - ins[1]) * 1100}px) rotate(${(1 - ins[1]) * 8}deg)` }} />
        <HoursCard p="fb" value="8am – 4:30pm" hl={hl[2]} style={{ left: 100, top: CARD_Y[2], transform: `translateX(${(1 - ins[2]) * 1100}px) rotate(${(1 - ins[2]) * 8}deg)` }} />
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={curve(ys[0], ys[1])} fill="none" stroke={B.brassLt} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line1} />
          <path d={curve(ys[1], ys[2])} fill="none" stroke={B.brassLt} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line2} />
        </svg>
        <NotEqual x={VAL_X + 68} y={(ys[0] + ys[1]) / 2} p={ne1} />
        <NotEqual x={VAL_X + 68} y={(ys[1] + ys[2]) / 2} p={ne2} />
      </div>
    </Ground>
  );
};

// ---------- scene C: the locked door ----------
const Roll: React.FC<{ value: number; size: number; reps?: number }> = ({ value, size, reps = 4 }) => {
  const digits = Array.from({ length: 10 * reps + 1 }, (_, k) => k % 10);
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", verticalAlign: "top" }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translateY(${-value * size}px)` }}>
        {digits.map((d, k) => <span key={k} style={{ height: size, lineHeight: `${size}px` }}>{d}</span>)}
      </span>
    </span>
  );
};

const bez = (t: number, p: number[][]) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
};
const ROUTE = [[150, 1170], [420, 1190], [330, 900], [690, 1130]];

const Door: React.FC = () => {
  const f = useCurrentFrame();
  const { C: c } = useTL();
  const mins = ease(f, c.l7 + 20, c.l7 + 54, 0, 30, Easing.inOut(Easing.quad));
  const route = ease(f, c.l7 + 8, c.l7 + 56);
  const car = bez(route, ROUTE);
  const store = ease(f, 6, 30);
  const sign = useSpring(c.l8 + 2, { damping: 6, stiffness: 120, mass: 0.8 });
  const swing = (1 - sign) * 38;
  const sx = shake(f, c.l8 + 8, 12, 2);
  const pinIn = useSpring(c.l7 + 4, { damping: 11, stiffness: 180 });
  const size = 280;
  const st = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1 };
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", left: PAD, top: 350, font: `italic 400 40px/1 ${F.label}`, color: B.mist, opacity: ease(f, c.l7, c.l7 + 10) }}>
          So someone drives over at
        </div>
        <div style={{ position: "absolute", left: PAD - 8, top: 430, display: "flex", alignItems: "flex-start", font: `500 ${size}px/${size}px ${F.head}`,
          color: B.white, letterSpacing: "-0.02em", fontVariantNumeric: "lining-nums tabular-nums", opacity: ease(f, c.l7 + 4, c.l7 + 14) }}>
          <span>5:</span><Roll value={mins / 10} size={size} /><Roll value={mins} size={size} />
          <span style={{ font: `italic 500 96px/1 ${F.head}`, color: B.brassLt, marginTop: 150, marginLeft: 18 }}>pm</span>
        </div>
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* storefront */}
          <g stroke={B.mist} strokeWidth={3}>
            <path d="M 640 1240 V 890 H 960 V 1240" {...st} strokeDashoffset={1 - store} />
            <path d="M 620 890 H 980 L 960 840 H 640 Z" {...st} stroke={B.brassLt} strokeDashoffset={1 - store} />
            <path d="M 700 1240 V 1000 H 840 V 1240" {...st} strokeDashoffset={1 - ease(f, 18, 40)} />
            <path d="M 870 950 H 935 V 1060 H 870 Z" {...st} strokeDashoffset={1 - ease(f, 24, 44)} />
            <path d="M 590 1240 H 1000" {...st} strokeDashoffset={1 - store} />
          </g>
          {/* route */}
          <path d={`M ${ROUTE[0][0]} ${ROUTE[0][1]} C ${ROUTE[1].join(" ")}, ${ROUTE[2].join(" ")}, ${ROUTE[3].join(" ")}`} fill="none"
            stroke={B.brassLt} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 16" opacity={route > 0 ? 0.9 : 0}
            style={{ clipPath: `inset(0 ${(1 - route) * 100}% 0 0)` }} />
          <g transform={`translate(${ROUTE[0][0]} ${ROUTE[0][1] - 8}) scale(${pinIn})`}>
            <path d="M0 0 C0 0 -22 -24 -22 -40 A22 22 0 0 1 22 -40 C22 -24 0 0 0 0 Z" fill={B.brass} />
            <circle cx="0" cy="-40" r="8" fill={B.navy} />
          </g>
          {route > 0 && route < 1 && <circle cx={car[0]} cy={car[1]} r={14} fill={B.white} stroke={B.brass} strokeWidth={5} />}
          <circle cx="770" cy="960" r="6" fill={B.brassLt} opacity={store} />
        </svg>
        {sign > 0.01 && (
          <div style={{ position: "absolute", left: 650, top: 1030, width: 240, height: 96, borderRadius: 12, background: B.white,
            display: "flex", alignItems: "center", justifyContent: "center", font: `800 46px/1 ${F.ui}`, letterSpacing: "0.12em", color: B.navy,
            transformOrigin: "120px -70px", transform: `translateY(${(1 - Math.min(1, sign)) * -260}px) rotate(${swing * Math.cos(f / 3.2)}deg)`,
            boxShadow: "0 30px 50px -20px rgba(0,0,0,0.7)" }}>
            <svg width="240" height="80" viewBox="0 0 240 80" style={{ position: "absolute", left: 0, top: -72, overflow: "visible" }}>
              <path d="M 120 2 L 52 76 M 120 2 L 188 76" stroke={B.mist} strokeWidth={2.5} fill="none" />
            </svg>
            CLOSED
          </div>
        )}
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 1290 }}>
          <Head text="The door is *locked.*" start={c.l8 + 6} size={104} stagger={3} />
        </div>
      </div>
    </Ground>
  );
};

// ---------- scene D: check all three ----------
const COLS = [480, 690, 900];
const ROWS = [750, 910, 1070];
const ROW_LABEL = ["Hours", "Phone", "Address"];

const Checklist: React.FC = () => {
  const f = useCurrentFrame();
  const { D: c } = useTL();
  const rows = [c.r0, c.r1, c.r2];
  const tickAt = (r: number, k: number) => rows[r] + 6 + k * 4;
  const ticks = ROWS.map((_, r) => COLS.map((__, k) => useSpring(tickAt(r, k), { damping: 11, stiffness: 210 })));
  const done = ticks.flat().filter((p) => p > 0.5).length;
  const head = useSpring(c.l9 + 12, { damping: 200 });
  const pulse = 1 + 0.03 * Math.sin(Math.min(1, Math.max(0, (f - (tickAt(2, 2) + 6)) / 14)) * Math.PI);
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 350 }}>
        <Head text="Check all *three.*" start={c.l9} size={124} stagger={4} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pulse})`, transformOrigin: "540px 900px" }}>
        {COLS.map((x, k) => {
          const p: Plat = (["web", "google", "fb"] as Plat[])[k];
          const s = ease(f, 8 + k * 4, 22 + k * 4);
          return (
            <div key={p} style={{ position: "absolute", left: x - 90, width: 180, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
              opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>
              <Glyph p={p} size={52} color={B.brassLt} draw={ease(f, 10 + k * 4, 30 + k * 4)} sw={2} />
              <span style={{ font: `600 21px/1 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", color: B.mist }}>{SHORT[p]}</span>
            </div>
          );
        })}
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          {[670, 830, 990, 1150].map((y, k) => (
            <path key={y} d={`M ${PAD} ${y} H ${1080 - PAD}`} stroke="rgba(207,174,116,0.22)" strokeWidth={1.5} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - ease(f, 4 + k * 4, 26 + k * 4)} />
          ))}
          {ROWS.map((y, r) => (
            <path key={y} d={`M ${PAD + 230} ${y} H ${1080 - PAD}`} stroke={B.brass} strokeWidth={3} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - ease(f, rows[r], rows[r] + 12)} opacity={0.7} />
          ))}
        </svg>
        {ROWS.map((y, r) => {
          const on = ease(f, rows[r], rows[r] + 8);
          return (
            <React.Fragment key={y}>
              <div style={{ position: "absolute", left: PAD, top: y - 40, font: `italic 500 66px/80px ${F.head}`,
                color: on > 0.5 ? B.white : B.mist, opacity: 0.55 + 0.45 * on, transform: `translateX(${on * 8}px)` }}>{ROW_LABEL[r]}</div>
              {COLS.map((x, k) => (
                <React.Fragment key={x}>
                  <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 80, border: `2px solid rgba(207,174,116,0.4)`,
                    background: B.navy, opacity: ease(f, 10, 24) }} />
                  <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80 }}>
                    <Tick p={ticks[r][k]} size={80} draw={ticks[r][k]} stroke={B.navy} />
                  </div>
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: PAD, top: 1196, display: "flex", alignItems: "baseline", gap: 18, opacity: head }}>
          <span style={{ font: `500 100px/1 ${F.head}`, color: B.brassLt, minWidth: 56, textAlign: "right" }}>{done}</span>
          <span style={{ font: `italic 400 42px/1 ${F.label}`, color: B.mist }}>of 9 checked</span>
        </div>
      </div>
    </Ground>
  );
};

// ---------- scene E: change one, change them all ----------
const E_Y = [650, 870, 1090];
const EDGE = 984;
const ChangeAll: React.FC = () => {
  const f = useCurrentFrame();
  const { E: c } = useTL();
  const chip = useSpring(c.l13 + 6, { damping: 11, stiffness: 200 });
  const hl0 = ease(f, c.l13 + 2, c.l13 + 12);
  const flow = ease(f, c.l14 + 2, c.l14 + 18, 0, 1, Easing.inOut(Easing.quad));
  const flipG = ease(f, c.l14 + 10, c.l14 + 18), flipF = ease(f, c.l14 + 16, c.l14 + 24);
  const ticks = [0, 1, 2].map((k) => useSpring(c.l14 + 20 + k * 4, { damping: 11, stiffness: 210 }));
  const vy = E_Y.map((y) => y + 128);
  const dot = (y1: number, y2: number, p: number) => {
    const t = Math.min(1, Math.max(0, p));
    return bez(t, [[EDGE, y1], [EDGE + 80, y1], [EDGE + 80, y2], [EDGE, y2]]);
  };
  const d1 = dot(vy[0], vy[1], flow * 1.6), d2 = dot(vy[0], vy[2], flow);
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 340 }}>
        <Head text="Change *one,*" start={c.l13} size={112} stagger={4} />
        <Head text="change them *all.*" start={c.l14} size={112} stagger={4} />
      </div>
      <HoursCard compact p="web" value="8am – 5pm" hl={hl0} chip={chip} tick={ticks[0]} style={{ left: 100, top: E_Y[0] }} />
      <HoursCard compact p="google" value={<Flip from="8am – 6pm" to="8am – 5pm" p={flipG} />} hl={flipG} tick={ticks[1]} style={{ left: 100, top: E_Y[1] }} />
      <HoursCard compact p="fb" value={<Flip from="8am – 4:30pm" to="8am – 5pm" p={flipF} />} hl={flipF} tick={ticks[2]} style={{ left: 100, top: E_Y[2] }} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={curve(vy[0], vy[1], EDGE)} fill="none" stroke={B.brassLt} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, flow * 1.6)} />
        <path d={curve(vy[0], vy[2], EDGE)} fill="none" stroke={B.brassLt} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - flow} />
        {flow > 0 && flow * 1.6 < 1 && <circle cx={d1[0]} cy={d1[1]} r={11} fill={B.white} />}
        {flow > 0 && flow < 1 && <circle cx={d2[0]} cy={d2[1]} r={11} fill={B.white} />}
      </svg>
    </Ground>
  );
};

// ---------- scene F: end card ----------
const End: React.FC = () => {
  const f = useCurrentFrame();
  const { F: c } = useTL();
  const m = useSpring(8, { damping: 11, stiffness: 160 });
  const rise = (a: number): React.CSSProperties => ({ display: "block", opacity: ease(f, a, a + 10), transform: `translateY(${(1 - ease(f, a, a + 14)) * 24}px)` });
  const under = ease(f, c.url + 6, c.url + 24), draw = ease(f, c.url - 4, c.url + 28), sq = ease(f, c.url + 24, c.url + 32);
  const sx = shake(f, 8, 10, 1.4);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", left: PAD, top: 330, width: 190, height: 190, borderRadius: 6, overflow: "hidden",
          transform: `scale(${m}) rotate(${(1 - m) * -12}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(207,174,116,0.35)" }}>
          <Img src={staticFile("mark-navy.svg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 600 }}>
          <Head text="Not sure yours *match?*" start={c.t15} size={124} stagger={4} />
          <div style={{ marginTop: 44, font: `400 60px/1.3 ${F.head}`, color: B.mist }}>
            <span style={rise(c.t16)}>Send me a message.</span>
            <span style={rise(c.t17)}>I'll take a look.</span>
          </div>
          <div style={{ marginTop: 56, display: "inline-block", position: "relative", font: `600 50px/1 ${F.ui}`, letterSpacing: "0.02em", color: B.brassLt,
            opacity: ease(f, c.url, c.url + 8) }}>
            decastroco.com
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -16, height: 3, background: B.brass, transform: `scaleX(${under})`, transformOrigin: "left" }} />
          </div>
          <div style={{ marginTop: 44, font: `italic 400 30px/1 ${F.label}`, color: B.mist, opacity: ease(f, c.url + 10, c.url + 22) }}>
            De Castro &amp; Co. · Northshore, Louisiana
          </div>
        </div>
        <svg viewBox="0 0 1080 200" style={{ position: "absolute", left: 0, top: 1320, width: 1080, height: 200 }}>
          <path d="M-10 150 C120 130 190 50 330 76 S520 170 660 100 S820 40 904 40 L986 40" pathLength={1} fill="none" stroke={B.white}
            strokeWidth={2.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.75} />
          <rect x={986} y={31} width={18} height={18} fill={B.brass} transform={`translate(995 40) scale(${sq}) translate(-995 -40)`} />
        </svg>
      </div>
    </Ground>
  );
};

// ---------- overlays: the "live screen" details ----------
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const tl = useTL();
  const s = tl.scenes;
  const from = s[1].start, to = s[5].start + 4;
  const show = ease(f, from, from + 10) * (1 - ease(f, to - 10, to));
  if (show <= 0) return null;
  const idx = Math.max(1, s.findIndex((x, k) => f >= x.start && (k === s.length - 1 || f < s[k + 1].start)));
  const step = String(Math.min(4, idx)).padStart(2, "0");
  const line = ease(f, from, from + 22);
  const prog = interpolate(f, [from, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: show, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: PAD, top: 262, display: "flex", alignItems: "center", gap: 14, font: `italic 400 30px/1 ${F.label}`, color: B.brassLt }}>
        <span style={{ width: 10, height: 10, background: B.brass }} />Check yours
      </div>
      <div style={{ position: "absolute", right: PAD, top: 268, font: `600 22px/1 ${F.ui}`, letterSpacing: "0.22em", color: B.mist }}>
        {step} / 04
      </div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 312, height: 1.5, background: "rgba(207,174,116,0.35)", transform: `scaleX(${line})`, transformOrigin: "left" }} />
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 1500, height: 4, borderRadius: 4, background: "rgba(207,174,116,0.16)" }}>
        <div style={{ height: "100%", width: `${prog * 100}%`, borderRadius: 4, background: B.brass }} />
      </div>
    </AbsoluteFill>
  );
};

// White flash on hard cuts.
const Flashes: React.FC = () => {
  const f = useCurrentFrame();
  const tl = useTL();
  const cuts = [tl.A.c1, tl.A.c2, tl.A.q, tl.scenes[4].start];
  const o = Math.max(0, ...cuts.map((c) => interpolate(f, [c, c + 4], [0.55, 0], clamp) * (f >= c ? 1 : 0)));
  return o > 0 ? <AbsoluteFill style={{ background: B.white, opacity: o, pointerEvents: "none" }} /> : null;
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: HoursTL, voiced: boolean): Hit[] => {
  const [sA, sB, sC, sD, sE, sF] = tl.scenes.map((s) => s.start);
  const { A, B: b, C: c, D: d, E: e, F: fe } = tl;
  const list: Hit[] = [
    [sA + A.w0, "boom", 0.5], [sA + A.w0, "tick", 0.6], [sA + A.c1, "tick", 0.6], [sA + A.c1, "boom", 0.35],
    [sA + A.c2, "tick", 0.6], [sA + A.c2, "boom", 0.35], [sA + A.q, "whoosh", 0.35],
    [sA + A.q + 8, "pop", 0.35], [sA + A.q + 12, "pop", 0.35], [sA + A.q + 16, "pop", 0.35],
    [sB - 2, "whoosh", 0.55], [sB + 6, "pop", 0.3], [sB + 11, "pop", 0.3], [sB + 16, "pop", 0.3], [sB + b.l4 + 10, "tick", 0.4],
    [sB + b.l5 + 2, "whoosh", 0.22], [sB + b.l5 + 14, "pop", 0.45], [sB + b.l5 + 14, "tick", 0.5],
    [sB + b.l6 + 2, "whoosh", 0.22], [sB + b.l6 + 14, "pop", 0.45], [sB + b.l6 + 14, "tick", 0.5],
    [sC - 2, "whoosh", 0.55], [sC + c.l7 + 4, "pop", 0.35],
    ...Array.from({ length: 16 }, (_, k): Hit => [sC + c.l7 + 22 + k * 2, "key", 0.16]),
    [sC + c.l8 + 6, "boom", 0.6], [sC + c.l8 + 8, "tap", 0.7],
    [sD - 2, "whoosh", 0.55],
    ...[d.r0, d.r1, d.r2].flatMap((r): Hit[] => [[sD + r, "whoosh", 0.18], ...[0, 1, 2].map((k): Hit => [sD + r + 6 + k * 4, "pop", 0.38])]),
    [sD + d.r2 + 18, "ding", 0.45],
    [sE, "boom", 0.5], [sE, "tick", 0.6], [sE + e.l13 + 6, "pop", 0.4], [sE + e.l14 + 2, "whoosh", 0.3],
    [sE + e.l14 + 10, "tick", 0.4], [sE + e.l14 + 16, "tick", 0.4],
    ...[0, 1, 2].map((k): Hit => [sE + e.l14 + 20 + k * 4, "pop", 0.4]), [sE + e.l14 + 30, "ding", 0.4],
    [sF - 22, "riser", 0.4], [sF + 8, "boom", 0.7], [sF + fe.url + 6, "pop", 0.4],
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
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        {tl.scenes.map((s, k) => {
          const S = SCENES[k];
          return (
            <Sequence key={s.name} name={s.name} from={s.start} durationInFrames={s.dur}>
              <SceneWrap id={String(k)} dur={s.dur} enter={s.enter} exit={s.exit}><S /></SceneWrap>
            </Sequence>
          );
        })}
        <Hud />
        <Flashes />
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560.
export const HoursCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"Do your hours\n*match?*"} />
  </Ground>
);
