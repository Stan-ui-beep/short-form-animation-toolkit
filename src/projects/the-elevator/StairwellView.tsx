// Shot 6A (15–18 s): EWS, high angle, looking down the stairwell from above the lobby side.
// The 2.5D side-view set cannot be framed tall enough for the approved composition (him at the top,
// a dark mid-band for the message, the elevator far below), so this shot views the SAME set
// geometry (stairs, landings, top floor, elevator) as simple 3D boxes through a true-perspective
// camera. The character is a billboard: never perspective-warped, same rig and proportions.
import React from 'react';
import { perspective, billboardYaw, type Vec3 } from '../../lib/camera';
import { solveFigure, type Pose, type Stage } from '../../lib/rig/rig';
import { StickFigure } from '../../lib/rig/StickFigure';
import { tread, stairCount, isLanding } from '../../lib/rig/climb';
import { DISPLAY_FONT_FAMILY } from '../../lib/typography';
import { ease, clamp, mix, pulse } from '../../lib/anim/keyframes';
import { mixHex } from '../../lib/sets/Staircase';
import { Haze } from '../../lib/fx/Haze';
import { PALETTE, VIDEO } from '../../lib/video-config';
import { ELEVATOR, FLOOR_Y, STAIRS, TOP_FLOOR } from './layout';
import { CUES, indicatorAt } from './timeline';
import { LOOK, WARM } from './style';

const W = VIDEO.width;
const H = VIDEO.height;
const STAIR_W = 220; // stair width (Z)
const TOP_H = (FLOOR_Y - tread(STAIRS, stairCount(STAIRS)).y); // 1200
const END_X = 2460; // end wall of the top floor, with the gold doorway
const TOP_DEPTH = 640;
const OPEN = { z0: 170, z1: 420, h: 520 };
const CAR_DEPTH = 360;
const hOf = (ySide: number) => FLOOR_Y - ySide;

/** Camera found by a constraint search for the approved composition (see storyboard 6A). */
const CAM = { position: [-898, 2480, 1247] as Vec3, target: [2322, 377, -347] as Vec3, focal: 1743 };

// ---------- His walk into the light (plants 15.55, 16.10 … = cues.walkPlants) ----------
const STEP_T = 0.55;
const X0 = tread(STAIRS, 24).xFront + 0.55 * STAIRS.run + 80;
const SPEED = 136;
const heroXZ = (t: number): [number, number] => {
  const dt = Math.max(0, t - CUES.shots['6A']);
  return [X0 + SPEED * dt, mix(110, 295, ease.inOutSine(clamp(dt / 1.6, 0, 1)))];
};
const LOCAL: Stage = { wallBaseY: 0, depthRangeY: 0, scaleAtWall: 1, scaleAtFront: 1 };

function walkPose(t: number, yaw: number): Pose {
  // Left leg forward-most at 15.55, right at 16.10, … (contact on each plant time).
  const ph = Math.PI / 2 + (Math.PI * (t - CUES.walkPlants[0])) / STEP_T;
  const sw = Math.sin(ph);
  const c = Math.cos(ph);
  return {
    x: 0, depth: 0, yaw, twist: 0, torso: 5, head: -3, // eyes on the light: head steady, never turned back
    lShoulder: 6 - 20 * sw, lElbow: 18, rShoulder: -6 + 20 * sw, rElbow: 18,
    lHip: 3 + 20 * sw, lKnee: 3 + 32 * Math.max(0, c), rHip: -3 - 20 * sw, rKnee: 3 + 32 * Math.max(0, -c),
    lIK: 0, lHandX: 0, lHandY: 0, rIK: 0, rHandX: 0, rHandY: 0,
    silhouette: 0.9 * ease.inOutSine(clamp((t - 16.0) / 1.4, 0, 1)),
  };
}

