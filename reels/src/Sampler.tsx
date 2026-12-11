// A style sampler: one line, "Can customers reach you?", animated five different ways in the
// brand look, so Elias can pick the styles for the next Reels. Not for posting.
import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, delayRender, continueRender,
} from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease, useSpring, type Tone } from "./brand";

const SEG = 135, END = 90;
export const SAMPLER_DURATION = SEG * 5 + END;
const STYLES = ["Kinetic type", "Blueprint", "Isometric 3D", "Particles", "Paper cut-out"];

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

const Label: React.FC<{ n: number; ink?: boolean }> = ({ n, ink }) => {
  const f = useCurrentFrame();
  const s = ease(f, 0, 10);
  return (
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 262, display: "flex", alignItems: "center", justifyContent: "space-between",
      opacity: s, zIndex: 50 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 14, font: `italic 400 30px/1 ${F.label}`, color: ink ? B.navy : B.brassLt }}>
        <span style={{ width: 10, height: 10, background: ink ? B.navy : B.brass }} />Style {String(n + 1).padStart(2, "0")} · {STYLES[n]}
      </span>
      <span style={{ font: `600 22px/1 ${F.ui}`, letterSpacing: "0.22em", color: ink ? B.navy : B.mist }}>{n + 1} / 5</span>
    </div>
  );
};

// ---------- 1. kinetic type ----------
const KW: { w: string; size: number; tone: Tone; it?: boolean }[] = [
  { w: "Can", size: 400, tone: "navy" }, { w: "customers", size: 190, tone: "white" },
  { w: "reach", size: 330, tone: "brass", it: true }, { w: "you?", size: 380, tone: "navy" },
];
const KB = [3, 16, 29, 42], KC = 58;

