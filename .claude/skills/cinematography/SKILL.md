---
name: cinematography
description: Camera direction for every storyboard and render. Covers shot planning, shot sizes, angles and views, dolly/track/pan/tilt/orbit moves, transitions between beats, depth parallax and continuity, and coordination with character animation and typography, using the reusable Remotion camera system.
---

# Dynamic Cinematography

Core rule (user, 2026-12-04): **the camera never stays locked at one angle, framing or distance for a
whole video,** unless the creative direction deliberately calls for it. That exception must be
proposed in the camera plan with its reason and approved at Gate B. It is never a default.
Treat every video as a directed cinematic sequence. Every camera decision must support the story. This applies to future videos. Existing videos (e.g. Never Locked, approved as one
continuous shot) change only if the user asks.

## Workflow
1. **Story first.** List the story beats: setup, each turn in the conflict, the realisation, the payoff.
2. **Camera plan before animating.** For every beat choose a shot: size, angle, move, and how it is
   entered (cut, move or dip). Give each choice a one-line reason. This plan is part of the Gate B
   storyboard (template: `templates/storyboard.md` → Camera plan).
3. **Block the action for the camera.** Keep screen direction consistent (180° rule). Leave
   lead room in the direction of movement and gaze. Keep typography zones clear in each shot.
4. **Implement with the camera system** (below). Render a preview and inspect a contact sheet of every
   shot's first, middle and last frames.

