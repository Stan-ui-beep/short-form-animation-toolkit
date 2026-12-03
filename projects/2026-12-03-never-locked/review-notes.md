# Review notes — Never Locked

## Preview v1 — 2026-12-03 (FINAL REVIEW pending)

- File: `never-locked-preview-v1.mp4`, sent as a chat attachment and uploaded to Google Drive
  ("Short-form animation renders").
- Render: `npm run sound:never-locked && npm run preview -- NeverLocked out/never-locked-preview-v1.mp4`

### Verified technical QC (ffprobe / ffmpeg on the rendered file)
| Check | Result |
|---|---|
| Resolution / frame rate | 540 × 960 (half-size preview) · 60 fps · 840 frames decoded |
| Duration | 14.0 s video; AAC track 14.016 s (normal AAC frame padding) |
| Video | H.264 High, yuv420p, BT.709 |
| Audio | AAC LC, 48 kHz stereo, present for the whole runtime |
| Loudness | −15.3 LUFS integrated, LRA 7.0 LU, peak −1.3 dBFS, no clipped samples |
| A/V sync | 8 cues (knocks, settle, latch) land within +0.5 to +7 ms of their frames (1 frame = 16.7 ms) |
| Blank frames / decode errors | none / none |
| Audio ending | reverb tail fades out from 13.6 s; last 10 ms is silent (no abrupt cut) |

### Visual QC (key frames inspected from the rendered preview)
- First frame is mid-knock; no title or fade-in. ✔
- Handle visible from frame 0; audience glint at 8.2 s; he notices it at ~10.4 s. ✔
- Story reads without text: knock → wait → give up → notice → pull → light → threshold pause. ✔
- Threshold: he stops, looks back over his shoulder at where he waited, turns forward, head lowers. ✔
- Final message "It was never locked." appears at 12.75 s and stays to the last frame, inside safe margins. ✔
- Red is used only for the under-door light, its floor bounce and the open door's edge. ✔
- No camera shake. ✔

### Known limitations / for the user's review
- The final message is fully legible for about 1.0 s, and on screen for 1.25 s including the fade,
  because it starts at 12.75 s as requested. If it reads too fast, the option is to extend the runtime
  to about 14.5 s, which needs your approval first.
- The faceless head shows where he is looking only through head angle and subtle shading. The notice
  (~10.4 s) and look-back (~12.4 s) beats are the ones to watch most closely.
- The preview is half size. Fine detail such as handle highlights and haze will be sharper in the
  1080×1920 render.

### Production log
- Draft 1: character too small and thin against the door; knocks at head height read like waving;
  the reach ended near his face. Fixed by scaling the character up, thickening the limbs, tightening
  the framing, lowering the knock targets, and adding standing distance before the reach.
- Draft 2: notice beat twisted the body into a "leaning back" shape. Fixed with a smaller twist and a
  stronger head lift.
- Audio: firm and heavy knocks were both hitting the limiter, and the latch was too quiet. Lowered
  the firm knocks, raised the latch, and set the loudness target to about −15 LUFS.
- The white-to-silhouette change made a grey "ghost" phase. Shortened it to 0.3 s.

## User review
_Pending._
