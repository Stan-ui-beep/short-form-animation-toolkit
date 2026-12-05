"""Generates 8 seeded film-grain frames (1080x1920 greyscale PNG) for the OBSESSION overlay."""
import sys
import numpy as np
from PIL import Image

out = sys.argv[1]
for i in range(8):
    rng = np.random.default_rng(1000 + i)
    g = rng.normal(0.5, 0.18, (960, 540)).clip(0, 1)
    img = Image.fromarray((g * 255).astype(np.uint8), 'L').resize((1080, 1920), Image.NEAREST)
    img.save(f"{out}/grain_{i}.png", optimize=True)
