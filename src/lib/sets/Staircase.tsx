// Reusable set piece: a steep side-view staircase against a wall (straight flights with landings),
// from the same `Stairs` geometry that drives the climb helper, so feet land exactly on the treads.
// Light comes from the top: each nosing catches a warm edge that grows with height and `light`.
import React from 'react';
import { stairCount, tread, isLanding, type Stairs } from '../rig/climb';
import { DISPLAY_FONT_FAMILY } from '../typography/tokens';
import { ensureDisplayFont } from '../typography/fonts';

ensureDisplayFont();

export type StaircaseProps = {
  stairs: Stairs;
  id: string;
  /** 0–1 strength of the warm light from the top of the stairs. */
  light: number;
  warm: string;
  /** Underside thickness (stringer and landing slabs). */
  thickness?: number;
  /** Top floor: extends the last landing to this x. */
  topFloorTo?: number;
  /** Numbers painted on the wall above landings. `glow` 0–1 per landing. */
  numbers?: Array<{ k: number; text: string; glow: number }>;
  /** Draw a wall handrail along each flight (default false). */
  handrail?: boolean;
};

/** Top-light factor of a height: 0 at the floor, 1 at the top landing. */
const heightFactor = (s: Stairs, y: number) => Math.min(1, Math.max(0, (s.floorY - y) / (stairCount(s) * s.rise)));

export const Staircase: React.FC<StaircaseProps> = ({ stairs: s, id, light, warm, thickness = 70, topFloorTo, numbers = [], handrail = false }) => {
  const n = stairCount(s);
  // Profile: sawtooth along the treads from the floor to the top, then the underside back down.
  const top: string[] = [`${s.x0},${s.floorY}`];
  for (let k = 1; k <= n; k++) {
    const t = tread(s, k);
    const end = k === n && topFloorTo !== undefined ? topFloorTo : t.xFront + t.depth;
    top.push(`${t.xFront},${t.y + s.rise}`, `${t.xFront},${t.y}`, `${end},${t.y}`);
  }
  // Underside: a slab under each landing and a stringer under each flight (parallel to the pitch).
  const under: string[] = [];
  const last = tread(s, n);
  under.push(`${topFloorTo ?? last.xFront + last.depth},${last.y + thickness}`);
  const pitch = s.run / s.rise;
  for (let f = s.flights; f >= 1; f--) {
    const land = tread(s, f * s.perFlight);
    // under the landing, then down the flight's stringer (parallel to the pitch)
    under.push(`${land.xFront},${land.y + thickness}`);
    if (f > 1) {
      const prevLand = tread(s, (f - 1) * s.perFlight);
      const drop = prevLand.y - land.y; // one flight's rise
      under.push(`${land.xFront - drop * pitch},${prevLand.y + thickness}`);
    } else {
      under.push(`${land.xFront - (s.floorY - land.y - thickness) * pitch},${s.floorY}`);
    }
  }
  const body = [...top, ...under].join(' ');

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="1" x2="0.4" y2="0">
          <stop offset="0" stopColor="#111114" />
          <stop offset="1" stopColor="#17171a" />
        </linearGradient>
      </defs>
      <polygon points={body} fill={`url(#${id}-body)`} />
      {/* Riser faces slightly darker than treads; nosing edges catch the top light */}
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const t = tread(s, k);
        const h = heightFactor(s, t.y);
        const warmth = Math.min(1, light * (0.25 + 0.95 * h * h));
        const end = k === n && topFloorTo !== undefined ? topFloorTo : t.xFront + t.depth;
        return (
          <g key={k}>
            <rect x={t.xFront} y={t.y} width={4} height={s.rise} fill="#0b0b0d" />
            <rect x={t.xFront} y={t.y - 1} width={end - t.xFront} height={3} fill="#3c3c42" />
            <rect x={t.xFront} y={t.y - 1} width={end - t.xFront} height={3} fill={warm} opacity={0.05 + 0.85 * warmth} />
            <rect x={t.xFront} y={t.y + 2} width={end - t.xFront} height={8} fill={warm} opacity={0.12 * warmth}
              style={{ filter: 'blur(4px)' }} />
            {isLanding(s, k) && <rect x={t.xFront} y={t.y + 2} width={end - t.xFront} height={thickness - 4} fill="#000" opacity={0.25} />}
          </g>
        );
      })}
      {/* Wall handrail (behind the climber), following each flight's pitch; only when lit */}
      {handrail && Array.from({ length: s.flights }, (_, f) => {
        const a = tread(s, f * s.perFlight + 1);
        const b = tread(s, (f + 1) * s.perFlight);
        const yOff = 230;
        const hf = heightFactor(s, b.y);
        return (
          <g key={f}>
            <line x1={a.xFront + 10} y1={a.y - yOff + s.rise} x2={b.xFront + 6} y2={b.y - yOff + s.rise * 0.2}
              stroke="#1c1c20" strokeWidth={8} strokeLinecap="round" opacity={light * hf} />
            <line x1={a.xFront + 10} y1={a.y - yOff + s.rise - 3} x2={b.xFront + 6} y2={b.y - yOff + s.rise * 0.2 - 3}
              stroke={warm} strokeWidth={2} opacity={0.6 * light * hf} strokeLinecap="round" />
          </g>
        );
      })}
      {/* Landing numbers on the wall */}
      {numbers.map(({ k, text, glow }) => {
        const t = tread(s, k);
        const hf = heightFactor(s, t.y);
        const cx = t.xFront + t.depth - 34;
        return (
          <text key={k} x={cx} y={t.y - 250} textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY}
            fontWeight={600} fontSize={52} letterSpacing="0.06em" fill="#55555b"
            style={{ filter: glow > 0.02 ? `drop-shadow(0 0 ${10 * glow}px ${warm})` : undefined }}>
            <tspan fill={mixHex('#4d4d53', warm, Math.min(1, 0.15 * light * hf + 0.75 * glow))}>{text}</tspan>
          </text>
        );
      })}
    </g>
  );
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

/** Digital wall clock (in-world). `minutes` = minutes since midnight. */
export const WallClock: React.FC<{ cx: number; cy: number; w: number; h: number; minutes: number; glow: number }> = ({
  cx, cy, w, h, minutes, glow,
}) => {
  const m = Math.floor(minutes) % (24 * 60);
  const text = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return (
    <g>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={5} fill="#08080a" />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={2} rx={1} fill="#26262b" />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY}
        fontWeight={600} fontSize={38} letterSpacing="0.08em" fill="#d9dcdf" opacity={0.55 + 0.45 * glow}
        style={{ filter: `drop-shadow(0 0 ${3 + 5 * glow}px rgba(200,210,220,0.6))` }}>
        {text}
      </text>
    </g>
  );
};
