// "Check yours: asking for reviews." Reel 6, in the kinetic type style: big words on hard cuts between
// navy and brass, and a sample text message built word by word. "Example Co." and "Sam" are made up;
// no reviews or stars are shown.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { B, F, PAD, Ground, Head, Tick, clamp, ease } from "./brand";
import { CoverTitle } from "./brand";
import { EndCard, WipeIn } from "./endcard";
import { reviewTimeline, REVIEW_EST, T, FLASH, type ReviewTL } from "./reviewTimeline";
import { REVIEW_VOICES, type ReviewVoice } from "./reviewVo";

const TL = React.createContext<ReviewTL>(reviewTimeline(REVIEW_EST));
const useTL = () => React.useContext(TL);
const out = (g: number) => ease(g, 0, 7, 0, 1, Easing.out(Easing.cubic));

// A big word that rises out of a mask. `g` is frames since the scene started.
const Big: React.FC<{ w: string; g: number; size: number; color: string; it?: boolean; top: number; delay?: number; left?: number }> =
  ({ w, g, size, color, it, top, delay = 0, left = PAD - 10 }) => {
    const p = out(g - delay);
    return (
      <div style={{ position: "absolute", left, right: 0, top, overflow: "hidden", paddingBottom: size * 0.18 }}>
        <div style={{ font: `${it ? "italic " : ""}500 ${size}px/1 ${F.head}`, color, letterSpacing: "-0.03em", whiteSpace: "nowrap",
          transform: `translateY(${(1 - p) * 115}%) scale(${1.1 - 0.1 * p})`, transformOrigin: "left bottom" }}>{w}</div>
      </div>
    );
  };
// The giant outlined quotation mark behind the words, drifting.
const Ghost: React.FC<{ g: number; dark: boolean; at?: number }> = ({ g, dark, at = 0 }) => (
  <div style={{ position: "absolute", right: -60, top: 120, font: `italic 500 1300px/1 ${F.head}`, color: "transparent",
    WebkitTextStroke: `2px ${dark ? "rgba(15,29,48,0.16)" : "rgba(207,174,116,0.15)"}`, transform: `translateX(${-(g + at) * 3}px) rotate(${(g + at) * 0.06}deg)` } as React.CSSProperties}>&ldquo;</div>
);
const Rule: React.FC<{ g: number; top: number; dark: boolean; delay?: number }> = ({ g, top, dark, delay = 2 }) => (
  <div style={{ position: "absolute", left: PAD, top, height: 6, width: 888 * ease(g, delay, delay + 12), background: dark ? B.navy : B.brass }} />
);
// A headline over a scene, swapped per voice line.
const Line: React.FC<{ text: string; start: number; until: number; size?: number }> = ({ text, start, until, size = 88 }) => {
  const f = useCurrentFrame();
  if (f < start - 2 || f > until + 8) return null;
  const o = ease(f, until - 4, until + 6);
  return (
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 340, opacity: 1 - o, transform: `translateY(${-o * 40}px)`, filter: o > 0.01 ? `blur(${o * 8}px)` : undefined }}>
      <Head text={text} start={start} size={size} stagger={3} />
    </div>
  );
};
const LinkIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

// ---------- the message ----------
const MSG_A = "Hi Sam, thanks for having us out today.".split(" ");
const MSG_B = "Would you leave us a quick review?".split(" ");

