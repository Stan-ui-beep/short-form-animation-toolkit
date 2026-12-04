// 3-D stickman solver for sets built in true perspective (see camera/perspective.ts).
// Same proportions as the 2.5D rig (RIG); joints are solved in world space (X right, Y up, Z toward
// the default front camera), then projected per shot, so every angle (front, side, overhead, low,
// POV) shows the same body in the same room. Drawn by the scene (see the-last-hour/Scene.tsx) in the existing look.
import { RIG } from './rig';
import type { Vec3 } from '../camera/perspective';

export type Pose3 = {
  /** Pelvis (hip joint centre) in world units. */
  px: number; py: number; pz: number;
  /** Body facing in degrees: 0 = +Z, positive turns toward +X (the character's left when facing +Z). */
  yaw: number;
  /** Extra yaw of the upper body (chest, arms' shoulders) and of the head on top of that. */
  twist: number;
  headTurn: number;
  /** Torso pitch, degrees: positive = lean forward, negative = recline. */
  lean: number;
  /** Torso roll, degrees: positive = lean toward the character's left. */
  roll: number;
  /** Head pitch relative to the torso: positive = nod down, negative = look up. */
  nod: number;
  /** Shoulders raised (tension), world units. */
  shrug: number;
  /** Hand targets (world). */
  lhx: number; lhy: number; lhz: number;
  rhx: number; rhy: number; rhz: number;
  /** Elbow flare 0 = elbows down, 1 = elbows out to the side. */
  lFlare: number; rFlare: number;
  /** Feet on the floor (world x, z); y is the floor. */
  lfx: number; lfz: number; rfx: number; rfz: number;
};

export type Bone = { a: Vec3; b: Vec3; c: Vec3; kind: 'arm' | 'leg'; side: 1 | -1 };
export type Body3 = {
  pelvis: Vec3; neck: Vec3; head: Vec3;
  /** Unit vector the head faces (for shading). */
  headDir: Vec3;
  lArm: Bone; rArm: Bone; lLeg: Bone; rLeg: Bone;
};

const rad = (d: number) => (d * Math.PI) / 180;
export const v3 = {
  add: (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a: Vec3) => Math.hypot(a[0], a[1], a[2]),
  norm: (a: Vec3): Vec3 => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mix: (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

/** Frame for a yaw: forward f, left l (character's left), up. */
const frame = (yawDeg: number) => {
  const y = rad(yawDeg);
  const f: Vec3 = [Math.sin(y), 0, Math.cos(y)];
  const l: Vec3 = [Math.cos(y), 0, -Math.sin(y)];
  return { f, l };
};

/** Two-bone IK in 3D; the middle joint bends toward `pole`. Out-of-reach targets straighten smoothly. */
export function twoBone(a: Vec3, target: Vec3, l1: number, l2: number, pole: Vec3): { mid: Vec3; end: Vec3 } {
  const d = v3.sub(target, a);
  const raw = v3.len(d);
  const n = raw > 1e-6 ? v3.mul(d, 1 / raw) : ([0, -1, 0] as Vec3);
  const dist = Math.min(Math.max(raw, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const ang = Math.acos(Math.min(1, Math.max(-1, cosA)));
  let p = v3.sub(pole, v3.mul(n, v3.dot(pole, n)));
  if (v3.len(p) < 1e-6) p = [0, -1, 0];
  p = v3.norm(p);
  const mid = v3.add(a, v3.add(v3.mul(n, l1 * Math.cos(ang)), v3.mul(p, l1 * Math.sin(ang))));
  const end = v3.add(mid, v3.mul(v3.norm(v3.sub(target, mid)), l2));
  return { mid, end };
}

/** Sole contact point → ankle joint height above the floor. */
export const ANKLE_Y = RIG.limb / 2;

export function solveBody(p: Pose3, floorY = 0): Body3 {
  const pelvis: Vec3 = [p.px, p.py, p.pz];
  const lower = frame(p.yaw);
  const upper = frame(p.yaw + p.twist);
  // Spine: up, pitched toward the upper forward by `lean`, rolled toward the left by `roll`.
  const lean = rad(p.lean);
  const roll = rad(p.roll);
  const spine = v3.norm(v3.add(v3.add(v3.mul([0, 1, 0], Math.cos(lean) * Math.cos(roll)), v3.mul(upper.f, Math.sin(lean))),
    v3.mul(upper.l, Math.sin(roll) * Math.cos(lean))));
  const neck = v3.add(pelvis, v3.mul(spine, RIG.torso));
  // Head direction: spine pitched by the nod, turned by headTurn about the spine axis (approx. world Y).
  const head = frame(p.yaw + p.twist + p.headTurn);
  const nod = rad(p.nod);
  const headUp = v3.norm(v3.add(v3.mul(spine, Math.cos(nod)), v3.mul(head.f, Math.sin(nod))));
  const headC = v3.add(neck, v3.mul(headUp, RIG.neck + RIG.headR));
  const headDir = v3.norm(v3.add(v3.mul(head.f, Math.cos(nod)), v3.mul(spine, -Math.sin(nod))));

  const shoulderC = v3.add(v3.sub(neck, v3.mul(spine, RIG.shoulderDrop)), [0, p.shrug, 0]);
  const shoulder = (side: 1 | -1) => v3.add(shoulderC, v3.mul(upper.l, side * RIG.shoulderSpread));
  const hip = (side: 1 | -1) => v3.add(pelvis, v3.mul(lower.l, side * RIG.hipSpread));

  const arm = (side: 1 | -1, target: Vec3, flare: number): Bone => {
    const a = shoulder(side);
    // Elbows hang down and slightly back; `flare` swings them out to the side.
    const pole = v3.add(v3.add([0, -1, 0], v3.mul(upper.l, side * (0.12 + 1.4 * flare))), v3.mul(upper.f, -0.35));
    const s = twoBone(a, target, RIG.upperArm, RIG.foreArm, pole);
    return { a, b: s.mid, c: s.end, kind: 'arm', side };
  };
  const leg = (side: 1 | -1, fx: number, fz: number): Bone => {
    const a = hip(side);
    const pole = v3.add(v3.add(lower.f, [0, 0.6, 0]), v3.mul(lower.l, side * 0.12));
    const s = twoBone(a, [fx, floorY + ANKLE_Y, fz], RIG.thigh, RIG.shin, pole);
    return { a, b: s.mid, c: s.end, kind: 'leg', side };
  };

  return {
    pelvis, neck, head: headC, headDir,
    lArm: arm(1, [p.lhx, p.lhy, p.lhz], p.lFlare),
    rArm: arm(-1, [p.rhx, p.rhy, p.rhz], p.rFlare),
    lLeg: leg(1, p.lfx, p.lfz),
    rLeg: leg(-1, p.rfx, p.rfz),
  };
}
