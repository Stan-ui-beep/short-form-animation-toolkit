"""THE MAN WHO NEVER SAID NO — sound design v2: recorded Foley + minimal ambience. No music.

Physical sounds (footsteps, cloth, doors, latches, knocks, wood, tin, cardboard, paper) are real CC0 recordings
by Kenney (kenney.nl), fetched by fetch_foley.sh into audio/foley/. They get natural variation
(round-robin choice, ±pitch/speed, gain jitter), distance treatment (level, low-pass) and a space
(small room indoors; short facade reflections outdoors).

Only two things are generated: very quiet background air/room tone and distant traffic rumble (broadband,
never tonal), and the phone's motor vibration, built from a recorded wooden tick repeated at the motor rate.
Long stretches are intentionally almost silent; the end is digital silence.

Usage: python3 sfx_v2.py <cues.json> <foley_dir> <out.wav>
Deterministic (fixed seeds).
"""
import json
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 48000
DUR = 30.0
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(5051)
FOLEY = sys.argv[2] if len(sys.argv) > 2 else 'audio/foley'

# ---- timeline (mirrors timeline.ts / scene files)
DOOR_OPEN_01 = 3.55
BAG_LIFT = 5.55
NEIGHBOUR_DOOR = 7.6
BOX_THUD = 10.45
KNOCKS = [17.0, 17.22, 17.44]
NOTE_FLUTTER = 18.25
TEAR = 24.06
DROP_ITEMS = [24.42, 24.55, 24.66, 24.8]
BREATH_IN = 27.35
BREATH_OUT = 28.25
SILENCE_FROM = 28.95  # nothing at all after this (the held face, then the cut to black at 29.6)


def db(x):
    return 10 ** (x / 20)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


_cache = {}


def load(name):
    """Mono float at 48 kHz, peak-normalised to 1.0 (levels are then set in dB per use)."""
    if name not in _cache:
        raw = subprocess.run(
            ['ffmpeg', '-v', 'error', '-i', f'{FOLEY}/{name}.ogg', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
            capture_output=True,
            check=True,
        ).stdout
        x = np.frombuffer(raw, np.float32).astype(float)
        x = hp(x, 30)
        _cache[name] = x / (np.max(np.abs(x)) + 1e-9)
    return _cache[name]


def vary(x, cents=60):
    """Small speed/pitch change (like a slightly different footfall), via polyphase resampling."""
    r = 2 ** (rng.uniform(-cents, cents) / 1200)
    up = 1000
    down = int(round(up * r))
    return resample_poly(x, up, down)


def speed(x, ratio):
    up = 1000
    return resample_poly(x, up, int(round(up * ratio)))


_last = {}


def pick(prefix, names):
    """Round-robin-ish choice without immediate repeats."""
    opts = [n for n in names if n != _last.get(prefix)] or names
    n = opts[rng.integers(0, len(opts))]
    _last[prefix] = n
    return n


def fades(x, fi=0.002, fo=0.01):
    x = x.copy()
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


# ---- spaces: impulse responses (built once, seeded)
def _ir_room(length=0.32, damp=3200, seed=1):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR / (length / 6))
    ir = lp(ir, damp)
    ir[: int(0.004 * SR)] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


def _ir_street(seed=2):
    """Outdoors between buildings: a few discrete facade reflections plus a short, dark diffuse tail."""
    r = np.random.default_rng(seed)
    n = int(0.6 * SR)
    ir = np.zeros(n)
    for d, g in [(0.021, 0.5), (0.037, 0.35), (0.058, 0.28), (0.083, 0.18), (0.12, 0.1)]:
        ir[int(d * SR)] += g * r.choice([-1, 1])
    tail = r.standard_normal(n) * np.exp(-np.arange(n) / SR / 0.09) * 0.06
    tail[: int(0.03 * SR)] = 0
    ir = lp(ir + tail, 2600)
    return ir / np.sqrt(np.sum(ir ** 2))


IR = {'room': _ir_room(), 'street': _ir_street(), 'porch': _ir_street(7)}


def space(x, kind, wet):
    if wet <= 0:
        return x
    w = fftconvolve(x, IR[kind])
    out = np.zeros(len(w))
    out[: len(x)] += x
    return out + w * wet


