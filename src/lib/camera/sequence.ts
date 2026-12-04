// Shot list → camera at any time. Each shot holds a framing (optionally moving) and says how it
// is entered: a hard cut, a smooth camera move from the previous shot, or a brief dip through black.
import { ease as E, type Ease } from '../anim/keyframes';
import { mixCamera, type Camera } from './camera';

/** A camera that may depend on time (tracking a moving subject). */
export type CameraSource = Camera | ((t: number) => Camera);

export type Transition =
  | { type: 'cut' }
  | { type: 'move'; duration: number; ease?: Ease }
  | { type: 'dip'; duration: number };

export type Shot = {
  /** Plain-language name for the camera plan, e.g. "WS high angle — establishing". */
  name: string;
  /** Seconds. The shot lasts until the next shot's start (or the end of the video). */
  start: number;
  /** Framing at the start of the shot. */
  from: CameraSource;
  /** Optional framing at the end of the shot: dolly, push-in, pull-back, pan, orbit, rack focus. */
  to?: CameraSource;
  /** Shape of the in-shot move (default: slow ease in-out). */
  ease?: Ease;
  /** How this shot is entered from the previous one (default: cut). */
  enter?: Transition;
};

const at = (src: CameraSource, t: number) => (typeof src === 'function' ? src(t) : src);

function inShot(shot: Shot, end: number, t: number): Camera {
  const from = at(shot.from, t);
  if (!shot.to) return from;
  const p = Math.min(1, Math.max(0, (t - shot.start) / Math.max(1e-6, end - shot.start)));
  return mixCamera(from, at(shot.to, t), (shot.ease ?? E.inOutSine)(p));
}

export type CameraFrame = {
  camera: Camera;
  /** Black overlay opacity for 'dip' transitions (render above everything but the final message). */
  dip: number;
  /** Index of the active shot and seconds since it began (for cut-aware effects). */
  shot: number;
  sinceStart: number;
};

/** Evaluate a shot list at time t (seconds). `duration` is the total video length. */
export function cameraAt(shots: readonly Shot[], t: number, duration: number): CameraFrame {
  let i = 0;
  while (i + 1 < shots.length && t >= shots[i + 1].start) i++;
  const shot = shots[i];
  const end = shots[i + 1]?.start ?? duration;
  let camera = inShot(shot, end, t);
  let dip = 0;

  const enter = shot.enter ?? { type: 'cut' };
  if (i > 0 && enter.type === 'move' && t < shot.start + enter.duration) {
    // Smoothly carry the camera from where the previous shot ended into this shot's framing.
    const prev = inShot(shots[i - 1], shot.start, shot.start);
    const p = (t - shot.start) / enter.duration;
    camera = mixCamera(prev, camera, (enter.ease ?? E.inOut)(p));
  }
  // A dip spans half its duration either side of the cut.
  const next = shots[i + 1];
  if (i > 0 && enter.type === 'dip') {
    const p = (t - shot.start) / (enter.duration / 2);
    if (p < 1) dip = 1 - E.inOutSine(p);
  }
  if (next?.enter?.type === 'dip') {
    const p = (next.start - t) / (next.enter.duration / 2);
    if (p < 1) dip = Math.max(dip, 1 - E.inOutSine(p));
  }
  return { camera, dip, shot: i, sinceStart: t - shot.start };
}

/**
 * Tracking shot: keep a moving subject framed. The framing follows a short moving average of the
 * subject (deterministic, no jitter) and leads it with extra room in its direction of travel.
 */
export function tracking(
  subjectAt: (t: number) => { x: number; y: number },
  frame: (focus: { x: number; y: number }) => Camera,
  { lag = 0.25, samples = 8, leadPx = 90 }: { lag?: number; samples?: number; leadPx?: number } = {},
): (t: number) => Camera {
  return (t) => {
    let x = 0;
    let y = 0;
    for (let k = 0; k < samples; k++) {
      const p = subjectAt(t - (lag * k) / (samples - 1));
      x += p.x;
      y += p.y;
    }
    x /= samples;
    y /= samples;
    const v = (subjectAt(t).x - subjectAt(t - 0.2).x) / 0.2; // px/s
    const lead = leadPx * Math.tanh(v / 200);
    return frame({ x: x + lead, y });
  };
}
