// Motion QC + footstep cue extraction for THE MAN WHO NEVER SAID NO.
// Run: npx esbuild <this> --bundle --platform=node --outfile=/tmp/qc.cjs && node /tmp/qc.cjs <cues.json>
import {writeFileSync} from 'node:fs';
import {Pose, RIG, Vec} from '../../../src/lib/rig';
import {CHARS as C1} from './scenes/S01';
import {CHARS as C2} from './scenes/S02';
import {CHARS as C3} from './scenes/S03';
import {CHARS as C4} from './scenes/S04';
import {CHARS as C5} from './scenes/S05';
import {CHARS as C6} from './scenes/S06';
import {CHARS as C7} from './scenes/S07';
import {SHOT} from './timeline';

type Track = {scene: string; who: string; f: (t: number) => Pose; span: readonly [number, number]};
const tracks: Track[] = [
  {scene: '01', who: 'P', f: C1.pA, span: SHOT.s01Phone},
  {scene: '01', who: 'P', f: C1.pC, span: SHOT.s01Ready},
  {scene: '02', who: 'P', f: C2.p, span: SHOT.s02},
  {scene: '02', who: 'neighbour', f: C2.n, span: SHOT.s02},
  {scene: '03', who: 'P', f: C3.p, span: SHOT.s03},
  {scene: '03', who: 'shopkeeper', f: C3.s, span: SHOT.s03},
  {scene: '04', who: 'P', f: C4.p, span: SHOT.s04Couch},
  {scene: '04', who: 'mover', f: C4.n, span: SHOT.s04Couch},
  {scene: '05', who: 'P', f: C5.p, span: SHOT.s05Arrive},
  {scene: '06', who: 'P', f: C6.p, span: SHOT.s06},
  {scene: '06', who: 'neighbour', f: C6.n, span: SHOT.s06},
  {scene: '06', who: 'shopkeeper', f: C6.s, span: SHOT.s06},
  {scene: '07', who: 'P', f: C7.p, span: SHOT.s07},
  {scene: '07', who: 'stranger', f: C7.s, span: SHOT.s07},
];

const d = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const J = ['head', 'neck', 'hip', 'elL', 'elR', 'haL', 'haR', 'knL', 'knR', 'ftL', 'ftR'] as const;
const issues: string[] = [];
const steps: {t: number; scene: string; who: string; foot: string; speed: number}[] = [];
const out = process.argv[2];

for (const tr of tracks) {
  const [a, b] = tr.span;
  let prev: Pose | null = null;
  let prevV: Record<string, number> = {};
  let worst = {v: 0, t: 0, j: ''};
  // 60 fps checks
  for (let fr = Math.round(a * 60); fr < Math.round(b * 60); fr++) {
    const t = fr / 60;
    const p = tr.f(t);
    const segs: [string, number, number][] = [
      ['upperArmL', d(p.shL, p.elL), RIG.upperArm], ['upperArmR', d(p.shR, p.elR), RIG.upperArm],
      ['forearmL', d(p.elL, p.haL), RIG.forearm], ['forearmR', d(p.elR, p.haR), RIG.forearm],
      ['thighL', d(p.hipL, p.knL), RIG.thigh], ['thighR', d(p.hipR, p.knR), RIG.thigh],
      ['shinL', d(p.knL, p.ftL), RIG.shin], ['shinR', d(p.knR, p.ftR), RIG.shin],
    ];
    for (const [s, len, nom] of segs) if (len > nom + 0.6) issues.push(`${tr.scene} ${tr.who} ${t.toFixed(3)}s ${s} stretched ${len.toFixed(1)}>${nom}`);
    for (const k of Object.values(p)) if (typeof k === 'object' && k && 'x' in k && (!isFinite((k as Vec).x) || !isFinite((k as Vec).y))) issues.push(`${tr.scene} ${tr.who} ${t}s NaN`);
    if (prev && fr > Math.round(a * 60) + 1) {
      for (const j of J) {
        const v = d(p[j], prev[j]);
        if (v > worst.v) worst = {v, t, j};
        const dv = Math.abs(v - (prevV[j] ?? v));
        if (dv > 8) issues.push(`${tr.scene} ${tr.who} ${t.toFixed(3)}s ${j} velocity jump ${dv.toFixed(1)}px/frame`);
        prevV[j] = v;
      }
    }
    prev = p;
  }
  console.log(`scene ${tr.scene} ${tr.who.padEnd(10)} max joint travel ${worst.v.toFixed(1)} px/frame (${worst.j} @ ${worst.t.toFixed(2)}s)`);
  // footstep contacts at 240 Hz: a foot that was lifted >= 3 px comes back down and stops
  for (const foot of ['ftL', 'ftR'] as const) {
    let lowY = -Infinity; // floor estimate: lowest (max y) foot position seen
    for (let t = a; t < b; t += 1 / 240) lowY = Math.max(lowY, tr.f(t)[foot].y);
    let lifted = false;
    let lastX = tr.f(a)[foot].x;
    for (let t = a; t < b; t += 1 / 240) {
      const y = tr.f(t)[foot].y;
      if (lowY - y > 3) lifted = true;
      if (lifted && lowY - y < 0.4) {
        const x = tr.f(t)[foot].x;
        steps.push({t: Math.round(t * 1000) / 1000, scene: tr.scene, who: tr.who, foot, speed: Math.abs(x - lastX)});
        lastX = x;
        lifted = false;
      }
    }
  }
}
steps.sort((x, y) => x.t - y.t);
console.log(`footsteps: ${steps.length}`);
const groups: Record<string, string[]> = {};
for (const i of issues) {
  const k = i.split(' ').slice(0, 2).join(' ') + ' ' + i.split(' ')[3];
  (groups[k] ??= []).push(i.split(' ')[2]);
}
console.log(issues.length ? `ISSUES (${issues.length}):` : 'no motion issues');
for (const [k, v] of Object.entries(groups)) console.log(`  ${k}: ${v.length}x  ${v.slice(0, 8).join(' ')}`);
if (out) writeFileSync(out, JSON.stringify({steps}, null, 1));
