# short-form-animation-toolkit

Dialogue-free 10–15 s vertical stickman animations (1080×1920, 60 fps, H.264/AAC), built with
Remotion and driven by Claude Code in a cloud session. Production rules live in `CLAUDE.md`,
the skills in `.claude/skills/`, and the toolkit overview in `TOOLKIT_README.md`.

## Cloud workflow (no local install needed)

Everything — coding, installing and rendering — runs in the Claude Code cloud session.

```bash
npm ci                                   # restore dependencies in a fresh session
npm run typecheck                        # type-check the source
npm run compositions                     # list available videos
npm run preview -- <CompositionId> out/<id>-preview.mp4   # half-size quick preview
npm run render  -- <CompositionId> out/<id>-final.mp4     # full 1080×1920 60 fps master
npm run still   -- <CompositionId> out/<id>.png --frame=<n>
```

- **What is saved in Git:** source code, config, `package-lock.json`, briefs, concepts,
  storyboards and review notes under `projects/`.
- **What is not:** `node_modules/`, `out/`, renders and media files (see `.gitignore`).
- **Getting videos:** previews and finals are sent as attachments in the Claude app and uploaded to
  the Google Drive folder "Short-form animation renders". Renders in `out/` are lost when the cloud
  session ends, so Drive is the durable copy.
- **Browser:** `remotion.config.ts` uses the cloud session's pre-installed Chrome when present.

## Layout

```text
src/index.ts, src/Root.tsx   # Remotion entry and composition registry
src/lib/                     # shared tokens, rig, camera, fx and typography components
src/projects/_reference/     # reference compositions (TypographySpecimen, CameraSpecimen), not story videos
public/fonts/               # bundled OFL display font (Chakra Petch) for information typography
projects/YYYY-MM-DD-slug/    # brief, concept, storyboard, assets-used, review notes per video
templates/                   # brief and storyboard templates
creative/creative-profile.md # durable creative preferences
```
