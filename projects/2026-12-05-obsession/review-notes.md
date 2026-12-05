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

## Gate C — preview v2 (2026-12-05): animation-only revision
File: `renders/obsession_preview_v2.mp4` (not in Git; v1 kept).
Verified on the file: 540 × 960, 30 fps, 600 frames, 20.000 s, H.264 + AAC stereo 48 kHz; −14.1 LUFS,
peak −3.2 dBFS; clean decode; last frame black (Y avg 0). Counters 13 / 28 / 39 at the same ticks as v1.
Resolution kept at v1's 540 × 960 (not 512 × 910) so v1 and v2 compare like for like.

Motion QC (`scripts/qc-motion.ts`, every 60 fps frame): no limb stretch, no elbow flips, no floor
penetration. The only remaining velocity spikes are deliberate: Motivation's landing (8.17 s), Discipline's
landing (14.4 s) and Motivation's kip kick on the failed rep (6.5 s).

Changes:
- Rig: velocity-continuous rep curves (no stops or snaps at the turnarounds); shoulder shrug at dead hang;
  scapula depression on the pull; elbows tuck back; torso flex toward the bar; legs follow the motion with
  secondary drive and trail; a stable elbow solve; arms swing down straight after release; heel peels up instead
  of the leg stretching.
- Motivation: each rep is slower and lower; kip kicks once he tires; the failed rep is a grind with two
  surges and then a slow sink with a strained squeeze. He lands heavy, looks up at the bar and shakes his
  head (8.2–8.6 s), then bends over, hands on knees and breathing hard, before he walks off slumped.
- Discipline: the same rhythm; a controlled final descent; a light landing; a planted-foot two-step
  (weight shift, step, close); calm breathing and blinks.
- Obsession: explosive, front-loaded drives that grind near the bar as fatigue grows; trembling builds from 13 s; slight head
  drop and tilt; brows tighten; eyes narrow; chin pushed over the bar. Pace is unchanged through hold and fade.

New subtle additions to approve or remove: Motivation's frustration beat (the bend-over now starts at
8.55 s, not 8.3 s); Discipline's pupil-only glance toward Obsession during the hold (16.9–17.35 s).

## Status
- [x] Preview v2 approved by the user (2026-12-05): "its good"; v2 additions kept as rendered
- [ ] Final 1080 × 1920, 60 fps render — on hold: the user said no render is needed for now
