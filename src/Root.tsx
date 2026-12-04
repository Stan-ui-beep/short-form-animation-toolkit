import { Composition } from 'remotion';
import { VIDEO, sec } from './lib/video-config';
import { NeverLocked } from './projects/never-locked/NeverLocked';
import { DURATION_S } from './projects/never-locked/timeline';
import { TheElevator } from './projects/the-elevator/TheElevator';
import { DURATION_S as ELEVATOR_S } from './projects/the-elevator/timeline';
import { TheLastHour } from './projects/the-last-hour/TheLastHour';
import { DURATION_S as LAST_HOUR_S } from './projects/the-last-hour/timeline';
import { TypographySpecimen, SPECIMEN_SECONDS } from './projects/_reference/TypographySpecimen';
import { CameraSpecimen, CAMERA_SPECIMEN_SECONDS } from './projects/_reference/CameraSpecimen';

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
      <Composition
        id="TheElevator"
        component={TheElevator}
        durationInFrames={sec(ELEVATOR_S)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ withAudio: true }}
      />
      <Composition
        id="TheLastHour"
        component={TheLastHour}
        durationInFrames={sec(LAST_HOUR_S)}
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
      {/* Reference for the dynamic-cinematography camera system (not a story video) */}
      <Composition
        id="CameraSpecimen"
        component={CameraSpecimen}
        durationInFrames={sec(CAMERA_SPECIMEN_SECONDS)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
