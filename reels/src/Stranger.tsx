// "Check yours: what a stranger sees first." Reel 3, in the blueprint style: a home page drawn
// on a phone, with a dashed line where the screen ends. The business shown, "Example Roofing", is
// a placeholder, not a client.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Hud, Tick, CoverTitle, clamp, ease, shake } from "./brand";
import { Handset, PinIcon } from "./iso";
import { EndCard, WipeIn } from "./endcard";
import { strangerTimeline, STRANGER_EST, T, MOVE_LEN, type StrangerTL } from "./strangerTimeline";
import { STRANGER_VOICES, type StrangerVoice } from "./strangerVo";

const TL = React.createContext<StrangerTL>(strangerTimeline(STRANGER_EST));
const useTL = () => React.useContext(TL);

// ---------- the page, in pixels at camera scale 1 ----------
const SX0 = 92, SX1 = 640, SW = SX1 - SX0; // the phone screen: 548 wide, never drawn smaller
const SY0 = 564, FOLD = 1250, SH = FOLD - SY0; // its top, and its bottom edge: the line
const RAD = 44, GY = 1640; // corner radius; where the faint rest of the page ends
const MX = (SX0 + SX1) / 2;
const NAVY = SY0 + 80; // the rule under the page's top bar
const PH = FOLD - NAVY; // height of the photo when it fills the screen
const PX = SX0 + 26; // left edge of the page's copy
// the three things: where each sits above the line, and where it waits below it
const ITEM = [{ y: 666, h: 76 }, { y: 798, h: 44 }, { y: 897, h: 78 }];
const WAIT = [FOLD + 34, FOLD + 122, FOLD + 176];
const PHOTO_TOP = [NAVY, 770, 866, 1006]; // the photo gives way a step for each thing that arrives
const LEAD_X = 680, NOTE_X = 694; // where leader lines end and the notes start
const NUDGE = 120; // how far the page creeps up on "Don't scroll."
const LOAD = [8, 24, 40], WELCOME = [56, 64]; // the hook: when each band of the photo and each line of the welcome loads
const NO_Y = 1024; // the no-scroll mark sits over the house, clear of the welcome
const STAMP = { x: 806, y: 1390, d: 220 }; // lower right of the sheet, clear of the phone and the notes

const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const c01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- camera ----------
// The camera puts page point (cx, cy) at the middle of the frame, at scale s.
type Cam = { cx: number; cy: number; s: number };
const camFor = (top: number, s: number): Cam => ({ cx: MX, cy: SY0 + (960 - top) / s, s }); // phone centred, its top at `top`
const CAM_OPEN = camFor(574, 1.25), CAM_HOOK = camFor(566, 1.28); // the hook: a slow push
const CAM_LOOK = camFor(432, 1.5); // "What can you see?": the screen nearly fills the safe area
const CAM_NOTES: Cam = { cx: 540, cy: 960, s: 1 }; // phone on the left, notes on the right
const mix = (a: Cam, b: Cam, p: number): Cam => ({ cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), s: lerp(a.s, b.s, p) });
const camCss = (c: Cam): React.CSSProperties => ({ transformOrigin: "0 0", transform: `translate(${540 - c.cx * c.s}px, ${960 - c.cy * c.s}px) scale(${c.s})` });
const useCam = (): Cam => {
  const f = useCurrentFrame();
  const { at } = useTL();
  let c = mix(CAM_OPEN, CAM_HOOK, ease(f, 0, at[1], 0, 1, Easing.out(Easing.quad)));
  c = mix(c, CAM_LOOK, ease(f, at[3] - 6, at[3] + 14));
  c = mix(c, CAM_NOTES, ease(f, at[4] - 8, at[4] + 16));
  return { ...c, s: c.s * (1 + 0.004 * (1 + Math.sin(f / 45))) }; // a slow breath that never takes the scale under its set value
};