const Kinetic: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < KC) {
    const i = Math.max(0, KB.filter((b) => f >= b).length - 1);
    const W = KW[i], at = KB[i];
    const p = ease(f, at, at + 7, 0, 1, Easing.out(Easing.cubic));
    const dark = W.tone !== "navy";
    const col = dark ? B.navy : W.it ? B.brassLt : B.white;
    const sweep = ease(f, at + 2, at + 12);
    return (
      <Ground tone={W.tone}>
        <div style={{ position: "absolute", right: -80, top: 330, font: `500 1150px/1 ${F.head}`, color: "transparent",
          WebkitTextStroke: `2px ${dark ? "rgba(15,29,48,0.16)" : "rgba(207,174,116,0.16)"}`, transform: `translateX(${-(f - at) * 4}px)` } as React.CSSProperties}>{i + 1}</div>
        <div style={{ position: "absolute", left: PAD - 10, right: 0, top: 740, overflow: "hidden", paddingBottom: 50 }}>
          <div style={{ font: `${W.it ? "italic " : ""}500 ${W.size}px/1 ${F.head}`, color: col, letterSpacing: "-0.03em", whiteSpace: "nowrap",
            transform: `translateY(${(1 - p) * 110}%) scale(${1.1 - 0.1 * p})`, transformOrigin: "left bottom" }}>{W.w}</div>
        </div>
        <div style={{ position: "absolute", left: PAD, top: 740 + W.size + 70, height: 6, width: 888 * sweep, background: dark ? B.navy : B.brass }} />
        <Label n={0} ink={dark} />
      </Ground>
    );
  }
  const g = f - KC;
  const lines = ["Can", "customers", "reach", "you?"];
  const block = ease(g, 4, 14, 0, 1, Easing.out(Easing.cubic));
  const rule = ease(g, 10, 34);
  return (
    <Ground>
      <div style={{ position: "absolute", right: -30, top: 380, font: `italic 500 900px/1 ${F.head}`, color: "transparent",
        WebkitTextStroke: "2px rgba(207,174,116,0.14)", transform: `rotate(${g * 0.25}deg)`, transformOrigin: "60% 55%" } as React.CSSProperties}>?</div>
      {lines.map((w, k) => {
        const p = ease(g, k * 4, k * 4 + 14, 0, 1, Easing.out(Easing.cubic));
        const y = 400 + k * 160;
        return (
          <React.Fragment key={w}>
            {k === 2 && <div style={{ position: "absolute", left: PAD - 16, top: y + 18, width: 470, height: 150, background: B.brass,
              clipPath: `inset(0 ${(1 - block) * 100}% 0 0)` }} />}
            <div style={{ position: "absolute", left: PAD, top: y, font: `${k === 2 ? "italic " : ""}500 158px/1.08 ${F.head}`,
              color: k === 2 ? B.navy : B.white, opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `translateX(${(1 - p) * -600}px)` }}>{w}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 880, top: 420, width: 3, height: 620 * rule, background: B.brass }} />
      {["Phone", "Form", "Map"].map((t, k) => {
        const p = ease(g, 26 + k * 5, 38 + k * 5, 0, 1, Easing.out(Easing.cubic));
        const tick = spring({ frame: f - (KC + 40 + k * 5), fps, config: { damping: 11, stiffness: 210 } });
        return (
          <div key={t} style={{ position: "absolute", left: PAD, right: PAD, top: 1120 + k * 110, display: "flex", alignItems: "center", gap: 28,
            opacity: p, transform: `translateY(${(1 - p) * 60}px)`, borderTop: "1.5px solid rgba(207,174,116,0.3)", paddingTop: 26 }}>
            <span style={{ font: `italic 500 50px/1 ${F.head}`, color: B.brassLt, width: 70 }}>0{k + 1}</span>
            <span style={{ font: `600 40px/1 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", color: B.white, flex: 1 }}>{t}</span>
            <Tick p={tick} size={50} draw={tick} stroke={B.navy} />
          </div>
        );
      })}
      <Label n={0} />
    </Ground>
  );
};

// ---------- 2. blueprint ----------
const Blueprint: React.FC = () => {
  const f = useCurrentFrame();
  const L = (a: number, b: number) => draw(ease(f, a, b, 0, 1, Easing.inOut(Easing.quad)));
  const w = { stroke: B.white, strokeWidth: 3, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const br = { ...w, stroke: B.brassLt };
  const zoom = 1 + 0.05 * ease(f, 0, SEG, 0, 1, Easing.linear);
  const sign = "EXAMPLE CO.";
  const typed = sign.slice(0, Math.max(0, Math.floor((f - 46) / 1.5)));
  const stamp = useSpring(104, { damping: 9, stiffness: 220 });
  const callouts: { label: string; n: string; from: [number, number]; to: [number, number]; at: number; right?: boolean }[] = [
    { n: "01", label: "Name & phone", from: [380, 866], to: [250, 760], at: 64 },
    { n: "02", label: "Hours", from: [700, 1250], to: [830, 1250], at: 72, right: true },
    { n: "03", label: "Real photos", from: [385, 1080], to: [250, 1040], at: 80 },
    { n: "04", label: "Easy to find", from: [700, 866], to: [830, 760], at: 88, right: true },
  ];
  return (
    <Ground>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(207,174,116,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(207,174,116,0.07) 1px, transparent 1px)",
        backgroundSize: "27px 27px", opacity: ease(f, 0, 12) }} />
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 340 }}>
        <Head text="Built to be *reached.*" start={4} size={112} stagger={4} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "540px 1060px" }}>
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          <path d="M 60 600 h 40 M 60 600 v 40 M 1020 600 h -40 M 1020 600 v 40 M 60 1470 h 40 M 60 1470 v -40 M 1020 1470 h -40 M 1020 1470 v -40" {...br} strokeWidth={2} {...L(0, 14)} />
          <path d="M 130 1330 H 950" {...w} strokeWidth={2} {...L(4, 20)} />
          <path d="M 300 1330 V 800 H 780 V 1330" {...w} {...L(8, 30)} />
          <path d="M 280 800 V 776 H 800 V 800" {...w} {...L(20, 34)} />
          <path d="M 380 832 H 700 V 900 H 380 Z" {...br} {...L(28, 44)} />
          <path d="M 485 1330 V 1080 H 595 V 1330 M 575 1210 h 0.1" {...w} {...L(32, 48)} />
          <path d="M 320 980 H 450 V 1180 H 320 Z M 385 980 V 1180 M 320 1080 H 450" {...w} {...L(36, 54)} />
          <path d="M 630 980 H 760 V 1180 H 630 Z M 695 980 V 1180 M 630 1080 H 760" {...w} {...L(40, 58)} />
          <path d="M 310 950 l 21 30 l 21 -30 l 21 30 l 21 -30 l 21 30 l 21 -30 M 620 950 l 21 30 l 21 -30 l 21 30 l 21 -30 l 21 30 l 21 -30" {...br} strokeWidth={2.5} {...L(48, 62)} />
          <path d="M 300 1395 H 780 M 300 1380 v 30 M 780 1380 v 30 M 300 1395 l 14 -7 M 300 1395 l 14 7 M 780 1395 l -14 -7 M 780 1395 l -14 7" {...br} strokeWidth={2} {...L(44, 62)} />
          {callouts.map((c) => (
            <g key={c.n}>
              <path d={`M ${c.from[0]} ${c.from[1]} L ${c.to[0]} ${c.to[1]}`} {...br} strokeWidth={2} {...L(c.at, c.at + 10)} />
              <circle cx={c.from[0]} cy={c.from[1]} r={7} fill={B.brassLt} opacity={ease(f, c.at, c.at + 3)} />
            </g>
          ))}
        </svg>
        <div style={{ position: "absolute", left: 380, top: 846, width: 320, textAlign: "center", font: `700 30px/40px ${F.ui}`, letterSpacing: "0.2em", color: B.white }}>
          {typed}<span style={{ opacity: f > 44 && f < 70 && Math.floor(f / 4) % 2 === 0 ? 1 : 0, color: B.brassLt }}>|</span>
        </div>
        <div style={{ position: "absolute", left: 300, width: 480, top: 1414, textAlign: "center", font: `600 18px/1 ${F.ui}`, letterSpacing: "0.3em", color: B.brassLt,
          opacity: ease(f, 56, 66) }}>STOREFRONT</div>
        {callouts.map((c) => {
          const p = ease(f, c.at + 6, c.at + 14);
          return (
            <div key={c.n} style={{ position: "absolute", top: c.to[1] - 70, left: c.right ? c.to[0] - 10 : undefined, right: c.right ? undefined : 1080 - c.to[0] - 10,
              width: 200, textAlign: c.right ? "left" : "right", opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
              <div style={{ font: `italic 500 48px/1 ${F.head}`, color: B.white }}>{c.n}</div>
              <div style={{ marginTop: 8, font: `600 23px/1.25 ${F.ui}`, letterSpacing: "0.14em", textTransform: "uppercase", color: B.brassLt }}>{c.label}</div>
            </div>
          );
        })}
        {stamp > 0.01 && (
          <div style={{ position: "absolute", left: 96, top: 1190, width: 190, height: 190, borderRadius: 190, border: `4px solid ${B.brass}`,
            boxShadow: `inset 0 0 0 8px ${B.navy}, inset 0 0 0 10px ${B.brass}`, display: "flex", alignItems: "center", justifyContent: "center",
            font: `800 30px/1 ${F.ui}`, letterSpacing: "0.16em", color: B.brassLt, background: "rgba(15,29,48,0.85)",
            transform: `rotate(-14deg) scale(${2 - stamp})`, opacity: Math.min(1, stamp * 1.4) }}>CHECKED</div>
        )}
      </div>
      <Label n={1} />
    </Ground>
  );
};

// ---------- 3. isometric 3D ----------
type BoxP = { x: number; y: number; w: number; d: number; h: number; top: string; a: string; b: string; children?: React.ReactNode; side?: React.ReactNode };
const Box: React.FC<BoxP> = ({ x, y, w, d, h, top, a, b, children, side }) => {
  const face: React.CSSProperties = { position: "absolute", boxSizing: "border-box", outline: "1px solid rgba(207,174,116,0.35)", backfaceVisibility: "visible" };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d" }}>
      <div style={{ ...face, left: x, top: y, width: w, height: d, background: top, transform: `translateZ(${h}px)` }} />
      <div style={{ ...face, left: x, top: y + d, width: w, height: h, background: a, transformOrigin: "top left", transform: "rotateX(90deg) scaleY(-1) translateY(-100%)", overflow: "hidden" }}>{children}</div>
      <div style={{ ...face, left: x, top: y, width: w, height: h, background: a, transformOrigin: "top left", transform: "rotateX(90deg) scaleY(-1) translateY(-100%)" }} />
      <div style={{ ...face, left: x + w, top: y, width: h, height: d, background: b, transformOrigin: "top left", transform: "rotateY(-90deg)", overflow: "hidden" }}>{side}</div>
      <div style={{ ...face, left: x, top: y, width: h, height: d, background: b, transformOrigin: "top left", transform: "rotateY(-90deg)" }} />
    </div>
  );
};

const Iso: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rz = -38 + f * 0.14;
  const enter = spring({ frame: f - 2, fps, config: { damping: 18, stiffness: 90 } });
  const rise = (at: number) => spring({ frame: f - at, fps, config: { damping: 12, stiffness: 120 } });
  const bh = 230 * rise(10);
  const pillars = [
    { x: 80, y: 560, h: 120 * rise(30), label: "Call", at: 30 },
    { x: 600, y: 560, h: 170 * rise(38), label: "Book", at: 38 },
    { x: 600, y: 90, h: 100 * rise(46), label: "Directions", at: 46 },
  ];
  const arc = ease(f, 52, 72);
  const C = [380, 380];
  const win = (k: number) => <div key={k} style={{ position: "absolute", left: 24 + k * 70, top: 40, width: 46, height: 70, background: k === 1 ? B.brassLt : "rgba(252,253,254,0.85)" }} />;
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 340 }}>
        <Head text="Make it *easy* to reach you." start={4} size={100} stagger={4} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 560, width: 1080, height: 920, perspective: 2600, perspectiveOrigin: "50% 20%" }}>
        <div style={{ position: "absolute", left: 160, top: 90, width: 760, height: 760, transformStyle: "preserve-3d",
          transform: `rotateX(58deg) rotateZ(${rz}deg) scale(${0.75 + 0.25 * enter})`, opacity: Math.min(1, enter * 2) }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(19,35,58,0.92)", border: `2px solid rgba(207,174,116,0.5)`,
            backgroundImage: "linear-gradient(rgba(207,174,116,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(207,174,116,0.16) 1px, transparent 1px)",
            backgroundSize: "76px 76px", boxShadow: "0 60px 120px rgba(0,0,0,0.6)" }} />
          <svg width="760" height="760" style={{ position: "absolute", inset: 0, transform: "translateZ(1px)", overflow: "visible" }}>
            {pillars.map((p, k) => {
              const px = p.x + 40, py = p.y + 40;
              const d = `M ${C[0]} ${C[1]} Q ${(C[0] + px) / 2 + (k === 1 ? 120 : -80)} ${(C[1] + py) / 2 + (k === 2 ? -60 : 80)} ${px} ${py}`;
              const t = ((f - 76 - k * 9) / 40) % 1;
              return (
                <g key={k}>
                  <path d={d} fill="none" stroke={B.brassLt} strokeWidth={5} strokeLinecap="round" {...draw(arc)} />
                  {f > 76 + k * 9 && t >= 0 && (() => {
                    const u = 1 - t, mx = (C[0] + px) / 2 + (k === 1 ? 120 : -80), my = (C[1] + py) / 2 + (k === 2 ? -60 : 80);
                    const qx = u * u * px + 2 * u * t * mx + t * t * C[0], qy = u * u * py + 2 * u * t * my + t * t * C[1];
                    return <circle cx={qx} cy={qy} r={11} fill={B.white} />;
                  })()}
                </g>
              );
            })}
          </svg>
          <Box x={260} y={280} w={240} d={200} h={Math.max(1, bh)} top={B.brass} a="#1D3352" b="#14263F" side={[0, 1].map(win)}>
            {[0, 1, 2].map(win)}
          </Box>
          {pillars.map((p) => <Box key={p.label} x={p.x} y={p.y} w={80} d={80} h={Math.max(1, p.h)} top={B.brassLt} a="#22395A" b="#17294A" />)}
          {pillars.map((p) => {
            const s = ease(f, p.at + 8, p.at + 16);
            return (
              <div key={p.label + "l"} style={{ position: "absolute", left: p.x + 40, top: p.y + 40, transformStyle: "preserve-3d",
                transform: `translateZ(${p.h + 70}px) rotateZ(${-rz}deg) rotateX(-58deg)` }}>
                <div style={{ transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "50% 100%", padding: "16px 24px", borderRadius: 999, background: B.white,
                  color: B.navy, font: `700 26px/1 ${F.ui}`, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 12, height: 12, background: B.brass }} />{p.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Label n={2} />
    </Ground>
  );
};

// ---------- 4. particles ----------
const N = 1500;
const samplePoints = (draw: (c: CanvasRenderingContext2D) => void, seed: number) => {
  const cv = document.createElement("canvas");
  cv.width = 1080; cv.height = 1920;
  const c = cv.getContext("2d")!;
  draw(c);
  const data = c.getImageData(0, 0, 1080, 1920).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < 1920; y += 3) for (let x = 0; x < 1080; x += 3) if (data[(y * 1080 + x) * 4 + 3] > 128) pts.push([x, y]);
  const r = rng(seed);
  return Array.from({ length: N }, () => pts[Math.floor(r() * pts.length)] ?? [540, 960]);
};

const Particles: React.FC = () => {
  const f = useCurrentFrame();
  const [targets, setTargets] = React.useState<[number, number][][] | null>(null);
  const [handle] = React.useState(() => delayRender("Sampling particle shapes"));
  React.useEffect(() => {
    document.fonts.load(`italic 500 330px Baskervville`).then(() => {
      const word = samplePoints((c) => {
        c.fillStyle = "#000"; c.font = "italic 500 330px Baskervville"; c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.fillText("Reach", 540, 960);
      }, 7);
      const pin = samplePoints((c) => {
        c.save(); c.translate(540 - 20 * 15, 560); c.scale(15, 15);
        c.fillStyle = "#000";
        c.fill(new Path2D("M20 36 C20 36 8 24 8 15.5 A12 12 0 0 1 32 15.5 C32 24 20 36 20 36 Z"));
        c.restore();
        c.globalCompositeOperation = "destination-out";
        c.beginPath(); c.arc(540, 560 + 15.5 * 15, 70, 0, Math.PI * 2); c.fill();
      }, 11);
      setTargets([word, pin]);
      continueRender(handle);
    });
  }, [handle]);
  const start = React.useMemo(() => { const r = rng(3); return Array.from({ length: N }, () => [r() * 1080, 300 + r() * 1200, r()] as const); }, []);
  if (!targets) return <Ground />;
  return (
    <Ground>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {start.map(([sx, sy, z], i) => {
          const del = (i % 24) * 0.5;
          const p1 = ease(f, 14 + del, 50 + del, 0, 1, Easing.inOut(Easing.cubic));
          const p2 = ease(f, 78 + del, 112 + del, 0, 1, Easing.inOut(Easing.cubic));
          const sw = 46 * (1 - p1) + 70 * Math.sin(p2 * Math.PI);
          const ang = f / 22 + i * 2.39;
          const [ax, ay] = targets[0][i], [bx, by] = targets[1][i];
          const x0 = sx + Math.sin(ang) * sw, y0 = sy + Math.cos(ang * 1.1) * sw;
          const x1 = x0 + (ax - x0) * p1, y1 = y0 + (ay - y0) * p1;
          const x = x1 + (bx - x1) * p2 + Math.sin(ang * 1.7) * sw * 0.3 * p2 * (1 - p2) * 4;
          const y = y1 + (by - y1) * p2;
          const shimmer = 0.75 + 0.25 * Math.sin(f / 5 + i);
          return <circle key={i} cx={x} cy={y} r={1.3 + z * 1.9} fill={i % 4 === 0 ? B.white : B.brassLt} opacity={shimmer} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 1250 }}>
        <Head text="Can customers *reach* you?" start={58} size={84} stagger={3} />
      </div>
      <Label n={3} />
    </Ground>
  );
};

// ---------- 5. paper cut-out, stop motion ----------
const tornPath = (w: number, h: number, seed: number, amp = 7, step = 16) => {
  const r = rng(seed);
  const j = () => (r() - 0.5) * amp;
  const pts: string[] = [];
  for (let x = 0; x < w; x += step) pts.push(`${x} ${j()}`);
  for (let y = 0; y < h; y += step) pts.push(`${w + j()} ${y}`);
  for (let x = w; x > 0; x -= step) pts.push(`${x} ${h + j()}`);
  for (let y = h; y > 0; y -= step) pts.push(`${j()} ${y}`);
  return `M ${pts.join(" L ")} Z`;
};
const Paper: React.FC<{ x: number; y: number; w: number; h: number; color: string; seed: number; rot?: number; s?: number; children?: React.ReactNode; style?: React.CSSProperties }> =
  ({ x, y, w, h, color, seed, rot = 0, s = 1, children, style }) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${s})`,
      filter: "drop-shadow(0 14px 12px rgba(0,0,0,0.45))", ...style }}>
      <svg width={w + 20} height={h + 20} viewBox={`-10 -10 ${w + 20} ${h + 20}`} style={{ position: "absolute", left: -10, top: -10 }}>
        <path d={tornPath(w, h, seed)} fill={color} />
      </svg>
      <div style={{ position: "relative", width: w, height: h }}>{children}</div>
    </div>
  );

const PaperCut: React.FC = () => {
  const raw = useCurrentFrame();
  const f = Math.floor(raw / 3) * 3; // stop motion: a new pose every 3 frames
  const r = rng(Math.floor(raw / 3) + 99);
  const jit = () => (r() - 0.5) * 2.4;
  const slap = (at: number) => (f < at ? 0 : f < at + 3 ? 1.18 : 1);
  const slide = (at: number, from: number) => (f < at ? from : f < at + 6 ? from * (1 - (f - at + 3) / 9) : 0);
  const words: { w: string; x: number; y: number; at: number; rot: number; brass?: boolean }[] = [
    { w: "Can", x: 96, y: 360, at: 6, rot: -3 },
    { w: "customers", x: 330, y: 352, at: 12, rot: 2 },
    { w: "reach", x: 150, y: 520, at: 18, rot: 2.5, brass: true },
    { w: "you?", x: 520, y: 530, at: 24, rot: -2 },
  ];
  return (
    <Ground>
      <Paper x={600 + slide(4, 900)} y={720} w={420} h={420} color={B.brassDk} seed={5} rot={8 + jit()}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `italic 500 360px/1 ${F.head}`, color: B.navy, opacity: 0.85 }}>?</div>
      </Paper>
      <Paper x={-40} y={1290 + slide(8, 800)} w={1160} h={260} color={B.ink} seed={9} rot={-2 + jit() * 0.3} />
      <Paper x={210 + jit()} y={880 + slide(30, 1200)} w={420} h={420} color={B.white} seed={13} rot={-1 + jit() * 0.3}>
        <div style={{ position: "absolute", left: 150, top: 230, width: 120, height: 190, background: B.ink }} />
        <div style={{ position: "absolute", left: 40, top: 200, width: 80, height: 100, background: B.mist }} />
        <div style={{ position: "absolute", left: 300, top: 200, width: 80, height: 100, background: B.mist }} />
      </Paper>
      <Paper x={190 + jit()} y={860 + slide(36, -1300)} w={460} h={86} color={B.brass} seed={17} rot={1.5}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: `800 34px/1 ${F.ui}`, letterSpacing: "0.2em", color: B.navy }}>EXAMPLE CO.</div>
      </Paper>
      {words.map((w, k) => (
        <Paper key={w.w} x={w.x + jit()} y={w.y + jit()} w={w.w.length * (w.brass ? 62 : 58) + 60} h={140} color={w.brass ? B.brass : B.white} seed={21 + k}
          rot={w.rot} s={slap(w.at)} style={{ opacity: f >= w.at ? 1 : 0 }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            font: `${w.brass ? "italic " : ""}500 112px/1 ${F.head}`, color: w.brass ? B.white : B.navy }}>{w.w}</div>
        </Paper>
      ))}
      {[
        { t: "Call us", x: 640, y: 1080, at: 60, rot: 6 },
        { t: "Book", x: 90, y: 1120, at: 72, rot: -7 },
        { t: "Find us", x: 660, y: 1240, at: 84, rot: -4 },
      ].map((b, k) => (
        <Paper key={b.t} x={b.x + jit()} y={b.y + jit()} w={260} h={110} color={k === 1 ? B.brassLt : B.white} seed={41 + k} rot={b.rot} s={slap(b.at)}
          style={{ opacity: f >= b.at ? 1 : 0 }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14,
            font: `700 34px/1 ${F.ui}`, letterSpacing: "0.06em", color: B.navy }}>
            <span style={{ width: 16, height: 16, background: k === 1 ? B.navy : B.brass }} />{b.t}
          </div>
        </Paper>
      ))}
      <Label n={4} />
    </Ground>
  );
};

