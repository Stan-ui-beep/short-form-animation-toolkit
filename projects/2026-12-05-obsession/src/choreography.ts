// OBSESSION choreography — v2 (Preview v2 revision, 2026-12-05).
// Timings, counters and staging follow storyboard rev 2; this file only shapes *how* bodies move.
import {
  Key,
  RepStyle,
  clamp,
  deriv,
  easeInOutSine,
  easeInQuad,
  easeOutQuad,
  keys,
  lerp,
  progress,
  repCurve,
  smootherstep,
  wobble,
} from '../../../src/lib/motion';
import {ARM_LEN, BodySpec, Face, LEG_LEN, LegSpec, NEUTRAL_FACE, Pose, RIG, Vec, buildPose, feetY} from '../../../src/lib/rig';
import * as T from './timeline';

export interface CharacterFrame {
  pose: Pose;
  depth: number; // 1 = station plane; < 1 = upstage
  anchor: Vec; // feet point the depth scale is applied around
  anchorTo: Vec; // where that point lands after depth scaling
  brightness: number;
  shadowOpacity: number;
}

// ------------------------------------------------------------------ helpers
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * progress(t, a, b)));
const face = (f: Partial<Face>): Face => ({...NEUTRAL_FACE, ...f, pupil: {...NEUTRAL_FACE.pupil, ...(f.pupil ?? {})}});
const FOOT_Y = T.FLOOR_Y - RIG.limbW / 2; // foot centre when planted
const REST_ARM = {x: 40, y: Math.sqrt((ARM_LEN * 0.985) ** 2 - (40 - 21) ** 2)};

const hangLegs = (flex = 0, tuck = 0, splay = 0): {L: LegSpec; R: LegSpec} => ({
  // legs together, ankles crossed, slight knee bend toward camera
  L: {thighAngle: -splay, thighFlex: 0.1 + tuck, shinAngle: 0.075 - splay * 0.5, shinFlex: 0.16 + flex},
  R: {thighAngle: splay, thighFlex: 0.1 + tuck * 0.9, shinAngle: -0.075 + splay * 0.5, shinFlex: 0.16 + flex},
});

const standLegs = (): {L: LegSpec; R: LegSpec} => ({
  L: {thighAngle: 0.0, thighFlex: 0.02, shinAngle: 0.0, shinFlex: 0.02},
  R: {thighAngle: -0.0, thighFlex: 0.02, shinAngle: 0.0, shinFlex: 0.02},
});

const squatLegs = (s: number): {L: LegSpec; R: LegSpec} => ({
  L: {thighAngle: -0.32 * s, thighFlex: 0.5 * s, shinAngle: 0.18 * s, shinFlex: 0.08 * s},
  R: {thighAngle: 0.32 * s, thighFlex: 0.5 * s, shinAngle: -0.18 * s, shinFlex: 0.08 * s},
});

const blendLegs = (a: {L: LegSpec; R: LegSpec}, b: {L: LegSpec; R: LegSpec}, x: number) => {
  const m = (u: LegSpec, v: LegSpec): LegSpec => ({
    thighAngle: lerp(u.thighAngle, v.thighAngle, x),
    thighFlex: lerp(u.thighFlex, v.thighFlex, x),
    shinAngle: lerp(u.shinAngle, v.shinAngle, x),
    shinFlex: lerp(u.shinFlex, v.shinFlex, x),
  });
  return {L: m(a.L, b.L), R: m(a.R, b.R)};
};

