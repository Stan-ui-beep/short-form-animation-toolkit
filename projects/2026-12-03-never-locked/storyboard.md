# Storyboard — Gate B

**Status:** STORYBOARD APPROVED 2026-12-03 with refinements → IN PRODUCTION → preview v1 RENDERED (awaiting review)

## Approved refinements (user, 2026-12-03)
1. Keep the stickman visually prominent and emotionally readable against the enormous door; adjust
   framing and character scale as needed. → Character scaled up and limbs thickened; camera framed at
   1.22–1.45× zoom with the door's top cropped so it still feels enormous.
2. Final message appears at ≈12.75 s, once he has turned forward again, and stays to the last frame.
   → Fades in 12.75–13.00 s; fully legible 13.00–14.00 s.
3. Cinematic, controlled camera; no excessive shake or unnecessary effects. → All camera shake removed.

The table below is the storyboard as originally approved. Where the refinements above differ, they win.

- Project ID: 2026-12-03-never-locked
- Working title (internal only): Never Locked
- Runtime: **14.0 s = 840 frames @ 60 fps** (1080 × 1920, 9:16)
- Core message: We stay stuck waiting for permission we never needed.
- Final message: **It was never locked.**
- Shot structure: **one continuous shot** — no cuts, no title, no fade-in from black.

## Scene layout (canvas pixels, before camera moves)

```text
y=250  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  safe top
                ┌─────────────┐
                │             │  door: x 470–830, y 420–1340 (920 px tall)
                │    DOOR     │  hinge on RIGHT edge, opens toward camera (a pull door)
                │             │  recessed 24 px frame for depth
 wall           │●            │  ● handle: x≈505, y≈1105 — left edge, dark metal, faint highlight
 (charcoal)  ☺  │             │
            /|\ │             │  stickman: 300 px tall, stands at x≈360 (knock position)
            / \ │             │
y=1340 ─────────┴═════════════┴────  floor line; ═ red light line under door (6 px + soft glow)
 floor (perspective gradient, cast shadows)
y=1400–1490   [ final message band, left/centre safe column ]
y=1500 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  safe bottom
```

Depth layers (2.5D): **BG** back wall with soft top-light pool · **MG** door + frame + handle, floor
plane with shadows · **Character** · **FG** drifting haze/dust (seeded, deterministic) and a blurred
dark edge on the far left that moves faster than the rest for parallax.

## Timecoded storyboard

