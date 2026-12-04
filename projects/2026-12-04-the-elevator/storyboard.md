# Storyboard — Gate B (v2, corrected)

**Status:** STORYBOARD v2 APPROVED 2026-12-04 (Gate B, after the climb-timing correction) → IN PRODUCTION.
Full-resolution rendering waits for preview approval.

- Project ID: 2026-12-04-the-elevator
- Working title (internal only): The Elevator
- Runtime: **18.0 s = 1080 frames @ 60 fps** (1080 × 1920, 9:16). One-off exception, approved.
- Core message: The way up was always available; waiting for opportunity is the trap.
- Final message (exact): **STOP WAITING.** / **START CLIMBING.**
- Graphic mode: light information. In-world sign, indicator, clock and landing numbers, the label
  ALWAYS OPEN, and the final message.

## Changes from v1
| # | Correction | Where |
|---|---|---|
| 1 | Staircase label is **ALWAYS OPEN**, thin and subtle (EFFORT removed) | Shots 3B–4A, Typography plan |
| 2 | The final message is set in **Inter**. Chakra Petch is used only for in-world architectural lettering | Final message treatment |
| 3 | The climb is restaged: three setups with ellipsis cuts, a natural 0.45 s step pace, a railing-post wipe and locked foot placements | Shot 5, Stair-climb staging, Technical plan |
| 4 | A **gold light progression** is defined, from barely perceptible to full | Gold lighting curve |
| 5 | The final shot keeps its composition and timings; he **keeps walking** into the light and never looks back | Shot 6A |
| 6 | The indicator progression is aligned with the approved concept, and the elevator moving away is made explicit | Indicator beat sheet |

## Scene layout (scene px, stage plane)

```text
  y≈200   ▓▓▓▓ top landing ▓▓▓▓ ▒▒ GOLD doorway ▒▒ (light source; haze rays)
                         05 ▄▄█                                  far plane: stairwell void, haze
                          ▄▄█  flight 4 (steps 19–24)
                    04 ▄▄█                                       near plane: railing balusters,
                     ▄▄█  flight 3 (13–18)                       newel posts, lobby column edge
      [09:00]    03 ▄▄█
  O P P O R T U N I T Y   flight 2 (7–12)
      [ 27 ▼ ]  02 ▄▄█
 ┌────────────┐  (●) ▄▄█  flight 1 (1–6)
 │  ELEVATOR  │  red █
 │  x 240–600 │ x660 █ stair foot x≈820
 │  y 700–1400│      █
─┴────────────┴──────┴──────────────── lobby floor y=1400 (G) ──────────────────────
```
- **Staircase:** rise 50, run 40 px (a steep, effortful ~51° stair). 4 flights of 6 steps, with
  90 px landings numbered 02–05 on the wall. The top landing is at y≈200, opening right into a gold
  doorway. Exact geometry is tuned so the approved 6A composition holds.
- **Elevator:** doors 700 px tall against the 441 px figure. OPPORTUNITY sign above, red indicator
  above the doors, red call button at x≈660, y≈1080 (shoulder height).
- **Depth planes:**
  - Far (≈0.6): stairwell void, ceiling structure, haze.
  - Stage (1.0): walls, floor, elevator, stairs, character.
  - Near (≈1.25): railing balusters, newel posts, a lobby column edge, dust.
- **Screen direction:** the elevator stays left or below; progress runs left→right and up. From the
  decision onward he never moves right→left.

## Shot-by-shot storyboard

