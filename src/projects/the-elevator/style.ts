// "The Elevator" — shared look values.
import type { FigureLook } from '../../lib/rig/StickFigure';
import { PALETTE } from '../../lib/video-config';

/** Gold: the stairs' light (never on the elevator side). */
export const WARM = '#ffcf8a';
export const LOOK: FigureLook = { body: PALETTE.character, bodyFar: '#b9b9b4', silhouetteBody: '#141417', rim: '#ffe2b0' };
