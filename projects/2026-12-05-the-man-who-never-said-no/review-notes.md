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

- [x] Preview v1 reviewed by the user (2026-12-05): visual fixes and a full sound redesign requested ("Preview V2 revision brief").

## Gate C — preview v2 (2026-12-05)
Files (not in Git): `renders/mwnsn_preview_v2.mp4` (sha256 `30a62a3c…31b2d`, 8,621,535 bytes) and
`renders/contact_sheet_v2.png` (24 frames taken from the MP4). v1 is kept.

### Technical verification (measured on the actual MP4)
- Video: H.264 High, **540 × 960** (SAR 1:1, DAR 9:16), yuv420p, 30/1 fps, 900 frames (900 decoded), 30.000 s.
- Audio: AAC-LC, stereo, 48 kHz, 30.000 s; the audio and video streams both start at 0.
- Full decode: 0 errors.
- Loudness: −21.1 LUFS integrated, LRA 11.0 LU, true peak −3.8 dBFS, so there is no clipping.
- Sync (measured audio onset vs. animation event): knocks at 17.000 / 17.215 / 17.435 (expected 17.00 / 17.22 / 17.44); box thud at 10.450; tin drop at 24.550; door at 3.570 (expected 3.55).
- Music check: no tonal component lasting ≥ 0.5 s anywhere.
- Silence:
  - Note insert 18.4–19.8 s: RMS −44 dBFS, apart from one soft paper movement.
  - Reaction 19.8–21.0 s: RMS −46 dBFS.
  - Digital silence from 28.95 s; `silencedetect` reports silence from 28.89 s to the end.
- Picture: black from 29.600 s; the last frame's maximum luma is 0.
- Dimensions: both v1 and v2 measure **540 × 960** with ffprobe on the local files. The 512 × 910 figure appears in the
  OBSESSION notes as a size considered and rejected there; no render of this project was made at 512 × 910. If a
  512 × 910 file was inspected, it may be a re-encode made by a player or viewer.
- Motion QC: no limb stretch and no NaN. One new minor flag: the stranger's knees/feet at 24.07 s as she stops
  walking when the bag tears.
- Review: whole video checked as a 0.5 s frame strip from the MP4 plus targeted stills. Unaffected scenes are unchanged.

### Visual corrections
- Ladder (04b):
  - A higher-contrast wooden stepladder with outlines, rear legs and a top cap, taller (220 units) so the worker stands on it convincingly.
  - The protagonist stands closer, leans into it and grips the rail; one hand leaves only for the watch glance.
  - The lamp is mounted on a bracket on a building wall that rises above the light fixture, so it no longer floats above the roofline.
- Note (05a/05c):
  - The note on the door is larger (50 × 40 units) and carries the actual handwriting (Caveat) in the wide and reaction shots.
  - The arrival wide pushes in closer to the door (dolly 0.30).
  - The reaction shot is reframed so the whole note is in frame.
  - The insert is unchanged. Nothing implies death or permanent absence.
- Grocery bag (07):
  - The cloth tote is replaced by a paper grocery bag with produce showing at the top. A jagged tear opens at 24.06 s and the bottom flap swings open.
  - Groceries are 45 % larger and fall at a believable speed (0.3 s) before bouncing and rolling. The stranger stops when it tears.
  - The camera is tighter (dolly 0.33–0.37). The pick-up, hand-back and the stranger leaving are as before.
- Final close-up (08):
  - The forced cheer now keeps heavy upper lids and worried (inner-raised) brows while the lower lids push up. Pupils stay visible.
  - The expression trembles slightly while held, and still slips once (28.72–29.0 s).
  - The camera move and the cut to black are unchanged.

### Sound redesign
- **Recorded sounds:** all physical sounds are real CC0 recordings by Kenney (Impact Sounds, RPG Audio, Casino Audio), fetched by `src/fetch_foley.sh`:
  - Footsteps: wood indoors, concrete outside.
  - Cloth, door opening and closing, latches, wooden knocks.
  - Grocery items: soft thuds; a tin with a second bounce.
  - Boxes: cardboard thuds, and card/paper sounds slowed down for cardboard friction and paper-bag rustle.
  - Paper tearing, and wooden contacts for the stepladder.
- **Natural variation:** sounds are chosen round-robin with no immediate repeats, with ±1 dB gain jitter and ±60–90 cents of speed variation.
- **Distance and space:**
  - Distance: level and air absorption.
  - Space: a small-room reverb indoors; short facade reflections on the street.
- **Generated sound (two things only, both kept low):**
  - Background air, room tone and distant traffic rumble. There were no CC0 ambience recordings available from this environment.
  - The phone's motor rattle, built from a recorded wooden tick repeated at 165 Hz.
- **Breathing:** a very faint shaped-noise breath in the close-up (about 30 dB below the footsteps).
- **Removed as too synthetic:** v1's shop shutter, wind gusts, bed-spring noise and rolling sounds were dropped rather than replaced with artificial substitutes.
- **Emotional shape:**
  - Busy-but-restrained street Foley through 16 s.
  - The parent's home: footsteps, three knocks, one soft paper movement, then near-silence.
  - Quiet dusk footsteps.
  - Clear bag, grocery and movement sounds at night.
  - The close-up drains to digital silence about 0.65 s before the cut to black.
- **Loudness:** the mix sits at −21 LUFS, quieter than typical Shorts, because the quiet scenes and silence are deliberate. It can be raised in the final if wanted.

### Known issues / limits
- I can measure the audio but not listen to it; judge the realism by ear.
- Kenney's footstep set has 5 concrete and 5 wood takes; variation hides most repetition, but a trained ear may notice it.
- Google Drive upload: **not done**. The MP4 (8.6 MB) is over the Drive connector's per-call limit (about 7.5 MB of file data),
  so nothing was sent.

- [x] Preview v2 approved by the user (2026-12-05): "start final render".

## Gate D — final render v1 (2026-12-05)
File (not in Git): `renders/mwnsn_final_v1.mp4` (sha256 `0b68b972…900dd7`, 47,475,743 bytes); delivered as an attachment in chat (the user chose this).
Same source as preview v2 and the same `audio/mix_v2.wav`; nothing else was changed.

Rendered with Remotion `ManWhoNeverSaidNo` (`--muted --crf=16`) in 8 min 59 s. Remotion still wrote full-range `yuvj420p`,
so the mux re-encodes the video once (x264 High, CRF 16, preset slow, yuv420p limited range, BT.709 tags).

Verified on the actual file:
- Video: H.264 High, 1080 × 1920, DAR 9:16, yuv420p (tv range), 60/1 fps, 1,800 frames (1,800 decoded), 30.000 s, ~12.7 Mb/s.
- Audio: AAC-LC, stereo, 48 kHz, 256 kb/s, 30.000 s; both streams start at 0.
- Full decode: 0 errors.
- Loudness: −21.1 LUFS, LRA 11.0 LU, true peak −3.9 dBFS.
- Sync: knocks at 17.000 / 17.435, box thud at 10.450, tin drop at 24.550 (expected 17.00 / 17.44 / 10.45 / 24.55).
- Silence from 28.89 s to the end. Black from 29.600 s, and the last frame's maximum luma is 0.
- Visual check: a one-frame-per-second strip of the whole film plus a full-resolution crop of the note insert. The text is sharp and exact.

## Status
- [ ] Final video reviewed by the user
