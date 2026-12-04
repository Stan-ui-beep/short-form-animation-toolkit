// "The Last Hour" — shots (camera plan), light levels and the countdown, all from cues.json.
import type { PerspectiveCamera, Vec3 } from '../../lib/camera';
import { ease, clamp, keys, mix, sample, type Ease } from '../../lib/anim/keyframes';
import type { ClockState } from '../../lib/sets/DigitalClock';
import { v3 } from '../../lib/rig/rig3d';
import cues from './cues.json';

export const CUES = cues;
export const DURATION_S = cues.duration;
const S = cues.shots;

type Cam = { pos: Vec3; target: Vec3; focal: number };
export type ShotDef = {
  name: keyof typeof S;
  from: Cam;
  to?: Cam;
  /** Move window relative to the shot start (seconds) and its easing. */
  move?: [number, number, Ease?];
  /** Focus: a world point, or a rack between two points over [t0, t1] (absolute seconds). */
  focus: Vec3 | { a: Vec3; b: Vec3; t0: number; t1: number };
  /** Depth-of-field strength (blur px per unit of 1/depth difference, × focal). */
  aperture: number;
};

const HEAD: Vec3 = [0, 330, 262];

export const SHOTS: ShotDef[] = [
  { // 1A ECU on the clock → WS front pull-back with a rack focus to him.
    name: '1A',
    from: { pos: [0, 680, 760], target: [0, 680, 0], focal: 1420 },
    to: { pos: [0, 430, 1700], target: [0, 215, 300], focal: 2000 },
    move: [1.2, 2.7, ease.inOut],
    focus: { a: [0, 680, 30], b: HEAD, t0: 1.5, t1: 2.6 },
    aperture: 9,
  },
  { // 2A MS profile (he faces screen-right), slow push.
    name: '2A',
    from: { pos: [-900, 300, 350], target: [0, 262, 372], focal: 2150 },
    to: { pos: [-900, 300, 350], target: [0, 260, 376], focal: 2260 },
    move: [0, 1.4, ease.linear],
    focus: [0, 260, 360],
    aperture: 6,
  },
  { // 2B overhead insert, static.
    name: '2B',
    from: { pos: [0, 1060, 452], target: [0, 200, 456], focal: 2350 },
    focus: [0, 205, 420],
    aperture: 4,
  },
  { // 2C low front three-quarter MCU, the clock soft above his head.
    name: '2C',
    from: { pos: [-330, 212, 780], target: [-20, 400, 215], focal: 1500 },
    to: { pos: [-330, 212, 780], target: [-20, 400, 215], focal: 1570 },
    move: [0, 1.4, ease.linear],
    focus: [0, 320, 290],
    aperture: 10,
  },
  { // 3A WS front, slightly high, locked with a slow creep.
    name: '3A',
    from: { pos: [0, 820, 2050], target: [0, 190, 300], focal: 1900 },
    to: { pos: [0, 820, 2050], target: [0, 196, 300], focal: 2010 },
    move: [0, 2.6, ease.linear],
    focus: [0, 300, 300],
    aperture: 3,
  },
  { // 3B low MS from desk height; 05:00 sharp above him.
    name: '3B',
    from: { pos: [-120, 206, 660], target: [0, 470, 150], focal: 1250 },
    to: { pos: [-120, 206, 660], target: [0, 470, 150], focal: 1330 },
    move: [0, 1.4, ease.linear],
    focus: [0, 560, 100],
    aperture: 3,
  },
  { // 4A MCU side, eye level, static.
    name: '4A',
    from: { pos: [-600, 338, 262], target: [0, 338, 262], focal: 2600 },
    focus: HEAD,
    aperture: 8,
  },
  { // 4B POV, extreme low up at the clock.
    name: '4B',
    from: { pos: [-50, 360, 270], target: [0, 680, 30], focal: 900 },
    focus: [0, 680, 30],
    aperture: 0,
  },
  { // 4C MS front, slightly low, accelerating push-in.
    name: '4C',
    from: { pos: [0, 252, 1000], target: [0, 262, 270], focal: 3250 },
    to: { pos: [0, 252, 1000], target: [0, 262, 290], focal: 3800 },
    move: [0, 2.05, ease.in],
    focus: [0, 300, 280],
    aperture: 7,
  },
  { // 5A low tracking from his side, slightly in front.
    name: '5A',
    from: { pos: [-250, 232, 760], target: [-50, 420, 260], focal: 1250 },
    to: { pos: [-226, 232, 790], target: [-50, 410, 290], focal: 1290 },
    move: [0, 1.4, ease.inOutSine],
    focus: [-20, 240, 380],
    aperture: 8,
  },
  { // 5B CU over the paper from his right side, pushing in as the tip descends: the blank sheet,
    // the pencil in profile, the tip above its own lamp shadow — they converge but never meet.
    name: '5B',
    from: { pos: [-190, 330, 446], target: [-14, 214, 421], focal: 1500 },
    to: { pos: [-108, 262, 434], target: [-13, 208, 421], focal: 1700 },
    move: [0, 0.6, ease.inOutSine],
    focus: [-14, 212, 421],
    aperture: 2.5,
  },
  { // 5C insert: the clock, straight on — 00:00 flashes once and dies (cut on the zero).
    name: '5C',
    from: { pos: [0, 640, 820], target: [0, 678, 0], focal: 1300 },
    focus: [0, 680, 30],
    aperture: 0,
  },
  { // 5D back on the pencil, the same angle a little closer, now dark: the tip frozen over the sheet.
    name: '5D',
    from: { pos: [-100, 256, 433], target: [-13, 207, 421], focal: 1750 },
    focus: [-14, 212, 421],
    aperture: 2.5,
  },
  { // 6A MWS front, slightly high, perfectly static: dead clock — message — him over the paper.
    name: '6A',
    from: { pos: [0, 640, 1700], target: [0, 470, 300], focal: 2150 },
    focus: [0, 300, 360],
    aperture: 2,
  },
];

