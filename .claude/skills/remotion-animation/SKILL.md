---
name: remotion-animation
description: Implement deterministic, code-based 2.5D stickman animation compositions using Remotion, React and SVG/CSS/Canvas.
---

# Remotion Animation

Use this skill when implementing or modifying the actual animated video.

## Before implementation
1. Inspect the repository, package manager, installed versions and existing Remotion setup.
2. Consult current official Remotion documentation for the installed version.
3. Do not blindly scaffold over an existing project.
4. Propose the smallest viable implementation and wait for approval if it changes project structure.

## Preferred stack
- Remotion + React for composition and frame-based timing.
- SVG for crisp character shapes and vector props.
- CSS transforms or Canvas for effects and layered movement.
- FFmpeg for post-processing and audio mixdown when needed.
- Blender only when a specific scene needs real 3D geometry or simulation.

## Animation architecture
Prefer reusable components:
- `StickFigure` — stable character proportions and pose inputs.
- `Limb` / joint helpers — consistent joint and limb rendering.
- `SceneEnvironment` — background, floor, depth planes and lighting.
- Camera system (`src/lib/camera`): `CameraLayer` per depth plane; `frameShot` for shot sizes and
  angles; `cameraAt` for shot lists with cut, move and dip transitions; `tracking` for follow shots;
  `viewYaw` for orbit-consistent character yaw; `projectToScreen` and `unproject` for placing
  labels and props. Implement the storyboard's camera plan as a `Shot[]` list; see the
  `cinematography` skill.
- `TextReveal` — restrained final-message reveal.
- `Title`, `Label`, `Stat`, `ProgressBar` (`src/lib/typography`) — information typography; see the
  `motion-typography` skill. Tokens live in `tokens.ts`; fonts load via `ensureDisplayFont`.
- `projectToScreen` (`CameraRig.tsx`) — pins screen-space labels to world-space objects through
  camera moves. Render typography outside the camera transform so it stays crisp.
- `SoundCue` — frame-aligned sound placement where supported.
- `VideoComposition` — combines the timecoded storyboard.

Keep reusable animation primitives separate from story-specific scene code.

## Motion implementation
- Use deterministic frame-based animation.
- Use interpolation with explicit input/output ranges.
- Avoid random motion unless seeded and repeatable.
- Use easing deliberately; avoid floaty motion for weight-bearing actions.
- Include anticipation, impact and follow-through where they help readability.
- Ensure all motion begins and ends cleanly within the composition.
- Avoid sudden one-frame pops, unintended clipping and inconsistent character scale.

## Typography timing
Drive typography `start`, `end` and `countStart` times from the same cue constants or `cues.json` as
the animation and sound. Counters must reach their exact final value on the event frame.

## 2.5D
Use layered depth, perspective scaling, parallax, cast shadows, gradients and camera transforms.
Keep the character art fundamentally 2D unless a specific scene justifies 3D assets.

## Render workflow
1. Build a low-cost preview.
2. Inspect the preview for timing and readability.
3. Fix animation defects.
4. Render the final target at 1080×1920 and 60 fps.
5. Validate the output with media inspection tools.
6. Report the exact output path and verified technical properties.

Never claim that a render succeeded without checking the resulting file.
