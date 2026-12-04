// 2.5D camera: every layer shares one camera (zoom + focus point) but moves by its own parallax
// factor. parallax 1 = the main stage plane; > 1 = closer to the lens (moves more); < 1 = farther.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { VIDEO } from '../video-config';

export type Camera = { zoom: number; cx: number; cy: number };

export const CameraLayer: React.FC<{ camera: Camera; parallax?: number; children: React.ReactNode }> = ({
  camera,
  parallax = 1,
  children,
}) => {
  const midX = VIDEO.width / 2;
  const midY = VIDEO.height / 2;
  const zoom = 1 + (camera.zoom - 1) * parallax;
  const cx = midX + (camera.cx - midX) * parallax;
  const cy = midY + (camera.cy - midY) * parallax;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: '0 0',
        transform: `translate(${midX}px, ${midY}px) scale(${zoom}) translate(${-cx}px, ${-cy}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Where a scene point appears on screen for a given camera (use to pin screen-space labels to world objects). */
export function projectToScreen(camera: Camera, point: { x: number; y: number }, parallax = 1) {
  const midX = VIDEO.width / 2;
  const midY = VIDEO.height / 2;
  const zoom = 1 + (camera.zoom - 1) * parallax;
  const cx = midX + (camera.cx - midX) * parallax;
  const cy = midY + (camera.cy - midY) * parallax;
  return { x: midX + (point.x - cx) * zoom, y: midY + (point.y - cy) * zoom };
}
