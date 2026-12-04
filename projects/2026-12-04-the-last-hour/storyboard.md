# Storyboard — Gate B (v1)

**Status:** GATE B APPROVED 2026-12-04 with all five recommended decisions, plus two requirements
(final shot: him, the blank paper and the dead clock clearly visible, message placed clear of them;
completely motionless from 00:00, pencil never touches). Preview v1 rejected at Gate C for a focused
visual revision (startup, acting, pencil shot, final framing); preview v2 rendered. Full-resolution
rendering waits for preview approval. Revision changes and deviations: see `review-notes.md`.

- Project ID: 2026-12-04-the-last-hour · Working title: The Last Hour
- Runtime: **20.0 s = 1200 frames @ 60 fps**, 1080 × 1920 (9:16). One-off length set by the brief.
- Final message (exact): **YOU CAN’T GET TIME BACK.** (Inter SemiBold)
- Graphic mode: the in-world countdown clock + the final message only. No other text.
- 12 shots, 11 cuts. The camera never repeats a setup. Every cut lands on an action, a gaze, a clock change or a sound.

## The room (one consistent 3-D layout used by every shot)

```text
   back wall (charcoal) ─────────────────────────────────────────────
        ┌──────────────────────────┐
        │   ██ ██ : ██ ██   (red)  │  ← large digital clock, high on the back wall
        └──────────────────────────┘     (seven-segment, ~2.3 × his head-to-hip height wide)
                 ░ red spill on wall and ceiling ░

                     O   ← him, seated, BACK TO THE CLOCK, facing the desk / camera side
                    /|\
          [chair]  / | \
   ──────────────────────────────────── floor
             ╔═══════════════════╗  ← desk between him and the front camera positions
             ║ ▭paper ✎pencil ▯phone  ⌒lamp (right) ║
```
- **Key staging decision:** the clock hangs on the wall **behind him**. He sits with his back to it,
  which is why he doesn't notice. The realisation is a turn over his shoulder. Front shots keep the
  clock above and behind his head, so the audience watches the time he ignores.
- **Screen direction:** in side shots he faces **screen-right** (desk and lamp right, clock left and
  above). In front shots he faces camera and the clock is above him. The 180° line runs along the
  desk edge, and no shot crosses it.
- **Objects:** desk (plain dark slab, one drawer-less leg pair), chair (simple, with a low back),
  one white A4-like sheet, a pencil (pale wood/grey graphite; no colour accent), a black phone whose
  screen glows **neutral cool-white** (no blue, no UI), and an articulated desk lamp with a warm cone.
  Nothing else is in the room.
- **Depth:**
  - Far: back wall, clock, red wall spill, haze.
  - Mid: him, chair, desk.
  - Near: desk edge, lamp arm and paper edge in some shots, all soft and parallax-moving.
- **Character:** the existing rig at the same proportions throughout. Seated poses use the leg IK
  (feet planted on the floor, pelvis on the chair).

## Countdown (story-internal, fictional; red seven-segment digits, MM:SS)

The clock runs in real time (one second per second) between **time jumps**. Jumps happen on cuts or
on a visible time-lapse roll. The audience reads every landmark from the brief. 00:04 and 00:03 pass
while the clock is off-screen, so the visible sequence is exactly the brief's.

| Time (s) | Display | How |
|---|---|---|
| 0.00–0.30 | segments flicker on → **60:00** | Activation (first frame already mid-flicker) |
| 1.30 / 2.30 / … | 59:59, 59:58 … 59:54 | Real-time seconds (one tick each) |
| 7.00 | **45:00** | Jump on the cut 2C → 3A |
| 8.30 | 45:00 → **20:00** | Visible time-lapse roll: minute digits blur down for 0.15 s |
| 9.60 | **05:00** | Jump on the cut 3A → 3B |
| 11.00 | **00:05** | Jump on the cut 3B → 4A, with a sharp warning beep |
| 12.00 / 13.00 | 00:04, 00:03 | Real time, clock off-screen (heard as ticks) |
| 14.00 | **00:02** | Visible (5A) |
| 15.00 | **00:01** | Visible (5A) |
| 16.00 | **00:00** | Visible (5B, rack focus to the clock) |
| 16.00–16.20 | 00:00 flashes once and dies | Electronic shutdown; segments go dark |
| 17.00–20.00 | dead (unlit) | Ghost segments barely visible as dark glass |