def place(sig, start, gain_db, pan=0.0, kind=None, wet=0.0, dist=0.0):
    """Mix a mono sound at `start` s. dist 0..1 adds air absorption (low-pass) for far sources."""
    if dist > 0:
        sig = lp(sig, 9000 - 6500 * dist)
    if kind:
        sig = space(sig, kind, wet)
    i = int(round(start * SR))
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: max(0, N - i)]
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    g = db(gain_db)
    L[i : i + len(sig)] += sig * g * np.cos(a)
    R[i : i + len(sig)] += sig * g * np.sin(a)


# ---- generated background (kept very low; broadband, never tonal)
def air(sec, lo, hi, seed, drift=0.25):
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    x = bp(r.standard_normal(n), lo, hi)
    k = int(sec * 0.7) + 3
    env = np.interp(np.arange(n), np.linspace(0, n, k), r.uniform(1 - drift, 1, k))
    x = x * env
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)


def bed(x, a, b, rms_db, fi=0.04, fo=0.04, pan=0.0):
    n = int(round((b - a) * SR))
    x = fades(x[:n], fi, fo)
    place(x, a, rms_db, pan)


def distant_car(sec, seed):
    """A car passing far away: rumble swelling and fading (Doppler-free at this distance)."""
    x = air(sec, 60, 700, seed, 0.1)
    n = len(x)
    s = np.linspace(-1, 1, n)
    return x / (1 + 5 * s ** 2)


def ambience():
    # 01 bedroom: quiet room tone; a little street leaks in when the door opens
    bed(air(4.0, 40, 400, 11, 0.1), 0.0, 4.0, -58)
    bed(air(0.45, 60, 900, 12), DOOR_OPEN_01, 4.0, -60, fi=0.25, fo=0.03)
    # 02 street (daylight): distant traffic, one distant car
    bed(air(4.0, 40, 600, 13), 4.0, 8.0, -52)
    place(distant_car(2.6, 14), 4.6, -55, pan=-0.5)
    # 03 shop front: same street, a touch quieter
    bed(air(4.0, 40, 600, 15), 8.0, 12.0, -53)
    place(distant_car(2.2, 16), 9.2, -57, pan=0.5)
    # 04 montage (late afternoon): same bed carried through the three short shots
    for a, b, s in [(12.0, 13.3, 17), (13.3, 14.7, 18), (14.7, 16.0, 19)]:
        bed(air(b - a, 40, 550, s), a, b, -53)
    # 05 evening at the parent's home: traffic almost gone; the note and his reaction sit in near-silence
    bed(air(2.0, 40, 450, 20), 16.0, 18.0, -58)
    bed(air(3.0, 50, 350, 21, 0.3), 18.0, 21.0, -73, fi=0.3, fo=0.05)
    # 06 dusk walk back: distant traffic, low
    bed(air(3.0, 40, 500, 22), 21.0, 24.0, -56)
    # 07 near-empty street at night
    bed(air(3.0, 40, 420, 23), 24.0, 27.0, -60)
    # 08 close-up: the world drains away to nothing well before the cut
    x = air(1.6, 40, 400, 24)
    x *= np.linspace(1, 0, len(x)) ** 2
    place(x, 27.0, -72)


# ---- Foley
WOOD = [f'footstep_wood_00{i}' for i in range(5)]
CONC = [f'footstep_concrete_00{i}' for i in range(5)]
CLOTH = ['cloth_1', 'cloth_2', 'cloth_3', 'cloth_4']
PAPER = ['cardFan1', 'cardFan2', 'cardShuffle', 'cardSlide1', 'cardSlide2', 'cardSlide3', 'cardSlide4']


def step(t, who, surface, gain, pan, kind, wet, dist=0.0):
    names = WOOD if surface == 'wood' else CONC
    x = fades(vary(load(pick(who + surface, names)), 90))
    place(x, t - 0.006, gain + rng.uniform(-1.5, 1.0), pan, kind, wet, dist)


