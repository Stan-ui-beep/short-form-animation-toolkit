// "The Last Hour" — one 3-D room used by every shot (storyboard: The room).
// World: X right (his left is +X), Y up from the floor, Z from the back wall toward the front camera.
// He sits facing +Z with his back to the wall clock; the desk is in front of him.
import type { Vec3 } from '../../lib/camera';
import type { ChairSpec, DeskSpec, LampSpec } from '../../lib/sets/StudyProps';

export const ROOM = { x0: -760, x1: 760, ceiling: 860, depth: 2600 } as const;

export const CLOCK = {
  /** Centre of the display face on the back wall. */
  c: [0, 680, 30] as Vec3,
  housing: { w: 560, h: 232, d: 30 },
} as const;

export const DESK: DeskSpec = { x0: -215, x1: 215, z0: 335, z1: 525, top: 200, thick: 16, leg: 14 };
export const CHAIR: ChairSpec = { x: 0, z: 250, seat: 118, w: 122, d: 112, backTop: 312 };

export const LAMP: LampSpec = {
  base: [168, 200, 490],
  elbow: [192, 338, 462],
  head: [104, 366, 438],
  aim: [10, 200, 418],
};
/** Bulb position (light source). */
export const BULB: Vec3 = [96, 352, 434];

/** Where the lamp pool lands on the desk. */
export const POOL = { c: [8, 200, 420] as Vec3, r: 150 };

/** Paper and resting places of the props (desk top y = DESK.top). */
export const PAPER = { c: [0, 200, 424] as Vec3, w: 92, d: 128 };
export const PENCIL_LEN = 84;
export const PHONE_REST: Vec3 = [-160, 203, 408];
export const PHONE_DOWN: Vec3 = [-150, 203, 392];
