import React from 'react';
import {Pose, RIG, Vec} from '../../../src/lib/rig';
import {StickFigure} from '../../../src/lib/StickFigure';
import {CLOTH, FigPal} from './timeline';

// One figure design for everyone. Supporting characters differ only by a subtle garment.
export type Outfit = 'none' | 'shawl' | 'apron' | 'cap' | 'beanie' | 'scarf';

const along = (a: Vec, b: Vec, k: number): Vec => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k});

const torsoGarment = (pose: Pose, outfit: Outfit) => {
  const ax = pose.hip.x - pose.neck.x;
  const ay = pose.hip.y - pose.neck.y;
  const len = Math.hypot(ax, ay) || 1;
  const nx = -ay / len; // unit normal (screen-right when upright)
  const ny = ax / len;
  const P = (k: number, w: number) => {
    const c = along(pose.neck, pose.hip, k);
    return `${(c.x + nx * w).toFixed(1)},${(c.y + ny * w).toFixed(1)}`;
  };
  if (outfit === 'shawl') {
    const sL = pose.shL;
    const sR = pose.shR;
    return (
      <g>
        <polygon
          points={`${sL.x - 9},${sL.y - 3} ${sR.x + 9},${sR.y - 3} ${P(0.5, 21)} ${P(0.62, 0)} ${P(0.5, -21)}`}
          fill={CLOTH.shawl}
          stroke={CLOTH.shawl}
          strokeWidth={8}
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (outfit === 'apron') {
    const top = along(pose.neck, pose.hip, 0.3);
    return (
      <g>
        <path
          d={`M${P(0.3, -15)} L${P(0.3, 15)} L${P(1.42, 23)} L${P(1.42, -23)} Z`}
          fill={CLOTH.apron}
          stroke={CLOTH.apron}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d={`M${top.x - 10} ${top.y} L${pose.neck.x} ${pose.neck.y - 4} L${top.x + 10} ${top.y}`} stroke={CLOTH.apron} strokeWidth={3} fill="none" />
      </g>
    );
  }
  if (outfit === 'scarf') {
    return (
      <path
        d={`M${pose.shL.x + 2} ${pose.shL.y - 2} Q${pose.neck.x} ${pose.neck.y + 10} ${pose.shR.x - 2} ${pose.shR.y - 2} L${P(0.42, 8)}`}
        stroke="#5a4a44"
        strokeWidth={9}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  return null;
};

const headGarment = (pose: Pose, outfit: Outfit) => {
  const R = RIG.headR;
  const dir = Math.sign(pose.face.shiftX) || 1;
  if (outfit === 'cap') {
    return (
      <g>
        <path d={`M${-R - 1} ${-4} A ${R + 1} ${R + 1} 0 0 1 ${R + 1} ${-4} Z`} fill={CLOTH.cap} />
        <path d={`M${dir * 4} ${-5} L${dir * (R + 16)} ${-2}`} stroke={CLOTH.cap} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  }
  if (outfit === 'beanie') {
    return (
      <g>
        <path d={`M${-R - 1.5} ${-6} A ${R + 1.5} ${R + 3} 0 0 1 ${R + 1.5} ${-6} Z`} fill={CLOTH.beanie} />
        <rect x={-R - 2.5} y={-10} width={2 * R + 5} height={7} rx={3.5} fill="#3c302f" />
      </g>
    );
  }
  return null;
};

const Watch: React.FC<{pose: Pose}> = ({pose}) => {
  // a slim band just above the left hand, aligned with the forearm
  const a = pose.haL;
  const b = pose.elL;
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const k = Math.min(0.32, 15 / d);
  const c = along(a, b, k);
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <g transform={`translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) rotate(${ang.toFixed(2)})`}>
      <rect x={-3.2} y={-(RIG.limbW + 3) / 2} width={6.4} height={RIG.limbW + 3} rx={2.4} fill={CLOTH.watch} />
    </g>
  );
};

const SHADOW_PAL = {body: '#000000', bodyShade: '#000000', highlight: '#000000'};

export interface CastShadow {
  ground: number;
  skew: number; // horizontal offset per px of height (+ = shadow falls to screen-right)
  squash: number; // vertical scale of the shadow (+ = away from camera, - = toward camera)
  opacity: number;
  blur?: number; // id of a <filter> to soften it
}

export const Figure: React.FC<{
  pose: Pose;
  id: string;
  pal: FigPal;
  outfit?: Outfit;
  watch?: boolean;
  cast?: CastShadow | null;
  contact?: {ground: number; opacity: number} | null;
  shadowFilter?: string;
  children?: React.ReactNode; // props drawn over the figure (held objects)
  behind?: React.ReactNode; // props drawn behind the figure
}> = ({pose, id, pal, outfit = 'none', watch = false, cast, contact, shadowFilter, children, behind}) => {
  const fx = (pose.ftL.x + pose.ftR.x) / 2;
  return (
    <g>
      {cast && cast.opacity > 0.005 ? (
        <g
          opacity={cast.opacity}
          filter={shadowFilter ? `url(#${shadowFilter})` : undefined}
          transform={`matrix(1 0 ${(-cast.skew).toFixed(4)} ${cast.squash.toFixed(4)} ${(cast.skew * cast.ground).toFixed(2)} ${(cast.ground * (1 - cast.squash)).toFixed(2)})`}
        >
          <StickFigure pose={{...pose, face: {...pose.face, visible: 0}}} id={`${id}-sh`} palette={SHADOW_PAL} />
        </g>
      ) : null}
      {contact && contact.opacity > 0.005 ? (
        <ellipse cx={fx} cy={contact.ground + 1} rx={34} ry={7} fill="#000" opacity={contact.opacity} filter={shadowFilter ? `url(#${shadowFilter})` : undefined} />
      ) : null}
      {behind}
      <StickFigure
        pose={pose}
        id={id}
        palette={pal}
        torsoExtra={outfit !== 'none' ? torsoGarment(pose, outfit) : undefined}
        headExtra={outfit !== 'none' ? headGarment(pose, outfit) : undefined}
      />
      {watch ? <Watch pose={pose} /> : null}
      {children}
    </g>
  );
};
