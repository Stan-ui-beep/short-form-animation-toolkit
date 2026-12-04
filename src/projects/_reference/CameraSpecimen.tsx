// Reference composition for the dynamic-cinematography camera system. This is NOT a story video.
// One continuous action (a walk toward a red lamp, a stop, a look up, a turn) covered by five
// motivated shots: establishing → tracking → low angle → close-up with rack focus → orbit pull-back.
// The small caption names each shot so the techniques can be reviewed; real videos have no captions.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { solveFigure, type Pose, type Stage } from '../../lib/rig/rig';
import { StickFigure, FigureShadow } from '../../lib/rig/StickFigure';
import { keys, sample, ease } from '../../lib/anim/keyframes';
import { PALETTE, SAFE_AREA, VIDEO } from '../../lib/video-config';
import {
  CameraLayer, DipOverlay, cameraAt, frameShot, tracking, unproject, viewYaw, FIGURE_HEIGHT, type Shot,
} from '../../lib/camera';
import { DISPLAY_FONT_FAMILY, TYPE, GRAPHIC } from '../../lib/typography';
import { ensureDisplayFont } from '../../lib/typography/fonts';

ensureDisplayFont();

export const CAMERA_SPECIMEN_SECONDS = 10;

const FLOOR = 1340;
const STAGE: Stage = { wallBaseY: FLOOR, depthRangeY: 0, scaleAtWall: 1, scaleAtFront: 1 };
/** Planes (parallax): far colonnade, the stage, and the lamp hanging just in front of him. */
const PLANE = { far: 0.55, stage: 1, lamp: 1.08 } as const;

// ---------- Action ----------
const STOP_X = 1370;
const walkX = keys([0, 380], [4.0, 1290, ease.linear], [4.7, STOP_X, ease.outQuad]);
const xAt = (t: number) => sample(walkX, t);
const STEP = 150; // stride per step (px) — phase follows distance, so the legs never skate
const T = { stop: 4.7, lookUp: 4.85, turn: 6.15 };

function pose(t: number, yawOffset: number): Pose {
  const x = xAt(t);
  const speed = (x - xAt(t - 0.05)) / 0.05;
  const amp = Math.min(1, speed / 220);
  const ph = (2 * Math.PI * (x - 380)) / (2 * STEP);
  const sw = Math.sin(ph);
  const c = Math.cos(ph);
  const yaw = sample(keys([0, 0], [T.turn, 0], [T.turn + 0.7, 52, ease.inOut]), t);
  return {
    x, depth: 0, yaw: yaw + yawOffset, twist: 0,
    torso: sample(keys([0, 6], [4.3, 6], [T.stop, 1], [T.lookUp + 0.4, -5], [T.turn, -5], [T.turn + 0.7, 2]), t),
    head: sample(keys([0, 4], [T.lookUp, 4], [T.lookUp + 0.5, -20, ease.out], [T.turn, -18], [T.turn + 0.7, -4]), t),
    lShoulder: 6 - 24 * amp * sw, lElbow: 16 + 8 * amp,
    rShoulder: -6 + 24 * amp * sw, rElbow: 16 + 8 * amp,
    lHip: 3 + 21 * amp * sw, lKnee: 3 + 34 * amp * Math.max(0, c),
    rHip: -3 - 21 * amp * sw, rKnee: 3 + 34 * amp * Math.max(0, -c),
    lIK: 0, lHandX: 0, lHandY: 0, rIK: 0, rHandX: 0, rHandY: 0,
    silhouette: 0,
  };
}

// ---------- Camera plan ----------
const subjectAt = (t: number) => ({ x: xAt(t), groundY: FLOOR });
const STOP = { x: STOP_X, groundY: FLOOR };
const headPoint = { x: STOP_X - 6, y: FLOOR - FIGURE_HEIGHT * 0.9 };

