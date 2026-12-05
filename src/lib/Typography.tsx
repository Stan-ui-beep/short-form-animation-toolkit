import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// motion-typography skill: one bundled family (Inter, SIL OFL — see public/fonts/OFL.txt),
// tabular numerals, instant counter changes, emphasis by colour/glow only.

export const FONT_FAMILY = 'InterLocal';

let fontPromise: Promise<void> | null = null;
const loadFonts = () => {
  if (!fontPromise) {
    const faces = [
      new FontFace(FONT_FAMILY, `url(${staticFile('fonts/Inter-Medium.otf')})`, {weight: '500'}),
      new FontFace(FONT_FAMILY, `url(${staticFile('fonts/Inter-SemiBold.otf')})`, {weight: '600'}),
    ];
    fontPromise = Promise.all(faces.map((f) => f.load())).then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
    });
  }
  return fontPromise;
};

/** Blocks rendering until the bundled fonts are ready, so no frame uses a fallback face. */
export const useFonts = () => {
  const [handle] = React.useState(() => delayRender('Loading Inter'));
  React.useEffect(() => {
    loadFonts()
      .then(() => continueRender(handle))
      .catch((e) => {
        throw e;
      });
  }, [handle]);
};

export const Label: React.FC<{x: number; y: number; text: string; size: number; color: string; tracking: number}> = ({
  x,
  y,
  text,
  size,
  color,
  tracking,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x - 400,
      top: y - size / 2,
      width: 800,
      textAlign: 'center',
      fontFamily: FONT_FAMILY,
      fontWeight: 600,
      fontSize: size,
      lineHeight: `${size}px`,
      letterSpacing: `${tracking}em`,
      // keep the visual centre on x despite trailing tracking
      paddingLeft: `${tracking}em`,
      color,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

/** Two-digit live counter. `glow` 0..1 adds a luminous highlight without changing size. */
export const Counter: React.FC<{
  x: number;
  y: number;
  value: number;
  size: number;
  color: string;
  glowColor?: string;
  glow?: number;
}> = ({x, y, value, size, color, glowColor, glow = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: x - 200,
      top: y - size / 2,
      width: 400,
      textAlign: 'center',
      fontFamily: FONT_FAMILY,
      fontWeight: 500,
      fontSize: size,
      lineHeight: `${size}px`,
      fontVariantNumeric: 'tabular-nums',
      fontFeatureSettings: '"tnum" 1',
      color,
      textShadow:
        glow > 0.001 && glowColor
          ? `0 0 ${(14 * glow).toFixed(1)}px ${glowColor}, 0 0 ${(36 * glow).toFixed(1)}px ${glowColor}`
          : 'none',
    }}
  >
    {String(value).padStart(2, '0')}
  </div>
);