// ---------- the example page's pieces ----------
// The photo: a tonal picture of a house under a brass roof, 548 x 606, drawn to sit on its bottom
// edge so the roof stays in view when the photo is cut down to a strip.
const Photo: React.FC<{ id?: string }> = ({ id = "st" }) => (
  <svg width={SW} height={PH} viewBox={`0 0 ${SW} ${PH}`} style={{ position: "absolute", left: 0, bottom: 0, display: "block" }}>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C3658" /><stop offset="0.55" stopColor="#3A5A80" /><stop offset="0.9" stopColor="#7C8A98" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="rgba(227,200,145,0.7)" /><stop offset="1" stopColor="rgba(227,200,145,0)" />
      </radialGradient>
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="rgba(15,29,48,0.5)" /><stop offset="1" stopColor="rgba(15,29,48,0)" />
      </linearGradient>
    </defs>
    <rect width={SW} height={PH} fill={`url(#${id}-sky)`} />
    <rect width={SW} height={300} fill={`url(#${id}-top)`} />
    <circle cx={452} cy={404} r={120} fill={`url(#${id}-glow)`} />
    <circle cx={452} cy={404} r={38} fill="#E9D3A4" />
    <rect x={54} y={286} width={150} height={20} rx={10} fill="rgba(252,253,254,0.2)" />
    <rect x={96} y={312} width={104} height={16} rx={8} fill="rgba(252,253,254,0.14)" />
    <rect x={382} y={254} width={120} height={18} rx={9} fill="rgba(252,253,254,0.16)" />
    {/* hills, ground, path */}
    <path d="M0 512 C 90 456 170 474 262 500 S 430 446 548 486 V 606 H 0 Z" fill="#27476A" />
    <rect x={0} y={546} width={SW} height={60} fill="#172B45" />
    <path d="M214 548 H252 L286 606 H184 Z" fill="#3A5676" />
    {/* the house */}
    <rect x={300} y={388} width={30} height={56} fill="#8A6A35" stroke="#FCFDFE" strokeWidth={2.5} />
    <rect x={126} y={462} width={216} height={86} fill="#DCE2EA" />
    <rect x={270} y={462} width={72} height={86} fill="#B9C3D0" />
    <rect x={126} y={462} width={216} height={86} fill="none" stroke="#FCFDFE" strokeWidth={2.5} />
    <path d="M92 474 L234 370 L376 474 Z" fill="#B08D57" stroke="#FCFDFE" strokeWidth={3} strokeLinejoin="round" />
    {[400, 424, 448].map((y) => { const hw = ((y - 370) / 104) * 142 - 16; return <path key={y} d={`M ${234 - hw} ${y} H ${234 + hw}`} stroke="#8A6A35" strokeWidth={3} strokeLinecap="round" />; })}
    <rect x={216} y={494} width={38} height={54} rx={2} fill="#13233A" />
    <rect x={150} y={486} width={44} height={36} fill="#E9D3A4" stroke="#13233A" strokeWidth={2.5} />
    <rect x={280} y={486} width={44} height={36} fill="#E9D3A4" stroke="#13233A" strokeWidth={2.5} />
    <path d="M172 486 V522 M150 504 H194 M302 486 V522 M280 504 H324" stroke="#13233A" strokeWidth={2.5} />
    <circle cx={58} cy={532} r={32} fill="#1D3A59" /><circle cx={96} cy={542} r={22} fill="#1D3A59" />
    <circle cx={474} cy={538} r={26} fill="#1D3A59" /><circle cx={508} cy={546} r={18} fill="#1D3A59" />
  </svg>
);

const HeadCopy: React.FC = () => (
  <div style={{ font: `500 76px/76px ${F.head}`, letterSpacing: "-0.01em", color: B.white, whiteSpace: "nowrap" }}>Roof repairs.</div>
);
const WhereCopy: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, height: 44, font: `600 34px/44px ${F.ui}`, color: B.white, whiteSpace: "nowrap" }}>
    <PinIcon size={30} fill={B.brassLt} hole={B.navy} />Serving the Northshore
  </div>
);
const BtnCopy: React.FC = () => (
  <div style={{ width: 262, height: 78, borderRadius: 12, background: B.brass, display: "flex", alignItems: "center", justifyContent: "center", gap: 14,
    font: `700 34px/1 ${F.ui}`, color: B.navy, whiteSpace: "nowrap" }}>
    <Handset size={34} color={B.navy} sw={2.4} />Call now
  </div>
);
const COPY = [HeadCopy, WhereCopy, BtnCopy];

// The page's top bar: the example business's name and a menu icon.
const NavBar: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: PX, top: SY0 + 25, font: `800 30px/30px ${F.ui}`, letterSpacing: "0.08em", color: B.white, whiteSpace: "nowrap" }}>EXAMPLE ROOFING</div>
    {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: SX1 - 26 - 40, top: SY0 + 27 + k * 12, width: 40, height: 4, borderRadius: 4, background: B.white }} />)}
    <div style={{ position: "absolute", left: SX0, width: SW, top: NAVY - 1, height: 2, background: "rgba(252,253,254,0.4)" }} />
  </>
);

