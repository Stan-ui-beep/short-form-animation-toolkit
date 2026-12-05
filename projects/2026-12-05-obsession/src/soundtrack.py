"""OBSESSION — original soundtrack, synthesised from scratch (no samples, no third-party audio).

120 BPM, 4/4, D minor, half-time feel. Dark, aggressive from the first sample; no SFX.
Arc (storyboard rev 2 §6): 0 s full start → 4 s hats + toms → 8 s heavy downbeat → 13 s build
→ 14.75 s choke → 15.0 s re-entry → 16 s final drop → 20.0 s hard cut (10 ms de-click only).

Usage: python3 soundtrack.py <out.wav>   (deterministic: fixed RNG seeds)
"""
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 20.0
N = int(SR * DUR)
BPM = 120
BEAT = 60 / BPM  # 0.5 s
BAR = 4 * BEAT  # 2.0 s
rng = np.random.default_rng(20261205)

L = np.zeros(N)
R = np.zeros(N)


def t_axis(n):
    return np.arange(n) / SR


def place(sig, start, gain=1.0, pan=0.0):
    """Mix a mono signal at time `start` with constant-power pan (-1 left … +1 right)."""
    i = int(round(start * SR))
    if i >= N:
        return
    sig = sig[: N - i]
    a = (pan + 1) * np.pi / 4
    L[i : i + len(sig)] += sig * gain * np.cos(a)
    R[i : i + len(sig)] += sig * gain * np.sin(a)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)


def env(n, attack, decay):
    t = t_axis(n)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- instruments
def kick(big=1.0):
    n = int(0.6 * SR)
    t = t_axis(n)
    f = 42 + 110 * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.32 * big))
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t / 0.004) * 0.35
    return np.tanh(2.2 * (body + click)) * 0.9


def snare(big=1.0):
    n = int(0.7 * SR)
    t = t_axis(n)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.07) * 0.7
    noise = bp(rng.standard_normal(n), 900, 7000) * np.exp(-t / (0.16 * big))
    clap = sum(bp(rng.standard_normal(n), 1000, 4000) * np.exp(-np.clip(t - d, 0, None) / 0.02) * (t >= d) for d in (0, 0.011, 0.023))
    room = lp(rng.standard_normal(n), 3000) * np.exp(-t / 0.45) * 0.12
    return np.tanh(1.6 * (tone + noise * 0.8 + clap * 0.35 + room)) * 0.75


def tom(pitch=70, decay=0.4):
    n = int(1.0 * SR)
    t = t_axis(n)
    f = pitch * (1 + 0.6 * np.exp(-t / 0.03))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / decay)
    skin = lp(rng.standard_normal(n), 900) * np.exp(-t / 0.05) * 0.5
    return np.tanh(1.8 * (body + skin)) * 0.8


def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    t = t_axis(n)
    x = hp(rng.standard_normal(n), 7000, 4) * np.exp(-t / (0.08 if open_ else 0.014))
    metal = np.sign(np.sin(2 * np.pi * 5400 * t)) * np.sign(np.sin(2 * np.pi * 7900 * t)) * np.exp(-t / 0.01) * 0.15
    return (x + metal) * 0.35


def boom(length=2.4):
    """Low cinematic hit: sub drop + filtered noise body."""
    n = int(length * SR)
    t = t_axis(n)
    f = 28 + 55 * np.exp(-t / 0.25)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    body = lp(rng.standard_normal(n), 220, 4) * np.exp(-t / 0.35) * 1.2
    crack = bp(rng.standard_normal(n), 300, 3000) * np.exp(-t / 0.05) * 0.5
    return np.tanh(1.5 * (sub + body + crack)) * 0.9


def bass808(note, length, drive=2.5):
    n = int(length * SR)
    t = t_axis(n)
    f0 = midi(note)
    f = f0 * (1 + 0.5 * np.exp(-t / 0.025))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = np.clip(t / 0.003, 0, 1) * np.clip((length - t) / 0.03, 0, 1)
    return np.tanh(drive * x) * e * 0.55


def saw(freq, n, detune=0.0):
    t = t_axis(n)
    ph = (freq * (1 + detune) * t) % 1.0
    return 2 * ph - 1


def stab(note, length, cutoff=900):
    """Distorted low synth stab for the ostinato."""
    n = int(length * SR)
    f = midi(note)
    x = saw(f, n) + saw(f, n, 0.006) + 0.5 * saw(f / 2, n)
    x = lp(np.tanh(3.0 * x), cutoff, 2)
    return x * env(n, 0.004, length * 0.6) * 0.32


def pad(notes, length, cutoff=700):
    n = int(length * SR)
    t = t_axis(n)
    l = sum(saw(midi(m), n, -0.004) + saw(midi(m), n, 0.003) for m in notes)
    r = sum(saw(midi(m), n, 0.004) + saw(midi(m), n, -0.002) for m in notes)
    e = np.clip(t / 0.05, 0, 1) * np.clip((length - t) / 0.08, 0, 1)
    lfo = 1 + 0.15 * np.sin(2 * np.pi * 0.15 * t)
    return lp(l, cutoff, 4) * e * lfo * 0.05, lp(r, cutoff, 4) * e * lfo * 0.05


def riser(length):
    n = int(length * SR)
    t = t_axis(n)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    # sweep a band-pass upward in 16 steps
    steps = 16
    seg = n // steps
    for k in range(steps):
        lo = 300 * 2 ** (k * 4.5 / steps)
        out[k * seg : (k + 1) * seg] = bp(x, lo, min(lo * 2.2, 20000))[k * seg : (k + 1) * seg]
    return out * (t / length) ** 2 * 0.5


