// Scene 07 (00:24–00:27): an almost empty street at nightfall. A stranger's bag gives way; he crouches
// to help before he has even thought about it. The stranger leaves; he is left standing alone.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOutSine, easeOutCubic, keys, lerp, progress} from '../../../../src/lib/motion';
import {Vec} from '../../../../src/lib/rig';
import {blink, face, faceKeys, walkPose, withLid} from '../actor';
import {Figure} from '../Figure';
import {Item} from '../props';
import {GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetFront, Subject} from '../StreetSet';
import {FIG, SYNC} from '../timeline';

const F = 1.55;
const G = GROUND_S / F;
const LOOK = LOOKS.night;
const mix = (a: Vec, b: Vec, k: number): Vec => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * progress(t, a, b)));

const ITEMS = [
  {kind: 'orange' as const, rest: 336, pick: 25.12, by: 's'},
  {kind: 'tin' as const, rest: 370, pick: 25.45, by: 'p'},
  {kind: 'apple' as const, rest: 404, pick: 24.98, by: 'p'},
  {kind: 'orange' as const, rest: 452, pick: 25.22, by: 'p'},
];
const GIVE = 26.02;
const TEAR = 24.06; // the bottom of the paper bag gives way
const ITEM_SIZE = 1.45;
const FALL = 0.3; // s from the bag's bottom to the pavement

/** Paper grocery bag held by its handles at (x, y); `tear` 0..1 opens the bottom (flap hinged at the left corner). */
const PaperBag: React.FC<{x: number; y: number; tear: number; full: number; tone: number}> = ({x, y, tear, full, tone}) => {
  const c = `rgb(${Math.round(176 * tone)},${Math.round(146 * tone)},${Math.round(108 * tone)})`;
  const d = `rgb(${Math.round(130 * tone)},${Math.round(102 * tone)},${Math.round(72 * tone)})`;
  const W = 28;
  const H = 70;
  const ang = tear * 78; // flap swings down
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <path d="M-12 10 Q-10 -8 0 -8 Q10 -8 12 10" stroke={d} strokeWidth={3} fill="none" />
      {/* produce peeking over the top while it is still full */}
      {full > 0 ? (
        <g opacity={full}>
          <circle cx={-10} cy={10} r={10} fill={`rgb(${Math.round(196 * tone)},${Math.round(120 * tone)},${Math.round(52 * tone)})`} />
          <circle cx={8} cy={8} r={9} fill={`rgb(${Math.round(150 * tone)},${Math.round(52 * tone)},${Math.round(44 * tone)})`} />
        </g>
      ) : null}
      <path d={`M${-W} 12 L${W} 12 L${W + 3} ${H} L${-W - 3} ${H} Z`} fill={c} />
      <path d={`M${-W} 12 L${W} 12 L${W} 20 L${-W} 20 Z`} fill={d} />
      {/* the bottom flap: torn edge, swinging open */}
      <g transform={`rotate(${ang.toFixed(2)} ${-W - 3} ${H})`}>
        <path d={`M${-W - 3} ${H} L${W + 3} ${H} L${W + 1} ${H + 9} L${W - 8} ${H + 5} L${W - 16} ${H + 11} L${-4} ${H + 6} L${-14} ${H + 10} L${-W - 2} ${H + 7} Z`} fill={d} />
      </g>
      {/* jagged tear line appearing just before it gives way */}
      {tear > 0 ? (
        <path d={`M${-W - 2} ${H - 1} L${-18} ${H - 5} L${-8} ${H} L${4} ${H - 6} L${16} ${H - 1} L${W + 2} ${H - 4}`} stroke="#1a140f" strokeWidth={2.2} fill="none" opacity={Math.min(1, tear * 3)} />
      ) : null}
    </g>
  );
};

