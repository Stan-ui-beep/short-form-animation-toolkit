# Review notes — OBSESSION

## Gate C — preview v1 (2026-12-05)
File: `renders/obsession_preview_v1.mp4` (not in Git)

Verified with ffprobe/ffmpeg on the actual file:
- 540 × 960, 30 fps, 600 frames, 20.000 s, H.264 High; AAC-LC stereo 48 kHz, 20.000 s.
- Integrated loudness −14.1 LUFS, sample peak −3.2 dBFS; full decode has no errors.
- Last frame is fully black (max pixel value 0); music continues to 20.0 s and stops there.
- Counters checked on frame strips: 13 / 28 / 39; all three show 13 at 6.0 s; Obsession reaches 39 inside the fade.

Not verified by me: how the music *sounds* (I can only measure audio, not listen).

### Implementation compromises (no creative change made without approval)
1. Discipline stands just **inside** his station's left post rather than outside it. The gap between
   stations (104 px) is too narrow; standing there made him read as part of Motivation's station.
2. The push-in's lateral drift toward Obsession is ~8 px instead of the storyboard's ~35 px. A larger drift
   pushes MOTIVATION out of frame at 1.2×. Scale (1.2×), timing and layered parallax are as approved.
3. Preview pixel format is full-range `yuvj420p`; the final will be forced to `yuv420p` for platform safety.

## Status
- [ ] Preview approved (Gate C) — awaiting user review
