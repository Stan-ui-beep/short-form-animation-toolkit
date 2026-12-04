// Original sound design for "The Elevator" — generated entirely in code (no samples, no licences needed).
// Usage: node scripts/sound/the-elevator.mjs  → writes public/audio/the-elevator.wav (loudness-normalised)
// Every cue time comes from src/projects/the-elevator/cues.json, shared with the animation.
//
// Arc: a cold D-minor architectural drone and a distant shaft hum (the elevator) → the hum leaves upward,
// near-silence → a warm shimmer rises with the gold → a low pulse and a rising open-fifth pad, one layer
// per climbing setup (no jumps at the ellipsis cuts) → a thin, distant ding far below → the pad resolves
// to D major under the message.
import { readFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SR, makeStereo, noise, biquad, svf, render, envelope, expDecay, attackDecay, reverb, mixInto, writeWav,
} from './dsp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cues = JSON.parse(readFileSync(join(root, 'src/projects/the-elevator/cues.json'), 'utf8'));
const DUR = cues.durationSeconds;
const TARGET_LUFS = -15;
const TRUE_PEAK_LIMIT = 0.85; // ≈ −1.4 dBFS sample ceiling before AAC encoding
const TAU = Math.PI * 2;

const dry = makeStereo(DUR);
const room = makeStereo(DUR); // lobby / stairwell reverb send
const far = makeStereo(DUR); // long, dark reverb for things far away (ding, doors, receding steps)

// Pitches (Hz)
const D2 = 73.42, A2 = 110, D3 = 146.83, F3 = 174.61, Eb3 = 155.56, Fs3 = 185, A3 = 220, D4 = 293.66,
  E4 = 329.63, Fs4 = 369.99, A4 = 440, D5 = 587.33, E5 = 659.26, A5 = 880;

/** Band-limited saw-ish voice: n harmonics at 1/k, so low notes still read on phone speakers. */
const sawish = (f, t, n = 6) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += Math.sin(TAU * f * k * t + k * 0.7) / k;
  return s;
};

// ---- Room tone: very quiet, slightly different per channel, present throughout ----------------------
{
  const nl = noise(101), nr = noise(102);
  const lpL = biquad('lp', 320), lpR = biquad('lp', 320);
  let bl = 0, br = 0;
  for (let i = 0; i < dry.n; i++) {
    bl = 0.995 * bl + 0.05 * nl();
    br = 0.995 * br + 0.05 * nr();
    dry.L[i] += lpL(bl) * 0.06;
    dry.R[i] += lpR(br) * 0.06;
  }
}

// ---- Architectural drone (D minor): from frame 0, tightens at the flip, near-silence at 6.6 -----------
{
  const level = envelope([[0, 1], [cues.humRecede, 1], [cues.freeze, 1.12], [cues.nearSilence, 0.05],
    [9.3, 0.05], [cues.pulseStart, 0]]);
  const tension = envelope([[0, 0], [cues.humRecede, 0], [cues.freeze, 1], [cues.nearSilence, 0]]);
  const f = svf(0.9);
  render(dry, 0, cues.pulseStart + 0.05, (t) => {
    const lfo = 1 + 0.1 * Math.sin(TAU * 0.13 * t);
    const body = 0.5 * sawish(D2, t) + 0.38 * sawish(D2 * 1.0035, t) + 0.3 * sawish(A2, t, 4) + 0.18 * sawish(F3, t, 3);
    const rub = 0.22 * tension(t) * sawish(Eb3, t, 3) * (0.7 + 0.3 * Math.sin(TAU * 3.1 * t)); // tightening
    const fc = 420 + 260 * tension(t);
    const fadeIn = Math.min(1, t / 0.01); // no click on frame 0, no audible fade-in
    return fadeIn * level(t) * lfo * f(body + rub, fc).lp;
  }, { gain: 0.24 });
}

