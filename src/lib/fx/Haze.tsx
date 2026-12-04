// Seeded atmospheric dust motes. Deterministic: positions depend only on the seed and the time.
import React, { useMemo } from 'react';
import { random } from 'remotion';

export type HazeProps = {
  seed: string;
  count: number;
  /** Region in scene pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  time: number;
  /** Overall opacity multiplier (0–1). */
  intensity: number;
  color?: string;
  /** Optional brightness boost per mote based on its position (e.g. inside a light beam). */
  lightAt?: (x: number, y: number) => number;
};

export const Haze: React.FC<HazeProps> = ({ seed, count, x, y, w, h, time, intensity, color = '#ffffff', lightAt }) => {
  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: random(`${seed}-x-${i}`),
        y0: random(`${seed}-y-${i}`),
        r: 1.5 + random(`${seed}-r-${i}`) * 3.5,
        vx: (random(`${seed}-vx-${i}`) - 0.5) * 10,
        vy: -2 - random(`${seed}-vy-${i}`) * 8,
        a: 0.25 + random(`${seed}-a-${i}`) * 0.75,
        ph: random(`${seed}-p-${i}`) * Math.PI * 2,
      })),
    [seed, count],
  );
  if (intensity <= 0.001) return null;
  return (
    <g>
      {motes.map((m, i) => {
        const px = x + ((m.x0 * w + m.vx * time + 8 * Math.sin(time * 0.7 + m.ph)) % w + w) % w;
        const py = y + ((m.y0 * h + m.vy * time) % h + h) % h;
        const boost = lightAt ? lightAt(px, py) : 1;
        const op = intensity * m.a * boost * (0.6 + 0.4 * Math.sin(time * 1.3 + m.ph));
        if (op <= 0.003) return null;
        return <circle key={i} cx={px} cy={py} r={m.r} fill={color} opacity={op} style={{ filter: 'blur(1.2px)' }} />;
      })}
    </g>
  );
};