## Lighting progression
| Time | Lamp (warm) | Room ambient | Red (clock spill) | Note |
|---|---|---|---|---|
| 0.0–7.0 | 1.0 | 0.35 | 0.5 | Warm pool on the desk, dark charcoal room |
| 7.0 (45:00) | 0.8 | 0.28 | 0.55 | Each jump is darker |
| 8.3 (20:00) | 0.6 | 0.2 | 0.6 | |
| 9.6 (05:00) | 0.45 | 0.14 | 0.7 | Lamp cone narrows, shadows longer |
| 11.0–16.0 | 0.4 | 0.1 | 0.8, pulsing faintly on each tick | Red now dominates |
| 16.0 | 0.4 → 0 over 0.25 s (filament fade) | 0.1 → 0.05 | 0 at 16.15 | **The room goes dark** |
| 16.25–20.0 | 0 | 0.05 (cold, sourceless) | 0 | Just enough to read the white figure, the paper and the dead clock |

The phone adds a small neutral-white glow on his head and hands while it's in use (5.2–8.3).

## Shot-by-shot storyboard

### 1 · The Countdown — 0.00–3.00 (Setup)
| | |
|---|---|
| **1A** 0.00–3.00 | **ECU → WS, front, eye level → slightly high.** Frame 0: the red segments are already flickering on, filling the frame. 60:00 locks at 0.30. Holds to 1.20, then an eased **pull-back** (1.20–2.70) with a **rack focus** from the clock to him. The clock falls out of focus at the top of frame and he is revealed seated below it at the desk, lamp-lit, facing us. Settles 2.70–3.00. |
| Story reason | The clock is the first and loudest thing. The pull-back places him under it, unaware, with everything he needs in front of him. |
| Action | Seated, still, hands resting either side of the blank paper. A small breath. 1.30: the first tick. |
| Sound | Deep electrical activation thump + segment buzz (0.00), a low clock hum from 0.3, slow single ticks on each second (1.30, 2.30). |
| Transition | Cut at 3.00 on his hand starting to move. |

### 2 · Tomorrow — 3.00–7.00 (Conflict begins)
| | |
|---|---|
| **2A** 3.00–4.40 | **MS, side profile, eye level** (he faces screen-right). Slow push-in (≈5 %). |
| Action | 3.00 his right hand **reaches for the pencil** · 3.35 stops a few cm short; **hesitates** (fingers hover, 0.35 s) · 3.75 instead of picking it up, **nudges the pencil** to lie parallel with the paper's edge · 4.05 squares the **paper** with both hands (an unnecessary adjustment). |
| Story reason | Profile shows the reach/stop clearly. The hesitation is the whole problem in one gesture. |
| Sound | Pencil roll on wood (3.80), paper slide (4.10), slow ticks continue. |
| **2B** 4.40–5.60 | **Overhead, top-down, static** over the desk: paper centred, pencil, phone, lamp pool. |
| Action | 4.40 his hands finish squaring the paper · 4.70 hands **withdraw** out of frame (he **leans back**; the chair creaks) · 5.10 a hand comes back in, not for the pencil but for the **phone** · 5.30 lifts it out of frame. The paper and pencil are left alone in the light. |
| Story reason | The overhead turns the desk into a diagram of choice: the hand passes the pencil and takes the phone. |
| Sound | Chair creak (4.75), phone slide and lift (5.15–5.30). |
| **2C** 5.60–7.00 | **Low-angle MCU, front three-quarter.** He's leaning back in the chair, the phone glowing on his faceless head. The clock is above and behind him, **out of focus, red, ticking (59:55, 59:54)**. A very slow push-in. |
| Action | Thumb scrolls in small flicks (5.9, 6.3, 6.6). Head slightly bowed to the screen. He's comfortable. |
| Story reason | The low angle stacks the ignored clock over his head. The out-of-focus clock is what he's choosing not to see. |
| Sound | Soft phone taps, slow ticks, faint room tone. |
| Transition | Cut at 7.00 on a scroll flick → **time jump**. |

