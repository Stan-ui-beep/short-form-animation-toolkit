// Regression check: solve every frame of Never Locked's character and hash the joint positions.
// The rig must stay backward compatible, so this hash must never change.
// Usage: node scripts/checks/rig-regression.mjs [--write]
import { createHash } from 'node:crypto';
import { solveFigure, type Pose } from '../../src/lib/rig/rig';
import { sampleAll } from '../../src/lib/anim/keyframes';
import { pose, breathing, doorAngle, doorPoint, GRIP_LOCAL_X, HANDLE, HANDLE_FOLLOW, STAGE, DURATION_S } from '../../src/projects/never-locked/timeline';
import { sample } from '../../src/lib/anim/keyframes';

export function neverLockedRigHash(): { frames: number; hash: string } {
  const fps = 60;
  const frames = Math.round(DURATION_S * fps);
  const h = createHash('sha256');
  for (let f = 0; f < frames; f++) {
    const t = f / fps;
    const p = sampleAll(pose, t) as Pose;
    p.torso += breathing(t);
    if (t >= HANDLE_FOLLOW.start && t <= HANDLE_FOLLOW.end + 0.12) {
      const g = doorPoint(GRIP_LOCAL_X, HANDLE.localY, sample(doorAngle, t));
      p.lHandX = g.x;
      p.lHandY = g.y;
    }
    const fig = solveFigure(p, STAGE);
    h.update(JSON.stringify(fig, (_k, v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)));
  }
  return { frames, hash: h.digest('hex') };
}