const stranger = (t: number) => {
  const crouch = keys(t, [
    [24.72, 0],
    [24.95, 1],
    [25.3, 1],
    [25.6, 0],
  ]);
  const nod = bump(t, 26.1, 26.32);
  const take = keys(t, [
    [25.85, 0],
    [26.02, 1],
    [26.25, 0],
  ]);
  const r = walkPose({
    t,
    x0: 90,
    legs: [
      {t0: 23.7, t1: 24.2, to: 288, ramp: 0.15},
      {t0: 26.3, t1: 27.4, to: 40, ramp: 0.25},
    ],
    ground: G,
    stride: 78,
    drop: crouch * 82,
    torsoFlex: crouch * 0.22,
    headDrop: nod * 5 + crouch * 3,
    face: withLid(
      faceKeys(t, [
        [24.0, face({open: 0.8})],
        [24.25, face({open: 1, browLift: 3, pupil: {x: 0, y: 2}})],
        [24.9, face({open: 0.8, browAngle: -4, pupil: {x: 1, y: 2.2}})],
        [25.9, face({open: 0.85, pupil: {x: 1, y: 0}})],
        [26.2, face({open: 0.8, smile: 0.2, pupil: {x: 1, y: 0}})],
      ]),
      blink(t, [25.7]),
    ),
    facing: t < 26.28 ? 1 : -1,
    turn: 0.7,
    hands: (sh, sw, x, hipY) => {
      const tote = {x: x + 30, y: hipY + 2};
      let R = t < 24.1 ? tote : mix(tote, {x: x + 30, y: hipY - 14}, progress(t, 24.1, 24.35));
      let L = sw.L;
      const reachItem = keys(t, [
        [24.96, 0],
        [25.12, 1],
        [25.28, 0],
      ]);
      L = mix(L, {x: ITEMS[0].rest, y: G - 12}, reachItem);
      R = mix(R, {x: x + 40, y: sh.R.y + 60}, take);
      L = mix(L, {x: x + 18, y: hipY - 6}, Math.min(progress(t, 25.3, 25.6), 1 - progress(t, 26.15, 26.45)));
      return {L, R};
    },
  });
  return r;
};

const protagonist = (t: number) => {
  const crouch = keys(t, [
    [24.52, 0],
    [24.74, 1],
    [25.52, 1],
    [25.8, 0],
  ]);
  const give = keys(t, [
    [25.78, 0],
    [26.0, 1],
    [26.18, 1],
    [26.5, 0],
  ]);
  const reach = (k: number) =>
    ITEMS.filter((it) => it.by === 'p').reduce(
      (acc, it) => {
        const w = bump(t, it.pick - 0.1, it.pick + 0.1);
        return w > acc.w ? {w, x: it.rest} : acc;
      },
      {w: 0, x: 0},
    );
  const r0 = reach(0);
  return walkPose({
    t,
    x0: 700,
    legs: [{t0: 23.5, t1: 24.55, to: 438, ramp: 0.2}],
    ground: G,
    stride: 64,
    lift: 11,
    swing: 12,
    drop: crouch * 84,
    torsoFlex: crouch * 0.22,
    lean: -0.06 * give,
    shrug: -7,
    headDrop: 6 + crouch * 2 + progress(t, 26.4, 27.0) * 4,
    face: withLid(
      faceKeys(t, [
        [24.0, face({open: 0.48, browAngle: -10, pupil: {x: 0, y: 2}})],
        [24.42, face({open: 0.85, browLift: 2, browAngle: -4, pupil: {x: -1, y: 1.5}})],
        [25.6, face({open: 0.7, browAngle: -5, pupil: {x: -1, y: 2}})],
        [26.05, face({open: 0.7, browAngle: -4, smile: 0.25, pupil: {x: -1.5, y: 0}})],
        [26.45, face({open: 0.55, browAngle: -9, pupil: {x: -1.5, y: 0.5}})],
        [27.0, face({open: 0.45, browAngle: -11, pupil: {x: -0.5, y: 2.2}})],
      ]),
      blink(t, [25.1, 26.7]),
    ),
    facing: -1,
    turn: 0.7,
    armStraight: 0.6,
    hands: (sh, sw, x, hipY) => {
      const hold = {x: x - 16, y: hipY - 10};
      let L = t > 24.95 && t < GIVE ? mix(sw.L, hold, progress(t, 24.98, 25.15)) : sw.L;
      let R = sw.R;
      if (r0.w > 0) R = mix(R, {x: r0.x, y: G - 12}, r0.w);
      const out = {x: x - 70, y: sh.L.y + 70};
      L = mix(L, out, give);
      R = mix(R, {x: out.x + 22, y: out.y + 4}, give);
      return {L, R};
    },
  });
};

