// "The Elevator" — the character's acting, 0–15 s (6A's walk into the light lives in StairwellView).
// Flat-floor beats are pose keys (FK legs on the floor line). The climb uses foot placement:
// footholds on the real tread geometry, planted feet locked in world space (rig leg IK, ground 'feet').
import cues from './cues.json';
import { ease } from '../../lib/anim/keyframes';
import { poseKeys, samplePose } from '../../lib/anim/poseKeys';
import { solveFigure, RIG, type LegIK, type Pose } from '../../lib/rig/rig';
import { foothold, stepping, type Foot, type Plant, type Stepping, type SteppingState, type Vec2 } from '../../lib/rig/climb';
import { BUTTON, MARK, STAGE, STAIRS, FLOOR_Y } from './layout';

export type HeroPose = Pose & LegIK;

const BASE: Pose = {
  x: MARK.press, depth: 0, yaw: -70, twist: 0, torso: 3, head: 0,
  lShoulder: 8, lElbow: 12, rShoulder: -6, rElbow: 10, lHip: 4, lKnee: 3, rHip: -3, rKnee: 2,
  lIK: 0, lHandX: 0, lHandY: 0, rIK: 0, rHandX: 0, rHandY: 0, silhouette: 0,
};
const ARMS_DOWN = { lIK: 0, rIK: 0, lShoulder: 8, lElbow: 12, rShoulder: -6, rElbow: 10 };
const LEGS_STAND = { lHip: 4, lKnee: 3, rHip: -3, rKnee: 2 };
const HIT = { rHandX: BUTTON.x - 13, rHandY: BUTTON.y + 1 };
const WIND = { rHandX: BUTTON.x - 32, rHandY: BUTTON.y - 20 };
const RECOIL = { rHandX: BUTTON.x - 24, rHandY: BUTTON.y - 14 };
/** Chest height at the stand (for folded arms) and lower-back height (hands behind the back). */
const CHEST_Y = 1088;
const BACK_Y = 1152;
const B = 0.1; // time-lapse pose steps blend over 6 frames
const WIND_BIG = { rHandX: BUTTON.x - 52, rHandY: BUTTON.y - 36 };
/** Hands clasped behind the back / on the hips, for a pelvis at x. */
const CLASP_BACK = (x: number) => ({ lIK: 1, lHandX: x - 3, lHandY: BACK_Y + 18, rIK: 1, rHandX: x + 3, rHandY: BACK_Y + 16 });
const HANDS_ON_HIPS = (x: number) => ({ lIK: 1, lHandX: x - 30, lHandY: 1150, rIK: 1, rHandX: x + 30, rHandY: 1150 });

const out = ease.out;
const inQ = ease.inQuad;