### 1 · The Wait — 0.00–3.00 (Setup)
| | |
|---|---|
| **Shot** | 1A ECU → FS · eye level easing to slightly low (−6°) · three-quarter back view |
| **Framing** | Opens on the button, finger and red glow filling the lower-middle third. Ends as a full shot: him in front of the doors' centre, sign and indicator readable above, the stair foot and the first treads dim at the right frame edge. |
| **Movement** | Holds 0.00–0.90 (a tiny 1 % creep). Continuous eased **dolly-out** 0.90–2.40, then settles 2.40–3.00. |
| **Action** | **First frame: finger already pressing.** 0.20 the arm withdraws; 0.60–1.80 two steps back to x≈430; 1.80–3.00 settles: upright, weight even, head slightly up toward the indicator (hopeful). |
| **Lighting** | A cool top-light pool before the doors. Red button glow and red indicator digits. **Gold: barely perceptible** warm edge on the top treads at the frame edge. |
| **Typography** | Sign **OPPORTUNITY** lights up 1.10–1.45 (in-world, Chakra Petch). Indicator **27 ▼** legible from 2.2. |
| **Sound** | Low architectural drone already playing (no fade-in); button click plus soft electronic beep at 0.05; distant shaft hum; two soft footsteps (0.85, 1.35). |
| **Transition out** | Cut at 3.00. |

### 2 · The Waiting Game — 3.00–6.00 (Conflict)
| | |
|---|---|
| **Shot 2A** 3.00–5.10 | **WS, high angle (+12°)**, locked-off time-lapse frame with a slow push (≈ +4 %). Wall clock left, indicator top, him centred, small. |
| **Action 2A** | Pose steps every ≈0.45 s, each a 5–6 frame eased blend (not a hard pop): hands behind back (3.00) → foot tap (3.45) → arms folded (3.90) → **looks up at the indicator** (4.30, as it shows 25) → shoulder against the wall (4.75). |
| **Shot 2B** 5.10–6.00 | **Cut on action** to **MCU, low angle (−8°), three-quarter from the button side.** The indicator is large and sharp at the top of frame; his hand and the button at the bottom. Static. |
| **Action 2B** | Jabs the button: 5.25, 5.45, 5.65, 5.85. **Freezes mid-jab at 5.90, head tilting up** as the indicator climbs away. |
| **Lighting** | 2A: the light pool drifts and dims ~15 %; shadows lengthen (time passing). Gold stays barely perceptible. |
| **Typography** | Wall clock **09:00 → 11:47** (3.05–5.05, fictional). Indicator per the beat sheet below. At most 3 elements: sign, indicator, clock. |
| **Sound** | Clock ticks accelerating with the time-lapse; a muted whoosh on each pose step. Indicator blips: falling pitch going down, rising pitch going up. Four sharp button clicks. **The shaft hum recedes upward** (low-pass closing, level falling) from 5.20. The drone tightens. |
| **Transitions** | Cut at 5.10 (on the first jab), cut at 6.00. |

#### Indicator beat sheet (exact progression, the elevator moving away made explicit)
| Time | Display | Readability device |
|---|---|---|
| 2.20 | **27 ▼** | First legible in 1A. |
| 3.60 | **26 ▼** | ▼ blinks; a short falling blip. Hope. |
| 4.30 | **25 ▼** | He looks up at it. A falling blip. |
| 5.20 | **▼ → ▲** | The arrow flips and blinks twice; double chevrons animate **upward**. The hum starts receding. |
| 5.40 / 5.65 / 5.90 | **26 ▲ → 27 ▲ → 28 ▲** | Each step has a rising-pitch blip; he freezes and looks up at 5.90: he registers it leaving. |
| 9.00–10.60 | **28 ▲** (held, dim) | Seen in 4A when he looks back: it is still far away. |
| 15.25 | **G** | Ding: arrival, far below, too late. |

