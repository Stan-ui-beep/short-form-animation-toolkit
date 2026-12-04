// Stickman rig: pose definition and solver (forward kinematics, 2-bone arm IK, auto-grounding).
//
// Angles are authored in a PROFILE frame where the character faces right (+x):
//   dir(φ) = (sin φ, cos φ) — φ measured from straight down, positive swings toward "forward".
// `yaw` then turns the body in 2.5D: 0 = facing right, 90 = facing camera, 180 = facing left,
// -90 = facing away. Forward-pointing limbs are squashed by cos(yaw); shoulders and hips spread by
// sin(yaw), which is what makes a flat rig read as turning.

export const RIG = {
  headR: 42,
  neck: 12,
  torso: 125,
  shoulderDrop: 10,
  upperArm: 92,
  foreArm: 86,
  thigh: 112,
  shin: 108,
  limb: 34,
  torsoW: 44,
  shoulderSpread: 25,
  hipSpread: 13,
} as const;

export type Pose = {
  /** Pelvis x in scene pixels. */
  x: number;
  /** 0 = touching the back wall … 1 = front of the stage. Drives scale and floor contact line. */
  depth: number;
  /** Body yaw in degrees (legs and pelvis). */
  yaw: number;
  /** Extra yaw for torso, arms and head (looking back over a shoulder, reaching behind). */
  twist: number;
  /** Torso lean in degrees, positive = forward. */
  torso: number;
  /** Head nod in degrees relative to the torso, positive = down/forward, negative = looking up. */
  head: number;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  /** IK blend 0–1 for each hand and its scene-space target. */
  lIK: number;
  lHandX: number;
  lHandY: number;
  rIK: number;
  rHandX: number;
  rHandY: number;
  /** 0 = clean white character, 1 = backlit silhouette with a bright rim. */
  silhouette: number;
};

/**
 * Optional leg IK and grounding (stairs, uneven ground). Kept separate from `Pose` so existing
 * `Record<keyof Pose, Track>` timelines are unaffected; omitted fields = the original FK legs.
 */
export type LegIK = {
  /** IK blend 0–1 for each foot. */
  lFootIK?: number;
  rFootIK?: number;
  /** Scene point the sole stands on (e.g. a stair tread), not the ankle. */
  lFootX?: number;
  lFootY?: number;
  rFootX?: number;
  rFootY?: number;
  /**
   * 'auto' (default): the lowest foot rests on the stage floor line (original behaviour).
   * 'feet': the pelvis is placed at `pelvisY` (scene px) and IK feet stand on their own targets.
   */
  ground?: 'auto' | 'feet';
  pelvisY?: number;
};

export type Vec = { x: number; y: number };

export type Limb = { a: Vec; b: Vec; c: Vec; z: number };

export type SolvedFigure = {
  scale: number;
  groundY: number;
  pelvis: Vec;
  neck: Vec;
  head: Vec;
  /** Head turn as cos/sin of the effective head yaw, for shading. */
  headFacing: number;
  headUp: number;
  lArm: Limb;
  rArm: Limb;
  lLeg: Limb;
  rLeg: Limb;
  silhouette: number;
};

/** Stage depth model (scene pixels). Wall base line, and how far forward depth=1 stands. */
export type Stage = { wallBaseY: number; depthRangeY: number; scaleAtWall: number; scaleAtFront: number };

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number): Vec => ({ x: Math.sin(rad(deg)), y: Math.cos(rad(deg)) });
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
const len = (a: Vec) => Math.hypot(a.x, a.y);

export const stageScale = (stage: Stage, depth: number) =>
  stage.scaleAtWall + (stage.scaleAtFront - stage.scaleAtWall) * depth;
export const stageGroundY = (stage: Stage, depth: number) => stage.wallBaseY + stage.depthRangeY * depth;