const closeUp = frameShot({ size: 'mediumClose', point: headPoint, placeX: 0.47, placeY: 0.62, focus: PLANE.lamp, aperture: 70 });
/** The lamp hangs a little in front of him and above head height, top-right in the close-up. */
/** End of the rack focus; the pull-back starts exactly here so there is no pop. */
const closeUpEnd = { ...closeUp, zoom: closeUp.zoom * 1.04, focus: PLANE.stage, aperture: 0 };
const LAMP = unproject(closeUp, { x: 840, y: 470 }, PLANE.lamp);

export const SHOTS: Shot[] = [
  {
    name: '01  EXTREME WIDE · HIGH ANGLE · SLOW PUSH-IN',
    start: 0,
    from: frameShot({ size: 'extremeWide', subject: subjectAt(0), angle: 'high', placeX: 0.36 }),
    to: frameShot({ size: 'wide', subject: subjectAt(1.9), angle: 'high', placeX: 0.4 }),
    ease: ease.linear,
  },
  {
    name: '02  TRACKING · FULL · SIDE PROFILE',
    start: 1.9,
    enter: { type: 'move', duration: 0.8 },
    from: tracking(
      (t) => ({ x: xAt(t), y: FLOOR }),
      (f) => frameShot({ size: 'full', subject: { x: f.x, groundY: f.y }, placeX: 0.5 }),
      { leadPx: 70 },
    ),
  },
  {
    name: '03  LOW ANGLE · MEDIUM → MCU · TILT-UP PUSH-IN',
    start: 4.55,
    // Framed on his gaze line so the lamp he looks up at stays in shot as the camera pushes in.
    // Cut in to a clearly tighter size, then tilt and push up his gaze line so the lamp stays in shot.
    from: frameShot({ size: 'medium', point: { x: STOP_X - 10, y: FLOOR - FIGURE_HEIGHT * 0.72 }, angle: 'low', placeX: 0.5, placeY: 0.6 }),
    to: frameShot({ size: 'mediumClose', point: { x: STOP_X - 10, y: FLOOR - FIGURE_HEIGHT * 0.86 }, angle: 'low', placeX: 0.5, placeY: 0.62 }),
  },
  {
    name: '04  MEDIUM CLOSE-UP · RACK FOCUS LAMP → HIM',
    start: 5.85,
    from: closeUp,
    to: { ...closeUpEnd, aperture: closeUp.aperture },
    ease: ease.inOut,
  },
  {
    name: '05  ORBIT + PULL-BACK REVEAL · HIGH ANGLE',
    start: 7.45,
    from: { ...closeUpEnd, aperture: closeUp.aperture },
    to: frameShot({ size: 'extremeWide', subject: STOP, angle: 'high', orbit: 16, placeX: 0.42, placeY: 0.6 }),
    ease: ease.inOut,
  },
];

// ---------- Scene ----------
const Colonnade: React.FC<{ from: number; to: number; gap: number; w: number; fill: string; top: number }> = ({
  from, to, gap, w, fill, top,
}) => (
  <>
    {Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => (
      <rect key={i} x={from + i * gap} y={top} width={w} height={FLOOR - top} fill={fill} />
    ))}
  </>
);

