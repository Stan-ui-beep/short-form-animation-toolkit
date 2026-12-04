// "The Elevator" — 18 s, 10 shots (storyboard v2, approved). Timing: cues.json, timeline.ts, character.ts.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraLayer, cameraAt, projectToScreen, unproject, viewYaw, type Camera } from '../../lib/camera';
import { FigureShadow, StickFigure } from '../../lib/rig/StickFigure';
import { LOOK, WARM } from './style';
import { solveFigure, RIG, type SolvedFigure } from '../../lib/rig/rig';
import { tread } from '../../lib/rig/climb';
import { Elevator, CallButton } from '../../lib/sets/Elevator';
import { Staircase, WallClock } from '../../lib/sets/Staircase';
import { Haze } from '../../lib/fx/Haze';
import { Label } from '../../lib/typography';
import { clamp, pulse, ease } from '../../lib/anim/keyframes';
import { PALETTE, VIDEO } from '../../lib/video-config';
import {
  BUTTON, CLOCK, DOORWAY, ELEVATOR, FLOOR_Y, LANDING_NUMBERS, PLANE, STAGE, STAIRS, TOP_FLOOR, TOP_Y,
} from './layout';
import { breathing, heroAt } from './character';
import {
  CUES, DURATION_S, LABEL, SHOTS, SHOT_6A, buttonLit, buttonPress, clockMinutes, clockTickPulse, goldAt,
  indicatorAt, signOn, topLight,
} from './timeline';
import { sample } from '../../lib/anim/keyframes';
import { StairwellView } from './StairwellView';
import { FinalMessage } from './FinalMessage';

export const AUDIO_FILE = 'audio/the-elevator.wav';
const W = VIDEO.width;
const H = VIDEO.height;

