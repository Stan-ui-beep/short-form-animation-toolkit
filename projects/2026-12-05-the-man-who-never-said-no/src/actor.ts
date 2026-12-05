// Pose helpers for this film. Everything is built on the shared front-view rig (src/lib/rig.ts), so all
// characters keep one set of proportions. World units are rig pixels; scenes scale the whole subject
// plane uniformly.
import {clamp, lerp, progress, smootherstep} from '../../../src/lib/motion';
import {ARM_LEN, Face, LEG_LEN, NEUTRAL_FACE, Pose, RIG, Vec, buildPose} from '../../../src/lib/rig';

export const FOOT_HALF = RIG.limbW / 2;
export const STAND_HIP = LEG_LEN * 0.985; // hip height above the foot centre when standing

export const face = (f: Partial<Face> = {}): Face => ({
  ...NEUTRAL_FACE,
  ...f,
  pupil: {...NEUTRAL_FACE.pupil, ...(f.pupil ?? {})},
});

// Expression presets (eyes, brows and head only — the character has no mouth)
export const EXPR = {
  cheerful: face({open: 0.9, smile: 0.62, browLift: 2.5, browAngle: -3}),
  bright: face({open: 1, smile: 0.25, browLift: 4, browAngle: -2}),
  relaxed: face({open: 0.82, smile: 0.4, browLift: 1}),
  neutral: face({open: 0.85}),
  unsure: face({open: 0.8, browAngle: -9, browLift: 1.5}),
  tired: face({open: 0.6, browAngle: -6, browLift: 0}),
  sad: face({open: 0.5, browAngle: -12, browLift: 1, pupil: {x: 0, y: 2}}),
  exhausted: face({open: 0.42, browAngle: -10, browLift: -0.5, pupil: {x: 0, y: 1.6}}),
} as const;

export const mixFace = (a: Face, b: Face, x: number): Face => {
  const k = clamp(x);
  return {
    visible: lerp(a.visible, b.visible, k),
    open: lerp(a.open, b.open, k),
    browAngle: lerp(a.browAngle, b.browAngle, k),
    browLift: lerp(a.browLift, b.browLift, k),
    pupil: {x: lerp(a.pupil.x, b.pupil.x, k), y: lerp(a.pupil.y, b.pupil.y, k)},
    shiftX: lerp(a.shiftX, b.shiftX, k),
    shiftY: lerp(a.shiftY ?? 0, b.shiftY ?? 0, k),
    smile: lerp(a.smile ?? 0, b.smile ?? 0, k),
  };
};

/** Face turned toward screen direction `dir` (-1 left … +1 right) by `amt` (0..1). */
export const turned = (f: Face, dir: number, amt = 1): Face => ({
  ...f,
  shiftX: f.shiftX + dir * 7 * amt,
  pupil: {x: f.pupil.x + dir * 1.6 * amt, y: f.pupil.y},
});

/** Blink: returns an eyelid multiplier (1 = open) for a list of blink times. */
export const blink = (t: number, times: number[], dur = 0.16) => {
  let m = 1;
  for (const b of times) {
    const x = progress(t, b, b + dur);
    if (x > 0 && x < 1) m = Math.min(m, 1 - Math.sin(Math.PI * x) * 0.92);
  }
  return m;
};

export interface ActorIn {
  hipX: number;
  ground: number; // floor line (bottom of the feet)
  hipDrop?: number; // px the hips sink below standing height (bob, crouch, sitting)
  lean?: number; // radians, + = upper body leans toward screen-right
  torsoFlex?: number; // 0..1 bend toward the camera
  feet?: {L: Vec; R: Vec}; // foot centres; default: planted under the hips
  walkDir?: number; // when set, knees bend toward the walking direction (side-on gait)
  walkBlend?: number; // 0..1 how much of the side-on knee solve to use (fades with the stride, no knee pops)
  elbows?: 'lib' | 'smooth'; // 'smooth' (default): the elbow swings continuously between the two IK solutions
  hands: {L: Vec; R: Vec};
  face?: Face;
  headTilt?: number;
  headDrop?: number;
  shrug?: number;
  armStraight?: number;
  elbowTuck?: number;
}

