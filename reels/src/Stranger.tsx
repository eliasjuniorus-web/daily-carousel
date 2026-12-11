// "Check yours: what a stranger sees first." Reel 3, in the blueprint style: a home page drawn
// as a technical drawing, with the fold marked. The business shown, "Example Roofing", is a
// placeholder, not a client.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease } from "./brand";
import { CoverTitle } from "./brand";
import { Handset, PinIcon } from "./iso";
import { EndCard, WipeIn } from "./endcard";
import { strangerTimeline, STRANGER_EST, T, type StrangerTL } from "./strangerTimeline";
import { STRANGER_VOICES, type StrangerVoice } from "./strangerVo";

const TL = React.createContext<StrangerTL>(strangerTimeline(STRANGER_EST));
const useTL = () => React.useContext(TL);

// The page, in pixels at camera scale 1: the phone screen, the fold, and the end of the faint
// "rest of the page" below the fold.
const SX0 = 375, SX1 = 705, SY0 = 660, SY1 = 1340, GY = 1470;
const AY = 1060; // the camera puts content point (540, cy) at screen (540, AY)
const BAD = 640; // how far below its place each item sits on the bad page
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const c01 = (x: number) => Math.max(0, Math.min(1, x));
// where things sit on the good page
const Y_HEAD = 740, Y_WHERE = 806, Y_BTN = 848;
const PHOTO_GOOD = [392, 926, 688, 1150], PHOTO_BAD = [SX0, 724, SX1, SY1];

type Cam = { cy: number; s: number };
const useCam = (): Cam => {
  const f = useCurrentFrame();
  const { at } = useTL();
  const keys: [number, number, Cam][] = [
    [0, at[2] - 6, { cy: 900, s: 1.26 }],
    [at[2] - 6, at[2] + 14, { cy: 1060, s: 1 }],
    [at[5] - 6, at[5] + 16, { cy: 960, s: 1.1 }],
    [at[8] - 6, at[8] + 12, { cy: 1060, s: 1 }],
    [at[9] - 4, at[9] + 30, { cy: 1080, s: 1.05 }],
  ];
  let c: Cam = { cy: 880, s: 1.36 };
  for (const [a, b, k] of keys) if (f > a) { const p = ease(f, a, b); c = { cy: lerp(c.cy, k.cy, p), s: lerp(c.s, k.s, p) }; }
  return { cy: c.cy, s: c.s * (1 + 0.008 * Math.sin(f / 45)) };
};

// A numbered note with a leader line, blueprint style. `p` runs 0..1: the line draws, then the label.
const Callout: React.FC<{ from: [number, number]; to: [number, number]; side: "l" | "r"; n?: string; label: string; p: number; tick?: number; muted?: boolean; o?: number }> =
  ({ from, to, side, n, label, p, tick = 0, muted, o = 1 }) => {
    if (p <= 0 || o <= 0) return null;
    const col = muted ? B.mist : B.brassLt;
    const q = c01((p - 0.4) / 0.6);
    const pos: React.CSSProperties = side === "l" ? { right: 1080 - to[0] + 14, textAlign: "right" } : { left: to[0] + 14, textAlign: "left" };
    return (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o }}>
          <circle cx={from[0]} cy={from[1]} r={6} fill={col} />
          <path d={`M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`} stroke={col} strokeWidth={2.2} fill="none" {...draw(c01(p / 0.6))} />
        </svg>
        <div style={{ position: "absolute", top: to[1] - (n ? 26 : 12), width: 200, ...pos, opacity: o * q, transform: `translateX(${(1 - q) * (side === "l" ? 18 : -18)}px)` }}>
          {n && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: side === "l" ? "flex-end" : "flex-start" }}>
              <span style={{ font: `italic 500 46px/1 ${F.head}`, color: B.white }}>{n}</span>
              {tick > 0.01 && <Tick p={Math.min(1.1, tick)} size={36} draw={Math.min(1, tick)} />}
            </div>
          )}
          <div style={{ marginTop: n ? 8 : 0, font: `700 20px/1.3 ${F.ui}`, letterSpacing: "0.1em", textTransform: "uppercase", color: col }}>{label}</div>
        </div>
      </>
    );
  };

