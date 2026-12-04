# Review notes — The Last Hour

## Preview v1 (half resolution) — 2026-12-04 · awaiting Gate C review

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
