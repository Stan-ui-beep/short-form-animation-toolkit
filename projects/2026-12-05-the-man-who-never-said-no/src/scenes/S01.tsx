// Scene 01 (00:00–00:04): the invitation arrives; he gets ready. Bedroom, warm morning.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeCamera, easeInOutSine, easeOutCubic, keys, lerp, progress, wobble} from '../../../../src/lib/motion';
import {FONT_FAMILY} from '../../../../src/lib/Typography';
import {
  EXPR,
  actor,
  blink,
  face,
  faceKeys,
  footY,
  gait,
  restHands,
  shoulders,
  swingHands,
  turned,
  vecKeys,
  walkAmp,
  walkDist,
  withLid,
} from '../actor';
import {Glow, Layer, Shaft, SkyGrad, SoftShadowFilter, Subject, Svg, Vignette, rng} from '../env';
import {Figure} from '../Figure';
import {Door, PhoneHeld, PhoneSmall} from '../props';
import {FIG, PHONE_MESSAGE, SHOT, SYNC} from '../timeline';

const F = 1.75;
const G = 857; // floor line (world)
const MT = 782; // mattress top (world)
const SIT_DROP = MT - 2 - (footY(G) - 153.7); // hip lowered onto the mattress
const P_X = 230;
const PHONE = {x: 350, y: 745};
const DOOR = {x: 455, w: 78, h: 360};

const Room: React.FC<{t: number; cam: {dolly: number; offset: {x: number; y: number}}}> = ({t, cam}) => {
  const r = rng(7);
  const motes = Array.from({length: 14}, () => ({x: 200 + r() * 600, y: 500 + r() * 800, s: 1.5 + r() * 2.5, k: r() * 10}));
  return (
    <>
      <Layer cam={cam} D={1.35}>
        <SkyGrad id="s1wall" stops={[[0, '#1d1611'], [0.45, '#2a2019'], [0.7, '#241b15'], [1, '#120d0a']]} />
        <Svg>
          <defs>
            <linearGradient id="s1glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe9c4" />
              <stop offset="1" stopColor="#f2bd7d" />
            </linearGradient>
            <linearGradient id="s1floor" x1="0" y1="1330" x2="0" y2="2100" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#2b1f17" />
              <stop offset="1" stopColor="#140e0a" />
            </linearGradient>
          </defs>
          {/* window */}
          <rect x={110} y={400} width={370} height={510} fill="#1a120d" />
          <rect x={124} y={414} width={342} height={482} fill="url(#s1glass)" />
          <path d="M124 760 Q200 720 260 748 T400 730 L466 742 L466 896 L124 896 Z" fill="#d79d63" opacity={0.55} />
          <rect x={290} y={414} width={10} height={482} fill="#1a120d" />
          <rect x={124} y={650} width={342} height={10} fill="#1a120d" />
          {/* curtains */}
          <path d="M60 380 Q100 640 70 940 L130 940 Q150 650 120 380 Z" fill="#3a2a20" />
          <path d="M470 380 Q500 650 470 940 L540 940 Q560 640 530 380 Z" fill="#3a2a20" />
          <rect x={40} y={370} width={520} height={12} rx={6} fill="#1a120d" />
          {/* skirting + floor */}
          <rect x={-700} y={1330} width={2480} height={900} fill="url(#s1floor)" />
          {[1380, 1450, 1540, 1650, 1790].map((y) => (
            <line key={y} x1={-700} y1={y} x2={1780} y2={y} stroke="#0c0806" strokeWidth={2} opacity={0.5} />
          ))}
          <rect x={-700} y={1318} width={2480} height={14} fill="#1b140f" />
          {/* sunlight patch on the floor */}
          <polygon points="560,1360 900,1360 1060,1560 700,1560" fill="#ffcf8f" opacity={0.13} />
        </Svg>
        <Shaft id="s1shaft" pts="124,414 466,414 1060,1560 640,1560" color="#ffd49a" opacity={0.11} blur={26} />
        <Glow id="s1win" x={295} y={650} rx={420} ry={520} color="#ffcf8f" opacity={0.18} />
        <Svg>
          {motes.map((m, i) => (
            <circle
              key={i}
              cx={m.x + wobble(t * 0.15, m.k) * 40}
              cy={m.y + wobble(t * 0.1, m.k + 3) * 30 - t * 6}
              r={m.s}
              fill="#ffe2b0"
              opacity={0.25 + 0.2 * wobble(t * 0.3, m.k + 1)}
            />
          ))}
        </Svg>
      </Layer>
    </>
  );
};

