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
  // 2A — he reaches for the pencil, stops short with the hand hovering over it…
  [3.3, { rhx: -88, rhy: 238, rhz: 414, lean: 14, nod: 30, rFlare: 0.35 }, ease.out],
  [3.48, { rhx: -87, rhy: 236, rhz: 416 }, ease.inOutSine],
  // …recoils: the hand snaps back to his chest, the head turns away from the paper.
  [3.62, { rhx: -40, rhy: 262, rhz: 352, lean: 4, nod: 12, headTurn: -26, rFlare: 0.15 }, ease.out],
  // …then fidgets instead: flicks the pencil parallel (3.80).
  [3.76, { rhx: -76, rhy: 214, rhz: 432, headTurn: -6, nod: 26, lean: 12 }, ease.inOut],
  [3.92, { rhx: -84, rhy: 216, rhz: 426 }, ease.inOutSine],
  // Squares the paper with both hands (fussing, 4.10) — two little taps of alignment.
  [4.08, { lhx: 56, lhy: 214, lhz: 432, rhx: -56, rhy: 214, rhz: 432, lean: 14, nod: 32, headTurn: 0 }, ease.inOut],
  [4.24, { lhx: 53, lhz: 422, rhx: -53, rhz: 422 }, ease.inOutSine],
  [4.36, { lhx: 55, lhz: 428, rhx: -55, rhz: 428 }, ease.inOutSine],
  [4.5, {}],
  // 2B — pushes away and leans right back, hands behind the head (creak 4.75; see BEHIND_HEAD).
  [4.95, { lean: -16, pz: 268, nod: 6, lfz: 400, rfz: 400, lFlare: 0.15, rFlare: 0.15, lhx: 26, lhy: 300, lhz: 300, rhx: -26, rhy: 300, rhz: 300 }, ease.inOut],
  [5.08, {}],
  // …the right hand drops past the pencil and takes the phone instead.
  [5.2, { rhx: -96, rhy: 244, rhz: 410, lean: -8, nod: 20, rFlare: 0.3 }, ease.inOut],
  [5.3, { rhx: -160, rhy: 216, rhz: 410 }, ease.inOutSine],
  // 2C — turned away from the desk, slumped, phone up at his face.
  [5.62, { rhx: -40, rhy: 262, rhz: 330, lhx: 20, lhy: 214, lhz: 316, lean: -14, nod: 34, twist: -22, headTurn: -8, rFlare: 0.1 }, ease.inOut],
  [6.99, { rhx: -38, rhy: 263, rhz: 331 }, ease.linear],
  // 3A — 45:00: sprawled, legs out to the side, upper body turned away from the paper.
  [7.0, { lean: -24, pz: 284, py: 132, nod: 40, twist: -32, headTurn: -6, rhx: -46, rhy: 254, rhz: 338, lhx: 12, lhy: 210, lhz: 306, lfz: 450, rfz: 440, lfx: -6, rfx: -84 }, ease.hold],
  [8.3, { rhy: 253 }, ease.linear],
  // 8.30 time-lapse: 6-frame pose blend — phone face-down, chin on hand, staring at the paper.
  [8.4, { lean: 22, pz: 258, py: 140, nod: 16, twist: 0, headTurn: 0, lhx: 8, lhy: 252, lhz: 352, lFlare: 0.05, rhx: -48, rhy: 217, rhz: 392, rFlare: 0.2, lfz: 374, rfz: 374, lfx: 30, rfx: -30 }, ease.inOut],
  // …the right hand creeps toward the pencil once more…
  [8.85, {}],
  [9.2, { rhx: -82, rhy: 226, rhz: 418, nod: 20, rFlare: 0.3 }, ease.inOutSine],
  [9.32, { rhx: -84, rhy: 225, rhz: 419 }, ease.linear],
  // …and gives up: hand back, a sigh (shoulders up, then down).
  [9.48, { rhx: -50, rhy: 217, rhz: 390, shrug: 7, nod: 24 }, ease.inOut],
  [9.59, { shrug: 0 }, ease.inOutSine],
  // 3B — 05:00: leaned back, one hand behind the head, staring at the ceiling; the left hand drums.
  [9.6, { lean: -14, pz: 270, nod: -36, lhx: 62, lhy: 210, lhz: 368, lFlare: 0.25, rhx: -26, rhy: 300, rhz: 300, rFlare: 0.4 }, ease.hold],
  [10.99, { nod: -38 }, ease.linear],
  // 4A — 00:05, beep (11.00): a jolt…
  [11.05, { shrug: 9, lean: -10 }, ease.out],
  // …the head whips round toward the clock (leads), the hand leaves the head…
  [11.2, { headTurn: -58, nod: -18, rhx: -60, rhy: 222, rhz: 360, rFlare: 0.2, lhy: 206 }, ease.out],
  // …the torso follows, shoulders up to the ears, up off the backrest; overshoot…
  [11.4, { twist: -36, headTurn: -82, nod: -32, lean: 2, roll: -5, shrug: 17, pz: 262 }, ease.out],
  // …and settle, rigid.
  [11.6, { headTurn: -75, nod: -28, roll: -3, shrug: 15 }, ease.inOutSine],
  [11.94, { headTurn: -76, nod: -29 }, ease.linear],
  // 4C — the head snaps back first…
  [12.04, { headTurn: -10, twist: -24, nod: 0 }, ease.out],
  // …the body follows: bolt upright, both hands slam flat on the desk (12.16).
  [12.16, { twist: 0, headTurn: 0, lean: 12, pz: 258, nod: 10, roll: 0, shrug: 18, lhx: 54, lhy: 205, lhz: 400, rhx: -54, rhy: 205, rhz: 400, lFlare: 0.3, rFlare: 0.3 }, ease.out],
  [12.3, { lean: 10 }, ease.inOutSine],
  // …stares down at the blank paper; a small head shake (denial)…
  [12.6, { nod: 38, lean: 14 }, ease.inOut],
  [12.78, { headTurn: 8 }, ease.inOutSine],
  [12.96, { headTurn: -8 }, ease.inOutSine],
  [13.12, { headTurn: 5 }, ease.inOutSine],
  [13.28, { headTurn: 0 }, ease.inOutSine],
  // …a breath of anticipation (pulls back, hand lifts)…
  [13.45, { lean: 6, nod: 30, rhx: -60, rhy: 236, rhz: 392, rFlare: 0.35 }, ease.inOut],
  // …snatches the pencil (13.55), pulls the chair in (13.70) and hunches over the paper.
  [13.55, { rhx: -90, rhy: 212, rhz: 428, lean: 20, nod: 36, rFlare: 0.3 }, ease.out],
  [13.7, { rhx: -48, rhy: 254, rhz: 400, lean: 26 }, ease.out],
  [13.95, { pz: 280, lean: 28, lfz: 392, rfz: 392, lhx: 64, lhy: 205, lhz: 404, shrug: 12 }, ease.inOut],
  // 5A/5B — leans over the paper; the hand follows the pencil point (TIP_Y) down.
  [14.6, { lean: 33, nod: 44, pz: 282, shrug: 10, ...handForTip(PAPER_TOP + 24) }, ease.inOut],
);

