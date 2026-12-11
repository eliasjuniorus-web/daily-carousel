// Pieces for the isometric 3D style: boxes, labels that always face the camera, small icons
// and path helpers. Everything sits on a floor div rotated with rotateX(tilt) rotateZ(rz).
import React from "react";

export type BoxP = {
  x: number; y: number; w: number; d: number; h: number; top: string; a: string; b: string;
  children?: React.ReactNode; side?: React.ReactNode; topContent?: React.ReactNode; edge?: string;
};

// A box standing on the floor. `children` go on the front face (the y + d edge), `side` on the
// right face (the x + w edge), `topContent` on the roof.
export const Box: React.FC<BoxP> = ({ x, y, w, d, h, top, a, b, children, side, topContent, edge = "rgba(207,174,116,0.35)" }) => {
  const face: React.CSSProperties = { position: "absolute", boxSizing: "border-box", outline: `1px solid ${edge}`, backfaceVisibility: "visible" };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d" }}>
      <div style={{ ...face, left: x, top: y, width: w, height: d, background: top, transform: `translateZ(${h}px)`, overflow: "hidden" }}>{topContent}</div>
      <div style={{ ...face, left: x, top: y + d, width: w, height: h, background: a, transformOrigin: "top left", transform: "rotateX(90deg) scaleY(-1) translateY(-100%)", overflow: "hidden" }}>{children}</div>
      <div style={{ ...face, left: x, top: y, width: w, height: h, background: a, transformOrigin: "top left", transform: "rotateX(90deg) scaleY(-1) translateY(-100%)" }} />
      <div style={{ ...face, left: x + w, top: y, width: h, height: d, background: b, transformOrigin: "top left", transform: "rotateY(-90deg)", overflow: "hidden" }}>{side}</div>
      <div style={{ ...face, left: x, top: y, width: h, height: d, background: b, transformOrigin: "top left", transform: "rotateY(-90deg)" }} />
    </div>
  );
};

// A label standing at floor point (x, y), z pixels up, turned to face the camera. Its bottom
// centre sits on the point.
export const Bill: React.FC<{ x: number; y: number; z?: number; rz: number; tilt: number; s?: number; o?: number; children: React.ReactNode }> =
  ({ x, y, z = 0, rz, tilt, s = 1, o = 1, children }) => (
    <div style={{ position: "absolute", left: x, top: y, transformStyle: "preserve-3d", transform: `translateZ(${z}px) rotateZ(${-rz}deg) rotateX(${-tilt}deg)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "50% 100%", opacity: o, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );

export type Pt = [number, number];
// Point on a quadratic curve.
export const qpt = (t: number, a: Pt, c: Pt, b: Pt): Pt => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
export const qpath = (a: Pt, c: Pt, b: Pt) => `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
// Point a fraction t of the way along a polyline.
export const along = (t: number, pts: Pt[]): Pt => {
  const segs = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  let left = Math.max(0, Math.min(1, t)) * segs.reduce((s, x) => s + x, 0);
  for (let k = 0; k < segs.length; k++) {
    if (left <= segs[k] || k === segs.length - 1) {
      const q = segs[k] ? Math.min(1, left / segs[k]) : 0;
      return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * q, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * q];
    }
    left -= segs[k];
  }
  return pts[pts.length - 1];
};
export const polyPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(" ")).join(" L ")}`;

// Simple line icons, 24-unit grid.
export const Handset: React.FC<{ size: number; color: string; sw?: number }> = ({ size, color, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a12 12 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6v3.2a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3 5.7a2 2 0 0 1 2-2.2z" />
  </svg>
);
export const Envelope: React.FC<{ size: number; color: string; sw?: number }> = ({ size, color, sw = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M3 6.5l9 6.5 9-6.5" />
  </svg>
);
export const PinIcon: React.FC<{ size: number; fill: string; hole: string }> = ({ size, fill, hole }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 24 28.8">
    <path d="M12 28C12 28 2.5 18.6 2.5 11.3a9.5 9.5 0 0 1 19 0C21.5 18.6 12 28 12 28z" fill={fill} />
    <circle cx="12" cy="11.2" r="3.8" fill={hole} />
  </svg>
);

// Where a floor point (x, y, z up) lands on screen, matching the CSS used for the floor:
// floor placed so its point (fx, fy) sits at anchor (ax, ay), transform
// rotateX(tilt) rotateZ(rz) scale3d(s, s, s), inside a parent with perspective `persp` and
// perspective-origin (ox, oy). `k` is how much nearer things grow, for sizing labels.
export type View = { fx: number; fy: number; s: number; rz: number; tilt: number; ax: number; ay: number; persp: number; ox: number; oy: number };
export const project = (v: View, x: number, y: number, z = 0) => {
  const r = (v.rz * Math.PI) / 180, t = (v.tilt * Math.PI) / 180;
  const px = (x - v.fx) * v.s, py = (y - v.fy) * v.s, pz = z * v.s;
  const x1 = px * Math.cos(r) - py * Math.sin(r), y1 = px * Math.sin(r) + py * Math.cos(r);
  const y2 = y1 * Math.cos(t) - pz * Math.sin(t), z2 = y1 * Math.sin(t) + pz * Math.cos(t);
  const k = v.persp / (v.persp - z2);
  return { x: v.ox + (v.ax + x1 - v.ox) * k, y: v.oy + (v.ay + y2 - v.oy) * k, k };
};

// A flat label drawn over the 3D scene at a projected point, bottom centre on the point.
export const Tag: React.FC<{ at: { x: number; y: number }; s: number; o?: number; children: React.ReactNode }> = ({ at, s, o = 1, children }) =>
  s <= 0.005 ? null : (
    <div style={{ position: "absolute", left: at.x, top: at.y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "50% 100%", opacity: o, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
