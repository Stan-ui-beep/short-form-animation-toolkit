# Review notes — The Elevator

## Preview v2 — 2026-12-04 (Gate C: awaiting the user's review)

- File: `the-elevator-preview-v2.mp4` (half-size), chat attachment + Google Drive. No full-resolution render.
- Render: `npm run sound:the-elevator && npm run preview -- TheElevator out/the-elevator-preview-v2.mp4`

### User feedback on v1 → diagnosis → change
| Feedback | Diagnosis | Change (environment, lighting, typography, story, message and runtime unchanged) |
|---|---|---|
| Stair climbing looks floating/mechanical | Swing foot slid on a low diagonal (no knee drive); pelvis rose before weight transfer; arms hung still; lean constant; 0.05 s double support | New opt-in `gait: 'natural'` in `src/lib/rig/climb.ts` (default unchanged): toe-off, knee drive, foot set down onto the tread, 0.34 s swing; pelvis dips on contact, then pushes up over the lead leg. Upper body driven by the legs: lean deepens on each push, head counters, arms counter-swing. Decision mark moved 25 px nearer the first step (4B camera shifted with it) so the first step is not a lunge |
| Waiting poses not distinct enough | Rigid hold 1.35–3.0 s; time-lapse poses had similar silhouettes | Same beat times, distinct silhouettes: **hopeful** (two eager bounces, head up) → **patient** (hands clasped behind back) → **impatient** (hand on hip, four fast foot taps, leaning at the doors) → **irritated** (arms folded, hip cocked, heavy sigh) → **exasperated** (head back, hands flung up, dropped) → **frustrated** (slumped against the wall, foot jiggling) → jabs that grow harder, the whole body thrown in |
| Staircase discovery too subtle; weak hesitation/decision | 7.0 s was a small head tilt; 4A/4B poses barely changed | Double-take at 6.93–7.00 (glance, then snap) with a whole-body startle; drawn-forward lean and a tentative first step in 3B; in 4A he looks up the flight, then twists back to the elevator with his weight sliding back toward it (tempted), holds, and turns sharply away; in 4B a deep breath, a committing nod and closing hands before the step |
| G and empty car hard to read on a phone | G was ≈12 px at preview size, seen at a steep angle; car read as a lit panel | 6A only: indicator panel and G enlarged (fills the space between the casing top and the sign), red flash on the ding with a lasting faint glow; car brighter with a stronger cold floor spill, plus a ceiling light, back handrail and door sill so it reads as an empty elevator car |
| (sound) | New foot taps were silent | Three soft taps at 3.60 / 3.72 / 3.84 (`cues.json` `footTaps`); everything else unchanged |

### Verified technical QC (v2)
| Check | Result |
|---|---|
| Format | 540 × 960, 60 fps, 1080 frames, 18.000 s; H.264 High + AAC LC 48 kHz stereo; decodes cleanly |
| Loudness | −15.1 LUFS integrated, LRA 9.9 LU, true peak −1.4 dBFS |
| Cuts | spikes at the 9 planned cuts and the wipe; one deliberate action spike at 6.98 (the double-take snap); 5A camera move smooth |
| Rig checks | climb planted-foot drift 0.00 px, sole error 0.00 px, max leg stretch 94.5 %; Never Locked rig hash unchanged |
| Typecheck | pass |

### Still open for review
- 5C: the warm wall and the "05" passing behind him (unchanged from v1).
- At toe-off on each step the trailing shin lifts almost level for 1–2 frames (the foot must clear the riser);
  most visible in the 5A close-up at ≈12.3 s.


## Preview v1 — 2026-12-04 (reviewed: visual direction approved; animation revision requested)

- File: `the-elevator-preview-v1.mp4` (half-size preview), sent as a chat attachment and uploaded to
  Google Drive ("Short-form animation renders"). No full-resolution render has been made.
- Render: `npm run sound:the-elevator && npm run preview -- TheElevator out/the-elevator-preview-v1.mp4`

