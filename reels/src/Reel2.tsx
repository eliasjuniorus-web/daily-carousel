import React from "react";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
  Sequence, delayRender, continueRender, cancelRender,
} from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { VOICES, VoiceName } from "./vo";

const fontHandle = delayRender("Loading Geist");
Promise.all(
  [["Regular", "400"], ["Medium", "500"], ["SemiBold", "600"]].map(([n, w]) =>
    loadFont({ family: "Geist", url: staticFile(`Geist-${n}.woff2`), weight: w }),
  ),
).then(() => continueRender(fontHandle), (err) => cancelRender(err));

const C = {
  ground: "#F2EEE7", paper: "#FBFAF7", ink: "#1C1B19", brass: "#B08D57", brassInk: "#7F6334",
  muted: "#5E5A52", rule: "#D9D2C5", night: "#121110",
};
const PAD = 96;

// ---------- timing ----------
// Every scene length and cue comes from one timeline. With no voice it is the original cut.
// With a voice, scenes stretch so each line is heard on its own scene and the words hit on it.
const T = 14, CHIP = 30;
type Timeline = {
  hook: number; v: number[]; end: number; // v = frames each point is on screen before the next transition
  slams: number[]; wipe: number; now: number; // hook cues
  title: number; line1: number; line2: number; url: number; // end-card cues
  vo: [number, number][]; // [frame, line index] for each voice line
  pointStart: (i: number) => number; endStart: number; total: number;
};
const finish = (t: Omit<Timeline, "pointStart" | "endStart" | "total">): Timeline => {
  const pointStart = (i: number) => t.hook - T + t.v.slice(0, i).reduce((a, b) => a + b, 0);
  const endStart = pointStart(t.v.length);
  return { ...t, pointStart, endStart, total: endStart + t.end };
};
const ORIGINAL = finish({
  hook: 105, v: [94, 94, 94, 94, 94], end: 140, slams: [2, 16, 30], wipe: 48, now: 58,
  title: 14, line1: 34, line2: 34, url: 46, vo: [],
});
const POINT_LINES = [[2, 3], [4], [5], [6, 7], [8]];
const MIN_V = [86, 80, 94, 90, 86]; // frames each phone demo needs to play out

export const timeline = (voice?: VoiceName): Timeline => {
  if (!voice) return ORIGINAL;
  const { lines: d, slams } = VOICES[voice];
  const vo: [number, number][] = [];
  const s1 = 2, wipe = s1 + d[0] - 8, now = wipe + 10, s2 = wipe + 12;
  vo.push([s1, 0], [s2, 1]);
  const hookV = s2 + d[1] + 4;
  const v: number[] = [];
  let at = hookV;
  POINT_LINES.forEach((ids, i) => {
    let last = 0;
    ids.forEach((id, k) => {
      const off = k === 0 ? 8 : Math.max(CHIP + 4, last + 4);
      vo.push([at + off, id]);
      last = off + d[id];
    });
    v.push(Math.max(MIN_V[i], last + 6));
    at += v[i];
  });
  const s10 = 12, s11 = s10 + d[9] + 4, s12 = s11 + d[10] + 3, url = s12 + d[11] + 2;
  vo.push([at + s10, 9], [at + s11, 10], [at + s12, 11]);
  return finish({
    hook: hookV + T, v, end: url + 54, slams: slams.map((o) => s1 + o - 1), wipe, now,
    title: s10, line1: s11 - 2, line2: s12 - 2, url, vo,
  });
};
export const REEL2_DURATION = ORIGINAL.total;
const TL = React.createContext<Timeline>(ORIGINAL);
const useTL = () => React.useContext(TL);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

