---
name: motion-typography
description: Plan, design and animate on-screen information typography (titles, object labels, statistics and indicators) inside the stickman videos. Never subtitles or captions.
---

# Motion Typography

Use this skill when a concept, storyboard or composition might use designed on-screen text in
addition to the final message. The system adds a visual layer to the cinematic stickman style
and does not replace it. It is optional for each video.

Approved by the user on 2026-12-04 as a reusable visual direction for future projects. It is
**not** applied to existing videos unless the user asks for it on that video.

## What this is not
- No subtitles, dialogue captions, narration transcripts or speech bubbles.
- No text that describes what the character is visibly doing ("HE KNOCKS").
- No logos, channel names, title cards or branded lower-thirds.
- No opening title before the hook. A title may appear only once the action has started.

## The three element types

| Type | Purpose | Examples | Component |
|---|---|---|---|
| **Title** | Names a role, chapter or idea. Short uppercase heading. | THE PERFECTIONIST · ACTION TAKER · THE FIRST STEP | `Title` |
| **Object label** | Names what a thing *means*. A thin connector ties it to the object. | BUILD AN EMPIRE · START A BUSINESS · THE PLAN | `Label` |
| **Statistic / indicator** | A number, counter, percentage, progress bar, rank or measure that changes with an event. | 25% COMPLETE · YEAR 01 · $10,000 | `Stat`, `ProgressBar` |

### Patterns from the reference images
The user's two reference images are inspiration only. They are third-party content and are **not**
stored in this repository. Do not copy their branding, watermark or exact layouts.
- **Character tags.** Two identical stickmen are told apart by a short uppercase title placed in the
  negative space above or beside each one (e.g. PERFECTIONIST vs ACTION TAKER). The tags have no
  connectors, sit on a soft dark halo, and use the same size for both so neither is favoured. This
  suits our rule that characters differ only through action and staging.
- **Stage scale.** A sequence of labelled stages along a path, cliff or staircase
  (WORK → DREAM → START A BUSINESS → BUILD AN EMPIRE), each tied to its point with a short tick
  connector. Reveal them in order as the character reaches them. Use red only for the goal or
  the current stage.

## Graphic modes (choose at Gate A)
State one mode in every concept:
- **Pure cinematic.** The final message is the only text. This is the default for intimate,
  emotional or metaphor-driven stories (e.g. Never Locked).
- **Light information.** 1–3 typographic moments that add meaning: a role tag, one label, or one
  indicator.
- **Information-led.** A topic that is fundamentally about stages, quantities, comparisons or
  progress (money, habits, time, growth). Use up to about 6 moments, still with text-free beats.

Recommend the mode and give a one-line reason. Information-led never means text on every beat.

## Story-integration rules
1. **Plan before production.** The storyboard includes a Typography plan (template:
   `templates/storyboard.md`). Every row states the meaning the element adds. If you cannot
   state that meaning, cut the element.
2. **Complement, don't narrate.** Text names an idea, a stake or a quantity that the image alone
   cannot. It must never repeat the action.
3. **Keep text-free beats.** At least one story stage, usually the emotional turn, has no text
   apart from the final message. The final 2–4 s belong to the final message. Clear any other
   typography before it appears, or keep it very quiet.
4. **Budget.** At most `MAX_SIMULTANEOUS` (3) elements on screen at once, and only one red accent at a
   time. A title is up to 3 words, a label up to 4 words on 1–2 lines, and a stat is one number plus
   one short caption.
5. **Numbers must be true to their source.** Every number is either:
   - **story-internal**: it counts something the video shows (step 1 of 4, year 01, a visible
     counter), or
   - **user-supplied**: from a fact the user gave, or a reliable source the user approved. Record
     it under "Supplied facts & sources" in `brief.md` and in the Typography plan.

   Never invent factual statistics, rankings, research figures or currency amounts that are
   presented as real-world facts. A clearly hypothetical number (a personal savings counter in
   the story) is allowed only if the image makes clear it is the character's own number, not a
   claim about the world. Flag it at Gate B.
6. **The final message stays the hero.** It keeps its own treatment and wording rules (see
   story-development). Information typography must not compete with it in size or in time.

## Visual design tokens
Defined in `src/lib/typography/tokens.ts`. Change them there, not in each scene.
- **Font:** Chakra Petch 500/600 (SIL OFL 1.1, bundled in `public/fonts/chakra-petch/`). It is a
  clean geometric sans with an information-graphics feel and readable numerals. All type is
  uppercase with wide tracking.
