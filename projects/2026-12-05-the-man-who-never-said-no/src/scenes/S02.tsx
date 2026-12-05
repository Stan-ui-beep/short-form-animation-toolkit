// Scene 02 (00:04–00:08): he helps the elderly neighbour carry her groceries. Bright daylight.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOutSine, keys, lerp, progress, smootherstep, wobble} from '../../../../src/lib/motion';
import {EXPR, blink, face, faceKeys, footY, mixFace, vecKeys, walkPose, withLid} from '../actor';
import {Figure} from '../Figure';
import {Door, GroceryBag} from '../props';
import {FAC_BASE, GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetFront, Subject} from '../StreetSet';
import {FIG, SYNC} from '../timeline';

const F = 1.45;
const G = GROUND_S / F;
const DOOR = {x: 690, w: 80, h: 372};
const BAG0 = [440, 468];
const BAG_END = [612, 640];
const LOOK = LOOKS.day;
const CAST = {ground: G, skew: -0.5, squash: 0.2, opacity: 0.3};

const protagonist = (t: number) => {
  const bend = keys(t, [
    [5.28, 0],
    [5.52, 1],
    [5.62, 1],
    [5.86, 0],
    [7.14, 0],
    [7.34, 1],
    [7.4, 1],
    [7.6, 0],
  ]);
  const carrying = t >= 5.55 && t < 7.37;
  const offer = keys(t, [
    [5.0, 0],
    [5.15, 1],
    [5.3, 0],
  ]);
  const f = faceKeys(t, [
    [4.0, EXPR.cheerful],
    [4.9, EXPR.cheerful],
    [5.1, face({open: 0.95, browLift: 3.5, browAngle: -4, smile: 0.25})],
    [5.5, EXPR.relaxed],
    [7.6, EXPR.relaxed],
    [7.75, {...EXPR.cheerful, smile: 0.7}],
  ]);
  const r = walkPose({
    t,
    x0: 110,
    legs: [
      {t0: 4.0, t1: 4.95, to: 395, ramp: 0.25},
      {t0: 5.86, t1: 7.14, to: 600, ramp: 0.25},
    ],
    ground: G,
    stride: 88,
    lift: 18,
    swing: carrying ? 0 : 26,
    drop: bend * 78,
    lean: bend * 0.3,
    torsoFlex: bend * 0.25,
    face: withLid(f, blink(t, [4.35, 6.6])),
    turn: 0.85,
    headDrop: bend * 4 + 3 * Math.sin(Math.PI * progress(t, 7.65, 7.9)),
    hands: (sh, sw, x, hipY) => {
      const bags = t < 6.5 ? BAG0 : BAG_END;
      const ground = {L: {x: bags[0], y: G - 76}, R: {x: bags[1], y: G - 76}};
      const carry = {L: {x: x - 30, y: hipY + 14}, R: {x: x + 30, y: hipY + 14}};
      const offerH = {L: {x: sh.L.x + 22, y: sh.L.y + 92}, R: {x: sh.R.x + 40, y: sh.R.y + 78}};
      let base = carrying ? carry : sw;
      base = {
        L: {x: lerp(base.L.x, offerH.L.x, offer), y: lerp(base.L.y, offerH.L.y, offer)},
        R: {x: lerp(base.R.x, offerH.R.x, offer), y: lerp(base.R.y, offerH.R.y, offer)},
      };
      const k = easeInOutSine(bend);
      return {
        L: {x: lerp(base.L.x, ground.L.x, k), y: lerp(base.L.y, ground.L.y, k)},
        R: {x: lerp(base.R.x, ground.R.x, k), y: lerp(base.R.y, ground.R.y, k)},
      };
    },
  });
  return {...r, carrying};
};

const neighbour = (t: number) => {
  const struggle = keys(t, [
    [4.0, 1],
    [4.45, 1],
    [4.62, 0],
    [4.8, 0],
    [4.95, 0.8],
    [5.08, 0],
  ]);
  const pat = keys(t, [
    [7.52, 0],
    [7.7, 1],
    [7.8, 1],
    [8.0, 0],
  ]);
  const door = keys(t, [
    [7.3, 0],
    [7.45, 1],
    [7.6, 0],
  ]);
  const tug = struggle * wobble(t * 1.4, 5) * 4;
  const f = mixFace(
    faceKeys(t, [
      [4.0, face({open: 0.6, browAngle: -10, browLift: -1})],
      [5.0, face({open: 0.65, browAngle: -8})],
      [5.15, face({open: 0.9, browLift: 3, browAngle: -4})],
      [5.6, face({open: 0.8, smile: 0.45, browLift: 1})],
    ]),
    face({open: 0.8, smile: 0.6, browLift: 2}),
    pat,
  );
  // faces left toward the bags and him, right while walking to her door, left again for the thanks
  const facing = t < 5.65 ? -1 : t < 7.55 ? 1 : -1;
  const turn = t < 5.65 ? 0.7 : t < 7.55 ? 0.6 : lerp(0.2, 0.75, progress(t, 7.55, 7.68)) * (t > 7.92 ? 0.3 : 1);
  return walkPose({
    t,
    x0: 520,
    legs: [{t0: 5.68, t1: 7.25, to: 694, ramp: 0.3}],
    ground: G,
    stride: 52,
    lift: 10,
    swing: 10,
    drop: 6 + struggle * 34,
    lean: lerp(-0.12, 0.12, smootherstep(progress(t, 5.5, 5.85))) - struggle * 0.26,
    torsoFlex: 0.08 + struggle * 0.18,
    shrug: -3,
    headDrop: 5,
    headTilt: 0.05,
    face: withLid(f, blink(t, [6.2])),
    facing,
    turn,
    hands: (sh, sw, x) => {
      const pull = {L: {x: BAG0[0] + 4, y: G - 70 - tug}, R: {x: BAG0[1] + 2, y: G - 72 - tug}};
      const back = {L: {x: sh.L.x - 14, y: sh.L.y + 118}, R: {x: x + 24, y: sh.R.y + 98}};
      let h = vecPair(vecPair(back, pull, struggle), sw, smootherstep(progress(t, 5.05, 5.45)));
      if (door > 0) h = {L: h.L, R: vecPair1(h.R, {x: DOOR.x + DOOR.w - 10, y: G - DOOR.h * 0.47}, door)};
      if (pat > 0) h = {L: vecPair1(h.L, {x: x - 52, y: sh.L.y + 30}, pat), R: h.R};
      return h;
    },
  });
};

