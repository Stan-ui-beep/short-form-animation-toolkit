// Scene 03 (00:08–00:12): the shopkeeper casually asks for help with boxes; he checks the time,
// hesitates, agrees — and gets handed one more box. Afternoon light.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOutSine, keys, lerp, progress, wobble} from '../../../../src/lib/motion';
import {Vec} from '../../../../src/lib/rig';
import {EXPR, blink, face, faceKeys, walkPose, withLid} from '../actor';
import {Figure} from '../Figure';
import {Box} from '../props';
import {FAC_BASE, GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetFront, Subject} from '../StreetSet';
import {FIG, SYNC} from '../timeline';

const F = 1.45;
const G = GROUND_S / F;
const LOOK = LOOKS.afternoon;
const CAST = {ground: G, skew: -0.9, squash: 0.16, opacity: 0.34};
const SHOP = {x0: 470, x1: 800};
const DOORWAY = {x: 640, w: 80, h: 372};
const STACK_X = 560;
const EXTRA_X = 668;
const BOX = {w: 66, h: 46};

const mix = (a: Vec, b: Vec, k: number): Vec => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * progress(t, a, b)));

const LIFT = 10.37;
const protagonist = (t: number) => {
  const watch1 = keys(t, [
    [8.32, 0],
    [8.5, 1],
    [8.78, 1],
    [8.95, 0],
  ]);
  const watch2 = keys(t, [
    [9.4, 0],
    [9.55, 1],
    [9.72, 1],
    [9.86, 0],
  ]);
  const watch = Math.max(watch1, watch2);
  const squat = keys(t, [
    [10.2, 0],
    [10.34, 1],
    [10.38, 1],
    [10.58, 0],
  ]);
  const load = t >= LIFT;
  const sag = load ? bump(t, SYNC.boxThud - 0.02, SYNC.boxThud + 0.35) * 12 + (t > SYNC.boxThud ? 5 : 0) : 0;
  const f = faceKeys(t, [
    [8.0, {...EXPR.cheerful, smile: 0.45}],
    [8.4, face({open: 0.85, browLift: 1, smile: 0.2})],
    [8.95, face({open: 0.85, browLift: 1, smile: 0.2})],
    [9.15, face({open: 0.9, browLift: 2.5, smile: 0.3})],
    [9.45, EXPR.unsure],
    [9.85, EXPR.unsure],
    [10.0, {...EXPR.relaxed, smile: 0.35}],
    [10.45, {...EXPR.relaxed, smile: 0.35}],
    [10.6, face({open: 0.9, browLift: 3, browAngle: -6})],
    [11.0, face({open: 0.75, browAngle: -4, smile: 0.2})],
  ]);
  const nod = bump(t, 9.86, 10.06);
  const sigh = bump(t, 9.5, 9.9);
  const facing = t < 8.98 ? 1 : t < 9.35 ? 1 : t < 9.9 ? (t < 9.62 ? 1 : -1) : 1;
  return walkPose({
    t,
    x0: 90,
    legs: [
      {t0: 8.0, t1: 8.98, to: 395, ramp: 0.3},
      {t0: 9.88, t1: 10.24, to: 504, ramp: 0.16},
      {t0: 10.62, t1: 12.0, to: 676, ramp: 0.25},
    ],
    ground: G,
    stride: t > 10.5 ? 60 : 84,
    lift: t > 10.5 ? 11 : 16,
    swing: 22,
    drop: squat * 80 + sag,
    lean: load ? -0.04 : 0,
    torsoFlex: squat * 0.2,
    shrug: sigh * 6 - (load ? 3 : 0),
    headDrop: watch * 4 + nod * 7,
    face: withLid({...f, shiftY: (f.shiftY ?? 0) + watch * 4, pupil: {x: f.pupil.x - watch * 1.5, y: f.pupil.y + watch * 2}}, blink(t, [9.25, 11.2])),
    facing,
    turn: t > 9.62 && t < 9.9 ? 0.5 : 0.85,
    hands: (sh, sw, x, hipY) => {
      const wrist = {x: sh.neck.x - 8, y: sh.neck.y + 62};
      let h = {L: mix(sw.L, wrist, watch), R: sw.R};
      const boxSides = {L: {x: STACK_X - BOX.w / 2 - 2, y: G - BOX.h * 0.7}, R: {x: STACK_X + BOX.w / 2 + 2, y: G - BOX.h * 0.7}};
      if (!load) {
        const k = easeInOutSine(squat);
        h = {L: mix(h.L, boxSides.L, k), R: mix(h.R, boxSides.R, k)};
      } else {
        const hold = {L: {x: x - BOX.w / 2 - 2, y: hipY - 40}, R: {x: x + BOX.w / 2 + 2, y: hipY - 40}};
        const k = easeInOutSine(1 - squat);
        h = {L: mix(boxSides.L, hold.L, k), R: mix(boxSides.R, hold.R, k)};
      }
      return h;
    },
  });
};

