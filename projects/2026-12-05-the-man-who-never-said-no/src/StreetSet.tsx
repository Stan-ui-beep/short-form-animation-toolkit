import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraState} from '../../../src/lib/CameraRig';
import {wobble} from '../../../src/lib/motion';
import {FacadeStyle, Facades, Glow, Grade, Lamp, LampPool, Layer, SkyGrad, Skyline, SoftShadowFilter, Street, Subject, Svg, Tree, Vignette} from './env';

// One neighbourhood street, relit for each time of day (environment progression 2 → 7).
export const FAC_BASE = 1470; // screen y where the building fronts meet the pavement
export const KERB = 1700;
export const GROUND_S = 1492; // screen y of the characters' feet

export interface StreetLook {
  sky: [number, string][];
  skyline: string;
  skylineLit: number;
  skyline2: string;
  facade: FacadeStyle;
  pave: [string, string];
  kerb: string;
  road: string;
  joint: string;
  sun?: {x: number; y: number; r: number; color: string; opacity: number};
  lampsOn: number;
  lampColor: string;
  tree: string;
  grade?: {color: string; opacity: number; mode?: React.CSSProperties['mixBlendMode']};
  vignette: number;
  haze: {color: string; opacity: number};
}

export const LOOKS: Record<'day' | 'afternoon' | 'golden' | 'dusk' | 'night', StreetLook> = {
  day: {
    sky: [[0, '#7f97ab'], [0.35, '#a9b8c1'], [0.6, '#d3d2c8'], [1, '#d3d2c8']],
    skyline: '#8e979d',
    skylineLit: 0,
    skyline2: '#a3a9ab',
    facade: {walls: ['#857c71', '#7a7268', '#8f8576', '#6f6961'], trim: '#5a544c', window: '#353a40', shadow: '#2b2825'},
    pave: ['#8c867d', '#6e6962'],
    kerb: '#5d5852',
    road: '#3b3937',
    joint: '#55504a',
    sun: {x: 980, y: 120, r: 700, color: '#fff5df', opacity: 0.35},
    lampsOn: 0,
    lampColor: '#ffcf8a',
    tree: '#4f5a4c',
    vignette: 0.45,
    haze: {color: '#e8e4da', opacity: 0.12},
  },
  afternoon: {
    sky: [[0, '#8d8a86'], [0.35, '#c4ab88'], [0.6, '#e0c49a'], [1, '#e0c49a']],
    skyline: '#9b8a76',
    skylineLit: 0,
    skyline2: '#b29d82',
    facade: {walls: ['#8a7462', '#7b6858', '#957f68', '#6f5f52'], trim: '#55473c', window: '#3a352f', shadow: '#2a221c'},
    pave: ['#8f7f6c', '#6c6054'],
    kerb: '#5b5046',
    road: '#3a3430',
    joint: '#57493d',
    sun: {x: 1050, y: 260, r: 760, color: '#ffe0b0', opacity: 0.42},
    lampsOn: 0,
    lampColor: '#ffcf8a',
    tree: '#5a5640',
    grade: {color: '#ffb766', opacity: 0.12},
    vignette: 0.5,
    haze: {color: '#f2d2a4', opacity: 0.14},
  },
  golden: {
    sky: [[0, '#6d5a63'], [0.3, '#c27b54'], [0.58, '#e5a066'], [1, '#e5a066']],
    skyline: '#7a5748',
    skylineLit: 0.04,
    skyline2: '#a06b50',
    facade: {walls: ['#6d5446', '#614a3e', '#78604f', '#5a463b'], trim: '#3f3129', window: '#2f2722', windowLit: '#e7b46e', litFrac: 0.06, shadow: '#21180f'},
    pave: ['#7a604c', '#57463a'],
    kerb: '#4b3c31',
    road: '#2f2722',
    joint: '#4a392d',
    sun: {x: 1100, y: 560, r: 760, color: '#ffbf7a', opacity: 0.5},
    lampsOn: 0,
    lampColor: '#ffcf8a',
    tree: '#463a2c',
    grade: {color: '#ff9a4a', opacity: 0.16},
    vignette: 0.55,
    haze: {color: '#f2a96a', opacity: 0.16},
  },
  dusk: {
    sky: [[0, '#151a29'], [0.3, '#2b3048'], [0.55, '#5c4d5d'], [1, '#5c4d5d']],
    skyline: '#1d2030',
    skylineLit: 0.12,
    skyline2: '#2c2c3e',
    facade: {walls: ['#2b2c36', '#302f38', '#27272f', '#33313a'], trim: '#1c1c23', window: '#191a21', windowLit: '#d49d5e', litFrac: 0.3, shadow: '#101016'},
    pave: ['#33323a', '#24232a'],
    kerb: '#1d1c22',
    road: '#141418',
    joint: '#1c1b21',
    lampsOn: 1,
    lampColor: '#ffc27a',
    tree: '#1c1f25',
    grade: {color: '#5a6aa0', opacity: 0.18},
    vignette: 0.7,
    haze: {color: '#8a7a90', opacity: 0.1},
  },
  night: {
    sky: [[0, '#06070b'], [0.4, '#0c0e15'], [0.6, '#141520'], [1, '#141520']],
    skyline: '#0b0c11',
    skylineLit: 0.05,
    skyline2: '#101118',
    facade: {walls: ['#15161b', '#18181e', '#131318', '#1a1a20'], trim: '#0c0c10', window: '#0d0e12', windowLit: '#b98a55', litFrac: 0.06, shadow: '#060608'},
    pave: ['#1d1c20', '#141317'],
    kerb: '#111014',
    road: '#0b0b0d',
    joint: '#121115',
    lampsOn: 1,
    lampColor: '#ffbf75',
    tree: '#0e1013',
    grade: {color: '#3c4a78', opacity: 0.16},
    vignette: 0.85,
    haze: {color: '#5a5060', opacity: 0.06},
  },
};