const vecPair1 = (a: {x: number; y: number}, b: {x: number; y: number}, k: number) => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const vecPair = (a: {L: {x: number; y: number}; R: {x: number; y: number}}, b: typeof a, k: number) => ({
  L: vecPair1(a.L, b.L, k),
  R: vecPair1(a.R, b.R, k),
});

export const S02: React.FC<{t: number}> = ({t}) => {
  const ox = keys(t, [
    [4.0, 0],
    [5.0, 30],
    [6.0, 140],
    [7.2, 250],
    [8.0, 270],
  ]);
  const cam = {dolly: lerp(0.14, 0.18, progress(t, 4, 8)), offset: {x: ox, y: 130}};
  const p = protagonist(t);
  const n = neighbour(t);
  const doorOpen = easeInOutSine(progress(t, SYNC.neighbourDoor - 0.12, SYNC.neighbourDoor + 0.25));
  const sway = (k: number) => wobble(t * 1.5, k) * 0.06;
  const bagsAt = p.carrying
    ? [
        {x: p.pose.haL.x, y: p.pose.haL.y - 4, tilt: sway(1)},
        {x: p.pose.haR.x, y: p.pose.haR.y - 4, tilt: sway(2)},
      ]
    : t < 5.55
      ? [
          {x: BAG0[0], y: G - 74, tilt: 0},
          {x: BAG0[1], y: G - 74, tilt: 0},
        ]
      : [
          {x: BAG_END[0], y: G - 74, tilt: 0},
          {x: BAG_END[1], y: G - 74, tilt: 0},
        ];
  // the bag she tugs at lifts a little
  if (t < 5.1) bagsAt[0].y -= Math.max(0, wobble(t * 1.4, 5) * 4) * 0.7;
  return (
    <AbsoluteFill>
      <StreetBack id="s2" look={LOOK} cam={cam} seed={21} t={t} gaps={[[960, 1150]]} lamps={[300]}>
        {/* her front door (screen units on the facade plane) */}
        <rect x={DOOR.x * F - 60} y={FAC_BASE - 700} width={DOOR.w * F + 120} height={700} fill="#7d7468" />
        <rect x={DOOR.x * F - 60} y={FAC_BASE - 700} width={DOOR.w * F + 120} height={14} fill="#55504a" />
        <rect x={DOOR.x * F - 34} y={FAC_BASE - 650} width={DOOR.w * F + 68} height={56} rx={4} fill="#3b3f44" />
        <g transform={`scale(${F})`}>
          <Door x={DOOR.x} y={FAC_BASE / F} w={DOOR.w} h={DOOR.h} open={doorOpen} panel="#3f4c55" frame="#5e5850" inside="#2a2622" insideGlow={0.12 * doorOpen} />
        </g>
        <rect x={DOOR.x * F - 30} y={FAC_BASE - 6} width={DOOR.w * F + 60} height={14} fill="#6b655d" />
      </StreetBack>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s2sh" sd={5} />}>
        <Figure pose={n.pose} id="n" pal={FIG.day} outfit="shawl" cast={CAST} contact={{ground: G, opacity: 0.35}} shadowFilter="s2sh" />
        {!p.carrying
          ? bagsAt.map((b, i) => <GroceryBag key={i} x={b.x} y={b.y} tilt={b.tilt} />)
          : null}
        <Figure pose={p.pose} id="p" pal={FIG.day} watch cast={CAST} contact={{ground: G, opacity: 0.35}} shadowFilter="s2sh">
          {p.carrying ? bagsAt.map((b, i) => <GroceryBag key={i} x={b.x} y={b.y} tilt={b.tilt} />) : null}
        </Figure>
      </Subject>
      <StreetFront look={LOOK} id="s2" />
    </AbsoluteFill>
  );
};

void footY;
void vecKeys;

export const CHARS = {p: (t: number) => protagonist(t).pose, n: (t: number) => neighbour(t).pose};
