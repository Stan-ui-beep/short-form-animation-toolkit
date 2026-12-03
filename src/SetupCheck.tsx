// Temporary pipeline check only: proves canvas size, frame rate, fonts and encoding.
// Not part of any story. Remove once the first real composition exists.
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { FONT_FAMILY, PALETTE, SAFE_AREA, VIDEO } from './lib/video-config';

export const SetupCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, VIDEO.fps - 1], [SAFE_AREA.left, VIDEO.width - SAFE_AREA.right - 80]);
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.background }}>
      <div
        style={{
          position: 'absolute',
          top: SAFE_AREA.top,
          bottom: SAFE_AREA.bottom,
          left: SAFE_AREA.left,
          right: SAFE_AREA.right,
          border: `2px dashed ${PALETTE.haze}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: VIDEO.height / 2 - 40,
          left: x,
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: PALETTE.character,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: SAFE_AREA.top + 40,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONT_FAMILY,
          fontSize: 56,
          fontWeight: 700,
          color: PALETTE.text,
        }}
      >
        Setup check · frame {frame}
      </div>
    </AbsoluteFill>
  );
};