// One of the three things, with its brass highlight for the trip above the line and the leader
// line that later runs level from its right end to its note.
const Item: React.FC<{ y: number; h: number; o: number; hl: number; lift: number; lead: number; glow: number; children: React.ReactNode }> =
  ({ y, h, o, hl, lift, lead, glow, children }) => (
    <div style={{ position: "absolute", left: PX, top: y, width: LEAD_X - PX, height: h, display: "flex", alignItems: "center", opacity: o, zIndex: hl > 0.01 ? 2 : 1 }}>
      <div style={{ position: "relative", flex: "none", transformOrigin: "0 50%", transform: `scale(${1 + 0.04 * lift})` }}>
        <div style={{ position: "absolute", left: -16, right: -16, top: -12, bottom: -12, borderRadius: 14, border: `3px solid ${B.brassLt}`, background: "rgba(15,29,48,0.94)",
          boxShadow: `0 0 30px rgba(207,174,116,0.6), 0 ${8 + 18 * lift}px ${24 + 16 * lift}px rgba(0,0,0,0.5)`, opacity: hl }} />
        {glow > 0.01 && <div style={{ position: "absolute", left: -16, right: -16, top: -12, bottom: -12, borderRadius: 14, border: `3px solid ${B.brassLt}`,
          boxShadow: "0 0 26px rgba(207,174,116,0.7)", opacity: glow }} />}
        <div style={{ position: "relative" }}>{children}</div>
      </div>
      <div style={{ flex: 1, marginLeft: 24, display: "flex", alignItems: "center", opacity: lead > 0.001 ? 1 : 0 }}>
        <span style={{ flex: "none", width: 12, height: 12, borderRadius: 12, background: B.brassLt, transform: `scale(${c01(lead * 5)})` }} />
        <span style={{ flex: 1, height: 2.5, background: B.brassLt, transformOrigin: "0 50%", transform: `scaleX(${lead})` }} />
      </div>
    </div>
  );

// A level leader line from a dot at (x, y) to the notes column.
const Leader: React.FC<{ x: number; y: number; p: number; color: string; o?: number; dot?: boolean }> = ({ x, y, p, color, o = 1, dot = true }) =>
  p <= 0 || o <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 6, top: y - 6, width: LEAD_X - x + 6, height: 12, display: "flex", alignItems: "center", opacity: o }}>
      <span style={{ flex: "none", width: 12, height: 12, borderRadius: 12, background: color, transform: `scale(${dot ? c01(p * 5) : 0})` }} />
      <span style={{ flex: 1, height: 2.5, background: color, transformOrigin: "0 50%", transform: `scaleX(${c01(p / 0.6)})` }} />
    </div>
  );

// A note in the right-hand column. With a number, the number sits on the leader line and the
// label under it; without, the label is centred on the line.
const Note: React.FC<{ y: number; n?: string; lines: string[]; p: number; tick?: number; color?: string; o?: number }> =
  ({ y, n, lines, p, tick = 0, color = B.brassLt, o = 1 }) => {
    if (p <= 0 || o <= 0) return null;
    return (
      <div style={{ position: "absolute", left: NOTE_X, top: n ? y - 26 : y - lines.length * 20, opacity: o * p, transform: `translateX(${(1 - p) * -18}px)` }}>
        {n && (
          <div style={{ display: "flex", alignItems: "center", gap: 14, height: 52, marginBottom: 6 }}>
            <span style={{ font: `italic 500 58px/52px ${F.head}`, color: B.white }}>{n}</span>
            {tick > 0.01 && <Tick p={Math.min(1.12, tick)} size={40} draw={Math.min(1, tick)} />}
          </div>
        )}
        {lines.map((l, k) => (
          <div key={k} style={{ font: `700 34px/40px ${F.ui}`, letterSpacing: "0.06em", textTransform: "uppercase", color, whiteSpace: "nowrap" }}>{l}</div>
        ))}
      </div>
    );
  };

