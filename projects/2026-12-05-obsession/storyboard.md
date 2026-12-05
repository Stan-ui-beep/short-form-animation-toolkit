# Storyboard — OBSESSION (Gate A)

- Project ID: 2026-12-05-obsession
- Working title (internal only): OBSESSION
- Runtime: **20.00 s** = 1200 frames @ 60 fps (600 @ 30 fps preview)
- Core message: Motivation fades. Discipline finishes. Obsession keeps going.
- Final message: none (fade to black while Obsession's counter is still rising)
- Music grid: **120 BPM**, 4/4 → 1 beat = 0.5 s = 30 frames @ 60 fps; 1 bar = 2.0 s.
  Every rep "top" and every key action lands on the 0.25 s grid, so motion locks to the beat.

---

## 1. Layout (fixed wide shot, 1080 × 1920)

```
 y≈ 470   MOTIVATION      DISCIPLINE       OBSESSION      ← titles, white, 34 px, tracked caps
 y≈ 540       01              01               01         ← counters 80 px tabular: gold / white / deep red
 y≈ 760   ═════════       ═════════        ═════════      ← three identical bars (same height)
             ○               ○                ○            ← characters hang below bars
            /|\             /|\              /|\
 y≈1420  ~~pool~~        ~~pool~~         ~~pool~~       ← three identical floor light pools
          x = 230          x = 540          x = 850       ← station centres, 310 px spacing
```

- Perfect left/right symmetry around x = 540. Station spacing, bar height, light cone, pool size
  and brightness are one shared constant — never animated per station.
- All text sits between y ≈ 440 and 600 and x ≈ 90–990: clear of the Reels/Shorts top bar
  and bottom caption/right-rail UI.
- Floor line y ≈ 1420. Lower ~25 % of the frame is dark floor fading to black (safe zone for UI).

## 2. Character rig (identical for all three)

- White rounded stickman: circular head, capsule torso, thick rounded limbs, same line weight.
- Face: two **small dark-charcoal oval eyes** + two **very thin short brows** (see Assumption A1).
  No mouth, nose or other features. Expressions only via eye openness, brow angle and head tilt.
- Hands wrap the bar (overhand grip, shoulder width). Arms are 2-bone IK from hand → shoulder,
  so limb lengths never change. Body translates vertically from dead hang (arms straight) to top
  (chin clearly above bar). Legs together, slight knee bend; ankles crossed for Discipline/Obsession.
- Rep phases (scaled per period): top squeeze → controlled descent → brief dead hang → pull.
  Ease-out on the pull, ease-in-out on the descent; no linear motion, no snaps.

## 3. Rep & counter timeline (counter changes instantly at the top of each rep)

Frame 0 = all three at the **top of rep 1**, chins over the bar, counters `01`.

| Rep top (s) | MOTIVATION (gold) | DISCIPLINE (white) | OBSESSION (deep red) |
|---|---|---|---|
| 0.00 | 01 | 01 | 01 |
| 1.00 | 02 | | |
| 1.50 | | 02 | 02 |
| 2.00 | 03 | | |
| 3.00 | | 03 | 03 |
| 3.25 | 04 | | |
| 4.50 | | 04 | 04 |
| 4.75 | **05 — final, frozen** | | |
| 5.75 | | | 05 |
| 6.00 | | 05 | |
| 7.00 | | | 06 |
| 7.50 | | 06 | |
| 8.00 | | | 07 |
| 9.00 | | 07 | 08 |
| 9.75 | | | 09 |
| 10.50 | | 08 | 10 |
| 11.25 | | | 11 |
| 12.00 | | **09 — final, frozen** | 12 |
| 12.75 → 19.50 | | | 13 … 22 (every 0.75 s) |

Rep periods: Motivation 1.0 → 1.0 → 1.25 → 1.5 s then fails. Discipline **1.5 s every rep, no
exceptions**. Obsession 1.5 (×3) → 1.25 (×2) → 1.0 (×2) → **0.75 s locked from 9.0 s to the end**.

Story beats the numbers create:
- 0–3.25 s: Motivation is *ahead* (04 vs 03 vs 03) — enthusiasm looks like it's winning.
- 4.5 s: all three show `04` — the turning point.
- 12.0 s: Discipline finishes on 09; Obsession on 12 (moderate, readable lead).
- End: 05 / 09 / **22**, Obsession still counting during the fade.

---

## 4. Shot-by-shot

### SCENE 1 — Immediate action · 0.00–4.00 s (frames 0–239)
| | |
|---|---|
| Camera | Locked symmetrical wide. Very slow breathing drift ≤ 4 px (seeded, imperceptible) so it never feels like a still. |
| Motivation | Fast, bouncy reps (1.0 s). Brows lifted, eyes fully open, head up — eager. Slight extra leg tuck on each pull = energy. |
| Discipline | 1.5 s reps, legs still, neutral flat brows, eyes steady. |
| Obsession | Identical to Discipline: 1.5 s, neutral face. Viewer can't yet tell them apart. |
| Counters | M 01→02→03→04 · D 01→02→03 · O 01→02→03 |
| Lighting | Three identical top spotlights, soft volumetric cones in light haze, identical floor pools, faint rim light on bodies, near-black everything else. Constant all video. |
| Music | Frame 0 hits at full force (no intro): low boom + distorted sub-bass + half-time drums (kick 1, snare 3), dark D-minor drone, 8th-note low synth ostinato. |

### SCENE 2 — The difference · 4.00–8.00 s (frames 240–479)
| | |
|---|---|
| Camera | Same locked wide. |
| Motivation | Reps 4–5 get sloppy: leg swing/kip, head craning, chin barely clears on 05 (4.75 s). Brows tilt inner-up (strain). **5.5–7.6 s failed 6th rep**: pulls slowly, stalls ~70 % of the way, visible tremble, two small leg kicks, sinks back. Counter stays **05**. Eyes squeeze. |
| Discipline | Unchanged 1.5 s rhythm (04→05→06). Face unchanged. |
| Obsession | Starts accelerating at 4.5 s (1.25 s, then 1.0 s). Pull becomes more explosive, legs locked tight. Brows lower and angle down — focus. Counter 04→05→06→07 — pulls ahead at 7.0 s. |
| Music | Adds 16th-note metallic hats + taiko-style low tom fills; ostinato steps up. |

### SCENE 3 — Motivation quits · 8.00–11.00 s (frames 480–659)
| | |
|---|---|
| Motivation | 7.6–8.0 dead hang, head drops. **8.0 s releases the bar** (on the bar-line downbeat), lands 8.2 s with knee bend absorbing weight (no floating). 8.3–9.2 bent over, hands on knees, shoulders heaving (no breathing sound). 9.2–9.6 straightens, turns screen-left. 9.6–11.0 walks out of his light pool and off frame left, **never looks back**. Station now empty; title + frozen `05` remain. |
| Discipline | 06→07→08, same rhythm. |
| Obsession | Locks to 0.75 s reps from 9.0 s: powerful, fast, strict (full hang to chin-over-bar every rep). 07→08→09→10. |
| Music | 8.0 s heavy downbeat aligns with the drop. Drive continues; a low filtered pulse thickens. |

### SCENE 4 — Discipline finishes · 11.00–15.00 s (frames 660–899)
| | |
|---|---|
| Discipline | 12.0 s final controlled rep → **09**, frozen. 12.0–12.75 controlled descent, 12.75–13.0 dead hang, 13.0 releases, 13.2 lands softly, 13.4 small step back, turns and walks **upstage into the darkness** (shrinks slightly with perspective and darkens out of the light) — gone by 15.0 s. Face neutral, lids slightly relaxed after landing: job done. |
| Obsession | 11→12→…→16. From 13.0 s fatigue builds: subtle controlled tremble in arms/torso at the top and bottom holds (1→3 px, ~9 Hz, seeded), slightly longer dead-hang hold, head dips at the bottom, brows tighter, eyes narrower. Form stays strict and safe. |
| Composition | Two empty lit stations with titles + frozen counters, one still working. |
| Music | Build: snare density rises from 13.0 s, synth riser into 15.0 s; a brief 0.25 s drum choke at 14.75 s for tension. |

### SCENE 5 — Final cinematic push-in · 15.00–20.00 s (frames 900–1199)
| | |
|---|---|
| Camera | **15.0–17.0 s push-in** (ease-in-out, soft landing) toward Obsession: scale 1.0 → ~1.9, centred on his body/counter column, slight upward tilt so the counter sits in the upper third. 2.5D layers (back wall/haze 1.0→1.35, mid stations 1.0→1.9, foreground drifting haze 1.0→2.3) give dolly parallax, not a flat zoom. Discipline's empty station/title slide out of frame left naturally; Motivation's is out of frame. |
| Hold | **17.0–18.8 s** locked final composition (+ continues through the fade ≈ 3 s total on screen). |
| Obsession | Same 0.75 s pace, exhausted but controlled: tremble continues, head lower between reps, eyes narrow, brows hard. No stop, no victory pose. Counter 16→17→18→19→20→21→22. |
| Counter highlight | **17.0–18.0 s** Obsession's counter glows brighter red (luminance + soft red glow, no size change), then eases back to deep red. Other counters untouched. |
| Fade | **18.8–20.0 s** image fades to black (ease-in). Counter still ticks at 18.75 (21) and 19.5 (22) inside the fade. Last frame fully black. |
| Music | 16.0 s final drop: full kit + double-time hats + biggest bass. Continues at full energy through the fade and **cuts off at 20.0 s on the bar line** (10 ms de-click only — no audio fade). |

---

## 5. Music plan (soundtrack only — no SFX)

- Original track generated in code for this project (Python/NumPy synthesis → WAV → FFmpeg mix):
  sub/808 bass, distorted bass stabs, kick, layered snare/clap, taiko-like toms, metallic hats,
  dark pad/drone, noise riser. 120 BPM half-time feel, D minor. No samples, no third-party audio
  → fully cleared; licence recorded in `assets-used.md`.
- Arc: 0 s full-force start → 4 s added hats/toms → 8 s heavy downbeat → 13 s build → 14.75 s
  choke → 16 s final drop → 20 s hard cut.
- Mix target: ≈ −14 LUFS integrated, true peak ≤ −1 dBTP, stereo 48 kHz AAC.

## 6. Technical plan (Gate B, after approval)

- No Remotion project exists yet. Add a minimal Remotion 4 project at the repo root
  (`package.json`, `remotion.config.ts`, `src/Root.tsx`) with reusable parts in `src/lib/`
  (`StickFigure`, `PullUpStation`, `StudioEnvironment`, `CameraRig`, `Counter`) and this video's
  scene code in `projects/2026-12-05-obsession/src/`.
- Font: Inter (installed locally, SIL OFL), tabular numerals so counters never shift.
- Preview: 540 × 960 @ 30 fps (`--scale 0.5`, fps 30). Final: 1080 × 1920 @ 60 fps, H.264 + AAC.
- Renders stay out of Git (`renders/` git-ignored).

## 7. Assumptions & open points

- **A1 Eye colour.** "Small white eyes" on a white head would be invisible. I plan small
  dark-charcoal eyes and brows on the white head. Alternative: white eyes on a dark face disc.
- **A2 "Other two remain visible".** Both characters have already left by the push-in, so I read
  this as their **empty stations, titles and frozen counters** staying visible where framing permits.
- **A3 Exits.** Motivation exits frame-left; Discipline walks upstage into darkness (avoids
  crossing Obsession's station and keeps the symmetry clean).
- **A4 Skills.** The repo has no `cinematography` or `motion-typography` skill. I applied that
  guidance here. Recommended: add two short skills during Gate B (they are not duplicates of
  existing ones).
- **A5 Music source.** Code-generated music is free and cleared but less polished than a produced
  track. Optional upgrade: an AI music service (e.g. ElevenLabs, already connected) — uses paid
  credits, so only with your approval. Or supply your own licensed track.
- **A6 Remotion licence.** Free for individuals and companies of up to 3 people; a company licence
  is needed above that.

## Approval
- [ ] User approved storyboard
