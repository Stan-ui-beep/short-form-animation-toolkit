// "The Elevator" — camera plan (10 shots, 9 cuts), lighting, in-world displays. Storyboard v2 (approved).
import cues from './cues.json';
import { ease, keys, sample, clamp, pulse } from '../../lib/anim/keyframes';
import { mixCamera, tracking, type Camera, type Shot } from '../../lib/camera';
import { stepping } from '../../lib/rig/climb';
import type { IndicatorState } from '../../lib/sets/Elevator';
import { climbPelvis } from './character';

export const CUES = cues;
export const DURATION_S = cues.durationSeconds;
const S = cues.shots;

// ---------- Camera ----------
const cam = (zoom: number, cx: number, cy: number, extra: Partial<Camera> = {}): Camera => ({ zoom, cx, cy, ...extra });

/** 1A: holds on the button, eased dolly-out 0.90–2.40, settles to 3.00. */
const OPEN_ECU = cam(5.4, 662, 1010);
const OPEN_FS = cam(1.6, 562, 1030, { angle: -6 });
const dollyOut = (t: number) => {
  if (t < 0.9) return mixCamera(OPEN_ECU, cam(5.35, 661, 1010), t / 0.9);
  const p = clamp((t - 0.9) / 1.5, 0, 1);
  const base = mixCamera(cam(5.35, 661, 1010), OPEN_FS, ease.inOut(p));
  if (t <= 2.4) return base;
  return mixCamera(OPEN_FS, cam(1.585, 561, 1031, { angle: -6 }), ease.outQuad(clamp((t - 2.4) / 0.6, 0, 1)));
};


export const SHOTS: Shot[] = [
  { name: '1A ECU button → FS, eye → low −6°, dolly-out', start: S['1A'], from: dollyOut },
  { name: '2A WS high +12°, time-lapse, slow push', start: S['2A'], from: cam(1.3, 432, 1028, { angle: 12 }),
    to: cam(1.352, 434, 1030, { angle: 12 }), ease: ease.linear },
  { name: '2B MCU low −8°, three-quarter from the button side', start: S['2B'], from: cam(3.0, 505, 872, { angle: -8, orbit: 8 }) },
  { name: '3A MS eye level, profile, gentle drift', start: S['3A'], from: cam(3.3, 640, 1040), to: cam(3.36, 660, 1036) },
  { name: '3B OTS slightly low, back view, push-in + rack focus', start: S['3B'],
    from: (t) => {
      const p = clamp((t - S['3B']) / (S['4A'] - S['3B']), 0, 1);
      const rack = ease.inOutSine(clamp((t - cues.rackFocus[0]) / (cues.rackFocus[1] - cues.rackFocus[0]), 0, 1));
      const c = mixCamera(cam(1.42, 885, 712, { angle: -4, orbit: -45 }), cam(1.6, 930, 760, { angle: -5, orbit: -45 }), ease.inOutSine(p));
      return { ...c, focus: 1.3 - 0.3 * rack, aperture: 22 };
    } },
  { name: '4A WS two-shot, eye level, side view, near-static', start: S['4A'], from: cam(1.1, 745, 905), to: cam(1.102, 747, 905) },
  { name: '4B CU three-quarter, eye → slightly low, push-in', start: S['4B'], from: cam(5.0, 772, 1008, { orbit: 35 }),
    to: cam(5.9, 776, 1006, { orbit: 35, angle: -4 }) },
  { name: '5A ECU low on step 1 → tilt up and pull back to MS', start: S['5A'],
    from: (t) => {
      const p = ease.inOut(clamp((t - 12.12) / (S['5B'] - 12.12), 0, 1));
      return mixCamera(cam(4.6, 846, 1318, { angle: -10 }), cam(2.9, 905, 1082, { angle: -10 }), p);
    } },
  { name: '5B FS low −10° profile, tracking up flight 2, near railing parallax', start: S['5B'],
    from: tracking((t) => climbPelvis(1, t), (f) => cam(1.95, f.x + 70, f.y + 40, { angle: -10 }), { lag: 0.3, leadPx: 30 }) },
  { name: '5C MS low three-quarter, tracking the last flight into the light', start: S['5C'],
    from: tracking((t) => climbPelvis(2, t), (f) => cam(2.6, f.x + 50, f.y - 70, { angle: -8, orbit: -30 }), { lag: 0.3, leadPx: 25 }) },
  { name: '6A EWS high angle down the stairwell, slow pull-back (StairwellView)', start: S['6A'], from: cam(1, 540, 960) },
];