export const CameraSpecimen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const cf = cameraAt(SHOTS, t, durationInFrames / fps);
  const cam = cf.camera;
  const fig = solveFigure(pose(t, viewYaw(0, cam)), STAGE);
  const lampGlow = 0.85 + 0.15 * Math.sin(t * 2.1);
  const W = { x0: -5000, x1: 7000, y0: -6000 };

  return (
    <AbsoluteFill style={{ background: '#070708' }}>
      {/* Far plane: back wall, haze and a colonnade that repeats into the dark */}
      <CameraLayer camera={cam} parallax={PLANE.far}>
        <svg width={VIDEO.width} height={VIDEO.height} style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="cs-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#060607" /><stop offset="0.8" stopColor="#101013" /><stop offset="1" stopColor="#131317" />
            </linearGradient>
            <linearGradient id="cs-pillarFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d0d10" /><stop offset="1" stopColor="#17171b" />
            </linearGradient>
          </defs>
          <rect x={W.x0} y={W.y0} width={W.x1 - W.x0} height={FLOOR - W.y0 + 4000} fill="url(#cs-wall)" />
          <Colonnade from={-3000} to={5200} gap={420} w={130} fill="url(#cs-pillarFade)" top={-3000} />
        </svg>
      </CameraLayer>

      {/* Stage plane: floor, top light, the character and its shadow */}
      <CameraLayer camera={cam} parallax={PLANE.stage}>
        <svg width={VIDEO.width} height={VIDEO.height} style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="cs-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141417" /><stop offset="0.25" stopColor="#0b0b0d" /><stop offset="1" stopColor="#060607" />
            </linearGradient>
            <radialGradient id="cs-pool"><stop offset="0" stopColor="#b4bac4" /><stop offset="1" stopColor="#b4bac4" stopOpacity="0" /></radialGradient>
            <linearGradient id="cs-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8ced8" stopOpacity="0" /><stop offset="1" stopColor="#c8ced8" stopOpacity="0.07" />
            </linearGradient>
          </defs>
          <rect x={W.x0} y={FLOOR} width={W.x1 - W.x0} height={1400} fill="url(#cs-floor)" />
          <rect x={W.x0} y={FLOOR - 1} width={W.x1 - W.x0} height={2} fill="#1e1e23" />
          <path d={`M${STOP_X - 70},${FLOOR - 1500} L${STOP_X + 70},${FLOOR - 1500} L${STOP_X + 360},${FLOOR} L${STOP_X - 360},${FLOOR} Z`} fill="url(#cs-beam)" />
          <ellipse cx={STOP_X} cy={FLOOR + 30} rx={430} ry={80} fill="url(#cs-pool)" opacity={0.2} />
          <FigureShadow fig={fig} kx={0.25} ky={-0.05} opacity={0.5} blur={5} />
          <StickFigure fig={fig} look={{ body: PALETTE.character, bodyFar: '#b9b9b4', silhouetteBody: '#141417', rim: '#fff0da' }} id="cam" />
        </svg>
      </CameraLayer>

      {/* Lamp plane: the red lamp he walks toward */}
      <CameraLayer camera={cam} parallax={PLANE.lamp}>
        <svg width={VIDEO.width} height={VIDEO.height} style={{ overflow: 'visible' }}>
          <defs>
            <radialGradient id="cs-red"><stop offset="0" stopColor={PALETTE.accentRed} stopOpacity="0.4" /><stop offset="1" stopColor={PALETTE.accentRed} stopOpacity="0" /></radialGradient>
          </defs>
          <line x1={LAMP.x} y1={-4000} x2={LAMP.x} y2={LAMP.y - 9} stroke="#2a2a30" strokeWidth={1.4} />
          <circle cx={LAMP.x} cy={LAMP.y} r={30 * lampGlow} fill="url(#cs-red)" />
          <rect x={LAMP.x - 6} y={LAMP.y - 10} width={12} height={6} rx={1} fill="#26262b" />
          <circle cx={LAMP.x} cy={LAMP.y + 2} r={6} fill={PALETTE.accentRed} />
          <circle cx={LAMP.x - 1.5} cy={LAMP.y + 0.5} r={2} fill="#ff8a80" opacity={0.8} />
        </svg>
      </CameraLayer>

      <DipOverlay opacity={cf.dip} />

      {/* Reference-only caption naming the active shot */}
      <div
        style={{
          position: 'absolute', left: SAFE_AREA.left, top: SAFE_AREA.top,
          fontFamily: DISPLAY_FONT_FAMILY, fontWeight: TYPE.statCaption.weight, fontSize: TYPE.statCaption.size,
          letterSpacing: `${TYPE.statCaption.tracking}em`, color: TYPE.statCaption.color, textShadow: GRAPHIC.halo,
          opacity: Math.min(1, cf.sinceStart / 0.25),
        }}
      >
        {SHOTS[cf.shot].name}
      </div>
    </AbsoluteFill>
  );
};
