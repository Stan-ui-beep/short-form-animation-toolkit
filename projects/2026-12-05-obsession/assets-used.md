# Assets used — OBSESSION

| Asset | Source | Licence | Notes |
|---|---|---|---|
| Stickman rig (`src/lib/rig.ts`, `StickFigure.tsx`) | Created for this project | Project-owned | Shared proportions for all three characters; reusable |
| Studio, stations, light rig (`src/lib/StudioEnvironment.tsx`) | Created for this project | Project-owned | One shared light spec → equal lighting |
| Dolly camera (`src/lib/CameraRig.tsx`) | Created for this project | Project-owned | Layered parallax `D/(D-dolly)` |
| Soundtrack (`src/soundtrack.py` → `audio/soundtrack.wav`) | Synthesised in code (NumPy/SciPy), no samples | Project-owned | 120 BPM, D minor, −14 LUFS; WAV git-ignored, regenerate with the script |
| Film grain (`src/make_grain.py` → `public/obsession/`) | Generated (seeded noise) | Project-owned | Git-ignored, regenerate with the script |
| Inter Medium / SemiBold (`public/fonts/`) | Debian `fonts-inter` (rsms/inter) | SIL OFL 1.1 (`public/fonts/OFL.txt`) | Bundled so renders never fall back |

## Dependencies
- Remotion 4.0.548 (+ bundler/renderer) — free for individuals and companies of up to 3 people.
- FFmpeg 6.1 (mux, AAC encode, loudness checks), Python 3 + NumPy + SciPy (`pip install scipy`).

## Rebuild
```bash
python3 projects/2026-12-05-obsession/src/make_grain.py public/obsession
python3 projects/2026-12-05-obsession/src/soundtrack.py projects/2026-12-05-obsession/audio/soundtrack_raw.wav
# normalise to -14 LUFS (gain measured with ffmpeg ebur128), then:
npx remotion render src/index.ts ObsessionPreview projects/2026-12-05-obsession/renders/preview_silent.mp4 --scale=0.5 --muted
ffmpeg -i renders/preview_silent.mp4 -i audio/soundtrack.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k renders/obsession_preview_v1.mp4
```
