// The Elevator: frame-by-frame check of the real climb (11.4–15.0 s) through the production code.
// Planted feet (not swinging) must not move between consecutive frames inside one camera setup,
// soles must sit on their targets, and no leg may be stretched to full reach.
import { solveFigure, RIG } from '../../src/lib/rig/rig';
import { legReach } from '../../src/lib/rig/climb';
import { heroAt } from '../../src/projects/the-elevator/character';
import { STAGE } from '../../src/projects/the-elevator/layout';
import cues from '../../src/projects/the-elevator/cues.json';

export function elevatorClimbCheck() {
  const cuts = [cues.shots['5B'], cues.shots['5C']];
  const footR = RIG.limb / 2;
  let maxSlide = 0, maxStretch = 0, maxSoleErr = 0;
  let prev: { l: { x: number; y: number }; r: { x: number; y: number } } | null = null;
  let prevTargets: { l: { x: number; y: number }; r: { x: number; y: number } } | null = null;
  for (let f = Math.round(11.4 * 60); f < 15 * 60; f++) {
    const t = f / 60;
    const p = heroAt(t);
    const fig = solveFigure(p, STAGE);
    const targets = { l: { x: p.lFootX ?? 0, y: p.lFootY ?? 0 }, r: { x: p.rFootX ?? 0, y: p.rFootY ?? 0 } };
    const soles = { l: { x: fig.lLeg.c.x, y: fig.lLeg.c.y + footR }, r: { x: fig.rLeg.c.x, y: fig.rLeg.c.y + footR } };
    const crossedCut = cuts.some((c) => t >= c && t - 1 / 60 < c);
    for (const ft of ['l', 'r'] as const) {
      if (p.ground === 'feet' && t >= cues.liftOff) {
        const hip = (ft === 'l' ? fig.lLeg : fig.rLeg).a;
        maxStretch = Math.max(maxStretch, Math.hypot(targets[ft].x - hip.x, targets[ft].y - hip.y) / legReach());
        maxSoleErr = Math.max(maxSoleErr, Math.hypot(soles[ft].x - targets[ft].x, soles[ft].y - targets[ft].y));
      }
      // A foot whose target did not move is planted: its solved sole must not move either.
      if (prev && prevTargets && !crossedCut && targets[ft].x === prevTargets[ft].x && targets[ft].y === prevTargets[ft].y) {
        maxSlide = Math.max(maxSlide, Math.hypot(soles[ft].x - prev[ft].x, soles[ft].y - prev[ft].y));
      }
    }
    prev = soles;
    prevTargets = targets;
  }
  return { maxSlide, maxStretch, maxSoleErr };
}
