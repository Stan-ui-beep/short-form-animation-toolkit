import { Composition } from 'remotion';
import { SetupCheck } from './SetupCheck';
import { VIDEO } from './lib/video-config';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SetupCheck"
        component={SetupCheck}
        durationInFrames={VIDEO.fps}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