const Bubble: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { at, d } = useTL();
  const aFrom = at[2] + FLASH + 6, bFrom = at[4] + 4, chipAt = at[4] + Math.round(d[4] * 0.55);
  const word = (from: number, k: number) => { const p = out(f - from - k * 2); return { opacity: p, transform: `scale(${1.25 - 0.25 * p})`, display: "inline-block" } as React.CSSProperties; };
  const bIn = ease(f, bFrom - 2, bFrom + 8), chip = spring({ frame: f - chipAt, fps, config: { damping: 11, stiffness: 190 } });
  const name = ease(f, at[3] + 6, at[3] + 18, 0, 1, Easing.out(Easing.cubic)), namePop = spring({ frame: f - at[3] - 6, fps, config: { damping: 8, stiffness: 240 } });
  const sent = ease(f, at[4] + d[4] + 4, at[4] + d[4] + 14);
  const bub = out(f - at[2] - FLASH);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: PAD, top: 610, display: "flex", alignItems: "center", gap: 14, font: `600 24px/1 ${F.ui}`, letterSpacing: "0.12em",
        color: B.mist, opacity: bub }}>
        <span style={{ width: 12, height: 12, borderRadius: 12, background: B.brass }} />TEXT MESSAGE · EXAMPLE CO.
      </div>
      <div style={{ position: "absolute", left: PAD, width: 860, top: 666, borderRadius: "44px 44px 44px 10px", background: B.white, padding: "40px 46px",
        font: `500 50px/1.3 ${F.ui}`, color: B.navy, transform: `scale(${0.9 + 0.1 * bub})`, transformOrigin: "left top", opacity: bub,
        boxShadow: "0 40px 80px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.28em" }}>
          {MSG_A.map((w, k) => k === 1 ? (
            <span key={k} style={{ ...word(aFrom, k), position: "relative" }}>
              <span style={{ position: "absolute", left: -8, right: -6, top: 4, bottom: 0, background: B.brassLt, borderRadius: 6, transform: `scaleX(${name})`, transformOrigin: "left" }} />
              <span style={{ position: "relative", display: "inline-block", transform: `scale(${1 + 0.18 * Math.sin(Math.PI * Math.min(1, namePop))})` }}>{w}</span>
            </span>
          ) : <span key={k} style={word(aFrom, k)}>{w}</span>)}
        </div>
        <div style={{ maxHeight: 150 * bIn, overflow: "hidden" }}>
          <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.28em", marginTop: 14 }}>
            {MSG_B.map((w, k) => <span key={k} style={word(bFrom, k)}>{w}</span>)}
          </div>
        </div>
        <div style={{ maxHeight: 120 * Math.min(1, chip), overflow: "hidden" }}>
          <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 30px", borderRadius: 60, background: B.navy,
            color: B.brassLt, font: `600 36px/1 ${F.ui}`, transform: `scale(${chip})`, transformOrigin: "left center" }}>
            <LinkIcon size={36} color={B.brassLt} />Your Google review link
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: PAD, top: 1330, display: "flex", alignItems: "center", gap: 12, font: `600 26px/1 ${F.ui}`, letterSpacing: "0.12em",
        color: B.brassLt, opacity: sent }}>
        SENT <Tick p={sent} size={36} />
      </div>
    </AbsoluteFill>
  );
};

