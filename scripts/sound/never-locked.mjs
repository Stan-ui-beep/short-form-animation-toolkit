// Original sound design for "Never Locked" — generated entirely in code (no samples, no licences needed).
// Usage: node scripts/sound/never-locked.mjs   → writes public/audio/never-locked.wav (loudness-normalised)
// Cue times come from src/projects/never-locked/cues.json, shared with the animation.
import { readFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SR, makeStereo, noise, biquad, render, envelope, expDecay, attackDecay, reverb, mixInto, writeWav,
} from './dsp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cues = JSON.parse(readFileSync(join(root, 'src/projects/never-locked/cues.json'), 'utf8'));
const DUR = cues.durationSeconds;
const TARGET_LUFS = -15;
const TRUE_PEAK_LIMIT = 0.85; // ≈ -1.4 dBFS sample ceiling before AAC encoding

const dry = makeStereo(DUR);
const send = makeStereo(DUR); // reverb send bus
const TAU = Math.PI * 2;

// ---- Room tone: very quiet brown-ish noise, slightly different per channel --------------------------
{
  const nl = noise(11), nr = noise(12);
  const lpL = biquad('lp', 260), lpR = biquad('lp', 260);
  let bl = 0, br = 0;
  for (let i = 0; i < dry.n; i++) {
    bl = 0.995 * bl + 0.05 * nl();
    br = 0.995 * br + 0.05 * nr();
    dry.L[i] += lpL(bl) * 0.05;
    dry.R[i] += lpR(br) * 0.05;
  }
}

// ---- Low drone: present from frame 0, thins while he waits, drops to near-silence before the turn ----
{
  const level = envelope([[0, 1], [4.4, 1], [9.4, 0.5], [10.0, 0.035], [11.4, 0.06], [11.5, 0.05], [12.1, 0]]);
  const upper = envelope([[0, 1], [4.4, 1], [9.4, 0.25], [12.1, 0]]); // higher partials fade first
  const n = noise(21);
  const bp = biquad('bp', 380, 0.8);
  render(dry, 0, 12.2, (t) => {
    const lfo = 1 + 0.12 * Math.sin(TAU * 0.11 * t);
    const low = 0.5 * Math.sin(TAU * 55 * t) + 0.45 * Math.sin(TAU * 55.35 * t);
    const fifth = 0.28 * Math.sin(TAU * 82.41 * t + 0.6) + 0.14 * Math.sin(TAU * 110.2 * t + 1.1);
    const air = bp(n()) * 0.22;
    const fadeIn = Math.min(1, t / 0.01); // avoid a click on frame 0 without delaying the drone
    return fadeIn * level(t) * lfo * (low * 0.3 + upper(t) * (fifth * 0.3 + air));
  });
}

// ---- Knocks: damped wooden body modes + short transient, into the room reverb ------------------------
function knock(t0, strength, pitch) {
  const n = noise(Math.round(t0 * 1000));
  const bp = biquad('bp', 1700 * pitch, 1.2);
  const lp = biquad('lp', 900 * pitch);
  const len = 0.5 + strength * 0.3;
  const body = (t) =>
    strength *
    (1.0 * Math.sin(TAU * 96 * pitch * t) * expDecay(t, 0.07 + 0.05 * strength) +
      0.5 * Math.sin(TAU * 203 * pitch * t) * expDecay(t, 0.045) +
      0.3 * Math.sin(TAU * 415 * pitch * t) * expDecay(t, 0.02) +
      0.55 * bp(n()) * expDecay(t, 0.006) +
      0.6 * lp(n()) * expDecay(t, 0.022));
  render(dry, t0 - 0.002, len, body, { gain: 0.9, pan: -0.08 });
  render(send, t0 - 0.002, len, body, { gain: 0.5, pan: -0.08 });
}
for (const k of cues.knocks) knock(k.t, k.strength, k.pitch);

// ---- Footfalls: soft, low, barely there ----------------------------------------------------------------
for (const t0 of cues.footsteps) {
  const n = noise(Math.round(t0 * 977));
  const lp = biquad('lp', 240);
  render(dry, t0, 0.2, (t) => 0.18 * (lp(n()) * 2 * expDecay(t, 0.03) + Math.sin(TAU * 68 * t) * expDecay(t, 0.04)));
}

// ---- Slide down the wall, then the settle thump --------------------------------------------------------
{
  const n = noise(31);
  const slideLen = cues.settle - cues.slideStart;
  let f = biquad('bp', 900, 1.0);
  let lastF = 900;
  render(dry, cues.slideStart, slideLen, (t) => {
    const p = t / slideLen;
    const fc = 900 - 500 * p;
    if (Math.abs(fc - lastF) > 20) { f = biquad('bp', fc, 1.0); lastF = fc; }
    const env = Math.sin(Math.PI * p) ** 1.5;
    return 0.09 * env * f(n());
  }, { pan: -0.15 });
  const n2 = noise(32);
  const lp = biquad('lp', 200);
  render(dry, cues.settle, 0.5, (t) => 0.5 * (Math.sin(TAU * 58 * t) * expDecay(t, 0.09) + lp(n2()) * 1.5 * expDecay(t, 0.05)));
}

// ---- Waiting: a sparse low pulse --------------------------------------------------------------------
cues.pulses.forEach((t0, i) => {
  const g = [0.32, 0.26, 0.14][i] ?? 0.12;
  render(dry, t0, 0.9, (t) => g * Math.sin(TAU * 46 * t) * attackDecay(t, 0.02, 0.28));
});