const shopkeeper = (t: number) => {
  const wave = keys(t, [
    [8.62, 0],
    [8.8, 1],
    [9.02, 1],
    [9.3, 0],
  ]);
  const point = keys(t, [
    [9.12, 0],
    [9.36, 1],
    [9.55, 1],
    [9.75, 0],
  ]);
  const fetch = keys(t, [
    [9.95, 0],
    [10.12, 1],
    [10.2, 1],
    [10.32, 0],
  ]);
  const holding = t >= 10.18 && t < SYNC.boxThud;
  const place = keys(t, [
    [10.28, 0],
    [SYNC.boxThud, 1],
    [10.62, 0],
  ]);
  const f = faceKeys(t, [
    [8.0, face({open: 0.8, smile: 0.35})],
    [8.7, face({open: 0.9, smile: 0.6, browLift: 2.5})],
    [10.0, face({open: 0.85, smile: 0.5, browLift: 1})],
    [10.7, face({open: 0.85, smile: 0.65, browLift: 2})],
  ]);
  const r = walkPose({
    t,
    x0: 622,
    legs: [
      {t0: 10.55, t1: 11.1, to: 752, ramp: 0.2},
    ],
    ground: G,
    stride: 70,
    swing: 0,
    drop: fetch * 70,
    torsoFlex: fetch * 0.2,
    lean: -0.06 + place * -0.12,
    face: withLid(f, blink(t, [8.3, 11.4])),
    facing: t < 10.55 || t > 11.15 ? -1 : 1,
    turn: 0.75,
    hands: (sh, sw, x, hipY) => {
      const pockets = {L: {x: x - 24, y: hipY + 10}, R: {x: x + 24, y: hipY + 10}};
      let h = pockets;
      const waveH = {x: sh.R.x + 26 + Math.sin(t * Math.PI * 2 * 2.6) * 14, y: sh.R.y - 70};
      h = {L: h.L, R: mix(h.R, waveH, wave)};
      h = {L: h.L, R: mix(h.R, {x: sh.R.x - 110, y: sh.R.y + 40}, point)};
      const boxSides = {L: {x: EXTRA_X - BOX.w / 2 - 2, y: G - BOX.h * 0.7}, R: {x: EXTRA_X + BOX.w / 2 + 2, y: G - BOX.h * 0.7}};
      h = {L: mix(h.L, boxSides.L, easeInOutSine(fetch)), R: mix(h.R, boxSides.R, easeInOutSine(fetch))};
      const carryK = keys(t, [
        [10.12, 0],
        [10.3, 1],
        [SYNC.boxThud, 1],
        [10.66, 0],
      ]);
      const carry = {L: {x: x - BOX.w / 2 - 2, y: hipY - 40}, R: {x: x + BOX.w / 2 + 2, y: hipY - 40}};
      h = {L: mix(h.L, carry.L, carryK), R: mix(h.R, carry.R, carryK)};
      return h;
    },
  });
  return {...r, holding};
};

