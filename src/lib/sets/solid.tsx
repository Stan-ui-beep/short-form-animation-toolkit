// Minimal solid geometry for perspective sets: lit boxes, discs, tapered tips and convex hulls,
// returned as depth-tagged SVG polygons so a scene can painter-sort them with the 3-D figure.
import React from 'react';
import type { Projector, Vec3 } from '../camera/perspective';
import { v3 } from '../rig/rig3d';

export type RGB = [number, number, number];
/** Light arriving at a surface point with a normal (null = unoriented, e.g. a limb). Multiplier per channel. */
export type Lighting = (pos: Vec3, n: Vec3 | null) => RGB;
export type Item = { depth: number; el: React.ReactNode };

export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgb = (c: RGB) => `rgb(${c.map((x) => Math.round(Math.max(0, Math.min(255, x)))).join(',')})`;
/** True when a point is at or behind the lens's near plane (its projection is meaningless). */
export const behind = (P: Projector, p: Vec3, near = 3) => v3.dot(v3.sub(p, P.eye), P.basis.forward) < near;

export const lit = (base: RGB, m: RGB): string => rgb([base[0] * m[0], base[1] * m[1], base[2] * m[2]]);

/** Point on a box-local frame rotated about Y by `rotY` degrees. */
export function frameY(rotY: number) {
  const r = (rotY * Math.PI) / 180;
  const ex: Vec3 = [Math.cos(r), 0, -Math.sin(r)];
  const ez: Vec3 = [Math.sin(r), 0, Math.cos(r)];
  const ey: Vec3 = [0, 1, 0];
  return { ex, ey, ez };
}

export type BoxSpec = {
  c: Vec3; size: Vec3; rotY?: number; color: RGB;
  /** Explicit unit axes (overrides rotY), e.g. for a held pencil. */
  axes?: { ex: Vec3; ey: Vec3; ez: Vec3 };
  /** Per-face colour override by face name (+x, -x, +y, -y, +z, -z). */
  faceColor?: Partial<Record<string, RGB>>;
  key: string;
  stroke?: string;
};

/** Visible faces of a box, lit per face. */
export function box(P: Projector, L: Lighting, b: BoxSpec): Item[] {
  const { ex, ey, ez } = b.axes ?? frameY(b.rotY ?? 0);
  const h = b.size.map((s) => s / 2) as Vec3;
  const faces: Array<[string, Vec3, number, Vec3, number, Vec3, number]> = [
    ['+x', ex, h[0], ey, h[1], ez, h[2]], ['-x', v3.mul(ex, -1), h[0], ey, h[1], ez, h[2]],
    ['+y', ey, h[1], ex, h[0], ez, h[2]], ['-y', v3.mul(ey, -1), h[1], ex, h[0], ez, h[2]],
    ['+z', ez, h[2], ex, h[0], ey, h[1]], ['-z', v3.mul(ez, -1), h[2], ex, h[0], ey, h[1]],
  ];
  const out: Item[] = [];
  for (const [name, n, hn, a, ha, bb, hb] of faces) {
    const fc = v3.add(b.c, v3.mul(n, hn));
    if (v3.dot(n, v3.sub(P.eye, fc)) <= 0) continue;
    const corners: Vec3[] = [
      v3.add(fc, v3.add(v3.mul(a, ha), v3.mul(bb, hb))), v3.add(fc, v3.add(v3.mul(a, -ha), v3.mul(bb, hb))),
      v3.add(fc, v3.add(v3.mul(a, -ha), v3.mul(bb, -hb))), v3.add(fc, v3.add(v3.mul(a, ha), v3.mul(bb, -hb))),
    ];
    // Faces crossing the lens plane are clipped (not dropped), so a close camera never makes them pop.
    const nBehind = corners.filter((p) => behind(P, p)).length;
    if (nBehind === 4) continue;
    const base = b.faceColor?.[name] ?? b.color;
    const fill = lit(base, L(fc, n));
    out.push({
      depth: P(fc).depth,
      el: <polygon key={`${b.key}${name}`} points={nBehind ? P.polyClip(corners) : P.poly(corners)} fill={fill} stroke={b.stroke ?? fill} strokeWidth={0.6} strokeLinejoin="round" />,
    });
  }
  return out;
}

/** Points of a circle of radius r in the plane spanned by unit vectors a, b around c. */
export const circle3 = (c: Vec3, a: Vec3, b: Vec3, r: number, n = 28): Vec3[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return v3.add(c, v3.add(v3.mul(a, Math.cos(t) * r), v3.mul(b, Math.sin(t) * r)));
  });

/** 2-D convex hull (monotone chain) of projected points, as an SVG points string. */
export function hull(pts: Array<{ x: number; y: number }>): string {
  const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: typeof p = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: typeof p = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)].map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
}

/** A thick rod (lamp arm, chair post) as a round-capped line with perspective width. */
export function rod(P: Projector, a: Vec3, b: Vec3, width: number, color: string, key: string): Item {
  if (behind(P, a) || behind(P, b)) return { depth: 0, el: null };
  const pa = P(a);
  const pb = P(b);
  return {
    depth: P(v3.mix(a, b, 0.5)).depth,
    el: <line key={key} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={color} strokeWidth={width * (pa.s + pb.s) / 2} strokeLinecap="round" />,
  };
}

/** Orthonormal axes with ez along `dir` (ey as close to world up as possible). */
export function axesAlong(dir: Vec3): { ex: Vec3; ey: Vec3; ez: Vec3 } {
  const ez = v3.norm(dir);
  let ex = v3.cross([0, 1, 0], ez);
  if (v3.len(ex) < 1e-4) ex = [1, 0, 0];
  ex = v3.norm(ex);
  const ey = v3.cross(ez, ex);
  return { ex, ey, ez };
}

/** A pyramid tip from a square base (centre c, axes ex/ey, half-size h) to apex. */
export function tip(P: Projector, L: Lighting, c: Vec3, ax: { ex: Vec3; ey: Vec3 }, h: number, apex: Vec3, color: RGB, key: string): Item[] {
  const q: Vec3[] = [
    v3.add(c, v3.add(v3.mul(ax.ex, h), v3.mul(ax.ey, h))), v3.add(c, v3.add(v3.mul(ax.ex, -h), v3.mul(ax.ey, h))),
    v3.add(c, v3.add(v3.mul(ax.ex, -h), v3.mul(ax.ey, -h))), v3.add(c, v3.add(v3.mul(ax.ex, h), v3.mul(ax.ey, -h))),
  ];
  const out: Item[] = [];
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    const n = v3.norm(v3.cross(v3.sub(b, a), v3.sub(apex, a)));
    const fc = v3.mul(v3.add(v3.add(a, b), apex), 1 / 3);
    const nn = v3.dot(n, v3.sub(fc, c)) < 0 ? v3.mul(n, -1) : n;
    if (v3.dot(nn, v3.sub(P.eye, fc)) <= 0 || behind(P, a) || behind(P, b) || behind(P, apex)) continue;
    const fill = lit(color, L(fc, nn));
    out.push({ depth: P(fc).depth, el: <polygon key={`${key}${i}`} points={P.poly([a, b, apex])} fill={fill} stroke={fill} strokeWidth={0.5} /> });
  }
  return out;
}
