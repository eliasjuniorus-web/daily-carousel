// "Check yours: asking for reviews." Reel 6, in the kinetic type style: big words on hard cuts between
// navy and brass, and a sample text message built word by word. "Example Co." and "Sam" are made up;
// no reviews or stars are shown.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Tick, CoverTitle, clamp, ease } from "./brand";
import { EndCard, WipeIn } from "./endcard";
import { reviewTimeline, REVIEW_EST, T, type ReviewTL } from "./reviewTimeline";
import { REVIEW_VOICES, type ReviewVoice } from "./reviewVo";

const TL = React.createContext<ReviewTL>(reviewTimeline(REVIEW_EST));
const useTL = () => React.useContext(TL);
const oc = Easing.out(Easing.cubic);
// 0..1 over eight frames and already three frames in at g = 0, so the frame after a hard cut is never empty.
const rise = (g: number) => ease(g, -3, 5, 0, 1, oc);
// Instagram's buttons cover the right edge of the lower half, so pictures end here.
const RIGHT = 960;

// Every frame where something lands, in one place, so the picture and its sound stay together.
const cues = (tl: ReviewTL) => {
  const { at, d } = tl;
  const scene = (id: string) => tl.scenes.find((s) => s[1] === id)![0];
  const bubble = scene("bubble"), chip = at[4] + Math.round(d[4] * 0.55);
  return {
    stack: scene("stack"), fresh: scene("fresh"), bubble, grid: scene("grid"), anything: scene("anything"), recap: scene("recap"),
    type1: bubble + 6, name: at[3] + 6, type2: at[4] + 4, chip, sent: chip + 16, bubbleEnd: scene("every"),
    ask: scene("fresh") + 8, late: scene("fresh") + Math.round(d[1] * 0.55) + 8, // "Ask" on the timeline; "next week" struck
    strike: at[6] + Math.round(d[6] * 0.4), cross: at[6] + Math.round(d[6] * 0.62), // on "anything" and on "for it"
  };
};

// A big word that rises out of a mask. `g` is frames since the scene started.
const Big: React.FC<{ w: string; g: number; size: number; color: string; it?: boolean; top: number; delay?: number; left?: number }> =
  ({ w, g, size, color, it, top, delay = 0, left = PAD - 10 }) => {
    // The mask leaves room under the baseline (0.2 em, which stops short of the rule below) and, for
    // italics, to the left, where the tail of an italic f or j reaches back.
    const p = rise(g - delay), pad = 0.2, pl = it ? size * 0.24 : 0;
    return (
      <div style={{ position: "absolute", left: left - pl, paddingLeft: pl, right: 0, top, overflow: "hidden", paddingBottom: size * pad }}>
        <div style={{ font: `${it ? "italic " : ""}500 ${size}px/1 ${F.head}`, color, letterSpacing: "-0.03em", whiteSpace: "nowrap",
          transform: `translateY(${(1 - p) * (112 + pad * 100)}%) scale(${1.1 - 0.1 * p})`, transformOrigin: "left bottom" }}>{w}</div>
      </div>
    );
  };
