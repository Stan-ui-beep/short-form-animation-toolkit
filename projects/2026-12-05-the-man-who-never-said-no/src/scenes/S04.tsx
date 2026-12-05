// Scene 04 (00:12–00:16): montage of three short favours in late-afternoon light that keeps sinking.
// Each favour is its own shot; his movement gets slower and his shoulders lower from one to the next.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeCamera, easeInOutSine, keys, lerp, progress, wobble} from '../../../../src/lib/motion';
import {Vec} from '../../../../src/lib/rig';
import {EXPR, blink, face, faceKeys, walkPose, withLid} from '../actor';
import {Grade} from '../env';
import {Figure} from '../Figure';
import {Door, Ladder, Sofa} from '../props';
import {FAC_BASE, GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetFront, Subject} from '../StreetSet';
import {FIG, SHOT} from '../timeline';

const F = 1.5;
const G = GROUND_S / F;
const LOOK = LOOKS.golden;
const mix = (a: Vec, b: Vec, k: number): Vec => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * progress(t, a, b)));
const cast = (o: number) => ({ground: G, skew: -1.6, squash: 0.12, opacity: o});

// ------------------------------------------------------------ 4a: carrying a sofa with a neighbour
export const couchPair = (t: number) => {
  const [a, b] = SHOT.s04Couch;
  const sofaX = lerp(250, 400, progress(t, a, b));
  const legs = [{t0: a - 0.4, t1: b + 0.4, to: 0, ramp: 0.01}];
  const lift = (x: number, hipY: number) => ({y: hipY - 6, x});
  const mk = (x0: number, isP: boolean) =>
    walkPose({
      t,
      x0: x0 - 150 * 0.4 / 1.3, // start offscreen-relative so the walk is already in progress at the cut
      legs: [{...legs[0], to: x0 + 150 + (150 * 0.4) / 1.3}],
      ground: G,
      stride: 56,
      lift: 9,
      drop: 4,
      lean: isP ? 0.03 : -0.02,
      shrug: isP ? -5 : 0,
      headDrop: isP ? 4 : 0,
      face: isP ? withLid(face({open: 0.7, browAngle: -5, smile: 0.15}), blink(t, [12.7])) : face({open: 0.85, smile: 0.3}),
      facing: isP ? 1 : 1,
      turn: isP ? 0.5 : 0.8,
      hands: (sh, sw, x, hipY) => {
        const end = isP ? sofaX - 112 : sofaX + 112;
        const y = lift(x, hipY).y;
        return {L: {x: end - 10, y}, R: {x: end + 10, y}};
      },
    });
  const p = mk(250 - 150, true);
  const n = mk(250 + 150, false);
  return {p, n, sofaX};
};

