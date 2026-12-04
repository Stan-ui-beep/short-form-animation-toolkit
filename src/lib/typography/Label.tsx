// OBJECT LABEL — short text tied to an object, character or action by a thin connector.
// The connector draws out from the anchor, then the text slides in from the line's end.
// Pass SCREEN coordinates (use projectToScreen() for anchors that live in the camera's world).
import React from 'react';
import { ensureDisplayFont } from './fonts';
import { DISPLAY_FONT_FAMILY, GRAPHIC, TIMING, TYPE } from './tokens';
import { enter, exit } from './reveal';

ensureDisplayFont();

export type LabelProps = {
  /** Use "\n" for a deliberate 2-line break (max 2 lines, ~16 characters per line). */
  text: string;
  time: number;
  start: number;
  end?: number;
  /** Point on the object the label refers to. */
  anchor: { x: number; y: number };
  /** Where the connector ends and the text begins. */
  to: { x: number; y: number };
  /** Optional elbow: the line goes anchor → elbow → to. */
  elbow?: { x: number; y: number };
  marker?: 'dot' | 'tick' | 'none';
  accent?: boolean;
  size?: number;
  /** 'subtle': the connector at 60 % opacity and soft-grey text, for a quiet hint (default 'standard'). */
  tone?: 'standard' | 'subtle';
};

export const Label: React.FC<LabelProps> = ({ text, time, start, end, anchor, to, elbow, marker = 'dot', accent = false, size = TYPE.label.size, tone = 'standard' }) => {
  const line = enter(time, start, TIMING.labelLine);
  const txt = enter(time, start + TIMING.labelLine * 0.8, TIMING.labelText);
  const out = exit(time, end, TIMING.out);
  if (line <= 0 || out <= 0) return null;

  const pts = elbow ? [anchor, elbow, to] : [anchor, to];
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = segs.reduce((a, b) => a + b, 0);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
  const textOnRight = to.x >= (elbow ?? anchor).x;
  const color = accent ? GRAPHIC.accent : GRAPHIC.line;
  const lineOpacity = tone === 'subtle' ? 0.6 : 1;
  const textColor = accent ? GRAPHIC.accent : tone === 'subtle' ? '#a9a9ac' : TYPE.label.color;
  const slide = (1 - txt) * 14 * (textOnRight ? -1 : 1);

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out, pointerEvents: 'none' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }} opacity={lineOpacity}>
        <path d={d} fill="none" stroke={color} strokeWidth={GRAPHIC.lineWidth} strokeDasharray={total}
          strokeDashoffset={total * (1 - line)} />
        {marker === 'dot' && <circle cx={anchor.x} cy={anchor.y} r={(GRAPHIC.marker / 2) * line} fill={accent ? GRAPHIC.accent : '#e8e8e6'} />}
        {marker === 'tick' && (
          <line x1={anchor.x} y1={anchor.y - 9 * line} x2={anchor.x} y2={anchor.y + 9 * line} stroke={color} strokeWidth={GRAPHIC.lineWidth} />
        )}
      </svg>
      <div style={{ position: 'absolute', left: textOnRight ? to.x + 14 : undefined, right: textOnRight ? undefined : `calc(100% - ${to.x - 14}px)`,
        top: to.y, transform: `translate(${slide}px, -50%)`, opacity: txt, fontFamily: DISPLAY_FONT_FAMILY,
        fontWeight: TYPE.label.weight, fontSize: Math.max(size, TYPE.minSize), lineHeight: TYPE.label.lineHeight,
        letterSpacing: `${TYPE.label.tracking}em`, textTransform: 'uppercase', whiteSpace: 'pre', textAlign: textOnRight ? 'left' : 'right',
        color: textColor, textShadow: GRAPHIC.halo }}>
        {text}
      </div>
    </div>
  );
};