// ---- Distant shaft hum (the elevator): recedes upward from 5.20; swells on the look-back; cut at 10.30 --
{
  const level = envelope([[0, 1], [cues.humRecede, 1], [cues.nearSilence, 0.06], [7.0, 0],
    [cues.lookBack[0], 0], [cues.turnToStairs - 0.05, 1.4], [cues.turnToStairs, 1.4], [cues.turnToStairs + 0.03, 0]]);
  const cutoff = envelope([[0, 900], [cues.humRecede, 900], [cues.nearSilence, 140], [cues.lookBack[0], 300],
    [cues.turnToStairs, 1000]]);
  const n = noise(111);
  const f = svf(0.8);
  const air = biquad('bp', 380, 1.2);
  const end = cues.turnToStairs + 0.04;
  render(dry, 0, end, (t) => {
    const wow = 1 + 0.004 * Math.sin(TAU * 0.4 * t);
    const motor = 0.6 * Math.sin(TAU * 100 * wow * t) + 0.35 * Math.sin(TAU * 150 * wow * t)
      + 0.22 * Math.sin(TAU * 200 * wow * t + 1) + 0.1 * Math.sin(TAU * 412 * wow * t);
    const cable = 0.5 * air(n());
    // receding upward: the pitch sags a little as it leaves (Doppler-ish), and the low-pass closes
    return level(t) * f(motor + cable, cutoff(t)).lp * (t < 0.01 ? t / 0.01 : 1);
  }, { gain: 0.11, pan: -0.35 });
}

// ---- Footsteps: soft scuff + thump, alternating timbre; stairs are harder (concrete) -------------------
function step(t0, { gain = 0.3, pitch = 1, pan = 0, bright = 1, bus = dry, wet = 0.25, seed = 1 } = {}) {
  const n = noise(Math.round(t0 * 1000) + seed);
  const lp = biquad('lp', 260 * pitch);
  const bp = biquad('bp', 1500 * pitch * bright, 1.1);
  const fn = (t) =>
    lp(n()) * 2.2 * expDecay(t, 0.03) +
    Math.sin(TAU * 70 * pitch * t) * expDecay(t, 0.045) +
    0.5 * bright * bp(n()) * attackDecay(t, 0.004, 0.025);
  render(bus, t0 - 0.004, 0.3, fn, { gain, pan });
  render(room, t0 - 0.004, 0.3, fn, { gain: gain * wet, pan });
}
cues.stepsBack.forEach((t, i) => step(t, { gain: 0.16, pitch: i % 2 ? 0.94 : 1, pan: -0.05, bright: 0.6 }));
cues.walkToStairs.forEach((t, i) => step(t, { gain: 0.12, pitch: i % 2 ? 1 : 0.94, pan: 0.1, bright: 0.5 }));
cues.footTaps.forEach((t, i) => step(t, { gain: 0.07, pitch: 1.25, pan: -0.05, bright: 0.9, wet: 0.15, seed: 900 + i }));

// ---- Button: click + soft electronic beep at the press; four sharp jabs ------------------------------
function click(t0, gain, seed) {
  const n = noise(seed);
  const bp = biquad('bp', 3000, 3);
  const bp2 = biquad('bp', 1100, 2);
  const fn = (t) => gain * (bp(n()) * 3 * expDecay(t, 0.004) + bp2(n()) * 1.5 * expDecay(t, 0.012)
    + 0.3 * Math.sin(TAU * 240 * t) * expDecay(t, 0.02));
  render(dry, t0 - 0.002, 0.12, fn, { pan: 0.08 });
  render(room, t0 - 0.002, 0.12, fn, { gain: 0.25 });
}
click(cues.press - 0.01, 0.55, 201);
click(cues.press + 0.035, 0.3, 202);
render(dry, cues.press + 0.03, 0.22, (t) =>
  attackDecay(t, 0.006, 0.07) * (Math.sin(TAU * 1318.5 * t) + 0.25 * Math.sin(TAU * 2637 * t)), { gain: 0.05, pan: 0.08 });
cues.jabs.forEach((t, i) => click(t, 0.5 + 0.14 * i, 210 + i));