export const shotIndexAt = (t: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= S[SHOTS[k].name]) i = k;
  return i;
};

export function cameraAt(t: number): { shot: ShotDef; cam: PerspectiveCamera; focusPoint: Vec3; start: number } {
  const shot = SHOTS[shotIndexAt(t)];
  const start = S[shot.name];
  const lt = t - start;
  let c = shot.from;
  if (shot.to && shot.move) {
    const [m0, m1, e = ease.inOut] = shot.move;
    const u = e(clamp((lt - m0) / (m1 - m0), 0, 1));
    c = { pos: v3.mix(shot.from.pos, shot.to.pos, u), target: v3.mix(shot.from.target, shot.to.target, u), focal: mix(shot.from.focal, shot.to.focal, u) };
  }
  let focusPoint: Vec3;
  if (Array.isArray(shot.focus)) focusPoint = shot.focus as Vec3;
  else {
    const f = shot.focus;
    focusPoint = v3.mix(f.a, f.b, ease.inOutSine(clamp((t - f.t0) / (f.t1 - f.t0), 0, 1)));
  }
  return { shot, cam: { position: c.pos, target: c.target, focal: c.focal }, focusPoint, start };
}

// ---------------------------------------------------------------------------------------------
// Light (storyboard lighting table). Jumps happen on cuts (hold) or over the 8.30 pose blend.
const Z = cues.clock.zero;
export const LIGHT = {
  lamp: keys([0, 1], [6.99, 1], [7.0, 0.8, ease.hold], [8.3, 0.8], [8.4, 0.6], [9.59, 0.6], [9.6, 0.45, ease.hold], [10.99, 0.45], [11.0, 0.4, ease.hold], [Z, 0.4], [Z + 0.25, 0, ease.in]),
  amb: keys([0, 0.35], [6.99, 0.35], [7.0, 0.28, ease.hold], [8.3, 0.28], [8.4, 0.2], [9.59, 0.2], [9.6, 0.14, ease.hold], [10.99, 0.14], [11.0, 0.1, ease.hold], [Z, 0.1], [Z + 0.25, 0.05]),
  red: keys([0, 0.5], [6.99, 0.5], [7.0, 0.55, ease.hold], [8.3, 0.55], [8.4, 0.6], [9.59, 0.6], [9.6, 0.7, ease.hold], [10.99, 0.7], [11.0, 0.8, ease.hold]),
  phone: keys([0, 0], [5.28, 0], [5.45, 1, ease.out], [8.3, 1], [8.36, 0, ease.linear]),
};

