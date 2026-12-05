# Review notes — THE MAN WHO NEVER SAID NO

## Gate C — preview v1 (2026-12-05)
Files (not in Git): `renders/mwnsn_preview_v1.mp4`, `renders/contact_sheet_v1.png` (23 frames taken from the MP4).

### Technical verification (measured on the actual MP4)
- Video: H.264 High, 540 × 960, yuv420p, 30/1 fps, 900 frames, 30.000 s.
- Audio: AAC-LC, stereo, 48 kHz, 30.000 s.
- Full decode: 0 errors.
- Loudness: −16.5 LUFS integrated, LRA 8.9 LU, true peak −2.3 dBFS (after AAC encoding).
- Silence: `silencedetect` (−60 dB) reports silence from 28.997 s to the end; the source WAV is digital zero from 29.05 s.
- Picture: `blackdetect` reports black from 29.600 s to the end; the last frame's maximum luma is 0.
- Music check: a spectral scan for any tonal component lasting ≥ 0.5 s found none. The phone buzz (0–0.42 s) is the only buzz-like element, and it is brief.
- The phone and note text match the brief exactly and are legible on the contact sheet.
- The parent is never shown.
- Motion QC (`src/qc.ts`, every 60 fps frame): no limb stretch and no NaN; maximum joint travel 31.7 px/frame (deliberate quick gestures).

Not verified by me: how the mix *sounds*. I can measure audio but cannot listen to it.

### Interpretation choices (no story change; please confirm)
1. "Gets ready" (01): he jumps up, pockets the phone and walks out of the door. There is no wardrobe or mirror beat.
2. Montage (04): three favours — a sofa carry, holding a ladder, and holding a door for three people who pass without stopping.
3. Final help (07): a stranger's tote gives way and he gathers the dropped groceries.
4. Forced cheer (08): the expression is carried by the eyes, brows and head only, because the character has no mouth. It slips once at 28.72–29.0 s, then holds until the cut.
5. The cut to black is at 29.6 s, so the black hold is 0.4 s. The sound goes silent slightly earlier, at about 29.0 s, so the held face sits in silence.

### Known issues / deviations
- Environments are stylised 2.5D vector art, not photoreal.
- 04b ladder: the ladder is low-contrast against the wall, and the wall lamp reads as floating above the roofline. The protagonist mostly stands beside the ladder (watch glance) rather than visibly gripping it. This can be fixed if wanted.
- 05c: the note on the door is small in the medium shot. It is readable as "the note", but its text is only legible in the 05b insert.
- Audio: the montage door-passer and ladder footsteps were placed by hand; all other footsteps follow animation foot contacts.
- The `--muted` Remotion render was re-encoded once (x264 CRF 18, yuv420p) during muxing so the pixel format is platform-safe. The final render will be encoded directly.

## Status
- [ ] Preview v1 reviewed by the user
- [ ] Final 1080 × 1920, 60 fps render — **NOT AUTHORISED**; awaiting explicit approval