### 3 · The Reveal — 6.00–9.00 (Conflict)
| | |
|---|---|
| **Shot 3A** 6.00–7.30 | **Cut on action → MS, eye level, side profile.** A gentle drift that follows his turn. |
| **Action 3A** | Steps back (6.00–6.40), head drops, **turns away to the right**, shoulders slump (6.40–6.80). Still. Head lifts (6.85), stops: **notices the stairs** at 7.00 (small sharp head tilt up-right), and holds. |
| **Shot 3B** 7.30–9.00 | **Cut on gaze → OTS:** his head and shoulder soft in the foreground (lower left), the stairs beyond, slightly low angle, back view. Slow **push-in**; **rack focus** him → stairs 7.40–8.00. |
| **Lighting** | **Gold begins to grow** from the notice (see the curve): treads catch warm edge light, rising to an evident warm spill by 8.50. |
| **Typography** | Text-free 6.00–7.90 (except the in-world sign when in frame). **ALWAYS OPEN** 7.90→10.30: a subtle thin pointer (details in the Typography plan). |
| **Sound** | The drone drops to near-silence at 6.60. One soft low tone at 7.00 (the notice). A faint warm shimmer rises with the gold from 7.40. |
| **Transitions** | Cut at 6.00 (on the step back), cut at 7.30 (on his gaze). |

### 4 · The Decision — 9.00–12.00 (Conflict → Ending)
| | |
|---|---|
| **Shot 4A** 9.00–10.60 | **WS two-shot, eye level, side view**, near-static (2–3 px drift). The elevator (red, **28 ▲** dim) on the left, the stairs (gold) on the right, him centred at x≈690. |
| **Action 4A** | **Looks back at the elevator** 9.30–9.90 (head and torso twist left), held. 10.30: head turns to the stairs. |
| **Shot 4B** 10.60–12.00 | **Cut on head turn → CU three-quarter**, eye level easing slightly low; slow **push-in**. |
| **Action 4B** | Shoulders square, head lifts slightly (resolve) 10.70–11.40. 11.70: the body turns toward the stairs, and the first step begins. |
| **Lighting** | Red vs gold split across the frame. **Gold strengthens** as he turns to it (10.30) and through the push-in; the rim on his gold-side shoulder appears. |
| **Typography** | ALWAYS OPEN stays pinned to the stair foot in 4A and fades out 10.00–10.30. No text in 4B. |
| **Sound** | The shaft hum swells slightly as he looks back (the pull of the familiar), then cuts off on his turn (10.30). A low pulse begins at 10.60 and builds under the push-in. |
| **Transitions** | Cut at 9.00, cut at 10.60 (on the head turn), cut at 12.00 (on the start of the step). |

### 5 · The Climb — 12.00–15.00 (Ending) — restaged
Four flights cannot be climbed in 3 s at a believable pace (24 steps would need 8 steps/s). The climb
is told as **three setups at one constant, natural pace of 0.45 s per step (≈2.2 steps/s)**,
joined by **ellipsis cuts**. Landing numbers, the passing railing and stronger gold carry the
distance the cuts skip.

**Timing reconciliation (correction, 2026-12-04).** 3.00 s of screen time at 0.45 s per step holds
6.7 step cycles. The climb therefore shows **7 foot plants**: stair steps 1, 2 · 9, 10 · 23, 24, plus
the plant onto the top landing. The cycle that ends on step 1 starts in 4B (lift-off at 11.70). Within
each setup consecutive plants are exactly 0.45 s apart. Each cut falls 0.20–0.35 s after a plant, on
the push-off, so no step is ever shown faster than 0.45 s. Flights 1, 2 and 4 are seen; flight 3 is
implied.

| Setup | Time | Size / angle / view | Movement | Steps seen (foot plants) | Progress cues |
|---|---|---|---|---|---|
| **5A** | 12.00–12.85 | **ECU low angle** on step 1 → MS | **Tilt up and pull back**, following his rise | Step 1 at **12.15** (decisive), step 2 at **12.60** | Gold spill on the treads ahead |
| **5B** | 12.85–13.95 | **FS, low angle (−10°), profile** | **Tracking** diagonally up-right with lead room; near-plane balusters sweep past (parallax) | Steps 9, 10 at **13.05, 13.50** | Landing **02** passes behind (left), **03** comes into frame ahead |
| **5C** | 13.95–15.00 | **MS, low angle, three-quarter**, the gold source ahead | **Tracking** up the last flight, rising with him | Steps 23, 24 at **14.10, 14.55**; onto the top landing at **15.00** (the cut lands on the plant) | **04** below at frame left as it opens; **05** on the top landing wall; strongest gold, rim light, haze rays |

