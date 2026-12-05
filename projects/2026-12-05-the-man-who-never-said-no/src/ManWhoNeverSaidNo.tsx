import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFonts} from '../../../src/lib/Typography';
import {Grain} from './env';
import {useNoteFont} from './noteFont';
import {S01} from './scenes/S01';
import {S02} from './scenes/S02';
import {S03} from './scenes/S03';
import {S04} from './scenes/S04';
import {S05} from './scenes/S05';
import {S06} from './scenes/S06';
import {S07} from './scenes/S07';
import {S08} from './scenes/S08';
import {SHOT} from './timeline';

// THE MAN WHO NEVER SAID NO — eight scenes, hard cuts, no titles, no end card.
// Every scene receives global time in seconds, so 30 fps preview and 60 fps final share one timeline.

const SCENES: {until: number; C: React.FC<{t: number}>}[] = [
  {until: SHOT.s01Ready[1], C: S01},
  {until: SHOT.s02[1], C: S02},
  {until: SHOT.s03[1], C: S03},
  {until: SHOT.s04Door[1], C: S04},
  {until: SHOT.s05React[1], C: S05},
  {until: SHOT.s06[1], C: S06},
  {until: SHOT.s07[1], C: S07},
  {until: SHOT.s08[1], C: S08},
];

export const ManWhoNeverSaidNo: React.FC = () => {
  useFonts();
  useNoteFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t >= SHOT.black[0]) return <AbsoluteFill style={{backgroundColor: '#000'}} />;
  const s = SCENES.find((x) => t < x.until);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {s ? <s.C t={t} /> : null}
      <Grain t={t} opacity={0.07} />
    </AbsoluteFill>
  );
};