# ---------------------------------------------------------------- arrangement
D2, F2, G2, A2, Bb1, C2, D3, A1 = 38, 41, 43, 45, 34, 36, 50, 33

# Opening impact on the very first sample (music, not an SFX), and the 8.0 s heavy downbeat.
place(boom(2.6), 0.0, 1.0)
place(boom(2.0), 8.0, 0.85)
place(boom(3.0), 16.0, 1.0)

choke = (14.75, 15.0)


def in_choke(x):
    return choke[0] <= x < choke[1]


bass_roots = [D2, D2, Bb1, A1]  # per bar, cycling
for bar in range(10):
    t0 = bar * BAR
    root = bass_roots[bar % 4]
    final = t0 >= 16.0
    # half-time kit: kick on 1, the "a" of 2 and the "and" of 3; snare on 3
    for k in (0.0, 0.75, 1.5) + ((1.75,) if bar >= 4 else ()):
        if not in_choke(t0 + k):
            place(kick(1.2 if final else 1.0), t0 + k, 0.95)
    if not in_choke(t0 + 1.0):
        place(snare(1.3 if final else 1.0), t0 + 1.0, 0.8)
    if bar >= 6 and not in_choke(t0 + 1.875):
        place(snare(0.6), t0 + 1.875, 0.35, 0.15)  # ghost pickup
    # 808 follows the kicks
    for k, length in ((0.0, 0.7), (0.75, 0.45), (1.5, 0.45)):
        if not in_choke(t0 + k):
            place(bass808(root - 12, length, 3.2 if final else 2.5), t0 + k, 1.0 if final else 0.9)
    # distorted 8th-note ostinato, steps up from bar 2
    pattern = [0, 0, 12, 0, 3, 0, 7, 5] if bar < 2 else [0, 0, 12, 0, 3, 5, 7, 10]
    for i, iv in enumerate(pattern):
        tt = t0 + i * 0.25
        if not in_choke(tt):
            place(stab(root + iv, 0.24, 1400 if final else 900 + 60 * bar), tt, 0.9, -0.15 if i % 2 else 0.15)
    # dark drone pad, one chord per bar
    chord = {D2: [50, 53, 57, 62], Bb1: [46, 50, 53, 58], A1: [45, 49, 52, 57]}[root]
    pl, pr = pad(chord, BAR, 900 if final else 650)
    i = int(t0 * SR)
    L[i : i + len(pl)] += pl
    R[i : i + len(pr)] += pr

# hats: 16ths from 4 s, accented; 32nd bursts in the final drop
for k in range(int((DUR - 4.0) / 0.125)):
    tt = 4.0 + k * 0.125
    if in_choke(tt):
        continue
    acc = 1.0 if k % 2 == 0 else 0.55
    place(hat(open_=(k % 8 == 6)), tt, 0.5 * acc, 0.35 if k % 2 else -0.2)
    if tt >= 16.0:
        place(hat(), tt + 0.0625, 0.3, -0.35)

# taiko-style tom fills at the end of phrases and the build
for tt, p in [(3.5, 82), (3.75, 70), (7.5, 82), (7.625, 76), (7.75, 70), (7.875, 62),
              (11.5, 82), (11.75, 70), (13.0, 70), (13.5, 70), (14.0, 76), (14.25, 76),
              (14.5, 82), (14.625, 82), (15.5, 70), (15.75, 62), (17.75, 76), (19.5, 82), (19.75, 70)]:
    if not in_choke(tt):
        place(tom(p), tt, 0.7, 0.25 if p > 75 else -0.25)

# build: snare roll density rises 13 → 14.75
tt = 13.0
while tt < 14.75:
    gap = 0.25 if tt < 13.75 else 0.125 if tt < 14.375 else 0.0625
    place(snare(0.5), tt, 0.25 + 0.35 * (tt - 13.0) / 1.75, 0.1)
    tt += gap
place(riser(1.75), 13.0, 0.9)

# ---------------------------------------------------------------- master
mix = np.stack([L, R], axis=1)
mix = hp(mix.T, 25, 2).T  # clear sub-rumble below the music
# section energy arc (dB, before the glue clipper) so the final drop lands bigger
tt = np.arange(N) / SR
arc_db = np.interp(tt, [0, 4, 8, 13, 15.9, 16.0, 20], [-2.5, -1.8, -1.0, -0.5, 0.5, 2.0, 2.0])
mix *= (10 ** (arc_db / 20))[:, None]
drive = 1.4
mix = np.tanh(drive * mix) / np.tanh(drive)  # glue / soft clip
# 14.75–15.0 s choke: the whole track drops out for a breath before the push-in
g = np.ones(N)
c0, c1 = int(choke[0] * SR), int(choke[1] * SR)
r = int(0.012 * SR)
g[c0:c1] = 0.04
g[c0 : c0 + r] = np.linspace(1, 0.04, r)
g[c1 - int(0.003 * SR) : c1] = np.linspace(0.04, 1, int(0.003 * SR))
mix *= g[:, None]
# hard cut at exactly 20.0 s with a 10 ms de-click only
fade = int(0.010 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
peak = np.max(np.abs(mix))
mix = mix / peak * 0.89  # ~-1 dBFS before loudness normalisation
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
print(f'wrote {sys.argv[1]}: {len(mix) / SR:.3f} s, peak before norm {peak:.2f}')
