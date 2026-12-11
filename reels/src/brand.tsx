// The look every Reel shares: navy grounds, brass accents, Baskervville headlines,
// Libre Baskerville italic labels and Libre Franklin for screens and small text.
import React from "react";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
  delayRender, continueRender, cancelRender,
} from "remotion";

const fontHandle = delayRender("Loading brand fonts");
Promise.all([
  loadFont({ family: "Baskervville", url: staticFile("fonts/baskervville-latin-wght-normal.woff2"), weight: "400 700", style: "normal" }),
  loadFont({ family: "Baskervville", url: staticFile("fonts/baskervville-latin-wght-italic.woff2"), weight: "400 700", style: "italic" }),
  loadFont({ family: "Libre Baskerville", url: staticFile("fonts/libre-baskerville-latin-400-italic.woff2"), weight: "400", style: "italic" }),
  loadFont({ family: "Libre Franklin", url: staticFile("fonts/libre-franklin-latin-wght-normal.woff2"), weight: "100 900", style: "normal" }),
]).then(() => continueRender(fontHandle), (err) => cancelRender(err));

export const B = {
  navy: "#0F1D30", ink: "#13233A", brass: "#B08D57", brassLt: "#CFAE74", brassDk: "#8A6A35", white: "#FCFDFE",
  tint: "rgba(19,35,58,0.05)", mist: "#AEB8C6", muted: "#5D6B7E", rule: "#E3E8EF",
};
export const F = { head: "Baskervville, serif", label: "'Libre Baskerville', serif", ui: "'Libre Franklin', sans-serif" };
export const PAD = 96;
// Instagram covers the top 250 px and the bottom 400 px; no text goes there.
export const SAFE_TOP = 250, SAFE_BOTTOM = 1520;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
export const useSpring = (at: number, config: { damping?: number; stiffness?: number; mass?: number } = { damping: 16, stiffness: 140 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};
// A short decaying shake that starts at `at`.
export const shake = (frame: number, at: number, len = 10, amp = 1.5) => {
  const d = frame - at;
  return d >= 0 && d < len ? Math.sin(d * 2.6) * (len - d) * amp : 0;
};

// ---------- ground ----------
const Grain: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  const id = `grain${frame % 6}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width="1080" height="1920" viewBox="0 0 540 960" preserveAspectRatio="none">
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="540" height="960" filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

export type Tone = "navy" | "white" | "brass";
const TONES: Record<Tone, { bg: string; minor: string; major: string; glow: string; grain: number }> = {
  navy: { bg: B.navy, minor: "rgba(207,174,116,0.045)", major: "rgba(207,174,116,0.10)", glow: "rgba(176,141,87,0.16)", grain: 0.05 },
  white: { bg: B.white, minor: "rgba(19,35,58,0.045)", major: "rgba(19,35,58,0.09)", glow: "rgba(176,141,87,0.10)", grain: 0.035 },
  brass: { bg: B.brass, minor: "rgba(15,29,48,0.06)", major: "rgba(15,29,48,0.12)", glow: "rgba(252,253,254,0.16)", grain: 0.05 },
};

// Navy ground with a faint blueprint grid that drifts, a slow brass glow and film grain.
// grid={false} drops the grid, for styles that are not drawings (paper cut-out).
export const Ground: React.FC<{ tone?: Tone; grid?: boolean; children?: React.ReactNode }> = ({ tone = "navy", grid = true, children }) => {
  const frame = useCurrentFrame();
  const t = TONES[tone];
  const o = frame * 0.35;
  const gx = 540 + Math.sin(frame / 45) * 240, gy = 960 + Math.cos(frame / 60) * 320;
  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, overflow: "hidden", fontVariantNumeric: "lining-nums" }}>
      <AbsoluteFill style={{ background: `radial-gradient(700px 700px at ${gx}px ${gy}px, ${t.glow}, transparent 70%)` }} />
      {grid && <AbsoluteFill style={{
        backgroundImage: [
          `linear-gradient(${t.major} 1px, transparent 1px)`, `linear-gradient(90deg, ${t.major} 1px, transparent 1px)`,
          `linear-gradient(${t.minor} 1px, transparent 1px)`, `linear-gradient(90deg, ${t.minor} 1px, transparent 1px)`,
        ].join(","),
        backgroundSize: "270px 270px, 270px 270px, 54px 54px, 54px 54px",
        backgroundPosition: `${-o}px ${-o * 0.6}px`,
      }} />}
      {tone === "navy" && <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 55%, rgba(5,10,18,0.55) 100%)" }} />}
      <style>{"* { font-variant-numeric: lining-nums !important; }"}</style>
      {children}
      <Grain opacity={t.grain} />
    </AbsoluteFill>
  );
};

// ---------- type ----------
// Kinetic headline. Words wrapped in *stars* are set in italic brass.
export const Head: React.FC<{
  text: string; start: number; size: number; color?: string; accent?: string; stagger?: number;
  weight?: number; lineHeight?: number; style?: React.CSSProperties; slam?: boolean;
}> = ({ text, start, size, color = B.white, accent = B.brassLt, stagger = 3, weight = 500, lineHeight = 1.02, style, slam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  // *one or more words* are italic brass
  let on = false;
  const italic = words.map((w) => { if (w.startsWith("*")) on = true; const it = on; if (w.endsWith("*")) on = false; return it; });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.26em", font: `${weight} ${size}px/${lineHeight} ${F.head}`,
      letterSpacing: "-0.015em", fontVariantNumeric: "lining-nums", color, ...style }}>
      {words.map((raw, i) => {
        const it = italic[i];
        const w = raw.replace(/\*/g, "");
        const f = frame - start - i * stagger;
        const p = spring({ frame: f, fps, config: slam ? { damping: 13, stiffness: 230 } : { damping: 200, stiffness: 170 } });
        const blur = interpolate(f, [0, 7], [10, 0], clamp);
        return (
          <span key={i} style={{ display: "inline-block", overflow: slam ? "visible" : "hidden", padding: "0 0.1em 0.14em", margin: "0 -0.1em -0.14em" }}>
            <span style={{
              display: "inline-block", fontStyle: it ? "italic" : "normal", color: it ? accent : undefined, filter: `blur(${blur}px)`,
              transform: slam ? `scale(${1.45 - 0.45 * p})` : `translateY(${(1 - p) * 115}%)`, opacity: slam ? Math.min(1, p * 1.5) : f < 0 ? 0 : 1,
            }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

// A line of text that rolls from one value to the next.
export const Flip: React.FC<{ from: string; to: string; p: number; style?: React.CSSProperties }> = ({ from, to, p, style }) => (
  <span style={{ position: "relative", display: "inline-block", overflow: "hidden", verticalAlign: "bottom", ...style }}>
    <span style={{ display: "inline-block", visibility: "hidden" }}>{p < 0.5 ? from : to}</span>
    <span style={{ position: "absolute", right: 0, top: 0, whiteSpace: "nowrap", transform: `translateY(${-p * 110}%)`, opacity: 1 - p }}>{from}</span>
    <span style={{ position: "absolute", right: 0, top: 0, whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 110}%)`, opacity: p }}>{to}</span>
  </span>
);

// Brass tick in a circle.
export const Tick: React.FC<{ p: number; size?: number; draw?: number; fill?: string; stroke?: string }> = ({ p, size = 44, draw = 1, fill = B.brass, stroke = B.white }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" style={{ transform: `scale(${p})`, overflow: "visible" }}>
    <circle cx="22" cy="22" r="22" fill={fill} />
    <path d="M12.5 22.5 L19 29 L31.5 15.5" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
  </svg>
);
