// Reference composition for the motion-typography system — NOT a story video.
// Shows the three graphic types working together in a stickman scene:
//   TITLE "THE FIRST STEP" · LABEL "THE PLAN" (left behind on the floor) · INDICATOR STEP 01 / 25 %.
// The numbers are story-derived (1 of 4 steps), never invented facts.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { solveFigure, type Pose, type Stage } from '../../lib/rig/rig';
import { StickFigure, FigureShadow } from '../../lib/rig/StickFigure';
import { keys, sample, ease } from '../../lib/anim/keyframes';
import { PALETTE, SAFE_AREA, VIDEO } from '../../lib/video-config';
import { Title, Label, Stat, ProgressBar, formatters } from '../../lib/typography';

export const SPECIMEN_SECONDS = 5;

const STAGE: Stage = { wallBaseY: 1340, depthRangeY: 0, scaleAtWall: 1.05, scaleAtFront: 1.05 };
const FLOOR = 1340;
const STEPS = 4;
const STEP = { x0: 690, w: 120, h: 72 };
const PLAN = { x: 236, y: FLOOR - 6 };
const STEP_LANDS = 2.45; // foot lands on step 1 — the indicator counts here

const T = {
  title: 0.15,
  label: 0.85,
  labelOut: 2.6,
  stat: 2.3,
};

const pose = (t: number): Pose => ({
  x: 600, depth: 0, yaw: 0, twist: 0,
  torso: sample(keys([0, 2], [1.9, 2], [2.25, 8], [2.6, 4]), t),
  head: sample(keys([0, -6], [1.5, 18], [1.9, 18], [2.3, -4]), t), // looks down at the step, then ahead
  lShoulder: sample(keys([0, 6], [2.0, 6], [2.3, 22], [2.7, 10]), t), lElbow: 14,
  rShoulder: sample(keys([0, -8], [2.0, -8], [2.3, -20], [2.7, -10]), t), rElbow: 12,
  lHip: sample(keys([0, 3], [2.0, 3], [2.25, 70, ease.out], [STEP_LANDS, 62]), t),
  lKnee: sample(keys([0, 2], [2.0, 2], [2.25, 100, ease.out], [STEP_LANDS, 46]), t),
  rHip: -3, rKnee: 2,
  lIK: 0, lHandX: 0, lHandY: 0, rIK: 0, rHandX: 0, rHandY: 0,
  silhouette: 0,
});

export const TypographySpecimen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const fig = solveFigure(pose(t), STAGE);
  const progress = sample(keys([0, 0], [STEP_LANDS, 0], [STEP_LANDS + 0.6, 1 / STEPS, ease.out]), t);

  return (
    <AbsoluteFill style={{ background: PALETTE.background }}>
      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id="sp-pool"><stop offset="0" stopColor="#aab0b8" /><stop offset="1" stopColor="#aab0b8" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={VIDEO.width} height={FLOOR} fill="#0d0d0f" />
        <rect y={FLOOR} width={VIDEO.width} height={VIDEO.height - FLOOR} fill="#08080a" />
        <ellipse cx={620} cy={FLOOR + 40} rx={460} ry={110} fill="url(#sp-pool)" opacity={0.22} />
        {Array.from({ length: STEPS }, (_, i) => (
          <rect key={i} x={STEP.x0 + i * STEP.w} y={FLOOR - (i + 1) * STEP.h} width={VIDEO.width} height={(i + 1) * STEP.h}
            fill={i % 2 ? '#1b1b1f' : '#19191c'} stroke="#2a2a2f" strokeWidth={2} />
        ))}
        {/* the plan, left behind on the floor */}
        <rect x={PLAN.x - 48} y={PLAN.y - 4} width={96} height={8} rx={2} fill="#d9d9d6" transform={`rotate(-4 ${PLAN.x} ${PLAN.y})`} />
        <FigureShadow fig={fig} kx={0.35} ky={-0.06} opacity={0.45} blur={6} />
        <StickFigure fig={fig} look={{ body: PALETTE.character, bodyFar: '#b9b9b4', silhouetteBody: '#141417', rim: '#fff0da' }} id="spec" />
      </svg>

      <Title text="The first step" time={t} start={T.title} x={SAFE_AREA.left} y={420} rule />
      <Label text="THE PLAN" time={t} start={T.label} end={T.labelOut} anchor={PLAN} elbow={{ x: PLAN.x, y: 1150 }} to={{ x: PLAN.x + 20, y: 1150 }} />
      <Stat time={t} start={T.stat} from={0} to={1} countStart={STEP_LANDS} countEnd={STEP_LANDS + 0.35}
        format={formatters.padded(2)} prefix="STEP" suffix={`/ 0${STEPS}`} x={600} y={610} />
      <ProgressBar time={t} start={T.stat} progress={progress} x={600} y={730} width={330} caption="Ascent" showPercent accent />
    </AbsoluteFill>
  );
};
