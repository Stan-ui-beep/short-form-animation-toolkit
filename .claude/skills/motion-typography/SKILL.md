---
name: motion-typography
description: Design and animate minimal on-screen text — labels, live counters and final messages — for short vertical cinematic animations.
---

# Motion Typography

Use this skill for any on-screen text: labels, titles above characters, numeric counters and the
final message. When to show a final message and its wording are covered in `story-development`;
this skill covers how text looks, sits and moves.

## Type
- Use one family per video, from fonts installed locally or bundled with an open licence
  (default: Inter, SIL OFL). Check availability before rendering, and never rely on a fallback
  font silently.
- Labels: uppercase, medium/semibold weight, 0.08–0.14 em tracking.
- Numbers: tabular figures (`font-variant-numeric: tabular-nums`) and a fixed digit count
  (e.g. `01`), so the glyph width and position never shift.
- Minimum sizes at 1080 × 1920: labels ≥ 30 px, counters ≥ 64 px, final message ≥ 56 px.
- Colour comes from the storyboard. Default text is white; accents are used only where the
  story assigns them.

## Placement and safe areas
- Keep text inside x 90–990. Avoid the top ~220 px and bottom ~420 px, and keep it clear of the
  right-hand button area around x > 960 in the lower half (Reels/Shorts UI).
- Align labels to their subject's centre line. Keep identical baselines for parallel labels.
- Text in the world (labels attached to stations or characters) moves with the camera. Text in
  a screen overlay (a final message) does not. Decide which, per element.

## Motion
- The default is no motion: instant appearance or a short opacity fade (6–12 frames at 60 fps).
  No bounce, flip, typewriter, scale pop or blur-in unless the storyboard asks for it.
- Counters change value instantly on their scheduled frame, with no tween between numbers.
  Store the schedule as an explicit frame list, not a formula hidden in the component.
- Emphasis (e.g. a highlight) changes colour, luminance or glow only, never size or position,
  then eases back.
- A final message is readable for at least 1.5–2.5 s, scaled to its word count.

## QC
- Spelling and case match the storyboard exactly.
- No glyph shift, flicker or one-frame pop on counter changes; check by stepping frames.
- Readable at phone size; contrast holds against the background throughout camera moves and fades.
- Text stays inside safe areas for the whole shot, including at the end of a push-in.
