// "Never Locked" — layout, camera, lighting and character timing (approved storyboard, Gate B).
// All times are in seconds. Cue times shared with the sound script live in cues.json.
import cues from './cues.json';
import { ease, keys, pulse, clamp, type Track } from '../../lib/anim/keyframes';
import type { Pose, Stage } from '../../lib/rig/rig';

export const CUES = cues;
export const DURATION_S = cues.durationSeconds;

// ---------- Layout (scene pixels at camera zoom 1) ----------
export const STAGE: Stage = { wallBaseY: 1340, depthRangeY: 100, scaleAtWall: 0.98, scaleAtFront: 1.1 };
export const DOOR = { x: 430, y: 300, w: 400, h: 1040, gap: 8 } as const; // bottom edge on the wall base
export const HANDLE = { localX: 40, localY: 760, lever: 50 } as const; // rose position on the leaf
export const GRIP_LOCAL_X = HANDLE.localX + 36;
export const PERSPECTIVE = { distance: 1800, ox: 540, oy: 1000 } as const;

/** Scene position of a point on the door leaf after it swings `angle` degrees toward the camera. */
export function doorPoint(localX: number, localY: number, angle: number) {
  const a = (angle * Math.PI) / 180;
  const rel = localX - DOOR.w; // relative to the hinge (right edge), negative
  const X = DOOR.x + DOOR.w + rel * Math.cos(a);
  const Z = -rel * Math.sin(a); // toward the camera
  const Y = DOOR.y + localY;
  const k = PERSPECTIVE.distance / (PERSPECTIVE.distance - Z);
  return { x: PERSPECTIVE.ox + (X - PERSPECTIVE.ox) * k, y: PERSPECTIVE.oy + (Y - PERSPECTIVE.oy) * k };
}

// ---------- Door ----------
export const doorAngle: Track = keys(
  [0, 0],
  [cues.latch, 0],
  [11.62, 22, ease.inQuad], // he pulls: the door gives immediately
  [cues.doorFullyOpen, 70, ease.out], // and keeps swinging on its own
);

// ---------- Camera (no shake; slow, motivated moves only) ----------
export const camera = {
  zoom: keys([0, 1.22], [3.0, 1.26, ease.linear], [5.2, 1.3, ease.linear], [9.4, 1.42, ease.inOutSine],
    [10.0, 1.42], [11.4, 1.4, ease.inOutSine], [12.4, 1.42, ease.inOut], [14, 1.45, ease.linear]),
  cx: keys([0, 480], [3.0, 478, ease.linear], [5.2, 470, ease.linear], [9.4, 405, ease.inOutSine], [10.0, 405],
    [11.4, 430, ease.inOutSine], [12.4, 560, ease.inOut], [14, 562, ease.linear]),
  cy: keys([0, 1100], [3.0, 1102, ease.linear], [5.2, 1106, ease.linear], [9.4, 1120, ease.inOutSine],
    [10.0, 1120], [11.4, 1100, ease.inOutSine], [12.4, 1110, ease.inOut], [14, 1108, ease.linear]),
};

// ---------- Lighting ----------
export const light = {
  topIntensity: keys([0, 1], [6.8, 1], [9.4, 0.78, ease.inOutSine], [11.45, 0.76], [12.1, 0.32], [14, 0.32]),
  topX: keys([0, 560], [6.8, 560], [9.4, 420, ease.inOutSine]),
  shadowKx: keys([0, 0.3], [6.8, 0.3], [9.4, 0.85, ease.inOutSine]),
};

/** Red light under the door: steady, flickers on each knock, dims and breathes while time passes. */
export function redLine(t: number) {
  let v = t < 6.8 ? 1 : t < 9.4 ? 1 - 0.35 * ((t - 6.8) / 2.6) : 0.65;
  if (t > 6.8 && t < 11.4) v += 0.1 * Math.sin((t - 6.8) * 2.4);
  for (const k of cues.knocks) v += 0.45 * k.strength * pulse(t, k.t - 0.01, k.t + 0.03, k.t + 0.35);
  return clamp(v, 0, 1.6);
}

/** Handle highlight: always faintly visible; one glint for the audience; brightens when he notices it. */
export function handleShine(t: number) {
  return { base: 0.38 + 0.25 * pulse(t, cues.notice - 0.1, cues.notice + 0.1, 11.3), glint: pulse(t, 7.95, cues.glint, 8.85) };
}

// ---------- Character ----------
const STAND = { torso: 3, head: 0, lShoulder: 8, lElbow: 12, rShoulder: -6, rElbow: 10, lHip: 4, lKnee: 3, rHip: -3, rKnee: 2 };
const SIT = { torso: 19, lHip: 138, lKnee: 100, rHip: 143, rKnee: 105, lShoulder: 50, lElbow: 82, rShoulder: 44, rElbow: 90 };

