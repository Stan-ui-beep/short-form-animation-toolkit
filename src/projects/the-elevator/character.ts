// "The Elevator" — the character's acting, 0–15 s (6A's walk into the light lives in StairwellView).
// Flat-floor beats are pose keys (FK legs on the floor line). The climb uses foot placement:
// footholds on the real tread geometry, planted feet locked in world space (rig leg IK, ground 'feet').
import cues from './cues.json';
import { ease } from '../../lib/anim/keyframes';
import { poseKeys, samplePose } from '../../lib/anim/poseKeys';
import { solveFigure, RIG, type LegIK, type Pose } from '../../lib/rig/rig';
import { foothold, stepping, type Foot, type Plant, type Stepping, type Vec2 } from '../../lib/rig/climb';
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
  [1.8, { yaw: -90, torso: 2, head: -8 }],
  [2.4, { head: -17, torso: 1 }],
  [2.999, { head: -16 }],
  // ---- 2A The Waiting Game (time-lapse pose steps) ----
  [3.0, { yaw: -102, torso: 2, head: -4, lIK: 1, lHandX: MARK.wait - 8, lHandY: BACK_Y, rIK: 1, rHandX: MARK.wait + 8, rHandY: BACK_Y }],
  [3.45, {}],
  [3.45 + B, { x: 452, yaw: -60, ...ARMS_DOWN, rHip: 9, rKnee: 26, torso: 4, head: 6 }],
  [3.62, { rHip: 2, rKnee: 6 }, inQ],
  [3.72, { rHip: 9, rKnee: 24 }, out],
  [3.82, { rHip: 2, rKnee: 6 }, inQ],
  [3.9, {}],
  [3.9 + B, { x: 470, yaw: 116, torso: 5, head: 9, rHip: -3, rKnee: 2,
    lIK: 1, lHandX: 452, lHandY: CHEST_Y + 6, rIK: 1, rHandX: 489, rHandY: CHEST_Y - 2 }],
  [4.3, { head: 11 }],
  [4.3 + B, { x: 446, yaw: -84, torso: -3, head: -40, ...ARMS_DOWN }],
  [4.75, {}],
  [4.75 + B, { x: 640, yaw: 150, torso: -7, head: 12, rHip: 14, rKnee: 8, lHip: -2,
    lIK: 1, lHandX: 622, lHandY: CHEST_Y + 6, rIK: 1, rHandX: 658, rHandY: CHEST_Y - 2 }],
  [5.099, { head: 14 }],
  // ---- 2B jabs (cut on action) ----
  [5.1, { x: 600, yaw: -64, torso: 8, head: -12, ...LEGS_STAND, lIK: 0, rIK: 1, ...WIND, rShoulder: 20 }],
  [5.25, { ...HIT, torso: 11 }, inQ],
  [5.33, { ...RECOIL, torso: 8 }, out],
  [5.45, { ...HIT, torso: 12 }, inQ],
  [5.53, { ...RECOIL, torso: 8 }, out],
  [5.65, { ...HIT, torso: 13 }, inQ],
  [5.73, { ...WIND, torso: 8 }, out],
  [5.85, { ...HIT, torso: 14, head: -14 }, inQ],
  [5.9, { rHandX: HIT.rHandX - 9, rHandY: HIT.rHandY - 5, torso: 9, head: -30 }, out],
  [5.999, { head: -33 }],
  // ---- 3A gives up, turns away, notices ----
  [6.12, { lHip: -12, lKnee: 20 }],
  [6.4, { x: 615, lHip: 4, lKnee: 3, rIK: 0, rShoulder: -6, torso: 10, head: 6 }],
  [6.8, { yaw: 0, head: 30, torso: 15, lShoulder: 16, lElbow: 6, rShoulder: 10, rElbow: 6 }],
  [6.85, {}],
  [6.98, { head: 4, torso: 11 }],
  [7.1, { head: -13, torso: 7 }, out],
  // ---- 3B holds, then is drawn toward the stairs (two steps) ----
  [7.9, { head: -15, torso: 5, lShoulder: 10, lElbow: 10, rShoulder: -2, rElbow: 10 }],
  [8.4, { torso: 7 }],
  [8.52, { lHip: 24, lKnee: 30, rHip: -10, rKnee: 6, lShoulder: -8, rShoulder: 12 }],
  [8.65, { x: 680, lHip: 18, lKnee: 4, rHip: -16, rKnee: 8 }, out],
  [8.82, { rHip: 24, rKnee: 32, lHip: -8, lKnee: 4, lShoulder: 14, rShoulder: -10 }],
  [8.95, { x: MARK.decide, rHip: 16, rKnee: 4, lHip: -14, lKnee: 8 }, out],
  // ---- 4A stops, looks back at the elevator, then at the stairs ----
  [9.15, { ...LEGS_STAND, torso: 3, head: -4, lShoulder: 8, rShoulder: -6 }],
  [9.3, {}],
  [9.9, { twist: 118, torso: 1, head: -8 }],
  [10.3, { twist: 120, head: -9 }],
  [10.55, { twist: 0, head: 0, torso: 3 }, out],
  // ---- 4B resolve; anticipation before the first step ----
  [10.7, {}],
  [11.4, { torso: -2, head: -9, lShoulder: 4, rShoulder: -2, lElbow: 8, rElbow: 8 }],
  [11.45, {}],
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
    plants: plantsFrom(1, cues.stairPlants[0], 4), standHeight: STAND_H } },
  { from: cues.shots['5B'], cfg: { start: { r: sole(5), l: sole(6) }, plants: plantsFrom(7, 12.15, 7), standHeight: STAND_H } },
  { from: cues.shots['5C'], cfg: { start: { r: sole(19), l: sole(20) },
    plants: [...plantsFrom(21, 13.2, 4), { t: 15.0, foot: 'r', at: TOP_STEP }], standHeight: STAND_H } },
];
export const CLIMB_PLANTS = SETUPS.map((s) => s.cfg.plants);
/** Pelvis of one climbing setup at any time (tracking shots follow one setup, never across an ellipsis). */
export const climbPelvis = (setup: number, t: number) => stepping(SETUPS[setup].cfg, t).pelvis;

/** Climbing upper body: steady lean, eyes toward the light, reduced opposite arm swing. */
function climbUpper(t: number) {
  const c = Math.cos((Math.PI * (t - cues.stairPlants[0])) / PACE);
  return { torso: 12, head: -7, twist: 0, lShoulder: 6 + 15 * c, lElbow: 24, rShoulder: -4 - 15 * c, rElbow: 24, lIK: 0, rIK: 0 };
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
  const upper = climbUpper(t);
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