/** Background, building fronts and pavement. `doorGaps` keeps scene-specific doors/shops free of random facades. */
export const StreetBack: React.FC<{
  id: string;
  look: StreetLook;
  cam: CameraState;
  seed: number;
  t: number;
  gaps?: [number, number][];
  lamps?: number[]; // screen x of lamp posts at the facade line
  children?: React.ReactNode; // scene-specific D=1 screen-unit set pieces (doors, shopfront)
}> = ({id, look, cam, seed, t, gaps = [], lamps = [], children}) => (
  <>
    <Layer cam={cam} D={4}>
      <SkyGrad id={`${id}-sky`} stops={look.sky} top={-700} bottom={1500} />
      {look.sun ? <Glow id={`${id}-sun`} x={look.sun.x} y={look.sun.y} rx={look.sun.r} color={look.sun.color} opacity={look.sun.opacity} /> : null}
    </Layer>
    <Layer cam={cam} D={2.6} blur={2.5}>
      <Skyline seed={seed + 1} baseY={1000} minH={260} maxH={520} color={look.skyline2} lit={look.skylineLit * 0.6} />
    </Layer>
    <Layer cam={cam} D={1.7} blur={1.4}>
      <Skyline seed={seed + 2} baseY={1050} minH={220} maxH={380} color={look.skyline} lit={look.skylineLit} />
    </Layer>
    <Layer cam={cam} D={1.5} blur={5}>
      <Tree x={160} baseY={1240} s={1.1} color={look.tree} trunk={look.tree} seed={seed + 3} />
      <Tree x={980} baseY={1240} s={1.0} color={look.tree} trunk={look.tree} seed={seed + 4} />
    </Layer>
    <Layer cam={cam} D={1}>
      <Facades seed={seed} baseY={FAC_BASE} height={720} style={look.facade} skip={gaps} />
      <Street id={`${id}-st`} y={FAC_BASE} kerbY={KERB} pave={look.pave} kerb={look.kerb} road={look.road} joint={look.joint} />
      {children ? <Svg>{children}</Svg> : null}
      {lamps.map((x) => (
        <React.Fragment key={x}>
          <Lamp x={x} baseY={FAC_BASE + 40} h={560} color="#16161a" on={look.lampsOn} glowColor={look.lampColor} />
          {look.lampsOn > 0 ? (
            <LampPool id={`${id}-pool${x}`} x={x + 45} topY={FAC_BASE - 560} groundY={GROUND_S + 10} spread={230} color={look.lampColor} on={look.lampsOn} />
          ) : null}
        </React.Fragment>
      ))}
    </Layer>
    {/* drifting atmospheric haze between background and subject */}
    <Layer cam={cam} D={1.3}>
      <Glow id={`${id}-haze`} x={540 + wobble(t * 0.05, seed) * 80} y={1150} rx={900} ry={360} color={look.haze.color} opacity={look.haze.opacity} />
    </Layer>
  </>
);

export const StreetFront: React.FC<{look: StreetLook; id: string}> = ({look, id}) => (
  <>
    {look.grade ? <Grade color={look.grade.color} opacity={look.grade.opacity} mode={look.grade.mode} /> : null}
    <Vignette strength={look.vignette} />
    <AbsoluteFill style={{pointerEvents: 'none'}} data-id={id} />
  </>
);

export {Subject, SoftShadowFilter, Svg};
