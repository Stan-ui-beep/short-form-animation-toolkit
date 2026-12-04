// "Never Locked" — one continuous shot, 14 s. Story timing lives in timeline.ts.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraLayer } from '../../lib/camera/CameraRig';
import { Haze } from '../../lib/fx/Haze';
import { TextReveal } from '../../lib/text/TextReveal';
import { FigureShadow, StickFigure, type FigureLook } from '../../lib/rig/StickFigure';
import { solveFigure, type Pose } from '../../lib/rig/rig';
import { clamp, sample, sampleAll, ease } from '../../lib/anim/keyframes';
import { PALETTE, SAFE_AREA, VIDEO } from '../../lib/video-config';
import {
  CUES, DOOR, GRIP_LOCAL_X, HANDLE, HANDLE_FOLLOW, PERSPECTIVE, STAGE,
  breathing, camera, doorAngle, doorPoint, handleShine, light, pose, redLine,
} from './timeline';

export const FINAL_MESSAGE = 'It was never locked.';
export const AUDIO_FILE = 'audio/never-locked.wav';

const LOOK: FigureLook = { body: PALETTE.character, bodyFar: '#b9b9b4', silhouetteBody: '#141417', rim: '#fff0da' };
const WARM = '#ffe8c6';
const W = VIDEO.width;
const H = VIDEO.height;
const FLOOR_Y = STAGE.wallBaseY;