const Furniture: React.FC<{phoneOnTable: boolean; buzz: number; glow: number; door: number; doorGlow: number}> = ({
  phoneOnTable,
  buzz,
  glow,
  door,
  doorGlow,
}) => (
  <>
    {/* door on the right wall */}
    <Door x={DOOR.x} y={G} w={DOOR.w} h={DOOR.h} open={door} panel="#4a3628" frame="#2a1e16" inside="#6b5440" insideGlow={doorGlow} hingeRight />
    {/* bed */}
    <rect x={16} y={MT - 18} width={300} height={G - MT + 18} rx={8} fill="#2c211a" />
    <rect x={20} y={MT - 26} width={292} height={34} rx={12} fill="#cbbca8" />
    <path d={`M20 ${MT - 18} L312 ${MT - 18} L312 ${MT + 40} Q240 ${MT + 52} 160 ${MT + 40} L20 ${MT + 46} Z`} fill="#5a2420" />
    <path d={`M20 ${MT - 18} L312 ${MT - 18}`} stroke="#6e2c26" strokeWidth={5} />
    <rect x={24} y={MT - 70} width={86} height={44} rx={18} fill="#d9ccb9" />
    <rect x={10} y={MT - 150} width={14} height={G - MT + 150} rx={4} fill="#22180f" />
    {/* bedside table */}
    <rect x={318} y={750} width={66} height={10} rx={2} fill="#3b2b20" />
    <rect x={324} y={760} width={54} height={G - 760} fill="#2c2018" />
    <rect x={330} y={786} width={42} height={4} fill="#1c140e" />
    {phoneOnTable ? <PhoneSmall x={PHONE.x + buzz} y={PHONE.y} glow={glow} /> : null}
  </>
);

const camera = (t: number, a: number, b: number, from: number, to: number, ox: [number, number], oy: [number, number]) => {
  const e = easeCamera(progress(t, a, b));
  return {dolly: lerp(from, to, e), offset: {x: lerp(ox[0], ox[1], e), y: lerp(oy[0], oy[1], e)}};
};

// ---------------------------------------------------------------- shot A: the phone buzzes
const shotA = (t: number) => {
  const look = easeInOutSine(progress(t, 0.1, 0.38));
  const reach = keys(t, [
    [0.32, 0],
    [0.7, 1],
    [1.02, 0],
  ]);
  const lean = 0.33 * reach;
  const sh = shoulders(P_X, G, SIT_DROP, lean);
  const hipY = footY(G) - 153.7 + SIT_DROP;
  const rest = {L: {x: P_X - 30, y: hipY + 22}, R: {x: P_X + 30, y: hipY + 22}};
  void restHands;
  const chest = {L: {x: P_X - 10, y: hipY - 56}, R: {x: P_X + 12, y: hipY - 52}};
  const holding = t >= 0.7;
  const hR = holding
    ? vecKeys(t, [
        [0.7, PHONE],
        [1.02, chest.R],
      ])
    : vecKeys(t, [
        [0.32, rest.R],
        [0.7, {x: PHONE.x, y: PHONE.y - 4}],
      ]);
  const hL = vecKeys(t, [
    [0.75, rest.L],
    [1.05, chest.L],
  ]);
  const down = easeInOutSine(progress(t, 0.72, 1.0));
  const f = faceKeys(t, [
    [0, face({open: 0.72, browAngle: -2})],
    [0.4, face({open: 0.9, browLift: 2})],
    [0.9, face({open: 0.92, browLift: 3, browAngle: -2})],
  ]);
  const looked = turned(f, 1, look * (1 - down * 0.8));
  const pose = actor({
    hipX: P_X,
    ground: G,
    hipDrop: SIT_DROP,
    lean,
    feet: {L: {x: P_X - 22, y: footY(G)}, R: {x: P_X + 24, y: footY(G)}},
    hands: {L: hL, R: hR},
    armStraight: 0.25,
    face: withLid({...looked, shiftY: down * 5, pupil: {x: looked.pupil.x, y: looked.pupil.y + down * 2.2}}, blink(t, [0.55])),
    headTilt: -0.12 * look * (1 - down) + 0.02,
    headDrop: down * 3,
  });
  return {pose, holding, phone: holding ? hR : null};
};