export const SHOT_6A = SHOTS.length - 1;

// ---------- Lighting ----------
/** Gold (stair light) 0–1, per the approved curve. */
export const gold: ReturnType<typeof keys> = keys(
  [0, 0.06], [6.8, 0.06], [8.5, 0.3, ease.inOutSine], [9.0, 0.32], [10.3, 0.36], [10.6, 0.46, ease.out],
  [12.0, 0.5], [12.01, 0.55], [12.85, 0.58], [12.86, 0.7], [13.95, 0.74], [13.96, 0.9], [15.0, 0.92], [15.01, 1],
);
export const goldAt = (t: number) => sample(gold, t);

/** Cool top light over the doors: drifts and dims ~15 % during the time-lapse. */
export const topLight = {
  level: keys([0, 1], [3.05, 1], [5.05, 0.85, ease.linear], [6.0, 0.85], [9.0, 0.8]),
  x: keys([0, 430], [3.05, 430], [5.05, 330, ease.linear]),
};

/** Red call-button glow: on from the first frame (pressed), flicks on each jab. */
export function buttonLit(t: number) {
  let v = t < 0.02 ? 0.6 : 1;
  for (const j of cues.jabs) v += 0.3 * pulse(t, j - 0.02, j + 0.01, j + 0.2);
  return clamp(v, 0, 1.3);
}
export const buttonPress = (t: number) =>
  Math.max(t < 0.25 ? 1 : 0, ...cues.jabs.map((j) => pulse(t, j - 0.03, j, j + 0.08)));

/** Sign lighting 1.10–1.45 (letters left to right). */
export const signOn = (t: number) => ease.out(clamp((t - cues.signOn) / (cues.signOnEnd - cues.signOn), 0, 1));

/** Wall clock minutes: 09:00 → 11:47 over the time-lapse, easing onto 11:47. */
export function clockMinutes(t: number) {
  const { start, end, from, to } = cues.clock;
  const p = clamp((t - start) / (end - start), 0, 1);
  return from + (to - from) * (1 - Math.pow(1 - p, 1.8));
}
export const clockTickPulse = (t: number) => (t > cues.clock.start && t < cues.clock.end ? 0.5 + 0.5 * Math.cos(t * 30) : 0);

/** Floor indicator state (exact progression: 27 ▼ → 26 → 25 → 26 → 27 → 28 ▲ … G). */
export function indicatorAt(t: number): IndicatorState {
  let cur = cues.indicator[0];
  for (const e of cues.indicator) if (t >= e.t) cur = e;
  const dir = cur.dir as IndicatorState['dir'];
  let arrow = 1;
  let level = 1;
  // ▼ blinks when the floor changes on the way down; double blink on the flip.
  for (const e of cues.indicator) {
    if (e.t === 0) continue;
    if ('flip' in e && e.flip) {
      for (const b of [0, 0.16]) arrow -= pulse(t, e.t + b - 0.01, e.t + b + 0.04, e.t + b + 0.12);
    } else if (dir === 'down') {
      arrow -= pulse(t, e.t - 0.01, e.t + 0.05, e.t + 0.16);
    }
  }
  if (t >= 6.0 && t < cues.ding) level = 0.55; // 28 ▲ held, dim: it is far away now
  if (t >= cues.ding) level = 1;
  const chevrons = t >= cues.humRecede && t < cues.ding ? ((t - cues.humRecede) * 1.6) % 1 : 0;
  return { floor: cur.floor, dir, level, arrow: clamp(arrow, 0.15, 1), chevrons: t < 6.0 ? chevrons : chevrons * 0.4 };
}

// ---------- Typography ----------
export const LABEL = { text: 'ALWAYS OPEN', ...cues.label };

/** The footsteps on the stairs (for the sound script and QC): the same plant times as the rig. */
export const STAIR_PLANTS = cues.stairPlants;

/** Exposed for checks: stepping state used by each climbing setup. */
export { stepping };
