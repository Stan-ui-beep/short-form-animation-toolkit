// Deterministic keyframe tracks, authored in seconds.
// Every animated value in a story is a `track` of keys, so timing lives in data, not in ad-hoc math.
import { Easing } from 'remotion';

export type Ease = (t: number) => number;

export const ease = {
  linear: (t: number) => t,
  hold: (t: number) => (t >= 1 ? 1 : 0),
  inOut: Easing.inOut(Easing.cubic),
  inOutSine: Easing.inOut(Easing.sin),
  in: Easing.in(Easing.cubic),
  out: Easing.out(Easing.cubic),
  inQuad: Easing.in(Easing.quad),
  outQuad: Easing.out(Easing.quad),
  outExpo: Easing.out(Easing.exp),
} as const;

/** A key at time `t` (seconds). `ease` shapes the segment that ENDS at this key (default inOut). */
export type Key = { t: number; v: number; ease?: Ease };

/** A track is either a constant or a list of keys sorted by time. */
export type Track = number | readonly Key[];

/** Build keys from `[t, v, ease?]` tuples. */
export const keys = (...items: Array<[number, number, Ease?]>): Key[] =>
  items.map(([t, v, e]) => ({ t, v, ease: e }));

/** Value of a track at `time` (seconds). Holds the first/last value outside the keyed range. */
export function sample(trackValue: Track, time: number): number {
  if (typeof trackValue === 'number') return trackValue;
  const k = trackValue;
  if (k.length === 0) throw new Error('sample(): empty track');
  if (time <= k[0].t) return k[0].v;
  for (let i = 1; i < k.length; i++) {
    const b = k[i];
    if (time <= b.t) {
      const a = k[i - 1];
      const span = b.t - a.t;
      const p = span <= 0 ? 1 : (time - a.t) / span;
      return a.v + (b.v - a.v) * (b.ease ?? ease.inOut)(p);
    }
  }
  return k[k.length - 1].v;
}

/** Sample every track of a record of tracks. */
export function sampleAll<K extends string>(tracks: Record<K, Track>, time: number): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const name of Object.keys(tracks) as K[]) out[name] = sample(tracks[name], time);
  return out;
}

/** Smooth bump: 0 outside [start, end], rising to 1 at `peak`. Useful for glints and flickers. */
export function pulse(time: number, start: number, peak: number, end: number): number {
  if (time <= start || time >= end) return 0;
  if (time <= peak) return ease.inOutSine((time - start) / (peak - start));
  return 1 - ease.inOutSine((time - peak) / (end - peak));
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