// ---------------------------------------------------------------- shot C: up and out
const C0 = SHOT.s01Ready[0];
const WALK = {t0: C0 + 0.36, t1: C0 + 0.92, from: P_X, to: 398};
const shotC = (t: number) => {
  const rise = easeOutCubic(progress(t, C0, C0 + 0.24));
  const bounce = keys(t, [
    [C0 + 0.18, 0],
    [C0 + 0.27, 7],
    [C0 + 0.38, -3],
    [C0 + 0.48, 0],
  ]);
  const d = walkDist(t, WALK.t0, WALK.t1, WALK.to - WALK.from, 0.16);
  const amp = walkAmp(t, WALK.t0, WALK.t1, 0.16);
  // last steps into the doorway after opening it
  const d2 = walkDist(t, C0 + 1.0, C0 + 1.3, 56, 0.12);
  const amp2 = walkAmp(t, C0 + 1.0, C0 + 1.3, 0.12);
  const x = WALK.from + d + d2;
  const g = gait(x, G, d + d2, 1, 84, Math.max(amp, amp2), 20);
  const drop = lerp(SIT_DROP - 12, 0, rise) + bounce + g.bob + Math.max(amp, amp2) * 9;
  const lean = lerp(0.28, 0, rise) + 0.06 * Math.max(amp, amp2);
  const sh = shoulders(x, G, drop, lean);
  const swing = swingHands(sh, 1, g.swing, 30);
  const pocket = {x: x + 26, y: sh.R.y + 118};
  // reach for the handle
  const handle = {x: DOOR.x + 10, y: G - DOOR.h * 0.47};
  const toHandle = keys(t, [
    [C0 + 0.74, 0],
    [C0 + 0.86, 1],
    [C0 + 1.08, 1],
    [C0 + 1.2, 0],
  ]);
  const hR0 = t < C0 + 0.36 ? vecKeys(t, [[C0, {x: x + 26, y: sh.R.y + 112}], [C0 + 0.24, pocket], [C0 + 0.36, swing.R]]) : swing.R;
  const hR = {x: lerp(hR0.x, handle.x, toHandle), y: lerp(hR0.y, handle.y, toHandle)};
  const hL = t < C0 + 0.3 ? vecKeys(t, [[C0, {x: x - 28, y: sh.L.y + 118}], [C0 + 0.3, swing.L]]) : swing.L;
  const f = faceKeys(t, [
    [C0, {...EXPR.cheerful, smile: 0.5}],
    [C0 + 0.3, EXPR.cheerful],
    [C0 + 0.9, {...EXPR.cheerful, smile: 0.55}],
  ]);
  const pose = actor({
    hipX: x,
    ground: G,
    hipDrop: drop,
    lean,
    feet: rise < 1 && amp < 0.01 ? {L: {x: P_X - 22 + 10 * rise, y: footY(G) - Math.max(0, -bounce) * 0.6}, R: {x: P_X + 24 - 10 * rise, y: footY(G) - Math.max(0, -bounce) * 0.6}} : g.feet,
    walkDir: 1,
    walkBlend: Math.max(amp, amp2),
    hands: {L: hL, R: hR},
    face: turned(f, 1, 0.35 + 0.5 * Math.max(amp, amp2, toHandle)),
    headTilt: -0.04,
    armStraight: 0.5,
  });
  return pose;
};

