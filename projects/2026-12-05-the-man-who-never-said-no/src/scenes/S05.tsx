// Scene 05 (00:16–00:21): he reaches the parent's home in the evening, knocks, and finds the note.
// The parent is never seen; the house gives no answer and no explanation.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeCamera, easeInOutSine, keys, lerp, progress, wobble} from '../../../../src/lib/motion';
import {EXPR, actor, blink, face, faceKeys, footY, mixFace, shoulders, turned, walkPose, withLid} from '../actor';
import {Glow, Grade, Layer, SkyGrad, Svg, Vignette} from '../env';
import {Figure} from '../Figure';
import {NOTE_FONT} from '../noteFont';
import {Door} from '../props';
import {FAC_BASE, GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetLook, Subject} from '../StreetSet';
import {FIG, NOTE_TEXT, SHOT, SYNC} from '../timeline';

const EVENING: StreetLook = {
  ...LOOKS.dusk,
  sky: [[0, '#1b2038'], [0.3, '#343653'], [0.56, '#7d5c68'], [1, '#7d5c68']],
  skylineLit: 0.08,
  facade: {...LOOKS.dusk.facade, litFrac: 0.18},
  lampsOn: 0.85,
  grade: {color: '#5966a0', opacity: 0.14},
  vignette: 0.7,
};

const F = 1.5;
const G = GROUND_S / F;
const HOUSE = {x0: 380, x1: 820};
const DOOR = {x: 560, w: 80, h: 372};
const NOTE = {x: DOOR.x + DOOR.w / 2, y: FAC_BASE / F - 236, w: 50, h: 40};

// ------------------------------------------------------------ wide: arrival and knocks
const arrive = (t: number) => {
  const knockHand = keys(t, [
    [16.7, 0],
    [16.93, 1],
    [17.52, 1],
    [17.82, 0],
  ]);
  const tap = SYNC.knocks.reduce((m, k) => Math.max(m, Math.sin(Math.PI * progress(t, k - 0.09, k + 0.02)) * (t < k + 0.02 ? 1 : 0)), 0);
  const notice = easeInOutSine(progress(t, 17.72, 17.95));
  const f = faceKeys(t, [
    [16.0, face({open: 0.66, browAngle: -4, smile: 0.2})],
    [16.7, face({open: 0.8, browLift: 2, smile: 0.4})],
    [17.5, face({open: 0.8, browLift: 2, smile: 0.25})],
    [17.7, face({open: 0.75, browAngle: -5, pupil: {x: 0, y: -1.5}})],
    [17.95, face({open: 0.8, browAngle: -6, pupil: {x: 0.5, y: 1.5}})],
  ]);
  return walkPose({
    t,
    x0: 150,
    legs: [{t0: 15.85, t1: 16.86, to: 512, ramp: 0.3}],
    ground: G,
    stride: 80,
    lift: 14,
    swing: 20,
    shrug: -5,
    headDrop: 3 + notice * 2,
    face: withLid(f, blink(t, [17.6])),
    facing: 1,
    turn: 0.9,
    hands: (sh, sw) => ({
      L: sw.L,
      R: {x: lerp(sw.R.x, DOOR.x + 8 - tap * 6, knockHand), y: lerp(sw.R.y, G - 262, knockHand)},
    }),
  });
};

const House: React.FC = () => {
  const x0 = HOUSE.x0 * F;
  const x1 = HOUSE.x1 * F;
  const top = FAC_BASE - 760;
  return (
    <>
      <polygon points={`${x0 - 40},${top} ${(x0 + x1) / 2},${top - 230} ${x1 + 40},${top}`} fill="#1a1b24" />
      <rect x={x0} y={top} width={x1 - x0} height={760} fill="#3a3b48" />
      <rect x={x0 - 40} y={top - 8} width={x1 - x0 + 80} height={16} fill="#15161d" />
      {/* two dark windows: nobody home */}
      {[x0 + 50, x1 - 230].map((wx) => (
        <g key={wx}>
          <rect x={wx - 8} y={top + 150} width={196} height={250} fill="#23242e" />
          <rect x={wx} y={top + 158} width={180} height={234} fill="#14151c" />
          <rect x={wx + 88} y={top + 158} width={4} height={234} fill="#2c2d38" />
          <rect x={wx} y={top + 270} width={180} height={4} fill="#2c2d38" />
          <rect x={wx - 14} y={top + 392} width={208} height={10} fill="#2c2d38" />
        </g>
      ))}
      {/* porch light: off */}
      <rect x={DOOR.x * F + DOOR.w * F + 20} y={FAC_BASE - DOOR.h * F + 40} width={20} height={34} rx={6} fill="#4a4a52" />
      <rect x={DOOR.x * F - 40} y={FAC_BASE - 4} width={DOOR.w * F + 80} height={20} fill="#2a2a33" />
    </>
  );
};