### 3 · Time Disappears — 7.00–11.00 (Conflict)
| | |
|---|---|
| **3A** 7.00–9.60 | **WS, front, slightly high, locked-off "time-lapse" frame** with a slow creeping push (≈6 %). The whole room: clock big at the top, him at the desk, lamp pool. **45:00** at 7.00. |
| Action | 7.00 slumped back, legs stretched out, still on the phone (**staring at the screen**) · 8.30 **time-lapse jump** (6-frame pose blend + the digits roll to **20:00**): the phone is face-down on the desk; he has **returned his attention to the paper**, chin on his hand, and he does nothing (**remains inactive**). Small breathing, one slow blink-like head dip. |
| Story reason | Locked framing makes the jump read as time vanishing while nothing changes. Each jump also takes light out of the room. |
| Sound | Ticks start to **accelerate** (from 1/s to ≈2.5/s by 11.0, unrelated to the display, a tension device); subtle mechanical pulses on the jumps; an unsettling low-frequency ambience; music begins: a low, slowly rising cluster. |
| **3B** 9.60–11.00 | **Low-angle MS from desk height**, his head tipped back, **staring into nothingness**; the clock above him reads **05:00**, sharp. Slow push-in. |
| Action | Motionless apart from breathing; one small idle gesture (fingers tap the desk twice, 10.2). |
| Story reason | Low angle: the clock now looms. He's literally looking up and still not seeing it. |
| Sound | Music builds; ticks faster; the low drone thickens. |
| Transition | Cut at 11.00 → **jump to 00:05** with the beep. |

### 4 · The Realisation — 11.00–14.00 (Turn)
| | |
|---|---|
| **4A** 11.00–11.65 | **MCU, side, eye level.** Red light on the side of his head. 11.00 the **sharp electronic beep**. He stops. 11.15 his **head turns toward the clock** (over the shoulder, back-left), with the upper body following. |
| Sound | **Music drops away instantly at 11.00.** Only the beep and the ticks remain. |
| **4B** 11.65–11.95 | **POV, extreme low angle up at the clock:** **00:05**, huge, red, sharp. |
| Story reason | His point of view: the first time he really sees it. A short, hard shot. |
| **4C** 11.95–14.00 | **MS, front, slightly low, push-in** (≈10 %, accelerating). The clock is out of frame above (00:04 and 00:03 pass unseen; red light pulses on him with each tick). |
| Action | 12.00 **posture changes**: he sits bolt upright and his **shoulders tense** and rise · 12.50 he **looks down at the blank paper** · 12.90 a beat of frozen dread · 13.30 he **suddenly reaches** and snatches the pencil (13.55), pulling his chair in (13.7). The most expressive performance in the video, still physical and contained. |
| Sound | Ticks at 12.00 and 13.00, loud and dry; a breath-like whoosh on the turn; the pencil snatch (13.55); a chair scrape (13.7). |
| Transition | Cut at 14.00 on the lean-in. |

### 5 · Too Late — 14.00–17.00 (Ending)
| | |
|---|---|
| **5A** 14.00–15.40 | **Low-angle tracking**, at desk height from his side and slightly in front. The paper edge is soft in the foreground, he **leans over the paper**, and the clock is above in the background: **00:02 (14.00) → 00:01 (15.00)**. The camera tracks with his lean (≈60 px, eased). |
| Action | Pencil in hand, he positions it; his hand is unsteady (a small tremor). The pencil starts to descend. |
| Story reason | The track carries his urgency. Keeping the clock in frame makes the race visible. |
| Sound | Rising tension (a riser + the pulse returns, sparse); **ticks accelerate** (half-second subdivisions). |
| **5B** 15.40–17.00 | **ECU at paper level** (a lens on the desk). **Pencil tip and blank paper sharp** in the foreground, the red clock **blurred** in the background. The tip descends slowly; the gap closes. **15.85–16.00 rack focus to the clock: 00:00**, sharp. At 16.00 the pencil **stops ≈3 mm above the paper. It never touches.** 16.00 the clock flashes and **dies** (16.15). 16.00–16.25 the lamp fades out. The room goes dark. The tip, still not touching, is just readable in the faint cold ambient. |
| Story reason | The rack focus makes the clock and the pencil compete for the same instant, and time wins. |
| Sound | Ticks merge into a fast flutter, then **the electronic shutdown at 16.00** (a falling tone + relay click); everything cuts with it. |
| Transition | Cut at 17.00 (on silence) to the final wide. |