// ---- Handle glint: a faint high shimmer (mostly reverb) ------------------------------------------------
render(send, cues.glint - 0.15, 1.2, (t) =>
  0.03 * attackDecay(t, 0.15, 0.35) * (Math.sin(TAU * 2637 * t) + 0.6 * Math.sin(TAU * 3951 * t + 0.4 * Math.sin(TAU * 5 * t))),
{ pan: 0.25 });

// ---- He notices the handle: one soft, low bell tone ----------------------------------------------------
{
  const bell = (t) =>
    attackDecay(t, 0.008, 0.9) *
    (0.5 * Math.sin(TAU * 220 * t) + 0.18 * Math.sin(TAU * 440.6 * t) + 0.1 * Math.sin(TAU * 607 * t) * expDecay(t, 0.3));
  render(dry, cues.notice, 2.0, bell, { gain: 0.22 });
  render(send, cues.notice, 2.0, bell, { gain: 0.3 });
}

// ---- Grip and latch: tiny metallic touches -------------------------------------------------------------
function click(t0, freq, gain, tau, seed) {
  const n = noise(seed);
  const bp = biquad('bp', freq, 4);
  const fn = (t) => gain * (bp(n()) * 3 * expDecay(t, tau) + 0.4 * Math.sin(TAU * freq * 0.55 * t) * expDecay(t, tau * 2));
  render(dry, t0, 0.15, fn, { pan: 0.05 });
  render(send, t0, 0.15, fn, { gain: 0.4 });
}
click(cues.grip, 3200, 0.05, 0.012, 41);
click(cues.latch, 2400, 0.5, 0.006, 42);
click(cues.latch + 0.028, 1900, 0.34, 0.008, 43);

// ---- Door creak: stick-slip pulses through wooden resonances --------------------------------------------
{
  const start = cues.latch + 0.03;
  const len = cues.doorFullyOpen - start + 0.1;
  const res = [biquad('bp', 310, 9), biquad('bp', 720, 8), biquad('bp', 1460, 6)];
  const jitter = noise(51);
  let phase = 0;
  render(dry, start, len, (t) => {
    const p = t / len;
    const rate = 38 + 55 * p + 10 * jitter();
    phase += rate / SR;
    let impulse = 0;
    if (phase >= 1) { phase -= 1; impulse = 1; }
    const env = Math.sin(Math.PI * Math.min(1, p * 1.15)) ** 0.8;
    const x = impulse * env;
    return 0.6 * (res[0](x) + 0.7 * res[1](x) + 0.35 * res[2](x));
  }, { gain: 0.55, pan: 0.2 });
}

// ---- Warm swell as the light floods in, settling under the final message --------------------------------
{
  const swellStart = cues.latch;
  const amp = envelope([[0, 0], [cues.doorFullyOpen - swellStart, 1], [cues.tailFadeStart - swellStart, 0.55], [DUR - swellStart, 0.3]]);
  const bright = envelope([[0, 0.15], [cues.doorFullyOpen - swellStart, 1], [DUR - swellStart, 0.55]]);
  const voices = [110, 164.81, 220, 277.18, 329.63, 493.88]; // A major add9, warm voicing
  const gains = [0.32, 0.22, 0.2, 0.14, 0.12, 0.06];
  const swell = (t) => {
    let s = 0;
    const b = bright(t);
    voices.forEach((f, v) => {
      const det = 1 + 0.0012 * Math.sin(TAU * (0.13 + v * 0.05) * t + v);
      const ph = TAU * f * det * t;
      s += gains[v] * (Math.sin(ph) + 0.35 * b * Math.sin(2 * ph) + 0.12 * b * b * Math.sin(3 * ph));
    });
    return amp(t) * s;
  };
  render(dry, swellStart, DUR - swellStart, swell, { gain: 0.3 });
  render(send, swellStart, DUR - swellStart, swell, { gain: 0.35 });
  // sub weight under the opening
  render(dry, swellStart, 2.2, (t) => 0.12 * Math.sin(TAU * 55 * t) * attackDecay(t, 0.5, 0.8));
  // air riser into the flood
  const n = noise(61);
  const hp = biquad('hp', 2500);
  render(dry, swellStart, 1.6, (t) => 0.025 * hp(n()) * attackDecay(t, 0.55, 0.35));
}

// ---- Mix: dry + reverb, then the final tail fade (no abrupt cut) ---------------------------------------
mixInto(dry, reverb(send, { decay: 0.84, damp: 0.4 }), 1.0);
const fade = envelope([[0, 1], [cues.tailFadeStart, 1], [DUR, 0]]);
for (let i = 0; i < dry.n; i++) {
  const g = fade(i / SR) ** 2;
  dry.L[i] *= g;
  dry.R[i] *= g;
}

// ---- Write, then loudness-normalise with FFmpeg (measure → gain → peak limiter) -----------------------
const outDir = join(root, 'public/audio');
mkdirSync(outDir, { recursive: true });
const raw = join(outDir, 'never-locked.raw.wav');
const out = join(outDir, 'never-locked.wav');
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
console.log(`never-locked.wav: raw ${before.I.toFixed(1)} LUFS → ${after.I.toFixed(1)} LUFS, true peak ${after.tp.toFixed(1)} dBFS`);
