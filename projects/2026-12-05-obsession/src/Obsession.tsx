import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraState, DepthLayer} from '../../../src/lib/CameraRig';
import {counterValue, easeCamera, easeInQuad, easeInOutSine, easeOutQuad, keys, lerp, progress, wobble} from '../../../src/lib/motion';
import {feetY} from '../../../src/lib/rig';
import {StickFigure} from '../../../src/lib/StickFigure';
import {BackWall, ContactShadow, LightRig, PullUpStation} from '../../../src/lib/StudioEnvironment';
import {Counter, Label, useFonts} from '../../../src/lib/Typography';
import {CharacterFrame, discipline, motivation, obsession} from './choreography';
import * as T from './timeline';

const mixHex = (a: string, b: string, x: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], x))).join(',')})`;
};

const camera = (t: number): CameraState => {
  const e = easeCamera(progress(t, T.PUSH.start, T.PUSH.end));
  // imperceptible seeded breathing drift on the locked wide shot, settling once the push lands
  const idle = 1 - e;
  return {
    dolly: T.PUSH.dolly * e,
    offset: {
      x: T.PUSH.offsetX * e + idle * 2.5 * wobble(t * 0.12, 4),
      y: T.PUSH.offsetY * e + idle * 2.5 * wobble(t * 0.1, 9),
    },
  };
};

const FigureLayer: React.FC<{c: CharacterFrame; id: string; blur?: number; shadow?: boolean}> = ({c, id, blur = 0, shadow = false}) => {
  const tr = `translate(${c.anchorTo.x.toFixed(2)} ${c.anchorTo.y.toFixed(2)}) scale(${c.depth.toFixed(4)}) translate(${-c.anchor.x} ${-c.anchor.y})`;
  const filters = [
    c.brightness < 0.999 ? `brightness(${c.brightness.toFixed(3)})` : '',
    blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '',
    'drop-shadow(0 0 9px rgba(255,255,255,0.16))',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <AbsoluteFill style={{filter: filters}}>
      <svg width={T.W} height={T.H} viewBox={`0 0 ${T.W} ${T.H}`} style={{overflow: 'visible'}}>
        <g transform={tr}>
          {shadow && c.shadowOpacity > 0.01 ? (
            <ContactShadow x={c.pose.hip.x} floorY={c.anchor.y} lift={c.anchor.y - feetY(c.pose)} opacity={c.shadowOpacity} />
          ) : null}
          <StickFigure pose={c.pose} id={id} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Obsession: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const lastT = (durationInFrames - 1) / fps;
  const cam = camera(t);
  const push = progress(t, T.PUSH.start, T.PUSH.end);

  const m = motivation(t);
  const d = discipline(t);
  const o = obsession(t);

  // counter highlight: luminous red + glow, no size change
  const hl = keys(t, [
    [T.HIGHLIGHT.start, 0],
    [T.HIGHLIGHT.peak, 1, easeOutQuad],
    [T.HIGHLIGHT.end, 0, easeInOutSine],
  ]);
  const fade = easeInQuad(progress(t, T.FADE.start, lastT));
  const stations = [T.STATION_X.M, T.STATION_X.D, T.STATION_X.O];
  const mDepthD = 1 / m.depth; // distance of Motivation's plane from camera

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {/* far: back wall and far floor */}
      <DepthLayer cam={cam} D={3} width={T.W} height={T.H}>
        <BackWall width={T.W} height={T.H} horizonY={T.HORIZON_Y} />
      </DepthLayer>

      {/* Motivation walking upstage sits between the wall and the stations */}
      {m.depth < 0.999 ? (
        <DepthLayer cam={cam} D={mDepthD} width={T.W} height={T.H}>
          <FigureLayer c={m} id="m" shadow blur={1.3 * easeInOutSine(push) * progress(m.depth, 1, 0.7)} />
        </DepthLayer>
      ) : null}

      {/* subject plane: light, stations, shadows, figures, titles and counters */}
      <DepthLayer cam={cam} D={1} width={T.W} height={T.H}>
        <LightRig width={T.W} height={T.H} stations={stations} floorY={T.FLOOR_Y} t={t} />
        <svg width={T.W} height={T.H} viewBox={`0 0 ${T.W} ${T.H}`} style={{position: 'absolute', overflow: 'visible'}}>
          {[m, d, o].map((c, i) =>
            c.depth > 0.999 ? (
              <ContactShadow key={i} x={c.pose.hip.x} floorY={T.FLOOR_Y} lift={T.FLOOR_Y - feetY(c.pose)} opacity={c.shadowOpacity} />
            ) : null,
          )}
          {stations.map((cx) => (
            <PullUpStation key={cx} cx={cx} barY={T.BAR_Y} floorY={T.FLOOR_Y} postHalf={T.POST_HALF} barHalf={T.BAR_HALF} />
          ))}
        </svg>
        {m.depth >= 0.999 ? <FigureLayer c={m} id="m" /> : null}
        <FigureLayer c={d} id="d" />
        <FigureLayer c={o} id="o" />
        <Label x={T.STATION_X.M} y={T.TITLE_Y} text="MOTIVATION" size={T.TITLE_SIZE} color={T.COLORS.title} tracking={T.TITLE_TRACKING} />
        <Label x={T.STATION_X.D} y={T.TITLE_Y} text="DISCIPLINE" size={T.TITLE_SIZE} color={T.COLORS.title} tracking={T.TITLE_TRACKING} />
        <Label x={T.STATION_X.O} y={T.TITLE_Y} text="OBSESSION" size={T.TITLE_SIZE} color={T.COLORS.title} tracking={T.TITLE_TRACKING} />
        <Counter x={T.STATION_X.M} y={T.COUNTER_Y} size={T.COUNTER_SIZE} color={T.COLORS.gold} value={counterValue(t, T.M_TICKS)} />
        <Counter x={T.STATION_X.D} y={T.COUNTER_Y} size={T.COUNTER_SIZE} color={T.COLORS.white} value={counterValue(t, T.D_TICKS)} />
        <Counter
          x={T.STATION_X.O}
          y={T.COUNTER_Y}
          size={T.COUNTER_SIZE}
          color={mixHex(T.COLORS.red, T.COLORS.redHot, hl)}
          glowColor={T.COLORS.redGlow}
          glow={hl}
          value={counterValue(t, T.O_TICKS)}
        />
      </DepthLayer>

      {/* foreground haze closest to camera: strongest parallax during the push */}
      <DepthLayer cam={cam} D={0.5} width={T.W} height={T.H}>
        <svg width={T.W} height={T.H} viewBox={`0 0 ${T.W} ${T.H}`} style={{position: 'absolute', overflow: 'visible'}}>
          <defs>
            <radialGradient id="fgHaze">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.035} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </radialGradient>
          </defs>
          {[
            [140, 1500, 420],
            [940, 1380, 380],
            [560, 300, 460],
            [80, 700, 300],
            [1010, 820, 320],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x + wobble(t * 0.05, i + 30) * 50} cy={y + wobble(t * 0.04, i + 40) * 30} rx={r} ry={r * 0.6} fill="url(#fgHaze)" />
          ))}
        </svg>
      </DepthLayer>

      {/* lens: symmetric vignette and film grain (screen space) */}
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}}
      />
      <AbsoluteFill style={{opacity: 0.1, mixBlendMode: 'soft-light'}}>
        <Img
          src={staticFile(`obsession/grain_${frame % 8}.png`)}
          style={{width: T.W, height: T.H, imageRendering: 'pixelated'}}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
