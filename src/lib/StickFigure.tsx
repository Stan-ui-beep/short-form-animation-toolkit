import React from 'react';
import {Pose, RIG, Vec} from './rig';

export const FIGURE_COLORS = {
  body: '#efede8',
  bodyShade: '#d8d5cf',
  eyeWhite: '#ffffff',
  ink: '#232326', // pupils, eye outline, brows
} as const;

const seg = (pts: Vec[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');

const Eye: React.FC<{cx: number; cy: number; open: number; pupil: Vec}> = ({cx, cy, open, pupil}) => {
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
    </g>
  );
};

/** Renders one pose. `id` keeps gradient ids unique per character. */
export const StickFigure: React.FC<{pose: Pose; id: string}> = ({pose, id}) => {
  const {face} = pose;
  const headAngle = (Math.atan2(pose.neck.x - pose.head.x, pose.neck.y - pose.head.y) * -180) / Math.PI;
  const limb = {
    fill: 'none',
    stroke: FIGURE_COLORS.body,
    strokeWidth: RIG.limbW,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const browY = -11.5 - face.browLift;
  return (
    <g>
      <defs>
        <radialGradient id={`head-${id}`} cx="0.42" cy="0.36" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.65" stopColor={FIGURE_COLORS.body} />
          <stop offset="1" stopColor={FIGURE_COLORS.bodyShade} />
        </radialGradient>
      </defs>
      {/* legs */}
      <path d={seg([pose.hipL, pose.knL, pose.ftL])} {...limb} strokeWidth={RIG.limbW + 1} />
      <path d={seg([pose.hipR, pose.knR, pose.ftR])} {...limb} strokeWidth={RIG.limbW + 1} />
      {/* torso */}
      <path d={seg([pose.neck, pose.hip])} {...limb} strokeWidth={RIG.torsoW} />
      <path d={seg([pose.shL, pose.shR])} {...limb} strokeWidth={RIG.limbW + 2} />
      {/* arms */}
      <path d={seg([pose.shL, pose.elL, pose.haL])} {...limb} />
      <path d={seg([pose.shR, pose.elR, pose.haR])} {...limb} />
      <circle cx={pose.haL.x} cy={pose.haL.y} r={RIG.handR} fill={FIGURE_COLORS.body} />
      <circle cx={pose.haR.x} cy={pose.haR.y} r={RIG.handR} fill={FIGURE_COLORS.body} />
      {/* head */}
      <g transform={`translate(${pose.head.x.toFixed(2)} ${pose.head.y.toFixed(2)}) rotate(${headAngle.toFixed(2)})`}>
        <circle r={RIG.headR} fill={`url(#head-${id})`} />
        {face.visible > 0.01 ? (
          <g opacity={face.visible} transform={`translate(${face.shiftX.toFixed(2)} ${(face.shiftY ?? 0).toFixed(2)})`}>
            <Eye cx={-10.5} cy={-1} open={face.open} pupil={face.pupil} />
            <Eye cx={10.5} cy={-1} open={face.open} pupil={face.pupil} />
            <g stroke={FIGURE_COLORS.ink} strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round">
              <line x1={-15} y1={browY} x2={-6} y2={browY} transform={`rotate(${face.browAngle} -10.5 ${browY})`} />
              <line x1={6} y1={browY} x2={15} y2={browY} transform={`rotate(${-face.browAngle} 10.5 ${browY})`} />
            </g>
          </g>
        ) : null}
      </g>
    </g>
  );
};