/** Breathing and small tremors; all fade to exactly zero before the freeze. */
function liveOffsets(t: number): Partial<Pose3> {
  const fade = 1 - clamp((t - 15.2) / 0.7, 0, 1);
  const calm = 1 - clamp((t - 11.0) / 0.2, 0, 1);
  const breath = Math.sin((t / 3.6) * Math.PI * 2) * fade * calm;
  // After the beep: quick, shallow panic breathing (≈3 per second) plus a tremor.
  const panic = clamp((t - 12.2) / 0.4, 0, 1) * fade;
  const pant = Math.sin((t - 12.2) * Math.PI * 2 * 3.1) * panic;
  const tremor = t > 12.9 ? (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.5) * fade : 0;
  return { lean: 0.7 * breath + 0.5 * pant, shrug: 0.9 * breath + 2.2 * pant + 0.6 * tremor };
}

/** Hands clasped behind the head: blend weight per hand (0 = pose keys, 1 = behind the head). */
const BEHIND_L = keys([0, 0], [4.62, 0], [4.95, 1, ease.inOut], [5.08, 1], [5.18, 0, ease.inOut]);
const BEHIND_R = keys([0, 0], [4.62, 0], [4.95, 1, ease.inOut], [5.06, 1], [5.16, 0, ease.inOut], [9.59, 0], [9.6, 1, ease.hold], [11.0, 1], [11.18, 0, ease.out]);
function behindHead(p: Pose3, t: number) {
  const wl = sample(BEHIND_L, t);
  const wr = sample(BEHIND_R, t);
  if (wl <= 0 && wr <= 0) return;
  const b = solveBody(p);
  const back = v3.mul(b.headDir, -24);
  const yawL: Vec3 = (() => { const y = ((p.yaw + p.twist) * Math.PI) / 180; return [Math.cos(y), 0, -Math.sin(y)]; })();
  const at = (side: 1 | -1) => v3.add(v3.add(v3.add(b.head, back), v3.mul(yawL, side * 30)), [0, -8, 0]);
  const l = at(1);
  const r = at(-1);
  p.lhx = mix(p.lhx, l[0], wl); p.lhy = mix(p.lhy, l[1], wl); p.lhz = mix(p.lhz, l[2], wl);
  p.rhx = mix(p.rhx, r[0], wr); p.rhy = mix(p.rhy, r[1], wr); p.rhz = mix(p.rhz, r[2], wr);
  p.lFlare = mix(p.lFlare, 1, wl);
  p.rFlare = mix(p.rFlare, 1, wr);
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
  behindHead(p, t);
  const o = liveOffsets(t);
  p.lean += o.lean ?? 0;
  p.shrug += o.shrug ?? 0;
  // Phone-scroll thumb flicks (5.9, 6.3, 6.6) and desk taps (10.2, 10.35) move the hand slightly.
  for (const tt of CUES.sfx.taps) p.rhy += 2.5 * Math.exp(-(((t - tt) / 0.05) ** 2));
  for (const tt of CUES.sfx.deskTaps) p.lhy += 7 * Math.exp(-(((t - tt + 0.06) / 0.05) ** 2));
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
