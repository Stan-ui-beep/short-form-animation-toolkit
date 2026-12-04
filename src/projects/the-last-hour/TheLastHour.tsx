// "The Last Hour" — 20 s, 12 shots (storyboard v1, Gate B approved). Timing: cues.json, timeline.ts, character.ts.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PALETTE } from '../../lib/video-config';
import { LastHourScene } from './Scene';
import { FinalMessage } from './FinalMessage';
import { CUES } from './timeline';

export const AUDIO_FILE = 'audio/the-last-hour.wav';

export const TheLastHour: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.background }}>
      <LastHourScene t={t} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 66% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.62) 100%)' }} />
      {t >= CUES.message.in && <FinalMessage t={t} />}
      {withAudio && <Audio src={staticFile(AUDIO_FILE)} />}
    </AbsoluteFill>
  );
};