export const S07: React.FC<{t: number}> = ({t}) => {
  const p = protagonist(t);
  const s = stranger(t);
  const toteAt = {x: s.pose.haR.x, y: s.pose.haR.y};
  // items: fall out of the bag, bounce, roll, get picked up, then go back into the bag
  const items = ITEMS.map((it, i) => {
    const land = SYNC.dropItems[i];
    const fall0 = land - FALL;
    const start = {x: toteAt.x + (i - 1.5) * 10, y: toteAt.y + 66};
    if (t < fall0) return null;
    let pos: Vec;
    if (t < land) {
      const k = progress(t, fall0, land);
      pos = {x: lerp(start.x, start.x + 10 + i * 6, k), y: lerp(start.y, G - 9 * ITEM_SIZE, k * k)};
    } else {
      const roll = easeOutCubic(progress(t, land, land + 0.45));
      const hop = bump(t, land, land + 0.16) * 12;
      pos = {x: lerp(start.x + 10 + i * 6, it.rest, roll), y: G - 9 * ITEM_SIZE - hop};
    }
    let rot = (pos.x - start.x) / 9;
    if (t >= it.pick) {
      const hand = it.by === 'p' ? p.pose.haL : s.pose.haL;
      const k = progress(t, it.pick, it.pick + 0.12);
      pos = mix(pos, {x: hand.x + (i - 2) * 9, y: hand.y - 6 - (i % 2) * 10}, k);
      rot = 0;
    }
    if (it.by === 'p' && t >= GIVE - 0.05) {
      const k = easeInOutSine(progress(t, GIVE - 0.05, GIVE + 0.12));
      pos = mix(pos, {x: toteAt.x, y: toteAt.y + 24}, k);
      if (k >= 1) return null;
    }
    if (it.by === 's' && t >= 25.62) {
      const k = easeInOutSine(progress(t, 25.62, 25.8));
      pos = mix(pos, {x: toteAt.x, y: toteAt.y + 24}, k);
      if (k >= 1) return null;
    }
    return <Item key={i} p={pos} kind={it.kind} rot={rot} tone={0.9} size={ITEM_SIZE} />;
  });
  const cam = {dolly: lerp(0.33, 0.37, progress(t, 24, 27)), offset: {x: lerp(-75, -100, progress(t, 24, 27)), y: 330}};
  return (
    <AbsoluteFill>
      <StreetBack id="s7" look={LOOK} cam={cam} seed={77} t={t} lamps={[560]} />
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s7sh" sd={6} />}>
        <Figure pose={s.pose} id="s" pal={FIG.night} outfit="beanie" cast={{ground: G, skew: -0.9, squash: -0.22, opacity: 0.3}} contact={{ground: G, opacity: 0.5}} shadowFilter="s7sh">
          <PaperBag x={toteAt.x} y={toteAt.y} tone={0.85} tear={easeOutCubic(progress(t, TEAR - 0.06, TEAR + 0.2))} full={1 - progress(t, TEAR + 0.05, TEAR + 0.25)} />
        </Figure>
        <Figure pose={p.pose} id="p" pal={FIG.night} watch cast={{ground: G, skew: 0.5, squash: -0.25, opacity: 0.35}} contact={{ground: G, opacity: 0.5}} shadowFilter="s7sh" />
        {items}
      </Subject>
      <StreetFront look={LOOK} id="s7" />
    </AbsoluteFill>
  );
};

export const CHARS = {p: (t: number) => protagonist(t).pose, s: (t: number) => stranger(t).pose};
