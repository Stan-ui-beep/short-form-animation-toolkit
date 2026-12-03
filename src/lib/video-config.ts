// Shared technical and visual tokens (CLAUDE.md §3, visual-direction skill).
// Story-specific code imports these instead of hard-coding values.

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 60,
  maxSeconds: 15,
} as const;

/** Convert seconds to a frame number at the project frame rate. */
export const sec = (seconds: number): number => Math.round(seconds * VIDEO.fps);

/**
 * Platform-safe area (px) for important action and the final message.
 * Conservative margins that clear Reels/Shorts UI overlays on a 1080×1920 canvas.
 */
export const SAFE_AREA = {
  top: 250,
  bottom: 420,
  left: 90,
  right: 150,
} as const;

export const PALETTE = {
  background: '#0b0b0c',
  charcoal: '#1a1a1d',
  haze: '#2a2a2f',
  character: '#f4f4f2',
  characterShade: '#c9c9c6',
  accentRed: '#c4161c',
  text: '#f4f4f2',
} as const;

export const FONT_FAMILY = 'Inter, "DejaVu Sans", sans-serif';