def foley(steps):
    # footsteps from the animation's own foot contacts (qc.ts) — weight, distance and space per character
    who_db = {'P': -24, 'neighbour': -31, 'shopkeeper': -29, 'mover': -30, 'stranger': -28}
    who_pan = {'P': 0.0, 'neighbour': 0.3, 'shopkeeper': 0.3, 'mover': 0.3, 'stranger': -0.3}
    for s in steps:
        t, who = s['t'], s['who']
        if t >= SILENCE_FROM:
            continue
        g = who_db.get(who, -30)
        if who == 'P':
            g += 2 if t < 8 else 0 if t < 16 else -2 if t < 21 else -4  # lighter, then heavier and quieter as the day wears on
        if t < 4.0:
            step(t, who, 'wood', g - 4, who_pan.get(who, 0), 'room', 0.35)
        else:
            step(t, who, 'conc', g, who_pan.get(who, 0), 'street', 0.22, 0.15 if who != 'P' else 0)
    # montage door: three people pass through (hand-placed to their walk)
    for i, t0 in enumerate([14.78, 15.12, 15.5]):
        for k in range(3):
            step(t0 + k * 0.3, f'pass{i}', 'conc', -31, 0.35 - i * 0.12, 'street', 0.25, 0.2)

    # 01 phone on the bedside table: the motor rattling the wood (a recorded tick repeated at ~165 Hz)
    tick = hp(load('impact_wood_light_000')[: int(0.006 * SR)], 400)
    for a, b in [(0.0, 0.18), (0.25, 0.42)]:
        n = int((b - a) * SR)
        buzz = np.zeros(n + len(tick))
        tt = 0.0
        while tt < (b - a):
            i = int(tt * SR)
            buzz[i : i + len(tick)] += tick * rng.uniform(0.6, 1.0)
            tt += 1 / 165 * rng.uniform(0.97, 1.03)
        env = np.minimum(1, np.arange(len(buzz)) / (0.012 * SR)) * np.minimum(1, (len(buzz) - np.arange(len(buzz))) / (0.02 * SR))
        buzz = lp(buzz * env, 3500)
        place(buzz / np.max(np.abs(buzz)), a, -29, 0.3, 'room', 0.25)
    place(vary(load('cloth_2')), 0.6, -36, 0.2, 'room', 0.3)
    place(load('impact_generic_light_002'), 0.74, -40, 0.3, 'room', 0.3, 0.4)  # phone lifted off the table
    place(vary(load('creak_1')), 2.64, -38, -0.2, 'room', 0.35)  # bed as he gets up
    place(vary(load('cloth_3')), 2.7, -33, 0.0, 'room', 0.3)
    place(load('cloth_belt'), 2.95, -38, 0.15, 'room', 0.3)  # phone into his pocket
    place(load('metal_latch'), 3.44, -33, 0.45, 'room', 0.35)
    place(load('door_open_1'), DOOR_OPEN_01 - 0.04, -30, 0.45, 'room', 0.35)

    # 02 the neighbour's groceries (paper bags)
    for k, tt in enumerate([4.1, 4.55, 5.0]):
        place(speed(load(pick('pbag', PAPER)), 0.85), tt, -39, 0.35, 'street', 0.2)  # her bags rustling as she struggles
    place(load('handle_small_leather'), BAG_LIFT - 0.06, -33, 0.15, 'street', 0.2)
    place(speed(load('cardShuffle'), 0.82), BAG_LIFT, -32, 0.15, 'street', 0.2)
    for k, tt in enumerate([6.05, 6.5, 6.95]):
        place(speed(load(pick('pbag', PAPER)), 0.85), tt, -40, 0.12, 'street', 0.2)  # carried, swinging gently
    place(load('book_place_2'), 7.33, -32, 0.25, 'street', 0.2)  # bags set down on the step
    place(speed(load('cardFan1'), 0.85), 7.36, -38, 0.25, 'street', 0.2)
    place(load('metal_click'), NEIGHBOUR_DOOR - 0.08, -38, 0.45, 'porch', 0.25, 0.2)
    place(load('door_open_2'), NEIGHBOUR_DOOR, -35, 0.45, 'porch', 0.25, 0.2)
    place(vary(load('cloth_4')), 7.7, -40, 0.1, 'street', 0.15)  # the pat on his arm

    # 03 shopkeeper's boxes
    place(vary(load('cloth_1')), 8.34, -42, 0.0, 'street', 0.15)  # sleeve back from the watch
    place(vary(load('cloth_2')), 9.42, -42, 0.0, 'street', 0.15)
    place(speed(load('cardShove2'), 0.7), 10.12, -35, 0.35, 'street', 0.2, 0.2)  # shopkeeper drags the extra box
    place(speed(load('cardShove3'), 0.72), 10.27, -32, 0.1, 'street', 0.2)  # he lifts the two boxes
    place(load('impact_soft_medium_001'), 10.33, -34, 0.1, 'street', 0.2)
    place(load('impact_soft_heavy_002'), BOX_THUD - 0.004, -27, 0.15, 'street', 0.22)  # third box dropped on top
    place(speed(load('cardPlace2'), 0.7), BOX_THUD + 0.01, -34, 0.15, 'street', 0.22)
    for k, tt in enumerate([10.85, 11.2, 11.58]):
        place(speed(load(pick('box', ['cardSlide5', 'cardSlide6', 'cardSlide7'])), 0.7), tt, -41, 0.15, 'street', 0.2)

    # 04 montage: sofa, ladder, door
    place(load('impact_soft_heavy_000'), 12.04, -36, 0.0, 'street', 0.2)  # sofa lifted (body contact)
    place(vary(load('creak_2')), 12.1, -40, 0.0, 'street', 0.2)
    place(vary(load('creak_3')), 12.75, -42, 0.1, 'street', 0.2)
    for tt, n, g in [(13.38, 'impact_wood_light_001', -37), (13.82, 'impact_wood_light_003', -40), (14.3, 'impact_wood_light_004', -39)]:
        place(vary(load(n)), tt, g, 0.15, 'street', 0.2)  # stepladder shifting on the pavement under the worker
    place(load('metal_click'), 13.95, -44, 0.3, 'street', 0.2, 0.3)  # the bulb going in
    place(vary(load('cloth_3')), 13.97, -42, 0.0, 'street', 0.15)  # glance at the watch
    place(load('door_open_1'), 14.72, -36, 0.3, 'street', 0.22, 0.2)
    place(vary(load('cloth_1')), 15.6, -42, 0.0, 'street', 0.15)

    # 05 the parent's home
    for k in KNOCKS:
        place(vary(load(pick('knock', ['impact_wood_medium_000', 'impact_wood_medium_001', 'impact_wood_medium_002'])), 30), k - 0.004, -29, 0.3, 'porch', 0.3)
    place(speed(load('cardSlide8'), 0.8), NOTE_FLUTTER, -53, 0.1, 'porch', 0.2)  # the note lifting in a breath of wind
    # (then nothing but faint air while he reads and stands there)

    # 06 walk back at dusk: her door closing further down the street
    place(load('door_close_2'), 22.68, -42, 0.5, 'street', 0.3, 0.5)

    # 07 the bag gives way
    place(speed(load('cardOpenPackage1'), 0.85), TEAR - 0.04, -31, -0.25, 'street', 0.2)  # paper tearing
    for t0, n, pan in zip(DROP_ITEMS, ['impact_soft_medium_002', 'impact_tin_medium_001', 'impact_soft_medium_004', 'impact_soft_medium_000'], [-0.25, -0.15, -0.05, 0.05]):
        place(vary(load(n), 40), t0 - 0.003, -27 if 'tin' in n else -29, pan, 'street', 0.22)
    place(load('impact_tin_medium_003'), DROP_ITEMS[1] + 0.13, -38, -0.1, 'street', 0.2)  # the tin's small second bounce
    place(vary(load('cloth_2')), 24.55, -36, 0.0, 'street', 0.15)  # he crouches straight away
    place(vary(load('cloth_4')), 24.72, -38, -0.25, 'street', 0.15)  # so does the stranger
    for tt in [24.98, 25.12, 25.22, 25.45]:
        place(vary(load('impact_generic_light_000'), 80), tt, -46, -0.05, 'street', 0.15)  # items lifted off the pavement
    place(vary(load('cloth_3')), 25.6, -38, 0.0, 'street', 0.15)
    place(speed(load('cardShuffle'), 0.85), 26.0, -38, -0.2, 'street', 0.2)  # groceries back into the paper bag
    place(vary(load('cloth_1')), 26.3, -42, -0.2, 'street', 0.15)

    # 08 a very subtle breath (noise shaped like an exhale; kept just audible), then nothing
    for t0, sec, lo, hi, g in [(BREATH_IN, 0.6, 500, 2600, -59), (BREATH_OUT, 0.8, 350, 1800, -57)]:
        n = int(sec * SR)
        x = bp(np.random.default_rng(int(t0 * 10)).standard_normal(n), lo, hi)
        sh = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
        x = x * sh
        place(x / np.max(np.abs(x)), t0, g)


def main():
    cues = json.load(open(sys.argv[1]))
    ambience()
    foley(cues['steps'])
    mix = np.stack([L, R], axis=1)
    s0 = int(SILENCE_FROM * SR)
    f = int(0.25 * SR)
    mix[s0 - f : s0] *= np.linspace(1, 0, f)[:, None] ** 2
    mix[s0:] = 0.0
    wavfile.write(sys.argv[3], SR, np.clip(mix, -1, 1).astype(np.float32))
    print(f'wrote {sys.argv[3]}: peak {20*np.log10(np.max(np.abs(mix))+1e-12):.1f} dBFS')


if __name__ == '__main__':
    main()