// ---------- end: pick a style ----------
const Pick: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 340 }}>
        <Head text="Which *style?*" start={4} size={140} stagger={4} />
      </div>
      {STYLES.map((s, k) => {
        const p = ease(f, 12 + k * 4, 24 + k * 4, 0, 1, Easing.out(Easing.cubic));
        return (
          <div key={s} style={{ position: "absolute", left: PAD, right: PAD, top: 620 + k * 136, display: "flex", alignItems: "baseline", gap: 34,
            opacity: p, transform: `translateX(${(1 - p) * -80}px)`, borderTop: "1.5px solid rgba(207,174,116,0.28)", paddingTop: 30 }}>
            <span style={{ font: `italic 500 76px/1 ${F.head}`, color: B.brassLt, width: 60 }}>{k + 1}</span>
            <span style={{ font: `500 64px/1 ${F.head}`, color: B.white }}>{s}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: PAD, top: 1360, font: `italic 400 36px/1 ${F.label}`, color: B.mist, opacity: ease(f, 40, 52) }}>
        Mix them, too: one style per Reel, or one per scene.
      </div>
    </Ground>
  );
};

// ---------- assembly ----------
const SEGS = [Kinetic, Blueprint, Iso, Particles, PaperCut];

const Cut: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const s = 1 + 0.07 * (1 - ease(f, 0, 9, 0, 1, Easing.out(Easing.cubic)));
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      {children}
      <AbsoluteFill style={{ background: B.white, opacity: interpolate(f, [0, 4], [0.5, 0], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

type Hit = [number, string, number];
const hits = (): Hit[] => {
  const h: Hit[] = [];
  const s = (k: number) => k * SEG;
  for (let k = 0; k <= 5; k++) h.push([s(k), "boom", 0.45], [s(k), "tick", 0.5]);
  KB.forEach((b) => h.push([b, "tick", 0.6], [b, "boom", 0.25]));
  h.push([KC, "whoosh", 0.4], ...[0, 1, 2].map((k): Hit => [KC + 40 + k * 5, "pop", 0.4]));
  h.push(...Array.from({ length: 10 }, (_, k): Hit => [s(1) + 46 + k * 2, "key", 0.18]));
  h.push(...[64, 72, 80, 88].map((a): Hit => [s(1) + a, "pop", 0.3]), [s(1) + 104, "boom", 0.6], [s(1) + 104, "tap", 0.6]);
  h.push([s(2) + 10, "whoosh", 0.3], ...[30, 38, 46].map((a): Hit => [s(2) + a + 4, "pop", 0.4]), [s(2) + 52, "whoosh", 0.25]);
  h.push([s(3) + 10, "riser", 0.3], [s(3) + 48, "ding", 0.35], [s(3) + 76, "whoosh", 0.4], [s(3) + 110, "pop", 0.4]);
  h.push(...[6, 12, 18, 24, 30, 36, 60, 72, 84].map((a): Hit => [s(4) + a, "tap", 0.55]));
  h.push([s(5) + 12, "ding", 0.35]);
  return h;
};

export const Sampler: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: B.navy }}>
    {SEGS.map((S, k) => (
      <Sequence key={k} name={STYLES[k]} from={k * SEG} durationInFrames={SEG}><Cut><S /></Cut></Sequence>
    ))}
    <Sequence name="Pick" from={5 * SEG} durationInFrames={END}><Cut><Pick /></Cut></Sequence>
    <Audio src={staticFile("music/bed.wav")} volume={(f) => 0.32 * interpolate(f, [0, 3, SAMPLER_DURATION - 40, SAMPLER_DURATION - 1], [0, 1, 1, 0], clamp)} />
    {hits().map(([at, name, vol], k) => (
      <Sequence key={k} from={at} durationInFrames={45} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
    ))}
  </AbsoluteFill>
);