/** Integer seconds elapsed on the display since t0 (one tick per second, first tick at t0 + 1). */
function displaySeconds(t: number): number {
  const js = cues.clock.jumps as Array<[number, number]>;
  let j = js[0];
  for (const x of js) if (t >= x[0]) j = x;
  const [t0, v] = j;
  // The 8.30 jump is a visible roll; real time resumes from 20:00 at the end of the roll.
  if (t0 === cues.clock.roll[0]) return Math.max(0, v - Math.floor(Math.max(0, t - cues.clock.roll[1]) + 1e-6));
  return Math.max(0, v - Math.floor(t - t0 + 1e-6));
}

/** Startup phases (seconds), ending at cues.clock.lock. */
export const STARTUP = { sweepStep: 0.025, testEnd: 0.183, blinkEnd: 0.217 } as const;
function startup(t: number): { digits: string; lit: number; colon: number } | null {
  const lock = cues.clock.lock;
  if (t >= lock) return null;
  if (t < STARTUP.testEnd) {
    // Segment test: digit k turns on at k × sweepStep (frame 0 already shows the first 8).
    const n = Math.min(4, Math.floor(t / STARTUP.sweepStep + 1e-6) + 1);
    const full = n >= 4;
    return { digits: '8888'.slice(0, n).padEnd(4, ' '), lit: full ? 1.2 : 0.95, colon: t >= 2 * STARTUP.sweepStep ? 1 : 0 };
  }
  if (t < STARTUP.blinkEnd) return { digits: '    ', lit: 0, colon: 0 };
  // 60:00 locks in: a bloom that settles to normal by the lock.
  const u = (t - STARTUP.blinkEnd) / (lock - STARTUP.blinkEnd);
  return { digits: '6000', lit: 1 + 0.45 * (1 - u) ** 2, colon: 1 };
}

export function clockAt(t: number): ClockState & { value: number; red: number } {
  const [r0, r1] = cues.clock.roll;
  let value = displaySeconds(t);
  let rollSmear = 0;
  if (t >= r0 && t < r1) {
    // Time-lapse: the display spins from 44:59 down to 20:00 in 0.15 s (all digits smear).
    const u = (t - r0) / (r1 - r0);
    value = Math.round(mix(2699, 1200, ease.inOutSine(u)));
    rollSmear = Math.max(0.2, Math.sin(Math.PI * u));
  }
  if (t >= Z) value = 0;
  const mm = Math.floor(value / 60);
  const ss = value % 60;
  let digits = `${String(mm).padStart(2, '0')}${String(ss).padStart(2, '0')}`;
  // Power-on self-test (deliberate, like a real LED clock): 8s sweep on left → right, a full 88:88
  // hold, one clean blink to black, then 60:00 locks in with a small bloom. No random flicker.
  const st = startup(t);
  if (st) digits = st.digits;
  const activation = 1;
  // Tick pulse on each displayed second 11–16 (red pulses faintly on the room).
  const tickPulse = t >= 11 && t < Z ? Math.exp(-((t - 11) % 1) * 7) : 0;
  let lit = st ? st.lit : 1;
  if (t >= Z) {
    const dt = t - Z;
    lit = dt < 0.05 ? 1 + 0.6 * (dt / 0.05) : dt < cues.clock.dead - Z ? 1.6 * (1 - (dt - 0.05) / (cues.clock.dead - Z - 0.05)) * (Math.floor(dt * 60) % 2 ? 0.55 : 1) : 0;
  }
  const red = sample(LIGHT.red, t) * (1 + 0.25 * tickPulse) * (t >= Z ? lit / 1.2 : st ? Math.min(1.15, st.lit) * (st.digits.trim().length / 4) : 1);
  return { digits, lit, activation, rollSmear, colon: st ? st.colon : 1, value, red };
}

export const lightAt = (t: number) => ({
  lamp: sample(LIGHT.lamp, t),
  amb: sample(LIGHT.amb, t),
  phone: sample(LIGHT.phone, t),
  red: clockAt(t).red,
});