const Grid: React.FC<{ g: number }> = ({ g }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 9 }, (_, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const a = 4 + i * 3, p = spring({ frame: g - a, fps, config: { damping: 12, stiffness: 200 } });
        const t = spring({ frame: g - a - 12, fps, config: { damping: 11, stiffness: 220 } });
        return (
          <div key={i} style={{ position: "absolute", left: PAD + c * 302, top: 650 + r * 214, width: 280, height: 176, borderRadius: "28px 28px 28px 8px",
            background: B.white, transform: `scale(${p})`, transformOrigin: "left bottom", boxShadow: "0 24px 40px rgba(0,0,0,0.4)", opacity: Math.min(1, p * 2) }}>
            {[150, 200, 120].map((w, k) => <div key={k} style={{ position: "absolute", left: 26, top: 28 + k * 26, width: w, height: 12, borderRadius: 6, background: "#C9D1DC" }} />)}
            <div style={{ position: "absolute", left: 26, top: 116, width: 130, height: 34, borderRadius: 34, background: B.navy, display: "flex", alignItems: "center", gap: 8, paddingLeft: 14 }}>
              <LinkIcon size={20} color={B.brassLt} /><span style={{ width: 70, height: 8, borderRadius: 4, background: B.brassLt }} />
            </div>
            {t > 0.01 && <div style={{ position: "absolute", right: 18, top: 112 }}><Tick p={t} size={40} /></div>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- scenes ----------
const World: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useTL();
  const { at, d, scenes } = tl;
  let si = 0;
  for (let i = 0; i < scenes.length; i++) if (f >= scenes[i][0]) si = i;
  const [s0, id, tone] = scenes[si];
  const g = f - s0;
  const dark = tone === "brass";
  let body: React.ReactNode = null;

  if (id === "ask") body = <><Big w="Ask" g={g} size={420} color={B.white} top={640} /><Rule g={g} top={1180} dark={false} /></>;
  if (id === "right") body = <><Big w="right" g={g} size={300} color={B.navy} top={560} /><Big w="after" g={g} size={300} color={B.navy} top={880} delay={3} /><Rule g={g} top={1240} dark /></>;
  if (id === "job") body = <><Big w="the job." g={g} size={270} color={B.brassLt} it top={700} /><Rule g={g} top={1060} dark={false} /></>;
  if (id === "stack") {
    const rows: [string, boolean][] = [["Ask", false], ["right after", false], ["the job.", true]];
    body = rows.map(([w, it], k) => {
      const p = ease(g, k * 3, k * 3 + 12, 0, 1, Easing.out(Easing.cubic));
      return <div key={w} style={{ position: "absolute", left: PAD, top: 560 + k * 190, font: `${it ? "italic " : ""}500 170px/1.05 ${F.head}`, color: it ? B.brassLt : B.white,
        opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateX(${(1 - p) * -500}px)`, whiteSpace: "nowrap" }}>{w}</div>;
    });
  }
  if (id === "fresh") {
    const tlp = ease(g, 10, 34), ask = spring({ frame: g - 26, fps, config: { damping: 10, stiffness: 200 } }), late = ease(g, 36, 48), strike = ease(g, 46, 58);
    const X0 = PAD, X1 = 1080 - PAD, Y = 1240;
    body = (
      <>
        <Big w="While it's still" g={g} size={92} color={B.white} top={520} />
        <Big w="fresh." g={g} size={300} color={B.brassLt} it top={640} delay={Math.round(d[1] * 0.55)} />
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M ${X0} ${Y} H ${X0 + (X1 - X0) * tlp}`} stroke="rgba(207,174,116,0.5)" strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <path key={k} d={`M ${X0 + k * 111} ${Y - 10} V ${Y + 10}`} stroke="rgba(207,174,116,0.4)" strokeWidth={2} opacity={tlp > k / 8 ? 1 : 0} />)}
          <circle cx={X0 + 20} cy={Y} r={14} fill={B.white} opacity={ease(g, 12, 18)} />
          <circle cx={X0 + 150} cy={Y} r={22 * ask} fill={B.brass} />
          <circle cx={X1 - 60} cy={Y} r={12} fill={B.mist} opacity={late * (1 - 0.6 * strike)} />
          <path d={`M ${X1 - 200} ${Y + 64} H ${X1 - 200 + 190 * strike}`} stroke={B.brass} strokeWidth={5} />
        </svg>
        <div style={{ position: "absolute", left: X0, top: Y + 40, font: `700 26px/1 ${F.ui}`, letterSpacing: "0.14em", color: B.white, opacity: ease(g, 14, 22) }}>JOB DONE</div>
        <div style={{ position: "absolute", left: X0 + 112, top: Y - 86, font: `italic 500 56px/1 ${F.head}`, color: B.brassLt, opacity: Math.min(1, ask) }}>Ask</div>
        <div style={{ position: "absolute", right: PAD, top: Y + 40, font: `700 26px/1 ${F.ui}`, letterSpacing: "0.14em", color: B.mist, opacity: late * (1 - 0.5 * strike) }}>NEXT WEEK</div>
      </>
    );
  }
  if (id === "one") body = <><Big w="one" g={g} size={440} color={B.navy} top={560} /><Big w="text." g={g} size={220} color={B.navy} it top={1040} delay={4} /><Rule g={g} top={1330} dark /></>;
  if (id === "bubble") body = <Bubble />;
  if (id === "every") body = <><Big w="every" g={g} size={400} color={B.navy} it top={700} /><Rule g={g} top={1180} dark /></>;
  if (id === "grid") body = <Grid g={g} />;
  if (id === "anything") {
    const strike = ease(g, Math.round(d[6] * 0.6), Math.round(d[6] * 0.6) + 10, 0, 1, Easing.out(Easing.cubic));
    body = (
      <>
        <Big w="And don't offer" g={g} size={96} color={B.white} top={540} />
        <Big w="anything" g={g} size={240} color={B.white} top={690} delay={Math.round(d[6] * 0.4)} />
        <div style={{ position: "absolute", left: PAD - 20, top: 800, height: 20, width: 900 * strike, background: B.brass, transform: "rotate(-4deg)", transformOrigin: "left center" }} />
        <Big w="for it." g={g} size={130} color={B.brassLt} it top={1000} delay={Math.round(d[6] * 0.7)} />
      </>
    );
  }
  if (id === "everyjob") body = <><Big w="Every" g={g} size={340} color={B.navy} top={540} /><Big w="job." g={g} size={340} color={B.navy} it top={880} delay={Math.round(d[7] * 0.45)} /><Rule g={g} top={1300} dark /></>;
  if (id === "sameday") body = <><Big w="Same" g={g} size={340} color={B.white} top={540} /><Big w="day." g={g} size={340} color={B.brassLt} it top={880} delay={Math.round(d[8] * 0.45)} /><Rule g={g} top={1300} dark={false} /></>;
  if (id === "recap") {
    const rows = ["Right after the job", "One short text, by name", "One link to your reviews"];
    body = (
      <>
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 400 }}><Head text="*Every* job. Same day." start={s0} size={110} stagger={3} style={{ maxWidth: 640 }} /></div>
        {rows.map((t, k) => {
          const p = ease(g, 6 + k * 6, 18 + k * 6, 0, 1, Easing.out(Easing.cubic));
          const tick = spring({ frame: g - 16 - k * 6, fps, config: { damping: 11, stiffness: 210 } });
          return (
            <div key={t} style={{ position: "absolute", left: PAD, right: PAD, top: 700 + k * 130, display: "flex", alignItems: "center", gap: 26,
              opacity: p, transform: `translateY(${(1 - p) * 60}px)`, borderTop: "1.5px solid rgba(207,174,116,0.3)", paddingTop: 30 }}>
              <span style={{ font: `italic 500 52px/1 ${F.head}`, color: B.brassLt, width: 70 }}>0{k + 1}</span>
              <span style={{ font: `600 34px/1 ${F.ui}`, letterSpacing: "0.1em", textTransform: "uppercase", color: B.white, flex: 1 }}>{t}</span>
              <Tick p={tick} size={50} draw={Math.min(1, tick)} />
            </div>
          );
        })}
      </>
    );
  }

  // headlines over the message and the grid
  const lines = (
    <>
      <Line text="Send one *short text.*" start={at[2] + FLASH} until={at[3] - 4} />
      <Line text="Thank them *by name.*" start={at[3]} until={at[4] - 4} />
      <Line text="Add one link to your *Google reviews.*" start={at[4]} until={at[5] - 4} />
      <Line text="Ask *every* customer." start={at[5] + FLASH} until={at[6] - 4} />
    </>
  );
  const kinetic = !["bubble", "grid", "recap"].includes(id);
  return (
    <Ground tone={tone}>
      {kinetic && <Ghost g={g} dark={dark} at={s0} />}
      {body}
      {(id === "bubble" || id === "grid") && lines}
    </Ground>
  );
};