const KEYS = poseKeys<Pose>(
  BASE,
  // ---- 1A The Wait: first frame already pressing ----
  [0, { torso: 7, head: -4, rIK: 1, ...HIT }],
  [0.08, { rHandX: HIT.rHandX + 2, rHandY: HIT.rHandY + 1 }],
  [0.2, { rHandX: HIT.rHandX, rHandY: HIT.rHandY }],
  [0.48, { rIK: 0, torso: 4, head: -2 }, out],
  // two steps back (plants 0.85 left, 1.35 right)
  [0.6, { yaw: -74 }],
  [0.72, { lHip: -14, lKnee: 26, torso: 1 }],
  [0.85, { x: 515, lHip: 4, lKnee: 3, yaw: -80 }, out],
  [1.0, {}],
  [1.22, { rHip: -16, rKnee: 28 }],
  [1.35, { x: MARK.wait, rHip: -3, rKnee: 2, yaw: -86 }, out],
  // HOPEFUL: chest up, hands clasped, eyes on the sign; two small eager bounces on the toes.
  [1.6, { yaw: -84, torso: -2, head: -14, lShoulder: 22, lElbow: 48, rShoulder: 18, rElbow: 52 }],
  [1.85, { yaw: -78, lHip: 12, lKnee: 22, rHip: 9, rKnee: 21, torso: 1, head: -16 }, ease.inOutSine],
  [2.02, { ...LEGS_STAND, yaw: -92, torso: -5, head: -24 }, out],
  [2.36, { yaw: -80, lHip: 10, lKnee: 18, rHip: 7, rKnee: 17, torso: 0, head: -18 }, ease.inOutSine],
  [2.53, { ...LEGS_STAND, yaw: -94, torso: -5, head: -25 }, out],
  [2.999, { head: -20, torso: -3 }],
  // ---- 2A The Waiting Game (time-lapse pose steps: the mood sours step by step) ----
  // PATIENT: hands clasped behind the back, upright, still looking up.
  [3.0, { yaw: -102, torso: 0, head: -12, ...ARMS_DOWN, ...CLASP_BACK(MARK.wait) }],
  [3.22, { torso: 1.5, head: -10 }, ease.inOutSine],
  [3.45, { torso: 0, head: -11 }, ease.inOutSine],
  // IMPATIENT: hands on hips, leaning at the doors, fast foot taps.
  [3.45 + B, { x: 452, yaw: -58, torso: 9, head: 4, ...HANDS_ON_HIPS(452), rHip: 6, rKnee: 16 }],
  [3.6, { rHip: 1, rKnee: 3 }, inQ],
  [3.66, { rHip: 6, rKnee: 16 }, out],
  [3.72, { rHip: 1, rKnee: 3 }, inQ],
  [3.78, { rHip: 6, rKnee: 16 }, out],
  [3.84, { rHip: 1, rKnee: 3 }, inQ],
  [3.9, {}],
  // IRRITATED: arms folded tight, weight dropped onto one hip, leaning back; a heavy sigh.
  [3.9 + B, { x: 470, yaw: 116, torso: -6, head: 6, lHip: -6, lKnee: 2, rHip: 12, rKnee: 22,
    lIK: 1, lHandX: 452, lHandY: CHEST_Y + 6, rIK: 1, rHandX: 489, rHandY: CHEST_Y - 2 }],
  [4.08, { torso: -8, head: -2 }, ease.inOutSine],
  [4.24, { torso: -3, head: 14 }, ease.inOutSine],
  [4.3, {}],
  // EXASPERATED: head thrown back at the indicator, hands flung up … and dropped.
  [4.3 + B, { x: 446, yaw: -66, torso: -5, head: -30, ...LEGS_STAND, lIK: 0, rIK: 0,
    lShoulder: 96, lElbow: 52, rShoulder: 88, rElbow: 58 }],
  [4.5, { lShoulder: 104, rShoulder: 96, head: -33 }, ease.inOutSine],
  [4.68, { lShoulder: 6, lElbow: 6, rShoulder: -2, rElbow: 6, torso: 6, head: -10 }, ease.inQuad],
  [4.75, { torso: 8, head: -6 }],
  // FRUSTRATED: slumped against the wall by the button, arms folded, head down, foot jiggling.
  [4.75 + B, { x: 640, yaw: 150, torso: -9, head: 24, rHip: 9, rKnee: 14, lHip: -3, lKnee: 3,
    lIK: 1, lHandX: 628, lHandY: CHEST_Y + 12, rIK: 1, rHandX: 654, rHandY: CHEST_Y + 6 }],
  [4.93, { rKnee: 22, rHip: 12 }, ease.inOutSine],
  [5.0, { rKnee: 14, rHip: 9 }, ease.inOutSine],
  [5.07, { rKnee: 22, rHip: 12 }, ease.inOutSine],
  [5.099, { head: 27 }],
  // ---- 2B jabs (cut on action): each harder, the whole body thrown in ----
  [5.1, { x: 600, yaw: -64, torso: 8, head: -12, ...LEGS_STAND, lIK: 0, rIK: 1, ...WIND, rShoulder: 20 }],
  [5.25, { ...HIT, torso: 12, lKnee: 6 }, inQ],
  [5.33, { ...RECOIL, torso: 8, lKnee: 3 }, out],
  [5.45, { ...HIT, torso: 14, lKnee: 8, head: -10 }, inQ],
  [5.53, { ...WIND, torso: 7, lKnee: 3 }, out],
  [5.65, { ...HIT, torso: 16, lKnee: 10, head: -8 }, inQ],
  [5.74, { ...WIND_BIG, torso: 4, lKnee: 3, head: -14 }, out],
  [5.85, { ...HIT, torso: 19, lKnee: 12, rKnee: 6, head: -6 }, inQ],
  [5.9, { rHandX: HIT.rHandX - 9, rHandY: HIT.rHandY - 5, torso: 9, lKnee: 4, rKnee: 2, head: -30 }, out],
  [5.999, { head: -33 }],
  // ---- 3A gives up, turns away, notices ----
  [6.12, { lHip: -12, lKnee: 20 }],
  [6.4, { x: 615, lHip: 4, lKnee: 3, rIK: 0, rShoulder: -6, torso: 10, head: 6 }],
  [6.8, { yaw: 0, head: 30, torso: 15, lShoulder: 16, lElbow: 6, rShoulder: 10, rElbow: 6 }],
  // a sigh, the head lifts … a glance … the double-take: he sees the stairs (7.00)
  [6.88, { head: 16, torso: 13 }, ease.inOutSine],
  [6.93, { head: 2, torso: 12 }, out],
  [6.965, { head: 9 }, ease.inOutSine],
  [7.0, { head: -20, torso: -1, lShoulder: 4, lElbow: 26, rShoulder: -2, rElbow: 24, lHip: 1, rHip: -5 }, out],
  [7.12, { head: -17, torso: 1 }, ease.inOutSine],
  [7.6, { head: -16, torso: 2, lShoulder: 8, lElbow: 16, rShoulder: 2, rElbow: 14, ...LEGS_STAND }, ease.inOutSine],
  // ---- 3B holds, drawn forward; a tentative first step, then a surer one ----
  [7.9, { head: -15, torso: 3, lShoulder: 10, lElbow: 10, rShoulder: -2, rElbow: 10 }],
  [8.32, { torso: 8, head: -13 }, ease.inOutSine],
  [8.44, { torso: 6 }],
  [8.54, { lHip: 18, lKnee: 26, rHip: -8, rKnee: 5, lShoulder: -4, rShoulder: 10 }, ease.inOutSine],
  [8.65, { x: 695, lHip: 14, lKnee: 4, rHip: -12, rKnee: 8, torso: 5 }, out],
  [8.82, { rHip: 24, rKnee: 32, lHip: -8, lKnee: 4, lShoulder: 14, rShoulder: -10, torso: 7 }],
  [8.95, { x: MARK.decide, rHip: 16, rKnee: 4, lHip: -14, lKnee: 8 }, out],
  // ---- 4A at the foot of the stairs: looks up the flight, back at the elevator (tempted), then away ----
  [9.15, { ...LEGS_STAND, torso: 2, head: -22, lShoulder: 8, rShoulder: -6 }],
  [9.3, { head: -20 }],
  [9.85, { twist: 128, torso: -5, head: -6, lHip: -12, lKnee: 6, rHip: 3, rKnee: 8, lShoulder: -6, rShoulder: -14 }, ease.inOutSine],
  [10.1, { twist: 124, torso: -6, head: -9 }, ease.inOutSine],
  [10.3, { twist: 120, torso: -4, head: -8 }],
  [10.52, { twist: 0, head: -4, torso: 5, ...LEGS_STAND, lShoulder: 8, rShoulder: -6 }, out],
  // ---- 4B the decision: a deep breath, a nod, fists; anticipation before the first step ----
  [10.7, { torso: 4, head: -2 }],
  [11.0, { torso: -4, head: -14, lShoulder: -6, rShoulder: -10, lElbow: 8, rElbow: 8 }, ease.inOutSine],
  [11.22, { torso: 1, head: 4 }, ease.inOutSine],
  [11.45, { torso: -1, head: -10, lShoulder: 4, rShoulder: -2, lElbow: 22, rElbow: 22 }, ease.inOutSine],
  [11.72, { torso: 10, head: -6, lHip: 10, lKnee: 18, rHip: 2, rKnee: 16 }],
);

