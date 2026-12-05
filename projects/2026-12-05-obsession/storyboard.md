# Storyboard — OBSESSION (Gate A, revision 2)

- Project ID: 2026-12-05-obsession
- Working title (internal only): OBSESSION
- Runtime: **20.00 s** = 1200 frames @ 60 fps (600 @ 30 fps preview)
- Core message: Motivation fades. Discipline finishes. Obsession keeps going.
- Final message: none — fade to black while Obsession's counter is still rising.
- Music grid: **120 BPM**, 4/4 → 1 beat = 0.5 s = 30 frames @ 60 fps; 1 bar = 2.0 s.

## Revision 2 changes (user corrections, 2026-12-05)
1. Final push-in keeps **all three characters, titles and frozen counters in frame**:
   Motivation still walking away in the background, Discipline standing beside his station.
2. Eyes: **small white eyes with subtle dark pupils and a fine dark outline**; brows dark charcoal,
   very subtle.
3. Counters use **stylised counting**. Final: **13 / 28 / 39**. Motivation is far below Discipline;
   Obsession leads by a clear but moderate margin.
4. New skills added: `cinematography`, `motion-typography`.
5. Original code-generated soundtrack, aggressive from frame 0, no SFX, runs through the fade, hard cut at 20 s.
6. 2.0 s final hold with Obsession still pulling up at the same pace; counter ticks during the fade.

---

## 1. Layout (fixed wide shot, 1080 × 1920)

```
 y≈ 480   MOTIVATION      DISCIPLINE       OBSESSION      ← titles: white, Inter SemiBold 32 px, tracked caps
 y≈ 550       01              01               01         ← counters: Inter 80 px tabular — gold / white / deep red
 y≈ 780   ═════════       ═════════        ═════════      ← three identical bars, same height
             ○               ○                ○            ← characters hang below the bars
            /|\             /|\              /|\
 y≈1420  ~~pool~~        ~~pool~~         ~~pool~~       ← three identical floor light pools
          x = 250          x = 540          x = 830       ← station centres, 290 px spacing (symmetric about 540)
```

- Station spacing, bar height, light cone, pool size and brightness are one shared constant and
  never change per station.
- The text block spans about x 120–960 and y 450–610. That keeps it clear of the Reels/Shorts
  top bar, right-hand buttons and bottom caption area, and keeps it in frame during the push-in.
- Floor line y ≈ 1420; the lower quarter is dark floor fading to black.

## 2. Character rig (identical for all three)

- White rounded stickman: circular head, capsule torso, thick rounded limbs, same proportions and
  line weight for all three. Obsession is **not** larger.
- **Eyes:** small white ovals with a fine dark-charcoal outline (~1.5 px at 1080 w) and a small
  dark pupil. The white of the eye stays white. **Brows:** short, thin, dark charcoal, low opacity.
  No mouth or nose. Expression comes only from eyelid closure (the top of the eye flattens),
  pupil direction, brow angle and head tilt.
- Overhand grip at shoulder width. Hands stay locked to the bar; arms are 2-bone IK
  (hand → elbow → shoulder), so limb lengths never change. The body moves from dead hang (arms
  straight) to the top (chin clearly over the bar).
- Each rep: top squeeze → controlled descent → brief dead hang → pull. Ease-out on the pull,
  ease-in-out on the descent. No linear motion, snaps or floating.

## 3. Rep timing (physical motion)

| Character | Rep tops (s) | Notes |
|---|---|---|
| MOTIVATION | 0, 1.0, 2.0, 3.1, 4.4, 6.0 · failed rep 6.4–7.8 | Periods grow 1.0 → 1.6 s; reps 4–6 get sloppy |
| DISCIPLINE | every 1.5 s: 0 → 13.5 (10 reps) | Identical rhythm, no change, no breaks |
| OBSESSION | 0, 1.5, 3.0, 4.5, 6.0, 7.25, 8.25, 9.0, then **every 0.75 s to 19.5** | Same as Discipline until 6 s, then accelerates; pace locked from 9 s to the end |

## 4. Counter timeline (stylised; instant changes, no animation)

The counters run at a believable stylised pace and are not tied one-to-one to physical reps.
Frame 0: all three show `01`.