// Knock hand targets (scene px): wind-up, impact on the door, recoil.
const WIND = { x: 450, y: 985 };
const HIT = { x: 522, y: 1012 };
const RECOIL = { x: 474, y: 1000 };
const HEAVY_WIND = { x: 428, y: 962 };
const HEAVY_HIT = { x: 526, y: 1018 };

const hx = (...k: Array<[number, number, ((t: number) => number)?]>) => keys(...k);

export const pose: Record<keyof Pose, Track> = {
  x: keys([0, 370], [1.6, 370], [2.1, 325], [3.0, 325], [3.3, 368], [4.9, 368], [5.15, 372], [5.25, 372],
    [5.75, 318], [10.6, 318], [11.15, 362], [11.45, 362], [11.62, 346], [11.8, 342], [12.2, 525, ease.inOutSine]),
  depth: keys([0, 0.35], [1.6, 0.35], [2.1, 0.55], [3.0, 0.55], [3.3, 0.36], [4.9, 0.36], [5.15, 0.28], [5.25, 0.28],
    [5.75, 0.05], [10.6, 0.05], [11.15, 0.3], [11.45, 0.3], [11.62, 0.4], [11.8, 0.4], [12.2, -0.12, ease.inOutSine]),
  yaw: keys([0, 0], [5.25, 0], [5.7, 180], [10.5, 180], [10.95, 0], [11.85, 0], [12.2, -80]),
  twist: keys([0, 0], [10.28, 0], [10.42, -55, ease.out], [10.58, -55], [10.95, 0], [12.2, 0],
    [12.36, -100, ease.out], [12.6, -100], [12.75, 0, ease.inOut]),
  torso: keys([0, 6], [0.1, 9, ease.in], [0.22, 5], [0.6, 9], [0.72, 5], [1.1, 9], [1.3, 4], [1.6, STAND.torso],
    [2.0, -3], [2.5, -7], [3.0, -6], [3.2, 4], [3.25, -2], [3.4, 10, ease.in], [3.55, 4], [3.72, -2],
    [3.9, 11, ease.in], [4.05, 5], [4.4, 5], [4.9, 9], [5.15, 14], [5.25, 14], [5.7, -4], [6.75, SIT.torso],
    [6.82, 21, ease.out], [6.95, SIT.torso], [10.0, SIT.torso], [10.3, 10, ease.out], [10.55, 10],
    [10.78, 34], [11.1, 5], [11.4, 8], [11.45, 8], [11.62, -14, ease.out], [11.8, -6], [12.2, 3], [12.75, 3],
    [13.4, 7, ease.inOutSine]),
  head: keys([0, 0], [1.6, 0], [2.0, -14], [2.5, -44], [3.0, -42], [3.2, 0], [4.9, 8], [5.15, 30], [5.25, 30],
    [5.7, 15], [6.75, 45], [9.2, 62, ease.inOutSine], [10.0, 62], [10.3, 0, ease.out], [10.42, -50, ease.out],
    [10.58, -50], [11.0, -12], [11.4, -4], [12.2, 0], [12.36, 26, ease.out], [12.6, 26], [12.75, 8], [13.4, 24, ease.inOutSine]),
  lShoulder: keys([0, STAND.lShoulder], [5.7, STAND.lShoulder], [6.75, SIT.lShoulder], [10.5, SIT.lShoulder],
    [11.1, STAND.lShoulder], [12.75, STAND.lShoulder], [13.4, 4]),
  lElbow: keys([0, STAND.lElbow], [5.7, STAND.lElbow], [6.75, SIT.lElbow], [10.5, SIT.lElbow],
    [11.1, STAND.lElbow], [12.75, STAND.lElbow], [13.4, 8]),
  rShoulder: keys([0, STAND.rShoulder], [3.25, STAND.rShoulder], [3.4, -12], [3.9, -14], [4.4, STAND.rShoulder],
    [5.7, STAND.rShoulder], [6.75, SIT.rShoulder], [10.5, SIT.rShoulder], [11.1, STAND.rShoulder],
    [11.45, STAND.rShoulder], [11.62, 18], [11.9, STAND.rShoulder], [12.75, STAND.rShoulder], [13.4, -3]),
  rElbow: keys([0, STAND.rElbow], [5.7, STAND.rElbow], [6.75, SIT.rElbow], [10.5, SIT.rElbow],
    [11.1, STAND.rElbow], [11.62, 30], [11.9, STAND.rElbow], [12.75, STAND.rElbow], [13.4, 6]),
  // Legs: step back (1.6–2.1), step in (3.0–3.3), turn (5.25–5.7), sit (5.7–6.75), stand (10.55–11.05),
  // step back on the pull (11.45–11.8), step into the doorway (11.85–12.2).
  lHip: keys([0, STAND.lHip], [1.6, STAND.lHip], [1.75, -20], [1.9, -10], [2.1, STAND.lHip], [3.0, STAND.lHip],
    [3.1, -10], [3.3, STAND.lHip], [5.25, STAND.lHip], [5.45, 14], [5.6, 4], [5.7, 0], [6.75, SIT.lHip],
    [10.55, SIT.lHip], [11.05, STAND.lHip], [11.5, STAND.lHip], [11.62, -16], [11.8, STAND.lHip],
    [11.95, 24], [12.05, 10], [12.2, STAND.lHip]),
  lKnee: keys([0, STAND.lKnee], [1.6, STAND.lKnee], [1.75, 32], [1.9, 6], [2.1, STAND.lKnee], [3.0, STAND.lKnee],
    [3.1, 6], [3.3, STAND.lKnee], [5.25, STAND.lKnee], [5.45, 34], [5.6, 4], [5.7, 0], [6.75, SIT.lKnee],
    [10.55, SIT.lKnee], [11.05, STAND.lKnee], [11.5, STAND.lKnee], [11.62, 20], [11.8, STAND.lKnee],
    [11.95, 38], [12.05, 2], [12.2, STAND.lKnee]),
  rHip: keys([0, STAND.rHip], [1.6, STAND.rHip], [1.85, 10], [2.0, -16], [2.1, STAND.rHip], [3.0, STAND.rHip],
    [3.12, 20], [3.3, STAND.rHip], [5.25, STAND.rHip], [5.55, -12], [5.7, 0], [6.75, SIT.rHip], [10.55, SIT.rHip],
    [11.05, STAND.rHip], [11.85, STAND.rHip], [11.95, -14], [12.08, 22], [12.2, STAND.rHip]),
  rKnee: keys([0, STAND.rKnee], [1.6, STAND.rKnee], [1.85, 4], [2.0, 28], [2.1, STAND.rKnee], [3.0, STAND.rKnee],
    [3.12, 36], [3.3, STAND.rKnee], [5.25, STAND.rKnee], [5.55, 30], [5.7, 0], [6.75, SIT.rKnee],
    [10.55, SIT.rKnee], [11.05, STAND.rKnee], [11.85, STAND.rKnee], [11.95, 6], [12.08, 34], [12.2, STAND.rKnee]),
  // Near (left) hand: IK for knocks, resting on the door, reaching and pulling the handle.
  lIK: keys([0, 1], [1.3, 1], [1.7, 0], [3.0, 0], [3.15, 1], [5.2, 1], [5.4, 0], [11.1, 0], [11.22, 1],
    [11.66, 1], [11.78, 0]),
  lHandX: hx([0, 482], [0.1, HIT.x, ease.in], [0.22, RECOIL.x, ease.out], [0.42, WIND.x], [0.6, HIT.x, ease.in],
    [0.72, RECOIL.x, ease.out], [0.92, WIND.x], [1.1, HIT.x, ease.in], [1.3, 466, ease.out],
    [3.0, 440], [3.25, HEAVY_WIND.x], [3.4, HEAVY_HIT.x, ease.in], [3.55, 482, ease.out], [3.72, HEAVY_WIND.x],
    [3.9, HEAVY_HIT.x, ease.in], [4.05, 486, ease.out], [4.4, 470], [4.75, 490], [4.9, 518, ease.in],
    [5.15, 504], [5.4, 498], [11.1, 420], [11.2, 446, ease.out], [11.36, 456], [11.4, 476]),
  lHandY: hx([0, 996], [0.1, HIT.y, ease.in], [0.22, RECOIL.y, ease.out], [0.42, WIND.y], [0.6, HIT.y, ease.in],
    [0.72, RECOIL.y, ease.out], [0.92, WIND.y], [1.1, HIT.y, ease.in], [1.3, 1020, ease.out],
    [3.0, 1040], [3.25, HEAVY_WIND.y], [3.4, HEAVY_HIT.y, ease.in], [3.55, 1000, ease.out], [3.72, HEAVY_WIND.y],
    [3.9, HEAVY_HIT.y, ease.in], [4.05, 1008, ease.out], [4.4, 995], [4.75, 985], [4.9, 1012, ease.in],
    [5.15, 1040], [5.4, 1090], [11.1, 1100], [11.2, 1052, ease.out], [11.36, 1056], [11.4, 1060]),
  rIK: 0,
  rHandX: 0,
  rHandY: 0,
  silhouette: keys([0, 0], [11.58, 0], [11.88, 0.86, ease.inOutSine]),
};

/** Seconds during which the near hand follows the moving door handle. */
export const HANDLE_FOLLOW = { start: cues.grip, end: 11.66 } as const;

/** Subtle breathing so held poses never freeze completely. */
export function breathing(t: number) {
  const amp = t > 6.8 && t < 10 ? 1.4 : 0.8;
  return amp * Math.sin((t / 2.4) * Math.PI * 2);
}
