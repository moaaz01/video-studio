# HyperFrames review — what to adopt, what to ignore

Repo inspected: `https://github.com/heygen-com/hyperframes` (clone `e0a4b0c`, 2026-12-14; npm `hyperframes@0.10.44`).
License: **Apache-2.0** (with item-level exceptions in `CREDITS.md`).

## Verdict

**Yes — high value, but not as a replacement for Remotion.** HyperFrames is strongest at
the parts a studio usually leaves informal: the **creative spec, the review loop, the
measurement tools, the anti-default rules and the shot library**. It is weaker for *this*
studio as an engine because our scenes, pipeline, Arabic type and QA are already built on
Remotion and validated over many films.

Adopt the **method + measurement + selected source blocks**. Pilot the renderer later on
one short film; do not migrate the studio wholesale.

## What is actually in the repo

- 16 packages: `core`, `engine`, `producer`, `cli`, `lint`, `parsers`, `studio`,
  `studio-server`, `player`, `sdk`, `shader-transitions`, `share`, `inspector`,
  AWS Lambda, GCP Cloud Run, SDK playground.
- 10 skills: `/hyperframes`, `/hyperframes-cli`, `/hyperframes-registry`, `/media-use`,
  `/reverse-any-video`, `/style-sampling`, `/figma`, `/slideshow`,
  `/remotion-to-hyperframes`, `/agent-wrapped` (plus community skills).
- Registry: **456 items** — 210 blocks, 238 components, 8 examples (3D, shaders,
  transitions, camera moves, kinetic type, captions, charts, maps, UI props).
- `frame.md` design-system contract, `SPEC.md` template, `story.md` (three storylines),
  `motion.md`, `look.md`, `sound.md`, `captions.md`, `review.md`.
- CLI commands: `capture`, `snapshot`, `snapshot --review`, `diff`, `measure`,
  `keyframes`, `timeline`, `check`, `validate`, `audio`, `beats`, `transcribe`,
  `normalize-audio`, `media-treatment`, `remove-background`, `catalog`, `render`,
  `reverse` (Pro), `templates` (Pro).
- Renderer features: deterministic seek, HDR/4K, shader transitions, distributed
  render, cloud/Lambda, Studio app, SDK, MCP/agents.

## Already borrowed by our studio

HyperFrames is already credited in `THIRD_PARTY_NOTICES.md` (§ Ideas adapted) and appears
in `references/craft.md`, `references/story.md`, `references/motion-grammar.md` and
`scripts/craft.py`. We already use:

- P0/P1/P2 review loop and `REVIEW.md`
- measurable craft checks (read time, dead stretch, small text, type scale)
- storylines of devices/forms
- titles that land and hold; transitions with a cause
- phone/safe-area thinking; caption rules
- `craft breakdown` as a lightweight reverse-engineering tool

So the gain is in the **remaining gaps**, not in re-borrowing what we already have.

## Highest-value gaps to close

| Priority | What to adopt | Why it raises quality | Effort |
|---|---|---|---|
| **P0** | **Anti-default `BANNED` list + `frame.md`/`SPEC.md`** | Our last contest cut used a dark void, glow, gold particles, centered type, glass cards and pill chips — exactly the defaults HyperFrames' `spec.md` says read as generated. A numeric spec + BANNED line forces a real look before animating. | Low |
| **P0** | **Layout/contrast audit at sampled times** | Our `craft check` reads the timeline; it cannot see a box overflowing, text occluded, two elements colliding, or low contrast. HyperFrames' `check`/`validate` measures browser boxes and sampled contrast. We need a screenshot/layout audit or a browser-based check. | Medium |
| **P0** | **Phone-width + seam sheets** | `snapshot --review` gives: scene starts/mids, every cut strip (−0.2 s…+0.2 s), and phone-width 360 px sheet. Our QA stills are 480 px contact sheets. Add 360 px and seam strips to `qa.py`/`storyboard.py`. | Low |
| **P1** | **Reference measurement, not just cuts** | HyperFrames `measure cuts`, `measure frames --roi`, `keyframes`, `snapshot --against`, `diff`, `audio --only sections,onsets,moments`, `beats` (`bpmConfidence`) are stronger than our cut+stills breakdown. Use them to learn rhythm, motion paths and audio hits from reference ads. | Low/Medium |
| **P1** | **Audio analysis and mix discipline** | Onset/beat/section detection, `normalize-audio`, ducking, high-pass/peaking/compressor/limiter chains. Especially relevant now that the next version is **voice + foley, no music**: align foley to real voice/onset peaks instead of guessed frame numbers. | Medium |
| **P1** | **Shot vocabulary from the registry** | 456 editable components; useful as recipes to port into Remotion (`camera-dolly-zoom`, `focus-rack`, `match-cut`, `count-up`, `whip-pan`, `text-match-cut`, `rack-focus`, chart/map blocks). Not drop-in: they are HTML/GSAP/Three.js, English-first, some with third-party licenses. | Medium |
| **P2** | **One short HyperFrames pilot** | 10–15 s side-by-side: same brief in Remotion vs HyperFrames. Compare quality, time, render cost, license. Use a hybrid only for exotic 3D/shader shots rendered to MP4 and imported as footage. | Medium |
| **P2** | **Skills packaging/manifest learnings** | Multi-agent plugin manifests (`.agents`, `.claude-plugin`, `.codex-plugin`, `.cursor-plugin`), memory/doctor/history/catch-up protocol. Adopt the protocol ideas; do not install their skills over ours. | Low |

