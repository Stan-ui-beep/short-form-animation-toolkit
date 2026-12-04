// Final message: STOP WAITING. / START CLIMBING. — Inter SemiBold 72 px, left-aligned at the safe
// margin, line by line (fade + 12 px rise), held through the last frame. Screen space.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { ensureMessageFont, MESSAGE_FONT_FAMILY } from '../../lib/typography';
import { SAFE_AREA } from '../../lib/video-config';
import cues from './cues.json';

ensureMessageFont();

export const MESSAGE_LINES = [
  { text: 'STOP WAITING.', color: '#c9c9c7', start: cues.message.line1 },
  { text: 'START CLIMBING.', color: '#f4f4f2', start: cues.message.line2 },
] as const;
const SIZE = 72;
const LINE_H = 1.25;
/** Top of the text block (the band is y ≈ 1150–1290). */
export const MESSAGE_TOP = 1130;

export const FinalMessage: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', left: SAFE_AREA.left, top: MESSAGE_TOP, fontFamily: MESSAGE_FONT_FAMILY, fontWeight: 600,
    fontSize: SIZE, lineHeight: LINE_H, letterSpacing: '0.04em', whiteSpace: 'pre' }}>
    {MESSAGE_LINES.map((l) => {
      const p = interpolate(t, [l.start, l.start + cues.message.fade], [0, 1], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
      });
      return (
        <div key={l.text} style={{ color: l.color, opacity: p, transform: `translateY(${(1 - p) * 12}px)`,
          textShadow: '0 2px 22px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.7)' }}>
          {l.text}
        </div>
      );
    })}
  </div>
);
