// Pose keys: author a character as a list of whole poses at times, each change merged onto the
// previous pose, blended with easing. Easier to read than one track per joint for acting beats.
import { ease as E, type Ease } from './keyframes';

export type PoseKey<P> = { t: number; set: Partial<P>; ease?: Ease };

/** Build pose keys from `[t, changes, ease?]`. Each key's pose = previous pose ⊕ changes. */
export function poseKeys<P extends Record<string, number>>(base: P, ...items: Array<[number, Partial<P>, Ease?]>) {
  const out: Array<{ t: number; pose: P; ease?: Ease }> = [];
  let cur = { ...base };
  for (const [t, set, e] of items) {
    cur = { ...cur, ...set } as P;
    out.push({ t, pose: cur, ease: e });
  }
  return out;
}

/** Sample a pose-key list at time t (holds the first/last pose outside the range). */
export function samplePose<P extends Record<string, number>>(list: Array<{ t: number; pose: P; ease?: Ease }>, t: number): P {
  if (t <= list[0].t) return { ...list[0].pose };
  for (let i = 1; i < list.length; i++) {
    const b = list[i];
    if (t <= b.t) {
      const a = list[i - 1];
      const span = b.t - a.t;
      const p = span <= 0 ? 1 : (b.ease ?? E.inOut)((t - a.t) / span);
      const out = {} as Record<string, number>;
      for (const k of Object.keys(b.pose)) out[k] = a.pose[k] + (b.pose[k] - a.pose[k]) * p;
      return out as P;
    }
  }
  return { ...list[list.length - 1].pose };
}
