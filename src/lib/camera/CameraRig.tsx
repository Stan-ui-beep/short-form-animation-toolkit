// 2.5D camera layer: every plane of a scene shares one camera but moves by its own parallax factor.
// parallax 1 = the stage the characters stand on; > 1 = nearer the lens (moves more); < 1 = farther.
// Camera math lives in camera.ts; shot framing in shots.ts; shot lists in sequence.ts.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { planeTransform, planeView, type Camera } from './camera';

export type { Camera } from './camera';
export { projectToScreen } from './camera';

export const CameraLayer: React.FC<{
  camera: Camera;
  parallax?: number;
  /** Depth used only for depth of field (rack focus between elements on one plane). Default: parallax. */
  focusDepth?: number;
  children: React.ReactNode;
}> = ({ camera, parallax = 1, focusDepth, children }) => {
  const { blur } = planeView(camera, parallax, focusDepth ?? parallax);
  return (
    <AbsoluteFill
      style={{
        transformOrigin: '0 0',
        transform: planeTransform(camera, parallax),
        // Depth of field (rack focus). Skipped entirely when sharp, so legacy scenes render unchanged.
        ...(blur > 0.05 ? { filter: `blur(${blur.toFixed(2)}px)` } : {}),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Black overlay for 'dip' transitions from cameraAt(). Render above the scene, below the final message. */
export const DipOverlay: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity > 0.001 ? <AbsoluteFill style={{ background: '#000', opacity }} /> : null;
