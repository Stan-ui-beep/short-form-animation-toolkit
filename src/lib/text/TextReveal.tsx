// Restrained final-message reveal: fade + small rise, then hold. Screen space (outside the camera).
import React from 'react';
import { interpolate, Easing } from 'remotion';
import { FONT_FAMILY, PALETTE } from '../video-config';

export type TextRevealProps = {
  text: string;
  /** Current time in seconds, reveal start and fade duration in seconds. */
  time: number;
  start: number;
  fade: number;
  /** Centre line of the text block in screen pixels. */
  centerY: number;
  left: number;
  right: number;
  fontSize?: number;
  rise?: number;
};

export const TextReveal: React.FC<TextRevealProps> = ({
  text, time, start, fade, centerY, left, right, fontSize = 64, rise = 12,
}) => {
  const p = interpolate(time, [start, start + fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        right,
        top: centerY - fontSize,
        height: fontSize * 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: p,
        transform: `translateY(${(1 - p) * rise}px)`,
        fontFamily: FONT_FAMILY,
        fontWeight: 600,
        fontSize,
        letterSpacing: '-0.01em',
        color: PALETTE.text,
        textShadow: '0 2px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};
