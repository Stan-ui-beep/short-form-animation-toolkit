// "The Last Hour": production-code checks.
//  1. The pencil never touches the paper (held pencil, every frame), and the gap left at 16.00.
//  2. From 16.00 to the last frame he is completely motionless (pose, joints, chair, pencil identical).
//  3. The countdown values the audience can see (clock face inside the frame) are exactly the brief's.
//  4. The final message box does not overlap him, the paper or the clock in 6A.
import { perspective } from '../../src/lib/camera/perspective';
import { cameraAt, clockAt } from '../../src/projects/the-last-hour/timeline';
import { bodyAt, chairOffset, pencilAt, poseAt, PAPER_TOP, FINAL_GAP } from '../../src/projects/the-last-hour/character';
import { CLOCK, PAPER } from '../../src/projects/the-last-hour/room';
import { MESSAGE } from '../../src/projects/the-last-hour/FinalMessage';
import { RIG } from '../../src/lib/rig/rig';
import cues from '../../src/projects/the-last-hour/cues.json';

type V = [number, number, number];
const FPS = 60;
const N = cues.duration * FPS;

export function lastHourChecks() {
  // 1. Pencil gap — held pencil from the snatch on; the tip and the whole shaft stay above the paper.
  let minGap = Infinity, minGapT = 0;
  for (let f = Math.round(cues.sfx.snatch * FPS); f < N; f++) {
    const t = f / FPS;
    const pen = pencilAt(t, bodyAt(t));
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const p = pen.back.map((v, i) => v + (pen.tip[i] - v) * u) as V;
      const over = Math.abs(p[0] - PAPER.c[0]) < PAPER.w / 2 + 4 && Math.abs(p[2] - PAPER.c[2]) < PAPER.d / 2 + 4;
      if (!over) continue;
      const gap = p[1] - PAPER_TOP - (k === 10 ? 0 : 3); // shaft half-thickness
      if (gap < minGap) { minGap = gap; minGapT = t; }
    }
  }
  const t16 = cues.freeze;
  const pen16 = pencilAt(t16, bodyAt(t16));
  const gap16 = pen16.tip[1] - PAPER_TOP;
  const P5B = perspective(cameraAt(15.99).cam);
  const a = P5B(pen16.tip as V);
  const b = P5B([pen16.tip[0], PAPER_TOP, pen16.tip[2]]);
  const gapPx = Math.hypot(a.x - b.x, a.y - b.y);

  // 2. Motionless after the freeze.
  const ref = JSON.stringify({ p: poseAt(t16), b: bodyAt(t16), c: chairOffset(t16), pen: pen16 });
  let moving = 0;
  for (let f = t16 * FPS; f < N; f++) {
    const t = f / FPS;
    const s = JSON.stringify({ p: poseAt(t), b: bodyAt(t), c: chairOffset(t), pen: pencilAt(t, bodyAt(t)) });
    if (s !== ref) moving++;
  }

  // 3. Visible countdown sequence (MM:SS while at least 60 % of the face is inside the frame and lit).
  const seen: string[] = [];
  const hw = CLOCK.housing;
  for (let f = 0; f < N; f++) {
    const t = f / FPS;
    const { cam, shot } = cameraAt(t);
    if (shot.name === '4B' ? false : false) continue;
    const P = perspective(cam);
    const fw = P.basis.forward;
    const corners: V[] = [[-hw.w * 0.4, CLOCK.c[1] - 70, 31], [hw.w * 0.4, CLOCK.c[1] - 70, 31], [-hw.w * 0.4, CLOCK.c[1] + 70, 31], [hw.w * 0.4, CLOCK.c[1] + 70, 31]];
    const inFrame = corners.filter((c) => {
      const d = [c[0] - P.eye[0], c[1] - P.eye[1], c[2] - P.eye[2]];
      if (d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2] < 5) return false;
      const q = P(c);
      return q.x >= 0 && q.x <= 1080 && q.y >= 0 && q.y <= 1920;
    }).length;
    const st = clockAt(t);
    if (t < cues.clock.lock || inFrame < 3 || st.lit < 0.3 || st.rollSmear > 0) continue; // startup self-test (88:88) excluded
    const v = `${st.digits.slice(0, 2)}:${st.digits.slice(2)}`;
    if (seen[seen.length - 1] !== v) seen.push(v);
  }

  // 4. Message box vs him, the paper and the clock in 6A (full-res px).
  const t6 = 18;
  const P6 = perspective(cameraAt(t6).cam);
  const box = (pts: V[], pad: (i: number) => number = () => 0) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach((p, i) => { const q = P6(p); const r = pad(i) * q.s; x0 = Math.min(x0, q.x - r); x1 = Math.max(x1, q.x + r); y0 = Math.min(y0, q.y - r); y1 = Math.max(y1, q.y + r); });
    return { x0, y0, x1, y1 };
  };
  const bd = bodyAt(t6);
  const fig = box([bd.head, bd.neck, bd.pelvis, bd.lArm.b, bd.lArm.c, bd.rArm.b, bd.rArm.c, bd.lLeg.b, bd.lLeg.c, bd.rLeg.b, bd.rLeg.c], (i) => (i === 0 ? RIG.headR : RIG.limb / 2 + 2));
  const paper = box([[PAPER.c[0] - PAPER.w / 2, 201, PAPER.c[2] - PAPER.d / 2], [PAPER.c[0] + PAPER.w / 2, 201, PAPER.c[2] + PAPER.d / 2]]);
  const clock = box([[-hw.w / 2, CLOCK.c[1] - hw.h / 2, 30], [hw.w / 2, CLOCK.c[1] + hw.h / 2, 30]]);
  // Text block: centred, top MESSAGE.top, two lines; width bounded generously (13 chars × 0.68 em).
  const mw = 13 * 0.68 * MESSAGE.size;
  const msg = { x0: 540 - mw / 2, y0: MESSAGE.top, x1: 540 + mw / 2, y1: MESSAGE.top + 2 * MESSAGE.size * MESSAGE.lineH };
  const hit = (r: typeof msg) => !(r.x1 < msg.x0 || r.x0 > msg.x1 || r.y1 < msg.y0 || r.y0 > msg.y1);
  return {
    minGap, minGapT, gap16, finalGap: FINAL_GAP, gapPx, moving,
    seen, overlaps: { figure: hit(fig), paper: hit(paper), clock: hit(clock) },
    clearance: { figureTop: Math.round(fig.y0), figureBottom: Math.round(fig.y1), paperBottom: Math.round(paper.y1), clockBottom: Math.round(clock.y1), messageTop: msg.y0, messageBottom: Math.round(msg.y1) },
  };
}
