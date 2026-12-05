import {
  CONTROLLED,
  EXPLOSIVE,
  Key,
  RepPhases,
  clamp,
  easeInOutSine,
  easeInQuad,
  easeOutQuad,
  keys,
  lerp,
  progress,
  repHeight,
  wobble,
} from '../../../src/lib/motion';
import {ARM_LEN, BodySpec, Face, LegSpec, NEUTRAL_FACE, Pose, Vec, buildPose, feetY} from '../../../src/lib/rig';
import * as T from './timeline';

// ---------- shared pose builders ----------

const hangLegs = (flex = 0, tuck = 0, splay = 0): {L: LegSpec; R: LegSpec} => ({
  // legs together, ankles crossed (left foot crosses right), slight knee bend toward camera
  L: {thighAngle: 0.0 - splay, thighFlex: 0.1 + tuck, shinAngle: 0.075 - splay * 0.5, shinFlex: 0.16 + flex},
  R: {thighAngle: -0.0 + splay, thighFlex: 0.1 + tuck * 0.9, shinAngle: -0.075 + splay * 0.5, shinFlex: 0.16 + flex},
});

const hangSpec = (cx: number, p: number, face: Face, extra: Partial<BodySpec> = {}): BodySpec => ({
  neck: {x: cx, y: lerp(T.HANG_NECK, T.TOP_NECK, p)},
  lean: 0,
  torsoFlex: 0,
  headTilt: 0,
  headDrop: 0,
  hands: {L: {x: cx - T.GRIP_HALF, y: T.BAR_Y + 1}, R: {x: cx + T.GRIP_HALF, y: T.BAR_Y + 1}},
  legs: hangLegs(),
  face,
  gripping: true,
  ...extra,
});

const shift = (pose: Pose, dx: number, dy: number): Pose => {
  const m = (v: Vec) => ({x: v.x + dx, y: v.y + dy});
  return {
    ...pose,
    head: m(pose.head),
    neck: m(pose.neck),
    hip: m(pose.hip),
    shL: m(pose.shL),
    shR: m(pose.shR),
    elL: m(pose.elL),
    elR: m(pose.elR),
    haL: m(pose.haL),
    haR: m(pose.haR),
    hipL: m(pose.hipL),
    hipR: m(pose.hipR),
    knL: m(pose.knL),
    knR: m(pose.knR),
    ftL: m(pose.ftL),
    ftR: m(pose.ftR),
  };
};

/** Arms by angle from straight down (outward positive), for released / standing poses. */
const armHands = (neck: Vec, angleL: number, angleR: number, reach = 0.97): {L: Vec; R: Vec} => {
  const len = ARM_LEN * reach;
  const shL = {x: neck.x - 21, y: neck.y};
  const shR = {x: neck.x + 21, y: neck.y};
  return {
    L: {x: shL.x - Math.sin(angleL) * len, y: shL.y + Math.cos(angleL) * len},
    R: {x: shR.x + Math.sin(angleR) * len, y: shR.y + Math.cos(angleR) * len},
  };
};

// relaxed arms: almost straight, hands just clear of the hips
const REST_ARM = {x: 40, y: Math.sqrt((ARM_LEN * 0.985) ** 2 - (40 - 21) ** 2)};

const pathHands = (neckX: number, d: {armX: number; armY: number}) => ({
  L: {x: neckX - d.armX, y: d.armY},
  R: {x: neckX + d.armX, y: d.armY},
});

/** Builds a free-standing pose and plants the lowest foot on `floor` (or at `feetAt`). */
const planted = (spec: BodySpec, feetAt: number): Pose => {
  const p = buildPose(spec);
  return shift(p, 0, feetAt - feetY(p));
};

const squatLegs = (s: number): {L: LegSpec; R: LegSpec} => ({
  L: {thighAngle: -0.32 * s, thighFlex: 0.5 * s, shinAngle: 0.18 * s, shinFlex: 0.08 * s},
  R: {thighAngle: 0.32 * s, thighFlex: 0.5 * s, shinAngle: -0.18 * s, shinFlex: 0.08 * s},
});

