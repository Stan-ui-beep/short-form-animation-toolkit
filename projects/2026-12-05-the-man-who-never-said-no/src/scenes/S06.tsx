// Scene 06 (00:21–00:24): walking back at dusk (now right-to-left) past the people he helped.
// The neighbour and the shopkeeper glance at him for a moment and go back to what they are doing.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {keys, lerp, progress} from '../../../../src/lib/motion';
import {Vec} from '../../../../src/lib/rig';
import {blink, face, faceKeys, walkPose, withLid} from '../actor';
import {Figure} from '../Figure';
import {Door} from '../props';
import {FAC_BASE, GROUND_S, LOOKS, SoftShadowFilter, StreetBack, StreetFront, Subject} from '../StreetSet';
import {FIG} from '../timeline';

const F = 1.45;
const G = GROUND_S / F;
const LOOK = LOOKS.dusk;
const N_DOOR = {x: 760, w: 80, h: 372};
const SHOP = {x0: 180, x1: 520};
const mix = (a: Vec, b: Vec, k: number): Vec => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * progress(t, a, b)));

export const chars06 = (t: number) => {
  const p = walkPose({
    t,
    x0: 1000,
    legs: [{t0: 20.6, t1: 24.4, to: 250, ramp: 0.01}],
    ground: G,
    stride: 64,
    lift: 11,
    swing: 12,
    shrug: -8,
    headDrop: 6,
    face: withLid(
      faceKeys(t, [
        [21.0, face({open: 0.5, browAngle: -10, pupil: {x: 0, y: 2}})],
        [21.45, face({open: 0.6, browAngle: -7, pupil: {x: 1.5, y: 0}})], // looks up at her
        [21.95, face({open: 0.6, browAngle: -7, pupil: {x: 1.5, y: 0}})],
        [22.25, face({open: 0.48, browAngle: -11, pupil: {x: 0, y: 2}})],
        [22.75, face({open: 0.6, browAngle: -7, pupil: {x: -0.5, y: 0}})], // and at him
        [23.25, face({open: 0.6, browAngle: -7, pupil: {x: -0.5, y: 0}})],
        [23.6, face({open: 0.45, browAngle: -11, pupil: {x: 0, y: 2.2}})],
      ]),
      blink(t, [22.4, 23.8]),
    ),
    turn: 0.55,
    armStraight: 0.8,
  });

  // neighbour at her door: a short glance, then she turns back and goes in
  const nGlance = keys(t, [
    [21.55, 0],
    [21.68, 1],
    [21.92, 1],
    [22.08, 0],
  ]);
  const nDoor = keys(t, [
    [22.1, 0],
    [22.5, 1],
  ]);
  const n = walkPose({
    t,
    x0: N_DOOR.x + 6,
    legs: [],
    ground: G,
    stride: 30,
    drop: 6,
    shrug: -3,
    headDrop: 5,
    face: face({open: 0.7, browLift: nGlance * 1.5, pupil: {x: nGlance * 1.5, y: 0}}),
    facing: 1,
    turn: lerp(0.9, 0.35, nGlance),
    hands: (sh, sw) => ({L: sw.L, R: mix({x: N_DOOR.x + N_DOOR.w - 12, y: G - N_DOOR.h * 0.47}, {x: N_DOOR.x + N_DOOR.w - 12, y: G - N_DOOR.h * 0.47}, 1)}),
  });
  const nIn = progress(t, 22.35, 22.75); // she slips inside and the door closes after her

  // shopkeeper pulling the shutter down; one brief look over his shoulder
  const shutter = keys(t, [
    [21.0, 0.25],
    [22.7, 0.7],
    [23.25, 0.72],
    [24.0, 0.98],
  ]);
  const sGlance = keys(t, [
    [22.75, 0],
    [22.88, 1],
    [23.1, 1],
    [23.25, 0],
  ]);
  const shutterY = (FAC_BASE - 560 + shutter * 520) / F;
  const s = walkPose({
    t,
    x0: 430,
    legs: [],
    ground: G,
    stride: 30,
    lean: 0,
    face: face({open: 0.8, smile: sGlance * 0.15}),
    facing: 1,
    turn: lerp(0.0, 0.8, sGlance),
    headTilt: -0.05,
    hands: (sh) => {
      const y = Math.min(shutterY + 4, sh.L.y + 40);
      return {L: {x: sh.L.x - 26, y: Math.max(y, sh.L.y - 110)}, R: {x: sh.R.x + 26, y: Math.max(y, sh.R.y - 110)}};
    },
  });

  return {p, n, s, nIn, shutter};
};