// ---------- texture and background ----------
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity }}>
      <svg width="1080" height="1920" viewBox="0 0 540 960" preserveAspectRatio="none">
        <filter id={`g${frame % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="540" height="960" filter={`url(#g${frame % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

const Grid: React.FC<{ color: string; drift?: number }> = ({ color, drift = 0.4 }) => {
  const frame = useCurrentFrame();
  const o = (frame * drift) % 90;
  return (
    <AbsoluteFill style={{
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      backgroundSize: "90px 90px", backgroundPosition: `${-o}px ${-o * 0.5}px`, opacity: 0.55,
      maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, black 30%, transparent 85%)",
    }} />
  );
};

const Glow: React.FC<{ color?: string }> = ({ color = "rgba(176,141,87,0.28)" }) => {
  const frame = useCurrentFrame();
  const x = 540 + Math.sin(frame / 40) * 220, y = 1100 + Math.cos(frame / 55) * 260;
  return <AbsoluteFill style={{ background: `radial-gradient(600px 600px at ${x}px ${y}px, ${color}, transparent 70%)` }} />;
};

const Stage: React.FC<{ dark?: boolean; children: React.ReactNode }> = ({ dark, children }) => (
  <AbsoluteFill style={{ backgroundColor: dark ? C.night : C.ground, fontFamily: "Geist, sans-serif", overflow: "hidden" }}>
    <Glow color={dark ? "rgba(176,141,87,0.18)" : undefined} />
    <Grid color={dark ? "#26241F" : "#E2DBCF"} />
    {children}
    <Grain opacity={dark ? 0.12 : 0.07} />
  </AbsoluteFill>
);

// ---------- type ----------
const Words: React.FC<{
  text: string; start: number; stagger?: number; hl?: number[]; hlColor?: string; style: React.CSSProperties; slam?: boolean;
}> = ({ text, start, stagger = 3, hl = [], hlColor = C.brass, style, slam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.24em", ...style }}>
      {text.split(" ").map((w, i) => {
        const f = frame - start - i * stagger;
        const p = spring({ frame: f, fps, config: slam ? { damping: 12, stiffness: 220 } : { damping: 200, stiffness: 170 } });
        const blur = interpolate(f, [0, 8], [10, 0], clamp);
        const isHl = hl.includes(i);
        const bar = ease(frame, start + 10 + i * stagger, start + 22 + i * stagger);
        return (
          <span key={i} style={{ display: "inline-block", overflow: slam ? "visible" : "hidden", paddingBottom: "0.1em", position: "relative" }}>
            {isHl && (
              <span style={{ position: "absolute", left: "-0.06em", right: "-0.06em", bottom: "0.16em", height: "0.3em",
                background: "rgba(176,141,87,0.28)", transform: `scaleX(${bar})`, transformOrigin: "left center" }} />
            )}
            <span style={{
              display: "inline-block", position: "relative", color: isHl ? hlColor : undefined, filter: `blur(${blur}px)`,
              transform: slam ? `scale(${1.5 - 0.5 * p})` : `translateY(${(1 - p) * 110}%)`, opacity: slam ? Math.min(1, p * 1.4) : 1,
            }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

// ---------- the phone and the sample site inside it ----------
const SW = 464, SH = 994;

const Skel: React.FC<{ w: number; y: number; x?: number; h?: number; c?: string }> = ({ w, y, x = 24, h = 12, c = "#E6E2DA" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h, background: c }} />
);

const MiniSite: React.FC<{ scroll?: number; form?: { name: string; email: string; msg: string; sent: number } }> = ({ scroll = 0, form }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 2100, transform: `translateY(${-scroll}px)`, background: "#FFFFFF", color: C.ink, fontFamily: "Geist" }}>
    <div style={{ position: "absolute", left: 24, top: 66, width: 34, height: 34, background: C.ink, borderRadius: 8 }} />
    <div style={{ position: "absolute", left: 70, top: 72, font: "600 22px/1 Geist", letterSpacing: "-0.02em" }}>Your Business</div>
    {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", right: 24, top: 74 + k * 9, width: 26, height: 3, background: C.ink, borderRadius: 2 }} />)}
    <div style={{ position: "absolute", left: 20, top: 130, width: 424, height: 300, borderRadius: 22, overflow: "hidden",
      background: "linear-gradient(160deg, #2A2824 0%, #5A4A33 55%, #B08D57 100%)" }}>
      <div style={{ position: "absolute", right: 60, top: 60, width: 86, height: 86, borderRadius: 86, background: "#E9D9B8", opacity: 0.9 }} />
      <svg viewBox="0 0 424 300" style={{ position: "absolute", inset: 0 }}>
        <path d="M0 230 C90 170 150 200 230 160 S360 120 424 170 L424 300 L0 300 Z" fill="#1C1B19" opacity="0.55" />
        <path d="M0 260 C110 220 200 250 300 215 S400 205 424 220 L424 300 L0 300 Z" fill="#1C1B19" opacity="0.85" />
      </svg>
    </div>
    <div style={{ position: "absolute", left: 24, top: 462, font: "600 46px/1.02 Geist", letterSpacing: "-0.035em" }}>Good work,<br />done right.</div>
    <div style={{ position: "absolute", left: 24, top: 578, font: "400 19px/1.4 Geist", color: C.muted }}>Local, family-run, easy to reach.</div>
    <div style={{ position: "absolute", left: 24, top: 640, width: 200, height: 64, borderRadius: 16, background: C.ink, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center", font: "600 21px/1 Geist", gap: 10 }}>
      <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
      Call us
    </div>
    <div style={{ position: "absolute", left: 236, top: 640, width: 204, height: 64, borderRadius: 16, border: `2px solid ${C.ink}`,
      display: "flex", alignItems: "center", justifyContent: "center", font: "600 21px/1 Geist", boxSizing: "border-box" }}>Book now</div>
    <div style={{ position: "absolute", left: 24, top: 772, font: "600 26px/1 Geist" }}>Services</div>
    {[820, 884, 948].map((y) => (
      <React.Fragment key={y}>
        <div style={{ position: "absolute", left: 24, top: y, width: 40, height: 40, borderRadius: 12, background: "#F1ECE3" }} />
        <Skel x={80} y={y + 6} w={220} h={12} c="#D8D2C7" />
        <Skel x={80} y={y + 26} w={300} h={9} />
      </React.Fragment>
    ))}
    <div style={{ position: "absolute", left: 20, top: 1020, width: 424, height: 186, borderRadius: 18, background: "#F7F4EE" }}>
      <div style={{ position: "absolute", left: 20, top: 18, font: "600 24px/1 Geist" }}>Hours</div>
      {[["Mon–Fri", "8am–5pm"], ["Saturday", "9am–1pm"], ["Sunday", "Closed"]].map(([d, h], k) => (
        <div key={d} style={{ position: "absolute", left: 20, right: 20, top: 62 + k * 38, display: "flex", justifyContent: "space-between", font: "400 19px/1 Geist" }}>
          <span style={{ color: C.muted }}>{d}</span><span style={{ fontWeight: 600 }}>{h}</span>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 24, top: 1262, font: "600 26px/1 Geist" }}>Get in touch</div>
    {[["Name", form?.name, 1306, 58], ["Email", form?.email, 1378, 58], ["Message", form?.msg, 1450, 110]].map(([label, val, y, h]) => (
      <div key={label as string} style={{ position: "absolute", left: 24, top: y as number, width: 416, height: h as number, borderRadius: 12,
        border: "1.5px solid #D9D3C8", boxSizing: "border-box", padding: "18px 16px", font: "400 19px/1.2 Geist", color: val ? C.ink : "#A9A397" }}>
        {(val as string) || label}
      </div>
    ))}
    <div style={{ position: "absolute", left: 24, top: 1580, width: 416, height: 64, borderRadius: 16,
      background: form && form.sent > 0 ? "#2F6B4F" : C.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      font: "600 21px/1 Geist", gap: 10, transform: `scale(${form ? 1 - 0.06 * Math.sin(Math.min(1, form.sent) * Math.PI) : 1})` }}>
      {form && form.sent > 0 ? "✓  Sent" : "Send"}
    </div>
    <div style={{ position: "absolute", left: 0, top: 1720, width: SW, height: 380, background: C.ink }}>
      <Skel x={24} y={40} w={160} h={12} c="#3A3833" />
      <Skel x={24} y={66} w={240} h={9} c="#2E2C28" />
    </div>
  </div>
);

const StatusBar: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 52, background: "#FFFFFF", font: "600 17px/1 Geist", color: C.ink, zIndex: 5 }}>
    <span style={{ position: "absolute", left: 34, top: 20 }}>9:41</span>
    <div style={{ position: "absolute", left: SW / 2 - 60, top: 12, width: 120, height: 32, borderRadius: 20, background: "#000" }} />
    <div style={{ position: "absolute", right: 30, top: 20, width: 26, height: 12, borderRadius: 3, border: `1.5px solid ${C.ink}` }}>
      <div style={{ position: "absolute", left: 1.5, top: 1.5, width: 17, height: 6, background: C.ink, borderRadius: 1 }} />
    </div>
  </div>
);

const Finger: React.FC<{ x: number; y: number; press: number; ripple: number; show: number }> = ({ x, y, press, ripple, show }) => (
  <>
    {ripple > 0 && ripple < 1 && (
      <div style={{ position: "absolute", left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 120, zIndex: 9,
        border: `3px solid ${C.brass}`, transform: `scale(${0.4 + ripple * 1.2})`, opacity: 1 - ripple }} />
    )}
    <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 68, zIndex: 10, opacity: show,
      background: "rgba(255,255,255,0.55)", border: "3px solid rgba(28,27,25,0.55)", boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
      transform: `scale(${1 - 0.18 * press})` }} />
  </>
);

const Phone: React.FC<{ children: React.ReactNode; x: number; y: number; s: number; ry: number; rx: number; rz?: number }> = ({ children, x, y, s, ry, rx, rz = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 500, height: 1030, perspective: 2400 }}>
    <div style={{
      width: 500, height: 1030, borderRadius: 72, background: "linear-gradient(145deg, #2B2A27, #0E0D0C)", padding: 18, boxSizing: "border-box",
      transform: `scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, transformOrigin: "50% 40%",
      boxShadow: "0 80px 120px -30px rgba(28,27,25,0.55), 0 30px 50px -20px rgba(28,27,25,0.35), inset 0 0 0 2px #3C3A35",
    }}>
      <div style={{ position: "relative", width: SW, height: SH, borderRadius: 54, overflow: "hidden", background: "#fff" }}>
        {children}
        <StatusBar />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.18) 0%, transparent 32%)", zIndex: 20, pointerEvents: "none" }} />
      </div>
    </div>
  </div>
);

// ---------- scenes ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTL();
  const shake = (at: number) => { const d = frame - at; return d >= 0 && d < 8 ? Math.sin(d * 2.7) * (8 - d) * 1.6 : 0; };
  const sx = tl.slams.reduce((a, at) => a + shake(at), 0);
  const wipeY = ease(frame, tl.wipe, tl.wipe + 14, 1920, -1920, Easing.inOut(Easing.quad));
  const light = frame >= tl.wipe + 7;
  const rise = spring({ frame: frame - tl.now, fps, config: { damping: 15, stiffness: 90 } });
  const sway = Math.sin(frame / 18) * 2;
  return (
    <AbsoluteFill>
      {!light ? (
        <Stage dark>
          <div style={{ position: "absolute", left: PAD, right: PAD, top: 640, transform: `translateX(${sx}px)` }}>
            <Words slam text="Your website" start={tl.slams[0]} stagger={0} style={{ font: "600 150px/1.0 Geist", letterSpacing: "-0.05em", color: C.ground }} />
            <Words slam text="looks fine" start={tl.slams[1]} stagger={0} style={{ font: "600 150px/1.0 Geist", letterSpacing: "-0.05em", color: C.ground }} />
            <Words slam text="on a laptop." start={tl.slams[2]} stagger={0} style={{ font: "600 150px/1.0 Geist", letterSpacing: "-0.05em", color: C.brass }} />
          </div>
        </Stage>
      ) : (
        <Stage>
          <div style={{ position: "absolute", left: PAD, right: PAD, top: 210, color: C.ink }}>
            <Words text="Now open it" start={tl.now} hl={[]} style={{ font: "600 118px/1.0 Geist", letterSpacing: "-0.05em" }} />
            <Words text="on your phone." start={tl.now + 6} hl={[2]} style={{ font: "600 118px/1.0 Geist", letterSpacing: "-0.05em" }} />
          </div>
          <Phone x={290} y={560 + (1 - rise) * 1300} s={0.95} ry={-14 + sway} rx={8 + (1 - rise) * 40} rz={(1 - rise) * -8}>
            <MiniSite />
          </Phone>
        </Stage>
      )}
      <AbsoluteFill style={{ background: C.brass, transform: `translateY(${wipeY}px)` }} />
    </AbsoluteFill>
  );
};

type P = { title: string; hl: number[]; body: string };
const POINTS: P[] = [
  { title: "Tap your phone number.", hl: [3], body: "It should start a call in one tap." },
  { title: "Read it without zooming.", hl: [3], body: "If you have to pinch, the text is too small." },
  { title: "Find the main button.", hl: [3], body: "Call, book or contact should be easy to spot." },
  { title: "Send yourself the form.", hl: [3], body: "Make sure the message actually arrives." },
  { title: "Check your hours.", hl: [2], body: "They should match your Google listing." },
];

const Progress: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [0, useTL().v[index]], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 150, display: "flex", gap: 10 }}>
      {POINTS.map((_, i) => (
        <div key={i} style={{ flex: 1, height: 6, borderRadius: 6, background: "rgba(28,27,25,0.12)", overflow: "hidden" }}>
          <div style={{ height: "100%", background: C.ink, width: `${i < index ? 100 : i === index ? fill * 100 : 0}%` }} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ text: string; start: number; y: number }> = ({ text, start, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: 60, top: y, maxWidth: 560, padding: "26px 32px", borderRadius: 26, background: C.ink, color: C.ground,
      font: "500 38px/1.3 Geist", letterSpacing: "-0.01em", boxShadow: "0 30px 60px -20px rgba(28,27,25,0.5)", zIndex: 30,
      transform: `translateX(${(1 - p) * -700}px) rotate(${(1 - p) * -6}deg)`, textWrap: "balance" } as React.CSSProperties}>
      <span style={{ display: "inline-block", width: 14, height: 14, background: C.brass, marginRight: 16, verticalAlign: "middle", transform: "translateY(-3px)" }} />
      {text}
    </div>
  );
};

// What happens on the phone screen in each point.
const Screen: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ripple = (at: number) => interpolate(f, [at, at + 16], [0, 1], clamp);
  const press = (at: number) => interpolate(f, [at - 3, at, at + 5], [0, 1, 0], clamp);
  if (i === 0) {
    const fx = ease(f, 10, 36, 330, 124), fy = ease(f, 10, 36, 900, 672);
    const sheet = spring({ frame: f - 46, fps, config: { damping: 18, stiffness: 150 } });
    const call = interpolate(f, [70, 76, 84], [0, 1, 0], clamp);
    return (
      <>
        <MiniSite />
        <AbsoluteFill style={{ background: `rgba(0,0,0,${0.35 * sheet})`, zIndex: 6 }} />
        <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, height: 250, borderRadius: 30, background: "#fff", zIndex: 7,
          transform: `translateY(${(1 - sheet) * 300}px)`, boxShadow: "0 -10px 40px rgba(0,0,0,0.2)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", font: "500 18px/1 Geist", color: C.muted }}>Call</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 64, textAlign: "center", font: "600 30px/1 Geist", color: C.ink }}>Your Business</div>
          <div style={{ position: "absolute", left: 24, top: 140, width: 196, height: 66, borderRadius: 18, background: "#EEEAE3", display: "flex", alignItems: "center", justifyContent: "center", font: "600 22px/1 Geist" }}>Cancel</div>
          <div style={{ position: "absolute", right: 24, top: 140, width: 196, height: 66, borderRadius: 18, background: "#2F6B4F", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: "600 22px/1 Geist", transform: `scale(${1 + 0.06 * call})` }}>Call</div>
        </div>
        <Finger x={fx} y={fy} press={press(40)} ripple={ripple(40)} show={ease(f, 4, 10) * (1 - ease(f, 56, 62))} />
      </>
    );
  }
  if (i === 1) {
    const z = ease(f, 26, 62, 0.46, 1, Easing.inOut(Easing.cubic));
    const spread = ease(f, 26, 62, 26, 150);
    const show = ease(f, 14, 22) * (1 - ease(f, 66, 74));
    const cx = SW / 2, cy = 520;
    return (
      <>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: `${cx}px 300px` }}>
          <MiniSite />
        </div>
        <Finger x={cx - spread} y={cy + spread * 0.9} press={0} ripple={0} show={show} />
        <Finger x={cx + spread} y={cy - spread * 0.9} press={0} ripple={0} show={show} />
      </>
    );
  }
  if (i === 2) {
    const scroll = ease(f, 8, 40, 0, 720, Easing.out(Easing.cubic));
    const bar = spring({ frame: f - 42, fps, config: { damping: 15, stiffness: 160 } });
    const ring = (f - 50) / 22;
    const fx = ease(f, 56, 72, 360, 240), fy = ease(f, 56, 72, 700, 922);
    return (
      <>
        <MiniSite scroll={scroll} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 118, background: "rgba(255,255,255,0.96)", zIndex: 6,
          borderTop: "1px solid #E6E2DA", transform: `translateY(${(1 - bar) * 140}px)` }}>
          <div style={{ position: "absolute", left: 24, right: 24, top: 22, height: 66, borderRadius: 18, background: C.ink, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center", font: "600 23px/1 Geist", transform: `scale(${1 - 0.05 * press(76)})` }}>Book now</div>
          {ring > 0 && [0, 0.5].map((o) => {
            const r = (ring + o) % 1;
            return f < 92 ? (
              <div key={o} style={{ position: "absolute", left: 24, right: 24, top: 22, height: 66, borderRadius: 18, border: `3px solid ${C.brass}`,
                transform: `scale(${1 + r * 0.14}, ${1 + r * 0.5})`, opacity: 1 - r }} />
            ) : null;
          })}
        </div>
        <Finger x={fx} y={fy} press={press(76)} ripple={ripple(76)} show={ease(f, 52, 58) * (1 - ease(f, 92, 98))} />
      </>
    );
  }
  if (i === 3) {
    const scroll = ease(f, 0, 16, 820, 1100, Easing.out(Easing.cubic));
    const type = (s: string, a: number) => s.slice(0, Math.max(0, Math.floor(f - a)));
    const name = type("Test", 14), email = type("you@yourbusiness.com", 19), msg = type("Checking the form works.", 30);
    const sent = interpolate(f, [60, 64], [0, 1], clamp);
    const fx = ease(f, 46, 58, 360, 232), fy = ease(f, 46, 58, 700, 512);
    const note = spring({ frame: f - 68, fps, config: { damping: 15, stiffness: 160 } });
    return (
      <>
        <MiniSite scroll={scroll} form={{ name, email, msg, sent }} />
        <Finger x={fx} y={fy} press={press(60)} ripple={ripple(60)} show={ease(f, 42, 48) * (1 - ease(f, 68, 74))} />
        <div style={{ position: "absolute", left: 14, right: 14, top: 58, height: 96, borderRadius: 26, background: "rgba(245,243,238,0.97)", zIndex: 8,
          boxShadow: "0 14px 40px rgba(0,0,0,0.22)", transform: `translateY(${(1 - note) * -180}px)` }}>
          <div style={{ position: "absolute", left: 18, top: 22, width: 52, height: 52, borderRadius: 14, background: C.brass, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="28" height="28" viewBox="0 0 24 24"><path fill="none" stroke="#fff" strokeWidth="2.2" d="M3 6h18v12H3z M3 7l9 6 9-6" /></svg>
          </div>
          <div style={{ position: "absolute", left: 86, top: 24, font: "600 19px/1 Geist", color: C.ink }}>New message</div>
          <div style={{ position: "absolute", left: 86, top: 52, font: "400 17px/1 Geist", color: C.muted }}>From your website: “Checking the form…”</div>
          <div style={{ position: "absolute", right: 22, top: 24, font: "400 15px/1 Geist", color: "#9A9488" }}>now</div>
        </div>
      </>
    );
  }
  // i === 4
  const scroll = ease(f, 0, 22, 300, 880, Easing.out(Easing.cubic));
  const box = ease(f, 22, 34);
  const tick = spring({ frame: f - 62, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <>
      <MiniSite scroll={scroll} />
      <div style={{ position: "absolute", left: 14, top: 1012 - scroll + 0, width: 436, height: 202, borderRadius: 22, border: `3px solid ${C.brass}`,
        zIndex: 6, opacity: box, transform: `scale(${1.08 - 0.08 * box})` }} />
      <div style={{ position: "absolute", left: 392, top: 1020 - scroll + 12, width: 44, height: 44, borderRadius: 44, background: "#2F6B4F", zIndex: 7,
        color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", font: "700 24px/1 Geist", transform: `scale(${tick})` }}>✓</div>
    </>
  );
};

const ListingCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 38, fps, config: { damping: 14, stiffness: 120 } });
  const tick = spring({ frame: f - 66, fps, config: { damping: 10, stiffness: 200 } });
  const line = ease(f, 52, 64);
  return (
    <>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, zIndex: 25 }}>
        <path d="M 596 965 C 640 965 610 1100 648 1110" fill="none" stroke={C.brass} strokeWidth={4} strokeDasharray="10 10"
          pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - line } as React.CSSProperties} />
      </svg>
      <div style={{ position: "absolute", left: 640, top: 1000, width: 380, height: 230, borderRadius: 28, background: "#fff", zIndex: 26,
        boxShadow: "0 40px 80px -20px rgba(28,27,25,0.45)", transform: `translateX(${(1 - p) * 600}px) rotate(${(1 - p) * 10 + 3}deg)` }}>
        <div style={{ position: "absolute", left: 28, top: 30, font: "500 22px/1 Geist", color: C.muted }}>Your Google listing</div>
        <div style={{ position: "absolute", left: 28, top: 72, font: "600 34px/1.1 Geist", color: C.ink, letterSpacing: "-0.02em" }}>Mon–Fri<br />8am–5pm</div>
        <div style={{ position: "absolute", left: 28, top: 168, font: "400 20px/1 Geist", color: C.muted }}>Saturday 9am–1pm</div>
        <div style={{ position: "absolute", right: 24, top: 24, width: 50, height: 50, borderRadius: 50, background: "#2F6B4F", color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", font: "700 26px/1 Geist", transform: `scale(${tick})` }}>✓</div>
      </div>
    </>
  );
};

const Point: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = POINTS[i];
  const n = spring({ frame: frame - 2, fps, config: { damping: 13, stiffness: 150 } });
  const sway = Math.sin((frame + i * 30) / 20) * 3;
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const px = i === 4 ? 160 : 330;
  const big = String(i + 1).padStart(2, "0");
  return (
    <Stage>
      <div style={{ position: "absolute", right: -40, top: 60, font: "600 760px/1 Geist", letterSpacing: "-0.06em", color: "transparent",
        WebkitTextStroke: `3px ${C.rule}`, transform: `translateX(${-frame * 0.7}px)`, opacity: 0.9 } as React.CSSProperties}>{big}</div>
      <Progress index={i} />
      <div style={{ position: "absolute", left: PAD, top: 196, display: "flex", alignItems: "center", gap: 16, font: "500 26px/1 Geist",
        letterSpacing: "0.16em", textTransform: "uppercase", color: C.muted }}>
        <span style={{ width: 12, height: 12, background: C.brass }} />Check from your phone
      </div>
      <div style={{ position: "absolute", left: PAD, top: 250, font: "600 170px/1 Geist", letterSpacing: "-0.06em", color: C.brass,
        transform: `translateY(${(1 - n) * 60}px) scale(${0.8 + 0.2 * n})`, transformOrigin: "left bottom", opacity: Math.min(1, n * 1.6) }}>{big}</div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 440, color: C.ink }}>
        <Words text={p.title} start={6} hl={p.hl} style={{ font: "600 100px/1.0 Geist", letterSpacing: "-0.05em" }} />
      </div>
      <Phone x={px} y={700 + (1 - enter) * 200} s={0.9} ry={(i === 4 ? 10 : -12) + sway} rx={6} rz={i === 4 ? -2 : 1}>
        <Screen i={i} />
      </Phone>
      {i === 4 && <ListingCard />}
      <Chip text={p.body} start={30} y={i === 4 ? 1330 : 1270} />
    </Stage>
  );
};

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = spring({ frame: frame - 6, fps, config: { damping: 11, stiffness: 160 } });
  const shake = (() => { const d = frame - 6; return d >= 0 && d < 10 ? Math.sin(d * 2.5) * (10 - d) * 1.4 : 0; })();
  const { title, line1, line2, url } = useTL();
  const under = ease(frame, url + 6, url + 24);
  const draw = ease(frame, url - 6, url + 24);
  const sq = ease(frame, url + 20, url + 28);
  const rise = (a: number): React.CSSProperties => ({
    display: "block", opacity: ease(frame, a, a + 10), transform: `translateY(${(1 - ease(frame, a, a + 14)) * 24}px)`,
  });
  return (
    <Stage dark>
      <div style={{ transform: `translate(${shake}px, ${shake * 0.4}px)`, position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", left: PAD, top: 330, width: 240, height: 240, outline: "1px solid #3A3833",
          transform: `scale(${m}) rotate(${(1 - m) * -12}deg)`, transformOrigin: "50% 50%", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
          <Img src={staticFile("icon.svg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 660, color: C.ground }}>
          <Words text="Not sure where your site stands?" start={title} hl={[4]} style={{ font: "600 120px/1.0 Geist", letterSpacing: "-0.05em" }} />
          <div style={{ marginTop: 56, font: "400 56px/1.35 Geist", color: "#C9C2B6" }}>
            <span style={rise(line1)}>Send me a message.</span>
            <span style={rise(line2)}>I'll take a look.</span>
          </div>
          <div style={{ marginTop: 70, display: "inline-block", position: "relative", font: "600 54px/1 Geist", letterSpacing: "0.01em", color: C.brass,
            opacity: ease(frame, url, url + 8) }}>
            stonesbyelias.com
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -16, height: 4, background: C.brass, transform: `scaleX(${under})`, transformOrigin: "left" }} />
          </div>
        </div>
        <svg viewBox="0 0 1080 240" style={{ position: "absolute", left: 0, top: 1440, width: 1080, height: 240 }}>
          <path d="M-10 170 C120 150 190 70 330 96 S520 190 660 120 S820 60 904 60 L986 60" pathLength={1} fill="none" stroke={C.ground}
            strokeWidth={2.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.8} />
          <rect x={986} y={51} width={18} height={18} fill={C.brass} transform={`translate(995 60) scale(${sq}) translate(-995 -60)`} />
        </svg>
      </div>
    </Stage>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: Timeline): Hit[] => {
  const ps = tl.pointStart, E = tl.endStart, voiced = tl.vo.length > 0;
  const list: Hit[] = [
    [tl.slams[0], "tick", 0.55], [tl.slams[1], "tick", 0.55], [tl.slams[2], "tick", 0.6], [tl.slams[2], "boom", 0.55],
    [tl.wipe - 2, "whoosh", 0.6], [tl.now + 22, "pop", 0.45],
    ...[0, 1, 2, 3, 4].map((i): Hit => [ps(i) - 2, "whoosh", 0.5]),
    [ps(0) + 40, "tap", 0.8], [ps(0) + 48, "pop", 0.45],
    [ps(1) + 26, "whoosh", 0.25], [ps(1) + 62, "pop", 0.45],
    [ps(2) + 8, "whoosh", 0.3], [ps(2) + 44, "pop", 0.45], [ps(2) + 76, "tap", 0.8],
    ...Array.from({ length: 22 }, (_, k): Hit => [ps(3) + 14 + k * 2, "key", voiced ? 0.2 : 0.3]),
    [ps(3) + 60, "tap", 0.8], [ps(3) + 68, "ding", 0.5],
    [ps(4) + 24, "tick", 0.4], [ps(4) + 40, "whoosh", 0.4], [ps(4) + 64, "pop", 0.5], [ps(4) + 68, "pop", 0.4],
    [E - 28, "riser", 0.45], [E + 6, "boom", 0.8], [E + tl.url + 6, "pop", 0.4],
  ];
  return voiced ? list.map(([at, n, vol]): Hit => [at, n, vol * 0.8]) : list; // a little lower under a voice
};

const Sfx: React.FC = () => (
  <>
    {hits(useTL()).map(([at, name, vol], k) => (
      <Sequence key={k} from={at} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </>
);

// Voice lines on their scenes, and the music bed turned down while the voice talks.
const Voice: React.FC<{ voice: VoiceName }> = ({ voice }) => {
  const tl = useTL();
  const d = VOICES[voice].lines;
  const duck = (f: number) =>
    Math.max(0, ...tl.vo.map(([at, id]) => interpolate(f, [at - 5, at, at + d[id], at + d[id] + 10], [0, 1, 1, 0], clamp)));
  const music = (f: number) =>
    interpolate(duck(f), [0, 1], [0.3, 0.11]) * interpolate(f, [0, 3, tl.total - 45, tl.total - 1], [0, 1, 1, 0], clamp);
  return (
    <>
      <Audio src={staticFile("music/bed.wav")} volume={music} />
      {tl.vo.map(([at, id]) => (
        <Sequence key={id} from={at} durationInFrames={d[id] + 2} layout="none">
          <Audio src={staticFile(`vo/${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

// The end card wipes up from the bottom over point 5, like wipe({ direction: "from-bottom" }) with an
// eased linear timing. It is drawn here rather than as a TransitionSeries transition: scene 5 comes in
// with motion blur, which renders it through a canvas, and clipping that canvas for the wipe left some
// frames black when rendering.
const WipeUp: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const p = ease(useCurrentFrame(), 0, T) * 100;
  return (
    <AbsoluteFill style={{ clipPath: `polygon(0% 100%, 100% 100%, 100% ${100 - p}%, 0% ${100 - p}%)` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Reel2: React.FC<{ voice?: VoiceName }> = ({ voice }) => {
  const tl = React.useMemo(() => timeline(voice), [voice]);
  const whip = springTiming({ config: { damping: 200 }, durationInFrames: T });
  const blur = { shutterAngle: 180, samples: 8 };
  return (
    <TL.Provider value={tl}>
    <AbsoluteFill>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={tl.hook}><Hook /></TransitionSeries.Sequence>
        {POINTS.flatMap((_, i) => [
          <TransitionSeries.Transition key={`t${i}`} presentation={slide({ direction: "from-right" })} timing={whip} motionBlur={blur} />,
          <TransitionSeries.Sequence key={`p${i}`} name={`Point ${i + 1}`} durationInFrames={tl.v[i] + T}><Point i={i} /></TransitionSeries.Sequence>,
        ])}
      </TransitionSeries>
      <Sequence name="End" from={tl.endStart} durationInFrames={tl.end}><WipeUp><End /></WipeUp></Sequence>
      <Sfx />
      {voice && <Voice voice={voice} />}
    </AbsoluteFill>
    </TL.Provider>
  );
};