const Rule: React.FC<{ g: number; top: number; dark: boolean; delay?: number }> = ({ g, top, dark, delay = 2 }) => (
  <div style={{ position: "absolute", left: PAD, top, height: 6, width: 888 * ease(g, delay, delay + 12), background: dark ? B.navy : B.brass }} />
);
// The topic, on screen from the first frame: navy ink on the brass cards, brass on the navy ones.
const Topic: React.FC<{ dark: boolean; progress: number }> = ({ dark, progress }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: PAD, top: 256, display: "flex", alignItems: "center", gap: 16, font: `italic 400 40px/1 ${F.label}`,
      color: dark ? B.navy : B.brassLt }}>
      <span style={{ width: 12, height: 12, background: dark ? B.navy : B.brass }} />How to ask for a Google review
    </div>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 318, height: 2, background: dark ? "rgba(15,29,48,0.3)" : "rgba(207,174,116,0.28)" }}>
      <div style={{ position: "absolute", inset: 0, background: dark ? B.navy : B.brass, transform: `scaleX(${Math.max(0, Math.min(1, progress))})`, transformOrigin: "left" }} />
    </div>
  </AbsoluteFill>
);
// A headline over a scene, swapped per voice line. `hold` keeps it sharp until the cut.
const Line: React.FC<{ text: string; start: number; until: number; hold?: boolean }> = ({ text, start, until, hold }) => {
  const f = useCurrentFrame();
  if (f < start - 2 || f >= (hold ? until : until + 9)) return null;
  const o = hold ? 0 : ease(f, until - 4, until + 6);
  return (
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 392, opacity: 1 - o, transform: `translateY(${-o * 40}px)`, filter: o > 0.01 ? `blur(${o * 8}px)` : undefined }}>
      <Head text={text} start={start} size={88} stagger={3} />
    </div>
  );
};
const LinkIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

// ---------- the message ----------
// Four lines, broken by hand so none ends on a single word. The bubble is drawn at its full size from
// the start, with grey bars where the words still to come will go.
const MSG = [["Hi", "Sam,", "thanks", "for"], ["having", "us", "out", "today."], ["Would", "you", "leave", "us"], ["a", "quick", "review?"]];
const BARS = [600, 690, 640, 530];
const BUB = { top: 712, w: RIGHT - PAD, pad: 46, fs: 74, lh: 94, gap: 20, chipTop: 32, chipH: 96 };
const BUB_H = BUB.pad * 2 + BUB.lh * 4 + BUB.gap + BUB.chipTop + BUB.chipH;
const GREY = "#DCE2EA";