- **Cuts:**
  - 12.00: on the start of the step.
  - 12.85: **ellipsis cut on the push-off** after the step-2 plant, jumping from flight 1 to mid flight 2.
  - 13.95: **hidden wipe cut.** A near-plane newel post crosses the lens for 5 frames (13.90–13.98) and
    the cut happens behind it, skipping flight 3.
- **Body mechanics** (they make it read as effort, not gliding):
  - Torso lean 10–14° forward; head neutral to slightly up toward the light.
  - Lead knee lifts to clear the nosing by ≥ 8 px (hip ≈ 70°, knee ≈ 95° at mid-swing).
  - The foot plants **flat and fully on the tread**, locked in world space until lift-off (zero sliding).
  - The trailing leg straightens to push; the pelvis rises 50 px per step with a slight surge after each
    plant, not a linear glide.
  - Arms swing opposite at reduced amplitude.
  - The pace and lean stay constant across the cuts, so the three setups feel like one sustained climb.
- **Shadows on stairs:** soft contact shadows under each planted foot, plus a soft body shadow on the
  wall. The flat-floor shadow is not used on the stairs.
- **Sound:**
  - First footstep at 12.15: firm, close, decisive.
  - Then **one footstep per plant**, alternating left and right in timbre and a little stronger in 5C.
  - Music builds: pulse plus a warm rising pad, gaining one layer per setup.
  - No sound jumps at the ellipsis cuts: the music bed runs continuously across them.

### 6 · The Message — 15.00–18.00 (Ending) — composition and timings unchanged
| | |
|---|---|
| **Shot 6A** 15.00–18.00 | **Cut → EWS, high angle (+12°).** Top third: him on the top landing at the gold doorway. The stairs fall away diagonally to the lower left. Bottom: the elevator far below. The dark mid-band is kept clear for the message. A very slow **pull-back** (≈ −5 %), steady under the text. |
| **Action** | 15.10: steps onto the landing and **keeps walking** steadily into the gold doorway (≈0.55 s per step). He is engulfed in light and rim-lit, becoming a bright silhouette at the threshold by ≈17.4 and continuing into it. **He never turns his head or body toward the elevator** (yaw locked forward, head steady). |
| **Elevator** | Indicator flips to **G** at 15.25 with the ding; doors slide open 15.30–15.90 onto an **empty**, flat, cold-white car. Nobody is there. |
| **Lighting** | Top: full gold, bloom and rays. Bottom: thin cold elevator light. Mid-band dark. Red: indicator only. |
| **Typography** | Final message: line 1 from 15.60, line 2 from 15.95, **held through the last frame** (treatment below). Nothing else on screen except the tiny in-world **G**. |
| **Sound** | **Ding at 15.25:** thin, cold and distant, with a long reverb, then doors sliding (soft, far). The music resolves into a warm chord under the text. Footsteps soft and receding into the light. The reverb tail fades 17.40–18.00 (no abrupt cut). |
| **Transition** | Cut at 15.00. Ends on the held image. |