/** Two-bone IK. Returns elbow and hand positions, elbow bent toward +y (downward). */
function solveIK(shoulder: Vec, target: Vec, l1: number, l2: number): { elbow: Vec; hand: Vec } {
  const d = { x: target.x - shoulder.x, y: target.y - shoulder.y };
  const dist = Math.min(Math.max(len(d), Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const base = Math.atan2(d.y, d.x);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const a = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const options = [base + a, base - a].map((ang) => add(shoulder, { x: Math.cos(ang) * l1, y: Math.sin(ang) * l1 }));
  const elbow = options[0].y >= options[1].y ? options[0] : options[1];
  const toHand = { x: target.x - elbow.x, y: target.y - elbow.y };
  const hand = add(elbow, mul(toHand, l2 / Math.max(len(toHand), 1e-6)));
  return { elbow, hand };
}

const angleOf = (v: Vec) => Math.atan2(v.y, v.x);
function blendAngle(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * t;
}

/**
 * Two-bone leg IK: knee bends toward `forward` (+1 = local +x, -1 = local -x), as a real knee does.
 * Targets beyond reach are clamped smoothly (the leg straightens; nothing snaps).
 */
function solveLegIK(hip: Vec, target: Vec, l1: number, l2: number, forward: number): { knee: Vec; foot: Vec } {
  const d = { x: target.x - hip.x, y: target.y - hip.y };
  const dist = Math.min(Math.max(len(d), Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const base = Math.atan2(d.y, d.x);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const a = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const options = [base + a, base - a].map((ang) => add(hip, { x: Math.cos(ang) * l1, y: Math.sin(ang) * l1 }));
  const knee = (options[0].x - options[1].x) * forward >= 0 ? options[0] : options[1];
  const toFoot = { x: target.x - knee.x, y: target.y - knee.y };
  const foot = add(knee, mul(toFoot, l2 / Math.max(len(toFoot), 1e-6)));
  return { knee, foot };
}

/** Blend an FK arm chain toward an IK chain by angle (keeps bone lengths stable). */
function blendChain(root: Vec, fkB: Vec, fkC: Vec, ikB: Vec, ikC: Vec, w: number): { b: Vec; c: Vec } {
  if (w <= 0) return { b: fkB, c: fkC };
  if (w >= 1) return { b: ikB, c: ikC };
  const u1 = { x: fkB.x - root.x, y: fkB.y - root.y };
  const u2 = { x: ikB.x - root.x, y: ikB.y - root.y };
  const l1 = len(u1) + (len(u2) - len(u1)) * w;
  const a1 = blendAngle(angleOf(u1), angleOf(u2), w);
  const b = add(root, { x: Math.cos(a1) * l1, y: Math.sin(a1) * l1 });
  const v1 = { x: fkC.x - fkB.x, y: fkC.y - fkB.y };
  const v2 = { x: ikC.x - ikB.x, y: ikC.y - ikB.y };
  const l2 = len(v1) + (len(v2) - len(v1)) * w;
  const a2 = blendAngle(angleOf(v1), angleOf(v2), w);
  return { b, c: add(b, { x: Math.cos(a2) * l2, y: Math.sin(a2) * l2 }) };
}

/** Solve a pose into scene-space joint positions. */
export function solveFigure(p: Pose & LegIK, stage: Stage): SolvedFigure {
  const s = stageScale(stage, p.depth);
  const groundY = stageGroundY(stage, p.depth);

  const yawL = rad(p.yaw);
  const yawU = rad(p.yaw + p.twist);
  const cosL = Math.cos(yawL);
  const sinL = Math.sin(yawL);
  const cosU = Math.cos(yawU);
  const sinU = Math.sin(yawU);

  // Profile-frame → local frame (pelvis at origin, unscaled). `side`: +1 character-left, -1 right.
  const upper = (v: Vec, side = 0): Vec => ({ x: v.x * cosU + side * RIG.shoulderSpread * sinU, y: v.y });
  const lower = (v: Vec, side = 0): Vec => ({ x: v.x * cosL + side * RIG.hipSpread * sinL, y: v.y });

  // Torso and head (profile frame)
  const neckP = mul(dir(180 - p.torso), RIG.torso);
  const shoulderP = add(neckP, mul(dir(-p.torso), RIG.shoulderDrop));
  const headP = add(neckP, mul(dir(180 - p.torso - p.head), RIG.neck + RIG.headR));

  const neck = upper(neckP);
  const head = upper(headP);

  // Legs (profile frame, relative to world-down so legs stay planted when the torso leans)
  const leg = (hip: number, knee: number, side: number): Limb => {
    const kneeP = mul(dir(hip), RIG.thigh);
    const footP = add(kneeP, mul(dir(hip - knee), RIG.shin));
    const hipJ = lower({ x: 0, y: 0 }, side);
    return { a: hipJ, b: lower(kneeP, side), c: lower(footP, side), z: side * cosL };
  };
  let lLeg = leg(p.lHip, p.lKnee, 1);
  let rLeg = leg(p.rHip, p.rKnee, -1);

  // Ground: lowest of feet and pelvis rests on the floor line (or, in 'feet' mode, an authored pelvis height).
  const footR = RIG.limb / 2;
  const lowest = Math.max(lLeg.c.y + footR, rLeg.c.y + footR, RIG.torsoW / 2);
  const root: Vec = { x: p.x, y: p.ground === 'feet' && p.pelvisY !== undefined ? p.pelvisY : groundY - lowest * s };
  const toWorld = (v: Vec): Vec => ({ x: root.x + v.x * s, y: root.y + v.y * s });
  const toLocal = (v: Vec): Vec => ({ x: (v.x - root.x) / s, y: (v.y - root.y) / s });

  // Optional leg IK: the sole stands on the target, so the ankle joint sits one foot-radius above it.
  const forward = cosL >= 0 ? 1 : -1;
  const legIK = (l: Limb, w: number | undefined, tx: number | undefined, ty: number | undefined): Limb => {
    if (!w || w <= 0 || tx === undefined || ty === undefined) return l;
    const target = toLocal({ x: tx, y: ty - footR * s });
    const solved = solveLegIK(l.a, target, RIG.thigh, RIG.shin, forward);
    const blended = blendChain(l.a, l.b, l.c, solved.knee, solved.foot, Math.min(1, w));
    return { a: l.a, b: blended.b, c: blended.c, z: l.z };
  };
  lLeg = legIK(lLeg, p.lFootIK, p.lFootX, p.lFootY);
  rLeg = legIK(rLeg, p.rFootIK, p.rFootX, p.rFootY);

  // Arms: FK in profile frame, then optional IK in local frame.
  const arm = (sh: number, el: number, side: number, ik: number, tx: number, ty: number): Limb => {
    const elbowP = add(shoulderP, mul(dir(-p.torso + sh), RIG.upperArm));
    const handP = add(elbowP, mul(dir(-p.torso + sh + el), RIG.foreArm));
    const a = upper(shoulderP, side);
    let b = upper(elbowP, side);
    let c = upper(handP, side);
    if (ik > 0) {
      const solved = solveIK(a, toLocal({ x: tx, y: ty }), RIG.upperArm, RIG.foreArm);
      const blended = blendChain(a, b, c, solved.elbow, solved.hand, Math.min(1, ik));
      b = blended.b;
      c = blended.c;
    }
    return { a, b, c, z: side * cosU };
  };
  const lArm = arm(p.lShoulder, p.lElbow, 1, p.lIK, p.lHandX, p.lHandY);
  const rArm = arm(p.rShoulder, p.rElbow, -1, p.rIK, p.rHandX, p.rHandY);

  const limbToWorld = (l: Limb): Limb => ({ a: toWorld(l.a), b: toWorld(l.b), c: toWorld(l.c), z: l.z });

  return {
    scale: s,
    groundY,
    pelvis: root,
    neck: toWorld(neck),
    head: toWorld(head),
    headFacing: cosU,
    headUp: -p.head,
    lArm: limbToWorld(lArm),
    rArm: limbToWorld(rArm),
    lLeg: limbToWorld(lLeg),
    rLeg: limbToWorld(rLeg),
    silhouette: p.silhouette,
  };
}