export const TheElevator: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cf = cameraAt(SHOTS, t, DURATION_S);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.background }}>
      {cf.shot === SHOT_6A ? <StairwellView t={t} /> : <Lobby t={t} camera={cf.camera} shot={cf.shot} />}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 78% 64% at 50% 47%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)' }} />
      {t >= CUES.message.line1 && <FinalMessage t={t} />}
      {withAudio && <Audio src={staticFile(AUDIO_FILE)} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------
// Shots 1A–5C: the lobby and staircase in side view, through the 2.5D camera.

const Lobby: React.FC<{ t: number; camera: Camera; shot: number }> = ({ t, camera, shot }) => {
  const g = goldAt(t);
  const top = sample(topLight.level, t);
  const topX = sample(topLight.x, t);
  const p = heroAt(t);
  p.torso += breathing(t);
  const posed = { ...p, yaw: viewYaw(p.yaw, camera) };
  const fig = solveFigure(posed, STAGE);
  const onStairs = p.ground === 'feet';
  const rack = SHOTS[shot].name.startsWith('3B');
  const rim = clamp((g - 0.34) / 0.4, 0, 1);

  return (
    <>
      <CameraLayer camera={camera} focusDepth={rack ? 1.0 : undefined}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', overflow: 'visible' }}>
          <SetBackground t={t} gold={g} top={top} topX={topX} />
        </svg>
      </CameraLayer>
      {/* Stairwell air: drifting motes and the gold rays (a plane just in front of the wall) */}
      <CameraLayer camera={camera} parallax={0.88} focusDepth={rack ? 1.0 : undefined}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', overflow: 'visible' }}>
          <GoldRays gold={g} />
          <Haze seed="el-air" count={90} x={-200} y={-500} w={2900} h={2000} time={t} intensity={0.08 + 0.16 * g}
            color="#ffe9c8" lightAt={(x, y) => 0.5 + 1.6 * g * clamp((x - 700) / 1500, 0, 1) * clamp((1500 - y) / 1500, 0, 1)} />
        </svg>
      </CameraLayer>
      {rack ? <OverShoulder t={t} camera={camera} fig={fig} /> : (
        <CameraLayer camera={camera}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', overflow: 'visible' }}>
            {onStairs ? <StairShadows fig={fig} p={p} gold={g} /> : (
              <FigureShadow fig={fig} kx={(fig.pelvis.x - topX) / 900} ky={-0.06} opacity={0.42 * top} blur={7} />
            )}
            {rim > 0.01 && <GoldRim fig={fig} amount={rim} />}
            <StickFigure fig={fig} look={LOOK} id="hero" />
          </svg>
        </CameraLayer>
      )}
      <CameraLayer camera={camera} parallax={PLANE.near}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', overflow: 'visible' }}>
          <NearPlane t={t} gold={g} shot={shot} />
        </svg>
      </CameraLayer>
      <Wipe t={t} />
      <AlwaysOpen t={t} camera={camera} />
    </>
  );
};

/**
 * 3B over-the-shoulder: he is the near, soft foreground (a near-plane figure, scaled ×OTS_SCALE
 * around his head), until he walks forward into the shot (8.40–9.00) and lands back on the stage.
 */
const OTS_SCALE = 1.9;
const OTS_HEAD = { x: 205, y: 1395 };
const OverShoulder: React.FC<{ t: number; camera: Camera; fig: SolvedFigure }> = ({ t, camera, fig }) => {
  const w = ease.inOutSine(clamp((t - 8.4) / 0.6, 0, 1));
  const k = OTS_SCALE + (1 - OTS_SCALE) * w;
  const stageHead = projectToScreen(camera, fig.head);
  const tx = OTS_HEAD.x + (stageHead.x - OTS_HEAD.x) * w;
  const ty = OTS_HEAD.y + (stageHead.y - OTS_HEAD.y) * w;
  const depth = 1.3 + (1.0 - 1.3) * w; // focus depth: near → on the stage
  const blur = Math.min(14, (camera.aperture ?? 0) * Math.abs(depth - (camera.focus ?? 1)));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${(camera.zoom * k).toFixed(4)}) translate(${-fig.head.x} ${-fig.head.y})`}>
        <StickFigure fig={fig} look={LOOK} id="hero-ots" />
      </g>
    </svg>
  );
};

const SetBackground: React.FC<{ t: number; gold: number; top: number; topX: number }> = ({ t, gold: g, top, topX }) => {
  const press = buttonPress(t);
  return (
    <>
      <defs>
        <linearGradient id="el-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#09090b" />
          <stop offset="0.6" stopColor="#111114" />
          <stop offset="1" stopColor="#17171a" />
        </linearGradient>
        <linearGradient id="el-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151518" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <radialGradient id="el-pool">
          <stop offset="0" stopColor="#a9b0ba" stopOpacity="1" />
          <stop offset="1" stopColor="#a9b0ba" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="el-warm">
          <stop offset="0" stopColor={WARM} stopOpacity="1" />
          <stop offset="1" stopColor={WARM} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="el-doorway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6e6" />
          <stop offset="1" stopColor="#ffd9a0" />
        </linearGradient>
      </defs>
      {/* Back wall, the stairwell above it, the floor */}
      <rect x={-800} y={-1400} width={4200} height={FLOOR_Y + 1400} fill="url(#el-wall)" />
      <ellipse cx={topX} cy={900} rx={470} ry={620} fill="url(#el-pool)" opacity={0.12 * top} />
      <ellipse cx={DOORWAY.x + DOORWAY.w / 2} cy={TOP_Y - 200} rx={1300} ry={1100} fill="url(#el-warm)" opacity={0.3 * g} />
      <ellipse cx={1500} cy={700} rx={900} ry={800} fill="url(#el-warm)" opacity={0.06 * g} />
      <rect x={-800} y={FLOOR_Y} width={4200} height={900} fill="url(#el-floor)" />
      <ellipse cx={topX} cy={FLOOR_Y + 60} rx={380} ry={90} fill="url(#el-pool)" opacity={0.22 * top} />
      <rect x={-800} y={FLOOR_Y - 2} width={4200} height={22} fill="#000" opacity={0.4} style={{ filter: 'blur(7px)' }} />
      {/* Warm bounce on the lobby floor at the stair foot */}
      <ellipse cx={980} cy={FLOOR_Y + 40} rx={360} ry={60} fill="url(#el-warm)" opacity={0.18 * g} />

      {/* Gold doorway on the top floor (the stairs' light source) */}
      <rect x={DOORWAY.x - 14} y={TOP_Y - DOORWAY.h - 14} width={DOORWAY.w + 28} height={DOORWAY.h + 14} fill="#0e0d0c" />
      <rect x={DOORWAY.x} y={TOP_Y - DOORWAY.h} width={DOORWAY.w} height={DOORWAY.h} fill="url(#el-doorway)"
        opacity={0.25 + 0.75 * g} />
      <rect x={DOORWAY.x - 60} y={TOP_Y - DOORWAY.h - 60} width={DOORWAY.w + 120} height={DOORWAY.h + 60} fill={WARM}
        opacity={0.35 * g} style={{ filter: 'blur(40px)' }} />

      <Elevator geo={ELEVATOR} id="el" doorOpen={0} signText="OPPORTUNITY" signOn={signOn(t)} indicator={indicatorAt(t)}
        carLight={0} topLightX={topX} topLight={top} />
      <CallButton id="btn" x={BUTTON.x} y={BUTTON.y} r={BUTTON.r} plate={BUTTON.plate} lit={buttonLit(t)} press={press} />
      <WallClock cx={CLOCK.cx} cy={CLOCK.cy} w={CLOCK.w} h={CLOCK.h} minutes={clockMinutes(t)} glow={0.6 + 0.4 * clockTickPulse(t)} />

      <Staircase stairs={STAIRS} id="st" light={g} warm={WARM} topFloorTo={TOP_FLOOR.x1}
        numbers={LANDING_NUMBERS.map((n) => ({ ...n, glow: landingGlow(t, n.k) }))} />
    </>
  );
};

/** A landing number warms as he passes it. */
function landingGlow(t: number, k: number) {
  if (k === 6) return 0.35 * pulse(t, 12.6, 13.2, 14.2);
  if (k === 12) return 0.5 * pulse(t, 13.2, 13.9, 14.6);
  if (k === 18) return 0.6 * pulse(t, 13.6, 14.1, 15.5);
  if (k === 24) return clamp((t - 14.0) / 0.9, 0, 1) * 0.8;
  return 0;
}

const GoldRays: React.FC<{ gold: number }> = ({ gold: g }) => {
  if (g < 0.2) return null;
  const a = clamp((g - 0.2) / 0.7, 0, 1);
  const ox = DOORWAY.x + 40;
  const oy = TOP_Y - DOORWAY.h + 60;
  return (
    <g opacity={a} style={{ filter: 'blur(18px)' }}>
      {[0, 1, 2].map((i) => (
        <polygon key={i} fill={WARM} opacity={0.12 - i * 0.025}
          points={`${ox},${oy} ${ox + 60},${oy + 40} ${ox - 900 - i * 260},${oy + 1500 + i * 120} ${ox - 1200 - i * 260},${oy + 1300 + i * 120}`} />
      ))}
    </g>
  );
};

/** On the stairs: soft contact shadows under planted feet, and a soft body shadow on the wall. */
const StairShadows: React.FC<{ fig: SolvedFigure; p: ReturnType<typeof heroAt>; gold: number }> = ({ fig, p, gold: g }) => {
  const feet = [
    { x: p.lFootX ?? 0, y: p.lFootY ?? 0 },
    { x: p.rFootX ?? 0, y: p.rFootY ?? 0 },
  ];
  return (
    <>
      <g opacity={0.22 + 0.2 * g} style={{ filter: 'blur(10px)' }} transform="translate(-46 26)">
        {[fig.lLeg, fig.rLeg, fig.lArm, fig.rArm].map((l, i) => (
          <path key={i} d={`M${l.a.x},${l.a.y} L${l.b.x},${l.b.y} L${l.c.x},${l.c.y}`} stroke="#000" strokeWidth={RIG.limb}
            fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <line x1={fig.pelvis.x} y1={fig.pelvis.y} x2={fig.neck.x} y2={fig.neck.y} stroke="#000" strokeWidth={RIG.torsoW} strokeLinecap="round" />
        <circle cx={fig.head.x} cy={fig.head.y} r={RIG.headR} fill="#000" />
      </g>
      {feet.map((f, i) => (
        <ellipse key={i} cx={f.x + 4} cy={f.y + 1} rx={26} ry={5} fill="#000" opacity={0.6} style={{ filter: 'blur(3px)' }} />
      ))}
    </>
  );
};

/** Warm rim on the gold side (screen right / up) as the stair light grows. */
const GoldRim: React.FC<{ fig: SolvedFigure; amount: number }> = ({ fig, amount }) => (
  <g opacity={0.75 * amount} transform="translate(5 -4)" style={{ filter: 'blur(2.5px)' }}>
    {[fig.lLeg, fig.rLeg, fig.lArm, fig.rArm].map((l, i) => (
      <path key={i} d={`M${l.a.x},${l.a.y} L${l.b.x},${l.b.y} L${l.c.x},${l.c.y}`} stroke={WARM} strokeWidth={RIG.limb * fig.scale + 2}
        fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ))}
    <line x1={fig.pelvis.x} y1={fig.pelvis.y} x2={fig.neck.x} y2={fig.neck.y} stroke={WARM} strokeWidth={RIG.torsoW * fig.scale + 2}
      strokeLinecap="round" />
    <circle cx={fig.head.x} cy={fig.head.y} r={RIG.headR * fig.scale + 2} fill={WARM} />
  </g>
);

// ---------- Near plane: a lobby column edge, the stair's open-side railing, dust ----------
const NEAR_REF: Record<string, Camera> = {
  climb: { zoom: 1.95, cx: 1300, cy: 1000, angle: -10 },
};
/** Near-plane railing: balusters and newel posts placed so they sit in front of the stairs. */
const NEAR_RAIL = (() => {
  const ref = NEAR_REF.climb;
  const posts: Array<{ a: { x: number; y: number }; b: { x: number; y: number }; newel: boolean }> = [];
  for (let k = 1; k <= 24; k++) {
    const tr = tread(STAIRS, k);
    const bottom = unproject(ref, projectToScreen(ref, { x: tr.xFront + 20, y: tr.y + 120 }), PLANE.near);
    const topP = unproject(ref, projectToScreen(ref, { x: tr.xFront + 20, y: tr.y - 150 }), PLANE.near);
    posts.push({ a: bottom, b: topP, newel: k % 6 === 0 || k === 1 });
  }
  return posts;
})();

const NearPlane: React.FC<{ t: number; gold: number; shot: number }> = ({ t, gold: g, shot }) => {
  const climbing = shot >= 7 && shot <= 9;
  return (
    <>
      {/* Lobby column edge at the far left (depth in the lobby shots) */}
      {!climbing && <rect x={-520} y={-600} width={330} height={3000} fill="#040405" style={{ filter: 'blur(10px)' }} />}
      {climbing && (
        <g>
          <path d={`M${NEAR_RAIL.map((p, i) => `${i ? 'L' : 'M'}${p.b.x},${p.b.y}`).join(' ').slice(1)}`} stroke="#060607"
            strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} style={{ filter: 'blur(4px)' }} />
          {NEAR_RAIL.map((p, i) => (
            <line key={i} x1={p.a.x} y1={p.a.y} x2={p.b.x} y2={p.b.y} stroke="#060607" strokeWidth={p.newel ? 24 : 7}
              opacity={0.85} style={{ filter: 'blur(4px)' }} />
          ))}
          <path d={`M${NEAR_RAIL.map((p, i) => `${i ? 'L' : 'M'}${p.b.x},${p.b.y - 8}`).join(' ').slice(1)}`} stroke={WARM}
            strokeWidth={2.5} opacity={0.35 * g} fill="none" />
        </g>
      )}
      <Haze seed="el-near" count={16} x={-400} y={-300} w={3200} h={2400} time={t} intensity={0.08 + 0.12 * g} color="#fff2dd" />
    </>
  );
};

/** 5B → 5C wipe: a near newel post crosses the lens (13.90–13.98); the cut hides behind it. */
const Wipe: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = CUES.wipe;
  if (t < a - 0.03 || t > b + 0.03) return null;
  const p = (t - (a - 0.03)) / (b - a + 0.06);
  const width = 1500;
  const left = W - p * (W + width);
  return (
    <div style={{ position: 'absolute', top: 0, bottom: 0, left, width, background:
      'linear-gradient(90deg, rgba(4,4,5,0) 0%, #040405 12%, #0b0a09 50%, #040405 88%, rgba(4,4,5,0) 100%)' }} />
  );
};

/** ALWAYS OPEN: a subtle thin pointer from the first stair nosing up to the dark wall beside flight 1. */
const AlwaysOpen: React.FC<{ t: number; camera: Camera }> = ({ t, camera }) => {
  if (t < LABEL.in || t > LABEL.out) return null;
  const n1 = tread(STAIRS, 1);
  const anchor = projectToScreen(camera, { x: n1.xFront + 4, y: n1.y });
  const to = projectToScreen(camera, { x: 905, y: 1035 });
  return (
    <Label text={LABEL.text} time={t} start={LABEL.in} end={LABEL.out} anchor={anchor} to={to} marker="tick" size={38} tone="subtle" />
  );
};