const Drawing: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at, cue } = useTL();
  const cam = useCam();
  const sp = (a: number, damping = 13, stiffness = 140) => spring({ frame: f - a, fps, config: { damping, stiffness } });
  const swell = (a: number, len: number) => (f <= a || f >= a + len ? 0 : Math.sin((Math.PI * (f - a)) / len));

  // 0-3 s: the phone is already drawn and the home page loads into it, piece by piece
  const load = LOAD.reduce((s, a) => s + ease(f, a, a + 7), 0) / LOAD.length;
  const barP = interpolate(f, [0, LOAD[0], LOAD[2] + 7, WELCOME[1] + 14], [0.1, 0.24, 0.74, 1], clamp), barO = 1 - ease(f, WELCOME[1] + 16, WELCOME[1] + 26);
  const wel = WELCOME.map((a) => ease(f, a, a + 12));
  // "On your phone.": brass corners around the phone
  const corners = ease(f, at[1] - 2, at[1] + 12), phoneLit = swell(at[1], 20) + swell(at[9] + 2, 34);
  // "Don't scroll.": the line is drawn, the page creeps up and is stopped
  const foldP = ease(f, at[2] - 4, at[2] + 10, 0, 1, Easing.out(Easing.cubic));
  const chipIn = ease(f, cue.snap + 2, cue.snap + 12), below = ease(f, at[2] + 2, at[2] + 14);
  const back = f < cue.snap ? 0 : spring({ frame: f - cue.snap, fps, config: { damping: 15, stiffness: 300 } });
  const scroll = NUDGE * ease(f, cue.nudge, cue.snap, 0, 1, Easing.out(Easing.quad)) * (1 - back);
  const jolt = shake(f, cue.snap, 8, 1.1);
  const no = sp(cue.snap, 11, 210), noO = 1 - ease(f, at[3] - 9, at[3] - 2);
  // the stranger's look: a scan down the screen, twice
  const scans: [number, number][] = [[at[3] + 4, at[3] + 38], [at[8] + 2, at[8] + 32]];
  const [sa, sb] = scans[f < at[8] - 10 ? 0 : 1];
  const scanP = ease(f, sa, sb, 0, 1, Easing.inOut(Easing.quad));
  const scanOn = f > sa - 4 && f < sb + 6 ? Math.min(1, 1.5 * Math.sin(Math.PI * c01((f - sa + 4) / (sb - sa + 10)))) : 0;
  const beamY = lerp(SY0, FOLD, scanP);
  const pulse = (y: number) => (f > at[8] ? scanOn * Math.exp(-(((beamY - y) / 64) ** 2)) : 0);
  // the page as it is: the three things wait below the line, in plain sight
  const waitIn = [0, 1, 2].map((i) => ease(f, at[4] + 2 + i * 4, at[4] + 12 + i * 4));
  const notesO = 1 - ease(f, cue.move[0] - 5, cue.move[0] + 3);
  // "What they need" brackets whatever is still waiting, and goes when the last one leaves
  const needTop = WAIT[0] + 4 + (WAIT[1] - WAIT[0]) * ease(f, cue.move[0], cue.move[0] + 10) + (WAIT[2] - WAIT[1]) * ease(f, cue.move[1], cue.move[1] + 10);
  const needBot = WAIT[2] + 74, needY = (needTop + needBot) / 2, needO = 1 - ease(f, cue.move[2] - 8, cue.move[2]);
  const restO = 1 - ease(f, at[9] - 2, at[9] + 8);
  // then each one travels up above the line, and the photo gives way
  const wake = cue.move.map((m) => ease(f, m - 8, m - 1));
  const trav = cue.move.map((m) => ease(f, m, m + MOVE_LEN));
  const hl = cue.move.map((m, i) => wake[i] * (1 - ease(f, m + MOVE_LEN + 3, m + MOVE_LEN + 15)));
  const lead = [5, 6, 7].map((l) => ease(f, at[l] + 12, at[l] + 24, 0, 1, Easing.out(Easing.cubic)));
  const noteP = [5, 6, 7].map((l) => ease(f, at[l] + 18, at[l] + 30));
  const ticks = cue.tick.map((a) => sp(a, 11, 180));
  const photoTop = PHOTO_TOP[0] + cue.move.reduce((s, m, i) => s + (PHOTO_TOP[i + 1] - PHOTO_TOP[i]) * ease(f, m - 2, m + 11), 0);
  const welO = 1 - ease(f, cue.move[0] - 4, cue.move[0] + 5);
  const bodyIn = ease(f, cue.move[2] + 20, cue.move[2] + 36);
  const stamp = sp(cue.stamp, 20, 260); // lands once and settles, no bounce

  const outline = phoneLit > 0.01 ? B.brassLt : B.white;
  const peek = f < at[4] - 8; // until the pull-back, the things below the line only show when the page is nudged

  return (
    <AbsoluteFill style={camCss(cam)}>
      {/* the rest of the page, below the line */}
      <div style={{ position: "absolute", left: SX0, top: FOLD, width: SW, height: GY - FOLD, overflow: "hidden",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)", maskImage: "linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)" }}>
        {[420, 380, 440, 300].map((w, k) => (
          <div key={k} style={{ position: "absolute", left: PX - SX0, top: 52 + k * 36, width: w, height: 12, borderRadius: 6, background: "rgba(174,184,198,0.4)",
            opacity: ease(f, cue.move[2] + 20 + k * 3, cue.move[2] + 34 + k * 3), transform: `translateX(${(1 - bodyIn) * -16}px)` }} />
        ))}
      </div>

      {/* the page on the screen, clipped to the phone's rounded corners */}
      <div style={{ position: "absolute", left: SX0, top: SY0, width: SW, height: SH, borderRadius: RAD, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -SX0, top: -SY0, width: 1080, height: 1920, transform: `translate(${jolt}px, ${-scroll}px)` }}>
          <NavBar />
          <div style={{ position: "absolute", left: SX0, top: photoTop, width: SW, height: FOLD - photoTop, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, width: SW, height: PH }}>
              {load < 1 && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(174,184,198,0.09)", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, bottom: 0, width: 260, left: -260 + ((f * 26) % (SW + 260)),
                    background: "linear-gradient(90deg, rgba(174,184,198,0), rgba(174,184,198,0.12), rgba(174,184,198,0))" }} />
                  <svg width={132} height={132} viewBox="-66 -66 132 132" style={{ position: "absolute", left: SW / 2 - 66, top: PH * 0.5 - 66, transform: `rotate(${f * 15}deg)` }}>
                    <circle r={50} fill="none" stroke="rgba(207,174,116,0.22)" strokeWidth={9} />
                    <path d="M 0 -50 A 50 50 0 0 1 50 0" stroke={B.brassLt} strokeWidth={9} fill="none" strokeLinecap="round" />
                  </svg>
                </div>
              )}
              <div style={{ position: "absolute", inset: 0, clipPath: load < 1 ? `inset(0 0 ${(1 - load) * 100}% 0)` : undefined }}><Photo /></div>
              {load > 0.001 && load < 0.999 && <div style={{ position: "absolute", left: 0, right: 0, top: load * PH - 2, height: 4, background: B.brassLt, boxShadow: "0 0 18px rgba(207,174,116,0.9)" }} />}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 2.5, background: B.white, opacity: ease(f, cue.move[0], cue.move[0] + 8) }} />
          </div>
          {welO > 0.001 && ["Welcome to", "our website"].map((w, k) => (
            <div key={k} style={{ position: "absolute", left: SX0, width: SW, top: NAVY + 84 + k * 74, textAlign: "center", font: `italic 400 64px/74px ${F.head}`, color: B.white,
              opacity: wel[k] * welO, transform: `translateY(${(1 - wel[k]) * 22}px)`, textShadow: "0 2px 16px rgba(15,29,48,0.85)" }}>{w}</div>
          ))}
          {barO > 0.001 && <div style={{ position: "absolute", left: SX0, top: NAVY - 3, width: SW * barP, height: 6, background: B.brassLt, opacity: barO, boxShadow: "0 0 14px rgba(207,174,116,0.8)" }} />}
          {peek && <div style={{ position: "absolute", left: SX0, width: SW, top: FOLD, height: NUDGE + 40, background: B.navy }} />}
          {peek && COPY.map((C, i) => <div key={i} style={{ position: "absolute", left: PX, top: WAIT[i] }}><C /></div>)}
          {scanOn > 0.01 && (
            <div style={{ position: "absolute", left: SX0, width: SW, top: beamY - 90, height: 180, opacity: scanOn,
              background: "linear-gradient(to bottom, rgba(207,174,116,0) 0%, rgba(207,174,116,0.3) 50%, rgba(207,174,116,0) 100%)" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 88, height: 4, background: B.brassLt }} />
            </div>
          )}
        </div>
        {no > 0.01 && noO > 0.001 && <div style={{ position: "absolute", inset: 0, background: "rgba(15,29,48,0.42)", opacity: Math.min(1, no) * noO }} />}
      </div>

      {/* the phone, its corners, and the line where the screen ends */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M ${SX0} ${FOLD - RAD} V ${GY} M ${SX1} ${FOLD - RAD} V ${GY}`} stroke={B.white} strokeWidth={2.5} strokeDasharray="10 12" opacity={0.4 * below} />
        <path d={`M ${SX0 - 6} ${SY0 + 96} v 56 M ${SX0 - 6} ${SY0 + 176} v 56 M ${SX1 + 6} ${SY0 + 36} v 46`} stroke={outline} strokeWidth={5} strokeLinecap="round" />
        <rect x={SX0} y={SY0} width={SW} height={SH} rx={RAD} fill="none" stroke={outline} strokeWidth={4 + 2 * Math.min(1, phoneLit)} />
        {phoneLit > 0.01 && <rect x={SX0} y={SY0} width={SW} height={SH} rx={RAD} fill="none" stroke={B.brassLt} strokeWidth={14} opacity={0.3 * Math.min(1, phoneLit)} />}
        <path d={`M ${SX0 - 16} ${SY0 + 34} V ${SY0 - 16} H ${SX0 + 34} M ${SX1 - 34} ${SY0 - 16} H ${SX1 + 16} V ${SY0 + 34}`}
          stroke={B.brassLt} strokeWidth={3.5} fill="none" strokeLinecap="round" {...draw(corners)} opacity={(corners > 0 ? 1 : 0) * (1 - 0.45 * ease(f, at[4], at[4] + 12))} />
        <path d={`M ${SX0 - 16} ${FOLD - 34} V ${FOLD + 16} H ${SX0 + 34} M ${SX1 - 34} ${FOLD + 16} H ${SX1 + 16} V ${FOLD - 34}`}
          stroke={B.brassLt} strokeWidth={3.5} fill="none" strokeLinecap="round" {...draw(corners)} opacity={(corners > 0 ? 1 : 0) * (1 - foldP)} />
        <path d={`M 24 ${FOLD} H ${24 + 1032 * foldP}`} stroke={B.brass} strokeWidth={5 + 4 * pulse(FOLD)} strokeDasharray="18 12" opacity={foldP > 0 ? 1 : 0} />
      </svg>
      {chipIn > 0.001 && (
        <div style={{ position: "absolute", left: MX - 300, width: 600, top: FOLD - 24, display: "flex", justifyContent: "center", opacity: chipIn }}>
          <div style={{ height: 48, padding: "0 22px", borderRadius: 24, background: B.navy, border: `2px solid ${B.brass}`, font: `italic 400 30px/44px ${F.label}`, color: B.brassLt,
            whiteSpace: "nowrap", boxSizing: "border-box", boxShadow: `0 0 ${30 * pulse(FOLD)}px rgba(207,174,116,${0.8 * pulse(FOLD)})` }}>Below this line, they have to scroll</div>
        </div>
      )}

      {/* the three things: waiting below the line, then moved above it one at a time */}
      {!peek && COPY.map((C, i) => (
        <Item key={i} y={lerp(WAIT[i], ITEM[i].y, trav[i])} h={ITEM[i].h} o={waitIn[i] * lerp(0.8, 1, wake[i])} hl={hl[i]}
          lift={Math.sin(Math.PI * trav[i])} lead={lead[i]} glow={pulse(ITEM[i].y + ITEM[i].h / 2)}><C /></Item>
      ))}

      {/* "Don't scroll." */}
      {no > 0.01 && noO > 0.001 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: Math.min(1, no * 1.5) * noO }}>
          <g transform={`translate(${MX} ${NO_Y}) scale(${no})`}>
            <circle r={108} fill="rgba(15,29,48,0.94)" />
            <path d="M 0 -76 L 28 -42 H 9 V 42 H 28 L 0 76 L -28 42 H -9 V -42 H -28 Z" fill={B.white} stroke={B.white} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -70 -70 L 70 70" stroke={B.navy} strokeWidth={21} />
            <circle r={108} fill="none" stroke={B.brassLt} strokeWidth={13} />
            <path d="M -76 -76 L 76 76" stroke={B.brassLt} strokeWidth={13} />
          </g>
        </svg>
      )}

      {/* the eye that scans, in the margin left of the phone */}
      {scanOn > 0.01 && (
        <svg width={52} height={34} viewBox="0 0 44 28" style={{ position: "absolute", left: SX0 - 78, top: beamY - 17, opacity: scanOn, overflow: "visible" }}>
          <path d="M 2 14 Q 22 -6 42 14 Q 22 34 2 14 Z" fill={B.navy} stroke={B.brassLt} strokeWidth={2.6} />
          <circle cx={22} cy={14} r={6.5} fill={B.brassLt} />
        </svg>
      )}

      {/* notes on the page as it is */}
      <Leader x={548} y={804} p={ease(f, at[4] + 26, at[4] + 42)} color={B.mist} o={notesO} />
      <Note y={804} lines={["Just a", "welcome"]} color={B.mist} p={ease(f, at[4] + 32, at[4] + 44)} o={notesO} />
      <Leader x={600} y={1128} p={ease(f, at[4] + 8, at[4] + 24)} color={B.mist} o={notesO} />
      <Note y={1128} lines={["Big photo"]} color={B.mist} p={ease(f, at[4] + 14, at[4] + 26)} o={notesO} />
      {f > at[4] + 40 && needO > 0.001 && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: needO }}>
          <path d={`M 562 ${needTop} H 578 V ${needBot} H 562`} stroke={B.brassLt} strokeWidth={3} fill="none" {...draw(ease(f, at[4] + 40, at[4] + 54))} />
        </svg>
      )}
      <Leader x={578} y={needY} p={ease(f, at[4] + 50, at[4] + 62)} color={B.brassLt} o={needO} dot={false} />
      <Note y={needY} lines={["What they", "need"]} p={ease(f, at[4] + 54, at[4] + 66)} o={needO} />
      {/* notes on the page as it should be */}
      {["What you do", "Where", "One button"].map((label, i) => (
        <Note key={label} y={ITEM[i].y + ITEM[i].h / 2} n={`0${i + 1}`} lines={[label]} p={noteP[i]} tick={ticks[i]} />
      ))}
      <Leader x={582} y={FOLD + 112} p={ease(f, cue.move[2] + 30, cue.move[2] + 44)} color={B.mist} o={restO} />
      <Note y={FOLD + 112} lines={["Rest of", "the page"]} color={B.mist} p={ease(f, cue.move[2] + 36, cue.move[2] + 48)} o={restO} />

      {stamp > 0.01 && (
        <div style={{ position: "absolute", left: STAMP.x - STAMP.d / 2, top: STAMP.y - STAMP.d / 2, width: STAMP.d, height: STAMP.d, borderRadius: STAMP.d, border: `5px solid ${B.brass}`,
          boxShadow: `inset 0 0 0 8px ${B.navy}, inset 0 0 0 11px ${B.brass}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
          font: `800 31px/1 ${F.ui}`, letterSpacing: "0.12em", paddingLeft: "0.12em", color: B.brassLt, background: "rgba(15,29,48,0.92)",
          transform: `rotate(-12deg) scale(${1 + 0.8 * (1 - stamp)})`, opacity: Math.min(1, stamp * 1.6) }}>CHECKED</div>
      )}
    </AbsoluteFill>
  );
};

