// SVG rendering of a solved stickman, plus a projected floor shadow.
// Draw inside an <svg> whose user space is scene pixels.
import React from 'react';
import { RIG, type Limb, type SolvedFigure } from './rig';
import { mix } from '../anim/keyframes';

export type FigureLook = {
  body: string; // near-side colour
  bodyFar: string; // far-side limbs
  silhouetteBody: string;
  rim: string; // rim light colour used when backlit
};

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixColor = (a: string, b: string, t: number) => {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(mix(v, cb[i], t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

const limbPath = (l: Limb) => `M${l.a.x},${l.a.y} L${l.b.x},${l.b.y} L${l.c.x},${l.c.y}`;

type Props = { fig: SolvedFigure; look: FigureLook; id: string };

export const StickFigure: React.FC<Props> = ({ fig, look, id }) => {
  const s = fig.scale;
  const sil = fig.silhouette;
  const near = mixColor(look.body, look.silhouetteBody, sil);
  const far = mixColor(look.bodyFar, look.silhouetteBody, Math.min(1, sil * 1.05));
  const limbW = RIG.limb * s;
  const torsoW = RIG.torsoW * s;
  const headR = RIG.headR * s;

  const limbs = [fig.lLeg, fig.rLeg, fig.lArm, fig.rArm];
  const back = limbs.filter((l) => l.z < -0.05);
  const front = limbs.filter((l) => l.z >= -0.05);
  // Far limbs shade darker the more they turn away.
  const limbColor = (l: Limb) => (l.z < -0.05 ? far : near);

  // Head shading: highlight drifts toward where the head faces and when looking up.
  const hx = 0.5 + 0.22 * fig.headFacing;
  const hy = 0.42 - 0.12 * Math.max(-1, Math.min(1, fig.headUp / 45));

  const shapes = (stroke: (l: Limb | null) => string, extra = 0) => (
    <>
      {back.map((l, i) => (
        <path key={`b${i}`} d={limbPath(l)} stroke={stroke(l)} strokeWidth={limbW + extra} fill="none"
          strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <line x1={fig.pelvis.x} y1={fig.pelvis.y} x2={fig.neck.x} y2={fig.neck.y} stroke={stroke(null)}
        strokeWidth={torsoW + extra} strokeLinecap="round" />
      {front.map((l, i) => (
        <path key={`f${i}`} d={limbPath(l)} stroke={stroke(l)} strokeWidth={limbW + extra} fill="none"
          strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </>
  );

  return (
    <g>
      <defs>
        <radialGradient id={`${id}-head`} cx={hx} cy={hy} r="0.75">
          <stop offset="0%" stopColor={near} />
          <stop offset="70%" stopColor={near} />
          <stop offset="100%" stopColor={mixColor(look.bodyFar, look.silhouetteBody, sil)} />
        </radialGradient>
      </defs>
      {sil > 0.01 && (
        <g opacity={sil} style={{ filter: `blur(${2.5 * s}px)` }}>
          {shapes(() => look.rim, 7 * s)}
          <circle cx={fig.head.x} cy={fig.head.y} r={headR + 3.5 * s} fill={look.rim} />
        </g>
      )}
      {shapes((l) => (l ? limbColor(l) : near))}
      <circle cx={fig.head.x} cy={fig.head.y} r={headR} fill={`url(#${id}-head)`} />
    </g>
  );
};

/**
 * Floor shadow: the same figure projected onto the floor plane from its contact point.
 * `kx` pushes the shadow sideways per pixel of height; `ky` > 0 casts toward the camera, < 0 toward the wall.
 */
export const FigureShadow: React.FC<{
  fig: SolvedFigure;
  kx: number;
  ky: number;
  opacity: number;
  blur: number;
  color?: string;
}> = ({ fig, kx, ky, opacity, blur, color = '#000' }) => {
  if (opacity <= 0.001) return null;
  const g = fig.groundY;
  // x' = x - kx*y + kx*g ; y' = -ky*y + (1+ky)*g   (height above ground → offset along the floor)
  const m = `matrix(1,0,${-kx},${-ky},${kx * g},${(1 + ky) * g})`;
  const s = fig.scale;
  const limbs = [fig.lLeg, fig.rLeg, fig.lArm, fig.rArm];
  return (
    <g opacity={opacity} style={{ filter: `blur(${blur}px)` }}>
      <g transform={m}>
        {limbs.map((l, i) => (
          <path key={i} d={limbPath(l)} stroke={color} strokeWidth={RIG.limb * s} fill="none"
            strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <line x1={fig.pelvis.x} y1={fig.pelvis.y} x2={fig.neck.x} y2={fig.neck.y} stroke={color}
          strokeWidth={RIG.torsoW * s} strokeLinecap="round" />
        <circle cx={fig.head.x} cy={fig.head.y} r={RIG.headR * s} fill={color} />
      </g>
    </g>
  );
};