// ---- Sign lighting 1.10–1.45: a faint electrical buzz and tiny ticks as the letters come on -----------
{
  const len = cues.signOnEnd - cues.signOn;
  const n = noise(301);
  const bp = biquad('bp', 2400, 2);
  render(dry, cues.signOn, len + 0.25, (t) => {
    const env = t < len ? Math.min(1, t / 0.05) : Math.max(0, 1 - (t - len) / 0.25);
    const buzz = Math.sin(TAU * 120 * t) * 0.6 + Math.sin(TAU * 240 * t) * 0.3 + Math.sin(TAU * 360 * t) * 0.15;
    return env * (0.6 * buzz * (0.6 + 0.4 * Math.sin(TAU * 9 * t)) + 0.3 * bp(n()));
  }, { gain: 0.012, pan: -0.15 });
  for (let k = 0; k < 11; k++) {
    const t0 = cues.signOn + (len * k) / 10;
    const nk = noise(310 + k);
    const hp = biquad('hp', 4000);
    render(dry, t0, 0.03, (t) => hp(nk()) * expDecay(t, 0.004), { gain: 0.05, pan: -0.15 + k * 0.02 });
  }
}

// ---- Time-lapse 3.00–5.05: clock ticks accelerating; muted whooshes on the pose steps ----------------
{
  const { start, end } = cues.clock;
  let t = start + 0.02;
  let k = 0;
  while (t < end) {
    const p = (t - start) / (end - start);
    const nk = noise(400 + k);
    const bp = biquad('bp', k % 2 ? 2900 : 3500, 4);
    render(dry, t, 0.05, (u) => bp(nk()) * 2.5 * expDecay(u, 0.006) + 0.2 * Math.sin(TAU * 1900 * u) * expDecay(u, 0.01),
      { gain: 0.06 + 0.04 * p, pan: -0.35 });
    t += 0.26 - 0.19 * p; // 0.26 s → 0.07 s apart
    k++;
  }
  for (const s of cues.poseSteps) {
    const n = noise(Math.round(s * 100) + 450);
    const f = svf(1.4);
    render(dry, s - 0.08, 0.34, (u) => {
      const p = u / 0.34;
      return Math.sin(Math.PI * p) ** 2 * f(n(), 350 + 900 * p).bp;
    }, { gain: 0.09, pan: 0.05 });
  }
}

// ---- Indicator blips: falling pitch going down, a double blip on the flip, rising going up -----------
function blip(t0, f0, f1, gain = 0.05) {
  const len = 0.11;
  let ph = 0;
  const fn = (t) => {
    const f = f0 + (f1 - f0) * Math.min(1, t / len);
    ph += (TAU * f) / SR;
    return attackDecay(t, 0.004, 0.035) * (Math.sin(ph) + 0.2 * Math.sin(3 * ph));
  };
  render(dry, t0, len + 0.12, fn, { gain, pan: -0.25 });
  render(room, t0, len + 0.12, fn, { gain: gain * 0.6, pan: -0.25 });
}
{
  const down = cues.indicator.filter((e) => e.t > 0 && e.dir === 'down');
  down.forEach((e, i) => blip(e.t, 900 - 60 * i, 840 - 60 * i));
  const flip = cues.indicator.find((e) => e.flip);
  blip(flip.t, 760, 760, 0.04);
  blip(flip.t + 0.16, 760, 790, 0.04);
  const up = cues.indicator.filter((e) => e.t > flip.t && e.dir === 'up');
  up.forEach((e, i) => blip(e.t, 800 + 70 * i, 860 + 70 * i, 0.045 - 0.006 * i));
}

// ---- The notice (7.00): one soft, low note ---------------------------------------------------------
{
  const note = (t) => attackDecay(t, 0.02, 0.9) * (0.7 * Math.sin(TAU * D3 * t) + 0.25 * Math.sin(TAU * D4 * t)
    + 0.08 * Math.sin(TAU * A4 * t) * expDecay(t, 0.4));
  render(dry, cues.notice, 5, note, { gain: 0.11 });
  render(room, cues.notice, 5, note, { gain: 0.22 });
}

// ---- Warm shimmer rising with the gold (7.40 →), smooth across every cut ----------------------------
const goldLevel = envelope([[cues.shimmer, 0], [8.5, 0.3], [cues.pulseStart, 0.46], [cues.shots['5A'], 0.5],
  [cues.shots['6A'], 0.92], [cues.chord, 1]]);
render(room, cues.shimmer, DUR - cues.shimmer, (t) => {
  const g = goldLevel(cues.shimmer + t);
  const trem = 0.75 + 0.25 * Math.sin(TAU * 0.6 * t);
  return g * g * trem * (Math.sin(TAU * D5 * t) + 0.7 * Math.sin(TAU * A5 * t + 0.3) + 0.35 * Math.sin(TAU * 1174.66 * t + 1.2));
}, { gain: 0.08, pan: 0.2 });

