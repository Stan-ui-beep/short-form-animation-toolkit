// TITLE — short uppercase heading for a character, situation, concept or stage.
// Enters by tracking in (letters settle from wide spacing) while fading up; optional thin rule.
import React from 'react';
import { ensureDisplayFont } from './fonts';
import { DISPLAY_FONT_FAMILY, GRAPHIC, TIMING, TYPE } from './tokens';
import { enter, exit } from './reveal';

ensureDisplayFont();

export type TitleProps = {
  text: string;
  time: number;
  start: number;
  /** Omit to hold to the last frame. */
  end?: number;
  /** Screen position of the text's anchor point. */
  x: number;
  y: number;
  align?: 'left' | 'center' | 'right';
  size?: number;
  accent?: boolean;
  /** Short rule before the text (left-aligned) — a quiet structural cue. */
  rule?: boolean;
};

export const Title: React.FC<TitleProps> = ({ text, time, start, end, x, y, align = 'left', size = TYPE.title.size, accent = false, rule = false }) => {
  const p = enter(time, start, TIMING.titleIn);
  const o = Math.min(p, exit(time, end, TIMING.out));
  if (o <= 0) return null;
  const tracking = TYPE.title.tracking + (1 - p) * 0.25; // em: 0.45 → 0.20
  const translate = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${translate}, -50%)`, opacity: o,
      display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
      {rule && <div style={{ width: 44 * p, height: GRAPHIC.lineWidth, background: accent ? GRAPHIC.accent : GRAPHIC.line }} />}
      <div style={{ fontFamily: DISPLAY_FONT_FAMILY, fontWeight: TYPE.title.weight, fontSize: Math.max(size, TYPE.minSize),
        letterSpacing: `${tracking}em`, marginRight: `-${tracking}em`, textTransform: 'uppercase',
        color: accent ? GRAPHIC.accent : TYPE.title.color, textShadow: GRAPHIC.halo }}>
        {text}
      </div>
    </div>
  );
};