export const S01: React.FC<{t: number}> = ({t}) => {
  const [a0, a1] = SHOT.s01Phone;
  const [b0, b1] = SHOT.s01Insert;
  const [c0, c1] = SHOT.s01Ready;
  const buzzOn = t >= SYNC.phoneBuzz[0] && t <= SYNC.phoneBuzz[1];
  const buzz = buzzOn ? Math.sin(t * 2 * Math.PI * 31) * 1.3 : 0;

  if (t < a1) {
    const cam = camera(t, a0, a1 + 0.5, 0.13, 0.17, [-110, -90], [190, 170]);
    const s = shotA(t);
    return (
      <AbsoluteFill style={{backgroundColor: '#0b0806'}}>
        <Room t={t} cam={cam} />
        <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s1sh" sd={6} />}>
          <Furniture phoneOnTable={!s.holding} buzz={buzz} glow={1} door={0} doorGlow={0} />
          <Figure pose={s.pose} id="p" pal={FIG.morning} watch contact={{ground: G, opacity: 0.45}} shadowFilter="s1sh">
            {s.phone ? <PhoneHeld x={s.phone.x + 4} y={s.phone.y - 12} glow={1} /> : null}
          </Figure>
        </Subject>
        <Vignette strength={0.7} />
      </AbsoluteFill>
    );
  }
  if (t < b1) return <PhoneInsert t={t} t0={b0} t1={b1} />;
  const cam = camera(t, c0, c1, 0.13, 0.15, [-90, 10], [190, 190]);
  const door = easeInOutSine(progress(t, SYNC.doorOpen01 - 0.04, SYNC.doorOpen01 + 0.3));
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0806'}}>
      <Room t={t} cam={cam} />
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s1sh" sd={6} />}>
        <Furniture phoneOnTable={false} buzz={0} glow={0} door={door} doorGlow={door * 0.55} />
        <Figure pose={shotC(t)} id="p" pal={FIG.morning} watch contact={{ground: G, opacity: 0.45}} shadowFilter="s1sh" />
      </Subject>
      <Layer cam={cam} D={1}>
        <Glow id="s1doorglow" x={(DOOR.x + DOOR.w / 2) * F} y={(G - DOOR.h / 2) * F} rx={260} ry={420} color="#ffd9a8" opacity={0.25 * door} />
      </Layer>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shot B: the message (insert)
const PhoneInsert: React.FC<{t: number; t0: number; t1: number}> = ({t, t0, t1}) => {
  const u = t - t0;
  const rise = easeOutCubic(progress(u, 0, 0.35));
  const wake = easeInOutSine(progress(u, 0.02, 0.22));
  const push = easeCamera(progress(u, 0, t1 - t0 + 0.4));
  const s = 1 + 0.05 * push;
  const dx = wobble(t * 0.35, 3) * 6;
  const dy = (1 - rise) * 140 + wobble(t * 0.3, 8) * 5;
  const bubble = easeOutCubic(progress(u, 0.12, 0.34));
  const PX = 540 + dx;
  const PY = 930 + dy;
  const pw = 520;
  const ph = 1000;
  return (
    <AbsoluteFill style={{backgroundColor: '#120c08'}}>
      {/* out-of-focus bedroom behind */}
      <AbsoluteFill style={{filter: 'blur(26px)'}}>
        <SkyGrad id="s1ib" stops={[[0, '#2b1f16'], [0.5, '#3a2a1d'], [1, '#140e0a']]} />
        <Svg>
          <rect x={-40} y={160} width={520} height={700} fill="#f2c487" opacity={0.55} />
          <rect x={700} y={1250} width={520} height={600} fill="#5a2420" opacity={0.7} />
          <circle cx={880} cy={420} r={90} fill="#ffdcaa" opacity={0.3} />
        </Svg>
      </AbsoluteFill>
      <Glow id="s1ig" x={540} y={820} rx={700} ry={800} color="#bcd4ff" opacity={0.18 * wake} />
      <AbsoluteFill style={{transform: `scale(${s.toFixed(4)})`, transformOrigin: '540px 900px'}}>
        <Svg>
          <defs>
            <linearGradient id="s1scr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#24262d" />
              <stop offset="1" stopColor="#17181d" />
            </linearGradient>
          </defs>
          {/* forearm + hand from the lower right (figure-white, insert scale) */}
          <path d={`M${PX + 420} ${PY + 980} L${PX + 250} ${PY + 380}`} stroke="#efe4d4" strokeWidth={100} strokeLinecap="round" />
          {/* phone body */}
          <rect x={PX - pw / 2 - 14} y={PY - ph / 2 - 14} width={pw + 28} height={ph + 28} rx={70} fill="#0e0f12" />
          <rect x={PX - pw / 2} y={PY - ph / 2} width={pw} height={ph} rx={58} fill="url(#s1scr)" opacity={0.25 + 0.75 * wake} />
          {/* minimal chat header: an anonymous avatar, no name */}
          <circle cx={PX} cy={PY - ph / 2 + 110} r={34} fill="#4a4d57" opacity={wake} />
          <circle cx={PX} cy={PY - ph / 2 + 101} r={12} fill="#6c707c" opacity={wake} />
          <path d={`M${PX - 20} ${PY - ph / 2 + 132} Q${PX} ${PY - ph / 2 + 108} ${PX + 20} ${PY - ph / 2 + 132}`} fill="#6c707c" opacity={wake} />
          <rect x={PX - pw / 2 + 40} y={PY - ph / 2 + 176} width={pw - 80} height={2} fill="#3a3d45" opacity={wake} />
          {/* thumb + fingers wrapping the edge */}
          <circle cx={PX + pw / 2 + 4} cy={PY + 250} r={62} fill="#efe4d4" />
          <circle cx={PX - pw / 2 - 6} cy={PY + 170} r={30} fill="#e6dacb" />
        </Svg>
        {/* the message (incoming bubble) */}
        <div
          style={{
            position: 'absolute',
            left: PX - pw / 2 + 38,
            top: PY - 230,
            width: pw - 110,
            padding: '30px 34px',
            borderRadius: 38,
            borderBottomLeftRadius: 10,
            background: '#3b3e48',
            color: '#f4f2ee',
            fontFamily: FONT_FAMILY,
            fontWeight: 500,
            fontSize: 50,
            lineHeight: '64px',
            opacity: wake * bubble,
            transform: `translateY(${((1 - bubble) * 30).toFixed(1)}px) scale(${(0.94 + 0.06 * bubble).toFixed(3)})`,
            transformOrigin: 'left bottom',
          }}
        >
          {PHONE_MESSAGE}
        </div>
      </AbsoluteFill>
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

export const CHARS = {pA: (t: number) => shotA(t).pose, pC: (t: number) => shotC(t)};
