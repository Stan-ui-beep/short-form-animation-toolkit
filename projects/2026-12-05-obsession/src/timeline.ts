// OBSESSION — every approved storyboard timing (rev 2) as named constants. Seconds unless noted.

export const W = 1080;
export const H = 1920;
export const DURATION_S = 20;
export const FPS_FINAL = 60;
export const FPS_PREVIEW = 30;

// ---- layout (world px of the wide shot) ----
export const STATION_X = {M: 260, D: 540, O: 820} as const;
export const BAR_Y = 925;
export const FLOOR_Y = 1320;
export const HORIZON_Y = 1060; // eye level, used for the upstage walk perspective
export const BAR_HALF = 100;
export const POST_HALF = 88;
export const GRIP_HALF = 46;
export const TITLE_Y = 545;
export const COUNTER_Y = 628;
export const TITLE_SIZE = 30;
export const TITLE_TRACKING = 0.12;
export const COUNTER_SIZE = 80;

// ---- colours ----
export const COLORS = {
  title: '#ececea',
  gold: '#d2a653',
  white: '#f1f1ef',
  red: '#a3191d',
  redHot: '#ff3b33',
  redGlow: 'rgba(255, 40, 30, 0.85)',
} as const;

// ---- hang geometry ----
export const HANG_NECK = BAR_Y + 124; // dead hang, arms almost straight
export const TOP_NECK = BAR_Y + 4; // chin over the bar
export const TRAVEL = HANG_NECK - TOP_NECK;

// ---- MOTIVATION ----
export const M_TOPS = [0, 1.0, 2.0, 3.1, 4.4, 6.0];
export const M_FAIL = {descendEnd: 6.4, stallStart: 7.0, stallEnd: 7.4, sinkEnd: 7.8, height: 0.68};
export const M_RELEASE = 8.0;
export const M_BENT = {start: 8.3, end: 9.2};
export const M_TURN = {start: 9.2, end: 9.6};
export const M_WALK = {start: 9.6, end: DURATION_S, depthEnd: 0.6, worldXEnd: 60, stepPeriod: 1.15};

// ---- DISCIPLINE ----
export const D_PERIOD = 1.5;
export const D_TOPS = Array.from({length: 10}, (_, i) => i * D_PERIOD); // 0 … 13.5
export const D_DESCEND_END = 14.15;
export const D_RELEASE = 14.2;
export const D_STEP = {start: 14.5, end: 15.3, toX: 492}; // just inside his left post: the gap between stations is too narrow to stand in

// ---- OBSESSION ----
export const O_TOPS = (() => {
  const t = [0, 1.5, 3.0, 4.5, 6.0, 7.25, 8.25, 9.0];
  for (let x = 9.75; x <= DURATION_S - 0.25 + 1e-9; x += 0.75) t.push(Math.round(x * 100) / 100);
  return t;
})(); // … 19.5
export const O_FATIGUE = {start: 13.0, full: 15.0};

// ---- counters: tick schedules in 60 fps frames (storyboard §4) ----
export const M_TICKS = [0, 24, 48, 72, 96, 120, 144, 168, 192, 222, 258, 303, 360]; // → 13
export const D_TICKS = Array.from({length: 28}, (_, i) => i * 30); // → 28 at f810
export const O_TICKS = [
  ...Array.from({length: 13}, (_, i) => i * 30), // 01–13
  388, 415, 441, // 14–16
  ...Array.from({length: 16}, (_, i) => 467 + i * 26), // 17–32 (… f857)
  ...Array.from({length: 7}, (_, i) => 900 + i * 45), // 33–39 locked to rep tops 15.0 … 19.5
];

// ---- camera / ending ----
export const PUSH = {start: 15.0, end: 16.8, dolly: 1 / 6, offsetX: 8, offsetY: 40};
export const HOLD = {start: 16.8, end: 18.8};
export const HIGHLIGHT = {start: 16.8, peak: 17.15, end: 17.8};
export const FADE = {start: 18.8}; // ends on the last frame (fully black)