const Bubble: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTL();
  const c = cues(tl);
  // when each line starts typing; two frames a word
  const from = [c.type1, c.type1 + 8, c.type2, c.type2 + 8];
  const word = (li: number, k: number) => { const p = ease(f - from[li] - k * 2, 0, 7, 0, 1, oc); return { opacity: p, transform: `scale(${1.25 - 0.25 * p})`, display: "inline-block" } as React.CSSProperties; };
  // the chip is wide now, so it lands with a small bounce (under 10%) and stays inside the bubble
  const chip = spring({ frame: f - c.chip, fps, config: { damping: 18, stiffness: 220 } });
  const name = ease(f, c.name, c.name + 12, 0, 1, oc), namePop = spring({ frame: f - c.name, fps, config: { damping: 8, stiffness: 240 } });
  const sent = spring({ frame: f - c.sent, fps, config: { damping: 15, stiffness: 240 } });
  const bub = rise(f - c.bubble);
  // the caret sits after the last word typed and blinks while the message waits for its next line
  let cl = -1, ck = -1;
  MSG.forEach((ws, li) => ws.forEach((_, k) => { if (f >= from[li] + k * 2) { cl = li; ck = k; } }));
  const typing = (f >= c.type1 && f < c.type1 + 22) || (f >= c.type2 && f < c.type2 + 20);
  const caretOn = f < c.chip && (typing || Math.floor((f - c.type1) / 9) % 2 === 0);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: PAD, top: BUB.top - 62, display: "flex", alignItems: "center", gap: 16, font: `600 32px/1 ${F.ui}`, letterSpacing: "0.12em",
        color: B.mist, opacity: bub }}>
        <span style={{ width: 14, height: 14, borderRadius: 14, background: B.brass }} />TEXT MESSAGE · EXAMPLE CO.
      </div>
      <div style={{ position: "absolute", left: PAD, width: BUB.w, height: BUB_H, top: BUB.top, borderRadius: "52px 52px 52px 12px", background: B.white, padding: BUB.pad, boxSizing: "border-box",
        font: `500 ${BUB.fs}px/${BUB.lh}px ${F.ui}`, color: B.navy, transform: `scale(${0.94 + 0.06 * bub})`, transformOrigin: "left top", opacity: 0.4 + 0.6 * bub,
        boxShadow: "0 40px 80px rgba(0,0,0,0.45)" }}>
        {MSG.map((ws, li) => (
          <div key={li} style={{ position: "relative", height: BUB.lh, marginTop: li === 2 ? BUB.gap : 0, display: "flex", columnGap: "0.27em", whiteSpace: "nowrap" }}>
            <div style={{ position: "absolute", left: 0, top: BUB.lh / 2 - 11, width: BARS[li], height: 22, borderRadius: 11, background: GREY, opacity: 1 - ease(f, from[li] - 6, from[li] - 1) }} />
            {ws.map((w, k) => (
              <span key={k} style={{ ...word(li, k), position: "relative" }}>
                {li === 0 && k === 1 && <span style={{ position: "absolute", left: -10, right: -8, top: 6, bottom: 4, background: B.brassLt, borderRadius: 8, transform: `scaleX(${name})`, transformOrigin: "left" }} />}
                <span style={{ position: "relative", display: "inline-block", transform: li === 0 && k === 1 ? `scale(${1 + 0.11 * Math.sin(Math.PI * Math.min(1, namePop))})` : undefined }}>{w}</span>
                {li === cl && k === ck && caretOn && <span style={{ position: "absolute", left: "100%", marginLeft: 10, top: 14, bottom: 12, width: 5, borderRadius: 3, background: B.brass }} />}
              </span>
            ))}
          </div>
        ))}
        <div style={{ position: "relative", marginTop: BUB.chipTop, height: BUB.chipH }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 640, height: BUB.chipH, borderRadius: BUB.chipH, background: GREY, opacity: 1 - Math.min(1, chip * 1.6) }} />
          <div style={{ position: "absolute", left: 0, top: 0, height: BUB.chipH, boxSizing: "border-box", display: "inline-flex", alignItems: "center", gap: 18, padding: "0 38px 0 32px", borderRadius: BUB.chipH,
            background: B.navy, color: B.brassLt, font: `600 46px/1 ${F.ui}`, whiteSpace: "nowrap", transform: `scale(${chip})`, transformOrigin: "left center" }}>
            <LinkIcon size={46} color={B.brassLt} />Your Google review link
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 1080 - RIGHT + 6, top: BUB.top + BUB_H + 34, display: "flex", alignItems: "center", gap: 16, font: `700 36px/1 ${F.ui}`, letterSpacing: "0.14em",
        color: B.brassLt, opacity: Math.min(1, sent * 1.5), transform: `translateY(${(1 - Math.min(1, sent)) * 18}px)` }}>
        SENT <Tick p={sent} size={52} />
      </div>
    </AbsoluteFill>
  );
};

