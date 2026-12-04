// Reusable set piece: an elevator with sliding doors, an in-world sign, a floor indicator and an
// (optionally lit) empty car behind the doors; plus a wall call button. Draw inside an <svg> whose
// user space is scene pixels. Red is reserved for the indicator digits and the call button.
import React from 'react';
import { DISPLAY_FONT_FAMILY } from '../typography/tokens';
import { ensureDisplayFont } from '../typography/fonts';
import { PALETTE } from '../video-config';

ensureDisplayFont();

export type ElevatorGeometry = {
  x: number; y: number; w: number; h: number; casing: number;
  sign: { cx: number; cy: number; w: number; h: number };
  indicator: { cx: number; cy: number; w: number; h: number };
};

export type IndicatorState = {
  floor: string;
  dir: 'up' | 'down' | 'none';
  /** 0–1 overall display brightness. */
  level: number;
  /** 0–1 arrow brightness (blinks). */
  arrow: number;
  /** Upward/downward chevron animation phase 0–1 (0 = off). */
  chevrons: number;
};

export type ElevatorProps = {
  geo: ElevatorGeometry;
  id: string;
  /** 0 = closed, 1 = fully open. */
  doorOpen: number;
  /** Sign text and how far it has lit up (0–1, letters light left to right). */
  signText: string;
  signOn: number;
  indicator: IndicatorState;
  /** Brightness of the cold car light (shown only where the doors are open). */
  carLight: number;
  /** Scene x of the room's top light, for the reflection on the door leaves. */
  topLightX: number;
  topLight: number;
};

const STEEL_A = '#1b1c20';
const STEEL_B = '#25262b';

export const Elevator: React.FC<ElevatorProps> = ({ geo, id, doorOpen, signText, signOn, indicator, carLight, topLightX, topLight }) => {
  const { x, y, w, h, casing: c } = geo;
  const leaf = w / 2;
  const slide = leaf * Math.min(1, Math.max(0, doorOpen)) * 0.97;
  const letters = signText.split('');
  const ind = geo.indicator;
  const sg = geo.sign;
  const red = PALETTE.accentRed;
  const reflX = topLightX - x;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={STEEL_A} />
          <stop offset="0.5" stopColor={STEEL_B} />
          <stop offset="1" stopColor={STEEL_A} />
        </linearGradient>
        <linearGradient id={`${id}-car`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef3f7" />
          <stop offset="0.75" stopColor="#c7d0d8" />
          <stop offset="1" stopColor="#9aa5af" />
        </linearGradient>
        <radialGradient id={`${id}-refl`}>
          <stop offset="0" stopColor="#9aa1ab" stopOpacity="1" />
          <stop offset="1" stopColor="#9aa1ab" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-red`}>
          <stop offset="0" stopColor={red} stopOpacity="1" />
          <stop offset="1" stopColor={red} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-opening`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>

      {/* Casing (frame around the opening) */}
      <rect x={x - c} y={y - c} width={w + 2 * c} height={h + c} fill="#0e0e11" />
      <rect x={x - c} y={y - c} width={w + 2 * c} height={3} fill="#2c2c32" />
      <rect x={x - c} y={y - c} width={3} height={h + c} fill="#222227" />

      {/* Car interior: empty, flat, cold-white light */}
      <g clipPath={`url(#${id}-opening)`}>
        <rect x={x} y={y} width={w} height={h} fill="#050506" />
        {doorOpen > 0.001 && (
          <g opacity={carLight}>
            <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-car)`} />
            {/* back-wall panels, handrail and floor of the car */}
            {[0.25, 0.5, 0.75].map((f) => (
              <rect key={f} x={x + w * f - 1} y={y + 20} width={2} height={h - 110} fill="#aeb8c1" />
            ))}
            <rect x={x + 16} y={y + h * 0.56} width={w - 32} height={8} rx={4} fill="#b5bfc8" />
            <rect x={x} y={y + h - 70} width={w} height={70} fill="#8f9aa4" />
            <rect x={x} y={y} width={w} height={16} fill="#ffffff" opacity={0.9} />
          </g>
        )}
        {/* Door leaves */}
        {[0, 1].map((i) => {
          const lx = i === 0 ? x - slide : x + leaf + slide;
          return (
            <g key={i}>
              <rect x={lx} y={y} width={leaf} height={h} fill={`url(#${id}-leaf)`} />
              <rect x={lx + (i === 0 ? leaf - 3 : 0)} y={y} width={3} height={h} fill="#0a0a0c" />
              <rect x={lx + leaf * 0.5 - 1} y={y + 30} width={2} height={h - 60} fill="#2d2e33" opacity={0.45} />
            </g>
          );
        })}
        {/* Soft reflection of the room's top light on the steel */}
        <ellipse cx={x + Math.min(w, Math.max(0, reflX))} cy={y + h * 0.35} rx={w * 0.42} ry={h * 0.45}
          fill={`url(#${id}-refl)`} opacity={0.13 * topLight} />
      </g>

      {/* Sign: OPPORTUNITY lights letter by letter */}
      <rect x={sg.cx - sg.w / 2} y={sg.cy - sg.h / 2} width={sg.w} height={sg.h} fill="#0d0d10" />
      <rect x={sg.cx - sg.w / 2} y={sg.cy - sg.h / 2} width={sg.w} height={2} fill="#26262b" />
      {signOn > 0.001 && (
        <ellipse cx={sg.cx} cy={sg.cy} rx={sg.w * 0.6} ry={sg.h * 1.2} fill="#d8dde2" opacity={0.06 * signOn} />
      )}
      <text x={sg.cx} y={sg.cy + 1} textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY}
        fontWeight={600} fontSize={38} letterSpacing={`${0.22 + 0.06 * (1 - signOn)}em`}>
        {letters.map((ch, i) => {
          const on = Math.min(1, Math.max(0, signOn * (letters.length + 2) - i));
          return (
            <tspan key={i} fill={on > 0 ? '#e9ecef' : '#2a2a2f'} fillOpacity={on > 0 ? 0.25 + 0.75 * on : 1}>{ch}</tspan>
          );
        })}
      </text>

      {/* Floor indicator */}
      <rect x={ind.cx - ind.w / 2} y={ind.cy - ind.h / 2} width={ind.w} height={ind.h} rx={4} fill="#060607" />
      <ellipse cx={ind.cx} cy={ind.cy} rx={ind.w * 0.75} ry={ind.h * 1.3} fill={`url(#${id}-red)`}
        opacity={0.2 * indicator.level} />
      <IndicatorFace ind={ind} state={indicator} />
    </g>
  );
};

