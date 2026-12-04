// Shared in/out timing for typographic elements.
import { Easing, interpolate } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0→1 over [start, start+dur] with ease-out. */
export const enter = (t: number, start: number, dur: number) =>
  interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

/** 1→0 over [end-dur, end] with ease-in; 1 if `end` is undefined (stays to the last frame). */
export const exit = (t: number, end: number | undefined, dur: number) =>
  end === undefined ? 1 : interpolate(t, [end - dur, end], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
