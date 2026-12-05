// Frame-by-frame motion QC for OBSESSION (run: esbuild bundle → node). Checks every 60 fps frame.
import {discipline, motivation, obsession} from '../projects/2026-12-05-obsession/src/choreography';
import * as T from '../projects/2026-12-05-obsession/src/timeline';
import {RIG, Pose, feetY} from '../src/lib/rig';
import {counterValue} from '../src/lib/motion';

const dist = (a: {x: number; y: number}, b: {x: number; y: number}) => Math.hypot(a.x - b.x, a.y - b.y);
const JOINTS = ['head', 'neck', 'hip', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'knL', 'knR', 'ftL', 'ftR'] as const;
const chars = {M: motivation, D: discipline, O: obsession};
const issues: string[] = [];
const maxStep: Record<string, {v: number; f: number; j: string}> = {};
for (const [name, fn] of Object.entries(chars)) {
  let prev: Pose | null = null;
  let prevV: Record<string, number> = {};
  maxStep[name] = {v: 0, f: 0, j: ''};
  for (let f = 0; f < 1200; f++) {
    const t = f / 60;
    const c = fn(t);
    const p = c.pose;
    // limb lengths never exceed the rig (stretching) — foreshortening (shorter) is allowed
    const segs: [string, number, number][] = [
      ['upperArmL', dist(p.shL, p.elL), RIG.upperArm], ['upperArmR', dist(p.shR, p.elR), RIG.upperArm],
      ['forearmL', dist(p.elL, p.haL), RIG.forearm], ['forearmR', dist(p.elR, p.haR), RIG.forearm],
      ['thighL', dist(p.hipL, p.knL), RIG.thigh], ['thighR', dist(p.hipR, p.knR), RIG.thigh],
      ['shinL', dist(p.knL, p.ftL), RIG.shin], ['shinR', dist(p.knR, p.ftR), RIG.shin],
    ];
    for (const [s, len, nom] of segs) if (len > nom + 0.6) issues.push(`${name} f${f} ${s} stretched ${len.toFixed(1)} > ${nom}`);
    // hanging: hands stay on the bar, elbows stay outside the shoulders (no IK flip)
    if (p.gripping) {
      if (Math.abs(p.haL.y - (T.BAR_Y + 1)) > 0.5) issues.push(`${name} f${f} hand off bar`);
      if (p.elL.x > p.shL.x + 1 || p.elR.x < p.shR.x - 1) issues.push(`${name} f${f} elbow flipped inward`);
    }
    // floor penetration (station plane only)
    if (c.depth > 0.999 && feetY(p) > T.FLOOR_Y + 0.75) issues.push(`${name} f${f} feet below floor by ${(feetY(p) - T.FLOOR_Y).toFixed(1)}`);
    // pops: per-frame joint travel and sudden velocity change
    if (prev) {
      for (const j of JOINTS) {
        const v = dist(p[j], prev[j]);
        if (v > maxStep[name].v) maxStep[name] = {v, f, j};
        const dv = Math.abs(v - (prevV[j] ?? v));
        if (dv > 9) issues.push(`${name} f${f} ${j} velocity jump ${dv.toFixed(1)} px/frame`);
        prevV[j] = v;
      }
    }
    prev = p;
  }
}
console.log('max joint travel per 60fps frame:', JSON.stringify(maxStep));
const check = (s: number) => [counterValue(s, T.M_TICKS), counterValue(s, T.D_TICKS), counterValue(s, T.O_TICKS)].join('/');
console.log('counters 3.2s', check(3.2), '| 6.0s', check(6.0), '| 13.5s', check(13.5), '| 19.5s', check(19.5), '| end', check(19.99));
console.log(issues.length ? `ISSUES (${issues.length}):\n` + issues.slice(0, 40).join('\n') : 'no motion issues');