const IndicatorFace: React.FC<{ ind: ElevatorGeometry['indicator']; state: IndicatorState }> = ({ ind, state }) => {
  const red = PALETTE.accentRed;
  const hot = '#ff4a45';
  const arrowX = ind.cx + (state.dir === 'none' ? 0 : 34);
  const digitsX = state.dir === 'none' ? ind.cx : ind.cx - 18;
  const a = 11; // arrow half-size
  const up = state.dir === 'up';
  const arrowPts = up
    ? `${arrowX - a},${ind.cy + a * 0.7} ${arrowX + a},${ind.cy + a * 0.7} ${arrowX},${ind.cy - a * 0.9}`
    : `${arrowX - a},${ind.cy - a * 0.7} ${arrowX + a},${ind.cy - a * 0.7} ${arrowX},${ind.cy + a * 0.9}`;
  return (
    <g opacity={state.level}>
      <text x={digitsX} y={ind.cy + 1} textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY}
        fontWeight={600} fontSize={34} letterSpacing="0.06em" fill={hot}
        style={{ filter: `drop-shadow(0 0 6px ${red})` }}>
        {state.floor}
      </text>
      {state.dir !== 'none' && (
        <polygon points={arrowPts} fill={hot} opacity={state.arrow} style={{ filter: `drop-shadow(0 0 5px ${red})` }} />
      )}
      {state.chevrons > 0.001 && state.dir !== 'none' && (
        // Small chevrons travelling in the arrow's direction: the car is moving.
        [0, 1].map((i) => {
          const ph = (state.chevrons + i * 0.5) % 1;
          const dy = (up ? -1 : 1) * (ph * 26 - 13);
          const o = Math.sin(ph * Math.PI);
          const cy = ind.cy + dy;
          const d = up
            ? `M${arrowX + 18},${cy + 4} L${arrowX + 24},${cy - 3} L${arrowX + 30},${cy + 4}`
            : `M${arrowX + 18},${cy - 4} L${arrowX + 24},${cy + 3} L${arrowX + 30},${cy - 4}`;
          return <path key={i} d={d} stroke={hot} strokeWidth={3} fill="none" opacity={o} strokeLinecap="round" />;
        })
      )}
    </g>
  );
};

/** Wall call button: a steel plate with one round button that glows red when lit. */
export const CallButton: React.FC<{ x: number; y: number; r: number; plate: { w: number; h: number }; lit: number; press: number; id: string }> = ({
  x, y, r, plate, lit, press, id,
}) => {
  const red = PALETTE.accentRed;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={red} stopOpacity="1" />
          <stop offset="1" stopColor={red} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={x - plate.w / 2} y={y - plate.h / 2} width={plate.w} height={plate.h} rx={6} fill="#17171b" />
      <rect x={x - plate.w / 2} y={y - plate.h / 2} width={plate.w} height={2} rx={1} fill="#303036" />
      <circle cx={x} cy={y} r={r * 5} fill={`url(#${id}-glow)`} opacity={0.32 * lit} />
      <circle cx={x} cy={y} r={r + 3} fill="#0b0b0d" />
      <circle cx={x} cy={y} r={r * (1 - 0.08 * press)} fill={lit > 0.02 ? '#ff3b36' : '#3a1214'}
        opacity={0.35 + 0.65 * Math.max(lit, 0.0)} style={lit > 0.02 ? { filter: `drop-shadow(0 0 ${4 + 6 * lit}px ${red})` } : undefined} />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#ffffff" opacity={0.25 * lit} />
    </g>
  );
};
