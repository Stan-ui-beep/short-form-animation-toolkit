// Original sound design for "The Last Hour" — generated entirely in code (no samples, no licences needed).
// Usage: node scripts/sound/the-last-hour.mjs  → writes public/audio/the-last-hour.wav (loudness-normalised)
// Every cue time comes from src/projects/the-last-hour/cues.json, shared with the animation.
//
// Arc: an electrical activation and a low, slightly unstable clock hum; dry seconds ticking → desk Foley
// (pencil, paper, chair, phone) → mechanical thunks on each time jump, ticks accelerating, a low rising
// cluster → the warning beep cuts the music dead; exposed ticks → a riser and a fluttering tick into the
// electronic shutdown at 16.00, where everything stops → one low impact at 17.00, then near-silence.
import { readFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SR, makeStereo, noise, biquad, svf, render, envelope, expDecay, reverb, mixInto, writeWav } from './dsp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cues = JSON.parse(readFileSync(join(root, 'src/projects/the-last-hour/cues.json'), 'utf8'));
const DUR = cues.duration;
const FX = cues.sfx;
const ZERO = cues.clock.zero;
const TARGET_LUFS = -16;
const TRUE_PEAK_LIMIT = 0.85; // ≈ −1.4 dBFS sample ceiling before AAC encoding
const TAU = Math.PI * 2;

const dry = makeStereo(DUR);
const room = makeStereo(DUR); // small room send — gated at the shutdown so nothing rings on
const far = makeStereo(DUR); // long dark reverb for the shutdown and the final impact

const sawish = (f, t, n = 6) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += Math.sin(TAU * f * k * t + k * 0.7) / k;
  return s;
};

/** Short burst of filtered noise (Foley grain). */
function burst(t0, dur, { gain = 0.2, f = 2000, q = 1, type = 'bp', pan = 0, seed = 1, attack = 0.002, tau = 0.03, bus = dry, wet = 0 } = {}) {
  const n = noise(seed);
  const flt = biquad(type, f, q);
  const fn = (t) => flt(n()) * (t < attack ? t / attack : expDecay(t - attack, tau));
  render(bus, t0, dur, fn, { gain, pan });
  if (wet > 0) render(room, t0, dur, (() => { const n2 = noise(seed); const f2 = biquad(type, f, q); return (t) => f2(n2()) * (t < attack ? t / attack : expDecay(t - attack, tau)); })(), { gain: gain * wet, pan });
}

// ---- Room tone: faint, throughout; thins to nothing by 19.6 --------------------------------------
{
  const level = envelope([[0, 1], [ZERO, 1], [ZERO + 0.02, 0.55], [17.3, 0.55], [19.6, 0]]);
  const nl = noise(201), nr = noise(202);
  const lpL = biquad('lp', 260), lpR = biquad('lp', 260);
  let bl = 0, br = 0;
  for (let i = 0; i < dry.n; i++) {
    const g = level(i / SR);
    bl = 0.995 * bl + 0.05 * nl();
    br = 0.995 * br + 0.05 * nr();
    dry.L[i] += lpL(bl) * 0.05 * g;
    dry.R[i] += lpR(br) * 0.05 * g;
  }
}

// ---- 0.00 Power-on self-test, in step with the picture (timeline.ts STARTUP): four relay clicks as
// the 8s sweep on (0, 25, 50, 75 ms), a segment buzz under the full 88:88, a hard cut on the blink
// (0.183), then 60:00 locks in (0.217) on a deep electrical thump. -------------------------------
{
  const SWEEP = 0.025, TEST_END = 0.183, LOCK = 0.217;
  [0, 1, 2, 3].forEach((k) => {
    const t0 = k * SWEEP;
    render(dry, t0, 0.03, (t) => (Math.sin(TAU * (2600 - 300 * k) * t) * 0.7 + Math.sin(TAU * 190 * t) * 0.5) * Math.min(1, t / 0.0005) * expDecay(t, 0.004), { gain: 0.12 + 0.02 * k, pan: -0.3 + 0.2 * k });
  });
  const n = noise(11);
  const bp = biquad('bp', 2400, 2);
  render(dry, 0, TEST_END, (t) => {
    const amount = Math.min(1, (t + 0.001) / (4 * SWEEP)); // more segments → more buzz
    const buzz = Math.sign(Math.sin(TAU * 120 * t)) * 0.5 + bp(n()) * 0.6;
    return buzz * amount * Math.min(1, t / 0.002) * Math.min(1, (TEST_END - t) / 0.002);
  }, { gain: 0.09 });
  render(dry, LOCK, 0.9, (t) => {
    const f = 62 * (1 + 0.6 * Math.exp(-t / 0.03));
    return Math.sin(TAU * f * t) * Math.min(1, t / 0.002) * expDecay(t, 0.22);
  }, { gain: 0.62 });
  render(dry, LOCK, 0.03, (t) => Math.sin(TAU * 1500 * t) * expDecay(t, 0.003), { gain: 0.1 });
}