| Character | Tick schedule (60 fps frames) | Final |
|---|---|---|
| MOTIVATION (gold) | every 24 f to f192 (→09), then f222, 258, 303, 360 — slowing | **13**, frozen at 6.0 s |
| DISCIPLINE (white) | every 30 f (every beat) to f810 | **28**, frozen at 13.5 s |
| OBSESSION (deep red) | every 30 f to f360 (→13); f388, 415, 441; every 26 f to f857 (→32); then **locked to his rep tops every 45 f**: f900 … f1170 | **39** at 19.5 s, still rising in the fade |

Story checkpoints:

| Time | MOT | DIS | OBS | What the viewer reads |
|---|---|---|---|---|
| 3.2 s | **09** | 07 | 07 | Motivation is ahead — enthusiasm looks like it's winning |
| 6.0 s | 13 | 13 | 13 | All three level: the turning point |
| 8.0 s | 13 | 17 | 17 | Motivation has stopped counting |
| 10.0 s | 13 | 21 | 22 | Obsession edges ahead |
| 13.5 s | 13 | **28** | 30 | Discipline finishes; Obsession slightly ahead |
| 16.8–18.8 s (hold) | 13 | 28 | 35 → 38 | Clear but moderate lead |
| 19.5 s (in fade) | 13 | 28 | **39** | Still counting as the picture goes black |

In the push-in and hold, Obsession's counter ticks exactly on each visible rep top. Seen up close,
the count matches his motion.

---

## 5. Shot-by-shot

### SCENE 1 — Immediate action · 0.00–4.00 s (f0–239)
| | |
|---|---|
| First frame | All three at the top of rep 1, chins over the bar, counters `01`: a symmetrical image already in action. |
| Camera | Locked symmetrical wide; seeded breathing drift ≤ 4 px. |
| Motivation | Quick, bouncy 1.0 s reps with an extra knee tuck on each pull. Brows lifted, eyes wide, pupils up toward the bar: eager. |
| Discipline | 1.5 s reps, legs still, ankles crossed. Flat neutral brows, steady eyes looking ahead. |
| Obsession | Same as Discipline. The viewer can't yet tell them apart. |
| Lighting | Three identical top spotlights, soft volumetric cones in thin haze, identical floor pools, faint rim light on bodies, near-black elsewhere, subtle grain and a symmetric vignette. Constant for the whole video. |
| Music | Full force on frame 0 with no intro: low boom, distorted sub-bass, half-time drums (kick on 1, snare on 3), dark D-minor drone, low 8th-note synth ostinato. |

### SCENE 2 — The difference · 4.00–8.00 s (f240–479)
| | |
|---|---|
| Motivation | Reps at 4.4 s and 6.0 s are sloppy: leg swing, head craning, chin barely clears. Inner brows lift (strain) and eyes half-close. Counter slows and freezes at **13** at 6.0 s. **6.4–7.8 s failed rep:** a slow pull that stalls about 70 % up, visible trembling, two small leg kicks, then he sinks back down. Eyes squeeze nearly shut. |
| Discipline | Unchanged rhythm and face. |
| Obsession | Level with the others at 6.0 s, then accelerates (1.25 s → 1.0 s reps). Pulls become explosive, legs tight. Brows lower and angle down; pupils fixed forward: focus. The counter starts pulling ahead. |
| Music | Adds 16th-note metallic hats and taiko-style low tom fills; the ostinato steps up. |

### SCENE 3 — Motivation quits · 8.00–11.00 s (f480–659)
| | |
|---|---|
| Motivation | 7.8–8.0 dead hang, head drops. **8.0 s lets go** on the bar-line downbeat. Lands at 8.2 s, knees absorbing the weight. 8.3–9.2 bent over, hands on knees, shoulders heaving. 9.2–9.6 straightens and turns away. **From 9.6 s he walks slowly upstage-left into the haze, back to camera, and never looks back.** Perspective scale goes 1.0 → ~0.6 by 20 s. He stays dimly visible at ≥ 45 % brightness, lit by haze and a faint rim, and is still walking at the end. |
| Discipline | Same rhythm. |
| Obsession | Locked to 0.75 s reps from 9.0 s: fast, powerful and strict, from full hang to chin over the bar every rep. |
| Music | Heavy downbeat at 8.0 s with the drop; a filtered low pulse thickens. |