export const S06: React.FC<{t: number}> = ({t}) => {
  const {p, n, s, nIn, shutter} = chars06(t);
  const ox = (p.x * F - 540) * 0.92;
  const cam = {dolly: 0.15, offset: {x: ox, y: 130}};
  const doorOpen = lerp(0.6, 0, progress(t, 22.55, 22.8));
  return (
    <AbsoluteFill>
      <StreetBack id="s6" look={LOOK} cam={cam} seed={21} t={t} gaps={[[200, 800], [1060, 1250]]} lamps={[880, 40]}>
        {/* her house front */}
        <rect x={N_DOOR.x * F - 70} y={FAC_BASE - 700} width={N_DOOR.w * F + 140} height={700} fill="#33333d" />
        <rect x={N_DOOR.x * F - 70} y={FAC_BASE - 700} width={N_DOOR.w * F + 140} height={14} fill="#1c1c23" />
        <g transform={`scale(${F})`}>
          <Door x={N_DOOR.x} y={FAC_BASE / F} w={N_DOOR.w} h={N_DOOR.h} open={nIn > 0 ? doorOpen : 0.6} panel="#2d343b" frame="#24242c" inside="#3a2a1c" insideGlow={0.35} />
        </g>
        {/* the shop, closing: warm interior, shutter coming down */}
        <rect x={SHOP.x0 * F} y={FAC_BASE - 860} width={(SHOP.x1 - SHOP.x0) * F} height={860} fill="#262c2a" />
        <polygon
          points={`${SHOP.x0 * F - 10},${FAC_BASE - 660} ${SHOP.x1 * F + 10},${FAC_BASE - 660} ${SHOP.x1 * F + 40},${FAC_BASE - 570} ${SHOP.x0 * F - 40},${FAC_BASE - 570}`}
          fill="#4a2620"
        />
        <rect x={SHOP.x0 * F + 22} y={FAC_BASE - 560} width={(SHOP.x1 - SHOP.x0) * F - 44} height={560} fill="#c98f4f" opacity={0.85} />
        <rect x={SHOP.x0 * F + 22} y={FAC_BASE - 560} width={(SHOP.x1 - SHOP.x0) * F - 44} height={shutter * 520} fill="#4a4c52" />
        {Array.from({length: 26}, (_, i) => (
          <rect key={i} x={SHOP.x0 * F + 22} y={FAC_BASE - 560 + i * 20} width={(SHOP.x1 - SHOP.x0) * F - 44} height={2} fill="#2f3136" opacity={i * 20 < shutter * 520 ? 1 : 0} />
        ))}
        <rect x={SHOP.x0 * F + 22} y={FAC_BASE - 560 + shutter * 520 - 8} width={(SHOP.x1 - SHOP.x0) * F - 44} height={10} fill="#6a6c72" />
      </StreetBack>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s6sh" sd={6} />}>
        {nIn < 1 ? (
          <g style={{filter: `brightness(${(1 - 0.75 * nIn).toFixed(3)})`}} opacity={1 - Math.max(0, (nIn - 0.6) / 0.4)}>
            <Figure pose={n.pose} id="n" pal={FIG.dusk} outfit="shawl" contact={{ground: G, opacity: 0.4}} shadowFilter="s6sh" />
          </g>
        ) : null}
        <Figure pose={s.pose} id="s" pal={FIG.dusk} outfit="apron" contact={{ground: G, opacity: 0.4}} shadowFilter="s6sh" />
        <Figure pose={p.pose} id="p" pal={FIG.dusk} watch cast={{ground: G, skew: 0.9, squash: -0.25, opacity: 0.3}} contact={{ground: G, opacity: 0.45}} shadowFilter="s6sh" />
      </Subject>
      <StreetFront look={LOOK} id="s6" />
    </AbsoluteFill>
  );
};

void bump;

export const CHARS = {p: (t: number) => chars06(t).p.pose, n: (t: number) => chars06(t).n.pose, s: (t: number) => chars06(t).s.pose};