const shift = (pose: Pose, dx: number, dy: number): Pose => {
  const m = (v: Vec) => ({x: v.x + dx, y: v.y + dy});
  const out = {...pose} as Pose;
  (['head', 'neck', 'hip', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hipL', 'hipR', 'knL', 'knR', 'ftL', 'ftR'] as const).forEach(
    (k) => ((out as unknown as Record<string, Vec>)[k] = m(pose[k])),
  );
  return out;
};

/** Cross-blend between two poses (joints + face) for clean hand-offs between motion phases. */
const blendPose = (a: Pose, b: Pose, x: number): Pose => {
  if (x <= 0) return a;
  if (x >= 1) return b;
  const k = smootherstep(x);
  const m = (u: Vec, v: Vec) => ({x: lerp(u.x, v.x, k), y: lerp(u.y, v.y, k)});
  const out = {...b} as Pose;
  (['head', 'neck', 'hip', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hipL', 'hipR', 'knL', 'knR', 'ftL', 'ftR'] as const).forEach(
    (j) => ((out as unknown as Record<string, Vec>)[j] = m(a[j], b[j])),
  );
  return out;
};

/** Builds a free-standing pose and puts its lowest foot at `feetAt`. */
const planted = (spec: BodySpec, feetAt: number): Pose => {
  const p = buildPose({armStraight: 1, ...spec});
  return shift(p, 0, feetAt - feetY(p));
};

const armHands = (neck: Vec, angleL: number, angleR: number, reach = 0.985): {L: Vec; R: Vec} => {
  const len = ARM_LEN * reach;
  return {
    L: {x: neck.x - 21 - Math.sin(angleL) * len, y: neck.y + Math.cos(angleL) * len},
    R: {x: neck.x + 21 + Math.sin(angleR) * len, y: neck.y + Math.cos(angleR) * len},
  };
};

/** Neck height that puts the hips at the right height for planted feet (with knee bend `squat` px). */
const neckForFeet = (hipX: number, feet: {L: Vec; R: Vec}, squat: number, torsoFlex: number) => {
  const reach = (f: Vec, hx: number) => Math.sqrt(Math.max(0, (LEG_LEN * 0.995) ** 2 - (f.x - hx) ** 2));
  const hipY = Math.min(feet.L.y - reach(feet.L, hipX - RIG.hipHalf), feet.R.y - reach(feet.R, hipX + RIG.hipHalf)) + squat;
  return hipY - RIG.torso * (1 - 0.75 * torsoFlex);
};

// ------------------------------------------------------------------ hanging body (shared mechanics)
interface HangOpts {
  vel: number; // dp/dt
  face: Face;
  kick?: number; // 0..1 knee drive / kip
  tuck?: number; // 0..1 eager knee tuck
  dx?: number; // lateral offset (instability / tremble)
  dy?: number;
  headTilt?: number;
  headDrop?: number;
  faceShiftY?: number;
  tight?: number; // 0..1 legs locked together, hollow body (strict form)
  breath?: number;
}

const hangBody = (cx: number, p: number, o: HangOpts): BodySpec => {
  // scapulae: shoulders shrug up at dead hang, depress as the pull starts
  const shrug = 7 * (1 - smootherstep(clamp(p / 0.3)));
  const v = clamp(o.vel / 4, -1, 1);
  const tight = o.tight ?? 0;
  // secondary motion: knees answer the pull (drive) and trail on the way down
  const drive = Math.max(0, v) * (0.12 - 0.07 * tight);
  const trail = Math.max(0, -v) * 0.05;
  const kick = o.kick ?? 0;
  const tuck = o.tuck ?? 0;
  const legs = hangLegs(drive + trail + 0.3 * kick, drive * 0.7 + 0.45 * kick + 0.3 * tuck, 0.03 * kick);
  return {
    neck: {x: cx + (o.dx ?? 0), y: lerp(T.HANG_NECK, T.TOP_NECK, p) + (o.dy ?? 0)},
    lean: 0,
    torsoFlex: clamp(0.07 * p + 0.03 * tight + (o.breath ?? 0) * 0.02, 0, 1), // chest toward the bar at the top
    headTilt: o.headTilt ?? 0,
    headDrop: (o.headDrop ?? 0) + shrug * 0.6,
    hands: {L: {x: cx - T.GRIP_HALF, y: T.BAR_Y + 1}, R: {x: cx + T.GRIP_HALF, y: T.BAR_Y + 1}},
    legs,
    face: {...o.face, shiftY: (o.faceShiftY ?? 0) - 1.5 * clamp(p)},
    gripping: true,
    shrug,
    elbowTuck: 0.6,
  };
};

/** Release → drop → landing. Hands come down close to the body; knees absorb `absorbDepth`. */
const dropPhase = (t: number, release: number, hangFeet: number, absorbDepth: number, absorbTime: number) => {
  const fall = easeInQuad(progress(t, release, release + 0.17));
  const feet = lerp(hangFeet, T.FLOOR_Y, fall);
  const land = release + 0.17;
  const absorb = keys(t, [
    [land, 0],
    [land + 0.1, absorbDepth, easeOutQuad],
    [land + absorbTime, 0, easeInOutSine],
  ]);
  // arms swing down in front of the body: straight, foreshortened through shoulder height
  const armX = keys(t, [
    [release, T.GRIP_HALF],
    [release + 0.06, T.GRIP_HALF + 2, easeOutQuad], // hands open and leave the bar
    [release + 0.55, REST_ARM.x, smootherstep],
  ]);
  const armY = keys(t, [
    [release, T.BAR_Y + 1 - T.HANG_NECK],
    [release + 0.06, T.BAR_Y - 2 - T.HANG_NECK, easeOutQuad],
    [release + 0.55, REST_ARM.y, smootherstep],
  ]);
  const landed = t >= land;
  const legs = landed ? squatLegs(absorb) : blendLegs(hangLegs(), standLegs(), fall);
  return {feet, absorb, armX, armY, landed, fall, legs};
};

const pathHands = (neckX: number, d: {armX: number; armY: number}, swing = 0) => ({
  L: {x: neckX - d.armX + swing, y: d.armY},
  R: {x: neckX + d.armX + swing, y: d.armY},
});

// ------------------------------------------------------------------ MOTIVATION
const M_STYLES: RepStyle[] = [
  {hold: 0.04, descent: 0.4, bottom: 0.03, pullBias: 0.55}, // eager, bouncy
  {hold: 0.04, descent: 0.4, bottom: 0.04, pullBias: 0.56},
  {hold: 0.03, descent: 0.42, bottom: 0.09, pullBias: 0.62}, // first slowdown
  {hold: 0.02, descent: 0.38, bottom: 0.15, pullBias: 0.68}, // rests at the bottom, grinds at the top
  {hold: 0.02, descent: 0.36, bottom: 0.2, pullBias: 0.74},
];
const M_TOP = [1.04, 1.04, 1.02, 0.96, 0.92, 0.9];
const mTopValue = (i: number) => M_TOP[i] ?? 1;
const mRep = (t: number) => repCurve(t, T.M_TOPS, (_P, i) => M_STYLES[Math.min(i, M_STYLES.length - 1)], mTopValue);

// energy drains rep by rep
const M_ENERGY: Key[] = [[0, 1], [2.0, 0.95], [3.1, 0.7], [4.4, 0.45], [6.0, 0.25], [7.8, 0]];

const M_FAIL_P: Key[] = [
  [6.0, 0.9],
  [6.42, 0.0, smootherstep],
  [6.5, 0.0],
  [6.74, 0.42, easeOutQuad], // kip-assisted start
  [7.05, 0.64, easeOutQuad], // grinding
  [7.13, 0.62],
  [7.23, 0.69, easeOutQuad], // second surge with a leg kick
  [7.33, 0.63],
  [7.41, 0.66, easeOutQuad], // weaker third try
  [7.5, 0.63],
  [7.86, 0.0, easeInOutSine], // gives in: slow sink to dead hang
];

const motivationRaw = (t: number): CharacterFrame => {
  const cx = T.STATION_X.M;
  const base = {depth: 1, anchor: {x: cx, y: T.FLOOR_Y}, anchorTo: {x: cx, y: T.FLOOR_Y}, brightness: 1, shadowOpacity: 1};
  const e = keys(t, M_ENERGY);
  const lastTop = T.M_TOPS[T.M_TOPS.length - 1];

  if (t < lastTop) {
    const r = mRep(t);
    const vel = deriv((s) => mRep(s).p, t);
    const pullArc = r.phase === 'pull' ? Math.sin(Math.PI * r.x) : 0;
    const tired = 1 - e;
    const f = face({
      open: keys(t, [[0, 1], [3.0, 0.92], [4.4, 0.72], [6.0, 0.6]]) - 0.4 * tired * pullArc,
      browAngle: keys(t, [[0, -3], [2.5, -4], [4.4, -12], [6.0, -16]]),
      browLift: keys(t, [[0, 3], [2.5, 3], [4.0, 1], [6.0, 0]]),
      pupil: {x: 0, y: lerp(-1.8, 0.5, tired) - 1.2 * pullArc},
    });
    return {
      ...base,
      pose: buildPose(
        hangBody(cx, r.p, {
          vel,
          face: f,
          kick: r.seg >= 2 ? tired * pullArc * pullArc : 0, // kipping replaces strict pulls as he tires
          tuck: r.seg < 2 ? 0.8 * pullArc * pullArc : 0, // early: bouncy knee tuck
          dx: tired * 3 * wobble(t, 8, 1.3),
          headDrop: 6 * tired * (1 - clamp(r.p)), // head hangs between reps
          faceShiftY: -3.5 * tired * clamp(r.p) * (r.phase === 'pull' ? 1 : 0.4), // craning for the bar
          headTilt: 0.03 * tired * wobble(t, 5, 0.8),
        }),
      ),
    };
  }

  if (t < T.M_RELEASE) {
    // failed sixth rep — kip, grind, two more surges, then a slow surrender
    const pAt = (s: number) => keys(s, M_FAIL_P);
    const strain = progress(t, 6.55, 6.8) * (1 - progress(t, 7.5, 7.75));
    const p = pAt(t) + strain * 0.012 * wobble(t, 3, 7.5);
    const kick = bump(t, 6.48, 6.76) ** 2 + 0.8 * bump(t, 7.1, 7.32) ** 2 + 0.4 * bump(t, 7.36, 7.5) ** 2;
    const giveUp = progress(t, 7.5, 7.95);
    const f = face({
      open: keys(t, [[6.0, 0.6], [6.55, 0.3], [6.7, 0.12], [7.45, 0.12], [7.7, 0.35], [7.95, 0.45]]),
      browAngle: keys(t, [[6.0, -16], [6.7, -22], [7.45, -22], [7.9, -14]]),
      browLift: keys(t, [[6.5, 0], [6.8, 1.5], [7.45, 1.5], [7.9, -0.5]]),
      pupil: {x: 0, y: lerp(-1.5, 2, giveUp)},
    });
    return {
      ...base,
      pose: buildPose(
        hangBody(cx, p, {
          vel: deriv(pAt, t),
          face: f,
          kick: clamp(kick),
          dx: strain * 3 * wobble(t, 8, 8) + (1 - strain) * 1.5 * wobble(t, 9, 1.2),
          dy: strain * 1.6 * wobble(t, 12, 9),
          headTilt: strain * 0.04 * wobble(t, 5, 4),
          headDrop: 8 * smootherstep(giveUp),
          faceShiftY: -4 * strain + 5 * smootherstep(giveUp), // cranes up, then hangs his head
        }),
      ),
    };
  }

  // ---- release, land heavily, a flash of frustration, hands on knees, turn, walk away
  const hangFeet = feetY(buildPose(hangBody(cx, 0, {vel: 0, face: NEUTRAL_FACE})));
  const d = dropPhase(t, T.M_RELEASE, hangFeet, 0.75, 0.5);
  const look = bump(t, 8.22, 8.62); // looks back up at the bar
  const shake = bump(t, 8.3, 8.6) * Math.sin((t - 8.3) * 2 * Math.PI * 5);
  const bendIn = smootherstep(progress(t, 8.55, 8.9));
  const bendOut = smootherstep(progress(t, T.M_TURN.start, T.M_TURN.end));
  const bend = bendIn * (1 - bendOut);
  const breathAmp = bend * keys(t, [[8.6, 1], [9.2, 0.6]]);
  const breath = Math.sin((t - 8.55) * 2 * Math.PI * 1.4) * breathAmp;
  const turn = smootherstep(progress(t, T.M_TURN.start + 0.05, T.M_TURN.end - 0.05));
  const f = face({
    open: keys(t, [[8.0, 0.45], [8.25, 0.55], [8.6, 0.5], [8.9, 0.35]]),
    browAngle: keys(t, [[8.0, -14], [8.25, 12], [8.55, 12], [8.85, -10]]), // frustration, then defeat
    pupil: {x: 0, y: lerp(lerp(2, -2.2, look), 2.2, bend)},
    shiftX: 2.5 * shake - 15 * turn,
    shiftY: -3 * look + 9 * bend,
    visible: 1 - turn,
  });

  if (t < T.M_WALK.start) {
    const legs = squatLegs(Math.max(d.absorb, 0.7 * bend));
    const torsoFlex = Math.max(d.absorb * 0.3, 0.82 * bend + 0.05 * breath);
    const spec = (hands: {L: Vec; R: Vec}): BodySpec => ({
      neck: {x: cx, y: -breath * 2.5},
      lean: 0,
      torsoFlex,
      headTilt: 0.05 * shake,
      headDrop: 6 + 10 * bend - 3 * look,
      hands,
      legs,
      face: f,
      gripping: false,
      shrug: -2 * bend + 1.5 * breath,
    });
    const tmp = planted(spec(pathHands(cx, d)), T.FLOOR_Y);
    const onKnee = (side: 'L' | 'R') => {
      const kn = side === 'L' ? tmp.knL : tmp.knR;
      const free = side === 'L' ? tmp.haL : tmp.haR;
      return {x: lerp(free.x, kn.x + (side === 'L' ? -2 : 2), bend) - tmp.neck.x + cx, y: lerp(free.y, kn.y - 4, bend) - tmp.neck.y};
    };
    return {...base, pose: planted(spec({L: onKnee('L'), R: onKnee('R')}), T.FLOOR_Y)};
  }

  // walking away upstage: back to camera, slumped, heavy steps, never looks back
  const w = T.M_WALK;
  const depth = keys(t, [[w.start, 1], [w.start + 0.8, 0.975, easeInQuad], [w.end, w.depthEnd, (x) => x]]);
  const worldX = keys(t, [[w.start, cx], [w.start + 0.8, cx - 6, easeInQuad], [w.end, w.worldXEnd, (x) => x]]);
  const phi = ((t - w.start) / w.stepPeriod) * 2 * Math.PI;
  const startBlend = smootherstep(progress(t, w.start, w.start + 0.5));
  const L = Math.max(0, Math.sin(phi)) * startBlend;
  const R = Math.max(0, -Math.sin(phi)) * startBlend;
  const sway = Math.sin(phi) * 4 * startBlend;
  const legs = {
    L: {thighAngle: 0.0, thighFlex: 0.3 * L, shinAngle: 0, shinFlex: 0.38 * L},
    R: {thighAngle: -0.0, thighFlex: 0.3 * R, shinAngle: 0, shinFlex: 0.38 * R},
  };
  const armSwing = Math.sin(phi) * 0.05 * startBlend;
  const pose = planted(
    {
      neck: {x: cx + sway, y: 0},
      lean: -sway * 0.005,
      torsoFlex: 0.08,
      headTilt: 0.02 * Math.sin(phi * 0.5),
      headDrop: 10,
      hands: armHands({x: cx + sway, y: 0}, 0.155 + armSwing, 0.155 - armSwing, 0.985 - 0.02 * Math.abs(Math.sin(phi))),
      legs,
      face: {...f, visible: 0},
      gripping: false,
      shrug: -3,
    },
    T.FLOOR_Y,
  );
  return {
    pose,
    depth,
    anchor: {x: cx, y: T.FLOOR_Y},
    anchorTo: {x: T.W / 2 + (worldX - T.W / 2) * depth, y: T.HORIZON_Y + (T.FLOOR_Y - T.HORIZON_Y) * depth},
    brightness: lerp(1, 0.5, progress(depth, 1, w.depthEnd)),
    shadowOpacity: 1 - progress(depth, 1, 0.85),
  };
};

// ------------------------------------------------------------------ DISCIPLINE
const D_STYLE: RepStyle = {hold: 0.05, descent: 0.45, bottom: 0.06, pullBias: 0.52, descentBias: 0.45};
const dRep = (t: number) => repCurve(t, T.D_TOPS, () => D_STYLE);
const dFinalP = (t: number) => {
  const lastTop = T.D_TOPS[T.D_TOPS.length - 1];
  if (t <= lastTop) return dRep(t).p;
  return keys(t, [[lastTop, 1], [lastTop + 0.075, 1.0], [T.D_DESCEND_END - 0.05, 0, smootherstep]]);
};
// two calm blinks once he is standing — composed, not exhausted
const dBlink = (t: number) => 1 - 0.88 * (bump(t, 15.62, 15.76) + bump(t, 18.15, 18.29));

const disciplineRaw = (t: number): CharacterFrame => {
  const cx = T.STATION_X.D;
  const base = {depth: 1, anchor: {x: cx, y: T.FLOOR_Y}, anchorTo: {x: cx, y: T.FLOOR_Y}, brightness: 1, shadowOpacity: 1};
  if (t < T.D_RELEASE) {
    const p = dFinalP(t);
    return {
      ...base,
      pose: buildPose(hangBody(cx, p, {vel: deriv(dFinalP, t), face: face({open: 0.82}), tight: 0.6})),
    };
  }
  const hangFeet = feetY(buildPose(hangBody(cx, 0, {vel: 0, face: NEUTRAL_FACE, tight: 0.6})));
  const d = dropPhase(t, T.D_RELEASE, hangFeet, 0.4, 0.42);
  // glance toward Obsession in the final hold (pupils only; head stays still)
  const glance = smootherstep(progress(t, 16.9, 17.35));
  const f = face({open: lerp(0.82, 0.72, progress(t, T.D_RELEASE + 0.3, T.D_RELEASE + 0.9)) * dBlink(t), pupil: {x: 1.8 * glance, y: 0}});

  if (!d.landed) {
    return {
      ...base,
      pose: planted(
        {neck: {x: cx, y: 0}, lean: 0, torsoFlex: 0, headTilt: 0, headDrop: 0, hands: pathHands(cx, d), legs: d.legs, face: f, gripping: false},
        d.feet,
      ),
    };
  }

  // planted-foot two-step to screen-left: shift weight right, step left foot, transfer, close right foot
  const st = T.D_STEP;
  const hipX = keys(t, [
    [st.start, cx],
    [st.start + 0.12, cx + 5, easeInOutSine],
    [st.start + 0.42, cx - 26, easeInOutSine],
    [st.start + 0.56, cx - 38, easeInOutSine],
    [st.end, st.toX, easeInOutSine],
  ]);
  const footL = {
    x: keys(t, [[st.start + 0.12, cx - 13], [st.start + 0.4, st.toX - 13, smootherstep]]),
    y: FOOT_Y - 12 * bump(t, st.start + 0.12, st.start + 0.4),
  };
  const footR = {
    x: keys(t, [[st.start + 0.5, cx + 13], [st.end - 0.04, st.toX + 13, smootherstep]]),
    y: FOOT_Y - 11 * bump(t, st.start + 0.5, st.end - 0.04),
  };
  const breath = t > st.end ? Math.sin((t - st.end) * 2 * Math.PI * 0.42) * smootherstep(progress(t, st.end, st.end + 0.6)) : 0;
  const settle = bump(t, st.end - 0.05, st.end + 0.25); // tiny knee give as the weight settles
  const squat = 26 * d.absorb + 4 * settle + 3 * bump(t, st.start + 0.15, st.start + 0.45) + 3 * bump(t, st.start + 0.5, st.end);
  const torsoFlex = 0.25 * d.absorb + 0.012 * breath;
  const feet = {L: footL, R: footR};
  const neckY = neckForFeet(hipX, feet, squat, torsoFlex) - breath * 1.2;
  const swing = 3 * (bump(t, st.start + 0.12, st.start + 0.4) - bump(t, st.start + 0.5, st.end));
  return {
    ...base,
    pose: buildPose({
      neck: {x: hipX, y: neckY},
      lean: (hipX - lerp(footL.x, footR.x, 0.5)) * -0.0015,
      torsoFlex,
      headTilt: 0,
      headDrop: 0,
      hands: (() => {
        const h = pathHands(hipX, d, swing);
        return {L: {x: h.L.x, y: neckY + h.L.y}, R: {x: h.R.x, y: neckY + h.R.y}};
      })(),
      legs: standLegs(),
      feet,
      armStraight: 1,
      face: f,
      gripping: false,
      shrug: 0.8 * breath,
    }),
  };
};

// ------------------------------------------------------------------ OBSESSION
const oFatigue = (t: number) => smootherstep(progress(t, T.O_FATIGUE.start, T.O_FATIGUE.full));
const oStyle = (P: number, t0: number): RepStyle => {
  if (P >= 1.4) return {hold: 0.05, descent: 0.45, bottom: 0.06, pullBias: 0.52, descentBias: 0.45};
  if (P >= 1.2) return {hold: 0.04, descent: 0.46, bottom: 0.05, pullBias: 0.6, descentBias: 0.47};
  if (P >= 0.95) return {hold: 0.035, descent: 0.47, bottom: 0.04, pullBias: 0.66, descentBias: 0.48};
  // 0.75 s reps: explosive drive, then a grind near the bar that deepens with fatigue
  return {hold: 0.03, descent: 0.43, bottom: 0.04, pullBias: 0.62 + 0.06 * oFatigue(t0), descentBias: 0.5};
};
const oRep = (t: number) => repCurve(t, T.O_TOPS, (P, i) => oStyle(P, T.O_TOPS[i]));

export const obsession = (t: number): CharacterFrame => {
  const cx = T.STATION_X.O;
  const r = oRep(t);
  const vel = deriv((s) => oRep(s).p, t);
  const F = oFatigue(t);
  const late = progress(t, T.O_FATIGUE.full, T.DURATION_S);
  const power = smootherstep(progress(t, 6.0, 9.0));
  // controlled trembling, strongest at the top squeeze and the dead hang
  const nearTop = clamp((r.p - 0.82) / 0.18);
  const weight = r.phase === 'bottom' ? 1.1 : 0.7 + 0.6 * nearTop;
  const amp = F * (1.1 + 1.9 * late) * weight;
  const pullArc = r.phase === 'pull' ? Math.sin(Math.PI * r.x) : 0;
  const f = face({
    browAngle: keys(t, [[0, 0], [6.0, 0], [7.2, 10], [13.0, 13], [15.0, 19], [17.0, 23], [20, 24]]),
    browLift: keys(t, [[13.0, 0], [16.0, -1.5]]),
    open: keys(t, [[0, 0.82], [6.0, 0.82], [7.5, 0.72], [13.0, 0.66], [15.0, 0.5], [17.0, 0.42], [20, 0.4]]) - 0.16 * F * nearTop,
    // eyes up to the bar while driving; a level stare at the camera when fatigued at the top
    pupil: {x: 0, y: -0.9 * pullArc * (1 - 0.7 * F)},
  });
  return {
    depth: 1,
    anchor: {x: cx, y: T.FLOOR_Y},
    anchorTo: {x: cx, y: T.FLOOR_Y},
    brightness: 1,
    shadowOpacity: 1,
    pose: buildPose(
      hangBody(cx, r.p, {
        vel,
        face: f,
        tight: 0.4 + 0.6 * power,
        dx: amp * wobble(t, 11, 9),
        dy: amp * 0.6 * wobble(t, 17, 9.7),
        headDrop: F * 5 * (1 - clamp(r.p)),
        headTilt: F * 0.028 * wobble(t, 23, 1.4) + amp * 0.004 * wobble(t, 29, 8),
        faceShiftY: -2.5 * F * nearTop, // chin pushed over the bar
        breath: F * Math.sin(t * 2 * Math.PI * 1.6) * (r.phase === 'bottom' ? 1 : 0.3),
      }),
    ),
  };
};

// ------------------------------------------------------------------ phase hand-offs
// Each hand-off blends from the last pose of the outgoing phase (frozen at the switch time, with the
// body carried along by the incoming motion) into the incoming phase over a short window.
const handoff = (raw: (t: number) => CharacterFrame, t: number, at: number, len: number, anchor: 'neck' | 'feet' = 'neck'): CharacterFrame => {
  const cur = raw(t);
  if (t < at || t >= at + len) return cur;
  const before = raw(at - 1e-4);
  // carry the outgoing pose with the incoming phase's overall travel (neck delta, or planted feet)
  const startNow = raw(at);
  const ref = (p: Pose) => (anchor === 'neck' ? p.neck : {x: (p.ftL.x + p.ftR.x) / 2, y: feetY(p)});
  const dx = ref(cur.pose).x - ref(startNow.pose).x;
  const dy = ref(cur.pose).y - ref(startNow.pose).y;
  return {...cur, pose: blendPose(shift(before.pose, dx, dy), cur.pose, (t - at) / len)};
};

export const motivation = (t: number): CharacterFrame => {
  let f = (s: number) => motivationRaw(s);
  const g1 = f;
  f = (s) => handoff(g1, s, T.M_RELEASE, 0.14);
  const g2 = f;
  f = (s) => handoff(g2, s, T.M_WALK.start, 0.2);
  return f(t);
};

export const discipline = (t: number): CharacterFrame => {
  const land = T.D_RELEASE + 0.17;
  let f = (s: number) => disciplineRaw(s);
  const g1 = f;
  f = (s) => handoff(g1, s, T.D_RELEASE, 0.14);
  const g2 = f;
  f = (s) => handoff(g2, s, land, 0.12, 'feet');
  return f(t);
};
