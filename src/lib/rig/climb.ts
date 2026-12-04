// Foot-placement locomotion: stairs, steps and walks driven by explicit footholds and plant times.
// A planted foot is locked to its foothold in world space until it lifts, so feet never slide.
// Use with the rig's optional leg IK (`LegIK` with ground: 'feet').
import { RIG, type LegIK } from './rig';
import { ease, clamp, mix } from '../anim/keyframes';

export type Vec2 = { x: number; y: number };
export type Foot = 'l' | 'r';

/** A foot landing at time `t` on scene point `at` (the sole's contact point). */
export type Plant = { t: number; foot: Foot; at: Vec2 };

export type Stepping = {
  /** Where each foot stands before the first plant. */
  start: Record<Foot, Vec2>;
  /** Plants in time order. Feet normally alternate. */
  plants: Plant[];
  /** Seconds a foot is in the air before it lands (default 0.4 ≈ 45 % of a two-step cycle at 0.45 s per step). */
  swing?: number;
  /** Pelvis height above the lower support foot, at rig scale 1 (default 200; full leg ≈ 237). */
  standHeight?: number;
  /** Extra lift of the swinging foot at mid-swing, to clear stair nosings. */
  clearance?: number;
  scale?: number;
  /**
   * 'basic' (default, original behaviour) or 'natural': the swing foot toes off, the knee drives up
   * and the foot comes down onto the tread; the pelvis dips on contact (weight acceptance), holds,
   * then pushes up over the lead leg. 'natural' also reports `push` for the upper body.
   */
  gait?: 'basic' | 'natural';
  /** 'natural' only: pelvis dip at foot contact, px at scale 1 (default 4). */
  contactDip?: number;
};

/** Stair geometry: straight flights rising to the right, with landings after every `perFlight` steps. */
export type Stairs = {
  /** x of the first riser's front, and floor y at its base. */
  x0: number;
  floorY: number;
  rise: number;
  run: number;
  perFlight: number;
  flights: number;
  /** Extra tread depth of each landing (beyond one run). */
  landing: number;
};

export const stairCount = (s: Stairs) => s.perFlight * s.flights;
/** Is tread k (1-based) a landing? */
export const isLanding = (s: Stairs, k: number) => k > 0 && k % s.perFlight === 0;
/** Front (nosing) x and top y of tread k (1-based; 0 = the floor before the stairs). */
export function tread(s: Stairs, k: number) {
  const xFront = s.x0 + (k - 1) * s.run + Math.floor((k - 1) / s.perFlight) * s.landing;
  const depth = s.run + (isLanding(s, k) ? s.landing : 0);
  return { xFront, depth, y: s.floorY - k * s.rise };
}
/** Where a foot stands on tread k: on its first run, set back from the nosing. */
export function foothold(s: Stairs, k: number, setBack = 0.55): Vec2 {
  const t = tread(s, k);
  return { x: t.xFront + s.run * setBack, y: t.y };
}

export type SteppingState = {
  pelvis: Vec2;
  feet: Record<Foot, Vec2>;
  /** 0–1 how far each foot is through its swing (0 = planted). */
  swing: Record<Foot, number>;
  /** 'natural' gait: 0–1–0 push effort of the current step (0 at contact, peak mid-rise). */
  push: number;
};

