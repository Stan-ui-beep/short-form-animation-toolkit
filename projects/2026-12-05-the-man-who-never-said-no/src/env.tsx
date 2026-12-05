import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CameraState, DepthLayer} from '../../../src/lib/CameraRig';
import {W, H} from './timeline';

// 2.5D environment kit for this film (screen units, 1080 x 1920). Everything is deterministic:
// building heights and lit windows come from a seeded generator.

export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const OVER = 700; // overscan so camera moves never reveal an edge

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'visible', ...style}}>
    {children}
  </svg>
);

export const Layer: React.FC<{cam: CameraState; D: number; blur?: number; children: React.ReactNode}> = ({cam, D, blur = 0, children}) => (
  <DepthLayer cam={cam} D={D} width={W} height={H} style={blur > 0.05 ? {filter: `blur(${blur.toFixed(2)}px)`} : undefined}>
    {children}
  </DepthLayer>
);

/** Subject plane in world (rig) units, uniformly scaled by F. */
export const Subject: React.FC<{cam: CameraState; F: number; children: React.ReactNode; defs?: React.ReactNode}> = ({cam, F, children, defs}) => (
  <DepthLayer cam={cam} D={1} width={W} height={H}>
    <Svg>
      {defs ? <defs>{defs}</defs> : null}
      <g transform={`scale(${F})`}>{children}</g>
    </Svg>
  </DepthLayer>
);

export const SoftShadowFilter: React.FC<{id: string; sd: number}> = ({id, sd}) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation={sd} />
  </filter>
);

