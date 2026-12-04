// Numeric check of the stair-climb helper with the rig's leg IK: no foot slide while planted,
// no over-stretched legs, soles on their treads.
import { solveFigure, RIG, type Pose, type Stage } from '../../src/lib/rig/rig';
import { stepping, steppingPose, foothold, legReach, type Stairs, type Plant, type Foot } from '../../src/lib/rig/climb';

export function climbCheck() {
  const stairs: Stairs = { x0: 820, floorY: 1400, rise: 50, run: 40, perFlight: 6, flights: 4, landing: 90 };
  const stage: Stage = { wallBaseY: 1400, depthRangeY: 0, scaleAtWall: 1, scaleAtFront: 1 };
  const pace = 0.45;
  const plants: Plant[] = [];
  for (let k = 1; k <= 10; k++) plants.push({ t: k * pace, foot: (k % 2 ? 'l' : 'r') as Foot, at: foothold(stairs, k) });
  const cfg = { start: { l: { x: 790, y: 1400 }, r: { x: 760, y: 1400 } }, plants };
  const base: Pose = { x: 0, depth: 0, yaw: 0, twist: 0, torso: 12, head: -4, lShoulder: 0, lElbow: 15, rShoulder: 0, rElbow: 15,
    lHip: 0, lKnee: 0, rHip: 0, rKnee: 0, lIK: 0, lHandX: 0, lHandY: 0, rIK: 0, rHandX: 0, rHandY: 0, silhouette: 0 };
  let maxSlide = 0, maxStretch = 0, maxSoleErr = 0;
  let prev: Record<Foot, { x: number; y: number }> | null = null;
  const footR = RIG.limb / 2;
  for (let f = 0; f <= Math.round(5 * 60); f++) {
    const t = f / 60;
    const st = stepping(cfg, t);
    const fig = solveFigure({ ...base, ...steppingPose(st) }, stage);
    const solved = { l: fig.lLeg.c, r: fig.rLeg.c };
    for (const ft of ['l', 'r'] as Foot[]) {
      const hip = (ft === 'l' ? fig.lLeg : fig.rLeg).a;
      const target = st.feet[ft];
      maxStretch = Math.max(maxStretch, Math.hypot(target.x - hip.x, target.y - hip.y) / legReach());
      maxSoleErr = Math.max(maxSoleErr, Math.hypot(solved[ft].x - target.x, solved[ft].y + footR - target.y));
      if (prev && st.swing[ft] === 0 && stepping(cfg, t - 1 / 60).swing[ft] === 0) {
        maxSlide = Math.max(maxSlide, Math.hypot(solved[ft].x - prev[ft].x, solved[ft].y - prev[ft].y));
      }
    }
    prev = solved;
  }
  return { maxSlide, maxStretch, maxSoleErr };
}
