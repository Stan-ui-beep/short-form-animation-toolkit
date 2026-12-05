// Scene 08 (00:27–00:29.6): close-up. Exhausted, he slowly forces his familiar cheerful expression back
// (eyes, brows and head only), falters once, holds it — then a hard cut to black (handled by the composition).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeCamera, keys, lerp, progress, smootherstep, wobble} from '../../../../src/lib/motion';
import {actor, blink, face, faceKeys, shoulders, withLid} from '../actor';
import {Glow, Layer, SkyGrad, SoftShadowFilter, Subject, Svg, Vignette, rng} from '../env';
import {Figure} from '../Figure';
import {FIG, SHOT, SYNC} from '../timeline';

const F = 7.6;
const HEAD_S = {x: 540, y: 930}; // where the head centre sits on screen before the push
const X = HEAD_S.x / F;
const G = HEAD_S.y / F + 308;

export const S08: React.FC<{t: number}> = ({t}) => {
  const [a, b] = SHOT.s08;
  const push = easeCamera(progress(t, a, b + 0.5));
  const cam = {dolly: lerp(0, 0.13, push), offset: {x: 0, y: lerp(0, -20, push)}};

  // breath: in at 27.35, out at 28.25 (shoulders rise and fall), then shallow
  const breath =
    keys(t, [
      [a, 0],
      [SYNC.breathIn, 0],
      [SYNC.breathIn + 0.5, 1],
      [SYNC.breathOut, 1],
      [SYNC.breathOut + 0.55, -0.4],
      [29.2, 0],
    ]) * 5;
  const force = smootherstep(progress(t, 28.3, 29.15)); // the effort of putting the smile back on
  const falter = Math.sin(Math.PI * progress(t, 28.72, 29.0)); // it slips once
  const lift = force - 0.35 * falter;
  const tremor = wobble(t * 5.5, 4) * 0.06 * force; // the effort shows: the held expression trembles
  const exhausted = face({open: 0.4, browAngle: -11, browLift: -0.5, pupil: {x: -0.4, y: 2.2}, shiftY: 4});
  // forced cheer: the lower lids push up into the familiar "smile", but the upper lids stay heavy and the brows
  // keep their worried tilt — it reads as effort, not happiness. Pupils stay visible.
  const forced = face({open: 0.42, smile: 0.5, browLift: 2.2, browAngle: -13, pupil: {x: 0.2, y: 0.6}, shiftY: 1.5});
  const f0 = faceKeys(t, [
    [a, exhausted],
    [28.3, {...exhausted, open: 0.36, pupil: {x: 0.3, y: 2.4}}],
  ]);
  const fx = {
    ...f0,
    open: lerp(f0.open, forced.open, lift),
    smile: Math.max(0, lerp(0, forced.smile ?? 0, lift) + tremor),
    browLift: lerp(f0.browLift, forced.browLift, lift),
    browAngle: lerp(f0.browAngle, forced.browAngle, Math.min(1, lift)) + tremor * 12,
    pupil: {x: lerp(f0.pupil.x, 0, lift), y: lerp(f0.pupil.y, 0.2, lift)},
    shiftY: lerp(f0.shiftY ?? 0, 0, lift),
  };
  const headDrop = lerp(7, 0.5, lift);
  const sh = shoulders(X, G, 0, 0, 0, -6 + breath + lift * 3);
  const pose = actor({
    hipX: X,
    ground: G,
    hands: {L: {x: sh.L.x - 4, y: sh.L.y + 126}, R: {x: sh.R.x + 4, y: sh.R.y + 126}},
    face: withLid(fx, blink(t, [27.75, 29.32], 0.2)),
    headDrop,
    headTilt: lerp(0.07, 0.015, lift) + wobble(t * 0.4, 2) * 0.01,
    shrug: -6 + breath + lift * 3,
    armStraight: 0.8,
  });

  const r = rng(88);
  const bokeh = Array.from({length: 9}, () => ({x: r() * 1080, y: 300 + r() * 1300, rad: 40 + r() * 90, o: 0.05 + r() * 0.1}));
  return (
    <AbsoluteFill style={{backgroundColor: '#050507'}}>
      <Layer cam={cam} D={2.2} blur={6}>
        <SkyGrad id="s8bg" stops={[[0, '#07080c'], [0.5, '#0d0e15'], [1, '#050507']]} />
        <Svg>
          {bokeh.map((k, i) => (
            <circle key={i} cx={k.x} cy={k.y} r={k.rad} fill={i % 3 === 0 ? '#5a6690' : '#ffc27a'} opacity={k.o} />
          ))}
        </Svg>
      </Layer>
      {/* the street lamp above, off to the left: warm key light on the head */}
      <Layer cam={cam} D={1.4}>
        <Glow id="s8key" x={300} y={360} rx={720} ry={760} color="#ffc27a" opacity={0.2} />
      </Layer>
      <Subject cam={cam} F={F} defs={<SoftShadowFilter id="s8sh" sd={2} />}>
        <Figure pose={pose} id="p" pal={FIG.night} watch />
      </Subject>
      <Vignette strength={0.9} />
    </AbsoluteFill>
  );
};