// Nine small messages, each one sent. The cards land a touch past full size (about 3%), far less than
// the space between them, so they never touch.
const GRID = { top: 596, w: 272, h: 270, gx: 24, gy: 30 };
const Grid: React.FC<{ g: number }> = ({ g }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 9 }, (_, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const a = i * 1.5 - 3, p = spring({ frame: g - a, fps, config: { damping: 24, stiffness: 260 } });
        const t = spring({ frame: g - a - 9, fps, config: { damping: 20, stiffness: 300 } });
        return (
          <div key={i} style={{ position: "absolute", left: PAD + col * (GRID.w + GRID.gx), top: GRID.top + row * (GRID.h + GRID.gy), width: GRID.w, height: GRID.h, borderRadius: "34px 34px 34px 10px",
            background: B.white, transform: `scale(${p})`, boxShadow: "0 24px 40px rgba(0,0,0,0.4)", opacity: Math.min(1, p * 2) }}>
            {[168, 212, 128].map((w, k) => <div key={k} style={{ position: "absolute", left: 30, top: 38 + k * 36, width: w, height: 16, borderRadius: 8, background: "#C9D1DC" }} />)}
            <div style={{ position: "absolute", left: 30, top: 176, width: 132, height: 52, borderRadius: 52, background: B.navy, display: "flex", alignItems: "center", gap: 10, paddingLeft: 18, boxSizing: "border-box" }}>
              <LinkIcon size={28} color={B.brassLt} /><span style={{ width: 58, height: 10, borderRadius: 5, background: B.brassLt }} />
            </div>
            {t > 0.01 && <div style={{ position: "absolute", right: 22, top: 170, lineHeight: 0 }}><Tick p={t} size={64} /></div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// A gift drawn in white line, and the brass stroke that crosses it out.
const Gift: React.FC<{ size: number; pop: number; cross: number }> = ({ size, pop, cross }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible", transform: `scale(${pop})`, transformOrigin: "50% 90%" }}>
    <g fill="rgba(252,253,254,0.08)" stroke={B.white} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      <rect x={34} y={100} width={132} height={86} rx={6} />
      <rect x={20} y={66} width={160} height={34} rx={6} />
      <path d="M100 66 V186" fill="none" />
      <path d="M100 66 C70 66 40 48 52 26 C62 8 92 32 100 66 Z" />
      <path d="M100 66 C130 66 160 48 148 26 C138 8 108 32 100 66 Z" />
    </g>
    {cross > 0.001 && (
      <g fill="none" strokeLinecap="round">
        <path d={`M6 178 L${6 + 188 * cross} ${178 - 150 * cross}`} stroke={B.navy} strokeWidth={34} />
        <path d={`M6 178 L${6 + 188 * cross} ${178 - 150 * cross}`} stroke={B.brass} strokeWidth={18} />
      </g>
    )}
  </svg>
);

// ---------- scenes ----------
const STACK = { size: 186, tops: [588, 800, 1020], rule: 1280 };

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTL();
  const { at, d, scenes } = tl;
  const c = cues(tl);
  let si = 0;
  for (let i = 0; i < scenes.length; i++) if (f >= scenes[i][0]) si = i;
  const [s0, id, tone] = scenes[si];
  const g = f - s0;
  const dark = tone === "brass";
  let body: React.ReactNode = null;

  // frame 0 is already the finished card: "Ask" is in place and only pushes in slowly
  if (id === "ask") body = (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + g * 0.0025})`, transformOrigin: "20% 45%" }}><Big w="Ask" g={99} size={420} color={B.white} top={640} /></div>
      <Rule g={g} top={1180} dark={false} delay={0} />
    </>
  );
  if (id === "right") body = <><Big w="right" g={g} size={300} color={B.navy} top={560} /><Big w="after" g={g} size={300} color={B.navy} top={880} delay={6} /><Rule g={g} top={1240} dark /></>;
  if (id === "job") body = <><Big w="the job." g={g} size={270} color={B.brassLt} it top={700} /><Rule g={g} top={1060} dark={false} /></>;
  if (id === "stack") {
    // "the job." stays on screen: it drops and shrinks into the third row, and the first two rows come
    // back above it once it has cleared their space, so nothing crosses
    const m = ease(g, -1, 8, 0, 1, oc);
    const row = (w: string, k: number, delay: number) => {
      const p = rise(g - delay);
      return (
        <div key={w} style={{ position: "absolute", left: PAD - 6, right: 0, top: STACK.tops[k], overflow: "hidden", paddingBottom: STACK.size * 0.2 }}>
          <div style={{ font: `500 ${STACK.size}px/1 ${F.head}`, color: B.white, letterSpacing: "-0.03em", whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 132}%)` }}>{w}</div>
        </div>
      );
    };
    body = (
      <>
        {row("Ask", 0, 3)}
        {row("right after", 1, 7)}
        <div style={{ position: "absolute", left: interpolate(m, [0, 1], [PAD - 10, PAD - 6]), top: interpolate(m, [0, 1], [700, STACK.tops[2]]), font: `italic 500 ${STACK.size}px/1 ${F.head}`, color: B.brassLt,
          letterSpacing: "-0.03em", whiteSpace: "nowrap", transform: `scale(${interpolate(m, [0, 1], [270 / STACK.size, 1])})`, transformOrigin: "left top" }}>the job.</div>
        <div style={{ position: "absolute", left: PAD, top: interpolate(m, [0, 1], [1060, STACK.rule]), height: 6, width: 888, background: B.brass }} />
      </>
    );
  }
  if (id === "fresh") {
    // job done, ask, and not next week. The line is all there before "fresh." lands on its word, and
    // "next week" is struck right after, so the finished timeline holds for most of a second.
    const X0 = PAD + 4, X1 = 940, XA = X0 + 250, Y = 1320;
    const FRESH = Math.round(d[1] * 0.55) + 3;
    const draw = ease(g, 2, 14, 0, 1, oc), job = rise(g - 2);
    const ask = spring({ frame: f - c.ask, fps, config: { damping: 12, stiffness: 220 } });
    const late = ease(g, 14, 20, 0, 1, oc), strike = ease(f, c.late, c.late + 7, 0, 1, oc);
    body = (
      <>
        <Big w="While it's still" g={g} size={112} color={B.white} top={410} />
        <Big w="fresh." g={g} size={380} color={B.brassLt} it top={530} delay={FRESH} left={PAD + 22} />
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${X0} ${Y} H ${X0 + (X1 - X0) * draw}`} stroke="rgba(207,174,116,0.7)" strokeWidth={5} />
          <circle cx={X0 + 20} cy={Y} r={20 * job} fill={B.white} />
          <circle cx={XA} cy={Y} r={34 * ask} fill={B.brass} />
          <circle cx={X1 - 20} cy={Y} r={18 * late} fill={B.navy} stroke={B.mist} strokeWidth={5} opacity={late} />
        </svg>
        <div style={{ position: "absolute", left: X0, top: Y + 52, font: `700 34px/1 ${F.ui}`, letterSpacing: "0.12em", color: B.white, opacity: job }}>JOB DONE</div>
        <div style={{ position: "absolute", left: XA - 70, top: Y - 164, font: `italic 500 104px/1 ${F.head}`, color: B.brassLt, opacity: Math.min(1, ask * 1.5),
          transform: `scale(${0.6 + 0.4 * ask})`, transformOrigin: "40% 100%" }}>Ask</div>
        <div style={{ position: "absolute", right: 1080 - X1, top: Y + 52, font: `700 34px/1 ${F.ui}`, letterSpacing: "0.12em", color: B.mist, opacity: late }}>
          NEXT WEEK
          <div style={{ position: "absolute", left: -12, right: -8, top: 13, height: 6, borderRadius: 3, background: B.brass, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
        </div>
      </>
    );
  }
  if (id === "one") body = <><Big w="one" g={g} size={440} color={B.navy} top={560} /><Big w="text." g={g} size={220} color={B.navy} it top={1040} delay={7} /><Rule g={g} top={1330} dark /></>;
  if (id === "bubble") body = <Bubble />;
  if (id === "every") body = <><Big w="every" g={g} size={400} color={B.navy} it top={700} /><Rule g={g} top={1180} dark /></>;
  if (id === "grid") body = <Grid g={g} />;
  if (id === "anything") {
    // the whole sentence is up within half a second; then "anything" is struck and the gift crossed out
    const p = rise(g - 4), strike = ease(f, c.strike, c.strike + 9, 0, 1, oc);
    const gift = spring({ frame: g - 10, fps, config: { damping: 15, stiffness: 200 } });
    const cross = ease(f, c.cross, c.cross + 8, 0, 1, oc);
    body = (
      <>
        <Big w="And don't offer" g={g} size={112} color={B.white} top={460} />
        <div style={{ position: "absolute", left: PAD - 10, top: 574 }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{ overflow: "hidden", paddingBottom: 70 }}>
              <div style={{ font: `500 240px/1 ${F.head}`, color: B.white, letterSpacing: "-0.03em", whiteSpace: "nowrap",
                transform: `translateY(${(1 - p) * 125}%) scale(${1.1 - 0.1 * p})`, transformOrigin: "left bottom" }}>anything</div>
            </div>
            {/* the strike runs level through the middle of the x-height (measured on a rendered frame) */}
            <div style={{ position: "absolute", left: -18, right: -18, top: 140, height: 22, background: B.brass, boxShadow: `0 0 0 5px ${B.navy}`,
              transform: `scaleX(${strike})`, transformOrigin: "left" }} />
          </div>
        </div>
        <Big w="for it." g={g} size={190} color={B.brassLt} it top={880} delay={8} />
        <div style={{ position: "absolute", left: 484, top: 926, lineHeight: 0 }}><Gift size={470} pop={gift} cross={cross} /></div>
      </>
    );
  }
  if (id === "everyjob") body = <><Big w="Every" g={g} size={340} color={B.navy} top={540} /><Big w="job." g={g} size={340} color={B.navy} it top={880} delay={Math.round(d[7] * 0.45) + 3} left={PAD + 26} /><Rule g={g} top={1300} dark /></>;
  if (id === "sameday") body = <><Big w="Same" g={g} size={340} color={B.white} top={540} /><Big w="day." g={g} size={340} color={B.brassLt} it top={880} delay={Math.round(d[8] * 0.45) + 3} /><Rule g={g} top={1300} dark={false} /></>;
  if (id === "recap") {
    const rows = ["Right after the job", "One short text, by name", "One link to your reviews"];
    const R = { top: 800, pitch: 186 };
    body = (
      <>
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 436 }}><Head text={"*Every* job.\nSame day."} start={s0 - 5} size={128} stagger={2} /></div>
        {rows.map((t, k) => {
          const p = ease(g, k * 3 - 3, k * 3 + 6, 0, 1, oc);
          const tick = spring({ frame: g - 8 - k * 4, fps, config: { damping: 16, stiffness: 260 } });
          return (
            <div key={t} style={{ position: "absolute", left: PAD, right: 1080 - RIGHT, top: R.top + k * R.pitch, height: R.pitch, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 24,
              opacity: p, transform: `translateY(${(1 - p) * 60}px)`, borderTop: "2px solid rgba(207,174,116,0.4)" }}>
              <span style={{ font: `italic 500 68px/1 ${F.head}`, color: B.brassLt, width: 84, flexShrink: 0 }}>0{k + 1}</span>
              <span style={{ font: `600 42px/1.1 ${F.ui}`, letterSpacing: "0.04em", textTransform: "uppercase", color: B.white, flex: 1, whiteSpace: "nowrap" }}>{t}</span>
              <div style={{ flexShrink: 0, lineHeight: 0 }}><Tick p={tick} size={64} draw={Math.min(1, tick)} /></div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: PAD, top: R.top + 3 * R.pitch, height: 2, width: (RIGHT - PAD) * ease(g, 4, 16, 0, 1, oc), background: "rgba(207,174,116,0.4)" }} />
      </>
    );
  }

  // headlines over the message and the grid; the first of each scene starts early enough to be on its first frame
  const lines = (
    <>
      <Line text="Send one *short text.*" start={c.bubble - 5} until={at[3] - 4} />
      <Line text="Thank them *by name.*" start={at[3]} until={at[4] - 4} />
      <Line text={"Add one link to your\n*Google reviews.*"} start={at[4]} until={c.bubbleEnd} hold />
      <Line text="Ask *every* customer." start={c.grid - 5} until={c.anything} hold />
    </>
  );
  return (
    <Ground tone={tone}>
      {body}
      {(id === "bubble" || id === "grid") && lines}
      <Topic dark={dark} progress={f / tl.endStart} />
    </Ground>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: ReviewTL, voiced: boolean): Hit[] => {
  const { at, endStart: s, E, scenes } = tl;
  const c = cues(tl);
  const list: Hit[] = [
    [0, "boom", 0.5],
    ...scenes.slice(1).flatMap(([a, id]): Hit[] => id === "recap" || id === "bubble" || id === "grid" ? [[a, "whoosh", 0.3]] : [[a, "tap", 0.5], [a, "whoosh", 0.22]]),
    [c.ask, "pop", 0.3], [c.late, "tick", 0.35],
    ...[0, 2, 4, 6].map((k): Hit => [c.type1 + k * 2, "key", 0.2]), // under the voice, so a touch quieter
    [c.name, "pop", 0.45],
    ...[0, 2, 4, 6].map((k): Hit => [c.type2 + k * 2, "key", 0.25]),
    [c.chip, "pop", 0.5], [c.chip + 2, "ding", 0.3],
    [c.sent, "tick", 0.4],
    ...[0, 2, 4, 6, 8].map((i): Hit => [c.grid + Math.round(i * 1.5), "pop", 0.18]),
    [c.grid + 20, "tick", 0.35],
    [c.strike - 2, "whoosh", 0.4], [c.cross, "tap", 0.5],
    [at[7] - 2, "boom", 0.4], [at[8] - 2, "boom", 0.4],
    ...[0, 1, 2].map((k): Hit => [c.recap + 8 + k * 4, "tick", 0.5]),
    [s - 22, "riser", 0.4], [s + 8, "boom", 0.7], [s + E.t2 + 22, "pop", 0.4],
  ];
  return voiced ? list.map(([a, n, v]): Hit => [a, n, v * 0.8]) : list;
};

const Sound: React.FC<{ voice?: ReviewVoice }> = ({ voice }) => {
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
          <Audio src={staticFile(`vo/review-${voice}/${String(id + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
    </>
  );
};

export const reviewDuration = (voice?: ReviewVoice) => reviewTimeline((voice && REVIEW_VOICES[voice]) || REVIEW_EST).total;

export const Review: React.FC<{ voice?: ReviewVoice }> = ({ voice }) => {
  const tl = React.useMemo(() => reviewTimeline((voice && REVIEW_VOICES[voice]) || REVIEW_EST), [voice]);
  return (
    <TL.Provider value={tl}>
      <AbsoluteFill style={{ backgroundColor: B.navy }}>
        <Sequence name="Words" durationInFrames={tl.worldDur}>
          <World />
        </Sequence>
        <Sequence name="End" from={tl.endStart} durationInFrames={tl.E.dur}>
          <WipeIn len={T}><EndCard head={"Not sure\nhow to *ask?*"} c={tl.E} /></WipeIn>
        </Sequence>
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560: the message and its review-link chip.
export const ReviewCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"How to ask\nfor a *review.*"} />
    <div style={{ position: "absolute", left: PAD, top: 930, width: 888, boxSizing: "border-box", borderRadius: "70px 70px 70px 16px", background: B.white, padding: "46px 56px 54px",
      boxShadow: "0 50px 100px rgba(0,0,0,0.5)" }}>
      <div style={{ font: `600 102px/1.14 ${F.ui}`, color: B.navy, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
        Hi <span style={{ background: B.brassLt, borderRadius: 10, padding: "0 10px", margin: "0 -10px" }}>Sam,</span> thanks<br />for having us<br />out today.
      </div>
      <div style={{ marginTop: 40, display: "inline-flex", alignItems: "center", gap: 20, padding: "30px 44px 30px 38px", borderRadius: 100, background: B.navy, color: B.brassLt,
        font: `600 54px/1 ${F.ui}`, whiteSpace: "nowrap" }}>
        <LinkIcon size={56} color={B.brassLt} />Your Google review link
      </div>
    </div>
  </Ground>
);