## Camera plan (summary)
| Shot | In → out | Size | Angle / view | Movement | Enter | Story reason |
|---|---|---|---|---|---|---|
| 1A | 0.00–3.00 | ECU → FS | Eye → low −6°; three-quarter back | Hold, then dolly-out | — (opening) | Hook on the action; reveal what he waits for and its scale |
| 2A | 3.00–5.10 | WS | **High +12°** | Locked time-lapse, slow push | Cut | Small and stuck; a stable frame for the time-lapse |
| 2B | 5.10–6.00 | MCU | Low −8°; three-quarter | Static | Cut on action | Frustration peak; the indicator leaving is legible in frame |
| 3A | 6.00–7.30 | MS | Eye; profile | Gentle drift | Cut on action | Defeat, observed neutrally |
| 3B | 7.30–9.00 | OTS | Slightly low; back view | Push-in + rack focus | Cut on gaze | Realisation: attention moves to the way up |
| 4A | 9.00–10.60 | WS two-shot | Eye; side | Near-static | Cut | The choice laid out spatially |
| 4B | 10.60–12.00 | CU | Eye → slightly low; three-quarter | Slow push-in | Cut on head turn | Resolve |
| 5A | 12.00–12.85 | ECU → MS | Low | Tilt-up and pull-back | Cut on action | The first step as the turning point |
| 5B | 12.85–13.95 | FS | Low −10°; profile | Tracking + near-plane parallax | Ellipsis cut | Sustained effort; progress via landing numbers |
| 5C | 13.95–15.00 | MS | Low; three-quarter | Tracking, rising | Wipe cut (newel post) | The final flight into the light |
| 6A | 15.00–18.00 | EWS | **High +12°** | Very slow pull-back | Cut | Irony and reveal in one calm frame for the message |

- 10 shots, 9 cuts. The v1 move transition 5A→5B is now an ellipsis cut and a wipe cut, per correction 3.
  Every cut lands on an action, a gaze, a foot plant or a wipe.
- The camera never stays locked at one framing; static frames are used only where stillness is the beat
  (2A time-lapse, 4A choice).

## Gold lighting curve (relative intensity of the stair light, 0–1)
| Time | Gold | What it looks like |
|---|---|---|
| 0.00–6.80 | **0.06** | Barely perceptible warm edge on the top treads at frame edges (1A, 2A). No rays. |
| 7.00–8.50 | 0.06 → **0.30** | Eases up from the notice: treads catch warm light, a soft spill on the wall. |
| 9.00–12.00 | 0.30 → **0.50** | Warmer as he turns to it (step up at 10.30); a gold rim on his near shoulder in 4B. |
| 12.00–15.00 | 0.50 → **0.90** | Per setup: 5A 0.55 · 5B 0.70 · 5C 0.90; haze rays from 5C. |
| 15.00–18.00 | **1.00** | The top doorway at full warmth, bloom on the frame edges; it engulfs him. |
- After 9.00 the gold is always brighter than the red. The red stays constant on the button and indicator.

## Typography plan
No subtitles or captions. The final message is the most prominent text, and the only overlay at the end.

| In → out | Type | Exact text | Anchor / position | Motion | Purpose | Number source |
|---|---|---|---|---|---|---|
| 1.10 → (whenever in shot) | In-world sign (title) | OPPORTUNITY | Wall above the elevator doors; Chakra Petch, soft white | Letters light up with slight tracking (0.35 s) | Names what he waits for | — |
| 2.20 → 6.00; 9.00–10.60; 15.25 → 18.00 | In-world indicator | 27 ▼ · 26 ▼ · 25 ▼ · ▲ · 26 ▲ · 27 ▲ · 28 ▲ … G | Red display above the doors | See the indicator beat sheet | Hope, then the elevator leaving; it arrives too late | Story-internal |
| 3.05 → 5.05 | In-world wall clock | 09:00 → 11:47 | Digital clock left of the elevator | Time-lapse count, easing onto 11:47 | Time wasted waiting | Fictional time-lapse (user-confirmed) |
| 7.90 → 10.30 | Object label | **ALWAYS OPEN** | Pointer from the first stair nosing up to the dark wall space right of and above flight 1. Placed via `projectToScreen` so it is clear of his head in 3B and of his body in 4A. | **Subtle:** a 2 px line at 60 % of the standard line colour, a small tick marker; the line draws 0.30 s, then the text slides in 0.30 s. Label size 38 px in soft grey. Fades 10.00–10.30. | The stairs were available the whole time | — |
| 12.85 → 15.00 | In-world landing numbers | 02 · 03 · 04 · 05 | Painted on the wall at each landing (Chakra Petch) | Static; each catches more gold as he passes | Progress through climbing | Story-internal |
| 15.60 → 18.00 | Final message | STOP WAITING. / START CLIMBING. | Dark mid-band, safe-left (below) | Line-by-line reveal, held | The lesson | — |

