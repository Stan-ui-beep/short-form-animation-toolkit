"""Generates 8 seeded film-grain frames (1080x1920 greyscale PNG) for the overlay. Usage: make_grain.py <outdir>"""
import os
import sys

import numpy as np
from PIL import Image

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for i in range(8):
    rng = np.random.default_rng(5150 + i)
    g = rng.normal(0.5, 0.16, (960, 540)).clip(0, 1)
    Image.fromarray((g * 255).astype(np.uint8), 'L').resize((1080, 1920), Image.NEAREST).save(f"{out}/grain_{i}.png", optimize=True)