/** Plants of the climb: virtual 0.45 s pace per setup (see storyboard "Timing reconciliation"). */
const PACE = 0.45;
const sole = (k: number) => foothold(STAIRS, k);
const footFor = (k: number): Foot => (k % 2 === 1 ? 'r' : 'l');
function plantsFrom(firstK: number, firstT: number, count: number): Plant[] {
  return Array.from({ length: count }, (_, i) => ({ t: firstT + i * PACE, foot: footFor(firstK + i), at: sole(firstK + i) }));
}
const STAND_H = 216;

/** Soles at the end of 4B (FK stand), used as the climb's starting footholds. */
function fkSoles(p: Pose) {
  const fig = solveFigure(p, STAGE);
  const r = (RIG.limb / 2) * fig.scale;
  return { l: { x: fig.lLeg.c.x, y: fig.lLeg.c.y + r }, r: { x: fig.rLeg.c.x, y: fig.rLeg.c.y + r }, pelvisY: fig.pelvis.y };
}
const LIFT = cues.liftOff;
const PRE = samplePose(KEYS, LIFT);
const PRE_SOLES = fkSoles(PRE);

const TOP_STEP: Vec2 = { x: sole(24).x + 80, y: sole(24).y };
const SETUPS: Array<{ from: number; cfg: Stepping }> = [
  { from: 0, cfg: { start: { l: { x: PRE_SOLES.l.x, y: FLOOR_Y }, r: { x: PRE_SOLES.r.x, y: FLOOR_Y } },
    plants: plantsFrom(1, cues.stairPlants[0], 4), standHeight: STAND_H, gait: 'natural' } },
  { from: cues.shots['5B'], cfg: { start: { r: sole(5), l: sole(6) }, plants: plantsFrom(7, 12.15, 7), standHeight: STAND_H, gait: 'natural' } },
  { from: cues.shots['5C'], cfg: { start: { r: sole(19), l: sole(20) },
    plants: [...plantsFrom(21, 13.2, 4), { t: 15.0, foot: 'r', at: TOP_STEP }], standHeight: STAND_H, gait: 'natural' } },
];
export const CLIMB_PLANTS = SETUPS.map((s) => s.cfg.plants);
/** Pelvis of one climbing setup at any time (tracking shots follow one setup, never across an ellipsis). */
export const climbPelvis = (setup: number, t: number) => stepping(SETUPS[setup].cfg, t).pelvis;

