import React from 'react';
import {wobble} from './motion';

// Minimal black studio pieces (visual-direction skill). All lights share one spec, so stations
// can never drift out of equal brightness.

export interface LightSpec {
  coneTopHalf: number;
  coneBottomHalf: number;
  coneTopY: number;
  coneAlphaTop: number;
  coneAlphaBottom: number;
  poolRx: number;
  poolRy: number;
  poolAlpha: number;
}

export const DEFAULT_LIGHT: LightSpec = {
  coneTopHalf: 26,
  coneBottomHalf: 190,
  coneTopY: -120,
  coneAlphaTop: 0.1,
  coneAlphaBottom: 0.03,
  poolRx: 205,
  poolRy: 44,
  poolAlpha: 0.22,
};

/** Back wall + far floor. Overscanned so camera moves never reveal an edge. */
export const BackWall: React.FC<{width: number; height: number; horizonY: number}> = ({width, height, horizonY}) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', overflow: 'visible'}}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#040405" />
        <stop offset="0.55" stopColor="#09090b" />
        <stop offset="1" stopColor="#0b0b0d" />
      </linearGradient>
      <linearGradient id="farFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070708" />
        <stop offset="1" stopColor="#0c0c0e" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={width + 800} height={horizonY + 400} fill="url(#wall)" />
    <rect x={-400} y={horizonY} width={width + 800} height={height - horizonY + 400} fill="url(#farFloor)" />
  </svg>
);

/** Near floor plane with three identical pools, cones and contact shadows. */
export const LightRig: React.FC<{
  width: number;
  height: number;
  stations: number[];
  floorY: number;
  light?: LightSpec;
  t: number;
}> = ({width, height, stations, floorY, light = DEFAULT_LIGHT, t}) => {
  const L = light;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={L.coneAlphaTop} />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity={(L.coneAlphaTop + L.coneAlphaBottom) / 2.6} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={L.coneAlphaBottom} />
        </linearGradient>
        <radialGradient id="pool">
          <stop offset="0" stopColor="#ffffff" stopOpacity={L.poolAlpha} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={L.poolAlpha * 0.45} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="poolWide">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="haze">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="nearFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0c0e" />
          <stop offset="0.5" stopColor="#09090a" />
          <stop offset="1" stopColor="#040404" />
        </linearGradient>
        <filter id="coneBlur" x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <rect x={-400} y={floorY - 6} width={width + 800} height={height - floorY + 500} fill="url(#nearFloor)" />
      {stations.map((cx, i) => (
        <g key={i}>
          <ellipse cx={cx} cy={floorY + 6} rx={L.poolRx * 1.7} ry={L.poolRy * 2.4} fill="url(#poolWide)" />
          <ellipse cx={cx} cy={floorY + 4} rx={L.poolRx} ry={L.poolRy} fill="url(#pool)" />
          <polygon
            filter="url(#coneBlur)"
            fill="url(#cone)"
            points={`${cx - L.coneTopHalf},${L.coneTopY} ${cx + L.coneTopHalf},${L.coneTopY} ${cx + L.coneBottomHalf},${floorY} ${cx - L.coneBottomHalf},${floorY}`}
          />
          {/* slow drifting haze inside each cone: same seeds per station keeps brightness equal */}
          {[0, 1, 2].map((j) => (
            <ellipse
              key={j}
              cx={cx + wobble(t * 0.08, j + 1) * 60}
              cy={420 + j * 280 + wobble(t * 0.06, j + 7) * 40}
              rx={150}
              ry={110}
              fill="url(#haze)"
            />
          ))}
        </g>
      ))}
    </svg>
  );
};

/** Pull-up station: two posts, one bar, small floor plates. */
export const PullUpStation: React.FC<{cx: number; barY: number; floorY: number; postHalf: number; barHalf: number}> = ({
  cx,
  barY,
  floorY,
  postHalf,
  barHalf,
}) => {
  const id = `st${Math.round(cx)}`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-post`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1a1e" />
          <stop offset="0.45" stopColor="#4a4a52" />
          <stop offset="1" stopColor="#141417" />
        </linearGradient>
        <linearGradient id={`${id}-postFade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.55} />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a8a94" />
          <stop offset="0.35" stopColor="#55555d" />
          <stop offset="1" stopColor="#1e1e22" />
        </linearGradient>
        <mask id={`${id}-m`}>
          <rect x={cx - postHalf - 20} y={barY - 20} width={postHalf * 2 + 40} height={floorY - barY + 40} fill={`url(#${id}-postFade)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-m)`}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <rect x={cx + s * postHalf - 6} y={barY - 12} width={12} height={floorY - barY + 12} rx={3} fill={`url(#${id}-post)`} />
            <rect x={cx + s * postHalf - 20} y={floorY - 5} width={40} height={7} rx={2} fill="#1b1b1f" />
            <rect x={cx + s * postHalf - 9} y={barY - 16} width={18} height={14} rx={3} fill="#26262b" />
          </g>
        ))}
      </g>
      <rect x={cx - barHalf} y={barY - 5} width={barHalf * 2} height={10} rx={5} fill={`url(#${id}-bar)`} />
    </g>
  );
};

/** Soft contact shadow; `lift` is the gap between feet and floor in px. */
export const ContactShadow: React.FC<{x: number; floorY: number; lift: number; scale?: number; opacity?: number}> = ({
  x,
  floorY,
  lift,
  scale = 1,
  opacity = 1,
}) => {
  const a = Math.max(0, 1 - lift / 160) * 0.75 * opacity;
  const rx = (36 + lift * 0.25) * scale;
  return (
    <ellipse cx={x} cy={floorY + 2} rx={rx} ry={rx * 0.2} fill="#000000" opacity={a} style={{filter: 'blur(3px)'}} />
  );
};
