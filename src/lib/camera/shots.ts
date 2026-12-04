// Shot vocabulary: turn "medium shot, low angle, subject on the left third" into a Camera.
import { VIDEO } from '../video-config';
import { RIG } from '../rig/rig';
import type { Camera } from './camera';

/** Standing height of the rig at scale 1 (feet to top of head), in scene px. */
export const FIGURE_HEIGHT = RIG.shin + RIG.thigh + RIG.torso + RIG.neck + RIG.headR * 2;

export type ShotSize = 'extremeWide' | 'wide' | 'full' | 'medium' | 'mediumClose' | 'closeUp' | 'extremeCloseUp';

/**
 * Vertical span of the frame, in standing-figure heights, and which point of the figure is framed.
 * `focusAt` is a height fraction from the feet (0) to the top of the head (1).
 */
export const SHOT_SIZES: Record<ShotSize, { span: number; focusAt: number; placeY: number }> = {
  extremeWide: { span: 5.2, focusAt: 0.5, placeY: 0.56 }, // scale, isolation, environment
  wide: { span: 2.8, focusAt: 0.5, placeY: 0.55 }, // establishes space and relationships
  full: { span: 1.55, focusAt: 0.5, placeY: 0.53 }, // whole body: posture and movement
  medium: { span: 0.85, focusAt: 0.72, placeY: 0.5 }, // waist up: gesture and intention
  mediumClose: { span: 0.62, focusAt: 0.8, placeY: 0.47 }, // chest up: reaction
  closeUp: { span: 0.42, focusAt: 0.86, placeY: 0.45 }, // head and shoulders: realisation
  extremeCloseUp: { span: 0.2, focusAt: 0.9, placeY: 0.5 }, // a detail (hand, handle): pass `point`
};

/** Angle presets in degrees of camera height (see Camera.angle). */
export const ANGLES = { eye: 0, high: 10, low: -10, birdsEye: 18, worms: -16 } as const;
export type AngleName = keyof typeof ANGLES;

/** Low angles place the subject higher in frame (towering); high angles lower (small, exposed). */
const ANGLE_PLACE_Y = 0.006; // screen fraction per degree

export type FrameSpec = {
  size: ShotSize;
  /** The framed character: pelvis x and ground line y in scene px, and its stage scale. */
  subject?: { x: number; groundY: number; scale?: number };
  /** Frame a specific scene point instead (detail shots, objects). */
  point?: { x: number; y: number };
  angle?: AngleName | number;
  /** Where the focus point lands on screen, as fractions of the frame (thirds: 0.33 / 0.67). */
  placeX?: number;
  placeY?: number;
  orbit?: number;
  roll?: number;
  focus?: number;
  aperture?: number;
};

/** Build the camera that frames a subject at a named shot size. */
export function frameShot(spec: FrameSpec): Camera {
  const size = SHOT_SIZES[spec.size];
  const scale = spec.subject?.scale ?? 1;
  const figH = FIGURE_HEIGHT * scale;
  const zoom = VIDEO.height / (size.span * figH);
  const angle = typeof spec.angle === 'string' ? ANGLES[spec.angle] : spec.angle ?? 0;
  const focus = spec.point ?? {
    x: spec.subject?.x ?? VIDEO.width / 2,
    y: (spec.subject?.groundY ?? VIDEO.height / 2) - figH * size.focusAt,
  };
  const placeX = spec.placeX ?? 0.5;
  const placeY = (spec.placeY ?? size.placeY) + angle * ANGLE_PLACE_Y;
  return {
    zoom,
    cx: focus.x - (placeX - 0.5) * (VIDEO.width / zoom),
    cy: focus.y - (placeY - 0.5) * (VIDEO.height / zoom),
    angle,
    orbit: spec.orbit ?? 0,
    roll: spec.roll ?? 0,
    focus: spec.focus ?? 1,
    aperture: spec.aperture ?? 0,
  };
}