### SCENE 4 — Discipline finishes · 11.00–15.00 s (f660–899)
| | |
|---|---|
| Discipline | **13.5 s final controlled rep → 28, frozen.** Descends 13.5–14.15, lets go at 14.2, lands softly at 14.35. 14.5–15.3: two calm steps to the screen-left side of his station, at the edge of his light pool, then turns to face forward. **He stays standing there to the end**: relaxed arms, slight breathing motion in the shoulders, neutral brows, relaxed lids. Done, not defeated. |
| Obsession | 27 → 33. From 13.0 s the fatigue builds: subtle controlled trembling in the arms and torso during the top and bottom holds (1 → 3 px, ~9 Hz, seeded), the head dips at the bottom, brows tighten, lids narrow. Form stays strict and safe. |
| Motivation | Still walking away in the background. |
| Music | Build: snare density rises from 13.0 s, synth riser into 15.0 s, 0.25 s drum choke at 14.75 s. |

### SCENE 5 — Final push-in, hold, fade · 15.00–20.00 s (f900–1199)
| | |
|---|---|
| Push-in | **15.0–16.8 s**, ease-in-out with a soft landing. The main plane scales 1.0 → ~1.2 and the frame centre drifts toward Obsession (x 540 → ~575) and down slightly onto the bodies. 2.5D layers move at different rates: back wall and haze 1.0 → 1.06, stations and characters 1.0 → 1.2, foreground drifting haze 1.0 → 1.4. The parallax makes it read as a physical dolly move, not a flat zoom. The push is deliberately restrained, because **all three titles, frozen counters and characters must stay in frame**. Obsession dominates through being the only one moving, the frame's bias toward him, slight background defocus on the far-away Motivation, and the counter highlight. He does not get bigger. |
| Final composition | Left: MOTIVATION `13` above an empty bar, his small figure walking away into the haze. Centre: DISCIPLINE `28` above an empty bar, Discipline standing still beside it. Right: OBSESSION counting, still doing pull-ups. |
| Hold | **16.8–18.8 s**: a full 2.0 s locked composition. Obsession keeps the 0.75 s pace: exhausted, trembling, head lower between reps, eyes narrow, brows hard, technique clean. No stop, no victory pose. Counter 35 → 38. |
| Counter highlight | **16.8–17.8 s**: Obsession's counter brightens to a luminous red with a soft glow (no size change), then eases back to deep red. |
| Fade | **18.8–20.0 s**: the picture fades to black (ease-in). The counter ticks to **39** at 19.5 s inside the fade. The last frame is fully black. |
| Music | Final drop at 16.0 s: full kit, double-time hats, the biggest bass. It continues at full energy through the fade and **cuts off at 20.0 s on the bar line** (10 ms de-click only, no audio fade). |

---

## 6. Music plan (soundtrack only, no SFX)

- An original track synthesised in code for this project (Python/NumPy → WAV → FFmpeg): sub/808
  bass, distorted bass stabs, kick, layered snare/clap, taiko-like toms, metallic hats, dark
  drone pad and a noise riser. No samples or third-party audio, so it is fully cleared; this is
  recorded in `assets-used.md`.
- Arc: 0 s full-force start → 4 s hats and toms added → 8 s heavy downbeat → 13 s build →
  14.75 s choke → 16 s final drop → 20 s hard cut.
- Mix target: about −14 LUFS integrated, true peak ≤ −1 dBTP, stereo, 48 kHz AAC.

## 7. Technical plan (Gate B, after approval)

- A minimal Remotion 4 project at the repo root (`package.json`, `remotion.config.ts`,
  `src/Root.tsx`). Reusable parts go in `src/lib/` (`StickFigure`, `PullUpStation`,
  `StudioEnvironment`, `CameraRig`, `Counter`); this video's code goes in
  `projects/2026-12-05-obsession/src/`.
- All timings above become named frame constants in one `timeline.ts`.
- Font: Inter (installed locally, SIL OFL) with tabular numerals, so the counters never shift.
- Preview: 540 × 960 @ 30 fps. Final: 1080 × 1920 @ 60 fps, H.264 + AAC. `renders/` is git-ignored.
- Remotion licence: free for individuals and companies of up to 3 people.

## Approval
- [x] Storyboard rev 1 approved with corrections (2026-12-05)
- [ ] Storyboard rev 2 approved