export const SkyGrad: React.FC<{id: string; stops: [number, string][]; top?: number; bottom?: number}> = ({id, stops, top = -OVER, bottom = H + OVER}) => (
  <Svg>
    <defs>
      <linearGradient id={id} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
        {stops.map(([o, c], i) => (
          <stop key={i} offset={o} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={-OVER} y={top} width={W + 2 * OVER} height={bottom - top} fill={`url(#${id})`} />
  </Svg>
);

export const Glow: React.FC<{id: string; x: number; y: number; rx: number; ry?: number; color: string; opacity: number}> = ({
  id,
  x,
  y,
  rx,
  ry,
  color,
  opacity,
}) => (
  <Svg>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={opacity} />
        <stop offset="0.4" stopColor={color} stopOpacity={opacity * 0.4} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill={`url(#${id})`} />
  </Svg>
);

/** Far skyline silhouettes with a few lit windows. */
export const Skyline: React.FC<{
  seed: number;
  baseY: number;
  minH: number;
  maxH: number;
  color: string;
  window?: string;
  lit?: number; // 0..1 fraction of lit windows
  windowAlpha?: number;
}> = ({seed, baseY, minH, maxH, color, window = '#ffd9a0', lit = 0, windowAlpha = 0.7}) => {
  const r = rng(seed);
  const blocks: React.ReactNode[] = [];
  let x = -OVER;
  let i = 0;
  while (x < W + OVER) {
    const w = 90 + r() * 150;
    const h = minH + r() * (maxH - minH);
    const top = baseY - h;
    blocks.push(<rect key={`b${i}`} x={x} y={top} width={w + 1} height={h + 400} fill={color} />);
    if (r() < 0.25) blocks.push(<rect key={`r${i}`} x={x + w * 0.3} y={top - 18} width={w * 0.2} height={20} fill={color} />);
    if (lit > 0) {
      for (let wy = top + 22; wy < baseY - 30; wy += 34) {
        for (let wx = x + 14; wx < x + w - 18; wx += 26) {
          if (r() < lit) blocks.push(<rect key={`w${i}-${wx}-${wy}`} x={wx} y={wy} width={9} height={14} fill={window} opacity={windowAlpha * (0.5 + r() * 0.5)} />);
        }
      }
    }
    x += w + r() * 12;
    i++;
  }
  return <Svg>{blocks}</Svg>;
};

export interface FacadeStyle {
  walls: string[];
  trim: string;
  window: string; // glass
  windowLit?: string;
  litFrac?: number;
  shadow: string; // recess shading
}

/** Mid-ground row of building fronts (two storeys visible) with cornices, windows and doors. */
export const Facades: React.FC<{seed: number; baseY: number; height: number; style: FacadeStyle; skip?: [number, number][]}> = ({
  seed,
  baseY,
  height,
  style,
  skip = [],
}) => {
  const r = rng(seed);
  const out: React.ReactNode[] = [];
  let x = -OVER;
  let i = 0;
  while (x < W + OVER) {
    const w = 260 + r() * 160;
    const h = height * (0.85 + r() * 0.3);
    const top = baseY - h;
    const wall = style.walls[Math.floor(r() * style.walls.length)];
    const hidden = skip.some(([a, b]) => x < b && x + w > a);
    if (!hidden) {
      out.push(<rect key={`f${i}`} x={x} y={top} width={w + 1} height={h} fill={wall} />);
      out.push(<rect key={`c${i}`} x={x - 4} y={top} width={w + 9} height={12} fill={style.trim} />);
      out.push(<rect key={`s${i}`} x={x + w - 3} y={top} width={6} height={h} fill={style.shadow} opacity={0.6} />);
      const cols = Math.max(2, Math.floor(w / 110));
      for (let rI = 0; rI < 2; rI++) {
        for (let c = 0; c < cols; c++) {
          const cw = w / cols;
          const wx = x + c * cw + cw * 0.24;
          const wy = top + 46 + rI * (h * 0.34);
          const ww = cw * 0.52;
          const wh = h * 0.2;
          const isLit = style.windowLit && r() < (style.litFrac ?? 0);
          out.push(
            <g key={`w${i}-${rI}-${c}`}>
              <rect x={wx - 5} y={wy - 5} width={ww + 10} height={wh + 12} fill={style.shadow} opacity={0.5} />
              <rect x={wx} y={wy} width={ww} height={wh} fill={isLit ? style.windowLit : style.window} />
              <rect x={wx + ww / 2 - 1.5} y={wy} width={3} height={wh} fill={style.trim} opacity={0.8} />
              <rect x={wx - 7} y={wy + wh} width={ww + 14} height={6} fill={style.trim} />
            </g>,
          );
        }
      }
    }
    x += w;
    i++;
  }
  return <Svg>{out}</Svg>;
};

/** Pavement + kerb + road band, with soft perspective joints. */
export const Street: React.FC<{
  id: string;
  y: number; // back edge of the pavement (base of the facades)
  kerbY: number;
  pave: [string, string];
  kerb: string;
  road: string;
  joint: string;
}> = ({id, y, kerbY, pave, kerb, road, joint}) => {
  const joints: React.ReactNode[] = [];
  for (let x = -OVER; x < W + OVER; x += 150) {
    joints.push(<line key={x} x1={x} y1={y} x2={x + (x - W / 2) * 0.35} y2={kerbY} stroke={joint} strokeWidth={2} opacity={0.5} />);
  }
  return (
    <Svg>
      <defs>
        <linearGradient id={`${id}-pave`} x1="0" y1={y} x2="0" y2={kerbY} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={pave[0]} />
          <stop offset="1" stopColor={pave[1]} />
        </linearGradient>
      </defs>
      <rect x={-OVER} y={y} width={W + 2 * OVER} height={kerbY - y} fill={`url(#${id}-pave)`} />
      <line x1={-OVER} y1={y + (kerbY - y) * 0.45} x2={W + OVER} y2={y + (kerbY - y) * 0.45} stroke={joint} strokeWidth={2} opacity={0.35} />
      {joints}
      <rect x={-OVER} y={kerbY} width={W + 2 * OVER} height={16} fill={kerb} />
      <rect x={-OVER} y={kerbY + 16} width={W + 2 * OVER} height={H + OVER} fill={road} />
    </Svg>
  );
};

export const Lamp: React.FC<{x: number; baseY: number; h: number; color: string; on: number; glowColor?: string}> = ({
  x,
  baseY,
  h,
  color,
  on,
  glowColor = '#ffcf8a',
}) => {
  const top = baseY - h;
  const id = `lamp${Math.round(x)}-${Math.round(baseY)}`;
  return (
    <Svg>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={glowColor} stopOpacity={0.55 * on} />
          <stop offset="0.35" stopColor={glowColor} stopOpacity={0.16 * on} />
          <stop offset="1" stopColor={glowColor} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x - 5} y={top} width={10} height={h} fill={color} />
      <rect x={x - 12} y={baseY - 10} width={24} height={10} rx={3} fill={color} />
      <path d={`M${x} ${top + 4} Q${x} ${top - 26} ${x + 40} ${top - 26}`} stroke={color} strokeWidth={8} fill="none" />
      <path d={`M${x + 28} ${top - 30} L${x + 62} ${top - 30} L${x + 54} ${top - 14} L${x + 36} ${top - 14} Z`} fill={color} />
      {on > 0.01 ? (
        <>
          <ellipse cx={x + 45} cy={top - 12} rx={12} ry={4} fill="#fff4dc" opacity={on} />
          <circle cx={x + 45} cy={top - 12} r={160} fill={`url(#${id})`} />
        </>
      ) : null}
    </Svg>
  );
};

/** Light cone + pool under a street lamp (screen units). */
export const LampPool: React.FC<{id: string; x: number; topY: number; groundY: number; spread: number; color: string; on: number}> = ({
  id,
  x,
  topY,
  groundY,
  spread,
  color,
  on,
}) => (
  <Svg>
    <defs>
      <linearGradient id={`${id}-c`} x1="0" y1={topY} x2="0" y2={groundY} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={color} stopOpacity={0.16 * on} />
        <stop offset="1" stopColor={color} stopOpacity={0.04 * on} />
      </linearGradient>
      <radialGradient id={`${id}-p`}>
        <stop offset="0" stopColor={color} stopOpacity={0.34 * on} />
        <stop offset="0.5" stopColor={color} stopOpacity={0.12 * on} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <filter id={`${id}-b`} x="-50%" y="-10%" width="200%" height="120%">
        <feGaussianBlur stdDeviation={18} />
      </filter>
    </defs>
    <polygon
      points={`${x - 18},${topY} ${x + 18},${topY} ${x + spread},${groundY} ${x - spread},${groundY}`}
      fill={`url(#${id}-c)`}
      filter={`url(#${id}-b)`}
    />
    <ellipse cx={x} cy={groundY} rx={spread * 1.3} ry={spread * 0.28} fill={`url(#${id}-p)`} />
  </Svg>
);

export const Tree: React.FC<{x: number; baseY: number; s: number; color: string; trunk: string; seed: number}> = ({x, baseY, s, color, trunk, seed}) => {
  const r = rng(seed);
  const blobs = Array.from({length: 7}, (_, i) => ({
    cx: x + (r() - 0.5) * 160 * s,
    cy: baseY - 330 * s - r() * 160 * s,
    r: (70 + r() * 60) * s,
    k: i,
  }));
  return (
    <Svg>
      <rect x={x - 9 * s} y={baseY - 300 * s} width={18 * s} height={300 * s} fill={trunk} />
      {blobs.map((b) => (
        <circle key={b.k} cx={b.cx} cy={b.cy} r={b.r} fill={color} />
      ))}
    </Svg>
  );
};

/** Diagonal light shaft (window light, low sun). */
export const Shaft: React.FC<{id: string; pts: string; color: string; opacity: number; blur?: number}> = ({id, pts, color, opacity, blur = 20}) => (
  <Svg>
    <defs>
      <filter id={`${id}-b`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={blur} />
      </filter>
    </defs>
    <polygon points={pts} fill={color} opacity={opacity} filter={`url(#${id}-b)`} />
  </Svg>
);

export const Vignette: React.FC<{strength: number; color?: string}> = ({strength, color = '0,0,0'}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 62% at 50% 48%, rgba(${color},0) 45%, rgba(${color},${(strength * 0.6).toFixed(3)}) 80%, rgba(${color},${strength.toFixed(3)}) 100%)`,
    }}
  />
);

/** Colour grade: a tinted wash with a blend mode (soft-light warms/cools without crushing). */
export const Grade: React.FC<{color: string; opacity: number; mode?: React.CSSProperties['mixBlendMode']}> = ({color, opacity, mode = 'soft-light'}) =>
  opacity > 0.002 ? <AbsoluteFill style={{backgroundColor: color, opacity, mixBlendMode: mode}} /> : null;

/** Fine film grain from 8 pre-generated seeded frames (public/mwnsn/grain_*.png). */
export const Grain: React.FC<{t: number; opacity: number}> = ({t, opacity}) => (
  <AbsoluteFill style={{opacity, mixBlendMode: 'overlay'}}>
    <Img src={staticFile(`mwnsn/grain_${Math.floor(t * 15) % 8}.png`)} style={{width: W, height: H}} />
  </AbsoluteFill>
);