export const StairwellView: React.FC<{ t: number }> = ({ t }) => {
  const pull = ease.inOutSine(clamp((t - CUES.shots['6A']) / 3, 0, 1));
  const P = perspective({ ...CAM, focal: CAM.focal * (1 - 0.05 * pull) });
  const ind = indicatorAt(t);
  const doorOpen = ease.inOut(clamp((t - CUES.doors[0]) / (CUES.doors[1] - CUES.doors[0]), 0, 1));
  const car = clamp((t - CUES.doors[0] + 0.05) / 0.3, 0, 1);
  const ding = pulse(t, CUES.ding - 0.02, CUES.ding + 0.04, CUES.ding + 0.7);

  // ---- set faces ----
  const E = ELEVATOR;
  const eh = E.h; // opening height
  const faces: React.ReactNode[] = [];

  // Car interior (seen through the opening): cold, flat, empty.
  const carFaces: Array<[Vec3[], string]> = [
    [[[E.x, 0, -CAR_DEPTH], [E.x + E.w, 0, -CAR_DEPTH], [E.x + E.w, eh, -CAR_DEPTH], [E.x, eh, -CAR_DEPTH]], '#dfe6ec'],
    [[[E.x, 0, 0], [E.x + E.w, 0, 0], [E.x + E.w, 0, -CAR_DEPTH], [E.x, 0, -CAR_DEPTH]], '#9aa5af'],
    [[[E.x + E.w, 0, 0], [E.x + E.w, eh, 0], [E.x + E.w, eh, -CAR_DEPTH], [E.x + E.w, 0, -CAR_DEPTH]], '#c4ccd4'],
    [[[E.x, eh, 0], [E.x + E.w, eh, 0], [E.x + E.w, eh, -CAR_DEPTH], [E.x, eh, -CAR_DEPTH]], '#f6f9fb'],
  ];
  carFaces.forEach(([pts, fill], i) => faces.push(<polygon key={`car${i}`} points={P.poly(pts)} fill="#050506" />));
  carFaces.forEach(([pts, fill], i) =>
    faces.push(<polygon key={`carl${i}`} points={P.poly(pts)} fill={fill} opacity={0.95 * car} />));
  // Details that make it read as an elevator car (and as empty): ceiling light, back handrail, door sill.
  faces.push(<polygon key="carLight" fill="#ffffff" opacity={car}
    points={P.poly([[E.x + 70, eh - 1, -50], [E.x + E.w - 70, eh - 1, -50], [E.x + E.w - 70, eh - 1, -CAR_DEPTH + 60], [E.x + 70, eh - 1, -CAR_DEPTH + 60]])} />);
  faces.push(<polygon key="carRail" fill="#7f8a94" opacity={car}
    points={P.poly([[E.x + 26, 300, -CAR_DEPTH + 2], [E.x + E.w - 26, 300, -CAR_DEPTH + 2], [E.x + E.w - 26, 314, -CAR_DEPTH + 2], [E.x + 26, 314, -CAR_DEPTH + 2]])} />);
  faces.push(<polygon key="carSill" fill="#6c757e" opacity={car}
    points={P.poly([[E.x, 1, 0], [E.x + E.w, 1, 0], [E.x + E.w, 1, -22], [E.x, 1, -22]])} />);

  // Lobby floor, with the car's cold light spilling out once the doors open.
  faces.push(<polygon key="floor" points={P.poly([[-1400, 0, 0], [2600, 0, 0], [2600, 0, 2400], [-1400, 0, 2400]])} fill="#09090a" />);
  faces.push(<polygon key="pool" points={P.poly([[E.x + 10, 0, 0], [E.x + E.w - 10, 0, 0], [E.x + E.w + 140, 0, 560], [E.x - 140, 0, 560]])}
    fill="url(#sw-cold)" opacity={0.7 * car} />);

  // Back wall with the elevator opening (even-odd hole), warm near the top, black below.
  const wallOuter = P.poly([[-1400, 0, 0], [END_X, 0, 0], [END_X, 2600, 0], [-1400, 2600, 0]]);
  const hole = P.poly([[E.x, 0, 0], [E.x + E.w, 0, 0], [E.x + E.w, eh, 0], [E.x, eh, 0]]);
  faces.push(<path key="wall" d={`M${wallOuter} Z M${hole} Z`} fillRule="evenodd" fill="url(#sw-wall)" />);
  // Door casing, sliding leaves, sign and indicator.
  const cas = E.casing;
  faces.push(<path key="casing" fillRule="evenodd" fill="#141417"
    d={`M${P.poly([[E.x - cas, 0, 1], [E.x + E.w + cas, 0, 1], [E.x + E.w + cas, eh + cas, 1], [E.x - cas, eh + cas, 1]])} Z M${hole} Z`} />);
  const slide = (E.w / 2) * 0.97 * doorOpen;
  const leafL: Vec3[] = [[E.x, 0, 2], [E.x + E.w / 2 - slide, 0, 2], [E.x + E.w / 2 - slide, eh, 2], [E.x, eh, 2]];
  const leafR: Vec3[] = [[E.x + E.w / 2 + slide, 0, 2], [E.x + E.w, 0, 2], [E.x + E.w, eh, 2], [E.x + E.w / 2 + slide, eh, 2]];
  if (E.w / 2 - slide > 1) {
    faces.push(<polygon key="leafL" points={P.poly(leafL)} fill="#1e1f23" />);
    faces.push(<polygon key="leafR" points={P.poly(leafR)} fill="#22232780" />);
  }
  // Indicator: enlarged in this distant plate (mounted over the casing top, below the sign) so the G
  // stays legible on a phone; it flashes on the ding and keeps a faint red glow after.
  const indY = hOf(E.indicator.cy) + 6;
  const flash = Math.max(ding, t >= CUES.ding ? 0.35 : 0);
  faces.push(<polygon key="indPanel" fill="#060607"
    points={P.poly([[E.indicator.cx - 115, indY - 40, 2], [E.indicator.cx + 115, indY - 40, 2], [E.indicator.cx + 115, indY + 40, 2], [E.indicator.cx - 115, indY + 40, 2]])} />);
  faces.push(
    <g key="ind" transform={P.planeMatrix([E.indicator.cx, indY, 3], [1, 0, 0], [0, -1, 0])} opacity={ind.level}>
      <circle r={150} fill="url(#sw-red)" opacity={0.2 + 0.7 * flash} />
      <text textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY} fontWeight={600} fontSize={82}
        fill="#ff5a52" style={{ filter: `drop-shadow(0 0 ${8 + 10 * flash}px ${PALETTE.accentRed})` }}>{ind.floor}</text>
    </g>,
  );
  const signY = hOf(E.sign.cy);
  faces.push(
    <g key="sign" transform={P.planeMatrix([E.sign.cx, signY, 3], [1, 0, 0], [0, -1, 0])}>
      <text textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY} fontWeight={600} fontSize={38}
        letterSpacing="0.22em" fill="#e9ecef" opacity={0.75}>OPPORTUNITY</text>
    </g>,
  );

  // Top floor slab and the end wall with the gold doorway.
  faces.push(<polygon key="topFloor" points={P.poly([[TOP_FLOOR.x0, TOP_H, 0], [END_X, TOP_H, 0], [END_X, TOP_H, TOP_DEPTH], [TOP_FLOOR.x0, TOP_H, TOP_DEPTH]])}
    fill="url(#sw-topfloor)" />);
  faces.push(<polygon key="topEdge" points={P.poly([[TOP_FLOOR.x0, TOP_H, TOP_DEPTH], [END_X, TOP_H, TOP_DEPTH], [END_X, TOP_H - 70, TOP_DEPTH], [TOP_FLOOR.x0, TOP_H - 70, TOP_DEPTH]])}
    fill="#17130e" />);
  faces.push(<path key="endWall" fillRule="evenodd" fill="#1d1710"
    d={`M${P.poly([[END_X, TOP_H, 0], [END_X, TOP_H, TOP_DEPTH], [END_X, TOP_H + 1100, TOP_DEPTH], [END_X, TOP_H + 1100, 0]])} Z M${P.poly([[END_X, TOP_H, OPEN.z0], [END_X, TOP_H, OPEN.z1], [END_X, TOP_H + OPEN.h, OPEN.z1], [END_X, TOP_H + OPEN.h, OPEN.z0]])} Z`} />);
  faces.push(<polygon key="doorway" points={P.poly([[END_X, TOP_H, OPEN.z0], [END_X, TOP_H, OPEN.z1], [END_X, TOP_H + OPEN.h, OPEN.z1], [END_X, TOP_H + OPEN.h, OPEN.z0]])}
    fill="url(#sw-doorway)" />);

  // Stairs: far (top) to near (bottom). Tread tops and risers warm with height; the open side last.
  const n = stairCount(STAIRS);
  for (let k = n; k >= 1; k--) {
    const tr = tread(STAIRS, k);
    const h = hOf(tr.y);
    const x1 = k === n ? TOP_FLOOR.x0 + 1 : tr.xFront + tr.depth;
    const w = Math.pow(h / TOP_H, 3);
    faces.push(<polygon key={`t${k}`} points={P.poly([[tr.xFront, h, 0], [x1, h, 0], [x1, h, STAIR_W], [tr.xFront, h, STAIR_W]])}
      fill={mixHex('#131315', '#d9ac6c', 0.9 * w)} />);
    faces.push(<polygon key={`r${k}`} points={P.poly([[tr.xFront, h - STAIRS.rise, 0], [tr.xFront, h, 0], [tr.xFront, h, STAIR_W], [tr.xFront, h - STAIRS.rise, STAIR_W]])}
      fill={mixHex('#0b0b0d', '#7a5a33', 0.8 * w)} />);
    faces.push(<polyline key={`n${k}`} points={P.poly([[tr.xFront, h, 0], [tr.xFront, h, STAIR_W]])} stroke={WARM}
      strokeWidth={1.6} opacity={0.08 + 0.8 * w} fill="none" />);
    if (isLanding(STAIRS, k) && k < n) {
      // Landing number painted on the back wall.
      faces.push(
        <g key={`num${k}`} transform={P.planeMatrix([tr.xFront + 60, h + 300, 2], [1, 0, 0], [0, -1, 0])}>
          <text textAnchor="middle" dominantBaseline="central" fontFamily={DISPLAY_FONT_FAMILY} fontWeight={600} fontSize={64}
            fill={mixHex('#3a3a3f', WARM, 0.75 * w)}>{`0${k / 6 + 1}`}</text>
        </g>,
      );
    }
  }
  // Open side of the stair (vertical plane Z = STAIR_W): sawtooth profile down to a stringer.
  const side: Vec3[] = [[STAIRS.x0, 0, STAIR_W]];
  for (let k = 1; k <= n; k++) {
    const tr = tread(STAIRS, k);
    const h = hOf(tr.y);
    side.push([tr.xFront, h - STAIRS.rise, STAIR_W], [tr.xFront, h, STAIR_W], [k === n ? TOP_FLOOR.x0 : tr.xFront + tr.depth, h, STAIR_W]);
  }
  for (let k = n; k >= 1; k -= STAIRS.perFlight) {
    const tr = tread(STAIRS, k);
    side.push([tr.xFront, hOf(tr.y) - 70, STAIR_W]);
    const lower = k - STAIRS.perFlight;
    if (lower >= 1) side.push([tr.xFront - STAIRS.perFlight * STAIRS.run, hOf(tread(STAIRS, lower).y) - 70, STAIR_W]);
  }
  side.push([STAIRS.x0 + 150, 0, STAIR_W]);
  faces.push(<polygon key="side" points={P.poly(side)} fill="url(#sw-side)" />);
  // Handrail along the open side.
  for (let f = 0; f < STAIRS.flights; f++) {
    const a = tread(STAIRS, f * STAIRS.perFlight + 1);
    const b = tread(STAIRS, (f + 1) * STAIRS.perFlight);
    const w = Math.pow(hOf(b.y) / TOP_H, 3);
    faces.push(<polyline key={`rail${f}`} points={P.poly([[a.xFront, hOf(a.y) + 220, STAIR_W], [b.xFront, hOf(b.y) + 220, STAIR_W]])}
      stroke={mixHex('#1a1a1d', WARM, 0.8 * w)} strokeWidth={3} fill="none" />);
  }

  // ---- him: billboard on the top floor ----
  const [hx, hz] = heroXZ(t);
  const [hx2, hz2] = heroXZ(t + 0.1);
  const yaw = billboardYaw(P, [hx2 - hx + 1e-6, 0, hz2 - hz]);
  const foot = P([hx, TOP_H, hz]);
  const fig = solveFigure(walkPose(t, yaw), LOCAL);
  const engulf = clamp((hx - (END_X - 70)) / 120, 0, 1);

  // Projected anchors for gradients and light.
  const dw = P([END_X, TOP_H + OPEN.h * 0.45, (OPEN.z0 + OPEN.z1) / 2]);
  const wallTop = P([1800, 2000, 0]);
  const wallBottom = P([900, 300, 0]);
  const sideTop = P([2000, 1200, STAIR_W]);
  const sideBottom = P([1000, 300, STAIR_W]);
  const floorNear = P([2100, TOP_H, TOP_DEPTH]);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="sw-wall" gradientUnits="userSpaceOnUse" x1={wallTop.x} y1={wallTop.y} x2={wallBottom.x} y2={wallBottom.y}>
          <stop offset="0" stopColor="#3a2c1c" />
          <stop offset="0.45" stopColor="#141210" />
          <stop offset="1" stopColor="#09090a" />
        </linearGradient>
        <linearGradient id="sw-side" gradientUnits="userSpaceOnUse" x1={sideTop.x} y1={sideTop.y} x2={sideBottom.x} y2={sideBottom.y}>
          <stop offset="0" stopColor="#4a3824" />
          <stop offset="0.5" stopColor="#121111" />
          <stop offset="1" stopColor="#0a0a0b" />
        </linearGradient>
        <linearGradient id="sw-topfloor" gradientUnits="userSpaceOnUse" x1={dw.x} y1={dw.y} x2={floorNear.x} y2={floorNear.y}>
          <stop offset="0" stopColor="#f1c98d" />
          <stop offset="1" stopColor="#5e4529" />
        </linearGradient>
        <linearGradient id="sw-doorway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7ea" />
          <stop offset="1" stopColor="#ffdca6" />
        </linearGradient>
        <radialGradient id="sw-cold" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#dce6ef" stopOpacity="0.55" />
          <stop offset="1" stopColor="#dce6ef" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sw-red">
          <stop offset="0" stopColor={PALETTE.accentRed} stopOpacity="1" />
          <stop offset="1" stopColor={PALETTE.accentRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sw-bloom">
          <stop offset="0" stopColor="#fff0d6" stopOpacity="1" />
          <stop offset="0.35" stopColor={WARM} stopOpacity="0.55" />
          <stop offset="1" stopColor={WARM} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={PALETTE.background} />
      {faces}
      {/* Light from the doorway: bloom and rays falling down the stairwell */}
      <ellipse cx={dw.x} cy={dw.y} rx={400} ry={380} fill="url(#sw-bloom)" opacity={0.6} />
      <g style={{ filter: 'blur(22px)' }} opacity={0.5}>
        {[0, 1, 2].map((i) => {
          const a = P([END_X, TOP_H + OPEN.h * 0.9, OPEN.z0 + 40 + i * 60]);
          const b = P([1300 - i * 200, 500, 80 + i * 140]);
          return <polygon key={i} points={`${a.x},${a.y} ${a.x + 40},${a.y + 10} ${b.x + 90},${b.y} ${b.x - 40},${b.y - 20}`} fill={WARM} opacity={0.18 - 0.04 * i} />;
        })}
      </g>
      {/* him */}
      <ellipse cx={foot.x} cy={foot.y + 2} rx={34 * foot.s} ry={8 * foot.s} fill="#000" opacity={0.45 * (1 - engulf)} style={{ filter: 'blur(3px)' }} />
      <g transform={`translate(${foot.x.toFixed(2)} ${foot.y.toFixed(2)}) scale(${foot.s.toFixed(4)})`} opacity={1 - 0.85 * engulf}>
        <StickFigure fig={fig} look={LOOK} id="hero6" />
      </g>
      <ellipse cx={dw.x} cy={dw.y + 20} rx={160 + 80 * engulf} ry={200 + 60 * engulf} fill="url(#sw-bloom)" opacity={0.35 + 0.5 * engulf} />
      <Haze seed="sw-haze" count={60} x={200} y={150} w={900} h={1100} time={t} intensity={0.3} color="#ffe7c4"
        lightAt={(x, y) => 0.4 + 1.6 * clamp(1 - Math.hypot(x - dw.x, y - dw.y) / 700, 0, 1)} />
    </svg>
  );
};
