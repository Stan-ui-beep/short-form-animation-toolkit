# Review notes — The Last Hour

## Preview v2 (half resolution) — 2026-12-04 · awaiting Gate C review

File: `out/the-last-hour-preview-v2.mp4` (gitignored), sha256 3f91c465…09fb, 2,680,658 bytes · Drive copy in
"Short-form animation renders".

### Gate C feedback on v1 → changes
| # | Feedback | Change |
|---|---|---|
| 1 | Startup flicker looked like a glitch | Deliberate power-on self-test: 8s sweep on left → right (0–0.075 s), full 88:88 hold, one clean blink to black (0.183–0.217), 60:00 locks in with a small bloom (0.30). No random flicker. Sound re-timed: four relay clicks, segment buzz cut on the blink, the deep thump on the lock. |
| 2 | Avoidance unclear | He reaches for the pencil, hovers, **recoils** (hand to chest, head turns away), fidgets with the pencil and the paper, then **leans right back with his hands behind his head** (overhead) before taking the phone. On the phone he is **turned away from the desk**, sprawled, legs out. After 20:00 his hand **creeps toward the pencil again and gives up with a sigh**. At 05:00 he leans back, one hand behind his head, drumming the desk. |
| 3 | Realisation too stiff | Beep → a jolt; the head whips round first, the torso follows, shoulders up to the ears, with overshoot and settle. 4C: the head snaps back before the body, both hands slam flat on the desk (new thud, 12.16), panicked shallow breathing, a small denial head-shake, a breath of anticipation, then the snatch and the chair pulled in. |
| 4 | Pencil moment unreadable | 5B is now a pencil close-up from his right side, pushing in as the tip descends: the blank sheet with its edges, the pencil in profile, the tip above its own crisp lamp shadow (they converge, never meet). The clock is no longer in this shot: **cut on the zero** to a straight-on clock insert (5C, 16.00–16.25: 00:00 flashes and dies), then **back on the frozen pencil in the dark** (5D, 16.25–17.00). |
| 5 | Final shot too distant | 6A is a closer, static medium-wide: dead clock top, message on the empty wall between the clock and him, him over the blank paper below. Message 80 px (was 64), centred, stronger dark halo. |
| 6 | Keep the ending | Story, countdown, final message, dark ending and the motionless freeze from 16.00 unchanged. |
| 7 | 512 × 910 / 30 fps report | See below. |

### Why the player showed 512 × 910 at 30 fps
The file itself is 540 × 960 at 60 fps (ffprobe on the rendered file), and the Drive copy is the same
file byte for byte (Drive reports 2,140,084 bytes, identical to the local render). 512 × 910 at 30 fps
is the streaming proxy that a web/app player creates for playback (540 × 960 scaled to 512 wide, frame
rate halved). Downloading the file from Drive gives the original. The final render will be
1080 × 1920 at 60 fps, verified with ffprobe on the downloaded output before delivery.

### Verified QC (v2)
| Check | Result |
|---|---|
| Container / codecs | MP4, H.264 + AAC 48 kHz stereo |
| Resolution / rate (preview) | 540 × 960 (½ of 1080 × 1920), 60 fps |
| Duration / frames | 20.000 s video, 1200 frames (audio 20.011 s, AAC priming) |
| Loudness | −16.1 LUFS integrated, LRA 5.9 LU, true peak −1.4 dBFS |
| Decode | Full decode, no errors |
| Frame-difference scan | Spikes only at the 13 planned cuts, the startup blink/lock, the 1A pull-back, his actions and the clock death. Two one-frame shading pops found in 5B and fixed (graded under-desk light). |
| Stillness after 00:00 | Pose/joints/chair/pencil identical every frame 16.00–20.00; rendered frame difference after 16.3 s ≤ 0.00001 apart from the 17.00 cut and the message fade |
| Pencil | Never touches: minimum clearance 2.6 units (≈3 mm) at 16.00; gap 33 px full-res in 5B, plus the visible separation from its shadow |
| Visible countdown | 60:00 … 45:00 44:59 20:00 19:59 05:00 04:59 00:05 00:02 00:01 00:00 (88:88 only as the startup test; 00:04/00:03 never on screen) |
| Final message | Inter SemiBold 80 px, centred, y 918–1107; clock bottom 798, his head top 1229, paper bottom 1456; inside the safe area |
| Audio sync | Key transients (lock, slam, snatch, shutdown, impact) within 17 ms of their cues |
| Regression | Never Locked rig hash PASS; The Elevator climb PASS (neither modified nor re-rendered) |

