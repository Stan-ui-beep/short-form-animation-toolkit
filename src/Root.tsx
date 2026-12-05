import React from 'react';
import {Composition} from 'remotion';
import {Obsession} from '../projects/2026-12-05-obsession/src/Obsession';
import {DURATION_S, FPS_FINAL, FPS_PREVIEW, H, W} from '../projects/2026-12-05-obsession/src/timeline';
import {ManWhoNeverSaidNo} from '../projects/2026-12-05-the-man-who-never-said-no/src/ManWhoNeverSaidNo';
import * as MW from '../projects/2026-12-05-the-man-who-never-said-no/src/timeline';

export const Root: React.FC = () => (
  <>
    {/* Final master: 1080x1920 @ 60 fps */}
    <Composition id="Obsession" component={Obsession} durationInFrames={DURATION_S * FPS_FINAL} fps={FPS_FINAL} width={W} height={H} />
    {/* Gate C preview: same scene sampled at 30 fps (render with --scale=0.5 for 540x960) */}
    <Composition id="ObsessionPreview" component={Obsession} durationInFrames={DURATION_S * FPS_PREVIEW} fps={FPS_PREVIEW} width={W} height={H} />
    {/* THE MAN WHO NEVER SAID NO — final master 1080x1920 @ 60 fps (1,800 frames). NOT authorised yet. */}
    <Composition id="ManWhoNeverSaidNo" component={ManWhoNeverSaidNo} durationInFrames={MW.DURATION_S * MW.FPS_FINAL} fps={MW.FPS_FINAL} width={MW.W} height={MW.H} />
    {/* Gate C preview: 30 fps (900 frames); render with --scale=0.5 for 540x960 */}
    <Composition id="ManWhoNeverSaidNoPreview" component={ManWhoNeverSaidNo} durationInFrames={MW.DURATION_S * MW.FPS_PREVIEW} fps={MW.FPS_PREVIEW} width={MW.W} height={MW.H} />
  </>
);
