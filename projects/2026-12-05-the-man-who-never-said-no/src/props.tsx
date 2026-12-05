import React from 'react';
import {Vec} from '../../../src/lib/rig';

// Simple, readable props in world (rig) units. Neutral, desaturated materials so the white
// figures stay dominant.

const deg = (r: number) => (r * 180) / Math.PI;

/** Phone lying on a table or held edge-on in a hand (seen at figure scale). */
export const PhoneSmall: React.FC<{x: number; y: number; angle?: number; glow: number}> = ({x, y, angle = 0, glow}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(angle).toFixed(2)})`}>
    {glow > 0.01 ? (
      <>
        <radialGradient id="phoneglow">
          <stop offset="0" stopColor="#cfe4ff" stopOpacity={0.35} />
          <stop offset="1" stopColor="#cfe4ff" stopOpacity={0} />
        </radialGradient>
        <ellipse cx={0} cy={-12} rx={40} ry={26} fill="url(#phoneglow)" opacity={glow} />
      </>
    ) : null}
    <rect x={-13} y={-4} width={26} height={8} rx={2.5} fill="#1a1b1f" />
    <rect x={-11} y={-4.5} width={22} height={2.2} rx={1} fill="#bcd6ff" opacity={0.25 + 0.75 * glow} />
  </g>
);

/** Phone held upright in front of the chest (screen toward the face, back toward camera). */
export const PhoneHeld: React.FC<{x: number; y: number; angle?: number; glow: number}> = ({x, y, angle = 0, glow}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(angle).toFixed(2)})`}>
    <radialGradient id="phoneglow2">
      <stop offset="0" stopColor="#cfe4ff" stopOpacity={0.3} />
      <stop offset="1" stopColor="#cfe4ff" stopOpacity={0} />
    </radialGradient>
    <ellipse cx={0} cy={-26} rx={34} ry={26} fill="url(#phoneglow2)" opacity={glow} />
    <rect x={-11} y={-20} width={22} height={40} rx={4} fill="#1b1c20" />
    <rect x={-11} y={-20} width={22} height={2} rx={1} fill="#cfe4ff" opacity={0.6 * glow} />
  </g>
);

/** Paper grocery bag; (x, y) is the top-centre where it is held. */
export const GroceryBag: React.FC<{x: number; y: number; tilt?: number; tone?: number}> = ({x, y, tilt = 0, tone = 1}) => {
  const c = `rgb(${Math.round(176 * tone)},${Math.round(146 * tone)},${Math.round(108 * tone)})`;
  const d = `rgb(${Math.round(140 * tone)},${Math.round(112 * tone)},${Math.round(80 * tone)})`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(tilt).toFixed(2)})`}>
      {/* produce peeking out */}
      <circle cx={-8} cy={6} r={9} fill="#7c8a5a" />
      <rect x={4} y={-6} width={7} height={18} rx={3} fill="#b9a27a" />
      <path d={`M-22 8 L22 8 L25 66 L-25 66 Z`} fill={c} />
      <path d={`M-22 8 L22 8 L22 15 L-22 15 Z`} fill={d} />
      <path d={`M10 15 L12 66`} stroke={d} strokeWidth={2} opacity={0.6} />
    </g>
  );
};

/** Cardboard box; (x, y) is the bottom-centre. */
export const Box: React.FC<{x: number; y: number; w?: number; h?: number; tilt?: number; tone?: number}> = ({x, y, w = 70, h = 52, tilt = 0, tone = 1}) => {
  const c = `rgb(${Math.round(168 * tone)},${Math.round(130 * tone)},${Math.round(88 * tone)})`;
  const d = `rgb(${Math.round(128 * tone)},${Math.round(96 * tone)},${Math.round(62 * tone)})`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(tilt).toFixed(2)})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={2} fill={c} />
      <rect x={-w / 2} y={-h} width={w} height={7} fill={d} />
      <rect x={-5} y={-h} width={10} height={h * 0.45} fill="#d8c8a6" opacity={0.55 * tone} />
    </g>
  );
};

/** Wooden door in a frame. `open` 0..1 swings it inward (narrows the panel), revealing `inside`. */
export const Door: React.FC<{
  x: number; // left edge
  y: number; // bottom
  w: number;
  h: number;
  open: number;
  panel: string;
  frame: string;
  inside: string;
  insideGlow?: number;
  hingeRight?: boolean;
}> = ({x, y, w, h, open, panel, frame, inside, insideGlow = 0, hingeRight = false}) => {
  const pw = w * Math.cos((open * Math.PI) / 2.15);
  const px = hingeRight ? x + w - pw : x;
  return (
    <g>
      <rect x={x - 9} y={y - h - 10} width={w + 18} height={h + 10} fill={frame} />
      <rect x={x} y={y - h} width={w} height={h} fill={inside} />
      {insideGlow > 0.01 ? <rect x={x} y={y - h} width={w} height={h} fill="#ffe6bd" opacity={insideGlow} /> : null}
      <rect x={px} y={y - h} width={Math.max(0, pw)} height={h} fill={panel} />
      {pw > 12 ? (
        <>
          <rect x={px + pw * 0.14} y={y - h * 0.9} width={pw * 0.72} height={h * 0.34} rx={3} fill="#000" opacity={0.12} />
          <rect x={px + pw * 0.14} y={y - h * 0.48} width={pw * 0.72} height={h * 0.34} rx={3} fill="#000" opacity={0.12} />
          <circle cx={hingeRight ? px + 9 : px + pw - 9} cy={y - h * 0.47} r={3.2} fill="#c9b48a" />
        </>
      ) : null}
    </g>
  );
};

/** Two-seat sofa seen from the front; (x, y) is the bottom-centre. */
export const Sofa: React.FC<{x: number; y: number; tilt?: number; tone?: number}> = ({x, y, tilt = 0, tone = 1}) => {
  const c = `rgb(${Math.round(96 * tone)},${Math.round(86 * tone)},${Math.round(80 * tone)})`;
  const d = `rgb(${Math.round(72 * tone)},${Math.round(64 * tone)},${Math.round(60 * tone)})`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${deg(tilt).toFixed(2)})`}>
      <rect x={-118} y={-88} width={236} height={50} rx={14} fill={d} />
      <rect x={-112} y={-50} width={224} height={34} rx={8} fill={c} />
      <rect x={-128} y={-70} width={28} height={58} rx={10} fill={d} />
      <rect x={100} y={-70} width={28} height={58} rx={10} fill={d} />
      <rect x={-110} y={-14} width={10} height={14} fill="#2a2522" />
      <rect x={100} y={-14} width={10} height={14} fill="#2a2522" />
    </g>
  );
};

