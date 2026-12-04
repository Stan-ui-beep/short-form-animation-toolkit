// "The Elevator" — set layout in scene pixels (stage plane, camera zoom 1). See storyboard.md.
import type { Stage } from '../../lib/rig/rig';
import { tread, type Stairs } from '../../lib/rig/climb';

export const FLOOR_Y = 1400;
/** Characters stand on the wall base line at scale 1 (one rig, one size, in every shot). */
export const STAGE: Stage = { wallBaseY: FLOOR_Y, depthRangeY: 0, scaleAtWall: 1, scaleAtFront: 1 };

export const ELEVATOR = {
  /** Door opening (two leaves meeting at the centre). */
  x: 240, y: 700, w: 360, h: 700,
  casing: 18,
  /** In-world sign and floor indicator above the doors. */
  sign: { cx: 420, cy: 598, w: 400, h: 62 },
  indicator: { cx: 420, cy: 662, w: 150, h: 50 },
} as const;
export const DOOR_CENTRE_X = ELEVATOR.x + ELEVATOR.w / 2;

export const BUTTON = { x: 660, y: 1080, r: 15, plate: { w: 54, h: 120 } } as const;
export const CLOCK = { cx: 140, cy: 845, w: 150, h: 58 } as const;

/** Straight flights rising to the right; tread k (1-based) is a landing when k % 6 === 0. */
export const STAIRS: Stairs = { x0: 820, floorY: FLOOR_Y, rise: 50, run: 40, perFlight: 6, flights: 4, landing: 90 };
export const TOP_Y = tread(STAIRS, 24).y; // 200: the top floor (landing 05)
export const TOP_FLOOR = { x0: tread(STAIRS, 24).xFront, x1: 2900 } as const;
/** The gold doorway on the top floor (its light is the stairs' light source). */
export const DOORWAY = { x: 2330, w: 190, h: 520 } as const;
/** Landing numbers painted on the wall, by landing tread. */
export const LANDING_NUMBERS: Array<{ k: number; text: string }> = [
  { k: 6, text: '02' }, { k: 12, text: '03' }, { k: 18, text: '04' }, { k: 24, text: '05' },
];

/** Depth planes (parallax). */
export const PLANE = { far: 0.62, stage: 1, near: 1.25 } as const;

/** Where he stands for each beat (pelvis x). */
export const MARK = { press: 562, wait: 430, giveUp: 560, decide: 745 } as const;
