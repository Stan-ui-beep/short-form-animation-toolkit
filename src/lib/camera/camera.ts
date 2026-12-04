// 2.5D camera model: pure math, no React. See .claude/skills/cinematography/SKILL.md.
//
// A Camera looks at the stage plane (parallax 1). Every layer of a scene is drawn on a plane with a
// parallax factor: 1 = the stage the characters stand on, < 1 = farther away, > 1 = nearer the lens.
// Depth cues come from moving those planes by different amounts:
//   zoom / cx / cy  dolly, push-in, pull-back, pan, tilt, track (all planes, scaled by parallax)
//   angle           camera height: + = high angle (looking down), − = low angle (looking up)
//   orbit           camera swings sideways around the subject: + = camera moves to screen-right
//   roll            Dutch angle (whole frame rotates); keep within ±4°
//   focus/aperture  depth of field: planes away from `focus` blur by aperture × |parallax − focus|
// Characters never get non-uniform scale: proportions stay identical in every shot.
import { VIDEO } from '../video-config';
import type { Ease } from '../anim/keyframes';

export type Camera = {
  /** 1 = the full 1080×1920 canvas shows 1080×1920 scene px. */
  zoom: number;
  /** Scene point at the centre of the frame (on the stage plane). */
  cx: number;
  cy: number;
  /** Camera height in degrees: + high angle (looking down), − low angle (looking up). */
  angle?: number;
  /** Sideways orbit around the subject in degrees: + = camera moves to screen-right. */
  orbit?: number;
  /** Dutch roll in degrees. */
  roll?: number;
  /** Parallax value of the plane in focus (1 = stage). */
  focus?: number;
  /** Blur in screen px per unit of parallax away from `focus`. 0 = everything sharp. */
  aperture?: number;
};

/** Screen px a plane shifts per degree of angle/orbit, per unit of parallax away from the stage. */
export const DEPTH_SHIFT = { anglePx: 7, orbitPx: 9 } as const;
/** Largest blur any plane receives. */
export const MAX_BLUR = 14;

const MID = { x: VIDEO.width / 2, y: VIDEO.height / 2 };
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Everything needed to place one plane for one camera. `focusDepth` (optional) is the depth used for
 * depth of field only, so two elements on the same plane can rack focus; it defaults to `parallax`.
 */
export function planeView(cam: Camera, parallax = 1, focusDepth = parallax) {
  const zoom = 1 + (cam.zoom - 1) * parallax;
  const cx = MID.x + (cam.cx - MID.x) * parallax;
  const cy = MID.y + (cam.cy - MID.y) * parallax;
  const depth = parallax - 1;
  // Camera raised (high angle): near planes slide down, far planes up. Orbit right: near planes slide left.
  const dx = -(cam.orbit ?? 0) * DEPTH_SHIFT.orbitPx * depth;
  const dy = (cam.angle ?? 0) * DEPTH_SHIFT.anglePx * depth;
  const roll = cam.roll ?? 0;
  const blur = Math.min(MAX_BLUR, (cam.aperture ?? 0) * Math.abs(focusDepth - (cam.focus ?? 1)));
  return { zoom, cx, cy, dx, dy, roll, blur };
}

/** CSS transform (transform-origin 0 0) that renders a scene plane through the camera. */
export function planeTransform(cam: Camera, parallax = 1): string {
  const v = planeView(cam, parallax);
  // Keep the exact legacy string when no extra camera axes are in use.
  if (v.roll === 0 && v.dx === 0 && v.dy === 0) {
    return `translate(${MID.x}px, ${MID.y}px) scale(${v.zoom}) translate(${-v.cx}px, ${-v.cy}px)`;
  }
  return (
    `translate(${MID.x}px, ${MID.y}px) rotate(${v.roll}deg) translate(${v.dx}px, ${v.dy}px) ` +
    `scale(${v.zoom}) translate(${-v.cx}px, ${-v.cy}px)`
  );
}

/** Where a scene point appears on screen (pin labels and typography to world objects). */
export function projectToScreen(cam: Camera, point: { x: number; y: number }, parallax = 1) {
  const v = planeView(cam, parallax);
  const x = (point.x - v.cx) * v.zoom + v.dx;
  const y = (point.y - v.cy) * v.zoom + v.dy;
  const c = Math.cos(rad(v.roll));
  const s = Math.sin(rad(v.roll));
  return { x: MID.x + x * c - y * s, y: MID.y + x * s + y * c };
}

/** Inverse of projectToScreen: the point on a plane that appears at a given screen position. */
export function unproject(cam: Camera, screen: { x: number; y: number }, parallax = 1) {
  const v = planeView(cam, parallax);
  const c = Math.cos(rad(-v.roll));
  const s = Math.sin(rad(-v.roll));
  const sx = screen.x - MID.x;
  const sy = screen.y - MID.y;
  const x = sx * c - sy * s - v.dx;
  const y = sx * s + sy * c - v.dy;
  return { x: v.cx + x / v.zoom, y: v.cy + y / v.zoom };
}

/**
 * Yaw to give a character on the stage so it stays consistent with an orbiting camera.
 * The rig's yaw is 0 = facing right, 90 = facing camera; orbiting toward its front turns it toward us.
 */
export const viewYaw = (yaw: number, cam: Camera) => yaw + (cam.orbit ?? 0);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Blend two cameras. Zoom is blended in log space so dollies feel even-paced. */
export function mixCamera(a: Camera, b: Camera, t: number): Camera {
  return {
    zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t)),
    cx: lerp(a.cx, b.cx, t),
    cy: lerp(a.cy, b.cy, t),
    angle: lerp(a.angle ?? 0, b.angle ?? 0, t),
    orbit: lerp(a.orbit ?? 0, b.orbit ?? 0, t),
    roll: lerp(a.roll ?? 0, b.roll ?? 0, t),
    focus: lerp(a.focus ?? 1, b.focus ?? 1, t),
    aperture: lerp(a.aperture ?? 0, b.aperture ?? 0, t),
  };
}

export type { Ease };
