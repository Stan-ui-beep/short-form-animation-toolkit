import React from 'react';
import {Pose, RIG, Vec} from './rig';

export const FIGURE_COLORS = {
  body: '#efede8',
  bodyShade: '#d8d5cf',
  eyeWhite: '#ffffff',
  ink: '#232326', // pupils, eye outline, brows
} as const;

const seg = (pts: Vec[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');

export interface FigurePalette {
  body: string;
  bodyShade: string;
  highlight: string;
}

const Eye: React.FC<{cx: number; cy: number; open: number; pupil: Vec; smile: number; cheekFill: string; uid: string}> = ({
  cx,
  cy,
  open,
  pupil,
  smile,
  cheekFill,
  uid,
}) => {
  const rx = 5.6;
  const ry = 6.6;
  const o = Math.max(0.12, Math.min(1, open));
  const eRy = ry * o;
  const eCy = cy + (ry - eRy) * 0.55; // the upper lid comes down
  const px = Math.max(-2.6, Math.min(2.6, pupil.x));
  const py = Math.max(-2.2, Math.min(2.2, pupil.y)) * o;
  return (
    <g>
      <ellipse cx={cx} cy={eCy} rx={rx} ry={eRy} fill={FIGURE_COLORS.eyeWhite} stroke={FIGURE_COLORS.ink} strokeOpacity={0.85} strokeWidth={1.5} />
      <ellipse cx={cx + px} cy={eCy + py} rx={2.5} ry={2.5 * Math.min(1, o * 1.4)} fill={FIGURE_COLORS.ink} />
      {smile > 0.01 ? (
        // eye smile: a cheek rises from below and its edge becomes the lower lid line
        <g>
          <clipPath id={`eyeclip-${uid}`}>
            <ellipse cx={cx} cy={eCy} rx={rx + 0.9} ry={eRy + 0.9} />
          </clipPath>
          {(() => {
            const top = eCy + eRy - Math.min(1, smile) * eRy * 1.25;
            const crx = rx * 1.9;
            const cry = ry * 1.25;
            return (
              <>
                <ellipse cx={cx} cy={top + cry} rx={crx} ry={cry} fill={cheekFill} />
                <ellipse
                  cx={cx}
                  cy={top + cry}
                  rx={crx}
                  ry={cry}
                  fill="none"
                  stroke={FIGURE_COLORS.ink}
                  strokeOpacity={0.85}
                  strokeWidth={1.5}
                  clipPath={`url(#eyeclip-${uid})`}
                />
              </>
            );
          })()}
        </g>
      ) : null}
    </g>
  );
};

/**
 * Renders one pose. `id` keeps gradient ids unique per character.
 * Optional extras (all default off): `palette` relights the body; `torsoExtra` is drawn over the torso but
 * under the arms (clothing); `headExtra` is drawn in head-local coordinates (head centre = 0,0) over the face.
 */
export const StickFigure: React.FC<{
  pose: Pose;
  id: string;
  palette?: FigurePalette;
  torsoExtra?: React.ReactNode;
  headExtra?: React.ReactNode;
}> = ({pose, id, palette, torsoExtra, headExtra}) => {
  const {face} = pose;
  const pal: FigurePalette = palette ?? {body: FIGURE_COLORS.body, bodyShade: FIGURE_COLORS.bodyShade, highlight: '#ffffff'};
  const smile = face.smile ?? 0;
  const headAngle = (Math.atan2(pose.neck.x - pose.head.x, pose.neck.y - pose.head.y) * -180) / Math.PI;
  const limb = {
    fill: 'none',
    stroke: pal.body,
    strokeWidth: RIG.limbW,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const browY = -11.5 - face.browLift;
  return (
    <g>
      <defs>
        {/* user-space equivalent of cx 0.42 / cy 0.36 / r 0.75 of the head's bounding box, so the
            eye-smile cheeks can share the exact same shading */}
        <radialGradient
          id={`head-${id}`}
          gradientUnits="userSpaceOnUse"
          cx={-0.16 * RIG.headR}
          cy={-0.28 * RIG.headR}
          r={1.5 * RIG.headR}
        >
          <stop offset="0" stopColor={pal.highlight} />
          <stop offset="0.65" stopColor={pal.body} />
          <stop offset="1" stopColor={pal.bodyShade} />
        </radialGradient>
        {/* the same shading seen from inside the (shifted) face group, for the eye-smile cheeks */}
        <radialGradient
          id={`cheek-${id}`}
          gradientUnits="userSpaceOnUse"
          cx={-0.16 * RIG.headR - face.shiftX}
          cy={-0.28 * RIG.headR - (face.shiftY ?? 0)}
          r={1.5 * RIG.headR}
        >
          <stop offset="0" stopColor={pal.highlight} />
          <stop offset="0.65" stopColor={pal.body} />
          <stop offset="1" stopColor={pal.bodyShade} />
        </radialGradient>
        <clipPath id={`headclip-${id}`}>
          <circle r={RIG.headR} />
        </clipPath>
      </defs>
      {/* legs */}
      <path d={seg([pose.hipL, pose.knL, pose.ftL])} {...limb} strokeWidth={RIG.limbW + 1} />
      <path d={seg([pose.hipR, pose.knR, pose.ftR])} {...limb} strokeWidth={RIG.limbW + 1} />
      {/* torso */}
      <path d={seg([pose.neck, pose.hip])} {...limb} strokeWidth={RIG.torsoW} />
      <path d={seg([pose.shL, pose.shR])} {...limb} strokeWidth={RIG.limbW + 2} />
      {torsoExtra}
      {/* arms */}
      <path d={seg([pose.shL, pose.elL, pose.haL])} {...limb} />
      <path d={seg([pose.shR, pose.elR, pose.haR])} {...limb} />
      <circle cx={pose.haL.x} cy={pose.haL.y} r={RIG.handR} fill={pal.body} />
      <circle cx={pose.haR.x} cy={pose.haR.y} r={RIG.handR} fill={pal.body} />
      {/* head */}
      <g transform={`translate(${pose.head.x.toFixed(2)} ${pose.head.y.toFixed(2)}) rotate(${headAngle.toFixed(2)})`}>
        <circle r={RIG.headR} fill={`url(#head-${id})`} />
        {face.visible > 0.01 ? (
          <g clipPath={smile > 0.01 ? `url(#headclip-${id})` : undefined}>
          <g opacity={face.visible} transform={`translate(${face.shiftX.toFixed(2)} ${(face.shiftY ?? 0).toFixed(2)})`}>
            <Eye cx={-10.5} cy={-1} open={face.open} pupil={face.pupil} smile={smile} cheekFill={`url(#cheek-${id})`} uid={`${id}-l`} />
            <Eye cx={10.5} cy={-1} open={face.open} pupil={face.pupil} smile={smile} cheekFill={`url(#cheek-${id})`} uid={`${id}-r`} />
            <g stroke={FIGURE_COLORS.ink} strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round">
              <line x1={-15} y1={browY} x2={-6} y2={browY} transform={`rotate(${face.browAngle} -10.5 ${browY})`} />
              <line x1={6} y1={browY} x2={15} y2={browY} transform={`rotate(${-face.browAngle} 10.5 ${browY})`} />
            </g>
          </g>
          </g>
        ) : null}
        {headExtra}
      </g>
    </g>
  );
};
