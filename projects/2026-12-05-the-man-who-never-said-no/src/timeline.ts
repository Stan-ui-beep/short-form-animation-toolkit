// THE MAN WHO NEVER SAID NO — approved Storyboard V1 timings as named constants (seconds).
// Every shot boundary is a multiple of 0.1 s so it lands on an exact frame at both 30 and 60 fps.

export const W = 1080;
export const H = 1920;
export const DURATION_S = 30;
export const FPS_FINAL = 60;
export const FPS_PREVIEW = 30;

export type Span = readonly [start: number, end: number];

// Scene → shots (storyboard scene numbers in comments)
export const SHOT = {
  // 01 00:00–00:04 invitation arrives, he gets ready
  s01Phone: [0.0, 1.1],
  s01Insert: [1.1, 2.7],
  s01Ready: [2.7, 4.0],
  // 02 00:04–00:08 elderly neighbour's groceries
  s02: [4.0, 8.0],
  // 03 00:08–00:12 shopkeeper's boxes, despite checking the time
  s03: [8.0, 12.0],
  // 04 00:12–00:16 montage: three quick favours
  s04Couch: [12.0, 13.3],
  s04Ladder: [13.3, 14.7],
  s04Door: [14.7, 16.0],
  // 05 00:16–00:21 parent's home and the note
  s05Arrive: [16.0, 18.0],
  s05Note: [18.0, 19.8],
  s05React: [19.8, 21.0],
  // 06 00:21–00:24 passing the people he helped
  s06: [21.0, 24.0],
  // 07 00:24–00:27 automatic help
  s07: [24.0, 27.0],
  // 08 00:27–00:30 close-up, forced cheer, cut to black
  s08: [27.0, 29.6],
  black: [29.6, 30.0],
} as const satisfies Record<string, Span>;

export const PHONE_MESSAGE = 'Come over today. Let’s spend some time together.';
export const NOTE_TEXT = ['I wish we had', 'more time', 'together.'] as const; // "I wish we had more time together."

// Sound-sync points (used by the composition and mirrored in sfx.py)
export const SYNC = {
  phoneBuzz: [0.0, 0.42],
  doorOpen01: 3.55,
  bagLift: 5.55,
  neighbourDoor: 7.6,
  boxThud: 10.45,
  knocks: [17.0, 17.22, 17.44],
  noteFlutter: 18.25,
  dropItems: [24.42, 24.55, 24.66, 24.8],
  breathIn: 27.35,
  breathOut: 28.25,
} as const;

// Figure palettes per light (the protagonist and everyone else share one design)
export const FIG = {
  morning: {body: '#f2e9dc', bodyShade: '#cdbba3', highlight: '#fff8ec'},
  day: {body: '#f1efea', bodyShade: '#c9c6c0', highlight: '#ffffff'},
  afternoon: {body: '#f3ebde', bodyShade: '#c7b49a', highlight: '#fff6e6'},
  golden: {body: '#f8ecdc', bodyShade: '#c9a680', highlight: '#fff6ea'},
  evening: {body: '#d9dbe2', bodyShade: '#8c90a3', highlight: '#eef0f6'},
  dusk: {body: '#d6d4d6', bodyShade: '#7d7f8f', highlight: '#efe6da'},
  night: {body: '#e9e2d6', bodyShade: '#6f6a66', highlight: '#fff3e0'},
} as const;
export type FigPal = (typeof FIG)[keyof typeof FIG];

export const CLOTH = {
  shawl: '#6b5550',
  apron: '#3f4a45',
  cap: '#3b3f4a',
  beanie: '#4a3c3a',
  watch: '#2a2a2e',
} as const;
