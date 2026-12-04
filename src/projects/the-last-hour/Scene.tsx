// "The Last Hour" — the room, lit and rendered through each shot's perspective camera.
// Ordering: room shell → clock → (chair + everything of the figure below the desk-top plane) →
// desk → things on the desk (+ lamp shadows) → (figure above the plane + held props + lamp), each
// group painter-sorted. Depth of field: every item is blurred by its own depth (thin-lens CoC).
import React from 'react';
import { perspective, type Projector, type Vec3 } from '../../lib/camera';
import { RIG } from '../../lib/rig/rig';
import { v3, type Body3, type Bone } from '../../lib/rig/rig3d';
import { box, circle3, hex, lit, rgb, type Item, type Lighting, type RGB } from '../../lib/sets/solid';
import { chair, desk, deskLamp, paper, pencil, phone } from '../../lib/sets/StudyProps';
import { DigitalClockFace } from '../../lib/sets/DigitalClock';
import { clamp } from '../../lib/anim/keyframes';
import { BULB, CHAIR, CLOCK, DESK, LAMP, PAPER, POOL, ROOM } from './room';
import { cameraAt, clockAt, lightAt } from './timeline';
import { bodyAt, chairOffset, paperRot, pencilAt, phoneAt } from './character';

const W = 1080;
const H = 1920;
type Layered = Item & { layer: number; blurBoost?: number };

// ---------------------------------------------------------------------------------------------
// Lighting
function makeLighting(t: number, phoneC: Vec3 | null, figure = false): Lighting {
  const l = lightAt(t);
  // The white character keeps a higher floor so it stays readable as the room goes dark.
  const amb = figure ? 0.4 + 1.3 * l.amb : 0.2 + 1.25 * l.amb;
  const axis = v3.norm(v3.sub(LAMP.aim, LAMP.head));
  return (pos, n) => {
    const lam = (dir: Vec3) => (n ? Math.max(0, v3.dot(n, dir)) : 0.75);
    const out: RGB = [amb * 0.62, amb * 0.64, amb * 0.7];
    if (l.lamp > 0.001) {
      const d = v3.sub(BULB, pos);
      const dist = v3.len(d);
      const dir = v3.mul(d, 1 / dist);
      const cosA = -v3.dot(dir, axis);
      const spot = clamp((cosA - Math.cos((58 * Math.PI) / 180)) / (Math.cos((22 * Math.PI) / 180) - Math.cos((58 * Math.PI) / 180)), 0, 1);
      // The desk top blocks the lamp from everything under it.
      const under = pos[2] > DESK.z0 - 60 ? 1 - 0.94 * clamp((DESK.top - pos[1]) / 12, 0, 1) : 1; // graded
      const k = l.lamp * 1.35 * under * lam(dir) * (0.12 + 0.88 * spot) / (1 + (dist / 240) ** 2);
      out[0] += k * 1.0; out[1] += k * 0.8; out[2] += k * 0.56;
    }
    if (l.red > 0.001) {
      const d = v3.sub(CLOCK.c, pos);
      const dist = v3.len(d);
      const k = l.red * 1.15 * lam(v3.mul(d, 1 / dist)) / (1 + (dist / 380) ** 2);
      out[0] += k * 1.0; out[1] += k * 0.1; out[2] += k * 0.08;
    }
    if (l.phone > 0.001 && phoneC) {
      const d = v3.sub(phoneC, pos);
      const dist = Math.max(10, v3.len(d));
      const k = l.phone * 0.85 * lam(v3.mul(d, 1 / dist)) / (1 + (dist / 85) ** 2);
      out[0] += k * 0.86; out[1] += k * 0.9; out[2] += k * 0.98;
    }
    return out;
  };
}

// ---------------------------------------------------------------------------------------------
// Figure, split at the desk-top plane so the desk hides exactly what is below and behind it.
const FIG = hex('#f4f4f2');
function splitAt(a: Vec3, b: Vec3, y: number): Array<[Vec3, Vec3, boolean]> {
  const below = (p: Vec3) => p[1] < y;
  if (below(a) === below(b)) return [[a, b, below(a)]];
  const u = (y - a[1]) / (b[1] - a[1]);
  const m = v3.mix(a, b, u);
  return [[a, m, below(a)], [m, b, below(b)]];
}