const Drawing: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at, d } = useTL();
  const cam = useCam();
  const sp = (a: number, damping = 13, stiffness = 140) => spring({ frame: f - a, fps, config: { damping, stiffness } });

  // the page draws itself
  const frameP = ease(f, -20, 18), navP = ease(f, 8, 26), photoIn = ease(f, 12, 34);
  const welcomeIn = ease(f, 24, 38);
  // "On your phone": corners and a dimension; "Don't scroll": the fold
  const dimP = ease(f, at[1] - 2, at[1] + 16) * (1 - ease(f, at[4] - 4, at[4] + 6));
  const foldP = ease(f, at[2] - 2, at[2] + 16, 0, 1, Easing.out(Easing.cubic));
  const ghostSides = ease(f, at[2] + 4, at[2] + 18);
  const noScroll = sp(at[2] + 8, 10, 200) * (1 - ease(f, at[4] - 2, at[4] + 8));
  // the stranger's look: a scan down the screen, twice
  const scan1 = ease(f, at[3] + 2, at[3] + 34, 0, 1, Easing.inOut(Easing.quad));
  const scan2 = ease(f, at[8] + 2, at[8] + 30, 0, 1, Easing.inOut(Easing.quad));
  const scanOn = (f > at[3] && f < at[3] + 40) ? Math.sin(Math.PI * c01((f - at[3]) / 40)) : (f > at[8] && f < at[8] + 36) ? Math.sin(Math.PI * c01((f - at[8]) / 36)) : 0;
  const scanP = f < at[8] ? scan1 : scan2;
  const beamY = lerp(SY0, SY1, scanP);
  const pulse = (y: number) => (f > at[8] ? scanOn * Math.exp(-(((beamY - y) / 46) ** 2)) : 0);
  // the bad page, then each thing moves up above the fold
  const ghost = 0.32 * ease(f, at[4] + 4, at[4] + 18);
  const bPhoto = Math.max(-0.04, 1 - sp(at[5] + 2, 16, 120));
  const bi = [0, 1, 2].map((i) => Math.max(-0.04, 1 - sp(at[5 + i] + 2, 13, 140)));
  const ticks = [0, 1, 2].map((i) => sp(at[5 + i] + d[5 + i] - 4, 11, 180));
  const bodyIn = ease(f, at[7] + 12, at[7] + 26);
  const stamp = sp(at[9] + 8, 9, 220);
  const vis = (y: number) => interpolate(y, [SY1 - 70, SY1 - 20], [1, ghost], clamp);

  const ph = PHOTO_GOOD.map((g, k) => lerp(g, PHOTO_BAD[k], bPhoto));
  const yHead = Y_HEAD + bi[0] * BAD, yWhere = Y_WHERE + bi[1] * BAD, yBtn = Y_BTN + bi[2] * BAD;
  const W = { stroke: B.white, strokeWidth: 3, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - 540 * cam.s}px, ${AY - cam.cy * cam.s}px) scale(${cam.s})` }}>
      {/* screen outline, corners, fold, faint rest of the page */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <rect x={SX0} y={SY0} width={SX1 - SX0} height={SY1 - SY0} rx={30} {...W} {...draw(frameP)} />
        <path d={`M ${SX0} ${SY1} V ${GY} M ${SX1} ${SY1} V ${GY}`} stroke={B.white} strokeWidth={2} strokeDasharray="8 10" opacity={0.45 * ghostSides} />
        <path d={`M ${SX0 - 22} ${SY0 + 26} V ${SY0 - 22} H ${SX0 + 26} M ${SX1 - 26} ${SY0 - 22} H ${SX1 + 22} V ${SY0 + 26} M ${SX0 - 22} ${SY1 - 26} V ${SY1 + 22} H ${SX0 + 26} M ${SX1 - 26} ${SY1 + 22} H ${SX1 + 22} V ${SY1 - 26}`}
          stroke={B.brassLt} strokeWidth={2.5} fill="none" {...draw(ease(f, at[1] - 4, at[1] + 14))} opacity={1 - 0.6 * ease(f, at[4], at[4] + 10)} />
        <g opacity={dimP}>
          <path d={`M 340 ${SY0} V ${SY1} M 330 ${SY0} H 350 M 330 ${SY1} H 350`} stroke={B.brassLt} strokeWidth={2} />
        </g>
        <path d={`M ${SX0 - 40} ${SY1} H ${SX0 - 40 + (SX1 - SX0 + 80) * foldP}`} stroke={B.brass} strokeWidth={4 + 3 * pulse(SY1 - 10)} strokeDasharray="14 10" />
        {noScroll > 0.01 && (
          <g transform={`translate(540 1405) scale(${noScroll})`} opacity={Math.min(1, noScroll)}>
            <circle r={28} fill="none" stroke={B.mist} strokeWidth={3} />
            <path d="M 0 -14 V 12 M -8 4 L 0 12 L 8 4" stroke={B.mist} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M -20 -20 L 20 20" stroke={B.mist} strokeWidth={3} />
          </g>
        )}
      </svg>
      {dimP > 0.01 && (
        <div style={{ position: "absolute", left: 310 - 120, top: (SY0 + SY1) / 2 - 12, width: 240, textAlign: "center", transform: "rotate(-90deg)",
          font: `700 18px/24px ${F.ui}`, letterSpacing: "0.3em", color: B.brassLt, opacity: dimP }}>PHONE SCREEN</div>
      )}
      <div style={{ position: "absolute", left: SX1 + 56, top: SY1 - 12, font: `700 19px/24px ${F.ui}`, letterSpacing: "0.22em", color: B.brassLt, opacity: ease(f, at[2] + 6, at[2] + 16) }}>THE FOLD</div>

      {/* the page itself, clipped to the screen and the faint part below */}
      <div style={{ position: "absolute", left: SX0, top: SY0, width: SX1 - SX0, height: GY - SY0, overflow: "hidden", borderRadius: "30px 30px 0 0" }}>
        <div style={{ position: "absolute", left: -SX0, top: -SY0, width: 1080, height: 1920 }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <defs>
              <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="16" stroke="rgba(207,174,116,0.28)" strokeWidth="2" />
              </pattern>
            </defs>
            <path d={`M ${SX0} 718 H ${SX1}`} stroke="rgba(252,253,254,0.4)" strokeWidth={1.5} {...draw(navP)} />
            {[0, 1, 2].map((k) => <path key={k} d={`M 664 ${688 + k * 8} H 688`} stroke={B.white} strokeWidth={2.5} {...draw(ease(f, 14 + k * 3, 22 + k * 3))} />)}
            <rect x={ph[0]} y={ph[1]} width={ph[2] - ph[0]} height={ph[3] - ph[1]} fill="url(#hatch)" opacity={photoIn} />
            <rect x={ph[0]} y={ph[1]} width={ph[2] - ph[0]} height={ph[3] - ph[1]} {...W} strokeWidth={2.5} {...draw(photoIn)} />
            {(() => {
              const cx = (ph[0] + ph[2]) / 2, cy = (ph[1] + ph[3]) / 2, k = (ph[3] - ph[1]) / 600;
              return (
                <g transform={`translate(${cx} ${cy + 60 * k * (1 - bPhoto) + 150 * k * bPhoto}) scale(${0.5 + 0.5 * c01(k * 1.6)})`} opacity={photoIn}>
                  <path d="M -110 60 L -40 -20 L 0 20 L 40 -30 L 110 60 Z" fill="none" stroke={B.white} strokeWidth={3} strokeLinejoin="round" />
                  <circle cx={60} cy={-70} r={20} fill="none" stroke={B.white} strokeWidth={3} />
                </g>
              );
            })()}
            {[0, 1, 2].map((k) => (
              <rect key={k} x={392} y={1176 + k * 26} width={[290, 250, 190][k]} height={8} rx={4} fill="rgba(174,184,198,0.45)" opacity={bodyIn}
                style={{ transform: `translateX(${(1 - bodyIn) * -20}px)` }} />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 392, top: 684, font: `800 14px/1 ${F.ui}`, letterSpacing: "0.16em", color: B.white, opacity: navP }}>EXAMPLE ROOFING</div>
          <div style={{ position: "absolute", left: SX0, width: SX1 - SX0, top: lerp(950, 920, 1 - bPhoto), textAlign: "center", font: `italic 400 34px/1.2 ${F.head}`,
            color: B.white, opacity: welcomeIn * c01(bPhoto * 1.5), textShadow: "0 2px 12px rgba(15,29,48,0.9)" }}>Welcome to<br />our website</div>
          <div style={{ position: "absolute", left: 392, top: yHead, font: `500 46px/1 ${F.head}`, color: B.white, opacity: vis(yHead) * (f < at[4] ? 0 : 1),
            textShadow: `0 0 ${24 * pulse(Y_HEAD + 20)}px rgba(207,174,116,${pulse(Y_HEAD + 20)})` }}>Roof repairs.</div>
          <div style={{ position: "absolute", left: 392, top: yWhere, display: "flex", alignItems: "center", gap: 8, font: `600 20px/1 ${F.ui}`, color: B.mist,
            opacity: vis(yWhere) * (f < at[4] ? 0 : 1), textShadow: `0 0 ${18 * pulse(Y_WHERE + 10)}px rgba(207,174,116,${pulse(Y_WHERE + 10)})` }}>
            <PinIcon size={18} fill={B.brassLt} hole={B.navy} />Serving the Northshore
          </div>
          <div style={{ position: "absolute", left: 392, top: yBtn, width: 176, height: 54, borderRadius: 8, background: B.brass, display: "flex", alignItems: "center",
            justifyContent: "center", gap: 10, font: `700 21px/1 ${F.ui}`, color: B.navy, opacity: vis(yBtn) * (f < at[4] ? 0 : 1),
            boxShadow: `0 0 ${30 * pulse(Y_BTN + 27)}px rgba(207,174,116,${pulse(Y_BTN + 27)})` }}>
            <Handset size={22} color={B.navy} sw={2.4} />Call now
          </div>
          {scanOn > 0.01 && (
            <div style={{ position: "absolute", left: SX0, width: SX1 - SX0, top: beamY - 70, height: 140, opacity: scanOn,
              background: "linear-gradient(to bottom, rgba(207,174,116,0) 0%, rgba(207,174,116,0.28) 50%, rgba(207,174,116,0) 100%)" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 69, height: 2, background: B.brassLt }} />
            </div>
          )}
        </div>
      </div>
      {scanOn > 0.01 && (
        <svg width={44} height={28} viewBox="0 0 44 28" style={{ position: "absolute", left: SX0 - 64, top: beamY - 14, opacity: scanOn, overflow: "visible" }}>
          <path d="M 2 14 Q 22 -6 42 14 Q 22 34 2 14 Z" fill="none" stroke={B.brassLt} strokeWidth={2.5} />
          <circle cx={22} cy={14} r={6} fill={B.brassLt} />
        </svg>
      )}

      {/* notes */}
      <Callout from={[SX0 + 16, 1120]} to={[318, 1120]} side="l" label="Big photo" muted p={ease(f, at[4] + 4, at[4] + 20)} o={1 - ease(f, at[5], at[5] + 8)} />
      <Callout from={[666, 975]} to={[760, 975]} side="r" label="Just a welcome" muted p={ease(f, at[4] + 12, at[4] + 28)} o={1 - ease(f, at[5], at[5] + 8)} />
      <Callout from={[SX1 - 12, 1405]} to={[760, 1405]} side="r" label="What they need" muted p={ease(f, at[4] + 20, at[4] + 36)} o={1 - ease(f, at[5], at[5] + 8)} />
      <Callout from={[384, 763]} to={[318, 763]} side="l" n="01" label="What you do" p={ease(f, at[5] + 12, at[5] + 28)} tick={ticks[0]} />
      <Callout from={[630, 816]} to={[760, 816]} side="r" n="02" label="Where" p={ease(f, at[6] + 10, at[6] + 26)} tick={ticks[1]} />
      <Callout from={[384, 875]} to={[318, 890]} side="l" n="03" label="One button" p={ease(f, at[7] + 12, at[7] + 28)} tick={ticks[2]} />
      {stamp > 0.01 && (
        <div style={{ position: "absolute", left: 560, top: 1110, width: 200, height: 200, borderRadius: 200, border: `4px solid ${B.brass}`,
          boxShadow: `inset 0 0 0 8px ${B.navy}, inset 0 0 0 10px ${B.brass}`, display: "flex", alignItems: "center", justifyContent: "center",
          font: `800 31px/1 ${F.ui}`, letterSpacing: "0.16em", color: B.brassLt, background: "rgba(15,29,48,0.9)",
          transform: `rotate(-14deg) scale(${2 - stamp})`, opacity: Math.min(1, stamp * 1.4) }}>CHECKED</div>
      )}
    </AbsoluteFill>
  );
};

// ---------- words ----------
const CAP = [
  "Open your home page like a *stranger* would.",
  "On your *phone.*",
  "Don't *scroll.*",
  "What can you *see?*",
  "A big photo and a welcome don't tell them *much.*",
  "They should see *what you do.*",
  "*Where* you do it.",
  "And *one button* to call or book.",
  "All *before* they scroll.",
  "Check the top of your home page *today.*",
];
const BLOCKS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9]];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  return (
    <>
      {BLOCKS.map((b, i) => {
        const from = at[b[0]] - 2, to = i < BLOCKS.length - 1 ? at[BLOCKS[i + 1][0]] - 4 : 1e9;
        if (f < from || f > to + 8) return null;
        const out = ease(f, to - 4, to + 6);
        return (
          <div key={i} style={{ position: "absolute", left: PAD, right: PAD, top: 350, display: "flex", flexDirection: "column", gap: 14,
            opacity: 1 - out, transform: `translateY(${-out * 40}px)`, filter: out > 0.01 ? `blur(${out * 8}px)` : undefined }}>
            {b.map((l) => <Head key={l} text={CAP[l]} start={at[l]} size={l === 3 ? 130 : 80} stagger={l === 3 ? 4 : 3} slam={l === 3} />)}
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
  const step = f < at[6] - 4 ? 1 : f < at[7] - 4 ? 2 : 3;
  const prog = interpolate(f, [from, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: show, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: PAD, top: 262, display: "flex", alignItems: "center", gap: 14, font: `italic 400 30px/1 ${F.label}`, color: B.brassLt }}>
        <span style={{ width: 10, height: 10, background: B.brass }} />Check yours
      </div>
      <div style={{ position: "absolute", right: PAD, top: 268, font: `600 22px/1 ${F.ui}`, letterSpacing: "0.22em", color: B.mist }}>0{step} / 03</div>
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 312, height: 1.5, background: "rgba(207,174,116,0.35)", transform: `scaleX(${ease(f, from, from + 22)})`, transformOrigin: "left" }} />
      <div style={{ position: "absolute", left: PAD, right: PAD, top: 1500, height: 4, borderRadius: 4, background: "rgba(207,174,116,0.16)" }}>
        <div style={{ height: "100%", width: `${prog * 100}%`, borderRadius: 4, background: B.brass }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: StrangerTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E } = tl;
  const list: Hit[] = [
    [0, "boom", 0.4], ...[2, 7, 12, 17, 22, 27].map((a): Hit => [a, "key", 0.15]),
    [at[1], "pop", 0.35], [at[2] - 6, "whoosh", 0.3], [at[2] + 6, "tap", 0.5], [at[2] + 10, "pop", 0.35],
    [at[3], "boom", 0.4], [at[3], "tick", 0.55], [at[3] + 2, "riser", 0.22], [at[3] + 36, "ding", 0.28],
    ...[4, 12, 20].map((a): Hit => [at[4] + a, "pop", 0.3]),
    [at[5] + 2, "whoosh", 0.3], [at[5] + 12, "pop", 0.45], [at[5] + d[5] - 4, "tick", 0.5],
    [at[6] + 2, "whoosh", 0.22], [at[6] + 10, "pop", 0.45], [at[6] + d[6] - 4, "tick", 0.5],
    [at[7] + 2, "whoosh", 0.22], [at[7] + 12, "pop", 0.45], [at[7] + d[7] - 4, "tick", 0.5],
    [at[8] + 2, "riser", 0.2], ...[8, 12, 16].map((a): Hit => [at[8] + a, "pop", 0.3]), [at[8] + 30, "ding", 0.35],
    [at[9] + 8, "boom", 0.6], [at[9] + 8, "tap", 0.6],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.7], [s + E.t2 + 22, "pop", 0.4],
  ];
  return voiced ? list.map(([a, n, v]): Hit => [a, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: StrangerVoice }> = ({ voice }) => {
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
          <Audio src={staticFile(`vo/stranger-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

export const strangerDuration = (voice?: StrangerVoice) => strangerTimeline((voice && STRANGER_VOICES[voice]) || STRANGER_EST).total;

export const Stranger: React.FC<{ voice?: StrangerVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => strangerTimeline((voice && STRANGER_VOICES[voice]) || STRANGER_EST), [voice]);
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        <Sequence name="Drawing" durationInFrames={tl.worldDur}>
          <Ground><Drawing /><Captions /></Ground>
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head="Not sure what a stranger *sees?*" size={108} c={tl.E} /></WipeIn>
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
export const StrangerCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"What does a\nstranger *see?*"} />
  </Ground>
);
