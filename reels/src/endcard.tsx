// The end card the "Check yours" Reels share: the mark, a question, "Send me a message. /
// I'll take a look.", the web address and a signature line. Cues are frames from the card's start.
// Everything is on screen soon after "Send me a message." starts (t2), so the web address holds for
// over three seconds; "I'll take a look." brightens when it is spoken (t3).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { B, F, PAD, Ground, Head, ease, useSpring, shake } from "./brand";

export type EndCues = { t1: number; t2: number; t3: number; url: number };

export const EndCard: React.FC<{ head: string; c: EndCues; size?: number }> = ({ head, c, size = 124 }) => {
  const f = useCurrentFrame();
  const m = useSpring(2, { damping: 11, stiffness: 160 }); // the mark lands as the wipe uncovers it, so no frame is bare
  const rise = (a: number): React.CSSProperties => ({ display: "block", opacity: ease(f, a, a + 10), transform: `translateY(${(1 - ease(f, a, a + 14)) * 24}px)` });
  const u = c.t2 + 16; // the web address follows the two lines in
  const under = ease(f, u + 6, u + 24), draw = ease(f, u - 4, u + 28), sq = ease(f, u + 24, u + 32);
  const said = ease(f, c.t3, c.t3 + 8); // "I'll take a look." is being spoken
  const sx = shake(f, 8, 10, 1.4);
  return (
    <Ground>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${sx}px)` }}>
        <div style={{ position: "absolute", left: PAD, top: 330, width: 190, height: 190, borderRadius: 6, overflow: "hidden",
          transform: `scale(${m}) rotate(${(1 - m) * -12}deg)`, boxShadow: "0 40px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(207,174,116,0.35)" }}>
          <Img src={staticFile("mark-navy.svg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ position: "absolute", left: PAD, right: PAD, top: 600 }}>
          <Head text={head} start={c.t1} size={size} stagger={4} />
          <div style={{ marginTop: 44, font: `400 60px/1.3 ${F.head}`, color: B.white }}>
            <span style={rise(c.t2)}>Send me a message.</span>
            <span style={{ ...rise(c.t2 + 6), opacity: ease(f, c.t2 + 6, c.t2 + 16) * (0.62 + 0.38 * said) }}>I'll take a look.</span>
          </div>
          <div style={{ marginTop: 56, display: "inline-block", position: "relative", font: `600 50px/1 ${F.ui}`, letterSpacing: "0.02em", color: B.brassLt,
            opacity: ease(f, u, u + 8) }}>
            decastroco.com
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -16, height: 3, background: B.brass, transform: `scaleX(${under})`, transformOrigin: "left" }} />
          </div>
          <div style={{ marginTop: 44, font: `italic 400 30px/1 ${F.label}`, color: B.mist, opacity: ease(f, u + 10, u + 22) }}>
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

// Wipe in from the bottom with a brass bar on the edge.
export const WipeIn: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, len);
  return (
    <AbsoluteFill style={{ clipPath: f < len ? `inset(${(1 - p) * 100}% 0 0 0)` : undefined }}>
      {children}
      {f < len + 2 && <div style={{ position: "absolute", left: 0, right: 0, height: 26, background: B.brass, top: `${(1 - p) * 1920 - 13}px` }} />}
    </AbsoluteFill>
  );
};
