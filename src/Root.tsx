import { Composition } from 'remotion';
import { VIDEO, sec } from './lib/video-config';
import { NeverLocked } from './projects/never-locked/NeverLocked';
import { DURATION_S } from './projects/never-locked/timeline';
import { TypographySpecimen, SPECIMEN_SECONDS } from './projects/_reference/TypographySpecimen';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NeverLocked"
        component={NeverLocked}
        durationInFrames={sec(DURATION_S)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ withAudio: true }}
      />
      {/* Reference for the motion-typography system (not a story video) */}
      <Composition
        id="TypographySpecimen"
        component={TypographySpecimen}
        durationInFrames={sec(SPECIMEN_SECONDS)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
