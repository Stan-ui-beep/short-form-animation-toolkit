// Seven-segment digital countdown clock (MM:SS), drawn in its own flat 2-D space and mapped to the
// screen point by point (`map`), so it can hang on a wall in true perspective (keystone and all).
// Reusable: activation flicker, per-segment brightness, a time-lapse roll smear and a dead state with
// barely visible "ghost" segments. Local units: u right, v down, centred on the display.
import React from 'react';
import { random } from 'remotion';

export type ClockMap = (u: number, v: number) => { x: number; y: number };

export const CLOCK_FACE = { w: 520, h: 196, digitW: 78, digitH: 138, thick: 17, slant: 0.07 } as const;

const SEGS = 'abcdefg';
const DIGITS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};

/** Polygon (local units) of one segment of a digit whose top-left is (x, y). */
function segment(seg: string, x: number, y: number): Array<[number, number]> {
  const { digitW: w, digitH: h, thick: t } = CLOCK_FACE;
  const g = 3; // gap between segments
  const hBar = (y0: number): Array<[number, number]> => [
    [x + g, y0], [x + g + t / 2, y0 - t / 2], [x + w - g - t / 2, y0 - t / 2], [x + w - g, y0], [x + w - g - t / 2, y0 + t / 2], [x + g + t / 2, y0 + t / 2],
  ];
  const vBar = (x0: number, y0: number, y1: number): Array<[number, number]> => [
    [x0, y0 + g], [x0 + t / 2, y0 + g + t / 2], [x0 + t / 2, y1 - g - t / 2], [x0, y1 - g], [x0 - t / 2, y1 - g - t / 2], [x0 - t / 2, y0 + g + t / 2],
  ];
  const m = y + h / 2;
  switch (seg) {
    case 'a': return hBar(y);
    case 'g': return hBar(m);
    case 'd': return hBar(y + h);
    case 'f': return vBar(x, y, m);
    case 'e': return vBar(x, m, y + h);
    case 'b': return vBar(x + w, y, m);
    default: return vBar(x + w, m, y + h); // c
  }
}

/** Left edges of the four digits and the colon centre (local units). */
const LAYOUT = (() => {
  const { digitW: w } = CLOCK_FACE;
  const gap = 24;
  const colon = 46;
  const total = 4 * w + 2 * gap + colon;
  const x0 = -total / 2;
  return { digits: [x0, x0 + w + gap, x0 + 2 * w + gap + colon, x0 + 3 * w + 2 * gap + colon], colonX: 0 };
})();

export type ClockState = {
  /** Four characters, e.g. "6000"; a digit may be blank (' '). */
  digits: string;
  /** Overall brightness of lit segments 0–1.6 (above 1 = flash). */
  lit: number;
  /** Activation flicker 0–1: segments switch on unevenly while < 1. */
  activation: number;
  /** Vertical smear on the digits during a time-lapse roll, 0–1. */
  rollSmear: number;
  /** Colon brightness 0–1. */
  colon: number;
};

const pts = (map: ClockMap, poly: Array<[number, number]>) =>
  poly.map(([u, v]) => {
    const p = map(u - v * CLOCK_FACE.slant, v);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

/**
 * The display face (glass, ghost segments, lit segments with glow). `pxPerUnit` is the approximate
 * screen scale, for the glow blur. Housing is drawn by the scene (it is a 3-D box).
 */
export const DigitalClockFace: React.FC<{
  map: ClockMap; state: ClockState; pxPerUnit: number; color?: string; ghost?: string; id: string; glowBlur?: number;
}> = ({ map, state, pxPerUnit, color = '#ff2b2b', ghost = '#2b0c0d', id, glowBlur = 1 }) => {
  const { digitH: h } = CLOCK_FACE;
  const y = -h / 2;
  const lit: React.ReactNode[] = [];
  const off: React.ReactNode[] = [];
  LAYOUT.digits.forEach((x, di) => {
    const ch = state.digits[di] ?? ' ';
    const on = DIGITS[ch] ?? '';
    for (const s of SEGS) {
      const poly = segment(s, x, y);
      off.push(<polygon key={`o${di}${s}`} points={pts(map, poly)} fill={ghost} />);
      if (!on.includes(s)) continue;
      // Activation: each segment has its own switch-on time and a couple of flickers.
      let k = 1;
      if (state.activation < 1) {
        const r0 = random(`${id}-seg-${di}-${s}`);
        const on0 = 0.15 + 0.65 * r0;
        const a = state.activation;
        const fl = Math.floor(a * 40 + r0 * 13) % 3 === 0 ? 0.25 : 1;
        k = a < on0 ? (a > on0 - 0.25 && fl > 0.5 ? 0.55 : 0.04) : fl > 0.5 || a > 0.85 ? 1 : 0.45;
      }
      if (k <= 0.01) continue;
      const smear = state.rollSmear;
      if (smear > 0) {
        for (let j = 1; j <= 3; j++) {
          const dv = j * 14 * smear;
          lit.push(<polygon key={`s${di}${s}${j}`} points={pts(map, poly.map(([u, v]) => [u, v - dv]))} fill={color}
            opacity={(0.35 / j) * k} />);
        }
      }
      lit.push(<polygon key={`l${di}${s}`} points={pts(map, poly)} fill={color} opacity={k} />);
    }
  });
  const colon = [-28, 28].map((dv, i) => {
    const r = CLOCK_FACE.thick * 0.55;
    const poly: Array<[number, number]> = Array.from({ length: 8 }, (_, j) => {
      const a = (j / 8) * Math.PI * 2;
      return [LAYOUT.colonX + Math.cos(a) * r, dv + Math.sin(a) * r];
    });
    return { i, poly };
  });
  const L = Math.min(1, state.lit);
  const flash = Math.max(0, state.lit - 1);
  return (
    <g>
      <g>{off}{colon.map((c) => <polygon key={`co${c.i}`} points={pts(map, c.poly)} fill={ghost} />)}</g>
      {L > 0.005 && (
        <>
          <g opacity={Math.min(1, 0.85 * L + flash)} style={{ filter: `blur(${(10 * pxPerUnit * glowBlur).toFixed(2)}px)` }}>
            {lit}
            {state.colon > 0 && colon.map((c) => <polygon key={`cg${c.i}`} points={pts(map, c.poly)} fill={color} opacity={state.colon} />)}
          </g>
          <g opacity={L}>
            {lit}
            {state.colon > 0 && colon.map((c) => <polygon key={`cl${c.i}`} points={pts(map, c.poly)} fill={color} opacity={state.colon} />)}
          </g>
          {flash > 0 && (
            <g opacity={flash} style={{ mixBlendMode: 'screen' }}>
              {lit}
            </g>
          )}
        </>
      )}
    </g>
  );
};