- **Sizes (1080×1920 px):**

  | Element | Size | Weight | Tracking | Colour |
  |---|---|---|---|---|
  | Title | 58 | 600 | 0.20 em | `#f2f2f0` |
  | Label | 38 | 500 | 0.14 em | `#d4d4d2` |
  | Stat value | 76 | 600, tabular numerals | 0.04 em | `#f2f2f0` |
  | Stat caption | 30 | 500 | 0.20 em | `#a6a6a8` |

  Never set any text below **30 px**.
- **Lines:** 2 px, `#8c8c90`, with a 7 px anchor dot or short tick. No arrows, boxes, panels or icons.
- **Accent:** `PALETTE.accentRed` on at most one element at a time (the key number, the goal, the
  current stage).
- **Legibility:** a soft dark halo (`GRAPHIC.halo`) instead of background panels.
- **Text of the final message** keeps Inter per the existing final-message treatment unless a
  storyboard explicitly proposes otherwise.

## Layout
- Keep all typography inside `SAFE_AREA` (top 250, bottom 420, left 90, right 150 px).
- Never overlap the character's silhouette, the key prop or the main action path at any frame of
  the element's life. Place text in negative space and route connectors around the body.
- Labels sit within about 150–350 px of their object, and the connector never crosses the
  character. Choose the text side away from the action.
- Align elements to a small set of shared x-columns (e.g. the safe-left margin and one
  right-hand column) so the frame stays orderly.
- Labels tied to moving objects, or seen through camera moves, are positioned with
  `projectToScreen(camera, worldPoint, parallax)` from `src/lib/camera/CameraRig.tsx`. Render
  typography *outside* the camera transform so text stays crisp and its size never changes with zoom.

## Motion rules (defaults in `TIMING`)
- **Title:** tracks in from wide letter-spacing while fading up (≈0.55 s), with an optional short
  rule that grows in. It enters on a story beat (a character's first appearance, a stage change),
  never at random.
- **Label:** the connector draws from the object outwards (≈0.3 s), then the text slides about 14 px
  and fades in. The object comes first, then the meaning.
- **Stat:** the counter runs *during* the event that causes it (a foot lands, a coin drops, a day
  passes) and settles exactly on its final value. Progress bars ease to their value on the same
  event.
- **Exit:** a fade of about 0.3 s, or the element stays until the scene ends. Do not use bouncy
  springs, glitches, typewriter clicks or flashy wipes.
- **Minimum full-opacity holds:** title 1.2 s, label 1.0 s, stat 1.0 s after it settles. For text,
  allow about 0.3 s per word beyond 3 words.
- Do not let typography move while the camera moves fast. Let it settle with the shot.
- Plan text per shot: an element that spans a cut must still be readable and clear of the character
  in the new framing, otherwise end it before the cut or re-enter it after.

## Implementation
```tsx
import { Title, Label, Stat, ProgressBar, formatters } from '../../lib/typography';

<Title text="The first step" time={t} start={0.15} x={SAFE_AREA.left} y={420} rule />
<Label text="THE PLAN" time={t} start={0.85} end={2.6}
  anchor={plan} elbow={{ x: plan.x, y: 1150 }} to={{ x: plan.x + 20, y: 1150 }} />
<Stat time={t} start={2.3} from={0} to={1} countStart={2.45} countEnd={2.8}
  format={formatters.padded(2)} prefix="STEP" suffix="/ 04" x={600} y={610} />
<ProgressBar time={t} start={2.3} progress={p} x={600} y={730} width={330} caption="Ascent" showPercent accent />
```
- Fonts load automatically (`ensureDisplayFont` delays the render until both weights are ready).
- Drive every `start`, `end` and `countStart` value from the project's shared `cues.json` or
  timeline constants, so sound and graphics stay in sync.
- Reference composition: `TypographySpecimen` (`src/projects/_reference/TypographySpecimen.tsx`).
  Render it with `npx remotion render src/index.ts TypographySpecimen out/typography-specimen.mp4 --scale=0.5`.

## QC (add to the render-quality pass)
- Spelling and wording exactly match the approved Typography plan.
- No text is under 30 px at 1080×1920. Check it on a half-size preview too.
- Nothing crosses the safe area, and nothing overlaps the character at any frame. Check a
  contact sheet at every element's entry, hold and exit.
- Holds meet the minimums. Counters land on their exact final value on the intended event frame.
- No more than 3 elements at once, and only one red accent.
- Every number traces to the story or to a recorded user-supplied source.
- The final message still dominates the ending.