// ---- Clock hum 0.30 → 16.00: low, tonal, slightly unstable; grows a little as the room darkens ---
{
  const level = envelope([[0.3, 0], [0.5, 1], [7, 1], [11, 1.25], [ZERO, 1.45]]);
  const f = svf(1.2);
  render(dry, 0.3, ZERO - 0.3, (t) => {
    const at = t + 0.3;
    const wob = 1 + 0.003 * Math.sin(TAU * 0.7 * at) + 0.002 * Math.sin(TAU * 2.3 * at);
    const v = 0.6 * Math.sin(TAU * 100 * wob * at) + 0.3 * Math.sin(TAU * 200 * wob * at + 1) + 0.12 * Math.sin(TAU * 300 * wob * at);
    return f(v, 500).lp * level(at) * Math.min(1, (ZERO - at) / 0.003);
  }, { gain: 0.07 });
}

// ---- Ticks -----------------------------------------------------------------------------------------
function tick(t0, { gain = 0.22, pitch = 1, pan = 0, seed = 1 } = {}) {
  const n = noise(seed);
  const hp = biquad('bp', 3200 * pitch, 1.6);
  render(dry, t0, 0.06, (t) => (hp(n()) * 0.8 + Math.sin(TAU * 1750 * pitch * t) * 0.5) * Math.min(1, t / 0.0006) * expDecay(t, 0.008), { gain, pan });
  render(room, t0, 0.06, (t) => Math.sin(TAU * 1750 * pitch * t) * expDecay(t, 0.012), { gain: gain * 0.3, pan });
}
const ticks = [];
for (let s = 1.3; s < 7; s += 1) ticks.push({ t: s, g: 0.2 }); // real seconds while he procrastinates
{ // 7 → 11: accelerating from 1/s to ≈2.5/s (a tension device, independent of the display)
  let t = 7.0;
  while (t < 11.0 - 0.05) {
    const u = (t - 7) / 4;
    ticks.push({ t, g: 0.2 + 0.06 * u });
    t += 1 / (1 + 1.5 * u);
  }
}
ticks.push({ t: 12.0, g: 0.34 }, { t: 13.0, g: 0.34 }); // exposed after the beep
{ // 14 → 16: subdividing, merging into a flutter
  let t = 14.0;
  let dt = 0.5;
  while (t < ZERO - 0.012) {
    ticks.push({ t, g: 0.3 });
    t += dt;
    dt = Math.max(0.035, dt * 0.8);
  }
}
ticks.forEach(({ t, g }, i) => tick(t, { gain: g, pitch: i % 2 ? 0.86 : 1, pan: i % 2 ? -0.08 : 0.08, seed: 300 + i }));