- **Text-free beats:** 6.00–7.90 (giving up and noticing); 10.60–12.85 (resolve and first step);
  15.00–15.60 (the arrival irony lands first).
- **Red:** the call button and indicator only. **Gold:** stair light only. At most 3 elements at once.

## Final message treatment
- **Exact wording:** STOP WAITING. / START CLIMBING. (two lines, uppercase, punctuation as supplied)
- **Typeface:** **Inter SemiBold (600)**, 72 px, tracking 0.04 em, line height 1.25.
  - Line 1: soft grey `#c9c9c7`.
  - Line 2: white `#f4f4f2`.
  - Inter (SIL OFL 1.1) will be bundled in `public/fonts/inter/` so every cloud session renders
    the same glyphs; today it exists only as a system font in this container.
- **Position / safe margins:** left-aligned at x = 90 (safe-left), lines on a y≈1150–1290 band in the
  dark mid-band of 6A. The widest line is ≈780 px, inside the 840 px safe width, and clear of both the
  figure (top) and the elevator light (bottom).
- **Reveal / hold / exit:**
  - Line 1 fades and rises 12 px, 15.60–16.05.
  - Line 2 does the same, 15.95–16.40.
  - Both lines are fully legible 16.40–18.00 (line 1 from 16.05).
  - **No exit; held through the last frame.**
- Soft dark halo for contrast. Nothing moves through the text area.

## Sound design (all generated in code; cue times shared with the animation via `cues.json`)
| Time | Cue | Character |
|---|---|---|
| 0.00 → | Architectural drone (minor), room tone, distant shaft hum | Present from frame 0, no fade-in |
| 0.05 | Button click + electronic beep | Close, crisp |
| 0.85, 1.35 | Footsteps back | Soft |
| 1.10 | Sign lighting | A faint electrical hum-tick, very low |
| 3.00–5.05 | Clock ticks, accelerating; whooshes on pose steps | Dry, rhythmic, slightly anxious |
| 3.60, 4.30 | Indicator blips, falling | Small, hopeful |
| 5.20 | Arrow flip blip ×2; **hum recedes upward** | The elevator leaving, audible |
| 5.25–5.85 | Four button jabs | Sharp, increasingly hard |
| 5.40, 5.65, 5.90 | Indicator blips, rising pitch | Moving away |
| 6.60 | Near-silence | Room tone only |
| 7.00 | Notice tone | One soft low note |
| 7.40 → | Warm shimmer rising with the gold | Subtle |
| 9.30–10.30 | Hum swells (looking back), cuts off on the turn | The pull of the familiar, released |
| 10.60 → | Low pulse begins, building | Resolve |
| 12.15 | First footstep | Firm, decisive, close |
| 12.60, 13.05, 13.50, 14.10, 14.55, 15.00 | Stair footsteps, one per plant (7 including 12.15) | Alternating; music gains a layer per setup |
| 15.25 | **Ding** | Thin, cold, distant, long reverb |
| 15.30–15.90 | Doors sliding open (far) | Soft |
| 15.60 → | Warm resolved chord under the message; receding footsteps | Calm |
| 17.40–18.00 | Reverb tail fade | No abrupt cut |
- **Mix:** ≈ −15 LUFS integrated, peaks ≤ −1 dBFS, stereo AAC 48 kHz. Sources are logged in
  `assets-used.md` (all project-generated).