/** Step ladder; (x, y) bottom-centre, h tall. */
export const Ladder: React.FC<{x: number; y: number; h: number; color: string; edge?: string}> = ({x, y, h, color, edge = '#2a221c'}) => {
  // A wooden stepladder seen from the front: two rails, rungs, a top cap and the rear legs behind.
  const railX = (side: -1 | 1, yy: number) => x + side * (32 - (20 * (y - yy)) / h);
  const rungs = [];
  for (let k = 1; k < 6; k++) {
    const ry = y - (h * k) / 6;
    rungs.push(
      <g key={k}>
        <line x1={railX(-1, ry)} y1={ry + 1.5} x2={railX(1, ry)} y2={ry + 1.5} stroke={edge} strokeWidth={7} opacity={0.6} />
        <line x1={railX(-1, ry)} y1={ry} x2={railX(1, ry)} y2={ry} stroke={color} strokeWidth={5} />
      </g>,
    );
  }
  const rail = (side: -1 | 1) => (
    <g>
      <line x1={x + side * 32} y1={y} x2={x + side * 12} y2={y - h} stroke={edge} strokeWidth={10} strokeLinecap="round" />
      <line x1={x + side * 32} y1={y} x2={x + side * 12} y2={y - h} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      {/* rear legs */}
      <line x1={x - 22} y1={y} x2={x - 10} y2={y - h + 6} stroke={edge} strokeWidth={6} opacity={0.8} />
      <line x1={x + 22} y1={y} x2={x + 10} y2={y - h + 6} stroke={edge} strokeWidth={6} opacity={0.8} />
      {rail(-1)}
      {rail(1)}
      {rungs}
      <rect x={x - 19} y={y - h - 6} width={38} height={8} rx={2} fill={color} stroke={edge} strokeWidth={2} />
    </g>
  );
};

/** Round fruit / tin items that can roll. */
export const Item: React.FC<{p: Vec; kind: 'orange' | 'tin' | 'apple'; rot?: number; tone?: number; size?: number}> = ({p, kind, rot = 0, tone = 1, size = 1}) => {
  if (kind === 'tin')
    return (
      <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${deg(rot).toFixed(1)}) scale(${size})`}>
        <rect x={-8} y={-11} width={16} height={22} rx={3} fill={`rgb(${Math.round(150 * tone)},${Math.round(150 * tone)},${Math.round(156 * tone)})`} />
        <rect x={-8} y={-4} width={16} height={9} fill={`rgb(${Math.round(120 * tone)},${Math.round(70 * tone)},${Math.round(60 * tone)})`} />
      </g>
    );
  const col = kind === 'orange' ? [196, 120, 52] : [150, 52, 44];
  return (
    <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${size})`}>
      <circle r={9} fill={`rgb(${col.map((c) => Math.round(c * tone)).join(',')})`} />
      <circle cx={-3} cy={-3} r={3} fill="#fff" opacity={0.18 * tone} />
    </g>
  );
};

/** Cloth tote bag held by its handles at (x, y). */
export const Tote: React.FC<{x: number; y: number; sag?: number; tone?: number; open?: number}> = ({x, y, sag = 0, tone = 1, open = 0}) => {
  const c = `rgb(${Math.round(120 * tone)},${Math.round(116 * tone)},${Math.round(104 * tone)})`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <path d={`M-12 0 Q0 -10 12 0`} stroke={c} strokeWidth={3} fill="none" />
      <path d={`M-20 8 L20 8 L${24 + open * 6} ${52 + sag} L${-24 - open * 6} ${52 + sag} Z`} fill={c} />
    </g>
  );
};