function figureItems(P: Projector, L: Lighting, body: Body3, red: number): Layered[] {
  const out: Layered[] = [];
  const torsoDepth = P(v3.mix(body.pelvis, body.neck, 0.5)).depth;
  // Mostly neutral white (the character stays clean); 25 % of the light's colour comes through.
  const tone = (c: RGB): RGB => {
    const lum = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    return [lum * 0.75 + c[0] * 0.25, lum * 0.75 + c[1] * 0.25, lum * 0.75 + c[2] * 0.25];
  };
  const shade = (p: Vec3, far: number) => {
    const c = tone(L(p, null));
    const under = p[2] > DESK.z0 - 90 ? 1 - 0.5 * clamp((DESK.top - p[1]) / 16, 0, 1) : 1; // graded: no pops
    const k = (1 - 0.2 * far) * under;
    return lit(FIG, [c[0] * k, c[1] * k, c[2] * k]);
  };
  const seg = (a: Vec3, b: Vec3, w: number, color: string, key: string) => {
    for (const [i, [p, q, below]] of splitAt(a, b, DESK.top).entries()) {
      const pa = P(p);
      const pb = P(q);
      out.push({
        layer: below ? 2 : 4,
        depth: P(v3.mix(p, q, 0.5)).depth,
        el: <line key={`${key}${i}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={color} strokeWidth={w * (pa.s + pb.s) / 2} strokeLinecap="round" />,
      });
    }
  };
  const bone = (bn: Bone, key: string) => {
    const mid = v3.mix(bn.a, bn.c, 0.5);
    // Limbs on the far side of the body are a little darker (graded, so nothing pops as he moves).
    const far = clamp((P(mid).depth - torsoDepth) / 20, 0, 1);
    seg(bn.a, bn.b, RIG.limb, shade(v3.mix(bn.a, bn.b, 0.5), far), `${key}u`);
    seg(bn.b, bn.c, RIG.limb, shade(v3.mix(bn.b, bn.c, 0.5), far), `${key}l`);
  };
  bone(body.lLeg, 'll');
  bone(body.rLeg, 'rl');
  seg(body.pelvis, body.neck, RIG.torsoW, shade(v3.mix(body.pelvis, body.neck, 0.65), 0), 'torso');
  bone(body.lArm, 'la');
  bone(body.rArm, 'ra');
  const h = P(body.head);
  const hc = tone(L(body.head, null));
  const right = P.basis.right;
  const up = P.basis.up;
  const hx = 0.5 + 0.22 * v3.dot(body.headDir, right);
  const hy = 0.42 - 0.18 * v3.dot(body.headDir, up);
  // Red rim on the side of the head that faces the clock.
  const toClock = v3.norm(v3.sub(CLOCK.c, body.head));
  const rx = 0.5 + 0.45 * v3.dot(toClock, right);
  const ry = 0.5 - 0.45 * v3.dot(toClock, up);
  out.push({
    layer: 4,
    depth: h.depth - 2,
    el: (
      <g key="head">
        <defs>
          <radialGradient id="lh-head" cx={hx} cy={hy} r="0.78">
            <stop offset="0%" stopColor={lit(FIG, hc)} />
            <stop offset="62%" stopColor={lit(FIG, hc)} />
            <stop offset="100%" stopColor={lit(FIG, [hc[0] * 0.72, hc[1] * 0.72, hc[2] * 0.72])} />
          </radialGradient>
          <radialGradient id="lh-rim" cx={rx} cy={ry} r="0.62">
            <stop offset="0%" stopColor="#ff2a22" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#ff2a22" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={h.x} cy={h.y} r={RIG.headR * h.s} fill="url(#lh-head)" />
        {red > 0.01 && <circle cx={h.x} cy={h.y} r={RIG.headR * h.s} fill="url(#lh-rim)" opacity={clamp(red, 0, 1.3)} style={{ mixBlendMode: 'screen' }} />}
      </g>
    ),
  });
  return out;
}

/** Lamp-cast shadows of the arms, torso and pencil on the desk top (projected from the bulb). */
function deskShadows(P: Projector, body: Body3, pen: { back: Vec3; tip: Vec3 } | null, strength: number, soft = 3, penOnly = false): Layered[] {
  if (strength < 0.01) return [];
  const y = DESK.top + 0.9;
  const proj = (p: Vec3): Vec3 | null => {
    if (p[1] >= BULB[1] - 1) return null;
    const k = (y - BULB[1]) / (p[1] - BULB[1]);
    return v3.add(BULB, v3.mul(v3.sub(p, BULB), k));
  };
  const lines: Array<[Vec3, Vec3, number]> = [];
  const add = (a: Vec3, b: Vec3, w: number) => {
    if (a[1] < DESK.top || b[1] < DESK.top) return;
    const pa = proj(a);
    const pb = proj(b);
    if (pa && pb) lines.push([pa, pb, w * ((a[1] + b[1]) / 2 - y > 0 ? 1 + ((a[1] + b[1]) / 2 - y) / 300 : 1)]);
  };
  for (const bn of penOnly ? [] : [body.lArm, body.rArm]) {
    add(bn.a, bn.b, RIG.limb);
    add(bn.b, bn.c, RIG.limb);
  }
  if (pen) add(pen.tip, pen.back, penOnly ? 7 : 5);
  const inDesk = (p: Vec3) => p[0] > DESK.x0 && p[0] < DESK.x1 && p[2] > DESK.z0 && p[2] < DESK.z1;
  const clipPts = P.poly([[DESK.x0, y, DESK.z0], [DESK.x1, y, DESK.z0], [DESK.x1, y, DESK.z1], [DESK.x0, y, DESK.z1]]);
  const els = lines.filter(([a, b]) => inDesk(a) || inDesk(b)).map(([a, b, w], i) => {
    if (penOnly) {
      // True-perspective quad on the desk plane (a close camera makes a projected stroke width wrong).
      const d = v3.norm(v3.sub(b, a));
      const side = v3.mul(v3.norm([-d[2], 0, d[0]]), w / 2);
      return <polygon key={`sh${i}`} points={P.polyClip([v3.add(a, v3.mul(side, 0.12)), v3.add(b, side), v3.sub(b, side), v3.sub(a, v3.mul(side, 0.12))])} fill="#000" />;
    }
    const pa = P(a);
    const pb = P(b);
    return <line key={`sh${i}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="#000" strokeWidth={w * (pa.s + pb.s) / 2} strokeLinecap="round" />;
  });
  return [{
    layer: 3, depth: -1e6 + 1,
    blurBoost: soft,
    el: (
      <g key="desk-shadows" opacity={(penOnly ? 0.85 : 0.55) * strength}>
        <defs><clipPath id="lh-deskclip"><polygon points={clipPts} /></clipPath></defs>
        <g clipPath="url(#lh-deskclip)">{els}</g>
      </g>
    ),
  }];
}

// ---------------------------------------------------------------------------------------------

export const LastHourScene: React.FC<{ t: number }> = ({ t }) => {
  const { cam, focusPoint, shot } = cameraAt(t);
  const P = perspective(cam);
  const body = bodyAt(t);
  const ph = phoneAt(t, body);
  const lights = lightAt(t);
  const L = makeLighting(t, lights.phone > 0 ? ph.c : null);
  const LF = makeLighting(t, lights.phone > 0 ? ph.c : null, true);
  const clock = clockAt(t);
  const pen = pencilAt(t, body);
  const penHeld = t >= 13.55;
  const items: Layered[] = [];

  // Room shell (only faces that look at the lens).
  const shell = (key: string, pts: Vec3[], n: Vec3, base: string) => {
    const c = v3.mul(pts.reduce((a, b) => v3.add(a, b), [0, 0, 0] as Vec3), 1 / pts.length);
    if (v3.dot(n, v3.sub(P.eye, c)) <= 0) return;
    // Large planes: shade at the point nearest the action, not the centroid.
    const sp: Vec3 = [clamp(0, Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))), clamp(300, Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))), clamp(300, Math.min(...pts.map((p) => p[2])), Math.max(...pts.map((p) => p[2])))];
    items.push({ layer: 0, depth: 1e6 - items.length, el: <polygon key={key} points={P.polyClip(pts)} fill={lit(hex(base), L(sp, n))} /> });
  };
  const { x0, x1, ceiling: cy, depth: zd } = ROOM;
  shell('wall', [[x0, 0, 0], [x1, 0, 0], [x1, cy, 0], [x0, cy, 0]], [0, 0, 1], '#1e1d21');
  shell('floor', [[x0, 0, 0], [x1, 0, 0], [x1, 0, zd], [x0, 0, zd]], [0, 1, 0], '#141316');
  shell('ceil', [[x0, cy, 0], [x1, cy, 0], [x1, cy, zd], [x0, cy, zd]], [0, -1, 0], '#141316');
  shell('wallL', [[x0, 0, 0], [x0, cy, 0], [x0, cy, zd], [x0, 0, zd]], [1, 0, 0], '#1a191d');
  shell('wallR', [[x1, 0, 0], [x1, cy, 0], [x1, cy, zd], [x1, 0, zd]], [-1, 0, 0], '#1a191d');

  // Red spill on the wall around the clock, and the clock housing + face.
  const wallSpill = circle3([CLOCK.c[0], CLOCK.c[1] - 20, 0.5], [1, 0, 0], [0, 1, 0], 560, 40);
  items.push({
    layer: 0, depth: 1e5, el: (
      <g key="spill">
        <defs>
          <radialGradient id="lh-spill" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#ff1f1a" stopOpacity={0.55} />
            <stop offset="45%" stopColor="#c4161c" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#c4161c" stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={P.polyClip(wallSpill)} fill="url(#lh-spill)" opacity={clamp(clock.red, 0, 1.4)} style={{ mixBlendMode: 'screen' }} />
      </g>
    ),
  });
  const hw = CLOCK.housing;
  items.push(...box(P, L, { key: 'clk', c: [CLOCK.c[0], CLOCK.c[1], hw.d / 2], size: [hw.w, hw.h, hw.d], color: hex('#111113'), faceColor: { '+z': hex('#0b0b0c') } })
    .map((i) => ({ ...i, layer: 1 })));
  const faceZ = hw.d + 0.5;
  const fs = P([CLOCK.c[0], CLOCK.c[1], faceZ]).s;
  items.push({
    layer: 1, depth: P([CLOCK.c[0], CLOCK.c[1], faceZ]).depth - 1, el: (
      <DigitalClockFace key="face" id="lh-clock" state={clock} pxPerUnit={fs}
        map={(u, v) => P([CLOCK.c[0] + u, CLOCK.c[1] - v, faceZ])} />
    ),
  });

  // Chair + desk.
  const co = chairOffset(t);
  if (shot.name !== '4B') items.push(...chair(P, L, { ...CHAIR, z: CHAIR.z + co }).map((i) => ({ ...i, layer: 2 })));
  items.push(...desk(P, L, DESK).map((i) => ({ ...i, layer: 3, depth: i.depth + 1e5 })));

  // Lamp pool on the desk top (additive warm light).
  const pool = circle3([POOL.c[0], DESK.top + 0.5, POOL.c[2]], [1, 0, 0], [0, 0, 1], POOL.r, 36);
  items.push({
    layer: 3, depth: -1e6 + 3, el: (
      <g key="pool">
        <defs>
          <radialGradient id="lh-pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#ffd9a0" stopOpacity={0.55} />
            <stop offset="55%" stopColor="#e9a860" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#e9a860" stopOpacity={0} />
          </radialGradient>
        </defs>
        <polygon points={P.polyClip(pool)} fill="url(#lh-pool)" opacity={lights.lamp} style={{ mixBlendMode: 'screen' }} />
      </g>
    ),
  });
  // The paper is white like him: it keeps the same readable floor in the dark ending.
  // Mostly neutral (it reads as blank white paper, not pink), like the figure tone.
  const paperL: Lighting = (pp, n) => {
    const c = LF(pp, n);
    const lum = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    return c.map((v) => (lum * 0.7 + v * 0.3) * 1.45) as RGB;
  };
  items.push(...paper(P, paperL, { c: PAPER.c, rotY: paperRot(t) }, PAPER.w, PAPER.d).map((i) => ({ ...i, layer: 3, depth: -1e6 + 2 })));
  // In the pencil close-up the lamp shadow is the depth cue for the gap: darker and sharper there.
  const macro = shot.name === '5B';
  items.push(...deskShadows(P, body, penHeld ? pen : null, macro ? Math.min(1, lights.lamp * 2.2) : lights.lamp, macro ? 0.5 : 3, macro));
  const phoneItems = phone(P, L, ph.c, ph.axes, t < 8.3 ? lights.phone : 0);
  const phoneOnDesk = t < 5.3 || t >= 8.3;
  items.push(...phoneItems.map((i) => ({ ...i, layer: phoneOnDesk ? 3 : 4, depth: phoneOnDesk ? i.depth - 1e6 + 10 : i.depth })));
  items.push(...pencil(P, L, pen.back, pen.tip).map((i) => ({ ...i, layer: penHeld ? 4 : 3, depth: penHeld ? i.depth : i.depth - 1e6 + 10 })));
  items.push(...deskLamp(P, L, LAMP, lights.lamp).map((i) => ({ ...i, layer: 4 })));
  // The figure (not drawn in the POV shot: the lens is his eyes).
  if (shot.name !== '4B') items.push(...figureItems(P, LF, body, clock.red));

  // Painter sort, then group consecutive items with the same blur.
  items.sort((a, b) => a.layer - b.layer || b.depth - a.depth);
  const fd = Math.max(1, v3.dot(v3.sub(focusPoint, P.eye), P.basis.forward));
  const coc = (depth: number) => (depth > 9e4 || depth < -9e4 ? null : shot.aperture * cam.focal * Math.abs(1 / Math.max(1, depth) - 1 / fd));
  const wallDepth = P(CLOCK.c).depth;
  const groups: Array<{ blur: number; els: React.ReactNode[] }> = [];
  for (const it of items) {
    const raw = coc(it.depth) ?? (it.layer <= 1 ? coc(wallDepth)! : coc(P(PAPER.c).depth)!);
    const b = Math.round(Math.min(26, raw + (it.blurBoost ?? 0)) * 2) / 2;
    const g = groups[groups.length - 1];
    if (g && g.blur === b) g.els.push(it.el);
    else groups.push({ blur: b, els: [it.el] });
  }

  // Screen-space atmosphere: red haze around the clock, a faint warm cone under the lamp.
  const cp = P(CLOCK.c);
  const bulb = P(BULB);
  const poolP = P(POOL.c);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
      <rect width={W} height={H} fill="#060607" />
      {groups.map((g, i) => (
        <g key={i} style={g.blur > 0.25 ? { filter: `blur(${g.blur}px)` } : undefined}>{g.els}</g>
      ))}
      <defs>
        <radialGradient id="lh-haze" cx={cp.x / W} cy={cp.y / H} r="0.75" gradientUnits="objectBoundingBox">
          <stop offset="0%" stopColor="#ff2018" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#ff2018" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="lh-cone" x1={bulb.x} y1={bulb.y} x2={poolP.x} y2={poolP.y} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd8a0" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#ffd8a0" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#lh-haze)" opacity={clamp(clock.red, 0, 1.4) * 0.8} style={{ mixBlendMode: 'screen' }} />
      {lights.lamp > 0.01 && (
        <polygon points={`${bulb.x},${bulb.y} ${P([POOL.c[0] - POOL.r * 0.8, DESK.top, POOL.c[2]]).x},${poolP.y} ${P([POOL.c[0] + POOL.r * 0.8, DESK.top, POOL.c[2]]).x},${poolP.y}`}
          fill="url(#lh-cone)" opacity={lights.lamp} style={{ mixBlendMode: 'screen', filter: 'blur(18px)' }} />
      )}
    </svg>
  );
};

export { rgb };