## Character continuity
- **Proportions:** the one existing rig at scale 1 (441 px standing height); camera zoom only.
- **Positions:**
  - Presses at x≈610, then waits at x≈430.
  - Gives up at x≈560.
  - Decides at x≈690.
  - Stair foot at x≈820.
  - Top landing at y≈200, walking right into the doorway.
- **Required pose / motion assets** (new, reusable):
  - Call-button press, and a frustrated jab.
  - Waiting set: hands behind back, foot tap, arms folded, shoulder against the wall, looking up.
  - Slump and turn away, notice, look back over the shoulder, resolve.
  - Short walk.
  - **Stair-climb cycle.**
  - Walk into the light.
- **Environment assets** (new, reusable):
  - Lobby set.
  - Elevator with sliding doors, sign, indicator and call panel, plus an open cold interior.
  - Digital wall clock.
  - Steep staircase with treads, risers, stringer, railing, newel posts and numbered landings.
  - Gold doorway with rays.
  - Haze and dust.

## Technical plan (all changes backward compatible; nothing below is built until you approve)

### A. Stair-climbing rig requirements (`src/lib/rig/rig.ts`)
1. **Optional foot IK on `Pose`**, mirroring the existing arm IK: `lFootIK`, `rFootIK` (blend 0–1) and
   `lFootX`, `lFootY`, `rFootX`, `rFootY` (scene px).
   - The fields are optional; missing or 0 means the current FK legs, unchanged.
2. **Knee direction:** the two-bone leg solve bends the knee forward (the facing direction, yaw-aware,
   opposite to the elbow rule). It blends from FK by angle, so bone lengths never stretch.
3. **Grounding mode:** an optional `ground: 'auto' | 'feet'`.
   - `'auto'` (default) keeps today's lowest-foot-on-floor rule.
   - `'feet'` lets the planted IK feet define height, and pelvis height comes from the authored
     climb track.
4. **Reach safety:** a target beyond thigh + shin (220 px at scale 1) is softly clamped (no pop or
   knee snap) and logged in development.
5. **Climb helper** (`src/lib/rig/climb.ts`, new):
   - `stairTread(i)` gives each tread's centre and top from the stair geometry.
   - `climbCycle(t, stairs, { startStep, pace })` returns pelvis x/y, torso lean and foot targets with
     explicit plant and lift phases. A planted foot stays locked to its tread in world space.
   - Plant times are exported to `cues.json`, so footstep sounds align to the frame.
6. **Shadows:** per-foot contact shadows and a wall-cast body shadow for stair shots. The existing
   `FigureShadow` is unchanged and still used on flat floors.
7. **Regression check, without rendering Never Locked:** a script solves every frame of the Never Locked
   timeline before and after the change and asserts identical joint positions.

### B. Camera system (`src/lib/camera`)
- An optional `focusDepth` prop on `CameraLayer`, so two elements on the stage plane (him and the
  stairs in 3B) can rack focus.
- The default is unchanged: existing scenes and the specimen render identically.

### C. Fonts
- Bundle Inter 600 (OFL) in `public/fonts/inter/`, loaded the same way as Chakra Petch, for the final message.

### D. Production and QC
- Half-size preview first; checks:
  - duration 18.000 s, 1080 frames, 60 fps;
  - H.264 plus AAC stereo;
  - loudness and peaks;
  - frame-difference spikes only at the 9 planned cuts;
  - contact sheets at every shot's entry, middle and exit;
  - foot-slide check on the stairs (planted foot drift ≤ 1 px);
  - typography safe area and no overlap with the character;
  - he never faces the elevator in 6A.
- Delivery as an attachment plus the private Google Drive folder. No full-resolution render until the
  preview is approved.

## Approval
- [x] User approved storyboard v2 (2026-12-04): camera plan, typography plan, gold curve, climb staging,
  sound design, rig and focus-depth additions; indicator sequence confirmed as
  27 ▼ → 26 → 25 → 26 → 27 → 28 ▲ → G