// ---------- words ----------
// The spoken lines as headlines. "\n" sets the line break, so none ends on a one-word line.
const CAP = [
  "Open your home page\nlike a *stranger* would.",
  "On your *phone.*",
  "Don't *scroll.*",
  "What can you *see?*",
  "A big photo and a welcome\ndon't tell them *much.*",
  "They should see\n*what you do.*",
  "*Where* you do it.",
  "And *one button*\nto call or book.",
  "All *before* they scroll.",
  "Check the top of your\nhome page *today.*",
];
const SIZE = [96, 96, 96, 96, 74, 92, 92, 92, 92, 88]; // the hook and "What can you see?" share the largest size the hook's two lines allow
const BLOCKS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9]];
const TOP = [300, 300, 266, 340, 340, 340, 340, 340, 340]; // from "A big photo..." on, the strip sits above

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { at } = useTL();
  return (
    <>
      {BLOCKS.map((b, i) => {
        const from = i === 0 ? 0 : at[b[0]] - 2, to = i < BLOCKS.length - 1 ? at[BLOCKS[i + 1][0]] - 4 : 1e9;
        if (f < from || f > to + 8) return null;
        const out = ease(f, to - 4, to + 6);
        return (
          <div key={i} style={{ position: "absolute", left: PAD, right: 40, top: TOP[i], display: "flex", flexDirection: "column", gap: 14,
            opacity: 1 - out, transform: `translateY(${-out * 40}px)`, filter: out > 0.01 ? `blur(${out * 8}px)` : undefined }}>
            {/* the hook is already on screen, whole, at frame 0 */}
            {b.map((l) => <Head key={l} text={CAP[l]} start={l === 0 ? -90 : at[l]} size={SIZE[l]} stagger={l === 3 ? 4 : 3} slam={l === 3} />)}
          </div>
        );
      })}
    </>
  );
};