### Verified technical QC (ffprobe / ffmpeg on the rendered file)
| Check | Result |
|---|---|
| Resolution / frame rate | 540 × 960 (half-size preview of 1080 × 1920) · 60 fps · 1080 frames |
| Duration | 18.000 s video (approved one-off runtime); AAC 18.005 s (normal frame padding) |
| Video | H.264 High, yuv420p |
| Audio | AAC LC, 48 kHz stereo, ≈317 kb/s, present from frame 0 (no fade-in) |
| Loudness | −15.1 LUFS integrated, LRA 9.9 LU, true peak −1.4 dBFS |
| A/V sync | press, four jabs, first three stair plants, top-landing plant: onsets within ±0.4 ms of cue times |
| Decode | full decode, no errors |
| Audio ending | tail fades 17.40–18.00; last 10 ms silent (no abrupt cut) |
| Cuts | frame-difference spikes only at 3.00, 5.10, 6.00, 7.30, 9.00, 10.60, 12.00, 12.85, the 13.90–13.98 wipe, 15.00 (10 shots, 9 cuts + wipe). Other movement is smooth: the 5A tilt/pull-back (bell-shaped, 12.2–12.6) and the 4.75 time-lapse pose blend |
| Rig checks (`npm run check`) | climb: planted-foot drift 0.00 px, sole error 0.00 px, max leg stretch 97.7 % · Never Locked rig hash unchanged (PASS) |
| Typecheck | pass |

### Visual QC (key frames inspected from the rendered preview)
- First frame: finger already on the lit red button (ECU); no title or fade. ✔
- Indicator sequence 27 ▼ → 26 → 25 → flip ▲ → 26 → 27 → 28 ▲ … G, clock 09:00 → 11:47. ✔
- ALWAYS OPEN label 7.90–10.30, subtle thin pointer from the first stair nosing, clear of his head (3B) and body (4A). ✔
- Climb: 7 plants at 0.45 s, feet locked on treads; landing numbers 02 → 05 pass; gold builds per setup. ✔
- 6A: he walks into the gold doorway and never turns toward the elevator; G + ding at 15.25; doors open on an empty, cold car. ✔
- "STOP WAITING." / "START CLIMBING." (Inter SemiBold) from 15.60, held to the end, inside safe margins (x 90–≈760, y 1130–1310 at full size). ✔
- Red only on the call button, its glow and the floor indicator. ✔

### Decisions and small deviations from storyboard v2 (for review)
1. **6A is a perspective plate** (`StairwellView`, using the new `perspective` projector) instead of the flat
   side-view stage: no flat 2.5D layout could hold the top landing, the falling stairs and the elevator far
   below in one 9:16 frame. The camera looks down from high on the open side, so the angle is **steeper than
   the planned +12°**, and the doorway is on the end wall so it faces the camera. Composition, timings and
   action are as approved.
2. **Two soft steps toward the stairs in 3B (8.65, 8.95)**, so he stands at the foot of the stairs (decide
   mark x 745) for the 4A two-shot instead of sliding there across a cut. Both have soft footstep sounds.
3. **Landing numbers** are 52 px Chakra Petch placed above each landing on the wall (smaller than the first draft).
4. The **low pulse starts at 10.60** on a 0.45 s grid (the climbing pace), so the stair footsteps fall on
   the off-beats in 5A/5B; the pad gains one layer at 12.00, 12.85 and 13.95 and resolves from open fifths
   to D major with the message.

### Known limitations / for the user's review
- 5C (14.3–14.9): the wall is fairly warm/tan and the "05" number briefly passes behind his body.
- 5A ECU: the low angle makes the legs look long for a moment (camera foreshortening, not a rig change).
- 6A: the bottom of the message slightly overlaps the dim lower flight and the edge of the tilted
  OPPORTUNITY sign; it stays fully legible in the preview.
- 1A at ≈2.0 s: the sign is cropped at the left edge during the dolly-out (resolves by 2.4 s).
- Checked on the half-size preview only. The full-resolution render waits for preview approval.
