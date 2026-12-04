// "The Last Hour" — his performance (storyboard shots 1A–6A) as 3-D pose keys, plus the props he
// handles. From cues.freeze (16.00) everything is sampled at exactly 16.00: he never moves again.
import { poseKeys, samplePose } from '../../lib/anim/poseKeys';
import { ease, clamp, keys, mix, sample } from '../../lib/anim/keyframes';
import { solveBody, v3, type Body3, type Pose3 } from '../../lib/rig/rig3d';
import type { Vec3 } from '../../lib/camera';
import { CUES } from './timeline';
import { PAPER, PENCIL_LEN, PHONE_DOWN, PHONE_REST } from './room';

const FREEZE = CUES.freeze;

const BASE: Pose3 = {
  px: 0, py: 140, pz: 258, yaw: 0, twist: 0, headTurn: 0, lean: 8, roll: 0, nod: 22, shrug: 0,
  lhx: 64, lhy: 217, lhz: 394, rhx: -64, rhy: 217, rhz: 394, lFlare: 0.2, rFlare: 0.2,
  lfx: 30, lfz: 374, rfx: -30, rfz: 374,
};

/** Pencil held for writing: direction from grip toward the point, and grip-to-point distance. */
export const PENCIL_DIR = v3.norm([0.3, -0.78, 0.55]);
export const GRIP = 34;
/** The point he is writing toward, and the gap left at 16.00 (never touches; paper top = desk + 0.8). */
export const WRITE_AT: [number, number] = [-12, 420];
export const PAPER_TOP = PAPER.c[1] + 0.8;
export const FINAL_GAP = 2.6;

/** Pencil-tip height during the final descent (absolute). */
const TIP_Y = keys([14.0, PAPER_TOP + 34], [14.6, PAPER_TOP + 24], [15.0, PAPER_TOP + 21], [15.4, PAPER_TOP + 12, ease.inOutSine],
  [FREEZE, PAPER_TOP + FINAL_GAP, ease.out]);
const handForTip = (y: number): Partial<Pose3> => {
  const tip: Vec3 = [WRITE_AT[0], y, WRITE_AT[1]];
  const h = v3.sub(tip, v3.mul(PENCIL_DIR, GRIP));
  return { rhx: h[0], rhy: h[1], rhz: h[2] };
};

