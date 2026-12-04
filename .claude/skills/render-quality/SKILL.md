---
name: render-quality
description: Render, inspect and validate short vertical animation exports and troubleshoot media defects.
---

# Render Quality and QC

## Target
- 1080 × 1920 pixels.
- 9:16 aspect ratio.
- 60 frames per second.
- MP4 container.
- H.264 video.
- AAC audio.
- 10–15 seconds.

## Workflow
1. Confirm storyboard approval.
2. Render a preview at reduced resolution or quality if supported.
3. Inspect story clarity, character consistency, timing, camera, typography and audio.
4. Correct defects before final rendering.
5. Render the final export.
6. Inspect the actual file using available media tools (for example `ffprobe`).
7. Confirm duration, dimensions, frame rate, video codec, audio codec and file integrity.
8. Provide a concise QC report.

## Visual QC checklist
- The first frame contains an intriguing action.
- The setup, conflict and ending are understandable without dialogue.
- Character proportions remain consistent.
- Characters do not clip unintentionally.
- Camera movement is smooth and purposeful.
- Red accents are restrained.
- Final message is spelled correctly, readable and inside safe margins.
- No logo, watermark, channel name or unwanted title appears.
- No accidental blank frames, flicker or one-frame pops.

## Camera QC
- Every shot in the approved camera plan appears at its timecode. There are no unplanned moves and no
  locked single framing for the whole video (unless the approved camera plan deliberately chose one).
- No pops: frame-difference spikes only at planned cuts (see the `cinematography` skill for the FFmpeg check).
- The subject never drifts out of frame. No unintended cropping of heads or hands. No jitter in tracking.
- Screen direction and prop positions are consistent across cuts. No environment edges are revealed.
- Character proportions are identical in every shot (zoom only).

## Typography QC (when titles, labels or statistics are used)
- Text exactly matches the approved Typography plan; no spelling errors.
- No text is below 30 px at 1080×1920, and it is legible on the half-size preview.
- All text is inside the safe margins and never overlaps the character or the key action. Check
  stills at each element's entry, hold and exit.
- Minimum holds are met; counters and progress bars land on their exact final values on the event
  frame.
- At most 3 elements at once and only one red accent; the final message remains dominant.
- Every number is story-internal or traces to a recorded user-supplied source.
- The display font actually rendered (it is not a fallback). Compare against the specimen if unsure.

## Audio QC checklist
- No speech or narration.
- Music matches the emotional direction.
- Important effects are synchronised.
- No clipping or harsh peaks.
- No abrupt audio cut unless intentional.
- Audio is present and synchronised in the final file.

## Failure reporting
If a check cannot be performed, state that it was not verified. Do not fabricate QC results.
If rendering fails, diagnose the cause and attempt safe recovery. Ask before major changes,
destructive operations or repeated expensive retries.