// ---- Desk Foley -------------------------------------------------------------------------------------
{ // pencil rolls a little on the wood (3.80)
  const n = noise(21);
  const bp = biquad('bp', 2600, 1.4);
  render(dry, FX.pencilRoll, 0.2, (t) => bp(n()) * (0.5 + 0.5 * Math.sin(TAU * 32 * t)) * Math.min(1, t / 0.01) * expDecay(t, 0.07), { gain: 0.16, pan: -0.15 });
  render(dry, FX.pencilRoll + 0.15, 0.05, (t) => Math.sin(TAU * 900 * t) * expDecay(t, 0.008), { gain: 0.05, pan: -0.15 });
}
// paper slide (4.10)
burst(FX.paperSlide, 0.32, { gain: 0.14, f: 3800, q: 0.7, type: 'hp', attack: 0.06, tau: 0.08, seed: 22, wet: 0.2 });
{ // chair creak as he leans back (4.75)
  const n = noise(23);
  const f = svf(6);
  render(dry, FX.creak, 0.45, (t) => {
    const fc = 330 - 90 * t / 0.45 + 18 * Math.sin(TAU * 13 * t);
    const src = sawish(165 - 40 * t, t, 8) * (0.6 + 0.4 * Math.sin(TAU * 27 * t)) + 0.3 * n();
    return f(src, fc).bp * Math.min(1, t / 0.04) * (t > 0.3 ? expDecay(t - 0.3, 0.06) : 1);
  }, { gain: 0.14, pan: 0.05 });
}
// phone slides off the wood and lifts (5.15–5.30)
burst(FX.phoneSlide, 0.16, { gain: 0.09, f: 1800, q: 0.8, attack: 0.04, tau: 0.06, seed: 24, pan: -0.2 });
render(dry, FX.phoneLift, 0.04, (t) => Math.sin(TAU * 520 * t) * expDecay(t, 0.006), { gain: 0.06, pan: -0.2 });
// soft thumb taps on glass, no UI sounds
FX.taps.forEach((t, i) => burst(t, 0.03, { gain: 0.05, f: 1400, q: 1.2, tau: 0.004, seed: 25 + i }));
// finger taps on the desk (10.2, 10.35)
FX.deskTaps.forEach((t, i) => render(dry, t, 0.08, (x) => (Math.sin(TAU * 240 * x) + 0.4 * Math.sin(TAU * 610 * x)) * expDecay(x, 0.018), { gain: 0.12, pan: -0.1 + 0.05 * i }));
// both hands slam flat on the desk (12.16): a dull double thud on the wood
[0, 0.012].forEach((dt, i) => render(dry, FX.slam + dt, 0.25, (x) => (Math.sin(TAU * (95 + 60 * Math.exp(-x / 0.01)) * x) + 0.35 * Math.sin(TAU * 310 * x)) * Math.min(1, x / 0.001) * expDecay(x, 0.05), { gain: 0.36, pan: i ? 0.12 : -0.12 }));
burst(FX.slam, 0.06, { gain: 0.08, f: 1600, q: 0.8, tau: 0.012, seed: 26, wet: 0.3 });
// pencil snatch (13.55) and chair scraped in (13.70)
burst(FX.snatch, 0.08, { gain: 0.2, f: 2400, q: 1, tau: 0.02, seed: 27, wet: 0.25 });
render(dry, FX.snatch + 0.01, 0.05, (t) => Math.sin(TAU * 700 * t) * expDecay(t, 0.01), { gain: 0.08 });
{
  const n = noise(28);
  const f = svf(3);
  render(dry, FX.scrape, 0.28, (t) => f(n() * (0.6 + 0.4 * Math.sin(TAU * 41 * t)), 520 + 380 * t).bp * Math.min(1, t / 0.02) * expDecay(t, 0.1), { gain: 0.32 });
}

// ---- Time jumps (7.0, 8.3, 9.6): a time-smear swell into a low mechanical thunk ----------------
FX.jumps.forEach((tj, i) => {
  const n = noise(40 + i);
  const f = svf(2);
  render(dry, tj - 0.16, 0.16, (t) => f(n(), 300 + 4000 * (t / 0.16) ** 2).bp * (t / 0.16) ** 2, { gain: 0.1 });
  render(dry, tj, 0.6, (t) => (Math.sin(TAU * (70 + 50 * Math.exp(-t / 0.02)) * t) + 0.3 * Math.sin(TAU * 140 * t)) * Math.min(1, t / 0.002) * expDecay(t, 0.12), { gain: 0.42 });
  render(room, tj, 0.4, (t) => Math.sin(TAU * 140 * t) * expDecay(t, 0.05), { gain: 0.15 });
});

// ---- 7 → 11: unsettling low ambience + a slowly rising low cluster; cut dead at the beep ---------
{
  const BEEP = FX.beep;
  const level = envelope([[7, 0], [8, 0.45], [9.6, 0.7], [BEEP - 0.01, 1]]);
  const f = svf(0.9);
  const notes = [55, 58.27, 61.74, 82.41, 87.31]; // A1 B♭1 B1 E2 F2: a close, uneasy cluster
  render(dry, 7, BEEP - 7, (t) => {
    const at = 7 + t;
    const rise = 1 + 0.06 * ((at - 7) / 4) ** 2; // creeping upward (≈1 semitone)
    let s = 0;
    notes.forEach((n, k) => { s += sawish(n * rise, at + k * 0.11, 5) * (0.8 - 0.1 * k); });
    const sub = Math.sin(TAU * 41 * at) * 0.8 + Math.sin(TAU * 41.7 * at) * 0.6; // beating sub
    const cut = Math.min(1, (BEEP - at) / 0.004); // a hard cut, de-clicked over 4 ms
    return (f(s, 260 + 420 * (at - 7) / 4).lp * 0.55 + sub * 0.5) * level(at) * Math.min(1, t / 0.05) * cut;
  }, { gain: 0.16 });
}