const kneeToward = (hip: Vec, foot: Vec, dir: number): Vec => {
  const a = RIG.thigh;
  const b = RIG.shin;
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 0.5, a + b - 0.01);
  const th = Math.atan2(dy, dx);
  const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const k1 = {x: hip.x + a * Math.cos(th + A), y: hip.y + a * Math.sin(th + A)};
  const k2 = {x: hip.x + a * Math.cos(th - A), y: hip.y + a * Math.sin(th - A)};
  const mx = (hip.x + foot.x) / 2;
  return (k1.x - mx) * dir >= (k2.x - mx) * dir ? k1 : k2;
};

export const footY = (ground: number) => ground - FOOT_HALF;

/** Knee on the circle of valid knee positions closest to a desired point (keeps both bone lengths). */
const kneeAt = (hip: Vec, foot: Vec, want: Vec, dir: number): Vec => {
  const a = RIG.thigh;
  const b = RIG.shin;
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 0.5, a + b - 0.01);
  // in-plane solution with the knee's sideways offset taken from `want`; the rest is foreshortening
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);
  const along = (a * a + d * d - b * b) / (2 * d);
  const maxOff = Math.sqrt(Math.max(0, a * a - along * along));
  const off = (want.x - hip.x) * -uy + (want.y - hip.y) * ux;
  const o = clamp(off, -maxOff, maxOff);
  void dir;
  return {x: hip.x + ux * along - uy * o, y: hip.y + uy * along + ux * o};
};

export const actor = (a: ActorIn): Pose => {
  const fy = footY(a.ground);
  const hip = {x: a.hipX, y: fy - STAND_HIP + (a.hipDrop ?? 0)};
  const lean = a.lean ?? 0;
  const flex = a.torsoFlex ?? 0;
  const torsoLen = RIG.torso * (1 - 0.75 * flex);
  const neck = {x: hip.x + Math.sin(lean) * torsoLen, y: hip.y - Math.cos(lean) * torsoLen};
  const feet = a.feet ?? {L: {x: a.hipX - 11, y: fy}, R: {x: a.hipX + 11, y: fy}};
  const pose = buildPose({
    neck,
    lean,
    torsoFlex: flex,
    headTilt: a.headTilt ?? 0,
    headDrop: a.headDrop ?? 0,
    hands: a.hands,
    legs: {
      L: {thighAngle: 0, thighFlex: 0, shinAngle: 0, shinFlex: 0},
      R: {thighAngle: 0, thighFlex: 0, shinAngle: 0, shinFlex: 0},
    },
    feet,
    face: a.face ?? EXPR.neutral,
    gripping: false,
    shrug: a.shrug ?? 0,
    elbowTuck: a.elbowTuck ?? 0,
    armStraight: a.armStraight ?? 0,
  });
  if (a.walkDir) {
    const w = clamp(a.walkBlend ?? 1);
    const reach = (h: Vec, f: Vec) => {
      const d = Math.hypot(f.x - h.x, f.y - h.y);
      const L = LEG_LEN - 0.02;
      return d <= L ? f : {x: h.x + ((f.x - h.x) * L) / d, y: h.y + ((f.y - h.y) * L) / d};
    };
    pose.ftL = reach(pose.hipL, pose.ftL);
    pose.ftR = reach(pose.hipR, pose.ftR);
    const kL = kneeToward(pose.hipL, pose.ftL, a.walkDir);
    const kR = kneeToward(pose.hipR, pose.ftR, a.walkDir);
    // blend in the plane, then restore bone lengths so blending never stretches the leg
    const fix = (h: Vec, k: Vec, f: Vec, dir: number) => {
      const m = {x: lerp(h.x, f.x, RIG.thigh / (RIG.thigh + RIG.shin)), y: lerp(h.y, f.y, RIG.thigh / (RIG.thigh + RIG.shin))};
      void m;
      return kneeAt(h, f, k, dir);
    };
    pose.knL = fix(pose.hipL, {x: lerp(pose.knL.x, kL.x, w), y: lerp(pose.knL.y, kL.y, w)}, pose.ftL, a.walkDir);
    pose.knR = fix(pose.hipR, {x: lerp(pose.knR.x, kR.x, w), y: lerp(pose.knR.y, kR.y, w)}, pose.ftR, a.walkDir);
  }
  if (a.elbows !== 'lib') {
    const el = (sh: Vec, ha: Vec, outward: number) => {
      const A = RIG.upperArm;
      const B = RIG.forearm;
      const dx = ha.x - sh.x;
      const dy = ha.y - sh.y;
      const d = clamp(Math.hypot(dx, dy), Math.abs(A - B) + 0.5, A + B - 0.01);
      const th = Math.atan2(dy, dx);
      const ang = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1));
      const e1 = {x: sh.x + A * Math.cos(th + ang), y: sh.y + A * Math.sin(th + ang)};
      const e2 = {x: sh.x + A * Math.cos(th - ang), y: sh.y + A * Math.sin(th - ang)};
      // preference: outward and down (as the shared rig). Near the seam where both solutions score the
      // same, blend them: the elbow passes toward the camera instead of popping across the arm.
      const nx = outward * 0.6;
      const ny = 0.8;
      const diff = (e1.x - e2.x) * nx + (e1.y - e2.y) * ny;
      const wgt = smootherstep(clamp(0.5 + diff / 70));
      const e = {x: lerp(e2.x, e1.x, wgt), y: lerp(e2.y, e1.y, wgt)};
      const k = a.armStraight ?? 0;
      const r = A / (A + B);
      return {x: lerp(e.x, sh.x + dx * r, k), y: lerp(e.y, sh.y + dy * r, k)};
    };
    pose.elL = el(pose.shL, pose.haL, -1);
    pose.elR = el(pose.shR, pose.haR, 1);
  }
  return pose;
};