export const NeverLocked: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cam = { zoom: sample(camera.zoom, t), cx: sample(camera.cx, t), cy: sample(camera.cy, t) };
  const angle = sample(doorAngle, t);
  const flood = ease.inOutSine(clamp((angle - 2) / 50, 0, 1));
  const closed = 1 - clamp(angle / 6, 0, 1);
  const topI = sample(light.topIntensity, t);
  const topX = sample(light.topX, t);
  const red = redLine(t) * closed;
  const shine = handleShine(t);

  // Character pose, with breathing and the hand locked to the handle while he pulls.
  const p = sampleAll(pose, t) as Pose;
  p.torso += breathing(t);
  if (t >= HANDLE_FOLLOW.start && t <= HANDLE_FOLLOW.end + 0.12) {
    const g = doorPoint(GRIP_LOCAL_X, HANDLE.localY, angle);
    p.lHandX = g.x;
    p.lHandY = g.y;
  }
  const fig = solveFigure(p, STAGE);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.background }}>
      <CameraLayer camera={cam}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c0c0e" />
              <stop offset="1" stopColor="#18181b" />
            </linearGradient>
            <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#161619" />
              <stop offset="1" stopColor="#060607" />
            </linearGradient>
            <radialGradient id="pool">
              <stop offset="0" stopColor="#aab0b8" stopOpacity="1" />
              <stop offset="1" stopColor="#aab0b8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="redGlow">
              <stop offset="0" stopColor={PALETTE.accentRed} stopOpacity="1" />
              <stop offset="1" stopColor={PALETTE.accentRed} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="doorway" cx="0.5" cy="0.62" r="0.75">
              <stop offset="0" stopColor="#fffaf2" />
              <stop offset="0.6" stopColor="#ffeed6" />
              <stop offset="1" stopColor="#f3c98f" />
            </radialGradient>
            <linearGradient id="wedge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={WARM} stopOpacity="0.75" />
              <stop offset="1" stopColor={WARM} stopOpacity="0" />
            </linearGradient>
            <radialGradient id="warmGlow">
              <stop offset="0" stopColor={WARM} stopOpacity="1" />
              <stop offset="1" stopColor={WARM} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Back wall and its top-light pool */}
          <rect x={-400} y={-200} width={W + 800} height={FLOOR_Y + 200} fill="url(#wall)" />
          <ellipse cx={topX} cy={820} rx={560} ry={760} fill="url(#pool)" opacity={0.13 * topI} />
          <ellipse cx={630} cy={820} rx={620} ry={640} fill="url(#warmGlow)" opacity={0.16 * flood} />

          {/* Floor: gradient, faint perspective lines, top-light pool, contact shadow along the wall */}
          <rect x={-400} y={FLOOR_Y} width={W + 800} height={H - FLOOR_Y + 300} fill="url(#floor)" />
          {[-700, -300, 60, 400, 680, 1020, 1380, 1780].map((x0) => (
            <line key={x0} x1={x0} y1={FLOOR_Y} x2={540 + (x0 - 540) * 1.9} y2={H + 200} stroke="#ffffff"
              strokeOpacity={0.025} strokeWidth={2} />
          ))}
          <ellipse cx={topX + 10} cy={FLOOR_Y + 70} rx={430} ry={120} fill="url(#pool)" opacity={0.26 * topI} />
          <rect x={-400} y={FLOOR_Y - 2} width={W + 800} height={26} fill="#000" opacity={0.45} style={{ filter: 'blur(8px)' }} />

          {/* Door casing and reveal (depth) */}
          <rect x={DOOR.x - 24} y={DOOR.y - 24} width={DOOR.w + 48} height={DOOR.h + 24} fill="#0b0b0d" />
          <rect x={DOOR.x - 24} y={DOOR.y - 24} width={DOOR.w + 48} height={3} fill="#2b2b30" />
          <rect x={DOOR.x - 24} y={DOOR.y - 24} width={3} height={DOOR.h + 24} fill="#232327" />
          {/* Doorway interior: pure light, revealed as the leaf swings */}
          <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill="#050506" />
          <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill="url(#doorway)" opacity={flood} />
          <polygon points={`${DOOR.x},${DOOR.y} ${DOOR.x + 18},${DOOR.y + 18} ${DOOR.x + 18},${FLOOR_Y} ${DOOR.x},${FLOOR_Y}`}
            fill="#000" opacity={0.18 + 0.2 * flood} />

          {/* Red line of light under the closed door, and its bounce on the floor */}
          {red > 0.001 && (
            <>
              <ellipse cx={DOOR.x + DOOR.w / 2} cy={FLOOR_Y + 14} rx={260} ry={34} fill="url(#redGlow)" opacity={0.3 * red} />
              <rect x={DOOR.x + 6} y={FLOOR_Y - DOOR.gap} width={DOOR.w - 12} height={DOOR.gap} fill={PALETTE.accentRed}
                opacity={Math.min(1, 0.85 * red)} style={{ filter: 'blur(1.5px)' }} />
              <rect x={DOOR.x} y={FLOOR_Y - DOOR.gap - 4} width={DOOR.w} height={DOOR.gap + 8} fill={PALETTE.accentRed}
                opacity={0.35 * red} style={{ filter: 'blur(9px)' }} />
            </>
          )}

          {/* Flood light: bloom around the opening and a warm wedge across the floor */}
          {flood > 0.001 && (
            <>
              <rect x={DOOR.x - 40} y={DOOR.y - 40} width={DOOR.w + 80} height={DOOR.h + 40} fill={WARM}
                opacity={0.28 * flood} style={{ filter: 'blur(38px)' }} />
              <polygon points={`${DOOR.x + 4},${FLOOR_Y} ${DOOR.x + DOOR.w - 4},${FLOOR_Y} ${1180},${H + 120} ${330},${H + 120}`}
                fill="url(#wedge)" opacity={0.62 * flood} style={{ filter: 'blur(16px)' }} />
            </>
          )}
        </svg>

        <DoorLeaf angle={angle} topX={topX} topI={topI} shineBase={shine.base} glint={shine.glint} />

        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
          {/* Floor shadows: one from the top light, one long shadow toward camera from the open door */}
          <FigureShadow fig={fig} kx={sample(light.shadowKx, t)} ky={-0.07} opacity={0.5 * topI * (1 - flood * 0.7)} blur={7} />
          <FigureShadow fig={fig} kx={-0.1} ky={1.05} opacity={0.7 * flood} blur={5} />
          <StickFigure fig={fig} look={LOOK} id="hero" />
          <Haze seed="nl-haze" count={70} x={160} y={260} w={860} h={1260} time={t}
            intensity={0.16 * topI + 0.5 * flood}
            lightAt={(x, y) => (x > DOOR.x - 40 && x < DOOR.x + DOOR.w + 40 && y < FLOOR_Y ? 0.6 + 1.4 * flood : 0.6)} />
        </svg>
      </CameraLayer>

      {/* Foreground plane: moves faster than the stage for parallax */}
      <CameraLayer camera={cam} parallax={1.35}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
          <rect x={-260} y={-300} width={250} height={H + 600} fill="#030304" style={{ filter: 'blur(18px)' }} />
          <Haze seed="nl-fg" count={14} x={-100} y={200} w={1300} h={1700} time={t} intensity={0.12 + 0.18 * flood} />
        </svg>
      </CameraLayer>

      {/* Vignette */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)' }} />

      <TextReveal text={FINAL_MESSAGE} time={t} start={CUES.messageIn} fade={0.25} centerY={1452}
        left={SAFE_AREA.left} right={SAFE_AREA.right} fontSize={64} />

      {withAudio && <Audio src={staticFile(AUDIO_FILE)} />}
    </AbsoluteFill>
  );
};

