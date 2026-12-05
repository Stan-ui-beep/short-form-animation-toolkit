// Deterministic motion helpers shared by all videos. All time values are in seconds.

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Normalised position of t inside [a, b], clamped to 0..1. */
export const progress = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));

export const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
export const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInCubic = (x: number) => x * x * x;
export const easeInQuad = (x: number) => x * x;
export const easeOutQuad = (x: number) => 1 - (1 - x) * (1 - x);
/** Smooth start, longer soft landing — for camera moves. */
export const easeCamera = (x: number) => {
  // Two power curves joined at k with matching value and slope (C1-continuous).
  const k = 0.4; // where acceleration turns into deceleration
  const a = 2.0; // take-off power
  const b = 3.0; // landing power (longer, softer)
  const B = 1 / (1 + (b * k) / (a * (1 - k)));
  const A = 1 - B;
  const c = clamp(x);
  return c < k ? A * Math.pow(c / k, a) : 1 - B * Math.pow((1 - c) / (1 - k), b);
};

/** Piecewise keyframe interpolation with a per-segment easing (applied to the segment). */
export type Key = [time: number, value: number, ease?: (x: number) => number];
export const keys = (t: number, k: Key[]): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1, e] = k[i];
      const x = progress(t, t0, t1);
      return lerp(v0, v1, (e ?? easeInOutSine)(x));
    }
  }
  return k[k.length - 1][1];
};

/** Seeded, smooth pseudo-noise from summed sines (deterministic, no state). */
export const wobble = (t: number, seed: number, freq = 1) =>
  (Math.sin(t * freq * 6.283 + seed * 12.9898) * 0.6 +
    Math.sin(t * freq * 6.283 * 1.731 + seed * 78.233) * 0.3 +
    Math.sin(t * freq * 6.283 * 2.913 + seed * 37.719) * 0.1);

export interface RepPhases {
  hold: number; // fraction of the period held at the top
  descent: number; // controlled lowering
  bottom: number; // dead-hang pause
  // the remainder is the pull
}

export const CONTROLLED: RepPhases = {hold: 0.08, descent: 0.44, bottom: 0.08};
export const EXPLOSIVE: RepPhases = {hold: 0.06, descent: 0.48, bottom: 0.06};

/**
 * Pull-up height (0 = dead hang, 1 = chin over bar) for a list of rep-top times.
 * Frame 0 is assumed to be at a top. Between tops the body descends, pauses, then pulls.
 * Returns the index of the current rep segment as well.
 */
export const repHeight = (
  t: number,
  tops: number[],
  phases: (period: number, index: number) => RepPhases,
  topValue: (index: number) => number = () => 1,
): {p: number; seg: number; u: number; phase: 'hold' | 'descent' | 'bottom' | 'pull' | 'after'} => {
  if (t <= tops[0]) return {p: topValue(0), seg: -1, u: 0, phase: 'hold'};
  for (let i = 0; i < tops.length - 1; i++) {
    const a = tops[i];
    const b = tops[i + 1];
    if (t <= b) {
      const P = b - a;
      const ph = phases(P, i);
      const u = (t - a) / P;
      const fromTop = topValue(i);
      const toTop = topValue(i + 1);
      const d0 = ph.hold;
      const d1 = d0 + ph.descent;
      const d2 = d1 + ph.bottom;
      if (u < d0) return {p: fromTop, seg: i, u, phase: 'hold'};
      if (u < d1) return {p: lerp(fromTop, 0, easeInOutSine((u - d0) / ph.descent)), seg: i, u, phase: 'descent'};
      if (u < d2) return {p: 0, seg: i, u, phase: 'bottom'};
      // pull: quick initial drive, decelerating into the top
      const x = (u - d2) / (1 - d2);
      const shaped = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2.4) / 2;
      return {p: lerp(0, toTop, shaped), seg: i, u, phase: 'pull'};
    }
  }
  return {p: topValue(tops.length - 1), seg: tops.length - 1, u: 0, phase: 'after'};
};

/** Count of scheduled ticks that have happened at time t (fps-independent). */
export const counterValue = (t: number, tickFrames60: number[]) => {
  const f = t * 60 + 1e-6;
  let n = 0;
  for (const tick of tickFrames60) if (tick <= f) n++;
  return n;
};

// ---------------------------------------------------------------- v2 rep curves
export const smootherstep = (x: number) => {
  const c = clamp(x);
  return c * c * c * (c * (6 * c - 15) + 10);
};
/** Schlick bias: b > 0.5 front-loads the motion (fast start, slow finish), b < 0.5 back-loads it. */
export const bias = (x: number, b: number) => x / ((1 / b - 2) * (1 - x) + 1);

export interface RepStyle {
  hold: number; // fraction of the period squeezing at the top
  descent: number;
  bottom: number; // dead-hang settle
  pullBias: number; // 0.5 even; > 0.5 explosive start + grind near the top
  descentBias?: number; // 0.5 even; < 0.5 slow, controlled first half
}

export type RepPhase = 'hold' | 'descent' | 'bottom' | 'pull' | 'after';

/**
 * Velocity-continuous pull-up height (0 = dead hang, 1 = chin over bar). Every turnaround has zero
 * velocity and zero acceleration (smootherstep), so there are no mechanical stops or snaps.
 */
export const repCurve = (
  t: number,
  tops: number[],
  style: (period: number, index: number) => RepStyle,
  topValue: (index: number) => number = () => 1,
): {p: number; seg: number; x: number; phase: RepPhase} => {
  if (t <= tops[0]) return {p: topValue(0), seg: -1, x: 0, phase: 'hold'};
  for (let i = 0; i < tops.length - 1; i++) {
    const a = tops[i];
    const b = tops[i + 1];
    if (t > b) continue;
    const P = b - a;
    const st = style(P, i);
    const u = (t - a) / P;
    const from = topValue(i);
    const to = topValue(i + 1);
    const d0 = st.hold;
    const d1 = d0 + st.descent;
    const d2 = d1 + st.bottom;
    if (u < d0) {
      const x = u / d0;
      return {p: from + 0.012 * Math.sin(Math.PI * x), seg: i, x, phase: 'hold'};
    }
    if (u < d1) {
      const x = (u - d0) / st.descent;
      return {p: from * (1 - smootherstep(bias(x, st.descentBias ?? 0.5))), seg: i, x, phase: 'descent'};
    }
    if (u < d2) return {p: 0, seg: i, x: (u - d1) / st.bottom, phase: 'bottom'};
    const x = (u - d2) / (1 - d2);
    return {p: to * smootherstep(bias(x, st.pullBias)), seg: i, x, phase: 'pull'};
  }
  return {p: topValue(tops.length - 1), seg: tops.length - 1, x: 0, phase: 'after'};
};

/** Central-difference derivative of any time function (per second). */
export const deriv = (f: (t: number) => number, t: number, h = 1 / 240) => (f(t + h) - f(t - h)) / (2 * h);