// ---- Pulse (10.60 →): low, steady, 0.45 s (the climbing pace); builds; rests before the ding ----------
const PULSE = 0.45;
for (let k = 0; ; k++) {
  const t0 = cues.pulseStart + k * PULSE;
  if (t0 > cues.shots['6A'] - 0.2) break;
  const p = (t0 - cues.pulseStart) / (cues.shots['6A'] - cues.pulseStart);
  const g = 0.22 + 0.5 * p;
  let ph = 0;
  render(dry, t0, 0.8, (t) => {
    const f = D2 * (1 + 0.5 * expDecay(t, 0.02));
    ph += (TAU * f) / SR;
    return attackDecay(t, 0.008, 0.14) * (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
  }, { gain: g * 0.8 });
  // 5C: an off-beat lift (the last layer)
  if (t0 >= cues.shots['5C'] - 0.01) {
    render(dry, t0 + PULSE / 2, 0.2, (t) => attackDecay(t, 0.005, 0.06) * Math.sin(TAU * A2 * 2 * t), { gain: 0.08 });
  }
}

// ---- Rising open-fifth pad: one layer per setup (5A, 5B, 5C), then D major under the message ----------
{
  const s = cues.shots;
  const layers = [
    { from: s['4B'], to: 0.7, voices: [[D3, 0.5], [A3, 0.35]] },
    { from: s['5A'], to: 0.8, voices: [[D4, 0.35], [A4, 0.22]] },
    { from: s['5B'], to: 0.8, voices: [[E4, 0.18], [D5, 0.14]] },
    { from: s['5C'], to: 0.9, voices: [[A4, 0.16], [E5, 0.1], [A5, 0.05]] },
  ];
  // Common level: dips after the climb so the ding sits alone, then the chord blooms.
  const common = envelope([[0, 1], [s['6A'], 1], [cues.ding, 0.45], [cues.chord, 0.45], [cues.chord + 0.9, 1.05],
    [DUR, 0.95]]);
  const bright = envelope([[s['4B'], 300], [s['6A'], 2400], [cues.ding, 1400], [cues.chord + 0.9, 2600], [DUR, 2000]]);
  const fL = svf(0.7), fR = svf(0.7);
  const t0 = s['4B'];
  const resolve = (t) => Math.min(1, Math.max(0, (t - cues.chord) / 0.9));
  const fn = (t, ch) => {
    const T = t0 + t;
    let v = 0;
    for (const L of layers) {
      const a = Math.min(1, Math.max(0, (T - L.from) / 0.7)) * L.to;
      if (a <= 0) continue;
      L.voices.forEach(([f, g], j) => {
        const det = 1 + (ch ? 0.0016 : -0.0016) * Math.sin(TAU * (0.11 + j * 0.04) * T + j);
        v += a * g * sawish(f * det, T, 4);
      });
    }
    // The resolution: F♯ (the major third) and the low root arrive with the message
    const r = resolve(T);
    if (r > 0) v += r * (0.3 * sawish(Fs3, T, 4) + 0.18 * sawish(Fs4, T, 3) + 0.35 * Math.sin(TAU * D2 * T) + 0.2 * sawish(A2, T, 3));
    return v * common(T);
  };
  const L = makeStereo(DUR);
  for (let i = Math.floor(t0 * SR); i < L.n; i++) {
    const t = i / SR - t0;
    const T = t0 + t;
    L.L[i] = fL(fn(t, 0), bright(T)).lp;
    L.R[i] = fR(fn(t, 1), bright(T)).lp;
  }
  mixInto(dry, L, 0.14);
  mixInto(room, L, 0.06);
}

// ---- Climb footsteps: 7 plants; the first firm and close; alternating; a little stronger in 5C ---------
cues.stairPlants.forEach((t, i) => {
  const first = i === 0;
  const inC = t >= cues.shots['5C'];
  step(t, {
    gain: first ? 0.55 : inC ? 0.42 : 0.34,
    pitch: i % 2 ? 0.9 : 1.02,
    pan: i % 2 ? 0.07 : -0.07,
    bright: first ? 1.3 : 1,
    wet: 0.35,
    seed: 500 + i,
  });
});
// A sub weight under the decisive first step
render(dry, cues.stairPlants[0], 1.2, (t) => Math.sin(TAU * 49 * t) * attackDecay(t, 0.006, 0.18), { gain: 0.2 });

// ---- The ding (15.25): thin, cold, far below, long reverb ------------------------------------------
{
  const lp = biquad('lp', 3200);
  const ding = (t) => lp(attackDecay(t, 0.002, 0.9) * (Math.sin(TAU * 1046.5 * t) + 0.35 * Math.sin(TAU * 2093 * 1.002 * t)
    + 0.18 * Math.sin(TAU * 1046.5 * 2.76 * t) * expDecay(t, 0.25)));
  render(dry, cues.ding, DUR - cues.ding, ding, { gain: 0.035, pan: -0.4 });
  render(far, cues.ding, DUR - cues.ding, ding, { gain: 0.16, pan: -0.4 });
}

// ---- Doors sliding open, far below (15.30–15.90) --------------------------------------------------
{
  const [a, b] = cues.doors;
  const len = b - a;
  const n = noise(701);
  const lp = biquad('lp', 700);
  const hp = biquad('hp', 120);
  render(dry, a, len + 0.15, (t) => {
    const p = Math.min(1, t / len);
    const env = Math.sin(Math.PI * Math.min(1, p * 1.05)) ** 1.3 + (t > len ? 0 : 0);
    return env * (hp(lp(n())) * 1.3 + 0.25 * Math.sin(TAU * 90 * t));
  }, { gain: 0.025, pan: -0.4 });
  // the stop at full open: a small, soft thud
  render(far, b, 0.3, (t) => Math.sin(TAU * 110 * t) * attackDecay(t, 0.004, 0.05), { gain: 0.1, pan: -0.4 });
}

// ---- Receding footsteps into the light ---------------------------------------------------------------
cues.walkPlants.forEach((t, i) => {
  const g = 0.2 * Math.pow(0.72, i);
  step(t, { gain: g, pitch: i % 2 ? 0.94 : 1, pan: 0.25, bright: 0.5 - 0.08 * i, wet: 0.2, seed: 800 + i });
  step(t, { gain: g * 0.8, pitch: i % 2 ? 0.94 : 1, pan: 0.25, bright: 0.4, bus: far, wet: 0, seed: 820 + i });
});

// ---- Mix: dry + room + far reverbs, then the tail fade (no abrupt cut) --------------------------------
mixInto(dry, reverb(room, { decay: 0.84, damp: 0.4 }), 1.0);
mixInto(dry, reverb(far, { decay: 0.9, damp: 0.55 }), 1.0);
const fade = envelope([[0, 1], [cues.tailFade[0], 1], [cues.tailFade[1], 0]]);
for (let i = 0; i < dry.n; i++) {
  const g = fade(i / SR) ** 2;
  dry.L[i] *= g;
  dry.R[i] *= g;
}

// ---- Write, then loudness-normalise with FFmpeg (measure → gain → peak limiter) -----------------------
const outDir = join(root, 'public/audio');
mkdirSync(outDir, { recursive: true });
const raw = join(outDir, 'the-elevator.raw.wav');
const out = join(outDir, 'the-elevator.wav');
writeWav(raw, dry);

const summary = (file) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const s = r.stderr;
  const I = parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/g).pop().replace(/[^\d.-]/g, ''));
  const tp = parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/g).pop().replace(/[^\d.-]/g, ''));
  return { I, tp };
};
const before = summary(raw);
const gainDb = TARGET_LUFS - before.I;
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af',
  `volume=${gainDb.toFixed(2)}dB,alimiter=limit=${TRUE_PEAK_LIMIT}:attack=2:release=60:level=disabled`,
  '-ar', String(SR), '-c:a', 'pcm_s16le', out]);
unlinkSync(raw);
const after = summary(out);
console.log(`the-elevator.wav: raw ${before.I.toFixed(1)} LUFS → ${after.I.toFixed(1)} LUFS, true peak ${after.tp.toFixed(1)} dBFS`);
