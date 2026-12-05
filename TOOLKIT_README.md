# Claude Code Animation Production Toolkit

A prompt-and-skills toolkit for producing short, dialogue-free, cinematic stickman videos.
This is **not** a full studio application or dashboard. It is a lightweight set of instructions,
templates, and production conventions for Claude Code.

## What's included

- `CLAUDE.md` — master operating instructions for the project.
- `.claude/skills/story-development/SKILL.md` — concepts, hooks, 3-stage storyboards.
- `.claude/skills/visual-direction/SKILL.md` — character, composition, lighting and 2.5D look.
- `.claude/skills/remotion-animation/SKILL.md` — code-based animation workflow.
- `.claude/skills/sound-design/SKILL.md` — adaptive music and sound effects, no narration.
- `.claude/skills/render-quality/SKILL.md` — exports, checks and render troubleshooting.
- `.claude/skills/production-management/SKILL.md` — approvals, batch planning and revisions.
- `.claude/skills/creative-memory/SKILL.md` — maintain an editable creative preference profile.
- `.claude/skills/cinematography/SKILL.md` — shot framing, camera moves, depth layers and shot timing.
- `.claude/skills/motion-typography/SKILL.md` — labels, live counters and final-message typography.
- `templates/video-brief.md` — reusable brief for each video.
- `templates/storyboard.md` — reusable storyboard layout.

## Suggested project layout

```text
my-animation-project/
├── CLAUDE.md
├── .claude/
│   └── skills/
│       ├── story-development/SKILL.md
│       ├── visual-direction/SKILL.md
│       ├── remotion-animation/SKILL.md
│       ├── sound-design/SKILL.md
│       ├── render-quality/SKILL.md
│       ├── production-management/SKILL.md
│       ├── creative-memory/SKILL.md
│       ├── cinematography/SKILL.md
│       └── motion-typography/SKILL.md
├── creative/
│   └── creative-profile.md
├── assets/
│   ├── characters/
│   ├── backgrounds/
│   ├── motion/
│   ├── music/
│   └── sfx/
├── projects/
│   └── YYYY-MM-DD-video-slug/
├── renders/
└── src/
```

## How to use

1. Create or open a project folder in Claude Code.
2. Copy the contents of this toolkit into that folder.
3. Read `CLAUDE.md` and ask Claude to inspect the repository and propose a minimal implementation plan.
4. Ask Claude to build a small working vertical-video prototype before adding more features.
5. For each new video, fill in `templates/video-brief.md`.
6. Ask Claude to create a concept and storyboard. Do not proceed until you approve both.
7. After approval, let Claude animate, design sound, render and run quality checks.
8. Review the MP4. If rejected, give precise feedback and approve the revision plan before a new render.

## Recommended technical approach

- **Remotion + React** for timeline-based, repeatable video composition.
- **SVG and CSS transforms** for clean, scalable stickman characters and 2D effects.
- **Layered planes, gradients, shadows, blur and camera transforms** for the 2.5D illusion.
- **FFmpeg** for audio mixing, encoding, trimming and final file checks.
- **Blender** only when a scene genuinely benefits from 3D geometry or rendered elements.

Start with Remotion and SVG. Do not add Blender, a database, a dashboard, cloud rendering,
or paid APIs unless a real requirement justifies them.

## Output standard

- Duration: 10–15 seconds.
- Canvas: 1080 × 1920, 9:16.
- Frame rate: 60 fps.
- Container: MP4, H.264 video, AAC audio.
- No narration, dialogue, logo, watermark, channel name or branded outro.
- English only for any on-screen final message.
- One clear idea per video.

## Budget discipline

Target spend: USD $10–30/month. Prefer local/open-source tools and reusable assets.
Do not assume paid stock, generative-video subscriptions, cloud GPUs or API credits are available.
Estimate any recurring cost before introducing a paid dependency. Keep rendering local or use
existing low-cost compute where practical.

## Important

Claude Code can write and run code, but it cannot guarantee professional animation quality
without iteration, assets and review. Build a small prototype, inspect actual renders, and improve
the pipeline based on visible results. Do not claim a render passed unless it was actually rendered
and checked.