// ---------- sound ----------
type Hit = [number, string, number];
const hits = (tl: ReviewTL, voiced: boolean): Hit[] => {
  const { at, d, endStart: s, E, scenes } = tl;
  const list: Hit[] = [
    [0, "boom", 0.5],
    ...scenes.slice(1).flatMap(([a, id]): Hit[] => id === "recap" || id === "bubble" || id === "grid" ? [[a, "whoosh", 0.3]] : [[a, "tap", 0.5], [a, "whoosh", 0.22]]),
    ...[0, 2, 4, 6].map((k): Hit => [at[2] + FLASH + 6 + k * 2, "key", 0.25]),
    [at[3] + 6, "pop", 0.45],
    ...[0, 2, 4, 6].map((k): Hit => [at[4] + 4 + k * 2, "key", 0.25]),
    [at[4] + Math.round(d[4] * 0.55), "pop", 0.5], [at[4] + Math.round(d[4] * 0.55) + 2, "ding", 0.3],
    ...Array.from({ length: 9 }, (_, i): Hit => [at[5] + FLASH + 4 + i * 3, "pop", 0.18]),
    [at[6] - 2 + Math.round(d[6] * 0.6), "whoosh", 0.4],
    [at[7] - 2, "boom", 0.4], [at[8] - 2, "boom", 0.4],
    ...[0, 1, 2].map((k): Hit => [at[8] + d[8] + 4 + 16 + k * 6, "tick", 0.5]),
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
          <WipeIn len={T}><EndCard head="Not sure how to *ask?*" c={tl.E} /></WipeIn>
        </Sequence>
        <Sound voice={voice} />
      </AbsoluteFill>
    </TL.Provider>
  );
};

// ---------- cover ----------
// The still used as this Reel's cover on Instagram. CoverTitle (brand.tsx) sets the title; the
// Reel's own picture goes below it, inside y 900 to 1560.
export const ReviewCover: React.FC = () => (
  <Ground>
    <CoverTitle text={"How to ask\nfor a *review.*"} />
  </Ground>
);