### Deviations from the approved storyboard (v2)
1. 5B no longer racks to the clock; 00:00 is shown in a 0.25 s insert (5C) cut on the zero, then back to the pencil (5D). This adds two cuts.
2. The room going dark (lamp fade 16.00–16.25) happens during the clock insert; 5D opens on the already-dark desk.
3. 6A is closer than the storyboard's wide, and the message sits between the clock and him (not in the lower third).

## Preview v1 (half resolution) — 2026-12-04 · rejected at Gate C (focused visual revision)

File: `out/the-last-hour-preview-v1.mp4` (gitignored) · Google Drive copy in "Short-form animation renders".

### Verified QC
| Check | Result |
|---|---|
| Container / codecs | MP4, H.264 yuv420p + AAC 48 kHz stereo |
| Resolution / rate (preview) | 540 × 960 (½ scale of 1080 × 1920), 60 fps |
| Duration / frames | 20.000 s video, 1200 frames (audio 20.011 s, AAC priming) |
| Loudness | −16.2 LUFS integrated, LRA 7.9 LU, true peak −1.3 dBFS |
| Decode | Full decode, no errors |
| Frame-difference scan | Changes only at the 11 cuts, the planned 1A pull-back, his actions (4.8, 5.2–5.5, 12.0) and the planned clock death + lamp fade (16.00–16.25). No accidental pops or black frames. |
| Stillness after 00:00 | Pose/joints/chair/pencil identical for every frame 16.00–20.00 (code check); rendered mean frame difference after 16.3 s ≤ 0.002 (encoder noise), apart from the cut at 17.00 and the message fade |
| Pencil | Never touches the paper: minimum clearance 2.6 units, at 16.00; gap 21.7 px full-res in 5B |
| Visible countdown | 60:00 59:59 59:58 59:55 59:54 45:00 44:59 20:00 19:59 05:00 04:59 00:05 00:02 00:01 00:00 (00:04 and 00:03 never on screen) |
| Final message | Two lines, Inter SemiBold 64 px, x 90, y 1318–1474 (full res). Clear of the figure (bottom 1188), the paper (bottom 1060) and the clock (bottom 534). Inside the safe area. |
| Audio sync | Tick, jump, beep, snatch, shutdown and impact transients within ≈ +3 ms of their cue times (the shutdown relay click is designed 12 ms after 16.00) |
| Regression | Never Locked rig hash PASS; The Elevator climb check PASS (neither video modified or re-rendered) |

### Deviations from the storyboard (for your review)
1. **5B is a low insert from the desk's front edge**, not a lens lying on the paper. With him leaning
   over the paper, every true paper-level ECU either hid the clock behind his head or put his arm in
   front of the tip. The insert keeps the pencil tip hovering over the paper line sharp, then racks to
   00:00 large and sharp above his head.
2. **6A camera is higher** than the other front wides, so the blank paper reads under the hovering
   pencil. The paper is the brightest surface in the cold light.
3. **4C keeps the clock out of frame** with a long lens and a slightly-low camera; the clock is mounted
   higher on the wall (centre 680 units) so 00:04/00:03 stay unseen while red light pulses on him.
4. **6A: no breathing.** The storyboard mentioned a barely visible breath; your Gate B instruction
   (completely motionless) overrides it.
5. **8.30 time-lapse** spins all four digits from 44:59 to 20:00 in 0.15 s (rather than minutes only), so
   no false 45:00 frame appears after 44:59.

### Known limitations
- Half-resolution preview only; the final 1080 × 1920 render waits for your approval.
- The character is a flat-shaded 3-D stickman (thick strokes, no self-shadowing); lamp shadows are cast
  only onto the desk top.
- Depth of field is per-object blur (thin-lens approximation), not per-pixel.
