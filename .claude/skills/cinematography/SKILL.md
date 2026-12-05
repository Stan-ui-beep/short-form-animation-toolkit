---
name: cinematography
description: Plan and implement shot framing, camera movement, depth layering and shot timing for short vertical stickman animations.
---

# Cinematography

Use this skill when choosing framing, planning or animating a camera move, or reviewing how a
shot reads. Palette, character design and lighting style live in `visual-direction`; this skill
covers the camera and how a shot is built.

## Shot choice
- Use one shot per idea. Cut only when a cut adds information; prefer one continuous shot for
  comparisons and cause-and-effect.
- Comparisons need a fair frame: identical spacing, scale and light, and symmetry about the
  vertical centre line (x = 540).
- Frame for a phone: the subject reads at thumbnail size, and the key action sits in the central
  ~70 % of the frame, clear of platform UI. Text safe areas are in `motion-typography`.

## Camera movement
- Every move has a story reason (reveal, emphasis, isolation, release). There is one major move
  per short. Its start and end are written in the storyboard as frame constants.
- Ease in and out (cubic or sine), with a soft landing longer than the take-off. No linear
  zooms and no overshoot unless it is intended.
- Fake a dolly, not a zoom: scale the depth layers at different rates (background < subject <
  foreground) and let the frame centre drift slightly toward the subject.
- Idle "breathing" drift of ≤ 4 px is allowed only if it is seeded and imperceptible as
  movement.
- If something must stay in frame (titles, other characters), work out the maximum scale from
  the visible-width maths before animating, and record it in the storyboard.

## Depth and focus hierarchy
- Use 3–4 layers: back wall/haze, subject plane, foreground haze or particles, and a camera
  overlay (grain, vignette).
- Steer attention with motion against stillness, framing bias, gentle depth defocus on far
  planes and controlled contrast. Never by changing a subject's size or making the comparative
  lighting unequal.
- The vignette is a lens effect: keep it symmetric to the frame, not tied to one subject.

## Continuity
- Screen direction stays consistent: a character who leaves frame-left does not reappear right.
- Exits go out of frame, upstage into darkness with perspective scaling, or out of the light;
  pick one per character and keep it.
- Holds are part of the shot: give a final composition its full hold before any fade.

## Fades and endings
- Fades to black ease in. Action and on-screen counters continue during a fade unless the
  storyboard says otherwise.
- The last frame is exactly what the storyboard specifies (for example fully black).

## QC
Check in the rendered video, not in the code:
- symmetry and spacing at the first and last frame of each shot;
- that nothing required leaves the frame during a move;
- no jitter, judder or one-frame pops at the start or end of a move;
- that the move reads as a deliberate camera move, not a digital zoom.
