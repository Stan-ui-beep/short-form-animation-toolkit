// Motion-typography system tokens (see .claude/skills/motion-typography/SKILL.md).
// Sizes are SCREEN pixels on the 1080×1920 canvas. Times are seconds.
import { PALETTE } from '../video-config';

export const DISPLAY_FONT_FAMILY = '"Chakra Petch", "Inter", sans-serif';

export const TYPE = {
  title: { size: 58, weight: 600, tracking: 0.2, color: '#f2f2f0' },
  label: { size: 38, weight: 500, tracking: 0.14, color: '#d4d4d2', lineHeight: 1.18 },
  statValue: { size: 76, weight: 600, tracking: 0.04, color: '#f2f2f0' },
  statCaption: { size: 30, weight: 500, tracking: 0.2, color: '#a6a6a8' },
  /** Nothing smaller than this is allowed on screen (phone readability). */
  minSize: 30,
} as const;

export const GRAPHIC = {
  line: '#8c8c90', // thin connectors and rules
  lineWidth: 2,
  marker: 7, // anchor dot diameter
  accent: PALETTE.accentRed, // ONE key item at a time
  /** Soft dark halo behind text so it reads over haze or light. */
  halo: '0 0 22px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.7)',
} as const;

export const TIMING = {
  titleIn: 0.55,
  labelLine: 0.3,
  labelText: 0.3,
  out: 0.3,
  /** Minimum full-opacity hold before an element may leave. */
  minHoldTitle: 1.2,
  minHoldLabel: 1.0,
  minHoldStat: 1.0,
} as const;

/** Budget: at most this many typographic elements on screen at once. */
export const MAX_SIMULTANEOUS = 3;
