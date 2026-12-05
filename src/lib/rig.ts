// Front-view stickman rig. One set of proportions for every character (visual-direction skill).
// Coordinates are world pixels of the 1080 x 1920 wide shot.

export interface Vec {
  x: number;
  y: number;
}

export const RIG = {
  headR: 27,
  neckGap: 7,
  torso: 112,
  shoulderHalf: 21,
  hipHalf: 13,
  upperArm: 66,
  forearm: 62,
  thigh: 80,
  shin: 76,
  limbW: 17,
  torsoW: 30,
  handR: 10,
} as const;

export const ARM_LEN = RIG.upperArm + RIG.forearm;
export const LEG_LEN = RIG.thigh + RIG.shin;

export interface Face {
  visible: number; // 0 = back of head, 1 = facing camera
  open: number; // eyelid opening 0..1
  browAngle: number; // degrees; + = inner ends down (focus/strain), - = inner ends up (worry)
  browLift: number; // px, + = raised
  pupil: Vec; // px offset of pupils
  shiftX: number; // px offset of the whole face (turning)
  shiftY?: number; // px, + = face slides down (head pitched toward the floor)
  smile?: number; // 0..1 "eye smile": the lower lid rises into a crescent (no mouth needed)
}

export const NEUTRAL_FACE: Face = {visible: 1, open: 0.85, browAngle: 0, browLift: 0, pupil: {x: 0, y: 0}, shiftX: 0};

export interface Pose {
  head: Vec;
  neck: Vec;
  hip: Vec;
  shL: Vec;
  shR: Vec;
  elL: Vec;
  elR: Vec;
  haL: Vec;
  haR: Vec;
  hipL: Vec;
  hipR: Vec;
  knL: Vec;
  knR: Vec;
  ftL: Vec;
  ftR: Vec;
  face: Face;
  /** draw the hands as closed grips on a bar */
  gripping: boolean;
}

const add = (a: Vec, b: Vec): Vec => ({x: a.x + b.x, y: a.y + b.y});
const polar = (len: number, angle: number): Vec => ({x: Math.sin(angle) * len, y: Math.cos(angle) * len});

/** Two-bone IK. `outward` = -1 bends the elbow toward screen-left, +1 toward screen-right. */
export const ik = (root: Vec, target: Vec, a: number, b: number, outward: number): Vec => {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 0.5), a + b - 0.01);
  const theta = Math.atan2(dy, dx);
  const A = Math.acos((a * a + d * d - b * b) / (2 * a * d));
  const e1 = {x: root.x + a * Math.cos(theta + A), y: root.y + a * Math.sin(theta + A)};
  const e2 = {x: root.x + a * Math.cos(theta - A), y: root.y + a * Math.sin(theta - A)};
  // prefer the solution that lies outward-and-down of the bone line (stable; never flips when the
  // hand passes level with the shoulder)
  const mx = (root.x + target.x) / 2;
  const my = (root.y + target.y) / 2;
  const score = (e: Vec) => (e.x - mx) * outward * 0.6 + (e.y - my) * 0.8;
  return score(e1) >= score(e2) ? e1 : e2;
};

export interface LegSpec {
  /** in-plane thigh angle from straight down (radians, + = screen-right) */
  thighAngle: number;
  /** 0..1 hip flexion toward camera: foreshortens the thigh */
  thighFlex: number;
  shinAngle: number;
  /** 0..1 foreshortening of the shin */
  shinFlex: number;
}

export interface BodySpec {
  neck: Vec;
  /** in-plane torso lean (radians, + = top leans toward screen-left as hips go right) */
  lean: number;
  /** 0..1 bending toward camera: foreshortens torso */
  torsoFlex: number;
  headTilt: number; // radians, head offset rotation around the neck
  headDrop: number; // px the head sinks toward the shoulders (fatigue / looking down)
  hands: {L: Vec; R: Vec};
  legs: {L: LegSpec; R: LegSpec};
  face: Face;
  gripping: boolean;
  /** px the shoulder line rises above the torso top (dead-hang shrug); negative = slumped */
  shrug?: number;
  /** 0..1 elbows bend back out of plane when flexed (reduces sideways flare) */
  elbowTuck?: number;
  /** 0..1 arms read as straight but foreshortened (swinging toward/away from camera) */
  armStraight?: number;
  /** planted feet (world px). When given, legs are solved to these points instead of `legs`. */
  feet?: {L: Vec; R: Vec};
}

/**
 * Front-view leg to a planted foot. A shorter hip–foot distance means the knee bends mostly toward
 * the camera (foreshortened), with a small outward in-plane offset.
 */
