import React from "react";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
  delayRender, continueRender, cancelRender,
} from "remotion";
import { TransitionSeries, springTiming, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";

// Hold the render until the brand font is loaded.
const fontHandle = delayRender("Loading Geist");
Promise.all([
  loadFont({ family: "Geist", url: staticFile("Geist-Regular.woff2"), weight: "400" }),
  loadFont({ family: "Geist", url: staticFile("Geist-Medium.woff2"), weight: "500" }),
  loadFont({ family: "Geist", url: staticFile("Geist-SemiBold.woff2"), weight: "600" }),
]).then(() => continueRender(fontHandle), (err) => cancelRender(err));

const C = { ground: "#F2EEE7", ink: "#1C1B19", brass: "#B08D57", muted: "#5E5A52", rule: "#D9D2C5" };
const PAD_L = 96;
const PAD_R = 150; // keep clear of Instagram's buttons on the right

const POINTS = [
  { title: "Tap your phone number.", body: "It should start a call in one tap." },
  { title: "Read it without zooming.", body: "If you have to pinch, the text is too small." },
  { title: "Find the main button.", body: "Call, book or contact should be easy to spot." },
  { title: "Send yourself the form.", body: "Make sure the message actually arrives." },
  { title: "Check your hours.", body: "They should match your Google listing." },
];

const HOOK = 84, POINT = 80, END = 105, T = 12;
export const REEL_DURATION = HOOK + POINTS.length * POINT + END - (POINTS.length + 1) * T;

// Words rise out of a mask, one after another.
const Words: React.FC<{ text: string; start: number; stagger?: number; style: React.CSSProperties }> = ({ text, start, stagger = 3, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: "0.24em", ...style }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: frame - start - i * stagger, fps, config: { damping: 200, stiffness: 180 } });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)` }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

const FadeUp: React.FC<{ start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, children, style }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [start, start + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(frame, [start, start + 14], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ opacity: o, transform: `translateY(${y}px)`, textWrap: "balance", ...style } as React.CSSProperties}>{children}</div>;
};

// The logo's vein: a wandering line that runs straight into a brass square.
const Vein: React.FC<{ start: number; top: number; color?: string }> = ({ start, top, color = C.ink }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [start, start + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const sq = interpolate(frame, [start + 22, start + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 1080 240" style={{ position: "absolute", left: 0, top, width: 1080, height: 240 }}>
      <path d="M-10 170 C120 150 190 70 330 96 S520 190 660 120 S820 60 904 60 L986 60" pathLength={1}
        fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.85} />
      <rect x={986} y={51} width={18} height={18} fill={C.brass} transform={`translate(995 60) scale(${sq}) translate(-995 -60)`} />
    </svg>
  );
};

// Slow push-in so nothing sits perfectly still.
const Push: React.FC<{ children: React.ReactNode; bg: string }> = ({ children, bg }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 100], [1, 1.035], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: bg, fontFamily: "Geist, sans-serif", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Kicker: React.FC<{ text: string; color?: string }> = ({ text, color = C.muted }) => (
  <div style={{ position: "absolute", left: PAD_L, top: 250, display: "flex", alignItems: "center", gap: 18,
    font: "500 28px/1 Geist", letterSpacing: "0.16em", textTransform: "uppercase", color }}>
    <span style={{ width: 14, height: 14, background: C.brass, display: "inline-block" }} />
    {text}
  </div>
);

const Hook: React.FC = () => (
  <Push bg={C.ground}>
    <Kicker text="De Castro & Co." />
    <div style={{ position: "absolute", left: PAD_L, right: PAD_R, top: 470, color: C.ink }}>
      <Words text="Open your website" start={4} style={{ font: "500 152px/0.98 Geist", letterSpacing: "-0.045em" }} />
      <Words text="on your phone." start={13} style={{ font: "500 152px/0.98 Geist", letterSpacing: "-0.045em", color: C.brass }} />
      <FadeUp start={30} style={{ marginTop: 64, font: "400 54px/1.35 Geist", color: C.muted }}>Five things to check today.</FadeUp>
    </div>
    <Vein start={26} top={1320} />
  </Push>
);

const Progress: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [0, POINT - T], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: PAD_L, right: PAD_R, top: 180, display: "flex", gap: 10 }}>
      {POINTS.map((_, i) => (
        <div key={i} style={{ flex: 1, height: 6, background: C.rule, overflow: "hidden" }}>
          <div style={{ height: "100%", background: C.ink, width: `${i < index ? 100 : i === index ? fill * 100 : 0}%` }} />
        </div>
      ))}
    </div>
  );
};

const Point: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 160 } });
  const p = POINTS[i];
  return (
    <Push bg={C.ground}>
      <Progress index={i} />
      <Kicker text="Check from your phone" />
      <div style={{ position: "absolute", left: PAD_L, right: PAD_R, top: 440, color: C.ink }}>
        <div style={{ font: "500 320px/1 Geist", letterSpacing: "-0.05em", color: C.brass,
          transform: `translateX(${(1 - n) * -80}px) scale(${0.7 + 0.3 * n})`, transformOrigin: "left center", opacity: Math.min(1, n * 1.5) }}>
          {String(i + 1).padStart(2, "0")}
        </div>
        <Words text={p.title} start={8} style={{ marginTop: 30, font: "500 128px/1.0 Geist", letterSpacing: "-0.045em" }} />
        <FadeUp start={24} style={{ marginTop: 52, font: "400 54px/1.38 Geist", color: C.muted, maxWidth: "19ch" }}>{p.body}</FadeUp>
      </div>
      <Vein start={30} top={1400} />
    </Push>
  );
};

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 140 } });
  return (
    <Push bg={C.ink}>
      <div style={{ position: "absolute", left: PAD_L, top: 400, width: 220, height: 220, outline: "1px solid #3A3833",
        transform: `scale(${m})`, transformOrigin: "left top" }}>
        <Img src={staticFile("icon.svg")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", left: PAD_L, right: PAD_R, top: 720, color: C.ground }}>
        <Words text="Not sure where your site stands?" start={10} style={{ font: "500 124px/1.0 Geist", letterSpacing: "-0.045em" }} />
        <FadeUp start={30} style={{ marginTop: 56, font: "400 56px/1.38 Geist", color: "#C9C2B6" }}>Send me a message.<br />I'll take a look.</FadeUp>
        <FadeUp start={42} style={{ marginTop: 72, font: "500 52px/1 Geist", letterSpacing: "0.02em", color: C.brass }}>stonesbyelias.com</FadeUp>
      </div>
      <Vein start={40} top={1420} color={C.ground} />
    </Push>
  );
};

export const Reel: React.FC = () => {
  const snap = springTiming({ config: { damping: 200 }, durationInFrames: T });
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Hook" durationInFrames={HOOK}><Hook /></TransitionSeries.Sequence>
      {POINTS.flatMap((_, i) => [
        <TransitionSeries.Transition key={`t${i}`} presentation={slide({ direction: "from-right" })} timing={snap} />,
        <TransitionSeries.Sequence key={`p${i}`} name={`Point ${i + 1}`} durationInFrames={POINT}><Point i={i} /></TransitionSeries.Sequence>,
      ])}
      <TransitionSeries.Transition presentation={wipe({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T, easing: Easing.inOut(Easing.cubic) })} />
      <TransitionSeries.Sequence name="End" durationInFrames={END}><End /></TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