// The shared "Check yours" strip. Its label and rule arrive with the pull-back; the counter is added
// (a second copy, clipped to the counter alone) once the three things start to be counted.
const Strip: React.FC = () => {
  const f = useCurrentFrame();
  const { at, worldDur } = useTL();
  const from = at[4] - 2, out = 1 - ease(f, worldDur - 14, worldDur - 4);
  const step = f < at[6] - 4 ? 1 : f < at[7] - 4 ? 2 : 3;
  return (
    <>
      <Hud show={ease(f, from, from + 12) * out} progress={interpolate(f, [from, worldDur - T], [0, 1], clamp)} />
      <AbsoluteFill style={{ clipPath: "inset(250px 0 1608px 700px)" }}>
        <Hud show={ease(f, at[5] - 6, at[5] + 4) * out} step={step} total={3} />
      </AbsoluteFill>
    </>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: StrangerTL, voiced: boolean): Hit[] => {
  const { at, cue, endStart: s, E } = tl;
  const list: Hit[] = [
    [0, "boom", 0.4], ...LOAD.map((a): Hit => [a, "key", 0.2]), [WELCOME[0], "pop", 0.26], [WELCOME[1], "pop", 0.22],
    [at[1], "pop", 0.35],
    [at[2] - 4, "tick", 0.3], [cue.nudge, "whoosh", 0.26], [cue.snap, "tap", 0.55], [cue.snap + 1, "pop", 0.35],
    [at[3] - 6, "whoosh", 0.2], [at[3], "boom", 0.4], [at[3], "tick", 0.55], [at[3] + 4, "riser", 0.22], [at[3] + 38, "ding", 0.28],
    [at[4] - 8, "whoosh", 0.2], ...[10, 28, 52].map((a): Hit => [at[4] + a, "pop", 0.3]),
    ...cue.move.flatMap((m, i): Hit[] => [[m, "whoosh", i ? 0.24 : 0.3], [m + MOVE_LEN, "pop", 0.45], [cue.tick[i], "tick", 0.5]]),
    [cue.move[2] + 36, "pop", 0.2],
    [at[8] + 2, "riser", 0.2], ...[9, 15, 20].map((a): Hit => [at[8] + a, "pop", 0.3]), [at[8] + 32, "ding", 0.35],
    [cue.stamp, "boom", 0.6], [cue.stamp, "tap", 0.6],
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
        <Strip />
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560: the phone, the three things, the line.
export const StrangerCover: React.FC = () => {
  const X0 = 96, X1 = 700, W = X1 - X0, Y0 = 884, LINE = 1548, R = 52, L = X0 + 32;
  const rows = [{ y: 988, h: 92 }, { y: 1106, h: 50 }, { y: 1184, h: 94 }]; // what you do, where, one button
  const ends = [L + 508, L + 498, L + 320]; // right end of each
  const photoTop = 1306, k = W / SW;
  return (
    <Ground>
      <CoverTitle text={"What does a\nstranger *see?*"} />
      {/* the rest of the page, faint, below the line */}
      {[430, 360].map((w, i) => <div key={i} style={{ position: "absolute", left: L, top: LINE + 46 + i * 40, width: w, height: 14, borderRadius: 7, background: "rgba(174,184,198,0.32)" }} />)}
      {/* the page on the screen */}
      <div style={{ position: "absolute", left: X0, top: Y0, width: W, height: LINE - Y0, borderRadius: R, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 32, top: 27, font: `800 34px/34px ${F.ui}`, letterSpacing: "0.08em", color: B.white, whiteSpace: "nowrap" }}>EXAMPLE ROOFING</div>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", right: 32, top: 29 + i * 13, width: 46, height: 5, borderRadius: 5, background: B.white }} />)}
        <div style={{ position: "absolute", left: 0, right: 0, top: 86, height: 2.5, background: "rgba(252,253,254,0.45)" }} />
        <div style={{ position: "absolute", left: 0, top: photoTop - Y0, width: W, height: LINE - photoTop, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, bottom: -44 * k, width: SW, height: PH, transformOrigin: "0 100%", transform: `scale(${k})` }}><Photo id="cv" /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: B.white }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: L, top: rows[0].y, font: `500 92px/92px ${F.head}`, letterSpacing: "-0.01em", color: B.white, whiteSpace: "nowrap" }}>Roof repairs.</div>
      <div style={{ position: "absolute", left: L, top: rows[1].y, height: 50, display: "flex", alignItems: "center", gap: 14, font: `600 40px/50px ${F.ui}`, color: B.white, whiteSpace: "nowrap" }}>
        <PinIcon size={36} fill={B.brassLt} hole={B.navy} />Serving the Northshore
      </div>
      <div style={{ position: "absolute", left: L, top: rows[2].y, width: 320, height: 94, borderRadius: 14, background: B.brass, display: "flex", alignItems: "center", justifyContent: "center", gap: 16,
        font: `700 42px/1 ${F.ui}`, color: B.navy, whiteSpace: "nowrap" }}>
        <Handset size={42} color={B.navy} sw={2.4} />Call now
      </div>
      {/* the phone and the line where its screen ends */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M ${X0} ${LINE - R} V 1700 M ${X1} ${LINE - R} V 1700`} stroke={B.white} strokeWidth={3} strokeDasharray="12 14" opacity={0.4} />
        <path d={`M ${X0 - 8} ${Y0 + 110} v 64 M ${X0 - 8} ${Y0 + 200} v 64 M ${X1 + 8} ${Y0 + 44} v 52`} stroke={B.white} strokeWidth={6} strokeLinecap="round" />
        <rect x={X0} y={Y0} width={W} height={LINE - Y0} rx={R} fill="none" stroke={B.white} strokeWidth={6} />
        <path d={`M 36 ${LINE} H 1044`} stroke={B.brassLt} strokeWidth={9} strokeDasharray="34 20" />
        {rows.map((r, i) => (
          <g key={i}>
            <circle cx={ends[i] + 26} cy={r.y + r.h / 2} r={7} fill={B.brassLt} />
            <path d={`M ${ends[i] + 26} ${r.y + r.h / 2} H 748`} stroke={B.brassLt} strokeWidth={3.5} />
          </g>
        ))}
      </svg>
      {/* the three, ticked */}
      {rows.map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 764, top: r.y + r.h / 2 - 36, height: 72, display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ font: `italic 500 76px/72px ${F.head}`, color: B.white }}>0{i + 1}</span>
          <Tick p={1} size={60} />
        </div>
      ))}
    </Ground>
  );
};