| Timecode (frames) | Stage | Character action / body language | Environment / props | Camera | Lighting / colour | Music / SFX | Transition |
|---|---|---|---|---|---|---|---|
| **0.00–1.60 s** (0–96) | Setup | **First frame: mid-swing**, fist about to hit the door. Three firm knocks; knuckles hit just left of the door's centre, **a hand's width from the handle**. Upright, purposeful stance. | Door closed. Handle clearly drawn but low-contrast (dark metal, small highlight). Red line under door. | Medium-wide, slightly low angle; slow push-in, scale 1.00 → 1.03. | Cool-neutral top light pooling in front of door. Door dark with thin rim. Red under-door line + faint red bounce on the floor. | Low dark drone already playing (no fade-in) + room tone. **Knocks at 0.10, 0.60, 1.10 s** — dry wooden thuds, short room reverb. | — (opening frame) |
| **1.60–3.00 s** (96–180) | Setup | Steps back one pace. Head tilts up toward the top of the door — waiting. Arms hang. Weight settles. | — | Push-in continues to 1.05. | Unchanged. | Drone sustains; faint high air tone. Silence where an answer should be. | — |
| **3.00–4.40 s** (180–264) | Conflict | Steps in, knocks **harder** — two heavy blows with bigger wind-up and recoil. Shoulders tense. | — | Push-in to 1.07. **Micro-shake ≤3 px for 4 frames** on each heavy knock. | Red under-door glow flickers subtly on impact. | **Heavy knocks at 3.40, 3.90 s** — lower, louder, longer tail. | — |
| **4.40–5.20 s** (264–312) | Conflict | One last **slow, weak knock**; the hand stays on the door, head bowed close to the wood. The resting hand sits just beside the handle — he still doesn't see it. | — | Hold at 1.07. | — | **Soft knock at 4.90 s.** Drone begins to thin. | — |
| **5.20–6.80 s** (312–408) | Conflict | Turns away, back to the wall left of the door, **slides down to sit**: knees up, forearms on knees. Shoulders drop. | — | Starts slow drift left (≈40 px) and lowers toward his eye level. | — | Soft cloth/body slide down the wall; **settle thump at 6.75 s.** | — |
| **6.80–9.40 s** (408–564) | Conflict | **Seated, head lowered**, almost still; subtle breathing motion only. **The handle sits just above and to the right of his head.** | Haze drifts. | Drift continues; FG layer parallax. | **Time passes:** top-light pool slides left and dims ~20 %; floor shadows stretch; red under-door line dims and slowly pulses. **Handle catches one faint glint at 8.20 s** (audience cue; he doesn't react). | Drone thins and darkens; sparse low pulse every ~1.2 s; barely audible shimmer on the glint. | — |
| **9.40–10.00 s** (564–600) | Conflict | Complete stillness. | — | Camera settles, holds. | — | **Near-silence** (drone down ~-30 dB) before the turn. | — |
| **10.00–10.50 s** (600–630) | Ending | Head lifts slowly. **Notices the handle** at 10.35 s: small, sharp head tilt up-right, then a held beat. | — | Hold. | Handle highlight brightens slightly as his gaze lands. | One soft low tonal note at **10.35 s**. | — |
| **10.50–11.40 s** (630–684) | Ending | Stands up (slightly hesitant), faces door, reaches out — **hand hovers 0.2 s** at the handle — then grips at 11.40 s. | — | Slow push-in 1.07 → 1.11. | — | Tiny metallic touch at **11.40 s**. | — |
| **11.40–11.95 s** (684–717) | Ending | Leans back and **pulls**. The door gives **with no resistance** (he almost over-pulls). | Door swings toward camera on its right hinge, 0° → ~70°, ease-out. Red under-door line vanishes as the gap opens. | Gentle pull-back 1.11 → 1.06 to give the light room. | **Light floods out:** warm white wedge across the floor, haze turns into soft light rays, bloom on the frame edges. He becomes a silhouette with a bright rim. A thin red rim remains on the door's inner edge. | **Latch click at 11.45 s**, long low creak, warm pad swell rising to a peak at 12.0 s. | — |
| **11.95–12.35 s** (717–741) | Ending | Releases the handle, takes **one step into the doorway and stops at the threshold**. Does **not** walk through. | — | Settles. | Silhouette centred in the light. | Swell settles into a warm sustained chord. | — |
| **12.35–12.75 s** (741–765) | Ending | **Looks back over his shoulder** toward the spot on the wall where he sat — the place he waited. Holds. | — | Hold (2–3 px drift so it isn't static). | — | Chord sustains, slowly decaying. | — |
| **12.75–14.00 s** (765–840) | Ending | Head turns forward again and **lowers slightly; shoulders soften** — quiet realisation. Remains still at the threshold to the end. | — | Hold. | Unchanged. | Chord decays; **reverb tail fades out 13.60–14.00 s** (no abrupt cut). | Ends on the held image (no fade to black, no outro). |

**Final message:** fades in **12.30–12.55 s** (opacity plus a 12 px upward drift), fully legible from
12.55 to 14.00 s. That is about 1.7 s on screen, including about 1.45 s at full opacity.

## Character continuity
- **Proportions (one rig, used throughout):** standing height 300 px; head Ø 64 px (circular,
  featureless); limb thickness 22 px with rounded caps; torso ~110 px; white `#f4f4f2` with soft
  `#c9c9c6` shading. Rig scale never changes except through camera zoom.
- **Positions:** knock at x≈360 · step-back at x≈330 · seated against the wall at x≈330 (head at
  y≈1210, about 100 px below and 175 px left of the handle) · threshold at x≈560, just inside the door frame.
- **Required pose / motion assets (new, reusable):** knock (wind-up / impact / recoil) · heavy knock ·
  weak knock with lean · step back / step forward · look up · turn and slide-down sit · seated idle
  breathing · head lift + notice · stand up from sitting · reach / hover / grip · pull (lean back) ·
  look back over the shoulder · head lower / shoulder drop.
- **Environment assets (new, reusable):** dark wall + floor set, tall door with frame and handle,
  hinged door-swing, under-door light line, flood-light wedge and rays, haze/dust layer.

## Final message treatment
- **Exact wording:** It was never locked.
- **On-screen duration:** ≈1.7 s visible (≈1.45 s fully opaque). If the preview shows this reads too
  fast, I will propose extending the runtime to ≈14.5 s for approval rather than changing it silently.
- **Position / safe margins:** one line, Inter SemiBold ≈64 px, `#f4f4f2`, centred in the left/centre
  safe column at y≈1400–1490 (inside the 1500 px bottom safe line). The flood-light wedge angles toward
  the lower right so the text sits on darker floor, with a soft dark shadow behind it for contrast.
- **Reveal / hold / exit:** fade + slight rise in; hold to the last frame; no exit animation.

## Sound plan summary
All sounds are generated locally in code (FFmpeg synthesis: tones, filtered noise, envelopes). No
licensed, stock or paid audio is used. The mix targets about −14 LUFS with true peaks at or below
−1 dBTP, and the master is stereo AAC at 48 kHz. Sources are recorded in `assets-used.md` during
production.

## Production notes and assumptions
- The room behind the door is never shown in detail, only as light. This keeps the message abstract.
- Red is limited to the under-door line, its floor bounce and a thin rim on the open door's edge.
- Motion is deterministic and frame-based. Haze and dust use a fixed random seed.
- Before the final render, I'll render a half-size preview and send it to you as an attachment and to
  the Google Drive folder.

## Approval
- [x] User approved storyboard (2026-12-03, with the three refinements above)