/** Shoulder positions for a given hip/lean (to place hands relative to the shoulders). */
export const shoulders = (hipX: number, ground: number, hipDrop = 0, lean = 0, flex = 0, shrug = 0) => {
  const hipY = footY(ground) - STAND_HIP + hipDrop;
  const tl = RIG.torso * (1 - 0.75 * flex);
  const neck = {x: hipX + Math.sin(lean) * tl, y: hipY - Math.cos(lean) * tl};
  const px = Math.cos(lean);
  const py = Math.sin(lean);
  return {
    neck,
    L: {x: neck.x - RIG.shoulderHalf * px, y: neck.y - RIG.shoulderHalf * py - shrug},
    R: {x: neck.x + RIG.shoulderHalf * px, y: neck.y + RIG.shoulderHalf * py - shrug},
  };
};

/** Relaxed hanging hands for given shoulders. */
export const restHands = (sh: {L: Vec; R: Vec}, spread = 10, sag = 0.96): {L: Vec; R: Vec} => ({
  L: {x: sh.L.x - spread, y: sh.L.y + Math.sqrt(Math.max(0, (ARM_LEN * sag) ** 2 - spread ** 2))},
  R: {x: sh.R.x + spread, y: sh.R.y + Math.sqrt(Math.max(0, (ARM_LEN * sag) ** 2 - spread ** 2))},
});

export interface Gait {
  feet: {L: Vec; R: Vec};
  bob: number; // px (+ = down)
  swing: number; // -1..1 arm swing (left arm forward when +)
}

/**
 * Side-on walking gait driven by travelled distance (so feet never slide).
 * `amp` 0..1 fades the stride in/out at starts and stops.
 */