## What not to adopt

- **Do not replace Remotion now.** Our scenes, Arabic shaping, timeline compiler,
  foley, master, QA, packaging and 40+ project films are in Remotion. A migration would
  be a multi-week rewrite with two engines in parallel and no guaranteed quality gain.
- **Do not install all 10 HyperFrames skills globally.** They instruct the agent to use
  HyperFrames, its CLI and its Studio; they would conflict with our `AGENTS.md`,
  `SKILL.md` and pipeline. Adapt text with attribution instead.
- **Do not depend on Pro features**: `reverse-any-video`, `style-sampling`, `templates`
  need a Pro sign-in; their five style templates are English series styles and cannot
  copy a creator's face/voice/work. The free CLI measurement tools are the useful part.
- **Do not add paid `media-use generate` calls** without our provider gate. HyperFrames
  credits are a separate paid path; HeyGen assets are not free.
- **Do not vendor registry code blindly.** Repo is Apache-2.0, but `CREDITS.md` lists
  exceptions: GSAP Standard License (not OSI), Three.js MIT, OFL fonts, ODbL/CARTO map
  data, and some unconfirmed 3D textures. Check the item before copying.

## Suggested 3-step adoption plan

1. **This week (low risk, high payoff):** add `frame.md` + `SPEC.md` + `BANNED` line to
   every new project; add 360 px phone sheet, cut-seam strip and first-frame/blank-span
   checks; keep the Next contest ad's no-music brief.
2. **Next (analysis tools):** install the HyperFrames CLI only as a local read/measure
   tool (`measure`, `audio`, `beats`, `snapshot --against`, `diff`) for reference films
   and our own masters. No render migration, no auth/Pro, no paid generate.
3. **Pilot:** port 3–4 registry recipes into Remotion and build one 10–15 s HyperFrames
   test film (3D/shader/camera). Decide on evidence whether a second render backend is
   worth keeping.

## Strategic note: license

HyperFrames is Apache-2.0; Remotion has its own license (free for individuals and
companies up to three people, paid above that, per HyperFrames' comparison doc — confirm
current terms with Remotion). If the studio grows beyond that, HyperFrames becomes a
credible license-friendly second engine. That is a reason to keep the pilot on the
roadmap, not a reason to switch today.

## Files used for this review

- `README.md`, `AGENTS.md`, `CREDITS.md`, `packages/*/README.md`
- `skills/hyperframes/SKILL.md` + `references/{film,story,look,motion,sound,captions,format,review,spec,types/*}.md`
- `skills/{hyperframes-cli,hyperframes-registry,media-use,reverse-any-video,style-sampling,remotion-to-hyperframes}/`
- `registry/registry.json`, `registry/components/CATALOG.md`, `registry/blocks/`
- `docs/guides/{hyperframes-vs-remotion,media-effects,vertical,...}.md`
- Our `scripts/{craft,advise,qa,motion_audit,storyboard}.py`, `references/{craft,story,motion-grammar,qa-gates}.md`,
  `THIRD_PARTY_NOTICES.md`.

## Implemented in this pass (2026-12-14)

- `references/SPEC.template.md` + `references/frame.template.md`: numeric brief and
  brand frame spec templates.
- `scripts/craft.py spec [file]`: validates required SPEC fields, numeric OUTPUT/TIME/
  LOOK, at least two SHOTS frame ranges and at least two BANNED defaults; exposed as
  `studio.py craft spec`.
- `scripts/qa.py --phone`: 360 px-wide phone review sheet (`out/qa/sheet_phone.png`).
- `scripts/qa.py --seams`: one strip per beat cut at −0.2/−0.1/0/+0.1/+0.2 s
  (`out/qa/seams_<master>.png`), reading the beat starts from `src/generated/timeline.json`.
- `studio.py qa --phone --seams` wired through the orchestrator.
- `references/craft.md`: the banned-by-default list, adapted and attributed.
- Tests: `tests/test_craft.py` SpecGateTests; `python3 -m unittest tests.test_craft`
  passes (14 tests). Full suite has two pre-existing environment failures (Windows
  `esbuild.cmd` on Linux, `eraser_soft` SFX missing from a catalog) unrelated to this pass.