/** The paper note taped to the door, with the real handwriting (same text, font and proportions as the insert). */
const NoteOnDoor: React.FC<{x: number; y: number; t: number; fill?: string; ink?: string}> = ({x, y, t, fill = '#d8d4ca', ink = '#2b2a35'}) => (
  <g transform={`translate(${x} ${y}) rotate(${(-2.2 + wobble(t * 0.7, 3) * 0.8).toFixed(2)})`}>
    <rect x={-NOTE.w / 2 + 1} y={-NOTE.h / 2 + 1.5} width={NOTE.w} height={NOTE.h} fill="#000" opacity={0.3} />
    <rect x={-NOTE.w / 2} y={-NOTE.h / 2} width={NOTE.w} height={NOTE.h} fill={fill} />
    <rect x={-5} y={-NOTE.h / 2 - 2.5} width={10} height={5} fill="#c9c2a8" opacity={0.8} />
    <text fontFamily={NOTE_FONT} fontWeight={500} fontSize={8.2} textAnchor="middle" fill={ink}>
      {NOTE_TEXT.map((l, i) => (
        <tspan key={l} x={0} y={-6.8 + i * 9}>
          {l}
        </tspan>
      ))}
    </text>
  </g>
);

const Wide: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s05Arrive;
  const e = easeCamera(progress(t, a, b + 0.6));
  const cam = {dolly: lerp(0.1, 0.3, e), offset: {x: lerp(60, 250, e), y: lerp(140, 190, e)}};
  const p = arrive(t);
  return (
    <AbsoluteFill>
      <StreetBack id="s5" look={EVENING} cam={cam} seed={61} t={t} gaps={[[540, 1260]]} lamps={[150]}>
        <House />
        <g transform={`scale(${F})`}>
          <Door x={DOOR.x} y={FAC_BASE / F} w={DOOR.w} h={DOOR.h} open={0} panel="#4b3a32" frame="#26232b" inside="#000" />
          <NoteOnDoor x={NOTE.x} y={NOTE.y} t={t} />
        </g>
      </StreetBack>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s5sh" sd={6} />}>
        <Figure pose={p.pose} id="p" pal={FIG.evening} watch cast={{ground: G, skew: 1.1, squash: 0.14, opacity: 0.3}} contact={{ground: G, opacity: 0.35}} shadowFilter="s5sh" />
      </Subject>
      {EVENING.grade ? <Grade color={EVENING.grade.color} opacity={EVENING.grade.opacity} /> : null}
      <Vignette strength={EVENING.vignette} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ insert: the note
const NoteInsert: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s05Note;
  const push = easeCamera(progress(t, a, b + 0.3));
  const s = 1 + 0.07 * push;
  const gust = Math.sin(Math.PI * progress(t, SYNC.noteFlutter - 0.05, SYNC.noteFlutter + 0.5));
  const rot = -2.2 + wobble(t * 0.6, 3) * 0.4 + gust * 1.4;
  const curl = 0.25 + 0.15 * wobble(t * 0.9, 7) + gust * 0.7; // bottom corner lifting in the wind
  return (
    <AbsoluteFill style={{backgroundColor: '#140f0d'}}>
      <AbsoluteFill style={{transform: `scale(${s.toFixed(4)})`, transformOrigin: '540px 900px'}}>
        <Svg>
          <defs>
            <linearGradient id="s5wood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3a2c26" />
              <stop offset="0.5" stopColor="#4b3a32" />
              <stop offset="1" stopColor="#33271f" />
            </linearGradient>
            <filter id="s5nb" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={14} />
            </filter>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2320} fill="url(#s5wood)" />
          {/* raised door panels */}
          <rect x={90} y={-60} width={900} height={700} rx={10} fill="#000" opacity={0.16} />
          <rect x={90} y={1300} width={900} height={700} rx={10} fill="#000" opacity={0.16} />
          {Array.from({length: 14}, (_, i) => (
            <line key={i} x1={-100} y1={i * 150 + 40} x2={1180} y2={i * 150 + 70} stroke="#2a1f19" strokeWidth={2} opacity={0.35} />
          ))}
          {/* the street lamp's light from the left, and his shadow edging into frame */}
          <Glow id="s5lamp" x={-80} y={700} rx={900} ry={1100} color="#ffc27a" opacity={0.22} />
          <path d="M-60 1500 Q40 1120 70 980 Q120 800 40 720 Q-40 640 -120 760 L-200 1900 Z" fill="#000" opacity={0.45} filter="url(#s5nb)" />
          {/* paper + tape */}
          <g transform={`translate(560 920) rotate(${rot.toFixed(3)})`}>
            <rect x={-372} y={-292} width={744} height={600} fill="#000" opacity={0.35} filter="url(#s5nb)" />
            <path d={`M-370 -300 L370 -300 L370 ${300 - 70 * curl} L${370 - 90 * curl} 300 L-370 300 Z`} fill="#e3dfd4" />
            <path d={`M370 ${300 - 70 * curl} L${370 - 90 * curl} 300 L${370 - 70 * curl} ${300 - 50 * curl} Z`} fill="#c8c2b4" />
            <rect x={-70} y={-330} width={140} height={58} fill="#d9d0b0" opacity={0.75} transform="rotate(-3)" />
          </g>
        </Svg>
        <div
          style={{
            position: 'absolute',
            left: 560 - 340,
            top: 920 - 250,
            width: 680,
            height: 500,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            transform: `rotate(${rot.toFixed(3)}deg)`,
            transformOrigin: '340px 250px',
            fontFamily: NOTE_FONT,
            fontWeight: 500,
            fontSize: 118,
            lineHeight: '132px',
            color: '#2b2a35',
            textAlign: 'center',
          }}
        >
          {NOTE_TEXT.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      </AbsoluteFill>
      <Grade color="#4a4f80" opacity={0.12} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ medium: his reaction (stillness)
const F2 = 4;
const G2 = 2032 / F2;
const P2X = 118;
const DOOR2 = {x: 196, w: 84, h: 372};
const React5: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s05React;
  const e = easeCamera(progress(t, a, b + 0.4));
  const cam = {dolly: lerp(0, 0.05, e), offset: {x: lerp(70, 60, e), y: lerp(0, 20, e)}};
  const lower = easeInOutSine(progress(t, a + 0.15, a + 0.95));
  const breath = Math.sin((t - a) * Math.PI * 2 * 0.45) * 1.2;
  const sh = shoulders(P2X, G2, 0, -0.02, 0, -2 - lower * 6 + breath);
  const f = mixFace(turned(face({open: 0.8, browAngle: -7, browLift: 1, pupil: {x: 0.5, y: 0.5}}), 1, 0.7), turned(EXPR.sad, 1, 0.45), lower);
  const pose = actor({
    hipX: P2X,
    ground: G2,
    lean: -0.02,
    hands: {L: {x: sh.L.x - 4, y: sh.L.y + 126}, R: {x: sh.R.x + 4, y: sh.R.y + 126}},
    face: withLid({...f, shiftY: lower * 5}, blink(t, [a + 0.05, b - 0.35], 0.22)),
    headDrop: 2 + lower * 6,
    headTilt: -0.05 - lower * 0.08,
    shrug: -2 - lower * 6 + breath,
    armStraight: 0.8,
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#0d0d12'}}>
      <Layer cam={cam} D={1.6} blur={10}>
        <SkyGrad id="s5rb" stops={[[0, '#1c1f30'], [0.5, '#2c2c3e'], [1, '#141419']]} />
        <Glow id="s5rl" x={-60} y={500} rx={700} ry={900} color="#ffc27a" opacity={0.3} />
      </Layer>
      <Subject cam={cam} F={F2} defs={<SoftShadowFilter id="s5rsh" sd={4} />}>
        {/* the door behind him to the right, the note at eye level */}
        <rect x={DOOR2.x - 30} y={G2 - DOOR2.h - 60} width={DOOR2.w + 200} height={DOOR2.h + 80} fill="#2e2f3a" />
        <Door x={DOOR2.x} y={G2 - 6} w={DOOR2.w} h={DOOR2.h} open={0} panel="#46362f" frame="#22212a" inside="#000" />
        <NoteOnDoor x={DOOR2.x + DOOR2.w / 2} y={G2 - 236} t={t} fill="#d3cfc6" />
        <Figure pose={pose} id="p" pal={FIG.evening} watch />
      </Subject>
      <Grade color="#4a548a" opacity={0.16} />
      <Glow id="s5rk" x={200} y={700} rx={600} ry={700} color="#ffc27a" opacity={0.06} />
      <Vignette strength={0.85} />
    </AbsoluteFill>
  );
};

export const S05: React.FC<{t: number}> = ({t}) => {
  if (t < SHOT.s05Arrive[1]) return <Wide t={t} />;
  if (t < SHOT.s05Note[1]) return <NoteInsert t={t} />;
  return <React5 t={t} />;
};

void footY;

export const CHARS = {p: (t: number) => arrive(t).pose};