export const gait = (hipX: number, ground: number, dist: number, dir: number, stride: number, amp = 1, lift = 16): Gait => {
  const fy = footY(ground);
  const cycle = (dist / (2 * stride)) % 1;
  const foot = (phi: number) => {
    const p = ((phi % 1) + 1) % 1;
    if (p < 0.5) {
      // stance: planted in the world while the body passes over it
      return {dx: stride / 2 - (p / 0.5) * stride, up: 0};
    }
    const x = (p - 0.5) / 0.5;
    return {dx: -stride / 2 + smootherstep(x) * stride, up: Math.sin(Math.PI * x) * lift};
  };
  const l = foot(cycle);
  const r = foot(cycle + 0.5);
  return {
    feet: {
      L: {x: hipX + dir * l.dx * amp - 6, y: fy - l.up * amp},
      R: {x: hipX + dir * r.dx * amp + 6, y: fy - r.up * amp},
    },
    bob: (Math.cos(cycle * 4 * Math.PI) * 0.5 + 0.5) * 7 * amp - 3.5 * amp,
    swing: Math.sin(cycle * 2 * Math.PI) * amp,
  };
};

/** Hands swinging with the gait. */
export const swingHands = (sh: {L: Vec; R: Vec}, dir: number, swing: number, amount = 26, sag = 0.95) => {
  const y = ARM_LEN * sag;
  const sL = swing * amount * dir;
  const sR = -swing * amount * dir;
  return {
    L: {x: sh.L.x - 6 + sL, y: sh.L.y + Math.sqrt(Math.max(0, y * y - sL * sL)) - 2},
    R: {x: sh.R.x + 6 + sR, y: sh.R.y + Math.sqrt(Math.max(0, y * y - sR * sR)) - 2},
  };
};

/** Cross-blend two poses (joints + face). */
export const blendPose = (a: Pose, b: Pose, x: number): Pose => {
  if (x <= 0) return a;
  if (x >= 1) return b;
  const k = smootherstep(x);
  const m = (u: Vec, v: Vec) => ({x: lerp(u.x, v.x, k), y: lerp(u.y, v.y, k)});
  const out = {...b} as Pose;
  (['head', 'neck', 'hip', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hipL', 'hipR', 'knL', 'knR', 'ftL', 'ftR'] as const).forEach(
    (j) => ((out as unknown as Record<string, Vec>)[j] = m(a[j], b[j])),
  );
  out.face = mixFace(a.face, b.face, k);
  return out;
};

/** Travelled distance for a walk from t0 to t1 covering `len`, with eased start/stop of `ramp` s. */
export const walkDist = (t: number, t0: number, t1: number, len: number, ramp = 0.25) => {
  const T = t1 - t0;
  const r = Math.min(ramp, T / 2);
  const v = len / (T - r); // cruise speed so that total = len
  const u = clamp(t - t0, 0, T);
  if (u < r) return (v * u * u) / (2 * r);
  if (u > T - r) {
    const w = T - u;
    return len - (v * w * w) / (2 * r);
  }
  return (v * r) / 2 + v * (u - r);
};

/** 0..1 stride amplitude that fades in/out around a walk. */
export const walkAmp = (t: number, t0: number, t1: number, ramp = 0.25) =>
  Math.min(smootherstep(progress(t, t0, t0 + ramp)), 1 - smootherstep(progress(t, t1 - ramp, t1)));

/** Keyframed faces: [time, face, ease?] with smooth blends between neighbours. */
export const faceKeys = (t: number, k: [number, Face, ((x: number) => number)?][]): Face => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const x = progress(t, k[i - 1][0], k[i][0]);
      return mixFace(k[i - 1][1], k[i][1], (k[i][2] ?? smootherstep)(x));
    }
  }
  return k[k.length - 1][1];
};

/** Vector keyframes. */
export const vecKeys = (t: number, k: [number, Vec, ((x: number) => number)?][]): Vec => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const x = (k[i][2] ?? smootherstep)(progress(t, k[i - 1][0], k[i][0]));
      return {x: lerp(k[i - 1][1].x, k[i][1].x, x), y: lerp(k[i - 1][1].y, k[i][1].y, x)};
    }
  }
  return k[k.length - 1][1];
};