// ---- 11.00 the warning beep; 11.15 a breath-like whoosh on the turn ------------------------------
render(dry, FX.beep, 0.24, (t) => (Math.sign(Math.sin(TAU * 2093 * t)) * 0.35 + Math.sin(TAU * 2093 * t) * 0.65) * Math.min(1, t / 0.002) * (t < 0.2 ? 1 : expDecay(t - 0.2, 0.01)), { gain: 0.13 });
render(room, FX.beep, 0.24, (t) => Math.sin(TAU * 2093 * t) * (t < 0.2 ? 1 : expDecay(t - 0.2, 0.01)), { gain: 0.06 });
{
  const n = noise(51);
  const f = svf(1.5);
  render(dry, 11.12, 0.42, (t) => f(n(), 500 + 1500 * Math.sin(Math.PI * t / 0.42)).bp * Math.sin(Math.PI * t / 0.42) ** 2, { gain: 0.1, pan: -0.2 });
}

// ---- 14 → 16: riser + sparse pulse; cut by the shutdown --------------------------------------------
{
  const n = noise(61);
  const f = svf(2.5);
  render(dry, 14.0, ZERO - 14.0, (t) => {
    const u = t / (ZERO - 14);
    const tone = Math.sin(TAU * (180 * t + 360 * t * u)) * 0.5; // glide 180 → 900 Hz
    return (f(n(), 400 + 3000 * u * u).bp * 0.7 + tone) * u * u * Math.min(1, (ZERO - 14 - t) / 0.003);
  }, { gain: 0.13 });
  [14.0, 14.7, 15.3, 15.75].forEach((tp, i) => render(dry, tp, 0.4, (t) => Math.sin(TAU * (48 + 30 * Math.exp(-t / 0.03)) * t) * Math.min(1, t / 0.003) * expDecay(t, 0.12), { gain: 0.38 + 0.06 * i }));
}

// ---- 16.00 electronic shutdown: falling tone + relay click; everything stops ---------------------
{
  render(dry, ZERO, 0.42, (t) => {
    const ph = TAU * (900 * t - (840 / 2) * (t * t) / 0.42); // 900 → 60 Hz
    return (Math.sin(ph) + 0.25 * Math.sign(Math.sin(ph))) * Math.min(1, t / 0.002) * (1 - t / 0.42) ** 1.5;
  }, { gain: 0.2 });
  render(far, ZERO, 0.42, (t) => Math.sin(TAU * (900 * t - 420 * t * t / 0.42)) * (1 - t / 0.42), { gain: 0.08 });
  burst(ZERO + 0.012, 0.03, { gain: 0.34, f: 3000, q: 0.9, tau: 0.003, seed: 71 }); // relay
  render(dry, ZERO + 0.012, 0.08, (t) => Math.sin(TAU * 180 * t) * expDecay(t, 0.015), { gain: 0.2 });
}

// ---- 17.00 low cinematic impact with a dark tail, then near-silence --------------------------------
{
  render(dry, FX.impact, 2.4, (t) => {
    const f = 44 * (1 + 0.5 * Math.exp(-t / 0.04));
    return (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t)) * Math.min(1, t / 0.004) * expDecay(t, 0.55);
  }, { gain: 0.6 });
  const n = noise(81);
  const lp = biquad('lp', 180);
  render(far, FX.impact, 1.2, (t) => lp(n()) * expDecay(t, 0.25), { gain: 0.5 });
}

// ---- Mix: room reverb gated at the shutdown; far reverb free; final fade by 19.6 ----------------
const roomWet = reverb(room, { decay: 0.8, damp: 0.45 });
const gate = envelope([[0, 1], [ZERO + 0.01, 1], [ZERO + 0.06, 0]]);
for (let i = 0; i < roomWet.n; i++) {
  const g = gate(i / SR);
  roomWet.L[i] *= g;
  roomWet.R[i] *= g;
}
mixInto(dry, roomWet, 1.0);
mixInto(dry, reverb(far, { decay: 0.9, damp: 0.6 }), 1.0);
const fade = envelope([[0, 1], [18.6, 1], [19.6, 0]]);
for (let i = 0; i < dry.n; i++) {
  const g = fade(i / SR) ** 2;
  dry.L[i] *= g;
  dry.R[i] *= g;
}

// ---- Write, then loudness-normalise with FFmpeg (measure → gain → peak limiter) -----------------
const outDir = join(root, 'public/audio');
mkdirSync(outDir, { recursive: true });
const raw = join(outDir, 'the-last-hour.raw.wav');
const out = join(outDir, 'the-last-hour.wav');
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
console.log(`the-last-hour.wav: raw ${before.I.toFixed(1)} LUFS → ${after.I.toFixed(1)} LUFS, true peak ${after.tp.toFixed(1)} dBFS`);