export const S03: React.FC<{t: number}> = ({t}) => {
  const ox = keys(t, [
    [8.0, 0],
    [9.0, 60],
    [10.5, 140],
    [12.0, 240],
  ]);
  const cam = {dolly: lerp(0.14, 0.19, progress(t, 8, 12)), offset: {x: ox, y: 130}};
  const p = protagonist(t);
  const s = shopkeeper(t);
  const load = t >= LIFT;
  // P's stack: two boxes, then a third placed on top by the shopkeeper
  const pHold = {x: (p.pose.haL.x + p.pose.haR.x) / 2, y: (p.pose.haL.y + p.pose.haR.y) / 2 + 26};
  const stack = load ? pHold : {x: STACK_X, y: G};
  const sHold = {x: (s.pose.haL.x + s.pose.haR.x) / 2, y: (s.pose.haL.y + s.pose.haR.y) / 2 + 26};
  const placing = progress(t, 10.3, SYNC.boxThud);
  const extra =
    t < 10.18
      ? {x: EXTRA_X, y: G}
      : t < SYNC.boxThud
        ? {x: lerp(sHold.x, stack.x, easeInOutSine(placing)), y: lerp(sHold.y, stack.y - BOX.h * 2, easeInOutSine(placing)) - Math.sin(Math.PI * placing) * 30}
        : {x: stack.x, y: stack.y - BOX.h * 2};
  const wob = load ? wobble(t * 0.9, 2) * 0.03 : 0;
  const tone = 0.92;
  return (
    <AbsoluteFill>
      <StreetBack id="s3" look={LOOK} cam={cam} seed={33} t={t} gaps={[[640, 1220]]} lamps={[180]}>
        {/* the shop: deep green front, awning, warm window, open doorway */}
        <rect x={SHOP.x0 * F} y={FAC_BASE - 860} width={(SHOP.x1 - SHOP.x0) * F} height={860} fill="#3c4641" />
        <rect x={SHOP.x0 * F} y={FAC_BASE - 860} width={(SHOP.x1 - SHOP.x0) * F} height={14} fill="#262c29" />
        <rect x={SHOP.x0 * F + 30} y={FAC_BASE - 810} width={(SHOP.x1 - SHOP.x0) * F - 60} height={90} rx={4} fill="#2b322f" />
        <polygon
          points={`${SHOP.x0 * F - 10},${FAC_BASE - 660} ${SHOP.x1 * F + 10},${FAC_BASE - 660} ${SHOP.x1 * F + 40},${FAC_BASE - 570} ${SHOP.x0 * F - 40},${FAC_BASE - 570}`}
          fill="#7a3b2e"
        />
        {Array.from({length: 9}, (_, i) => (
          <rect key={i} x={SHOP.x0 * F - 30 + i * 56} y={FAC_BASE - 572} width={28} height={18} fill="#d9c7a6" opacity={0.85} />
        ))}
        <rect x={SHOP.x0 * F + 22} y={FAC_BASE - 520} width={(DOORWAY.x - SHOP.x0) * F - 44} height={440} fill="#e6bd7e" />
        <rect x={SHOP.x0 * F + 22} y={FAC_BASE - 520} width={(DOORWAY.x - SHOP.x0) * F - 44} height={440} fill="#6b4a2a" opacity={0.35} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={SHOP.x0 * F + 34} y={FAC_BASE - 430 + i * 120} width={(DOORWAY.x - SHOP.x0) * F - 68} height={8} fill="#4a3220" />
        ))}
        {Array.from({length: 12}, (_, i) => (
          <rect key={i} x={SHOP.x0 * F + 44 + (i % 6) * 34} y={FAC_BASE - 462 + Math.floor(i / 6) * 120} width={20} height={30} fill={['#8c5a3a', '#6d7a55', '#a8875a'][i % 3]} />
        ))}
        <rect x={SHOP.x0 * F + 14} y={FAC_BASE - 80} width={(DOORWAY.x - SHOP.x0) * F - 28} height={80} fill="#2b322f" />
        <rect x={DOORWAY.x * F - 12} y={FAC_BASE - DOORWAY.h * F - 12} width={DOORWAY.w * F + 24} height={DOORWAY.h * F + 12} fill="#262c29" />
        <rect x={DOORWAY.x * F} y={FAC_BASE - DOORWAY.h * F} width={DOORWAY.w * F} height={DOORWAY.h * F} fill="#1c1510" />
        <rect x={DOORWAY.x * F} y={FAC_BASE - DOORWAY.h * F} width={DOORWAY.w * F} height={DOORWAY.h * F} fill="#d99b55" opacity={0.12} />
      </StreetBack>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s3sh" sd={5} />}>
        {!load ? (
          <>
            <Box x={STACK_X} y={G} w={BOX.w} h={BOX.h} tone={tone} />
            <Box x={STACK_X} y={G - BOX.h} w={BOX.w} h={BOX.h} tone={tone * 0.95} />
          </>
        ) : null}
        <Figure pose={s.pose} id="s" pal={FIG.afternoon} outfit="apron" cast={CAST} contact={{ground: G, opacity: 0.35}} shadowFilter="s3sh" />
        {t < 10.18 ? <Box x={extra.x} y={extra.y} w={BOX.w} h={BOX.h} tone={tone} /> : null}
        <Figure pose={p.pose} id="p" pal={FIG.afternoon} watch cast={CAST} contact={{ground: G, opacity: 0.35}} shadowFilter="s3sh">
          {load ? (
            <>
              <Box x={stack.x} y={stack.y} w={BOX.w} h={BOX.h} tone={tone} tilt={wob} />
              <Box x={stack.x + 2} y={stack.y - BOX.h} w={BOX.w} h={BOX.h} tone={tone * 0.95} tilt={wob} />
            </>
          ) : null}
        </Figure>
        {t >= 10.18 ? <Box x={extra.x} y={extra.y} w={BOX.w} h={BOX.h} tone={tone * 1.03} tilt={t >= SYNC.boxThud ? wob * 1.4 : -0.05} /> : null}
      </Subject>
      <StreetFront look={LOOK} id="s3" />
    </AbsoluteFill>
  );
};

export const CHARS = {p: (t: number) => protagonist(t).pose, s: (t: number) => shopkeeper(t).pose};
