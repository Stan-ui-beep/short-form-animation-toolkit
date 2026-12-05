import React from 'react';
import {AbsoluteFill} from 'remotion';

// 2.5D dolly camera (cinematography skill): each layer sits at a relative distance D from the
// camera, where the subject plane is D = 1. Moving the camera forward by `dolly` (in units of the
// subject distance) scales a layer by D / (D - dolly), so near layers grow faster than far ones —
// parallax, not a flat zoom. A lateral/vertical camera offset shifts each layer by offset / D.

export interface CameraState {
  dolly: number; // 0 = wide; 1/6 makes the subject plane 1.2x
  offset: {x: number; y: number}; // world px at the subject plane
}

export const layerTransform = (cam: CameraState, D: number, width: number, height: number) => {
  const k = D / (D - cam.dolly);
  const tx = -cam.offset.x / D;
  const ty = -cam.offset.y / D;
  return {
    transform: `scale(${k.toFixed(5)}) translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px)`,
    transformOrigin: `${width / 2}px ${height / 2}px`,
    k,
  };
};

/** Maps a world point on a layer at distance D to screen coordinates. */
export const toScreen = (cam: CameraState, D: number, p: {x: number; y: number}, width: number, height: number) => {
  const k = D / (D - cam.dolly);
  return {
    x: width / 2 + k * (p.x - width / 2 - cam.offset.x / D),
    y: height / 2 + k * (p.y - height / 2 - cam.offset.y / D),
  };
};

export const DepthLayer: React.FC<{
  cam: CameraState;
  D: number;
  width: number;
  height: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({cam, D, width, height, style, children}) => {
  const {transform, transformOrigin} = layerTransform(cam, D, width, height);
  return <AbsoluteFill style={{transform, transformOrigin, ...style}}>{children}</AbsoluteFill>;
};