const P = poseKeys<Pose3>(BASE,
  [0, {}],
  [2.95, {}],
  // 2A — reach for the pencil, stop short, hover.
  [3.35, { rhx: -86, rhy: 240, rhz: 408, lean: 12, nod: 28, rFlare: 0.35 }, ease.out],
  [3.62, { rhx: -84, rhy: 237, rhz: 410 }, ease.inOutSine],
  // …nudge the pencil parallel instead.
  [3.78, { rhx: -74, rhy: 215, rhz: 430 }, ease.inOut],
  [3.95, { rhx: -82, rhy: 215, rhz: 426 }, ease.inOutSine],
  // Square the paper with both hands (an unnecessary adjustment).
  [4.08, { lhx: 56, lhy: 214, lhz: 430, rhx: -56, rhy: 214, rhz: 430, lean: 13, nod: 30 }, ease.inOut],
  [4.32, { lhx: 54, lhz: 424, rhx: -54, rhz: 424 }, ease.inOutSine],
  [4.5, { lhx: 55, lhz: 428, rhx: -55, rhz: 428 }, ease.inOutSine],
  [4.68, {}],
  // 2B — withdraw and lean back (creak 4.75).
  [5.02, { lean: -12, pz: 266, nod: 14, lhx: 30, lhy: 222, lhz: 306, rhx: -30, rhy: 222, rhz: 306, lfz: 392, rfz: 392, rFlare: 0.15, lFlare: 0.15 }, ease.inOut],
  [5.1, {}],
  // …the hand comes back, passes the pencil, takes the phone.
  [5.22, { rhx: -90, rhy: 244, rhz: 414, lean: -6, nod: 22, rFlare: 0.3 }, ease.inOut],
  [5.3, { rhx: -160, rhy: 216, rhz: 410 }, ease.inOutSine],
  [5.58, { rhx: -26, rhy: 262, rhz: 338, lean: -14, nod: 36, rFlare: 0.1 }, ease.inOut],
  [6.99, { rhx: -24, rhy: 263, rhz: 339 }, ease.linear],
  // 3A — 45:00: slumped lower, legs out, still on the phone (pose changes on the cut).
  [7.0, { lean: -22, pz: 282, py: 134, nod: 40, rhx: -22, rhy: 252, rhz: 346, lhx: 26, lhy: 214, lhz: 318, lfz: 455, rfz: 455, lfx: 40, rfx: -36 }, ease.hold],
  [8.3, { rhy: 251 }, ease.linear],
  // 8.30 time-lapse: 6-frame pose blend — phone face-down, chin on hand, staring at the paper.
  [8.4, { lean: 22, pz: 258, py: 140, nod: 16, lhx: 8, lhy: 252, lhz: 352, lFlare: 0.05, rhx: -48, rhy: 217, rhz: 392, rFlare: 0.2, lfz: 374, rfz: 374, lfx: 30, rfx: -30 }, ease.inOut],
  [9.0, { nod: 18 }, ease.inOutSine],
  [9.35, { nod: 26, lhy: 250 }, ease.inOutSine],
  [9.59, { nod: 22 }, ease.inOutSine],
  // 3B — 05:00: head tipped back, staring into nothing (pose on the cut).
  [9.6, { lean: -10, pz: 268, nod: -36, lhx: 60, lhy: 214, lhz: 364, lFlare: 0.25, rhx: -54, rhy: 214, rhz: 372 }, ease.hold],
  [10.99, { nod: -38 }, ease.linear],
  // 4A — 00:05, beep: he stops (11.00), then turns toward the clock over his right shoulder.
  [11.15, {}],
  [11.55, { twist: -38, headTurn: -72, nod: -26, lean: -4, roll: -3 }, ease.out],
  [11.94, { headTurn: -74, nod: -28 }, ease.linear],
  // 4C — bolt upright, shoulders tense.
  [12.0, {}],
  [12.18, { twist: 0, headTurn: 0, lean: 6, pz: 258, nod: 4, roll: 0, shrug: 12, lhx: 48, lhy: 217, lhz: 386, rhx: -48, rhy: 217, rhz: 386, lFlare: 0.05, rFlare: 0.05 }, ease.out],
  [12.5, {}],
  // …looks down at the blank paper; frozen dread.
  [12.75, { nod: 36, lean: 12 }, ease.inOut],
  [13.3, { nod: 37 }, ease.linear],
  // …snatches the pencil, pulls the chair in.
  [13.55, { rhx: -90, rhy: 212, rhz: 426, lean: 18, rFlare: 0.3 }, ease.out],
  [13.72, { rhx: -50, rhy: 252, rhz: 400 }, ease.out],
  [13.95, { pz: 280, lean: 24, lfz: 392, rfz: 392, lhx: 64, lhy: 214, lhz: 404, shrug: 10 }, ease.inOut],
  // 5A/5B — leans over the paper; the hand follows the pencil point (TIP_Y) down.
  [14.6, { lean: 32, nod: 42, pz: 282, ...handForTip(PAPER_TOP + 24) }, ease.inOut],
);

/** Breathing and small tremors; all fade to exactly zero before the freeze. */
function liveOffsets(t: number): Partial<Pose3> {
  const fade = 1 - clamp((t - 15.2) / 0.7, 0, 1);
  const breath = Math.sin((t / 3.6) * Math.PI * 2) * fade;
  const tremor = t > 12.9 ? (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.5) * fade : 0;
  return { lean: 0.7 * breath, shrug: 0.9 * breath + 0.6 * tremor };
}

export function poseAt(tIn: number): Pose3 {
  const t = Math.min(tIn, FREEZE);
  const p = samplePose(P, t);
  if (t >= 14.6) Object.assign(p, handForTip(sample(TIP_Y, t) + pencilTremor(t)));
  else if (t > 14.0) {
    // Blend from the snatch pose to the tip-driven hand.
    const u = ease.inOut(clamp((t - 14.0) / 0.6, 0, 1));
    const h = handForTip(sample(TIP_Y, t));
    p.rhx = mix(p.rhx, h.rhx!, u);
    p.rhy = mix(p.rhy, h.rhy!, u);
    p.rhz = mix(p.rhz, h.rhz!, u);
  }
  const o = liveOffsets(t);
  p.lean += o.lean ?? 0;
  p.shrug += o.shrug ?? 0;
  // Phone-scroll thumb flicks (5.9, 6.3, 6.6) and desk taps (10.2, 10.35) move the hand slightly.
  for (const tt of CUES.sfx.taps) p.rhy += 2.5 * Math.exp(-(((t - tt) / 0.05) ** 2));
  for (const tt of CUES.sfx.deskTaps) p.rhy += 7 * Math.exp(-(((t - tt + 0.06) / 0.05) ** 2));
  return p;
}