/**
 * Climbing upper body, driven by the legs: the lean deepens on each push (weight over the lead
 * leg), the head counters it so the gaze stays up the stairs, and the arms counter-swing the feet.
 */
function climbUpper(st: SteppingState) {
  const torso = 13 + 8 * st.push;
  const lead = Math.max(-1, Math.min(1, (st.feet.r.x - st.feet.l.x) / STAIRS.run)); // +1 = right foot ahead
  return {
    torso, head: -7 - 0.6 * (torso - 13), twist: 0,
    lShoulder: torso + 2 + 16 * lead, lElbow: 20 + 12 * Math.max(0, lead),
    rShoulder: torso + 2 - 16 * lead, rElbow: 20 + 12 * Math.max(0, -lead),
    lIK: 0, rIK: 0,
  };
}

/** The character at time t (0–15 s). Returns the pose plus the active stepping state, if any. */
export function heroAt(t: number): HeroPose {
  const fk = samplePose(KEYS, t);
  if (t < LIFT - 0.27) return { ...fk, ground: 'auto' };

  const setup = [...SETUPS].reverse().find((s) => t >= s.from)!;
  const st = stepping(setup.cfg, t);
  // Blend FK stand → stepping over the anticipation (only in the first setup).
  const w = setup.from === 0 ? ease.inOutSine(Math.min(1, Math.max(0, (t - (LIFT - 0.27)) / 0.27))) : 1;
  const fkS = w < 1 ? fkSoles(fk) : PRE_SOLES;
  const mixV = (a: Vec2, b: Vec2) => ({ x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w });
  const l = mixV(fkS.l, st.feet.l);
  const r = mixV(fkS.r, st.feet.r);
  const upper = climbUpper(st);
  const up = Object.fromEntries(Object.entries(upper).map(([k, v]) => [k, (fk as Record<string, number>)[k] + (v - (fk as Record<string, number>)[k]) * w]));
  return {
    ...fk,
    ...up,
    x: fk.x + (st.pelvis.x - fk.x) * w,
    yaw: fk.yaw * (1 - w),
    ground: 'feet',
    pelvisY: fkS.pelvisY + (st.pelvis.y - fkS.pelvisY) * w,
    lFootIK: 1, lFootX: l.x, lFootY: l.y,
    rFootIK: 1, rFootX: r.x, rFootY: r.y,
  };
}

/** Subtle breathing so holds never freeze. */
export const breathing = (t: number) => (t < 11.7 ? 0.9 * Math.sin((t / 2.6) * Math.PI * 2) : 0);
