// True-perspective (pinhole) camera for set pieces built as simple 3D boxes, for shots the 2.5D
// plane camera cannot frame (e.g. looking down a stairwell). World axes: X right (the side-view x),
// Y up (height), Z out of the back wall toward the viewer. Screen: 1080×1920, y down.
// Characters are NEVER perspective-warped: draw them as billboards at `project(point)` scaled by `.s`.
import { VIDEO } from '../video-config';

export type Vec3 = [number, number, number];
export type Projected = { x: number; y: number; s: number; depth: number };
export type PerspectiveCamera = { position: Vec3; target: Vec3; focal: number; centre?: { x: number; y: number } };

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};

export type Projector = {
  (p: Vec3): Projected;
  /** Lens position (world). */
  eye: Vec3;
  /** Unit vectors of the view: screen right, screen up, forward (away from the lens). */
  basis: { right: Vec3; up: Vec3; forward: Vec3 };
  /** SVG points string for a polygon of 3D points. */
  poly: (pts: Vec3[]) => string;
  /** Like poly, but clipped to the near plane first (for large planes that pass behind the lens). */
  polyClip: (pts: Vec3[], near?: number) => string;
  /** SVG matrix() placing a small flat item (text, panel) lying in a plane spanned by `ax` and `ay`. */
  planeMatrix: (origin: Vec3, ax: Vec3, ay: Vec3) => string;
};

export function perspective(cam: PerspectiveCamera): Projector {
  const forward = norm(sub(cam.target, cam.position));
  const right = norm(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const c = cam.centre ?? { x: VIDEO.width / 2, y: VIDEO.height / 2 };
  const project = ((p: Vec3): Projected => {
    const d = sub(p, cam.position);
    const z = Math.max(1, dot(d, forward));
    const s = cam.focal / z;
    return { x: c.x + dot(d, right) * s, y: c.y - dot(d, up) * s, s, depth: z };
  }) as Projector;
  project.eye = cam.position;
  project.basis = { right, up, forward };
  project.poly = (pts) => pts.map((p) => {
    const q = project(p);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  }).join(' ');
  project.polyClip = (pts, near = 4) => {
    const dz = (p: Vec3) => dot(sub(p, cam.position), forward) - near;
    const out: Vec3[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const da = dz(a);
      const db = dz(b);
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) {
        const u = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
      }
    }
    return out.length >= 3 ? project.poly(out) : '';
  };
  project.planeMatrix = (o, ax, ay) => {
    // Local linearisation over a short span: good for items much smaller than their distance.
    const k = 20;
    const p0 = project(o);
    const px = project([o[0] + ax[0] * k, o[1] + ax[1] * k, o[2] + ax[2] * k]);
    const py = project([o[0] + ay[0] * k, o[1] + ay[1] * k, o[2] + ay[2] * k]);
    const f = (v: number) => v.toFixed(4);
    return `matrix(${f((px.x - p0.x) / k)},${f((px.y - p0.y) / k)},${f((py.x - p0.x) / k)},${f((py.y - p0.y) / k)},${p0.x.toFixed(1)},${p0.y.toFixed(1)})`;
  };
  return project;
}

/** Rig yaw (0 = facing screen-right, 90 = facing the lens, −90 = facing away) for a world direction. */
export function billboardYaw(project: Projector, dir: Vec3): number {
  const x = dot(dir, project.basis.right);
  const away = dot(dir, project.basis.forward);
  return (-Math.atan2(away, x) * 180) / Math.PI;
}
