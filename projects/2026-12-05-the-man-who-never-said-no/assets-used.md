# Assets used — THE MAN WHO NEVER SAID NO

| Asset | Source | Licence | Notes |
|---|---|---|---|
| Stickman rig (`src/lib/rig.ts`, `src/lib/StickFigure.tsx`) | Repo, extended for this project | Project-owned | Added (backward compatible): optional eye-smile, per-figure palette, torso/head overlays |
| Pose/walk helpers (`src/actor.ts`), `Figure.tsx`, sets, props, scenes | Created for this project | Project-owned | Distance-driven gait (no foot sliding), smooth IK elbows/knees |
| Camera (`DepthLayer`, existing) | Repo | Project-owned | 2.5D dolly + parallax |
| Film grain (`src/make_grain.py` → `public/mwnsn/`) | Generated, seeded | Project-owned | Git-ignored; regenerate with the script |
| Sound effects + ambience (`src/sfx.py`, `src/build_audio.sh` → `audio/mix_v1.wav`) | Synthesised in code (NumPy/SciPy filtered noise), no samples, no music | Project-owned | WAV git-ignored; footsteps synced to `audio/cues.json` |
| Foley recordings, preview v2 (`src/fetch_foley.sh` → `audio/foley/`, mixed by `src/sfx_v2.py`, `src/build_audio_v2.sh` → `audio/mix_v2.wav`) | Kenney (kenney.nl): Impact Sounds and RPG Audio (GitHub ports by Boyquotes, CC0 licence file included); Casino Audio 1.1 (mirror: pigdevstudio/assets) | CC0 1.0 | Git-ignored; the fetch script re-downloads them. Only background air, traffic rumble, breath and the phone-motor rhythm are generated |
| Footstep cues (`audio/cues.json`) | Extracted from the animation by `src/qc.ts` | Project-owned | Foot-contact times per character |
| Inter (`public/fonts/`) — phone message | rsms/inter | SIL OFL 1.1 | Already in repo |
| Caveat Medium (`public/fonts/Caveat-Medium.woff2`) — handwritten note | @fontsource/caveat 5.3.0 (Google Fonts) | SIL OFL 1.1 (`public/fonts/Caveat-OFL.txt`) | Bundled so renders never fall back |

## Dependencies
- Remotion 4.0.548, FFmpeg 6.1, Python 3 + NumPy + SciPy + Pillow (`pip install scipy pillow`), esbuild (via npx) for QC.

## Rebuild
```bash
python3 projects/2026-12-05-the-man-who-never-said-no/src/make_grain.py public/mwnsn
# motion QC + footstep cues
npx esbuild projects/2026-12-05-the-man-who-never-said-no/src/qc.ts --bundle --platform=node --outfile=/tmp/qc.cjs
node /tmp/qc.cjs projects/2026-12-05-the-man-who-never-said-no/audio/cues.json
# sound (v2; v1 was build_audio.sh)
projects/2026-12-05-the-man-who-never-said-no/src/build_audio_v2.sh
# preview (Gate C)
npx remotion render src/index.ts ManWhoNeverSaidNoPreview projects/2026-12-05-the-man-who-never-said-no/renders/preview_silent.mp4 --scale=0.5 --muted
ffmpeg -i renders/preview_silent.mp4 -i audio/mix_v1.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 renders/mwnsn_preview_v1.mp4
# v2: same, with audio/mix_v2.wav -> renders/mwnsn_preview_v2.mp4 (add -pix_fmt yuv420p -c:v libx264 -crf 18)
```