/** The door leaf: a real 3D-rotated plane (CSS perspective) hinged on its right edge. */
const DoorLeaf: React.FC<{ angle: number; topX: number; topI: number; shineBase: number; glint: number }> = ({
  angle, topX, topI, shineBase, glint,
}) => {
  const lightPos = `${topX - DOOR.x}px 420px`;
  const away = clamp(angle / 70, 0, 1);
  const leafH = DOOR.h - DOOR.gap;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, perspective: `${PERSPECTIVE.distance}px`,
      perspectiveOrigin: `${PERSPECTIVE.ox}px ${PERSPECTIVE.oy}px` }}>
      <div style={{ position: 'absolute', left: DOOR.x, top: DOOR.y, width: DOOR.w, height: leafH,
        transformOrigin: 'right center', transform: `rotateY(${angle}deg)`, transformStyle: 'preserve-3d' }}>
        {/* face */}
        <div style={{ position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse 520px 760px at ${lightPos}, rgba(150,155,165,${0.1 * topI}), rgba(0,0,0,0) 70%), linear-gradient(180deg, #1c1b1f 0%, #141417 100%)`,
          boxShadow: 'inset 0 0 0 2px #232327' }}>
          {[{ top: 70, h: 470 }, { top: 600, h: 360 }].map((pnl, i) => (
            <div key={i} style={{ position: 'absolute', left: 62, right: 62, top: pnl.top, height: pnl.h,
              boxShadow: 'inset 3px 3px 0 rgba(0,0,0,0.55), inset -2px -2px 0 rgba(255,255,255,0.05)', borderRadius: 2 }} />
          ))}
          {/* handle: rose + lever, dark metal with a faint highlight */}
          <div style={{ position: 'absolute', left: HANDLE.localX - 14, top: HANDLE.localY - 14, width: 28, height: 28,
            borderRadius: 14, background: '#2c2c31', boxShadow: `inset 0 2px 0 rgba(200,200,210,${0.35 * shineBase})` }} />
          <div style={{ position: 'absolute', left: HANDLE.localX - 4, top: HANDLE.localY - 7, width: HANDLE.lever, height: 14,
            borderRadius: 7, background: '#34343a',
            boxShadow: `inset 0 2px 0 rgba(215,215,225,${shineBase}), 0 6px 10px rgba(0,0,0,0.6)` }} />
          {glint > 0.001 && (
            <div style={{ position: 'absolute', left: HANDLE.localX + 8, top: HANDLE.localY - 22, width: 44, height: 44,
              borderRadius: 22, opacity: 0.85 * glint,
              background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 30%, rgba(255,255,255,0) 70%)' }} />
          )}
          {/* darkens as it turns away from the room light */}
          <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.35 * away }} />
        </div>
        {/* free edge (door thickness) with a thin red rim */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 30, height: leafH, transformOrigin: 'left center',
          transform: 'rotateY(90deg)', background: 'linear-gradient(90deg, #0d0d0f, #1a1a1d)',
          boxShadow: `inset 2px 0 0 rgba(196,22,28,${0.8 * away})` }} />
      </div>
    </div>
  );
};