/** Evaluate foot positions and pelvis at time t. Deterministic, no state. */
export function stepping(cfg: Stepping, t: number): SteppingState {
  const natural = cfg.gait === 'natural';
  const swingDur = cfg.swing ?? (natural ? 0.34 : 0.4);
  const s = cfg.scale ?? 1;
  const standH = (cfg.standHeight ?? 200) * s;
  const clearance = (cfg.clearance ?? (natural ? 34 : 26)) * s;
  const plants = cfg.plants;

  const feet = {} as Record<Foot, Vec2>;
  const swing = {} as Record<Foot, number>;
  for (const f of ['l', 'r'] as Foot[]) {
    let last: Vec2 = cfg.start[f];
    let lastT = -Infinity;
    let next: Plant | undefined;
    for (const p of plants) {
      if (p.foot !== f) continue;
      if (p.t <= t) { last = p.at; lastT = p.t; } else { next = p; break; }
    }
    if (!next) { feet[f] = last; swing[f] = 0; continue; }
    const lift = Math.max(next.t - swingDur, lastT + 0.05);
    if (t < lift) { feet[f] = last; swing[f] = 0; continue; }
    const q = clamp((t - lift) / (next.t - lift), 0, 1);
    swing[f] = q;
    if (natural) {
      // Toe-off, knee drive (rise to the target height early), reach, then set the foot down.
      const px = ease.inOutSine(clamp((q - 0.05) / 0.8, 0, 1));
      const py = ease.out(clamp(q / 0.7, 0, 1));
      feet[f] = {
        x: mix(last.x, next.at.x, px),
        y: mix(last.y, next.at.y, py) - clearance * Math.pow(Math.sin(Math.PI * q), 1.2),
      };
      continue;
    }
    const rising = next.at.y < last.y;
    // Rise early when stepping up (clear the nosing), then reach forward and settle.
    const yq = rising ? ease.outQuad(q) : ease.inOutSine(q);
    feet[f] = {
      x: mix(last.x, next.at.x, ease.inOutSine(q)),
      y: mix(last.y, next.at.y, yq) - clearance * Math.sin(Math.PI * q),
    };
  }

  // Pelvis anchors: at each plant, over the midpoint of the feet, standing on the LOWER foot;
  // it then surges up and forward toward the next anchor (front-loaded, like pushing off a step).
  const footAt = (f: Foot, time: number) => {
    let at = cfg.start[f];
    for (const p of plants) if (p.foot === f && p.t <= time) at = p.at;
    return at;
  };
  const anchor = (time: number): Vec2 => {
    const l = footAt('l', time);
    const r = footAt('r', time);
    return { x: (l.x + r.x) / 2, y: Math.max(l.y, r.y) - standH };
  };
  const times = [plants.length ? plants[0].t - 0.45 : 0, ...plants.map((p) => p.t)];
  const lastPlant = plants[plants.length - 1];
  if (lastPlant) times.push(lastPlant.t + 0.4); // settle once both feet are up
  let i = 0;
  while (i + 1 < times.length && t >= times[i + 1]) i++;
  const a = anchor(times[i]);
  const bTime = times[Math.min(i + 1, times.length - 1)];
  const end = anchor(bTime);
  const p = clamp((t - times[i]) / Math.max(1e-6, bTime - times[i]), 0, 1);
  if (natural) {
    // Contact: a small dip as weight lands on the new foot; then the lead leg extends.
    const r = clamp((p - 0.08) / 0.8, 0, 1);
    const dip = (cfg.contactDip ?? 4) * s * Math.sin(Math.PI * clamp(p / 0.22, 0, 1)) * (i > 0 ? 1 : 0);
    return {
      pelvis: { x: mix(a.x, end.x, p - 0.06 * Math.sin(2 * Math.PI * p)), y: mix(a.y, end.y, ease.inOutSine(r)) + dip },
      feet,
      swing,
      push: i > 0 && i < times.length - 1 ? Math.sin(Math.PI * r) : 0,
    };
  }
  return {
    pelvis: { x: mix(a.x, end.x, ease.inOutSine(p)), y: mix(a.y, end.y, ease.outQuad(p)) },
    feet,
    swing,
    push: 0,
  };
}

/** Pose fields for the rig from a stepping state (leg IK fully on, pelvis authored). */
export function steppingPose(st: SteppingState): Required<Pick<LegIK, 'lFootIK' | 'rFootIK' | 'lFootX' | 'lFootY' | 'rFootX' | 'rFootY' | 'pelvisY'>> & { ground: 'feet'; x: number } {
  return {
    x: st.pelvis.x,
    pelvisY: st.pelvis.y,
    ground: 'feet',
    lFootIK: 1, lFootX: st.feet.l.x, lFootY: st.feet.l.y,
    rFootIK: 1, rFootX: st.feet.r.x, rFootY: st.feet.r.y,
  };
}

/** Maximum reach from hip to sole at a given scale (for checks). */
export const legReach = (scale = 1) => (RIG.thigh + RIG.shin + RIG.limb / 2) * scale;