## Shot vocabulary (`frameShot` sizes)
| Size | Frames | Use it for |
|---|---|---|
| `extremeWide` | figure ≈ 1/5 of frame height | scale, isolation, the environment as a force |
| `wide` | figure ≈ 1/3 | establishing space and relationships |
| `full` | whole body | posture, walking, physical action |
| `medium` | waist up | gesture, intention, interaction |
| `mediumClose` | chest up | reaction, decision |
| `closeUp` | head and shoulders | realisation, emotion (the head's tilt and turn carry the emotion, since there is no face) |
| `extremeCloseUp` | a detail via `point` | the key object or action: a hand, a handle, a coin |

**Angles** (`angle`): `eye` 0 · `high` +10 (vulnerable, small, observed) · `low` −10 (power, threat,
aspiration) · `birdsEye` +18 · `worms` −16.

**Views** come from the character's yaw relative to the camera:
- Side profile (yaw ≈ 0 or 180): direction, travel, confrontation, two figures facing each other.
- Three-quarter (yaw ≈ 35–60 or 120–145): the most readable emotional view for a faceless head,
  since the head tilt and the shoulders read clearly.
- Frontal (yaw ≈ 90): direct address, exposure. Use sparingly.
- Back view (yaw ≈ −90): what he faces matters more than he does.

 **Orbit** swings the camera around the subject (`orbit`, with `viewYaw` keeping
the character consistent). **Roll** is a Dutch angle: rare, for unease only, at most ±4°.

**Moves:**
- Push-in / dolly-in: tension, focus, realisation.
- Pull-back / dolly-out: reveal scale or consequence.
- Pan / tilt: follow attention or a gaze line.
- Tracking: follow a moving character (`tracking()`).
- Orbit: a shift in perspective.
- Rack focus: move attention between depth planes (`focus` / `aperture`).
- Over-the-shoulder: a near-plane figure or object, softened, framing the subject beyond it.

## Direction rules
1. Change framing when the story moves to a new emotional or narrative beat, and not otherwise.
2. Close-ups for important actions and details. Wide shots for scale, isolation and environment.
3. Low and high angles only when power, vulnerability or perspective is the point.
4. Track when the character travels. Slow push-ins for tension or realisation. Pull-backs to reveal.
5. Cut on action or on a gaze. Each cut must clearly change size (about one shot size or more) or
   angle, otherwise it reads as a jump cut. Avoid cutting between two moving shots that move in
   opposite directions.
6. Hold still when stillness is the emotion. A static frame inside a dynamic sequence is a choice,
   not a default.
7. Never: random zooms, camera shake for energy, constant drifting, an angle change only for variety,
   or more than about one cut per second.
8. The first frame is already the hook: no establishing shot without story information.
9. The final message gets a stable, readable frame: a hold or a very slow move, with clear negative
   space. The safe area is respected in every shot.

## Depth-aware parallax
- Build every set in at least three planes: far (parallax about 0.5–0.7), stage (1) and near
  (about 1.1–1.4). Characters and anything they touch live on the stage plane, so feet, shadows and
  props never slide against the floor.
- Parallax is what makes a move read as 2.5D. A move with no depth difference looks like a flat
  slide, so pans, tracks and orbits need far- and near-plane elements in frame.
- Near-plane elements must never cross the subject during a move unless planned (a foreground wipe).
  Check their path in every shot they appear in.
- Rack focus moves between planes. Use it only to transfer attention between two meaningful things.

## Continuity
- One rig and one scale: shot sizes come from camera zoom only. Never scale a character
  non-uniformly or per shot.
- Keep screen direction: if he walks left-to-right, he keeps doing so across cuts unless the camera
  is seen to cross the axis (an orbit).
- Positions of props and characters are world coordinates shared by all shots. Use `unproject()` to
  place a prop where a shot needs it, then check it in every other shot.
- Lighting and the red accent stay consistent across angles.

## Coordinating with character animation
- Animate the performance in world space first, then cover it with shots. The camera never changes a
  pose or timing to fit a shot. If a shot needs a different action, change the plan, not the rig.
- Time camera events to the performance:
  - Cut on the first frames of a motion (a step, a turn, a reach), not in a hold.
  - Start a push-in just before the realisation beat and land it as the pose settles.
  - Start a reveal pull-back after the key action has read.
- Anticipation and follow-through in the body need room in frame. Do not crop a reach, a stride or a
  look-up at its extreme. Check the pose extremes against the frame edges.
- Keep the subject's motion and the camera's motion distinct: when the camera tracks, the character's
  walk cycle must still read (feet visible in full shots, lead room ahead).
- In close-ups, small head tilts and shoulder shifts carry the emotion. Keep them subtle and readable,
  and avoid a moving camera competing with them.
- Orbits change the apparent yaw: feed the character `viewYaw(yaw, camera)` so body orientation and
  camera stay consistent.

## Coordinating with typography
- Plan typography per shot in the same storyboard pass as the camera (see `motion-typography`).
- Give text a stable frame: let it enter as a move settles, or during a hold or a slow move. Do not
  start text during a fast move or within about 0.3 s of a cut.
- Labels attached to world objects follow them through camera moves via `projectToScreen`. Titles
  and stats are screen-fixed and stay outside the camera layers, so zoom never changes their size.
- An element that spans a cut must stay readable, inside the safe area and clear of the character in
  the new framing. Otherwise end it before the cut or re-enter it after.
- Compose each shot with the text's negative space reserved (thirds, headroom, floor space).
- The final-message shot is the calmest of the video: a hold or a very slow push, with nothing
  moving through the text area.


## Camera system (`src/lib/camera`)
```ts
import { CameraLayer, DipOverlay, cameraAt, frameShot, tracking, viewYaw, type Shot } from '../../lib/camera';

const SHOTS: Shot[] = [
  { name: 'EWS high angle — establishing', start: 0,
    from: frameShot({ size: 'extremeWide', subject: { x: 380, groundY: FLOOR }, angle: 'high', placeX: 0.36 }),
    to:   frameShot({ size: 'wide', subject: { x: 800, groundY: FLOOR }, angle: 'high' }), ease: ease.linear },
  { name: 'Tracking full — profile', start: 1.9, enter: { type: 'move', duration: 0.8 },
    from: tracking((t) => ({ x: xAt(t), y: FLOOR }), (f) => frameShot({ size: 'full', subject: { x: f.x, groundY: f.y } })) },
  { name: 'CU — rack focus', start: 5.85, from: { ...cu, focus: 1.08, aperture: 70 }, to: { ...cu, focus: 1 } },
];
const { camera, dip } = cameraAt(SHOTS, t, DURATION);
<CameraLayer camera={camera} parallax={0.55}>…far plane…</CameraLayer>
<CameraLayer camera={camera} parallax={1}>…stage, characters…</CameraLayer>
<CameraLayer camera={camera} parallax={1.3}>…near plane…</CameraLayer>
<DipOverlay opacity={dip} />
```
- **Camera** `{ zoom, cx, cy, angle?, orbit?, roll?, focus?, aperture? }` covers position and framing,
  zoom/scale, X/Y translation, rotation, height angle, orbit and depth of field.
- **Planes:** each `CameraLayer` has a parallax factor (1 = stage). Angle, orbit and pan shift planes
  by depth. Focus blurs planes by their distance from `focus`.
- **Transitions:** `cut` (default), `move` (a smooth camera move from the previous shot, with easing),
  `dip` (brief dip through black around the cut; use sparingly, never at the start).
- **Smoothness:** in-shot moves use eased interpolation. Zoom is blended in log space. Tracking
  uses a deterministic moving average with lead room. A shot that continues a move must start
  exactly where the previous one ended (share the camera object) to avoid a pop.
- **Typography:** render titles, labels and the final message outside the camera layers. Pin labels
  to world objects with `projectToScreen(camera, point, parallax)` (see `motion-typography`).
- **Bleed:** draw environments well beyond the frame (wide shots, orbit and roll reveal more).
- Reference composition: `CameraSpecimen` (`src/projects/_reference/CameraSpecimen.tsx`), which shows
  establishing → tracking → low angle → rack focus → orbit pull-back. Render it with
  `npx remotion render src/index.ts CameraSpecimen out/camera-specimen.mp4 --scale=0.5`.
- Legacy scenes that pass only `{ zoom, cx, cy }` render exactly as before.

## QC
- Every shot in the plan appears at its time, with its reason still valid. No unplanned moves.
- No pops: frame-to-frame difference spikes only at planned cuts. Check with
  `ffmpeg -i in.mp4 -vf "tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=/dev/stdout" -f null -`.
- Characters keep identical proportions. No limb or head is cut by the frame edge unless the
  framing intends it. The subject never leaves the frame during a move.
- Screen direction is consistent across cuts. Props stay in the same world position in every shot.
- No jitter in tracking shots. No visible environment edges in wide, orbit or roll shots.
- Typography is readable, inside the safe area and clear of the character in every shot it spans.
