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
  return outward < 0 ? (e1.x < e2.x ? e1 : e2) : e1.x > e2.x ? e1 : e2;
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
}

export const buildPose = (s: BodySpec): Pose => {
  const torsoLen = RIG.torso * (1 - 0.75 * s.torsoFlex);
  const down = polar(torsoLen, -s.lean);
  const hip = add(s.neck, down);
  const perp = {x: Math.cos(s.lean), y: Math.sin(-s.lean) * -1};
  const shL = {x: s.neck.x - RIG.shoulderHalf * perp.x, y: s.neck.y - RIG.shoulderHalf * perp.y};
  const shR = {x: s.neck.x + RIG.shoulderHalf * perp.x, y: s.neck.y + RIG.shoulderHalf * perp.y};
  const headDist = RIG.neckGap + RIG.headR - s.headDrop;
  const head = add(s.neck, polar(-headDist, -s.lean + s.headTilt));
  const elL = ik(shL, s.hands.L, RIG.upperArm, RIG.forearm, -1);
  const elR = ik(shR, s.hands.R, RIG.upperArm, RIG.forearm, 1);
  const hipL = {x: hip.x - RIG.hipHalf, y: hip.y};
  const hipR = {x: hip.x + RIG.hipHalf, y: hip.y};
  const leg = (h: Vec, l: LegSpec) => {
    const kn = add(h, polar(RIG.thigh * (1 - 0.8 * l.thighFlex), l.thighAngle));
    const ft = add(kn, polar(RIG.shin * (1 - 0.8 * l.shinFlex), l.shinAngle));
    return {kn, ft};
  };
  const L = leg(hipL, s.legs.L);
  const R = leg(hipR, s.legs.R);
  return {
    head,
    neck: s.neck,
    hip,
    shL,
    shR,
    elL,
    elR,
    haL: s.hands.L,
    haR: s.hands.R,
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