const Couch: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s04Couch;
  const {p, n, sofaX} = couchPair(t);
  const sofaY = (p.pose.haL.y + n.pose.haR.y) / 2 + 12;
  const tilt = Math.atan2(n.pose.haR.y - p.pose.haL.y, 240) * 0.6 + wobble(t * 0.8, 3) * 0.01;
  const cam = {dolly: lerp(0.12, 0.16, easeCamera(progress(t, a, b))), offset: {x: 0, y: 150}};
  return (
    <AbsoluteFill>
      <StreetBack id="s4a" look={LOOK} cam={cam} seed={41} t={t} lamps={[900]} />
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s4sh" sd={5} />}>
        <Figure pose={n.pose} id="n" pal={FIG.golden} outfit="cap" cast={cast(0.32)} contact={{ground: G, opacity: 0.3}} shadowFilter="s4sh" />
        <Figure pose={p.pose} id="p" pal={FIG.golden} watch cast={cast(0.32)} contact={{ground: G, opacity: 0.3}} shadowFilter="s4sh" />
        <Sofa x={sofaX} y={sofaY} tilt={tilt} tone={1.05} />
      </Subject>
      <StreetFront look={LOOK} id="s4a" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 4b: holding a ladder
const LADDER = {x: 480, h: 220};
const WALL = {x0: 380, x1: 780, h: 720};
const Ladder4: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s04Ladder;
  const watch = keys(t, [
    [13.82, 0],
    [13.98, 1],
    [14.22, 1],
    [14.38, 0],
  ]);
  const shake = wobble(t * 3, 9) * 1.2;
  const p = walkPose({
    t,
    x0: 384,
    legs: [],
    ground: G,
    stride: 40,
    drop: 6,
    lean: 0.09,
    shrug: -6,
    headDrop: 5 + watch * 4,
    headTilt: 0.06,
    face: withLid(
      faceKeys(t, [
        [a, face({open: 0.7, browAngle: -4, pupil: {x: 1, y: -2.2}, smile: 0.1})],
        [13.9, face({open: 0.65, browAngle: -7, pupil: {x: -1.4, y: 2.2}})],
        [14.4, face({open: 0.62, browAngle: -7, pupil: {x: 1, y: -2}})],
      ]),
      blink(t, [13.6, 14.5]),
    ),
    facing: 1,
    turn: 0.35,
    hands: (sh) => {
      const rail = (y: number) => ({x: LADDER.x - 32 + (20 * (G - y)) / LADDER.h + shake, y});
      const L = rail(G - 168);
      const R = rail(G - 118);
      return {L: mix(L, {x: sh.neck.x + 4, y: sh.neck.y + 58}, watch), R};
    },
  });
  // the person on the ladder, changing a wall-lamp bulb
  const top = G - LADDER.h + 4;
  const work = Math.sin(t * Math.PI * 2 * 1.3);
  const w = walkPose({
    t,
    x0: LADDER.x + 4,
    legs: [],
    ground: top,
    stride: 30,
    drop: 4,
    lean: -0.05,
    face: face({open: 0.85, pupil: {x: 0, y: -2.4}, shiftY: -3}),
    facing: 1,
    turn: 0.2,
    headTilt: 0.05,
    hands: (sh) => ({L: {x: sh.R.x + 30 + work * 2, y: sh.R.y - 52}, R: {x: sh.R.x + 58 + work * 5, y: sh.R.y - 78 + work * 3}}),
  });
  const lampP = {x: w.sh.R.x + 64, y: w.sh.R.y - 92};
  const cam = {dolly: lerp(0.1, 0.14, easeCamera(progress(t, a, b))), offset: {x: 120, y: 60}};

  return (
    <AbsoluteFill>
      <StreetBack id="s4b" look={LOOK} cam={cam} seed={47} t={t} />
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s4sh" sd={5} />}>
        {/* the building wall the lamp is mounted on (taller than the background facades) */}
        <rect x={WALL.x0} y={G - WALL.h} width={WALL.x1 - WALL.x0} height={WALL.h} fill={LOOK.facade.walls[1]} />
        <rect x={WALL.x0} y={G - WALL.h} width={10} height={WALL.h} fill={LOOK.facade.shadow} opacity={0.5} />
        <rect x={WALL.x0} y={G - 14} width={WALL.x1 - WALL.x0} height={14} fill={LOOK.facade.trim} />
        <rect x={WALL.x0 + 30} y={G - WALL.h + 60} width={70} height={110} fill={LOOK.facade.window} />
        <rect x={WALL.x0 + 24} y={G - WALL.h + 170} width={82} height={7} fill={LOOK.facade.trim} />
        {/* wall lamp being repaired: bracket fixed to the wall */}
        <rect x={lampP.x - 3} y={lampP.y - 46} width={6} height={30} fill="#1e1914" />
        <rect x={lampP.x - 3} y={lampP.y - 46} width={40} height={5} fill="#1e1914" />
        <rect x={lampP.x + 34} y={lampP.y - 56} width={10} height={26} rx={2} fill="#1e1914" />
        <path d={`M${lampP.x - 18} ${lampP.y - 16} L${lampP.x + 18} ${lampP.y - 16} L${lampP.x + 12} ${lampP.y + 4} L${lampP.x - 12} ${lampP.y + 4} Z`} fill="#3a2e24" />
        <ellipse cx={lampP.x} cy={lampP.y + 6} rx={7} ry={5} fill="#d9c9a0" opacity={0.7} />
        <Ladder x={LADDER.x} y={G} h={LADDER.h} color="#c9b08a" edge="#3a2a1e" />
        <Figure pose={w.pose} id="w" pal={FIG.golden} outfit="scarf" cast={null} contact={null} />
        <Figure pose={p.pose} id="p" pal={FIG.golden} watch cast={cast(0.3)} contact={{ground: G, opacity: 0.3}} shadowFilter="s4sh" />
      </Subject>
      <StreetFront look={LOOK} id="s4b" />
      <Grade color="#3a2a40" opacity={0.18} mode="multiply" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 4c: holding a door while people keep passing
const DOOR = {x: 470, w: 80, h: 372};
const PASSERS = [
  {t0: 14.7, x0: 720, outfit: 'none' as const},
  {t0: 15.05, x0: 760, outfit: 'cap' as const},
  {t0: 15.45, x0: 740, outfit: 'beanie' as const},
];
const DoorHold: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s04Door;
  const watch = keys(t, [
    [15.5, 0],
    [15.66, 1],
    [15.9, 1],
    [16.0, 1],
  ]);
  const nods = PASSERS.map((q) => bump(t, q.t0 + 0.45, q.t0 + 0.75));
  const p = walkPose({
    t,
    x0: 398,
    legs: [],
    ground: G,
    stride: 40,
    drop: 8,
    shrug: -8,
    headDrop: 6 + watch * 3 + Math.max(...nods) * 4,
    face: withLid(
      faceKeys(t, [
        [a, face({open: 0.7, smile: 0.35, browAngle: -4})],
        [15.2, face({open: 0.62, smile: 0.25, browAngle: -6})],
        [15.7, face({open: 0.55, browAngle: -9, pupil: {x: -1.5, y: 2.2}})],
      ]),
      blink(t, [15.3]),
    ),
    facing: 1,
    turn: 0.55 * (1 - watch),
    hands: (sh, sw) => ({L: mix(sw.L, {x: sh.neck.x - 8, y: sh.neck.y + 64}, watch), R: {x: DOOR.x + 14, y: G - DOOR.h * 0.47}}),
    armStraight: 0.7,
  });
  const passers = PASSERS.map((q, i) => {
    const enter = progress(t, q.t0 + 0.75, q.t0 + 1.05);
    const r = walkPose({
      t,
      x0: q.x0,
      legs: [{t0: q.t0 - 0.2, t1: q.t0 + 0.95, to: DOOR.x + DOOR.w / 2 + 4, ramp: 0.15}],
      ground: G,
      stride: 82,
      face: face({open: 0.85, smile: nods[i] * 0.3}),
      facing: -1,
      turn: 0.8,
      headDrop: nods[i] * 4,
    });
    return {pose: r.pose, enter, outfit: q.outfit, started: t >= q.t0 - 0.2};
  });
  const cam = {dolly: lerp(0.12, 0.17, easeCamera(progress(t, a, b))), offset: {x: 60, y: 120}};
  return (
    <AbsoluteFill>
      <StreetBack id="s4c" look={LOOK} cam={cam} seed={53} t={t} gaps={[[620, 860]]} lamps={[200]}>
        <rect x={DOOR.x * F - 80} y={FAC_BASE - 640} width={DOOR.w * F + 160} height={640} fill="#6a5242" />
        <rect x={DOOR.x * F - 80} y={FAC_BASE - 640} width={DOOR.w * F + 160} height={14} fill="#3e2f25" />
        <rect x={DOOR.x * F - 30} y={FAC_BASE - DOOR.h * F - 60} width={DOOR.w * F + 60} height={26} fill="#3e2f25" />
        <g transform={`scale(${F})`}>
          <Door x={DOOR.x} y={FAC_BASE / F} w={DOOR.w} h={DOOR.h} open={0.82} panel="#4a382c" frame="#8a735e" inside="#1a120c" insideGlow={0.05} />
        </g>
      </StreetBack>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s4sh" sd={5} />}>
        {passers.map((q, i) =>
          q.started && q.enter < 0.999 ? (
            <g key={i} filter={`brightness(${(1 - 0.85 * easeInOutSine(q.enter)).toFixed(3)})`} style={{filter: `brightness(${(1 - 0.88 * easeInOutSine(q.enter)).toFixed(3)})`}}>
              <Figure pose={q.pose} id={`q${i}`} pal={FIG.golden} outfit={q.outfit} cast={cast(0.28 * (1 - q.enter))} contact={{ground: G, opacity: 0.28 * (1 - q.enter)}} shadowFilter="s4sh" />
            </g>
          ) : null,
        )}
        <Figure pose={p.pose} id="p" pal={FIG.golden} watch cast={cast(0.3)} contact={{ground: G, opacity: 0.3}} shadowFilter="s4sh" />
      </Subject>
      <StreetFront look={LOOK} id="s4c" />
      <Grade color="#2a2038" opacity={0.3} mode="multiply" />
    </AbsoluteFill>
  );
};

export const S04: React.FC<{t: number}> = ({t}) => {
  if (t < SHOT.s04Couch[1]) return <Couch t={t} />;
  if (t < SHOT.s04Ladder[1]) return <Ladder4 t={t} />;
  return <DoorHold t={t} />;
};

void EXPR;

export const CHARS = {p: (t: number) => couchPair(t).p.pose, n: (t: number) => couchPair(t).n.pose};
