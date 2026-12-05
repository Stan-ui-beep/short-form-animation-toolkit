"""THE MAN WHO NEVER SAID NO — sound effects and environmental audio, synthesised from scratch.

No music of any kind: no instruments, no pads, no drones, no melodic or rhythmic beds. Everything here is
filtered noise and short physical impacts (footsteps, paper, cardboard, doors, wind, traffic, breath).
No samples or third-party audio are used.

Usage: python3 sfx.py <cues.json> <out.wav> [gain_db]
  cues.json: footstep times extracted from the animation by qc.ts (so steps land on foot contacts).
Deterministic: fixed RNG seeds.
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 30.0
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(20261205)

# ---- timeline (seconds) mirrored from timeline.ts ----
CUT = [0.0, 1.1, 2.7, 4.0, 8.0, 12.0, 13.3, 14.7, 16.0, 18.0, 19.8, 21.0, 24.0, 27.0, 29.6, 30.0]
PHONE_BUZZ = [(0.0, 0.18), (0.25, 0.42)]
DOOR_OPEN_01 = 3.55
BAG_LIFT = 5.55
NEIGHBOUR_DOOR = 7.6
BOX_THUD = 10.45
KNOCKS = [17.0, 17.22, 17.44]
NOTE_FLUTTER = 18.25
DROP_ITEMS = [24.42, 24.55, 24.66, 24.8]
BREATH_IN = 27.35
BREATH_OUT = 28.25
SILENCE_FROM = 29.0  # complete digital silence from here to the end (incl. the cut to black at 29.6)


def t_axis(n):
    return np.arange(n) / SR


def place(sig, start, gain=1.0, pan=0.0):
    """Mix a mono signal at `start` s with constant-power pan (-1 left … +1 right)."""
    i = int(round(start * SR))
    if i >= N or gain == 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: N - i]
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    L[i : i + len(sig)] += sig * gain * np.cos(a)
    R[i : i + len(sig)] += sig * gain * np.sin(a)


def bed(sig, start, end, gain, pan=0.0, fade=0.03):
    """Ambience between start and end with short fades (cut-synced)."""
    n = int(round((end - start) * SR))
    s = sig[:n].copy()
    f = max(1, int(fade * SR))
    ramp = np.linspace(0, 1, f)
    s[:f] *= ramp
    s[-f:] *= ramp[::-1]
    place(s, start, gain, pan)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def brown(sec):
    w = noise(sec)
    b = np.cumsum(w)
    b = hp(b, 20)
    return b / (np.max(np.abs(b)) + 1e-9)


def env(n, a, d):
    t = t_axis(n)
    return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-t / d)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def room(x, size=0.25, mix=0.18, damp=3500):
    """Small diffuse reflection tail (exponential noise IR) — no pitch content."""
    n = int(size * SR)
    ir = rng.standard_normal(n) * np.exp(-t_axis(n) / (size / 5))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    wet = fftconvolve(x, ir)
    out = np.zeros(len(wet))
    out[: len(x)] += x
    return out + wet * mix


def smooth_mod(sec, rate, depth, seed):
    r = np.random.default_rng(seed)
    k = int(sec * rate) + 3
    pts = r.uniform(1 - depth, 1, k)
    xs = np.linspace(0, sec, k)
    return np.interp(t_axis(int(sec * SR)), xs, pts)


# ---------------------------------------------------------------- foley generators
def footstep(surface='pavement', weight=1.0):
    n = int(0.22 * SR)
    t = t_axis(n)
    if surface == 'wood':
        thump = lp(rng.standard_normal(n), 160) * env(n, 0.002, 0.03) * 3.0
        click = bp(rng.standard_normal(n), 900, 4000) * env(n, 0.0005, 0.012) * 0.5
        s = thump + click
    else:
        heel = lp(rng.standard_normal(n), 220) * env(n, 0.002, 0.025) * 2.2
        grit = bp(rng.standard_normal(n), 1200 + rng.uniform(-200, 300), 6000) * env(n, 0.001, 0.03) * 0.45
        scuff = bp(rng.standard_normal(n), 600, 3000) * np.exp(-((t - 0.05) / 0.025) ** 2) * 0.18
        s = heel + grit + scuff
    return norm(s) * weight


def paper_rustle(sec, density=30, bright=1.0, seed=1):
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    out = np.zeros(n)
    for _ in range(int(density * sec)):
        i = r.integers(0, n)
        m = int(r.uniform(0.004, 0.03) * SR)
        burst = r.standard_normal(m) * np.exp(-np.linspace(0, 6, m))
        out[i : i + m] += burst[: n - i] * r.uniform(0.3, 1.0)
    out = bp(out, 1500 * bright, 9000)
    return norm(out)


def fabric(sec, seed=2):
    n = int(sec * SR)
    s = bp(np.random.default_rng(seed).standard_normal(n), 300, 3000) * smooth_mod(sec, 18, 0.9, seed)
    s *= np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return norm(s)


def cardboard_thud(big=1.0):
    n = int(0.5 * SR)
    body = lp(rng.standard_normal(n), 180) * env(n, 0.002, 0.07 * big) * 3
    box = bp(rng.standard_normal(n), 220, 1100) * env(n, 0.001, 0.05) * 1.2
    flap = bp(rng.standard_normal(n), 1500, 5000) * env(n, 0.003, 0.02) * 0.3
    return norm(body + box + flap)


def cardboard_scrape(sec, seed=3):
    n = int(sec * SR)
    s = bp(np.random.default_rng(seed).standard_normal(n), 400, 2500) * smooth_mod(sec, 30, 0.8, seed)
    s *= np.sin(np.pi * np.linspace(0, 1, n))
    return norm(s)


def knock():
    n = int(0.35 * SR)
    t = t_axis(n)
    # wood door: broadband noise through a resonant-ish band, plus a low body thump (noise-based, unpitched)
    body = lp(rng.standard_normal(n), 260) * env(n, 0.001, 0.05) * 3
    wood = bp(rng.standard_normal(n), 350, 1400) * env(n, 0.0005, 0.035) * 1.5
    click = hp(rng.standard_normal(n), 3000) * env(n, 0.0002, 0.004) * 0.4
    return room(norm(body + wood + click), 0.35, 0.25)


def latch():
    n = int(0.12 * SR)
    a = bp(rng.standard_normal(n), 2000, 7000) * env(n, 0.0002, 0.006)
    b = np.zeros(n)
    k = int(0.035 * SR)
    b[k:] = bp(rng.standard_normal(n - k), 1500, 6000) * env(n - k, 0.0002, 0.01) * 0.8
    return norm(a + b)


def door_swing(sec=0.6, seed=4):
    n = int(sec * SR)
    air = lp(np.random.default_rng(seed).standard_normal(n), 500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    rub = bp(np.random.default_rng(seed + 1).standard_normal(n), 250, 900) * smooth_mod(sec, 12, 0.85, seed) * np.sin(np.pi * np.linspace(0, 1, n))
    return norm(air * 0.8 + rub * 0.5)


def door_close():
    n = int(0.5 * SR)
    thud = lp(rng.standard_normal(n), 140) * env(n, 0.002, 0.08) * 3
    lt = latch()
    click = np.pad(lt, (0, max(0, n - len(lt))))[:n] * 0.4
    return room(norm(thud + click), 0.3, 0.2)


def phone_buzz(sec):
    """Phone motor rattling on a wooden table: motor noise amplitude-chopped at the motor rate."""
    n = int(sec * SR)
    t = t_axis(n)
    chop = (np.sin(2 * np.pi * 172 * t) > 0).astype(float)
    rattle = bp(rng.standard_normal(n), 180, 2500) * chop
    table = lp(rng.standard_normal(n), 220) * chop * 0.8
    e = np.clip(t / 0.01, 0, 1) * np.clip((sec - t) / 0.015, 0, 1)
    return norm((rattle + table) * e)


def breath(sec, out=False, seed=6):
    n = int(sec * SR)
    x = np.linspace(0, 1, n)
    shape = np.sin(np.pi * x) ** (1.2 if out else 2.0) * (1 - 0.4 * x if out else 0.6 + 0.4 * x)
    s = bp(np.random.default_rng(seed).standard_normal(n), 350 if out else 500, 2200 if out else 3200) * shape
    s = lp(s, 2600)
    return norm(s)


def wind(sec, seed=7, gusty=0.6):
    n = int(sec * SR)
    s = bp(np.random.default_rng(seed).standard_normal(n), 120, 900) * smooth_mod(sec, 0.8, gusty, seed)
    return norm(s)


def traffic(sec, seed=8):
    b = lp(brown(sec), 300)
    hiss = bp(np.random.default_rng(seed).standard_normal(int(sec * SR)), 400, 2500) * 0.08
    return norm((b + hiss[: len(b)]) * smooth_mod(sec, 0.5, 0.4, seed))


def car_pass(sec=2.2, seed=9):
    n = int(sec * SR)
    x = np.linspace(-1, 1, n)
    amp = 1 / (1 + 6 * x ** 2)
    s = np.random.default_rng(seed).standard_normal(n)
    lo = lp(s, 380) * amp
    hi = bp(s, 600, 2200) * amp ** 2 * 0.3
    return norm(lo + hi), x


def roomtone(sec, seed=10):
    return norm(lp(brown(sec), 160) + 0.02 * bp(np.random.default_rng(seed).standard_normal(int(sec * SR)), 200, 1200))


def object_drop(kind):
    n = int(0.4 * SR)
    if kind == 'tin':
        # short metallic tick: noise bursts through a high band (inharmonic, decays in ~30 ms)
        s = bp(rng.standard_normal(n), 2500, 9000) * env(n, 0.0002, 0.012) * 0.7 + lp(rng.standard_normal(n), 300) * env(n, 0.001, 0.02)
        roll = bp(rng.standard_normal(n), 1500, 6000) * smooth_mod(0.4, 40, 0.95, 11) * np.exp(-t_axis(n) / 0.12) * 0.15
        s = s + roll
    else:
        s = lp(rng.standard_normal(n), 240) * env(n, 0.001, 0.03) * 2 + bp(rng.standard_normal(n), 500, 2000) * env(n, 0.0005, 0.015) * 0.4
    return norm(s)


def tear():
    n = int(0.25 * SR)
    s = bp(rng.standard_normal(n), 800, 6000) * smooth_mod(0.25, 160, 1.0, 12) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
    return norm(s)


def shutter(sec, seed=13):
    """Roll-down shop shutter: dense slat clatter (noise bursts at ~14 Hz) over a rough rumble."""
    n = int(sec * SR)
    t = t_axis(n)
    r = np.random.default_rng(seed)
    out = lp(r.standard_normal(n), 400) * 0.3
    period = 1 / 14
    k = 0.0
    while k < sec:
        i = int(k * SR)
        m = int(0.03 * SR)
        burst = bp(r.standard_normal(m), 1200, 6000) * np.exp(-np.linspace(0, 7, m)) * r.uniform(0.4, 1)
        out[i : i + m] += burst[: n - i]
        k += period * r.uniform(0.8, 1.2)
    return norm(out * smooth_mod(sec, 3, 0.5, seed))


def creak(sec, seed=14):
    n = int(sec * SR)
    s = bp(np.random.default_rng(seed).standard_normal(n), 250, 1200) * smooth_mod(sec, 60, 0.98, seed) * np.sin(np.pi * np.linspace(0, 1, n))
    return norm(s)


def birds(sec, count, seed):
    """A few far-away chirps behind glass/distance — short unpitched-sounding noise sweeps, very low."""
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    out = np.zeros(n)
    for _ in range(count):
        i = r.integers(0, max(1, n - int(0.2 * SR)))
        m = int(r.uniform(0.04, 0.09) * SR)
        f0 = r.uniform(3000, 4500)
        burst = bp(r.standard_normal(m), f0, f0 + 900) * np.sin(np.pi * np.linspace(0, 1, m)) ** 2
        out[i : i + m] += burst
    return norm(lp(out, 6000))


# ---------------------------------------------------------------- ambience beds (cut-synced)
def ambience():
    # 01 bedroom: room tone + faint birds through the window; the door lets the street in at 3.55
    bed(roomtone(4.0), 0.0, 4.0, 0.035)
    bed(birds(4.0, 4, 31), 0.0, 4.0, 0.012, pan=-0.4)
    street_leak = traffic(1.0, 32)
    e = np.clip((t_axis(len(street_leak)) - 0.0) / 0.4, 0, 1)
    place(street_leak[: int(0.45 * SR)] * e[: int(0.45 * SR)], DOOR_OPEN_01, 0.03)
    # 02–03 daytime street; 04 busier late afternoon
    bed(traffic(4.0, 33), 4.0, 8.0, 0.055)
    bed(birds(4.0, 5, 34), 4.0, 8.0, 0.01, pan=0.5)
    c, x = car_pass(2.4, 35)
    place(c, 4.9, 0.035, pan=-0.3)
    bed(traffic(4.0, 36), 8.0, 12.0, 0.06)
    c, _ = car_pass(2.0, 37)
    place(c, 10.8, 0.03, pan=0.4)
    for (a, b), g, s in zip([(12.0, 13.3), (13.3, 14.7), (14.7, 16.0)], [0.07, 0.065, 0.06], [38, 39, 40]):
        bed(traffic(b - a, s), a, b, g)
    bed(wind(4.0, 41, 0.5), 12.0, 16.0, 0.012)
    # 05 evening at the house: quieter, then near-silence for the note and his reaction
    bed(traffic(2.0, 42), 16.0, 18.0, 0.03)
    bed(wind(2.0, 43), 16.0, 18.0, 0.015)
    bed(wind(1.8, 44, 0.8), 18.0, 19.8, 0.014)
    bed(wind(1.2, 45, 0.6), 19.8, 21.0, 0.008)
    # 06 dusk street; 07 almost empty street at night
    bed(traffic(3.0, 46), 21.0, 24.0, 0.035)
    bed(wind(3.0, 47), 21.0, 24.0, 0.01)
    bed(traffic(3.0, 48), 24.0, 27.0, 0.02)
    bed(wind(3.0, 49, 0.7), 24.0, 27.0, 0.012)
    # 08 close-up: the world falls away — faint night air fading to nothing before SILENCE_FROM
    tail = wind(2.0, 50, 0.4) * 0.6 + traffic(2.0, 51) * 0.4
    fade = np.clip(1 - t_axis(len(tail)) / (SILENCE_FROM - 27.0), 0, 1) ** 1.5
    place(tail * fade, 27.0, 0.012)


# ---------------------------------------------------------------- foley
def foley(steps):
    # footsteps from the animation's own foot contacts
    level = {'P': 0.11, 'neighbour': 0.06, 'shopkeeper': 0.08, 'mover': 0.08, 'stranger': 0.08}
    pans = {'P': 0.0, 'neighbour': 0.25, 'shopkeeper': 0.3, 'mover': 0.3, 'stranger': -0.3}
    for s in steps:
        t = s['t']
        surface = 'wood' if t < 4.0 else 'pavement'
        g = level.get(s['who'], 0.07)
        if s['who'] == 'P':
            # energetic early, heavier and quieter as the day wears on
            g *= 1.15 if t < 8 else 1.0 if t < 16 else 0.8
        place(room(footstep(surface, 1.0), 0.2, 0.12 if t < 4 else 0.05), t - 0.004, g * rng.uniform(0.85, 1.1), pans.get(s['who'], 0))
    # montage passers through the held door (scene 04c) — 3 people, ~3 steps each
    for i, t0 in enumerate([14.7, 15.05, 15.45]):
        for k in range(3):
            place(footstep('pavement'), t0 - 0.05 + k * 0.29, 0.06, 0.35 - i * 0.1)

    # 01 phone + getting up + door
    for a, b in PHONE_BUZZ:
        place(phone_buzz(b - a), a, 0.11, 0.25)
    place(fabric(0.25, 61), 0.62, 0.05, 0.2)
    place(bp(noise(0.05), 2000, 8000) * env(int(0.05 * SR), 0.0005, 0.008), 0.72, 0.05, 0.25)  # phone lifted off the table
    place(creak(0.3, 62), 2.66, 0.05, -0.2)  # bed springs as he gets up
    place(fabric(0.35, 63), 2.68, 0.06)
    place(fabric(0.2, 64), 2.92, 0.05, 0.2)  # phone into pocket
    place(latch(), 3.46, 0.09, 0.45)
    place(door_swing(0.55, 65), DOOR_OPEN_01, 0.08, 0.45)

    # 02 groceries
    place(paper_rustle(0.6, 25, 1.0, 66), 4.05, 0.05, 0.3)
    place(paper_rustle(0.3, 30, 1.0, 67), 4.9, 0.04, 0.3)
    place(paper_rustle(0.45, 50, 1.0, 68), BAG_LIFT - 0.05, 0.09, 0.15)
    for k in range(5):
        place(paper_rustle(0.12, 60, 1.1, 69 + k), 6.0 + k * 0.24, 0.035, 0.1)
    place(paper_rustle(0.3, 50, 1.0, 75), 7.3, 0.07, 0.25)
    place(lp(noise(0.2), 200) * env(int(0.2 * SR), 0.002, 0.03), 7.36, 0.06, 0.25)  # bags set down
    place(latch(), NEIGHBOUR_DOOR - 0.06, 0.07, 0.45)
    place(door_swing(0.5, 76), NEIGHBOUR_DOOR, 0.06, 0.45)
    place(fabric(0.18, 77), 7.72, 0.04, 0.1)  # the pat on his arm

    # 03 boxes
    place(fabric(0.2, 78), 8.4, 0.03)  # sleeve back from the watch
    place(fabric(0.2, 79), 9.45, 0.03)
    place(cardboard_scrape(0.3, 80), 10.28, 0.07, 0.15)
    place(cardboard_scrape(0.25, 81), 10.12, 0.05, 0.35)  # shopkeeper grabs the extra box
    place(cardboard_thud(1.0), BOX_THUD, 0.2, 0.15)
    for k in range(4):
        place(creak(0.18, 82 + k) * 0.6 + cardboard_scrape(0.18, 90 + k) * 0.4, 10.75 + k * 0.32, 0.03, 0.15)

    # 04 montage: sofa, ladder, door
    place(creak(0.5, 95), 12.05, 0.04, 0.0)
    place(fabric(0.5, 96), 12.4, 0.035)
    place(creak(0.4, 97), 12.75, 0.035)
    for k, tt in enumerate([13.35, 13.8, 14.25]):
        place(bp(noise(0.08), 1500, 7000) * env(int(0.08 * SR), 0.0003, 0.012), tt, 0.05, 0.2)  # ladder rattle
        place(creak(0.2, 98 + k), tt + 0.02, 0.03, 0.2)
    place(fabric(0.25, 101), 13.95, 0.035)  # glance at the watch
    place(door_swing(0.6, 102), 14.72, 0.05, 0.3)
    place(fabric(0.25, 103), 15.6, 0.035)

    # 05 knocks, then the note
    for k in KNOCKS:
        place(knock(), k, 0.18, 0.35)
    place(paper_rustle(0.45, 70, 1.3, 104), NOTE_FLUTTER, 0.03, 0.1)
    place(wind(0.8, 105, 0.3) * np.sin(np.pi * np.linspace(0, 1, int(0.8 * SR))), NOTE_FLUTTER - 0.15, 0.02)

    # 06 shutter coming down, a door closing
    sh = shutter(3.0, 106)
    pan_env = np.linspace(-0.2, 0.45, len(sh))
    lvl = np.interp(t_axis(len(sh)), [0, 1.2, 2.0, 2.4, 3.0], [0.25, 0.5, 1.0, 0.8, 0.5])
    place(sh * lvl, 21.0, 0.05, -0.1)
    place(door_close(), 22.72, 0.06, 0.5)

    # 07 the bag gives way
    place(tear(), 24.36, 0.08, -0.25)
    for t0, kind, pan in zip(DROP_ITEMS, ['orange', 'tin', 'apple', 'orange'], [-0.2, -0.1, 0.0, 0.1]):
        place(object_drop(kind), t0, 0.12, pan)
    place(fabric(0.3, 107), 24.55, 0.06)  # he crouches straight away
    place(fabric(0.3, 108), 24.72, 0.05, -0.25)
    for tt in [24.98, 25.12, 25.22, 25.45]:
        place(lp(noise(0.06), 400) * env(int(0.06 * SR), 0.001, 0.012), tt, 0.04)  # items picked off the pavement
    place(fabric(0.35, 109), 25.6, 0.05)
    place(fabric(0.25, 110), 25.95, 0.045, -0.15)
    place(paper_rustle(0.2, 20, 0.6, 111) * 0.5 + fabric(0.2, 112) * 0.5, 26.02, 0.04, -0.2)  # items back in the tote

    # 08 a very subtle breath, then nothing
    place(breath(0.62, False, 113), BREATH_IN, 0.013)
    place(breath(0.85, True, 114), BREATH_OUT, 0.015)


def main():
    cues = json.load(open(sys.argv[1]))
    ambience()
    foley(cues['steps'])
    mix = np.stack([L, R], axis=1)
    # intentional complete silence at the end
    s0 = int(SILENCE_FROM * SR)
    f = int(0.05 * SR)
    mix[s0 - f : s0] *= np.linspace(1, 0, f)[:, None]
    mix[s0:] = 0.0
    gain_db = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    mix *= 10 ** (gain_db / 20)
    # soft limiter (smooth knee above -7 dBFS, ceiling -3.5 dBFS): only the few loudest transients
    # (box thud, knocks) touch it; silence stays exactly zero.
    knee, ceil = 10 ** (-7 / 20), 10 ** (-3.5 / 20)
    a = np.abs(mix)
    over = a > knee
    mix[over] = np.sign(mix[over]) * (knee + (ceil - knee) * np.tanh((a[over] - knee) / (ceil - knee)))
    wavfile.write(sys.argv[2], SR, np.round(mix * 32767).astype(np.int16))
    print(f'wrote {sys.argv[2]}: {DUR}s, {SR} Hz stereo, gain {gain_db:+.1f} dB, limited samples {over.sum()}')


if __name__ == '__main__':
    main()