/** Hand tremor on the pencil before the freeze (vertical only, zero by 15.9). */
function pencilTremor(t: number) {
  const fade = clamp((15.9 - t) / 0.5, 0, 1);
  return t > 14.6 ? (Math.sin(t * 53) * 0.45 + Math.sin(t * 29 + 2) * 0.35) * fade : 0;
}

export const bodyAt = (t: number): Body3 => solveBody(poseAt(t));

/** Chair slides in with him at 13.7. */
export const chairOffset = (t: number) => 22 * ease.inOut(clamp((Math.min(t, FREEZE) - 13.7) / 0.25, 0, 1));

// ---------------------------------------------------------------------------------------------
// Props he handles.

export const paperRot = (t: number) => mix(-7, 0, ease.inOut(clamp((t - 4.1) / 0.25, 0, 1)));

export type PencilState = { back: Vec3; tip: Vec3 };
export function pencilAt(tIn: number, body: Body3): PencilState {
  const t = Math.min(tIn, FREEZE);
  if (t < CUES.sfx.snatch) {
    // On the desk: rotated 28° → parallel to the paper (nudge 3.78–3.95).
    const r = mix(28, 0, ease.inOut(clamp((t - 3.78) / 0.17, 0, 1)));
    const x = mix(-97, -90, ease.inOut(clamp((t - 3.78) / 0.17, 0, 1)));
    const c: Vec3 = [x, PAPER.c[1] + 3, 426];
    const d: Vec3 = [Math.sin((r * Math.PI) / 180), 0, Math.cos((r * Math.PI) / 180)];
    return { back: v3.sub(c, v3.mul(d, PENCIL_LEN / 2)), tip: v3.add(c, v3.mul(d, PENCIL_LEN / 2)) };
  }
  // In his right hand: from lying flat to the writing angle.
  const u = ease.inOut(clamp((t - CUES.sfx.snatch) / 0.3, 0, 1));
  const dir = v3.norm(v3.mix([0, 0, 1], PENCIL_DIR, u));
  const hand = body.rArm.c;
  const grip = mix(PENCIL_LEN / 2, GRIP, u);
  const tip = v3.add(v3.add(hand, v3.mul(dir, grip)), [0, mix(-9, 0, u), 0]);
  return { back: v3.sub(tip, v3.mul(dir, PENCIL_LEN)), tip };
}

export type PhoneState = { c: Vec3; axes: { ex: Vec3; ey: Vec3; ez: Vec3 } };
const flatAxes = (rotY: number) => {
  const r = (rotY * Math.PI) / 180;
  return { ex: [Math.cos(r), 0, -Math.sin(r)] as Vec3, ey: [0, 1, 0] as Vec3, ez: [Math.sin(r), 0, Math.cos(r)] as Vec3 };
};
export function phoneAt(t: number, body: Body3): PhoneState {
  if (t >= 8.3) {
    const a = flatAxes(-8);
    return { c: PHONE_DOWN, axes: { ex: v3.mul(a.ex, -1), ey: [0, -1, 0], ez: a.ez } }; // face-down
  }
  const rest = { c: PHONE_REST, axes: flatAxes(10) };
  if (t < 5.3) return rest;
  // Held in the right hand, screen toward his face.
  const hand = body.rArm.c;
  const toHead = v3.norm(v3.sub(body.head, hand));
  const ey = toHead;
  let ex = v3.norm(v3.cross([0, 1, 0], ey));
  if (v3.len(ex) < 1e-3) ex = [1, 0, 0];
  const ez = v3.cross(ex, ey);
  // Hand at the phone's lower half; the phone sits slightly toward his face.
  const held: PhoneState = { c: v3.add(v3.add(hand, v3.mul(ez, 22)), v3.mul(ey, 8)), axes: { ex, ey, ez } };
  const u = ease.inOut(clamp((t - 5.3) / 0.12, 0, 1));
  if (u >= 1) return held;
  const mixAx = (a: Vec3, b: Vec3) => v3.norm(v3.mix(a, b, u));
  return { c: v3.mix(rest.c, held.c, u), axes: { ex: mixAx(rest.axes.ex, held.axes.ex), ey: mixAx(rest.axes.ey, held.axes.ey), ez: mixAx(rest.axes.ez, held.axes.ez) } };
}
