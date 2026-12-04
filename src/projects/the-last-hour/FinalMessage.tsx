// Final message: YOU CAN’T GET / TIME BACK. — Inter SemiBold, two lines, left-aligned at the safe
// margin, in the empty dark floor area of the static wide (6A), clear of him, the paper and the
// clock (checked by scripts/checks/the-last-hour.mjs). A pure 0.6 s fade, no movement.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { ensureMessageFont, MESSAGE_FONT_FAMILY } from '../../lib/typography';
import { SAFE_AREA } from '../../lib/video-config';
import cues from './cues.json';

ensureMessageFont();

export const MESSAGE = { lines: ['YOU CAN’T GET', 'TIME BACK.'], size: 64, lineH: 1.22, top: 1318, color: '#e9e9e7' } as const;

export const FinalMessage: React.FC<{ t: number }> = ({ t }) => {
  const p = interpolate(t, [cues.message.in, cues.message.in + cues.message.fade], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin),
  });
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: SAFE_AREA.left, top: MESSAGE.top, fontFamily: MESSAGE_FONT_FAMILY, fontWeight: 600,
      fontSize: MESSAGE.size, lineHeight: MESSAGE.lineH, letterSpacing: '0.04em', whiteSpace: 'pre', color: MESSAGE.color, opacity: p,
      textShadow: '0 2px 22px rgba(0,0,0,0.9)' }}>
      {MESSAGE.lines.map((l) => <div key={l}>{l}</div>)}
    </div>
  );
};
