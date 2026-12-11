// "Check yours: can customers reach you?" Reel 2, in the isometric 3D style: one small model
// town the camera moves around. The shop is "Example Co.", a placeholder, not a client.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease } from "./brand";
import { CoverTitle } from "./brand";
import { Box, Bill, Tag, project, Handset, Envelope, PinIcon, qpt, qpath, along, polyPath, type Pt, type View } from "./iso";
import { EndCard, WipeIn } from "./endcard";
import { contactTimeline, CONTACT_EST, T, type ContactTL } from "./contactTimeline";
import { CONTACT_VOICES, type ContactVoice } from "./contactVo";

const TL = React.createContext<ContactTL>(contactTimeline(CONTACT_EST));
const useTL = () => React.useContext(TL);

// ---------- the town (floor coordinates, 1000 x 1000) ----------
const TILT = 58;
const ANCHOR: Pt = [540, 1130]; // where the camera's focus point sits on screen
const CALL: [Pt, Pt, Pt] = [[200, 820], [232, 610], [345, 532]];
const FORM: [Pt, Pt, Pt] = [[150, 892], [430, 970], [668, 642]];
const RIVAL: [Pt, Pt, Pt] = [[200, 872], [540, 1010], [840, 922]];
const ROUTE: Pt[] = [[200, 860], [260, 860], [260, 720], [510, 720], [510, 588]];
const ROADS = ["M 0 720 H 1000", "M 260 0 V 1000", "M 720 0 V 1000", "M 0 300 H 1000"];
const PIN: Pt = [790, 420];
const PERSP = 2400, ORIGIN: Pt = [540, 760];
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });

type Cam = { fx: number; fy: number; s: number; rz: number };
const mix = (a: Cam, b: Cam, p: number): Cam => ({ fx: a.fx + (b.fx - a.fx) * p, fy: a.fy + (b.fy - a.fy) * p, s: a.s + (b.s - a.s) * p, rz: a.rz + (b.rz - a.rz) * p });

const useCam = (): Cam => {
  const f = useCurrentFrame();
  const { at } = useTL();
  const keys: [number, number, Cam][] = [
    [0, at[1] - 6, { fx: 165, fy: 810, s: 1.6, rz: -33 }],
    [at[1] - 6, at[1] + 8, { fx: 320, fy: 680, s: 1.08, rz: -37 }],
    [at[2] - 2, at[2] + 26, { fx: 520, fy: 580, s: 0.8, rz: -40 }],
    [at[4] - 10, at[4] + 16, { fx: 270, fy: 690, s: 1.12, rz: -44 }],
    [at[6] - 10, at[6] + 16, { fx: 420, fy: 760, s: 1.0, rz: -35 }],
    [at[8] - 10, at[8] + 16, { fx: 480, fy: 640, s: 0.8, rz: -40 }],
    [at[10] - 10, at[10] + 16, { fx: 580, fy: 820, s: 0.9, rz: -33 }],
    [at[11] - 8, at[11] + 22, { fx: 520, fy: 610, s: 0.78, rz: -38 }],
  ];
  let c: Cam = { fx: 150, fy: 840, s: 2.1, rz: -30 };
  for (const [a, b, k] of keys) if (f > a) c = mix(c, k, ease(f, a, b, 0, 1, Easing.inOut(Easing.cubic)));
  return { ...c, rz: c.rz + f * 0.012, s: c.s * (1 + 0.012 * Math.sin(f / 40)) };
};

// Rings spreading on the floor, like a phone ringing.
const Rings: React.FC<{ c: Pt; from: number; to: number; color?: string; max?: number }> = ({ c, from, to, color = B.brassLt, max = 120 }) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 24) return null;
  const fade = 1 - ease(f, to, to + 24);
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const age = f - from - k * 9;
        if (age < 0) return null;
        const t = (age % 27) / 27;
        return <circle key={k} cx={c[0]} cy={c[1]} r={16 + t * max} fill="none" stroke={color} strokeWidth={5 - t * 4} opacity={(1 - t) * 0.9 * fade} />;
      })}
    </g>
  );
};

