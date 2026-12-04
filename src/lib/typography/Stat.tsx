// STATISTICS & INDICATORS — numbers that animate when the story event happens.
// Only for values the story establishes (YEAR 01, DAY 30) or the user supplied with a source.
import React from 'react';
import { Easing, interpolate } from 'remotion';
import { ensureDisplayFont } from './fonts';
import { DISPLAY_FONT_FAMILY, GRAPHIC, TIMING, TYPE } from './tokens';
import { enter, exit } from './reveal';

ensureDisplayFont();

const valueStyle = (size: number, accent: boolean): React.CSSProperties => ({
  fontFamily: DISPLAY_FONT_FAMILY, fontWeight: TYPE.statValue.weight, fontSize: Math.max(size, TYPE.minSize),
  letterSpacing: `${TYPE.statValue.tracking}em`, fontVariantNumeric: 'tabular-nums', lineHeight: 1,
  color: accent ? GRAPHIC.accent : TYPE.statValue.color, textShadow: GRAPHIC.halo,
});
const captionStyle: React.CSSProperties = {
  fontFamily: DISPLAY_FONT_FAMILY, fontWeight: TYPE.statCaption.weight, fontSize: TYPE.statCaption.size,
  letterSpacing: `${TYPE.statCaption.tracking}em`, textTransform: 'uppercase', color: TYPE.statCaption.color,
  textShadow: GRAPHIC.halo, whiteSpace: 'nowrap',
};

/** Counts from `from` to `to` between countStart and countEnd (the story event), ease-out. */
export function countValue(time: number, from: number, to: number, countStart: number, countEnd: number) {
  return interpolate(time, [countStart, countEnd], [from, to], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
}

export const formatters = {
  integer: (n: number) => Math.round(n).toLocaleString('en-US'),
  currency: (n: number) => `$${Math.round(n).toLocaleString('en-US')}`,
  percent: (n: number) => `${Math.round(n)}%`,
  padded: (digits: number) => (n: number) => String(Math.round(n)).padStart(digits, '0'),
};

export type StatProps = {
  time: number;
  start: number;
  end?: number;
  from: number;
  to: number;
  countStart: number;
  countEnd: number;
  format: (n: number) => string;
  /** Static text before/after the number, e.g. "YEAR " or " COMPLETE". */
  prefix?: string;
  suffix?: string;
  caption?: string;
  x: number;
  y: number;
  align?: 'left' | 'center' | 'right';
  size?: number;
  accent?: boolean;
};

export const Stat: React.FC<StatProps> = (p) => {
  const inP = enter(p.time, p.start, TIMING.labelText);
  const o = Math.min(inP, exit(p.time, p.end, TIMING.out));
  if (o <= 0) return null;
  const value = p.format(countValue(p.time, p.from, p.to, p.countStart, p.countEnd));
  const translate = p.align === 'center' ? '-50%' : p.align === 'right' ? '-100%' : '0';
  const alignItems = p.align === 'center' ? 'center' : p.align === 'right' ? 'flex-end' : 'flex-start';
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(${translate}, ${(1 - inP) * 10}px)`, opacity: o,
      display: 'flex', flexDirection: 'column', alignItems, gap: 12 }}>
      <div style={{ ...valueStyle(p.size ?? TYPE.statValue.size, !!p.accent), whiteSpace: 'nowrap' }}>
        {p.prefix && <span style={{ fontSize: '0.5em', letterSpacing: '0.2em', color: TYPE.statCaption.color, marginRight: '0.3em' }}>{p.prefix}</span>}
        {value}
        {p.suffix && <span style={{ fontSize: '0.5em', letterSpacing: '0.2em', color: TYPE.statCaption.color, marginLeft: '0.45em' }}>{p.suffix}</span>}
      </div>
      {p.caption && <div style={captionStyle}>{p.caption}</div>}
    </div>
  );
};

export type ProgressBarProps = {
  time: number;
  start: number;
  end?: number;
  /** Progress 0–1 at this moment (drive it from the story timeline). */
  progress: number;
  x: number;
  y: number;
  width: number;
  caption?: string;
  showPercent?: boolean;
  accent?: boolean;
};

export const ProgressBar: React.FC<ProgressBarProps> = (p) => {
  const inP = enter(p.time, p.start, TIMING.labelLine);
  const o = Math.min(inP, exit(p.time, p.end, TIMING.out));
  if (o <= 0) return null;
  const pct = Math.max(0, Math.min(1, p.progress));
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.width, opacity: o }}>
      {(p.caption || p.showPercent) && (
        <div style={{ ...captionStyle, display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span>{p.caption}</span>
          {p.showPercent && <span style={{ fontVariantNumeric: 'tabular-nums', color: TYPE.title.color }}>{Math.round(pct * 100)}%</span>}
        </div>
      )}
      <div style={{ position: 'relative', height: 6, width: p.width * inP, background: 'rgba(140,140,144,0.35)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct * 100}%`, background: p.accent ? GRAPHIC.accent : '#e8e8e6' }} />
      </div>
    </div>
  );
};