export const legTo = (hip: Vec, foot: Vec, outward: number): {kn: Vec; ft: Vec} => {
  const L = RIG.thigh + RIG.shin;
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  let d = Math.hypot(dx, dy);
  if (d > L - 0.02) {
    // out of reach: the heel peels up (foot slides toward the hip) instead of the leg stretching
    const k = (L - 0.02) / d;
    foot = {x: hip.x + dx * k, y: hip.y + dy * k};
    return {kn: {x: hip.x + dx * k * (RIG.thigh / L), y: hip.y + dy * k * (RIG.thigh / L)}, ft: foot};
  }
  const ratio = RIG.thigh / L;
  const bend = d < L ? Math.sqrt(L * L - d * d) / 2 : 0;
  const nx = -dy / (d || 1);
  const ny = dx / (d || 1);
  const sgn = Math.sign(nx) === Math.sign(outward) ? 1 : -1;
  return {
    kn: {x: hip.x + dx * ratio + sgn * nx * bend * 0.22, y: hip.y + dy * ratio + sgn * ny * bend * 0.22},
    ft: foot,
  };
};

export const buildPose = (s: BodySpec): Pose => {
  const torsoLen = RIG.torso * (1 - 0.75 * s.torsoFlex);
  const down = polar(torsoLen, -s.lean);
  const hip = add(s.neck, down);
  const perp = {x: Math.cos(s.lean), y: Math.sin(-s.lean) * -1};
  const sh = s.shrug ?? 0;
  const shL = {x: s.neck.x - RIG.shoulderHalf * perp.x, y: s.neck.y - RIG.shoulderHalf * perp.y - sh};
  const shR = {x: s.neck.x + RIG.shoulderHalf * perp.x, y: s.neck.y + RIG.shoulderHalf * perp.y - sh};
  const headDist = RIG.neckGap + RIG.headR - s.headDrop;
  const head = add(s.neck, polar(-headDist, -s.lean + s.headTilt));
  const tuck = (S: Vec, Hd: Vec, e: Vec) => {
    const k = s.elbowTuck ?? 0;
    if (k <= 0) return e;
    const d = Math.hypot(Hd.x - S.x, Hd.y - S.y);
    const flex = Math.min(1, Math.max(0, (1 - d / ARM_LEN) * 1.6));
    const r = RIG.upperArm / ARM_LEN;
    const mid = {x: S.x + (Hd.x - S.x) * r, y: S.y + (Hd.y - S.y) * r};
    const w = k * flex * 0.55;
    return {x: e.x + (mid.x - e.x) * w, y: e.y + (mid.y - e.y) * w};
  };
  // a hand can never be further than the arm reaches (no stretched forearms)
  const reachClamp = (S: Vec, Hd: Vec): Vec => {
    const d = Math.hypot(Hd.x - S.x, Hd.y - S.y);
    const max = ARM_LEN - 0.02;
    return d <= max ? Hd : {x: S.x + ((Hd.x - S.x) * max) / d, y: S.y + ((Hd.y - S.y) * max) / d};
  };
  const hL = s.gripping ? s.hands.L : reachClamp(shL, s.hands.L);
  const hR = s.gripping ? s.hands.R : reachClamp(shR, s.hands.R);
  const straight = (S: Vec, Hd: Vec, e: Vec) => {
    const k = s.armStraight ?? 0;
    if (k <= 0) return e;
    const r = RIG.upperArm / ARM_LEN;
    return {x: e.x + (S.x + (Hd.x - S.x) * r - e.x) * k, y: e.y + (S.y + (Hd.y - S.y) * r - e.y) * k};
  };
  const elL = straight(shL, hL, tuck(shL, hL, ik(shL, hL, RIG.upperArm, RIG.forearm, -1)));
  const elR = straight(shR, hR, tuck(shR, hR, ik(shR, hR, RIG.upperArm, RIG.forearm, 1)));
  const hipL = {x: hip.x - RIG.hipHalf, y: hip.y};
  const hipR = {x: hip.x + RIG.hipHalf, y: hip.y};
  const leg = (h: Vec, l: LegSpec) => {
    const kn = add(h, polar(RIG.thigh * (1 - 0.8 * l.thighFlex), l.thighAngle));
    const ft = add(kn, polar(RIG.shin * (1 - 0.8 * l.shinFlex), l.shinAngle));
    return {kn, ft};
  };
  const L = s.feet ? legTo(hipL, s.feet.L, -1) : leg(hipL, s.legs.L);
  const R = s.feet ? legTo(hipR, s.feet.R, 1) : leg(hipR, s.legs.R);
  return {
    head,
    neck: s.neck,
    hip,
    shL,
    shR,
    elL,
    elR,
    haL: hL,
    haR: hR,
    hipL,
    hipR,
    knL: L.kn,
    knR: R.kn,
    ftL: L.ft,
    ftR: R.ft,
    face: s.face,
    gripping: s.gripping,
  };
};

/** Lowest point of the figure (feet), used for floor contact and shadows. */
export const feetY = (p: Pose) => Math.max(p.ftL.y, p.ftR.y) + RIG.limbW / 2;

export const STRAIGHT_LEG: LegSpec = {thighAngle: 0, thighFlex: 0, shinAngle: 0, shinFlex: 0};