/** Multiplies eyelid opening (for blinks) without touching other features. */
export const withLid = (f: Face, m: number): Face => ({...f, open: f.open * m});

export interface WalkLeg {
  t0: number;
  t1: number;
  to: number;
  ramp?: number;
}

/** Multi-leg walking path: position, travelled distance (for gait phase), stride amplitude and heading. */
export const path = (t: number, x0: number, legs: WalkLeg[]) => {
  let x = x0;
  let dist = 0;
  let amp = 0;
  let dir = legs.length ? Math.sign(legs[0].to - x0) || 1 : 1;
  for (const l of legs) {
    const from = x;
    const len = l.to - from;
    const sg = Math.sign(len) || 1;
    const d = walkDist(t, l.t0, l.t1, Math.abs(len), l.ramp ?? 0.22);
    x = from + sg * d;
    dist += d;
    amp = Math.max(amp, walkAmp(t, l.t0, l.t1, l.ramp ?? 0.22));
    if (t >= l.t0) dir = sg;
  }
  return {x, dist, amp, dir};
};

export interface WalkPoseIn {
  t: number;
  x0: number;
  legs: WalkLeg[];
  ground: number;
  stride: number;
  lift?: number;
  swing?: number; // arm swing amount (px)
  lean?: number; // extra lean (added to a small lean into the heading while walking)
  drop?: number; // extra hip drop (crouch, sag)
  face: Face;
  facing?: number; // override heading for the face (-1/1); default: current walking heading
  turn?: number; // 0..1 how far the face is turned toward `facing`
  hands?: (sh: {L: Vec; R: Vec; neck: Vec}, swing: {L: Vec; R: Vec}, x: number, hipY: number) => {L: Vec; R: Vec};
  headTilt?: number;
  headDrop?: number;
  shrug?: number;
  armStraight?: number;
  torsoFlex?: number;
  feetOverride?: (g: Gait, x: number) => {L: Vec; R: Vec};
  elbows?: 'lib' | 'smooth';
}

/** A complete walking/standing figure from a path. */
export const walkPose = (o: WalkPoseIn) => {
  const p = path(o.t, o.x0, o.legs);
  const g = gait(p.x, o.ground, p.dist, p.dir, o.stride, p.amp, o.lift ?? 16);
  // hips sink just enough for the feet to reach a full stride (no stretched legs)
  const strideDrop = p.amp * (STAND_HIP - Math.sqrt(LEG_LEN * LEG_LEN - (o.stride / 2 + 4) ** 2) + 2);
  const drop = (o.drop ?? 0) + g.bob + Math.max(0, strideDrop);
  const lean = (o.lean ?? 0) + p.dir * 0.05 * p.amp;
  const flex = o.torsoFlex ?? 0;
  const sh = shoulders(p.x, o.ground, drop, lean, flex, o.shrug ?? 0);
  const sw = swingHands(sh, p.dir, g.swing, o.swing ?? 24);
  const hipY = footY(o.ground) - STAND_HIP + drop;
  const hands = o.hands ? o.hands(sh, sw, p.x, hipY) : sw;
  const facing = o.facing ?? p.dir;
  const pose = actor({
    hipX: p.x,
    ground: o.ground,
    hipDrop: drop,
    lean,
    torsoFlex: flex,
    feet: o.feetOverride ? o.feetOverride(g, p.x) : g.feet,
    walkDir: p.dir,
    walkBlend: p.amp,
    elbows: o.elbows,
    hands,
    face: turned(o.face, facing, o.turn ?? 0.8),
    headTilt: o.headTilt ?? 0,
    headDrop: o.headDrop ?? 0,
    shrug: o.shrug ?? 0,
    armStraight: o.armStraight ?? 0.5,
  });
  return {pose, x: p.x, dir: p.dir, amp: p.amp, hipY, sh};
};