const Pill: React.FC<{ n: string; text: string; done: number; muted?: boolean }> = ({ n, text, done, muted }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 28px 14px 14px", borderRadius: 999, background: muted ? B.mist : B.white,
    color: B.navy, font: `700 28px/1 ${F.ui}`, letterSpacing: "0.12em", textTransform: "uppercase", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
    <span style={{ position: "relative", width: 42, height: 42, display: "inline-block" }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: 42, border: `2px solid ${B.brass}`, display: "flex", alignItems: "center", justifyContent: "center",
        font: `italic 500 28px/1 ${F.head}`, color: B.brassDk, letterSpacing: 0, textTransform: "none", opacity: 1 - Math.min(1, done * 2) }}>{n}</span>
      {done > 0.01 && <span style={{ position: "absolute", left: -1, top: -1 }}><Tick p={Math.min(1.1, done)} size={44} draw={Math.min(1, done)} /></span>}
    </span>
    {text}
  </div>
);

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at, d } = useTL();
  const cam = useCam();
  const sp = (a: number, damping = 13, stiffness = 130) => spring({ frame: f - a, fps, config: { damping, stiffness } });
  const view = { rz: cam.rz, tilt: TILT };
  const pv: View = { ...cam, tilt: TILT, ax: ANCHOR[0], ay: ANCHOR[1], persp: PERSP, ox: ORIGIN[0], oy: ORIGIN[1] };
  const P = (x: number, y: number, z = 0) => project(pv, x, y, z);

  // hook: someone calls, the call gets half way, a question mark
  const floorIn = ease(f, -6, 4);
  const houseH = 110 * sp(-16, 12, 120);
  const shopH = 200 * sp(at[0] + 12, 14, 110);
  const hookLine = 0.5 * ease(f, at[1] + 2, at[1] + 18);
  const hookOut = ease(f, at[2], at[2] + 10);
  const qm = sp(at[1] + 14, 9, 200) * (1 - hookOut);
  // the three ways in rise on "Check three things"
  const st = [0, 1, 2].map((i) => sp(at[3] + 4 + i * 8, 11, 150));
  // 1. the call
  const tap = at[4] + Math.round(d[4] * 0.65);
  const callP = ease(f, tap + 4, at[5] + 6, 0, 1, Easing.inOut(Easing.quad));
  const callDone = sp(at[5] + d[5] - 2, 12, 180);
  const bubble = Math.max(sp(3, 10, 170) * (1 - ease(f, at[1] + 6, at[1] + 13)), sp(at[4] - 4, 11, 170) * (1 - ease(f, at[6] - 8, at[6])));
  const press = 1 - 0.16 * Math.sin(Math.PI * ease(f, tap - 3, tap + 5, 0, 1, Easing.linear));
  // 2. the form
  const launch = at[6] + Math.round(d[6] * 0.45), arrive = at[7] - 2;
  const envT = ease(f, launch, arrive, 0, 1, Easing.inOut(Easing.cubic));
  const env = qpt(envT, ...FORM);
  const flag = sp(arrive, 9, 190);
  const formDone = sp(at[7] + d[7] - 2, 12, 180);
  // 3. the map
  const road = (i: number) => ease(f, at[8] + 2 + i * 4, at[8] + 22 + i * 4);
  const routeP = ease(f, at[8] + Math.round(d[8] * 0.7), at[9] + d[9] - 4, 0, 1, Easing.inOut(Easing.quad));
  const car = along(routeP, ROUTE);
  const hop = 60 * Math.sin(Math.PI * ease(f, at[9] + d[9] - 10, at[9] + d[9] + 2, 0, 1, Easing.linear));
  const mapDone = sp(at[9] + d[9] - 2, 12, 180);
  // one breaks, they call someone else; then everything is fixed
  const brk = sp(at[10] + 8, 10, 200);
  const fix = ease(f, at[11] + 4, at[11] + 12);
  const broken = Math.min(1, brk) * (1 - fix);
  const rivalUp = at[10] + Math.round(d[10] * 0.45);
  const rivalH = 150 * sp(rivalUp, 12, 120) * (1 - ease(f, at[11] + 2, at[11] + 16));
  const rivalDraw = ease(f, rivalUp + 4, rivalUp + 22);
  const rivalOut = ease(f, at[11], at[11] + 10);
  const pulse = (i: number) => 1 + 0.2 * Math.sin(Math.PI * ease(f, at[11] + 12 + i * 6, at[11] + 22 + i * 6, 0, 1, Easing.linear));

  const callDraw = f < at[2] + 10 ? hookLine : callP;
  const callOp = f < at[2] + 10 ? 1 - hookOut : 1 - 0.55 * broken;
  const mid = qpt(0.5, ...CALL), brkAt = qpt(0.55, ...CALL);
  const sig = qpt(callP, ...CALL);

  return (
    <>
    <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: `${ORIGIN[0]}px ${ORIGIN[1]}px`, opacity: floorIn }}>
      <div style={{ position: "absolute", left: ANCHOR[0] - cam.fx, top: ANCHOR[1] - cam.fy, width: 1000, height: 1000, transformStyle: "preserve-3d",
        transformOrigin: `${cam.fx}px ${cam.fy}px`, transform: `rotateX(${TILT}deg) rotateZ(${cam.rz}deg) scale3d(${cam.s}, ${cam.s}, ${cam.s})` }}>
        {/* floor */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(19,35,58,0.94)", border: "2px solid rgba(207,174,116,0.45)",
          backgroundImage: "linear-gradient(rgba(207,174,116,0.13) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(207,174,116,0.13) 1.5px, transparent 1.5px)",
          backgroundSize: "50px 50px", boxShadow: "0 80px 160px rgba(0,0,0,0.65)" }} />
        <svg width={1000} height={1000} style={{ position: "absolute", left: 0, top: 0, transform: "translateZ(1px)", overflow: "visible" }}>
          {ROADS.map((r, i) => (
            <g key={r}>
              <path d={r} stroke="rgba(252,253,254,0.1)" strokeWidth={36} fill="none" {...draw(road(i))} />
              <path d={r} stroke="rgba(252,253,254,0.4)" strokeWidth={2.5} strokeDasharray="14 16" fill="none" opacity={road(i)} />
            </g>
          ))}
          <path d={polyPath(ROUTE)} fill="none" stroke={B.brassLt} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" {...draw(routeP)}
            opacity={1 - ease(f, at[10] - 8, at[10])} />
          {routeP > 0 && f < at[10] && <circle cx={car[0]} cy={car[1]} r={15} fill={B.white} stroke={B.brass} strokeWidth={5} />}
          <path d={qpath(...FORM)} fill="none" stroke={B.white} strokeWidth={3} strokeDasharray="10 12" opacity={0.6 * (envT > 0 ? 1 : 0) * (1 - ease(f, at[8] - 8, at[8]))}
            style={{ clipPath: `inset(0 ${(1 - envT) * 100}% 0 0)` }} />
          <path d={qpath(...CALL)} fill="none" stroke={broken > 0.5 ? B.mist : B.brassLt} strokeWidth={8} strokeLinecap="round" {...draw(callDraw)} opacity={callOp} />
          {callP > 0 && callP < 1 && <circle cx={sig[0]} cy={sig[1]} r={13} fill={B.white} />}
          <path d={qpath(...RIVAL)} fill="none" stroke={B.mist} strokeWidth={7} strokeLinecap="round" {...draw(rivalDraw)} opacity={1 - rivalOut} />
          <Rings c={[150, 840]} from={10} to={at[1] + 4} />
          <Rings c={[150, 840]} from={tap} to={tap + 10} color={B.white} />
          <Rings c={[345, 505]} from={at[5] + 4} to={at[5] + d[5] + 10} />
          <Rings c={[890, 910]} from={rivalUp + 18} to={at[11]} color={B.mist} />
          <ellipse cx={PIN[0]} cy={PIN[1] + 4} rx={26 * st[2]} ry={12 * st[2]} fill="rgba(0,0,0,0.45)" />
        </svg>

        {/* buildings */}
        <Box x={100} y={790} w={100} d={100} h={Math.max(1, houseH)} top="#DCE2EA" a="#F4F6F9" b="#C3CCD8" edge="rgba(15,29,48,0.25)">
          <div style={{ position: "absolute", left: 38, bottom: 0, width: 26, height: 50, background: B.ink }} />
          <div style={{ position: "absolute", left: 10, top: 20, width: 20, height: 22, background: B.mist }} />
          <div style={{ position: "absolute", right: 10, top: 20, width: 20, height: 22, background: B.mist }} />
        </Box>
        {shopH > 0.5 && (
          <Box x={420} y={400} w={180} d={180} h={shopH} top={B.brass} a="#1D3352" b="#14263F">
          <div style={{ position: "absolute", left: 14, right: 14, top: 16, height: 34, background: B.brassLt, display: "flex", alignItems: "center",
            justifyContent: "center", font: `800 17px/1 ${F.ui}`, letterSpacing: "0.16em", color: B.navy }}>EXAMPLE CO.</div>
          <div style={{ position: "absolute", left: 18, top: 72, width: 36, height: 50, background: "rgba(252,253,254,0.85)" }} />
          <div style={{ position: "absolute", right: 18, top: 72, width: 36, height: 50, background: B.brassLt }} />
          <div style={{ position: "absolute", left: 66, bottom: 0, width: 48, height: 84, background: B.navy, border: `2px solid ${B.brassLt}`, borderBottom: "none" }} />
        </Box>
        )}
        {st[0] > 0.02 && <Box x={320} y={480} w={50} d={50} h={Math.max(1, 130 * st[0])} top={B.white} a="#22395A" b="#17294A"
          topContent={<div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Handset size={34} color={B.brassDk} sw={2.4} /></div>} />}
        {st[1] > 0.02 && (
          <Box x={640} y={600} w={56} d={40} h={70 * st[1]} top={B.brassLt} a={B.brass} b={B.brassDk}>
            <div style={{ position: "absolute", left: 12, right: 12, top: 16, height: 5, background: B.navy }} />
          </Box>
        )}
        {rivalH > 0.5 && (
          <Box x={840} y={860} w={100} d={100} h={rivalH} top="#8A96A6" a="#5D6B7E" b="#4A5768" edge="rgba(174,184,198,0.4)">
            <div style={{ position: "absolute", left: 12, top: 22, width: 30, height: 34, background: "rgba(252,253,254,0.35)" }} />
            <div style={{ position: "absolute", right: 12, top: 22, width: 30, height: 34, background: "rgba(252,253,254,0.35)" }} />
          </Box>
        )}

        {/* things standing up */}
        <Bill x={PIN[0]} y={PIN[1]} z={hop} {...view} s={st[2]}><PinIcon size={92} fill={B.brassLt} hole={B.navy} /></Bill>
        {st[1] > 0.05 && (
          <Bill x={694} y={606} z={70 * st[1]} {...view}>
            <svg width={60} height={70} viewBox="0 0 60 70" style={{ overflow: "visible", transform: `rotate(${(1 - flag) * 90}deg)`, transformOrigin: "6px 70px" }}>
              <rect x={3} y={8} width={6} height={62} fill={B.white} /><rect x={9} y={8} width={34} height={22} fill={B.brassDk} />
            </svg>
          </Bill>
        )}
      </div>
    </AbsoluteFill>
    <AbsoluteFill style={{ opacity: floorIn }}>
      {(() => { const a = P(150, 840, houseH + 24); return (
        <Tag at={a} s={bubble * 1.3 * press * a.k}>
          <div style={{ position: "relative", width: 104, height: 104, borderRadius: 104, background: B.white, display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ position: "absolute", left: 40, bottom: -11, width: 24, height: 24, background: B.white, transform: "rotate(45deg)" }} />
            <div style={{ position: "relative" }}><Handset size={56} color={B.brassDk} sw={2.2} /></div>
          </div>
        </Tag>); })()}
      {(() => { const a = P(mid[0], mid[1], 30); return (
        <Tag at={a} s={qm * 1.2 * a.k}>
          <div style={{ width: 116, height: 116, borderRadius: 116, background: B.brass, display: "flex", alignItems: "center", justifyContent: "center",
            font: `italic 500 96px/1 ${F.head}`, color: B.white, boxShadow: "0 18px 40px rgba(0,0,0,0.45)", paddingTop: 8, boxSizing: "border-box" }}>?</div>
        </Tag>); })()}
      {envT > 0 && envT < 1 && (() => { const a = P(env[0], env[1], 24 + Math.sin(Math.PI * envT) * 170); return (
        <Tag at={a} s={1.2 * a.k}>
          <div style={{ width: 96, height: 72, borderRadius: 10, background: B.white, display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `rotate(${Math.sin(envT * 9) * 6}deg)` }}><Envelope size={58} color={B.navy} sw={1.8} /></div>
        </Tag>); })()}
      {(() => { const a = P(brkAt[0], brkAt[1], 30); return (
        <Tag at={a} s={broken * 1.1 * a.k}>
          <svg width={90} height={90} viewBox="0 0 90 90" style={{ display: "block" }}>
            <circle cx={45} cy={45} r={45} fill={B.white} />
            <path d="M30 30 L60 60 M60 30 L30 60" stroke={B.navy} strokeWidth={8} strokeLinecap="round" />
          </svg>
        </Tag>); })()}
      {(() => { const a = P(345, 505, 130 * st[0] + 26); return <Tag at={a} s={st[0] * 1.3 * pulse(0) * a.k}><Pill n="1" text="Call" done={callDone * (1 - broken)} /></Tag>; })()}
      {(() => { const a = P(668, 620, 70 * st[1] + 26); return <Tag at={a} s={st[1] * 1.3 * pulse(1) * a.k}><Pill n="2" text="Form" done={formDone} /></Tag>; })()}
      {(() => { const a = P(PIN[0], PIN[1], 118 * st[2] + 24 + hop); return <Tag at={a} s={st[2] * 1.3 * pulse(2) * a.k}><Pill n="3" text="Map" done={mapDone} /></Tag>; })()}
      {rivalH > 2 && (() => { const a = P(890, 910, rivalH + 26); return (
        <Tag at={a} s={1.3 * Math.min(1, rivalH / 100) * a.k}>
          <div style={{ padding: "14px 26px", borderRadius: 999, background: B.mist, color: B.navy, font: `700 26px/1 ${F.ui}`, letterSpacing: "0.12em",
            textTransform: "uppercase", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>Someone else</div>
        </Tag>); })()}
    </AbsoluteFill>
    </>
  );
};