const standLegs = (): {L: LegSpec; R: LegSpec} => ({
  L: {thighAngle: 0.03, thighFlex: 0.02, shinAngle: 0.0, shinFlex: 0.02},
  R: {thighAngle: -0.03, thighFlex: 0.02, shinAngle: 0.0, shinFlex: 0.02},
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

const face = (f: Partial<Face>): Face => ({...NEUTRAL_FACE, ...f, pupil: {...NEUTRAL_FACE.pupil, ...(f.pupil ?? {})}});

/**
 * Release → drop → landing absorb, shared by Motivation and Discipline.
 * Returns the vertical feet position and the absorb amount (0..1) and arm angle.
 */
const dropPhase = (t: number, release: number, hangFeet: number) => {
  const fall = easeInQuad(progress(t, release, release + 0.17));
  const feet = lerp(hangFeet, T.FLOOR_Y, fall);
  const absorb = keys(t, [
    [release + 0.17, 0],
    [release + 0.29, 0.62, easeOutQuad],
    [release + 0.62, 0.0, easeInOutSine],
  ]);
  // hands come down close to the body (elbows bend), relative to the neck: x = outward, y = down
  const armX = keys(t, [
    [release, T.GRIP_HALF],
    [release + 0.2, 40, easeOutQuad],
    [release + 0.55, REST_ARM.x, easeInOutSine],
  ]);
  const armY = keys(t, [
    [release, T.BAR_Y + 1 - T.HANG_NECK],
    [release + 0.2, -6, easeOutQuad],
    [release + 0.55, REST_ARM.y, easeInOutSine],
  ]);
  const arm = 0; // kept for callers that blend toward a resting angle
  const landed = t >= release + 0.17;
  // legs: hanging shape → straight during the fall, then the landing squat
  const legs = landed
    ? blendLegs(standLegs(), squatLegs(absorb), 1)
    : blendLegs(hangLegs(), standLegs(), fall);
  return {feet, absorb, arm, armX, armY, landed, fall, legs};
};

// ---------- MOTIVATION ----------

const mPhases = (P: number, i: number): RepPhases =>
  i < 3 ? {hold: 0.05, descent: 0.42, bottom: 0.03} : {hold: 0.02, descent: 0.45, bottom: 0.04};
const mTopValue = (i: number) => [1, 1, 1, 0.97, 0.93, 0.9][i] ?? 1;

const M_FACE_KEYS = {
  open: [[0, 1], [3.0, 0.95], [4.4, 0.75], [6.0, 0.6], [6.6, 0.32], [7.4, 0.22], [7.95, 0.5], [8.4, 0.42], [9.2, 0.45]] as Key[],
  browAngle: [[0, -4], [2.5, -4], [4.4, -12], [6.4, -18], [7.8, -16], [8.6, -10]] as Key[],
  browLift: [[0, 3], [2.5, 3], [4.0, 1], [6.4, 0]] as Key[],
  pupilY: [[0, -1.8], [3.0, -1.5], [5.0, 0], [7.8, 0.6], [8.15, 2], [9.2, 2]] as Key[],
};

export interface CharacterFrame {
  pose: Pose;
  /** depth scale for the upstage walk (1 = station plane) */
  depth: number;
  /** screen-space anchor (feet) that the depth scale is applied around */
  anchor: Vec;
  /** world x the anchor is moved to after depth scaling */
  anchorTo: Vec;
  brightness: number;
  shadowOpacity: number;
}

export const motivation = (t: number): CharacterFrame => {
  const cx = T.STATION_X.M;
  const f = face({
    open: keys(t, M_FACE_KEYS.open),
    browAngle: keys(t, M_FACE_KEYS.browAngle),
    browLift: keys(t, M_FACE_KEYS.browLift),
    pupil: {x: 0, y: keys(t, M_FACE_KEYS.pupilY)},
  });
  const base: Omit<CharacterFrame, 'pose'> = {
    depth: 1,
    anchor: {x: cx, y: T.FLOOR_Y},
    anchorTo: {x: cx, y: T.FLOOR_Y},
    brightness: 1,
    shadowOpacity: 1,
  };

  if (t < M_TOPS_LAST()) {
    const r = repHeight(t, T.M_TOPS, mPhases, mTopValue);
    // eager knee tuck on early pulls; kipping leg swing + sway on sloppy reps
    const pulling = r.phase === 'pull' ? Math.sin(Math.PI * clamp((r.p - 0) / 1)) : 0;
    const sloppy = r.seg >= 4 ? 1 : r.seg === 3 ? 0.75 : r.seg === 2 ? 0.3 : 0;
    const eager = r.seg < 2 ? 1 : 0.4;
    const swing = sloppy * Math.sin((t - T.M_TOPS[Math.max(0, r.seg)]) * 6.2);
    return {
      ...base,
      pose: buildPose(
        hangSpec(cx, r.p, f, {
          neck: {x: cx + swing * 9, y: lerp(T.HANG_NECK, T.TOP_NECK, r.p)},
          lean: swing * 0.07,
          headDrop: -2.5 * sloppy * pulling,
          legs: hangLegs(0.1 * pulling, 0.32 * eager * pulling + 0.5 * sloppy * pulling, 0.05 * sloppy * Math.abs(swing)),
        }),
      ),
    };
  }

  if (t < T.M_RELEASE) {
    // failed sixth rep: drop quickly, slow grind, stall with tremble, sink, hang
    const fl = T.M_FAIL;
    let p = keys(t, [
      [T.M_TOPS[T.M_TOPS.length - 1], mTopValue(5)],
      [fl.descendEnd, 0, easeInOutSine],
      [fl.stallStart, fl.height, easeOutQuad],
      [fl.stallEnd, fl.height - 0.03],
      [fl.sinkEnd, 0, easeInOutSine],
    ]);
    const strain = progress(t, fl.descendEnd + 0.2, fl.stallStart) * (1 - progress(t, fl.stallEnd, fl.sinkEnd));
    p += strain * 0.025 * wobble(t, 3, 7.5);
    const kick = t > fl.stallStart - 0.25 && t < fl.stallEnd + 0.1 ? Math.max(0, Math.sin((t - (fl.stallStart - 0.25)) * 9.5)) : 0;
    const headDrop = keys(t, [[fl.sinkEnd - 0.1, 0], [T.M_RELEASE - 0.02, 6]]);
    return {
      ...base,
      pose: buildPose(
        hangSpec(cx + strain * 1.5 * wobble(t, 8, 8), p, f, {
          headDrop,
          headTilt: strain * 0.02 * wobble(t, 5, 6),
          legs: hangLegs(0.1 * kick, 0.45 * kick, 0.04 * kick),
        }),
      ),
    };
  }

  const hangFeet = feetY(buildPose(hangSpec(cx, 0, f)));
  const d = dropPhase(t, T.M_RELEASE, hangFeet);

  if (t < T.M_BENT.start + 0.0001 || !d.landed) {
    const neck = {x: cx, y: 0};
    return {
      ...base,
      pose: planted(
        {
          neck,
          lean: 0,
          torsoFlex: d.absorb * 0.3,
          headTilt: 0,
          headDrop: 6,
          hands: pathHands(cx, d),
          legs: d.legs,
          face: f,
          gripping: false,
        },
        d.feet,
      ),
    };
  }

  // bent over, hands on knees, shoulders heaving → straighten and turn away
  const bendIn = easeInOutSine(progress(t, T.M_BENT.start, T.M_BENT.start + 0.3));
  const bendOut = easeInOutSine(progress(t, T.M_TURN.start, T.M_TURN.end));
  const bend = bendIn * (1 - bendOut);
  const breath = Math.sin((t - T.M_BENT.start) * 2 * Math.PI * 1.3) * bend;
  const turn = easeInOutSine(progress(t, T.M_TURN.start + 0.05, T.M_TURN.end - 0.05));
  const turnFace = {...f, visible: 1 - turn, shiftX: -15 * turn, shiftY: 9 * bend, pupil: {x: -2 * turn, y: f.pupil.y}};

  if (t < T.M_WALK.start) {
    const legs = squatLegs(Math.max(d.absorb, 0.7 * bend));
    const torsoFlex = Math.max(d.absorb * 0.3, 0.82 * bend + 0.04 * breath);
    const tmp = planted(
      {
        neck: {x: cx, y: 0},
        lean: 0,
        torsoFlex,
        headTilt: 0,
        headDrop: 6 + 10 * bend,
        hands: pathHands(cx, d),
        legs,
        face: turnFace,
        gripping: false,
      },
      T.FLOOR_Y,
    );
    // hands slide down to the knees while bent
    const onKnee = (side: 'L' | 'R') => {
      const kn = side === 'L' ? tmp.knL : tmp.knR;
      const free = side === 'L' ? tmp.haL : tmp.haR;
      return {x: lerp(free.x, kn.x + (side === 'L' ? -2 : 2), bend), y: lerp(free.y, kn.y - 4, bend)};
    };
    const pose = planted(
      {
        neck: {x: cx, y: 0 - breath * 2},
        lean: 0,
        torsoFlex,
        headTilt: 0,
        headDrop: 6 + 10 * bend,
        hands: {L: {x: onKnee('L').x - tmp.neck.x + cx, y: onKnee('L').y - tmp.neck.y}, R: {x: onKnee('R').x - tmp.neck.x + cx, y: onKnee('R').y - tmp.neck.y}},
        legs,
        face: turnFace,
        gripping: false,
      },
      T.FLOOR_Y,
    );
    return {...base, pose};
  }

  // walking away upstage, back to camera, never looking back
  const w = T.M_WALK;
  const depth = keys(t, [[w.start, 1], [w.start + 0.8, 0.975, easeInQuad], [w.end, w.depthEnd, (x) => x]]);
  const worldX = keys(t, [[w.start, cx], [w.start + 0.8, cx - 6, easeInQuad], [w.end, w.worldXEnd, (x) => x]]);
  const phi = ((t - w.start) / w.stepPeriod) * 2 * Math.PI;
  const lift = (s: number) => Math.max(0, s);
  const L = lift(Math.sin(phi));
  const R = lift(-Math.sin(phi));
  const sway = Math.sin(phi) * 3;
  const startBlend = easeInOutSine(progress(t, w.start, w.start + 0.5));
  const legs = {
    L: {thighAngle: 0.03, thighFlex: 0.3 * L * startBlend, shinAngle: 0, shinFlex: 0.35 * L * startBlend},
    R: {thighAngle: -0.03, thighFlex: 0.3 * R * startBlend, shinAngle: 0, shinFlex: 0.35 * R * startBlend},
  };
  const armSwing = Math.sin(phi) * 0.06 * startBlend;
  const pose = planted(
    {
      neck: {x: cx + sway, y: 0},
      lean: -sway * 0.004,
      torsoFlex: 0.06,
      headTilt: 0,
      headDrop: 9,
      hands: armHands({x: cx + sway, y: 0}, 0.155 + armSwing, 0.155 - armSwing, 0.985 - 0.02 * Math.abs(Math.sin(phi))),
      legs,
      face: {...turnFace, visible: 0},
      gripping: false,
    },
    T.FLOOR_Y,
  );
  const screenX = T.W / 2 + (worldX - T.W / 2) * depth;
  const floorAt = T.HORIZON_Y + (T.FLOOR_Y - T.HORIZON_Y) * depth;
  return {
    pose,
    depth,
    anchor: {x: cx, y: T.FLOOR_Y},
    anchorTo: {x: screenX, y: floorAt},
    brightness: lerp(1, 0.5, progress(depth, 1, w.depthEnd)),
    shadowOpacity: 1 - progress(depth, 1, 0.85),
  };
};

const M_TOPS_LAST = () => T.M_TOPS[T.M_TOPS.length - 1];

// ---------- DISCIPLINE ----------

const D_FACE: Face = face({open: 0.82});

export const discipline = (t: number): CharacterFrame => {
  const cx = T.STATION_X.D;
  const base = {depth: 1, anchor: {x: cx, y: T.FLOOR_Y}, anchorTo: {x: cx, y: T.FLOOR_Y}, brightness: 1, shadowOpacity: 1};
  const lastTop = T.D_TOPS[T.D_TOPS.length - 1];
  if (t <= lastTop) {
    const r = repHeight(t, T.D_TOPS, () => CONTROLLED);
    return {...base, pose: buildPose(hangSpec(cx, r.p, D_FACE))};
  }
  if (t < T.D_RELEASE) {
    const p = keys(t, [[lastTop, 1], [lastTop + CONTROLLED.hold * T.D_PERIOD, 1], [T.D_DESCEND_END, 0, easeInOutSine]]);
    return {...base, pose: buildPose(hangSpec(cx, p, D_FACE))};
  }
  const relaxed = face({open: lerp(0.82, 0.7, progress(t, T.D_RELEASE + 0.3, T.D_RELEASE + 0.9))});
  const hangFeet = feetY(buildPose(hangSpec(cx, 0, D_FACE)));
  const d = dropPhase(t, T.D_RELEASE, hangFeet);
  const st = T.D_STEP;
  const stepX = lerp(cx, st.toX, easeInOutSine(progress(t, st.start, st.end)));
  const mid = (st.start + st.end) / 2;
  const s1 = Math.sin(Math.PI * progress(t, st.start, mid));
  const s2 = Math.sin(Math.PI * progress(t, mid, st.end));
  // stepping toward screen-left: left leg leads, right leg follows
  // additive step offsets on top of the landing legs
  const legs = {
    L: {...d.legs.L, thighAngle: d.legs.L.thighAngle - 0.12 * s1, thighFlex: d.legs.L.thighFlex + 0.28 * s1, shinAngle: d.legs.L.shinAngle + 0.04 * s1, shinFlex: d.legs.L.shinFlex + 0.3 * s1},
    R: {...d.legs.R, thighAngle: d.legs.R.thighAngle - 0.06 * s2, thighFlex: d.legs.R.thighFlex + 0.28 * s2, shinAngle: d.legs.R.shinAngle + 0.02 * s2, shinFlex: d.legs.R.shinFlex + 0.3 * s2},
  };
  // calm breathing once standing
  const breath = t > st.end ? Math.sin((t - st.end) * 2 * Math.PI * 0.42) * easeInOutSine(progress(t, st.end, st.end + 0.6)) : 0;
  const neck = {x: stepX, y: -breath * 1.6};
  return {
    ...base,
    pose: planted(
      {
        neck,
        lean: 0,
        torsoFlex: d.absorb * 0.25,
        headTilt: 0,
        headDrop: 0,
        hands: pathHands(stepX, {armX: d.armX + breath * 0.6, armY: d.armY}),
        legs,
        face: relaxed,
        gripping: false,
      },
      d.feet,
    ),
  };
};

// ---------- OBSESSION ----------

const O_FACE_KEYS = {
  browAngle: [[0, 0], [6.0, 0], [7.2, 10], [13.0, 12], [15.0, 18], [20, 19]] as Key[],
  open: [[0, 0.82], [6.0, 0.82], [7.5, 0.72], [13.0, 0.68], [15.0, 0.52], [20, 0.48]] as Key[],
};

const oPhases = (P: number): RepPhases => (P <= 1.01 ? EXPLOSIVE : CONTROLLED);

export const obsession = (t: number): CharacterFrame => {
  const cx = T.STATION_X.O;
  const r = repHeight(t, T.O_TOPS, oPhases);
  const fatigue = easeInOutSine(progress(t, T.O_FATIGUE.start, T.O_FATIGUE.full));
  const late = progress(t, T.O_FATIGUE.full, T.DURATION_S);
  const amp = fatigue * (1.2 + 1.8 * late); // px, grows 1 → 3
  const holdBoost = r.phase === 'hold' || r.phase === 'bottom' ? 1.25 : 0.75;
  const tx = amp * holdBoost * wobble(t, 11, 9);
  const ty = amp * holdBoost * 0.6 * wobble(t, 17, 9.7);
  const driving = r.phase === 'pull' ? Math.sin(Math.PI * r.p) : 0;
  const f = face({
    browAngle: keys(t, O_FACE_KEYS.browAngle),
    open: keys(t, O_FACE_KEYS.open),
    pupil: {x: 0, y: -0.8 * driving},
  });
  return {
    depth: 1,
    anchor: {x: cx, y: T.FLOOR_Y},
    anchorTo: {x: cx, y: T.FLOOR_Y},
    brightness: 1,
    shadowOpacity: 1,
    pose: buildPose(
      hangSpec(cx, r.p, f, {
        neck: {x: cx + tx, y: lerp(T.HANG_NECK, T.TOP_NECK, r.p) + ty},
        headDrop: fatigue * 6 * (1 - r.p),
        headTilt: fatigue * 0.015 * wobble(t, 23, 2),
        legs: hangLegs(0.08 * driving, 0.1 * driving),
      }),
    ),
  };
};
