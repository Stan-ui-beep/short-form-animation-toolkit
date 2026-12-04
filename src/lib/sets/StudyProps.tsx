// Reusable desk-scene props for perspective sets: Desk, Chair, DeskLamp, Phone, Paper, Pencil.
// Each returns depth-tagged items (see solid.ts) so the scene can painter-sort them with a figure.
// World units match the rig (≈0.38 cm per unit for the body; small props are slightly enlarged for
// legibility against the thick-limbed character).
import type { Projector, Vec3 } from '../camera/perspective';
import { v3 } from '../rig/rig3d';
import { axesAlong, behind, box, circle3, frameY, hex, hull, lit, rod, tip, type Item, type Lighting, type RGB } from './solid';

export type DeskSpec = { x0: number; x1: number; z0: number; z1: number; top: number; thick: number; leg: number };
export function desk(P: Projector, L: Lighting, d: DeskSpec, color: RGB = hex('#2a2623')): Item[] {
  const out: Item[] = [];
  out.push(...box(P, L, {
    key: 'desk-top', c: [(d.x0 + d.x1) / 2, d.top - d.thick / 2, (d.z0 + d.z1) / 2], size: [d.x1 - d.x0, d.thick, d.z1 - d.z0],
    color, faceColor: { '+y': hex('#3a332d') },
  }));
  const i = d.leg / 2 + 10;
  const legH = d.top - d.thick;
  for (const [x, z] of [[d.x0 + i, d.z0 + i], [d.x1 - i, d.z0 + i], [d.x0 + i, d.z1 - i], [d.x1 - i, d.z1 - i]]) {
    out.push(...box(P, L, { key: `desk-leg${x}${z}`, c: [x, legH / 2, z], size: [d.leg, legH, d.leg], color }));
  }
  return out;
}

export type ChairSpec = { x: number; z: number; seat: number; w: number; d: number; backTop: number };
export function chair(P: Projector, L: Lighting, c: ChairSpec, color: RGB = hex('#232120')): Item[] {
  const out: Item[] = [];
  const t = 10;
  out.push(...box(P, L, { key: 'ch-seat', c: [c.x, c.seat - t / 2, c.z], size: [c.w, t, c.d], color }));
  const lx = c.w / 2 - 7;
  const lz = c.d / 2 - 7;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    out.push(...box(P, L, { key: `ch-leg${sx}${sz}`, c: [c.x + sx * lx, (c.seat - t) / 2, c.z + sz * lz], size: [9, c.seat - t, 9], color }));
  }
  const bz = c.z - c.d / 2 + 5;
  for (const sx of [-1, 1]) {
    out.push(...box(P, L, { key: `ch-post${sx}`, c: [c.x + sx * lx, (c.seat + c.backTop) / 2, bz], size: [9, c.backTop - c.seat, 9], color }));
  }
  out.push(...box(P, L, { key: 'ch-back', c: [c.x, c.backTop - 28, bz], size: [c.w - 4, 52, 8], color }));
  return out;
}

export type LampSpec = { base: Vec3; elbow: Vec3; head: Vec3; aim: Vec3 };
/** Articulated desk lamp. `glow` 0–1 lights the bulb and the shade's opening. */
export function deskLamp(P: Projector, L: Lighting, s: LampSpec, glow: number): Item[] {
  const metal = hex('#3a3633');
  const out: Item[] = [];
  out.push(...box(P, L, { key: 'lamp-base', c: v3.add(s.base, [0, 4, 0]), size: [58, 8, 46], color: metal }));
  const armC = lit(metal, L(s.elbow, null));
  out.push(rod(P, v3.add(s.base, [0, 8, 0]), s.elbow, 7, armC, 'lamp-a1'));
  out.push(rod(P, s.elbow, s.head, 7, armC, 'lamp-a2'));
  // Shade: a cone from the head toward the aim point.
  const axis = v3.norm(v3.sub(s.aim, s.head));
  const ax = axesAlong(axis);
  const rimC = v3.add(s.head, v3.mul(axis, 46));
  const rim = circle3(rimC, ax.ex, ax.ey, 30, 24);
  const back = v3.sub(s.head, v3.mul(axis, 6));
  if ([...rim, back].some((p) => behind(P, p))) return out;
  const shadePts = [...rim, ...circle3(back, ax.ex, ax.ey, 9, 10)].map((p) => P(p));
  const shadeFill = lit(hex('#45403b'), L(v3.sub(s.head, [0, -12, 0]), [0, 1, 0]));
  out.push({ depth: P(s.head).depth, el: <polygon key="lamp-shade" points={hull(shadePts)} fill={shadeFill} /> });
  // Opening (visible when the lens looks into the shade).
  if (v3.dot(axis, v3.sub(P.eye, rimC)) > 0) {
    const g = Math.max(0, glow);
    out.push({
      depth: P(rimC).depth - 1,
      el: <polygon key="lamp-open" points={P.poly(rim)} fill={`rgb(${Math.round(40 + 215 * g)},${Math.round(36 + 190 * g)},${Math.round(32 + 130 * g)})`} />,
    });
  }
  return out;
}

export type FlatSpec = { c: Vec3; rotY: number };

export function paper(P: Projector, L: Lighting, s: FlatSpec, w = 92, d = 128): Item[] {
  return box(P, L, { key: 'paper', c: v3.add(s.c, [0, 0.4, 0]), size: [w, 0.8, d], rotY: s.rotY, color: hex('#ecebe6') });
}

/** Phone: dark slab; screen glow 0–1 (neutral cool-white, no UI). `screenUp` false = face-down. */
export function phone(P: Projector, L: Lighting, c: Vec3, axes: { ex: Vec3; ey: Vec3; ez: Vec3 }, glow: number): Item[] {
  const g = Math.max(0, Math.min(1, glow));
  const screen = hex('#121315');
  const lit = (n: number) => Math.round(18 + (n - 18) * g);
  return box(P, L, {
    key: 'phone', c, size: [44, 6, 88], axes, color: hex('#1b1b1d'),
    faceColor: { '+y': g > 0.01 ? [lit(222), lit(228), lit(236)] : screen },
  }).map((it) => it);
}

/** Pencil from `back` toward `tipPt` (the graphite point). */
export function pencil(P: Projector, L: Lighting, back: Vec3, tipPt: Vec3): Item[] {
  const dir = v3.sub(tipPt, back);
  const len = v3.len(dir);
  const ax = axesAlong(dir);
  const cone = 15;
  const bodyEnd = v3.add(back, v3.mul(ax.ez, len - cone));
  const out: Item[] = [];
  out.push(...box(P, L, { key: 'pen-body', c: v3.mix(back, bodyEnd, 0.5), size: [6, 6, len - cone], axes: ax, color: hex('#b9b2a4') }));
  // Sharpened wood, then the graphite point.
  const woodEnd = v3.add(bodyEnd, v3.mul(ax.ez, cone * 0.62));
  out.push(...tip(P, L, bodyEnd, ax, 3, woodEnd, hex('#d8c3a0'), 'pen-wood').map((i) => ({ ...i, depth: i.depth - 0.2 })));
  out.push(...tip(P, L, woodEnd, ax, 1.15, tipPt, hex('#4a4a4e'), 'pen-lead').map((i) => ({ ...i, depth: i.depth - 0.4 })));
  return out;
}

export { frameY };