// ---------- words ----------
const CAP = [
  "Someone wants to *call* you.",
  "Can *they?*",
  "Open your *contact page* on your phone.",
  "Check *three things.*",
  "Tap your *phone number.*",
  "It should *start a call.*",
  "Send yourself a message through *the form.*",
  "Did it *arrive?*",
  "Tap your *address.*",
  "It should *open a map.*",
  "If one is *broken,* they call someone else.",
  "Check all *three* today.",
];
const BLOCKS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10], [11]];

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
          <div key={i} style={{ position: "absolute", left: PAD, right: PAD, top: 350, display: "flex", flexDirection: "column", gap: 18,
            opacity: 1 - out, transform: `translateY(${-out * 40}px)`, filter: out > 0.01 ? `blur(${out * 8}px)` : undefined }}>
            {b.map((l) => <Head key={l} text={CAP[l]} start={at[l]} size={l === 1 ? 140 : 84} stagger={l === 1 ? 4 : 3} slam={l === 1} />)}
          </div>
        );
      })}
    </>
  );
};

// Keeps the words readable where the back of the town rises behind them.
const Fog: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(to bottom, rgba(15,29,48,0.95) 0px, rgba(15,29,48,0.8) 500px, rgba(15,29,48,0) 660px)" }} />
);

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const { at, worldDur } = useTL();
  const from = at[4] - 8, to = worldDur - 4;
  const show = ease(f, from, from + 10) * (1 - ease(f, to - 10, to));
  if (show <= 0) return null;
  const step = f < at[6] - 6 ? 1 : f < at[8] - 6 ? 2 : 3;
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

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  const o = f >= at[1] ? interpolate(f, [at[1], at[1] + 4], [0.45, 0], clamp) : 0;
  return o > 0 ? <AbsoluteFill style={{ background: B.white, opacity: o, pointerEvents: "none" }} /> : null;
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: ContactTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E } = tl;
  const tap = at[4] + Math.round(d[4] * 0.65), launch = at[6] + Math.round(d[6] * 0.45), arrive = at[7] - 2, rivalUp = at[10] + Math.round(d[10] * 0.45);
  const list: Hit[] = [
    [0, "boom", 0.45], [2, "pop", 0.35], [8, "pop", 0.4], [14, "ding", 0.2], [34, "ding", 0.16], [at[0] + 12, "pop", 0.3],
    [at[1] - 6, "whoosh", 0.45], [at[1], "boom", 0.45], [at[1], "tick", 0.6], [at[1] + 14, "pop", 0.45],
    [at[2] - 2, "whoosh", 0.3], ...[0, 1, 2].map((i): Hit => [at[3] + 4 + i * 8, "pop", 0.42]),
    [at[4] - 10, "whoosh", 0.3], [tap, "tap", 0.65], [tap + 4, "whoosh", 0.18], [at[5] + 4, "ding", 0.3], [at[5] + 16, "ding", 0.22],
    [at[5] + d[5] - 2, "tick", 0.5], [at[5] + d[5] - 2, "pop", 0.35],
    [at[6] - 10, "whoosh", 0.3], [launch, "whoosh", 0.3], [arrive, "tap", 0.6], [arrive + 2, "pop", 0.4], [at[7] + d[7] - 2, "tick", 0.5],
    [at[8] - 10, "whoosh", 0.3], ...[0, 1, 2, 3].map((i): Hit => [at[8] + 4 + i * 4, "tick", 0.22]),
    [at[8] + Math.round(d[8] * 0.7), "whoosh", 0.2], [at[9] + d[9] - 6, "pop", 0.45], [at[9] + d[9] - 2, "tick", 0.5],
    [at[10] - 10, "whoosh", 0.3], [at[10] + 8, "boom", 0.5], [at[10] + 8, "tap", 0.55], [rivalUp, "pop", 0.4], [rivalUp + 20, "ding", 0.2],
    [at[11] - 8, "whoosh", 0.35], ...[0, 1, 2].map((i): Hit => [at[11] + 12 + i * 6, "pop", 0.4]), [at[11] + 32, "ding", 0.4],
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.7], [s + E.t2 + 22, "pop", 0.4],
  ];
  return voiced ? list.map(([a, n, v]): Hit => [a, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: ContactVoice }> = ({ voice }) => {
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
          <Audio src={staticFile(`vo/contact-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

export const contactDuration = (voice?: ContactVoice) => contactTimeline((voice && CONTACT_VOICES[voice]) || CONTACT_EST).total;

export const Contact: React.FC<{ voice?: ContactVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => contactTimeline((voice && CONTACT_VOICES[voice]) || CONTACT_EST), [voice]);
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        <Sequence name="Town" durationInFrames={tl.worldDur}>
          <Ground><World /><Fog /><Captions /></Ground>
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head="Not sure yours *work?*" c={tl.E} /></WipeIn>
        </Sequence>
        <Hud />
        <Flash />
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560.
export const ContactCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"Can customers\n*reach you?*"} />
  </Ground>
);