### 6 · The End — 17.00–20.00
| | |
|---|---|
| **6A** 17.00–20.00 | **WS, front, slightly high, perfectly static.** The dark room: him **frozen, leaning over the desk with the pencil hovering above the blank paper**; the dead clock above (unlit dark glass, ghost segments barely visible); no lamp light. Only the cold, sourceless ambient. |
| Action | No movement except a barely visible breath. He doesn't get up. The paper is blank. |
| Typography | **YOU CAN’T GET TIME BACK.** in Inter SemiBold, ≈64 px, soft white (#e9e9e7), one line or two (YOU CAN’T GET / TIME BACK.), set in the dark lower third under the desk, left-aligned to the safe margin (x 90), inside y 1300–1500. Fades in 17.60–18.20 (0.6 s, no movement), holds to the last frame. |
| Story reason | Letting the image breathe: the stillness and the blank paper are the ending. The message only names it. |
| Sound | A brief, low cinematic impact at 17.00 (sub thump with a dark tail), then near-silence: a faint room tone that thins to nothing by 19.6. No music resolution. |

## Camera plan summary
| Shot | Time | Size | Angle / view | Movement | Transition in | Story reason |
|---|---|---|---|---|---|---|
| 1A | 0.00–3.00 | ECU → WS | Front, eye → slightly high | Hold, eased pull-back + rack focus | — (first frame) | The clock first, him under it |
| 2A | 3.00–4.40 | MS | Side profile, eye level | Slow push-in | Cut on action | The reach and the hesitation |
| 2B | 4.40–5.60 | Insert (desk) | Overhead top-down | Static | Cut on action | The choice: pencil vs phone |
| 2C | 5.60–7.00 | MCU | Low, front three-quarter | Very slow push | Cut on the phone lift | The ignored clock above his head |
| 3A | 7.00–9.60 | WS | Front, slightly high | Locked, slow creep | Cut + time jump | Time vanishing while nothing changes |
| 3B | 9.60–11.00 | MS | Low angle, front | Slow push-in | Cut + time jump | The clock looms |
| 4A | 11.00–11.65 | MCU | Side, eye level | Static | Cut + jump + beep | Hearing it |
| 4B | 11.65–11.95 | ECU (POV) | Extreme low, up at the clock | Static | Cut on the gaze | Seeing it |
| 4C | 11.95–14.00 | MS | Front, slightly low | Accelerating push-in | Cut on action | Panic building |
| 5A | 14.00–15.40 | MS | Low, side-front | Tracking with his lean | Cut on the lean | Racing the clock |
| 5B | 15.40–17.00 | ECU | Paper level | Static + rack focus | Cut on the descent | Pencil vs zero |
| 6A | 17.00–20.00 | WS | Front, slightly high | Static | Cut on silence | Let it breathe |

Variety: three front wides at different heights and moments (1A end, 3A, 6A) bracket the film, with
the ending a darker echo of 3A. Two low angles (2C, 3B) make the clock loom. There's one overhead,
one POV, one tracking shot and two rack focuses (1A, 5B).

## Sound design (all generated in code; cue times shared via `cues.json`)
| Time | Cue | Character |
|---|---|---|
| 0.00 | Electrical activation (sub thump + segment buzz) | Deep, immediate, no fade-in |
| 0.30 → 16.00 | Clock hum | Low, tonal, slightly unstable |
| 1.30 … 6.30 | Slow ticks, one per second | Dry, close |
| 3.80 / 4.10 | Pencil roll / paper slide | Small, tactile |
| 4.75 | Chair creak (leans back) | Wooden |
| 5.15–5.30 | Phone slide + lift | Soft |
| 5.9 / 6.3 / 6.6 | Phone taps | Very soft, no UI sounds |
| 7.00 / 8.30 / 9.60 | Mechanical pulse on each time jump | A low "thunk" with a short time-smear |
| 7.00 → 11.00 | Ticks accelerate; unsettling low ambience; music builds (low rising cluster) | Tension, never loud |
| 11.00 | **Sharp electronic beep**; music cut dead | The realisation |
| 12.00 / 13.00 | Ticks, prominent | Exposed |
| 13.55 / 13.70 | Pencil snatch / chair scrape | Sudden |
| 14.00 → 16.00 | Riser + sparse pulse; ticks subdivide and accelerate | Mounting |
| 16.00 | **Electronic shutdown** (falling tone + relay click); everything stops | Abrupt, final |
| 17.00 | Low cinematic impact | Brief, dark |
| 17.3 → 20.0 | Near-silence (faint room tone, fading out by 19.6) | Uncomfortable |
- **Mix:** ≈ −16 LUFS integrated (slightly quieter than the last two, to keep the silence heavy),
  peaks ≤ −1 dBFS, AAC 48 kHz stereo. All sources project-generated and logged in `assets-used.md`.

## Technical plan (reuse first)
- **Composition:** `src/projects/the-last-hour/` in the existing Remotion project.
  - `cues.json` is the single source of timing for the animation and the sound script.
  - `timeline.ts` (shots, light, clock state), `character.ts` (pose keys), a set file and `FinalMessage.tsx`.
- **One 3-D room** projected through the existing `perspective` camera (built for The Elevator 6A),
  so every angle (front, side, overhead, low, POV) shows the same geometry. The rig is drawn as a
  view-aligned 2.5D figure (the existing `viewYaw` approach). The overhead 2B uses a simple top-down
  view of his forearms and hands.
- **New reusable assets** (library):
  - `DigitalClock`: seven-segment, with activation flicker, a time-lapse roll and a dead state.
  - `Desk`, `Chair`, `DeskLamp` (light cone and pool), `Phone`, `Paper`, `Pencil`.
- **Rig:** seated poses with the existing leg IK (`ground: 'feet'`, pelvis on the chair). Arm IK
  drives the reach, pencil, paper and phone contacts. The pencil and phone are parented to the hand
  while held. Proportions are unchanged; Never Locked and The Elevator stay bit-identical (regression check).
- **Typography:** Inter SemiBold (bundled). The clock digits are drawn segments, not a font.
- **Checks:**
  - A pencil-gap check: the tip never touches the paper, minimum gap at 16.00 ≈ 3 mm (≥ 6 px).
  - Countdown-state assertions (the visible values exactly match the table).
  - Cut-only frame-difference spikes, plus the usual render QC.

## Decisions for you to confirm
1. **The clock is behind him** (back wall), so the realisation is a turn over his shoulder. This is my
   reason for "he doesn't notice". *Recommended.*
2. **Real-time seconds between jumps** (60:00 → 59:59 … ticks), with 00:04 and 00:03 passing
   off-screen so the visible landmarks are exactly yours. Alternative: hold each landmark frozen
   between jumps (simpler, but a ticking sound over a frozen display reads as a mistake). *Recommended: real time.*
3. **The pencil stops ≈3 mm above the paper** at 16.00, with the clock dying and the lamp fading
   together, then a cut to the static wide where he stays frozen over the paper. *Recommended.*
4. **Phone glow:** neutral cool-white, no UI and no blue, so red stays the only colour accent besides the lamp.
5. **Message layout:** one line at ≈56 px, or two lines (YOU CAN’T GET / TIME BACK.) at ≈64 px.
   *Recommended: two lines*, matching the restraint of the previous videos.
