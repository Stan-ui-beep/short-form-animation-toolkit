// Minimal, dependency-free DSP toolkit for project-generated sound design.
// Everything is deterministic (seeded noise), so a re-run produces the identical WAV.
import { writeFileSync } from 'node:fs';

export const SR = 48000;

export function makeStereo(seconds) {
  const n = Math.ceil(seconds * SR);
  return { L: new Float32Array(n), R: new Float32Array(n), n };
}

/** Seeded PRNG (mulberry32) → white noise in [-1, 1]. */
export function noise(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

/** RBJ biquad. type: 'lp' | 'hp' | 'bp' (constant peak gain). */
export function biquad(type, freq, q = 0.707) {
  const w = (2 * Math.PI * freq) / SR;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lp') [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  else if (type === 'hp') [b0, b1, b2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2];
  else [b0, b1, b2] = [alpha, 0, -alpha];
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

/** Add `fn(tLocal, i)` into a buffer from time t0 for dur seconds, with gain and pan (-1..1). */
export function render(buf, t0, dur, fn, { gain = 1, pan = 0 } = {}) {
  const start = Math.max(0, Math.floor(t0 * SR));
  const end = Math.min(buf.n, Math.floor((t0 + dur) * SR));
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = start; i < end; i++) {
    const v = fn((i - start) / SR, i);
    buf.L[i] += v * gl;
    buf.R[i] += v * gr;
  }
}

/** Piecewise-linear envelope over absolute time: points = [[t, v], ...]. */
export function envelope(points) {
  return (t) => {
    if (t <= points[0][0]) return points[0][1];
    for (let k = 1; k < points.length; k++) {
      if (t <= points[k][0]) {
        const [ta, va] = points[k - 1];
        const [tb, vb] = points[k];
        return va + ((vb - va) * (t - ta)) / (tb - ta);
      }
    }
    return points[points.length - 1][1];
  };
}

export const expDecay = (t, tau) => Math.exp(-t / tau);
export const attackDecay = (t, attack, tau) => (t < attack ? t / attack : Math.exp(-(t - attack) / tau));
export const dbToGain = (db) => Math.pow(10, db / 20);

/** Small stereo room reverb (Schroeder/Freeverb-style). Returns a processed copy. */
export function reverb(buf, { decay = 0.82, damp = 0.35, mix = 1 } = {}) {
  const out = makeStereo(buf.n / SR);
  const combsL = [1557, 1617, 1491, 1422, 1277, 1356];
  const allp = [556, 441, 341];
  const chan = (input, output, spread) => {
    const combs = combsL.map((d) => ({ buf: new Float32Array(Math.round((d + spread) * (SR / 44100))), i: 0, lp: 0 }));
    const aps = allp.map((d) => ({ buf: new Float32Array(Math.round((d + spread) * (SR / 44100))), i: 0 }));
    for (let n = 0; n < input.length; n++) {
      const x = input[n] * 0.12;
      let acc = 0;
      for (const c of combs) {
        const y = c.buf[c.i];
        c.lp = y * (1 - damp) + c.lp * damp;
        c.buf[c.i] = x + c.lp * decay;
        c.i = (c.i + 1) % c.buf.length;
        acc += y;
      }
      for (const a of aps) {
        const y = a.buf[a.i];
        const v = -acc + y;
        a.buf[a.i] = acc + y * 0.5;
        a.i = (a.i + 1) % a.buf.length;
        acc = v;
      }
      output[n] = acc * mix;
    }
  };
  chan(buf.L, out.L, 0);
  chan(buf.R, out.R, 23);
  return out;
}

export function mixInto(dst, src, gain = 1) {
  for (let i = 0; i < dst.n; i++) {
    dst.L[i] += src.L[i] * gain;
    dst.R[i] += src.R[i] * gain;
  }
}

/** Write 16-bit PCM stereo WAV (with simple TPDF dither). */
export function writeWav(path, buf) {
  const dataBytes = buf.n * 4;
  const b = Buffer.alloc(44 + dataBytes);
  b.write('RIFF', 0); b.writeUInt32LE(36 + dataBytes, 4); b.write('WAVE', 8);
  b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(dataBytes, 40);
  const dither = noise(7);
  for (let i = 0; i < buf.n; i++) {
    for (const [k, ch] of [[0, buf.L], [1, buf.R]]) {
      const d = (dither() + dither()) / 65536;
      const v = Math.max(-1, Math.min(1, ch[i] + d));
      b.writeInt16LE(Math.round(v * 32767), 44 + i * 4 + k * 2);
    }
  }
  writeFileSync(path, b);
}

/**
 * Topology-preserving state-variable filter with a per-sample cutoff (no clicks when swept).
 * Returns (x, fc) => { lp, bp, hp }.
 */
export function svf(q = 0.707) {
  let ic1 = 0, ic2 = 0;
  const k = 1 / q;
  return (x, fc) => {
    const g = Math.tan((Math.PI * Math.min(fc, SR * 0.45)) / SR);
    const a1 = 1 / (1 + g * (g + k));
    const a2 = g * a1;
    const a3 = g * a2;
    const v3 = x - ic2;
    const v1 = a1 * ic1 + a2 * v3;
    const v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1;
    ic2 = 2 * v2 - ic2;
    return { lp: v2, bp: v1, hp: x - k * v1 - v2 };
  };
}
