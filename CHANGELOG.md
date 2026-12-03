## 2.7.0 — 2026-12-03

One client MP3 in, a real-UI ad out (`references/PLAYBOOK-pulse.md`, first used for a
client SaaS launch ad; the project itself stays private).

- `scripts/vo_split.py` (`studio.py vo-split`): `transcribe` — local faster-whisper with
  word times (the Fish ASR answers 402 on an empty account; audio decoded by scipy, not
  PyAV); `split` — finds every script line in the take by its first and last words,
  cuts on whole frames inside measured pauses, writes sample-exact per-beat wavs, beat
  `bars`, script `data.words` timed by the take (order-keeping fuzzy alignment), and
  `voice.take = "continuous"`. 10 unit tests (with the compiler rule).
- `make_timeline.py`: a continuous take skips the per-line air check and the whole-bar
  total (a slice cannot have air by construction; a slice longer than its beat still fails).
- `scripts/stills.mjs`: any frames of any compositions from one bundle (`--beats 0.75`
  gives one still per beat).
- New scene kind `pulse` (`src/pulse/`, `src/scenes/Pulse.tsx`) and look `electric-pulse`:
  reveal-only cuts (pixel / whip / slide / iris / zoom / flash / dark) that never
  transform live Arabic, the spoken line as a word-lit caption above the cut
  (bidi-isolated words, Latin phrases kept together), floating devices with a glass glint.
  `Film.tsx` skips its global seam light between two pulse beats.
- `intake.py`: `telegram` and `whatsapp` platforms, `client-take` voice provider (the
  common case for Arabic-market ads). The checker still knows only the explainer and
  kinetic forms; a launch/ui-film intake is recorded but not gated.
- Fixes: `music: {}` (what the compiler writes when a film names no track) silenced the
  bed — only an explicit empty `file` means no music now; the souk-drop 808 pattern
  crashed on sections longer than five bars; the score gate printed a hard-coded
  sample count.

## 2.5.0 — 2026-10-30

Two new forms, a blocking intake, a director, and a four-aspect export. The studio
can now choose the right kind of film for a product instead of applying one
template to every brief — and it asks for the real product facts, images and
screens before it writes a beat.

### Intake + director

- `scripts/intake.py`: the question bank for explainer and kinetic films, a
  completeness gate (`check`), asset slots under `public/assets/<slug>/`, and a
  six-block `brief` generated from the answers. Absolute paths and invented facts
  are rejected.
- `scripts/director.py`: reads the intake, scores product type / goal / assets /
  emotion / platforms / duration, and writes a treatment (form, direction, clock,
  delivery, why, alternatives). Overrides are recorded; the treatment is shown to
  the user before beats.
- `studio.py intake|director`; MCP `intake_questions`, `intake_check`, `director`;
  `studio://intake`, `studio://treatment`, `studio://formats`.

### Explainer reel

- `src/scenes/Explainer.tsx`: one spoken sentence per beat, word-level reveal from
  `data.words`, one card per sentence (`checklist`, `window`, `counter`, `steps`,
  `compare`, `quote`, `image`, `statement`), 9:16-first with square/wide layouts.
- `make_timeline.py` compiles `format: "explainer"`, validates the card/keyword/one
  sentence per beat, and writes measured or estimated word timings.
- `references/templates/explainer-reel.json` + `references/formats/explainer-reel.md`.
- Optional ElevenLabs provider with `with-timestamps` word alignment
  (`scripts/voice_elevenlabs.py`); Fish remains the default.

### Kinetic film

- `src/scenes/Kinetic.tsx`: beat-grid shots (`slam`, `punch`, `stack`, `split`,
  `pair`, `cut`, `image`, `logo`), ground flips, hit/flash/ring/rays, real pictures.
- Arabic-safe type path: one direct SVG `<text>` per frame, no `<tspan>`, no
  transform on the type; kinetic beats bypass the global Camera/BeatShell. The
  scene animates x/y/font-size/opacity and a moving background instead.
- `make_timeline.py` compiles `format: "kinetic"`, validates shots/palette/cues,
  and flattens shot cues into the beat's foley.
- `references/templates/kinetic-launch.json` + `references/formats/kinetic-film.md`.

### Platform matrix + motion gates

- `scripts/platform_matrix.py` / `scripts/platforms.py`: X, Instagram, TikTok,
  YouTube, LinkedIn, Snapchat, Facebook; 9:16, 16:9, 4:5, 1:1. `export` renders the
  union, checks safe areas and audio, and writes `out/exports/<slug>/manifest.json`.
- `studio.py render` now defaults to all four masters; `studio.py export` is the
  measured path.
- `scripts/motion_audit.py`: still share, longest hold, cuts/10 s, median change and
  optical flow on the delivered MP4; `kinetic` (picture-led) and `kinetic-type`
  profiles.
- `scripts/format_check.py`: explainer/kinetic plan gates (sentences, cards, VO fit,
  shots, palette, end card).

### Fixes

- `Soundtrack` mounts only VO lines whose beat exists in the current timeline; a
  kinetic/type-only cut no longer requests a previous film's wavs and 404s.
- No-VO films let the bed carry the mix (peak/RMS gate passes); VO films keep the
  -9 dB duck.
- `references/qa-gates.md`, `audio-and-voice.md`, `platform-specs.md`, `SKILL.md`,
  `AGENTS.md`, `README.md`, `llms.txt` updated.

## 2.4.0 — 2026-10-22

The Cobalt Ledger cut: a 48 s, 24-bar feature film that explains a Telegram store's
economics instead of only showing it. The client asked for deeper feature copy
(multi-source sourcing, best price, margin, automatic repricing, payment coverage,
quick setup), a non-green stage, a formal Arabic display face and a voice that is
clear enough to trust.

### New grammar and stage

- `setup` and `sources` join the beat kinds; `design` and `finale` are now first-class
  in the template budget. `setup.tsx` is the real wizard board; `sources.tsx` is the
  three-source graph with cheapest routing, a 15% margin and automatic repricing.
- `cobalt-atelier` look + `cobalt` ground: navy/cobalt, silver chrome, ivory Tajawal
  700/800, ice-blue emphasis, champagne money. `atelier-emerald` remains for the
  brand-atelier cut; `AtelierFX` supplies the chrome ribbon, sphere, lattice and
  glass monoliths.
- `open` / `store` / `admin` / `finale` now accept `stage: 'cobalt'`; the store beat
  carries a payment-method ticker/row (wallet, Sham Cash, Syriatel, MTN, USDT,
  Binance Pay, bank, custom).

### Craft fixes

- `OVER` is 8 frames (was 10); the cut is faster and the pre-roll still hides the
  seam. Screen content is pre-rolled 16 frames so no page is blank at a bar line.
- The design scene clamps its colour/style index at negative pre-roll time; a crash
  at the first transition is fixed.
- The source scene is a three-column data layout; product card below the sub, price
  panel after the headline edge, alert above the platform band. Every aspect is
  checked at 1:1.
- The CTA never says «السعر على الخاص»; the approved line is «للمزيد من التفاصيل أو
  لمتجرك — تواصل معنا على الخاص.» and the ticket foot says «التفاصيل على الخاص».

### Voice and sound

- Delivered on Fish **`drama-3`** with the Damascene male reference, fully vocalised,
  temperature 0.6, per-line speed lifts; ASR **6/6, worst 0.985**. ElevenLabs
  library voices are blocked on the free API (`402 paid_plan_required`); no credits
  are spent retrying them.
- The 48 s `souk-drop` arrangement maps open/setup→hook, store→drop, sources→machine
  room, admin→drop, finale→widest drop; measured RMS −19.27, peak −3.51, true peak
  −3.02, 0 clipped.

### Reuse, not restart

- `references/templates/cobalt-ledger.json` is the 24-bar recipe.
- `references/PLAYBOOK-cobalt-ledger.md` is the build order, the gates and the
  pitfalls.
- `references/prompt-packs/cobalt-ledger.md` is the Opus-style code-film prompt and
  the b-roll prompt pack.
- `projects/cobalt-store-launch/` is the reference film (docs, film.json, style.json,
  vo-script, prompt pack, manifest).

## 2.3.0 — 2026-10-21

The store film: a public launch cut for a digital-products store that lives inside
Telegram as a Mini App. The client asked for explosive, premium backdrops, a
clean public story (store/buyer/owner/security, no platform vocabulary), a fully
vocalised female Levantine voice and the real product UI — and for the studio to
absorb everything the film taught it.

### New grammar: the product-demo beat kinds

- `open · store · admin · security · close` join `hook · device · stat · cta` in
  `BeatKind`; `src/store/` maps them to scenes (`src/store/scenes.tsx`) and
  `Film.tsx` merges both registries. The compiler accepts the new kinds,
  backgrounds and transitions, and `templates.py`'s capability budget follows the
  engine instead of a frozen list.
- `Beat.data` is passed through untouched: a scene can carry its chat copy,
  product, KPI grid, guard slabs or end-card contacts without inventing fields in
  the compiler. `demo.ts` documents the source table for every string.

### The store kit (fidelity, measured)

- `src/store/tokens.ts` transcribes the real Mini App's `tokens.css`/`fonts.css`
  (light glass, saffron money, 8/14/20/28 radii, Reem Kufi + IBM Plex Sans Arabic);
  `src/store/ui.tsx` rebuilds the kit (canvas, Telegram chrome, tab bar, voucher
  ticket with punched notches, price/number isolation, sparkline, PIN dots, toast);
  `src/store/PhonePro.tsx` is a 21:9 handset with bezel, titanium band, key + rim
  light, camera island and a travelling glass reflection.
- Screens: buyer (home, product, checkout sheet, success), owner (pulse, orders,
  broadcast, stats, security) and support (chat, wallet, feature board) — all
  rendered from the app's own strings and its demo fixture data, labelled as sample
  data on the end card.

### New look and cut vocabulary

- `midnight-souk` look, warmed for delivery (bloom 1.02, vignette .30, camera 1.35):
  the only light is the product; saffron is reserved for money.
- Warm stage `golden-souk` (deep umber + teal shadow + arabesque tile + bokeh) and
  `vault-warm`; the earlier colder `souk-night`/`vault-night` remain in the engine.
- Clip transitions `flood` (shape opens over the live outgoing frame), `iris`, and
  `maskline` (a gold perforation line sweeps). Unlike a wipe, the outgoing scene
  stays alive underneath, so the seam never renders a blank frame.
- Style `sfx` may name extra stems (`tick · drop · success · stamp · rise · seal ·
  reward · land · sweep · open · close`); `--strict` validates every name.

### Template

- `references/templates/store-launch.json` — the 20-bar recipe (open 3 · store 5 ·
  admin 5 · security 4 · close 3), its guardrails (public copy, sample data, one
  drop) and the four pinned reference cards it borrows from. Archive: 14 recipes,
  7 looks, 5 backgrounds, 7 cuts, 42 stems.

### The film

- `projects/tg-store-launch/`: 40.00 s, 120 BPM, 20 bars; female Levantine voice
  (`lebanese-f`, speed 0.92, reference `baa6e604…`) with a fully vocalised script,
  clear owner-facing copy and a delivered take ASR-gated at 0.959–1.000 per line;
  original `--style souk-drop` score (RMS −19.11 dBFS, peak
  −3.36, true peak −3.02, 0 clipped, deterministic SHA256); 16:9 / 9:16 / 1:1
  masters, audio normalised to −14 LUFS / TP −1.5 on delivery; Arabic SRTs
  regenerated from the measured VO.
- **9:16 ships without burned captions**: at 1080×1920 the caption strip sat on the
  checkout/end-card controls. The film is silent-first (every beat reads as a still)
  and the SRT is delivered, so the master keeps the UI clean; the `Captions`
  component stays for films whose layout reserves a caption band.

## 2.2.0 — 2026-10-21

The second film, and the studio around it. The first StudyAI cut was judged by the
client as the right *kind* of film — montage, effects, warm grade — and the second
cut as too flat: static 5 s device holds, no entry/exit on the beats, pale grounds,
lost SFX. This release rebuilds the film with a declared style contract, a
hand-off edit, a voice whose accent the client approved, and gates that caught two
real defects (captions that never rendered, captions under the Reels UI).

### The style contract is now a file per film

- `film/style.json` / `projects/<slug>/style.json`: six fields, no more —
  `template · look · motion · background · transitions · sfx`. `make_timeline.py`
  resolves it, merges it over safe defaults and compiles it to
  `src/generated/style.json`; `--strict` refuses a look, background, transition or
  stem the engine does not have.
- Six looks in `src/look/looks.ts`; the shipped film is `premium-warm` (vignette
  .30, grain .05, bloom .62, camera 1.12, warm LUT at sat 1.10). `ui-daylight` is
  kept as the documented flat look — it is why the first rebuild read as a slide
  deck.
- `references/templates/` (13 recipes) + `scripts/templates.py pick|apply` choose a
  contract from a brief (golden-brief self-test: 4/4 picks, all 13 valid), so the
  studio can lift a fitting template instead of inventing one per film.

### Every cut is a hand-off, and every cut has an edge

- `Film.tsx` pre-rolls each beat 8 frames, overlaps the outgoing beat 10 frames, and
  drives the seam with `BeatShell` translate/scale/skew/blur plus `LightLeak`/`Flash`
  — the solid `Wipe` is gone; it produced blank cream frames at cut ± 5.
- Transitions rotate through `whip` / `slide` / `blur`; `Soundtrack` reads
  `style.sfx` for the intro riser, the per-cut `whoosh_rtl`, the accent stem, and
  honors per-beat `sfx` cues declared in `film.json`.

### The voice, and what the client actually asked for

- New Fish clone `shami-m-deep` made from the client's own recorded Shami probe
  (`audio/voices/shami-m-deep.wav`), speed 0.95, 5 lines, **25.769 s of speech**;
  ASR gate 5/5 ≥ 0.90 (worst 0.954, word delta 0).
- The four probes the client picked are catalogued as the endorsed set in
  `film/voices.json` + `references/voices.md`: `shami-m-deep`, `shami-m-young`,
  `syria-f-bright`, `syrian-m-warm`; three English stock voices (`en-adrian`,
  `en-ethan`, `en-abby`, all ASR 0.994) were added for English narration.
- The old copy bug is dead: the delivered line is «ارفع مِلَفّك PDF، وخَلِّي
  التطبيق يِشْتغِل عنك: يِلَخِّص، ويجاوب، ويختبرك» — shadda kept in the TTS script,
  whole words on screen.
- The composite-mix ASR pass was re-run on the delivered cut: 5/5 at 0.927–0.992
  (`projects/studyai-shami/assets/vo-asr-master.json`).

### Two caption bugs the gates caught

- `showCaptions` compared `T.height` (the 16:9 design grid, 1080) instead of the
  composition height, so **the 9:16 master shipped without captions**. It now reads
  `useVideoConfig().height`; the re-render is the one in `output/`.
- The 9:16 plate sat at bottom 0.055 h — inside the Reels/Shorts bottom band, where
  the platform paints its own UI. It is now 0.175 h (336 px of 1920), so its last
  line clears y = 1620; `safe_area.py --preset reels --strict` passes on the
  delivered vertical stills (max band share 5.9 %).

### Deliverables

- Four masters, measured after mastering: 16:9 92.4 MB · 9:16 90.1 MB · 4:5 22.3 MB
  · 1:1 18.1 MB, all 42.01 s, 30 fps, peak −1.62 dBFS, RMS −20.74 dBFS, 0 clipped,
  one measured `+3.14 dB` audio pass (`-c:v copy`).
- `package_project.py` reads `out/masters/film_*.mp4` first, copies the four finals,
  13 stills, 20 assets, and writes `manifest.json` + `SHA256SUMS` (verified with
  `sha256sum -c`). `assets/vo-asr-master.json` is now refreshed on every package.
- `projects/studyai-shami/README.md` rewritten from the measured files: masters,
  voice, gates, reproduction commands, and the reconstruction-vs-claim section.

### Fixed

- Stale `out/film_*.mp4` examples in `references/platform-specs.md`,
  `references/qa-gates.md` and `README.md` now point at `out/masters/`.
- Measured render throughput corrected in `platform-specs.md`: the 16:9 CRF 10 / PNG
  hero runs ~1.3 fps (~16 min for this 1260-frame film), not the ~3 fps of a CRF 15
  JPEG render; CRF 16 teasers measured 7–9 fps.
- `docs/templates.md` now states exactly which style fields the renderer consumes
  (`background` is validated only; a scene's tone selects its ground).

## 2.1.0 — 2026-10-21

The sound. v2.0.0 shipped a film that looked finished and was silent; this release
gives it the three layers a viewer actually hears — a composed bed, original
foley on every cut, and a measured Arabic voice-over — and makes all three
regenerate from the same compiled timeline as the picture.

### The bed is composed from the timeline, not from a sample pack

- `scripts/make_bed.py`: four detuned sine stacks per chord (G6 → Fmaj7 → C →
  Am7, one chord per four bars), a soft sub pulse on beats 1 and 3, filtered-noise
  shimmers where the film turns (stat and end card), pre-roll and tail fades.
- It reads `src/generated/timeline.json` for `fps`, `frames`, `bpm` and every beat
  start, so a re-cut re-scores itself. Measured output: **42.00 s, 48 kHz stereo,
  RMS -19.9 dBFS, peak -3.0 dBFS, 0 clipped samples** (the level is asserted in
  the script, not hoped for).
- `studio.py score` now falls back to this composer when no hand-written
  `--map` exists, which is the honest default: the map that `make_score.py`
  expects was never in the repository, so `score` used to exit 1 on a clean
  checkout. `--map` still wins when a map is present.

### The voice is synthetic and measured

- `python scripts/studio.py voice` builds `film/vo.json` from the film's own
  `vo` lines and calls Fish Audio (`FISH_API_KEY` from the environment or
  `.env`, never tracked). `film/vo-script.json` is the committed, reproducible
  spec (`s2.1-pro-free`, speed 0.97) — the audio itself stays gitignored.
- 5 fully vocalised lines, **18.16 s of speech**, 44.1 kHz mono:
  hook 3.60 s · interface 3.94 s · interaction 4.23 s · stat 3.03 s · CTA 3.36 s.
  Each was measured on return (`voice.py` parses the streamed RIFF header by
  hand; Fish declares placeholder data sizes).
- The timeline is then recompiled with `--vo`, so every beat length, caption cue
  and sound cue is derived from the speech that actually came back.

### `Soundtrack` was dead code; it now renders

- The old component imported `T.vo`, `T.sfx` and `T.total` — fields the compiler
  stopped writing — and its cut list was pinned to a 107-second edit. It would
  have rendered silence (or thrown) against the current `timeline.json`.
- Rewritten against the real schema: music bed via one `Html5Audio` with a
  frame-pure volume curve (fade in 1.2 s, fade out 1.4 s, -6 dB duck inside
  every measured VO window), VO cues resolved from `vo.json` + beat starts, and
  foley (`whoosh_rtl` on each cut, `stamp_thud` on stat, `ui_chirp` on CTA).
- Mounted once at the film root in `src/film/Film.tsx`, inside the root
  `AbsoluteFill` and outside the grade, so it plays for every composition and
  aspect without being graded.
- Proof the audio reaches the file: a 91-frame control render reports
  `acodec: aac, arate: 48000, ach: 2`.

### Captions now follow the voice, not the beat tail

- `captions.py --vo src/generated/vo.json` clamps each cue to the measured line
  (`start + measured + 0.25 s`) instead of the whole beat: the last cue moved
  from 41.8 s to 37.6 s, so the text leaves the screen with the speech.

### The MCP server proves itself on the wire

- `scripts/mcp_selftest.py` spawns the server over stdio and asserts the contract
  instead of reading the source: protocol `2025-06-18`, server `video-studio
  2.1.0`, **15 tools**, **7 resources**, `studio://film` readable, unknown URI
  `-32602`, and two live calls — `captions` (generate then check) and `sound`
  (bed composed + measured). **11/11 pass**, wired into CI.
- `captions` over MCP now generates before it checks, so a clean checkout no
  longer fails the tool (reported by the captions build).

### The final loudness is a mastering decision, not a re-render

- `scripts/master_audio.py` does one gain stage over the delivered masters:
  it measures peak/RMS with the same probes `qa.py` trusts, re-encodes the audio
  stream only (`-c:v copy`, AAC 192k, faststart) and refuses the result if it
  clips, overshoots the target by more than 0.5 dB, or changes the duration.
- Measured on the vertical master: peak **-5.63 → -1.51 dBFS**, RMS
  **-24.46 → -20.35 dBFS**, 0 clipped samples, video bit-identical (stream copy).
- Wired as `studio.py master [files...] --target -1.5`.

### Delivered masters (measured from the files)

| master | picture | duration | peak | RMS | clipped |
|---|---|---|---|---|---|
| `film_1080p.mp4` | 1920x1080 | 42.01 s | -1.51 dBFS | -20.35 dBFS | 0 |
| `film_9x16.mp4` | 1080x1920 | 42.01 s | -1.51 dBFS | -20.35 dBFS | 0 |
| `film_4x5.mp4` | 1080x1350 | 42.01 s | -1.51 dBFS | -20.35 dBFS | 0 |
| `film_1x1.mp4` | 1080x1080 | 42.01 s | -1.51 dBFS | -20.35 dBFS | 0 |

`qa --require-audio` passes 4/4: 0 black frames, 0 clipped samples, Arabic scan
clean. The wide master needed one retry after a host socket error
(`ENOBUFS` while fetching a VO wav); the retry at 50 % concurrency completed with
the audio track. `mcp_selftest.py` reports 11/11 and is now a CI step.

## 2.0.0 — 2026-10-20

The campaign: everything on `docs/ROADMAP-v2.md`, built and measured step by step.
Four gates now decide whether a film is finished — the compiler, the design
review, the golden briefs, and the pixels themselves (safe areas, capture hashes).

### P1-2 — a brief becomes a plan and a shot list (done)

- `scripts/shotlist.py` compiles a short Arabic brief into a `film.json`-shaped
  plan plus a shot list. Rules are code: 120 BPM grid, 15-22 bars, hook <= 4.5 s,
  no adjacent beats of the same kind, a reading budget imported from `advise.py`
  and `make_timeline.py` (never copied), stat beat only when the brief states a
  number, CTA last line carries the brief's own handle.
- Fixture `examples/shotlist/brief-device.md`: 5 beats, 16 bars, **32.00 s /
  960 frames**, compiles with `--strict`, `advise` **95/100, MUST 0**.
- It imports the reviewer rather than re-implementing it, and refuses to write a
  plan that fails the floor.

### P1-1 — real capture: procedure and gate, blocked by the machine (honest)

- `docs/CAPTURE.md` records the exact `adb` procedure (frozen animation clocks,
  `screencap` for a screen, `screenrecord` for a moving beat) and the manifest
  entry each capture needs.
- `scripts/provenance.py --strict` verifies declared captures: file exists,
  SHA-256 matches, beat exists, package matches the scanned app. Proven by a
  control: a wrong hash fails (exit 1), the corrected hash passes.
- **Not done, and not faked:** `adb devices` lists nothing on this machine and the
  repository holds no real app screenshots, so no capture is declared. The film
  says "every screen is a reconstruction" instead of claiming otherwise.

### P1-3 — lens pass: deferred with a reason

`@remotion/effects` (`lens-blur`, `chromatic-aberration`, `light-leak`, `glow`)
only runs on canvas/WebGL layers, and `<HtmlInCanvas>` needs a Chrome flag this
renderer does not set. A DOM approximation of depth of field would be a fake
blur on a live UI, which is the one thing this studio refuses — so the motion
blur (180-degree shutter, measured 1.93x cost) is the optics we ship, and the
real lens pass waits for the canvas path.

### P2-2 — MCP resources, and the new verbs (done)

- `resources/list` + `resources/read` for `studio://film`, `timeline`, `grade`,
  `captions`, `ui-source`, `roadmap` and `skill`: an agent can read the studio's
  state without a render and without hard-coding a path. Unknown URIs return
  `-32602`; the wire protocol is still `2025-06-18`.
- Five tools added, all verified by calling them over the wire:
  `captions` (generate + check), `safe` (safe-area gate), `shotlist`,
  `grade` (regenerate curves), `evals` (score the golden briefs).
- Measured: 13 tools listed, 7 resources listed, `studio://film` reads 2189
  chars, unknown resource rejected, `captions`/`safe`/`evals` return
  `isError=false` with their real output.

### P1-4 — captions that are timed, not typed (done)

- `scripts/captions.py` derives cues from the compiled film (never a second list)
  and writes `src/generated/captions.json` plus wide/vertical `.srt`.
  Timing: beat start, beat end minus a 6-frame tail, measured VO takes precedence
  when `--vo` is supplied; cues never touch (2-frame gap) and the script asserts it.
- Line length is capped at 34 (wide) / 22 (vertical) non-space characters; long VO
  splits into consecutive cues inside the same beat instead of shrinking type.
- `src/film/Captions.tsx` is a pure function of the frame (no timers, no backdrop
  filter), mounted outside `FilmGrade` so the grade cannot tint the white type.
- Social masters (9:16, 4:5, 1:1) burn captions in; the wide film stays clean
  unless asked. The vertical caption plate sits above the Reels UI band
  (`safe_area.py --preset reels` on a caption frame: 0.0%).
- `--check` re-reads the SRT and verifies monotonicity, overlap, and that cue
  count matches the JSON: 10 cues agree at 30 fps.

### P2-1 — every aspect is a layout (done)

- New masters: `Portrait4x5` (1080x1350) and `Square1x1` (1080x1080), same film,
  same scenes. `Device` recomputes its card from the canvas, so 4:5 is a real
  layout and not a crop that eats the Arabic copy.
- The vertical master now lays out inside the Reels/Shorts/Stories safe box
  (150/300 px at 1920): device copy and the hook's brand line moved out of the
  platform UI band.
- `scripts/safe_area.py` measures the result on pixels: corner energy
  (`|dL/dx|*|dL/dy|`) inside the platform bands as a share of the frame.
  Measured before/after on the vertical device beat: **35.2% -> 0.0%**
  (CTA 3.5%), and a synthetic violation still fails at 11.8%, so the check is
  not dead. Presets: reels, shorts, story, feed.
- Verified by rendering all four masters and reading them, not by assertions.

### P0-3 — the grade comes from the palette (done)

- `scripts/lut.py` reads `src/theme.ts`, derives per-channel transfer curves from
  the parchment/ink anchors (highlights lean to parchment, shadows to ink) and
  writes `src/generated/grade.json`. `FilmGrade` applies them as a real
  `feComponentTransfer` + `feColorMatrix` filter instead of a CSS approximation.
- The same maths also emits 33-cube `.cube` LUTs into `public/luts/` (gitignored,
  regenerated in 0.9 s) so the day `HtmlInCanvas` ships, `lut()` gets a
  palette-faithful LUT rather than a downloaded one.
- Parity is measured, not asserted: the `GradeLab` composition renders 16 neutral
  steps through the filter and matches the generator within **1 code value**
  (mean 0.46) — i.e. 8-bit rounding only.
- White protection is a fidelity decision: the earlier CSS grade pushed the app's
  paper surfaces to 255; the curve keeps them at 251. Curve grade also renders
  faster than the CSS stack on this laptop (12.6 s vs 17.2 s for 20 frames).

### P0-2 — the score floor and golden briefs (done)

- `advise.py --min-score N` fails the build below a score; CI now runs
  `advise.py --strict` on the shipped film (no MUST) and
  `evals/run_evals.py --min-score 90` on three golden briefs.
- `evals/briefs/`: device film, launch/kinetic, Arabic editorial. Each must satisfy
  the schema, compile through `make_timeline.py --strict`, and score at or above
  the floor. Current scores: 100, 100, 95 (the 95 is the emerald end card's
  large-text-only contrast, caught on purpose).
- Writing the evals found a real bug: the advisor's bar-to-frame arithmetic was
  wrong (it implied 2 frames per bar instead of 60), so any film that declared
  `frames` failed a check it should have passed. Fixed, and the demo film is
  unaffected because it declares no `frames`.
- `studio.py eval` runs the harness.

### P0-1 — 180-degree shutter (done)

- `look.motionBlur` is now part of the look: 3 samples for `cinema-warm` and
  `vivid-launch`, 2 for `ink-noir`, 0 for `paper-clean`. 3 samples at 1080p cost
  **1.93x** render time on this laptop, not 3x.
- `Camera` gains a 7-frame accent (fast settle) so the shutter has motion to
  smear; without motion, motion blur is decoration.
- Verified on the same look with blur on/off: mean frame difference 0.95-1.34/255,
  exposure unchanged within +/-0.24 luma (the additive sample blend normalises).
- `--props '{"blur":0}'` disables it per render, so a client can compare.

## 1.2.0 — 2026-10-20

The cinematic and agentic pass. Research first (primary sources only), then a
working slice of it.

### Added

- **The look system** — `src/look/`: four named presets (`cinema-warm`,
  `paper-clean`, `ink-noir`, `vivid-launch`) with grade, animated grain, vignette,
  bloom and letterbox; `film.look` declares one per film. `@remotion/effects`
  4.0.537 installed (70+ entry points) for the next optics layer.
- **The camera** — one move per beat (`push-in`, `settle`, `drift`), Perlin
  handheld, pure function of the frame so a still equals the video frame.
- **`scripts/looks.py`** — the same frame in every look, for the client to pick
  from pictures. Verified: two looks differ by mean 27.5/255 per channel.
- **`scripts/storyboard.py`** + a `Storyboard` composition — one sheet of real
  panels with the VO text, rendered by the engine, so the Arabic is shaped exactly
  as it will ship.
- **`scripts/advise.py`** — measured design review: reading time vs beat duration,
  WCAG contrast from the theme tokens, adjacent beat kinds, CTA reachability, look
  validity, frame arithmetic. Graded MUST / SHOULD / COULD, `--json`, `--strict`.
- **`scripts/mcp_server.py`** — dependency-free MCP server (stdio, JSON-RPC 2.0,
  protocol `2025-06-18`) exposing eight studio tools to any agent.
- **`docs/ROADMAP-v2.md`** — the campaign: five axes, competitor matrix,
  prioritised initiatives with acceptance gates, explicit non-goals, sources.
- **`references/cinematic-look.md`** — the look system's rules, and why the LUT is
  ours rather than borrowed.

### Verified on this machine

- `tsc --noEmit` clean; `py_compile` clean for every script.
- Storyboard sheet: 1920x1080, 5 panels, VO captions.
- MCP: `initialize` ok, 8 tools listed, `studio_doctor` executed, unknown tool
  rejected with `-32602`.
- Advisor: demo film 42.0 s, score 85/100, 0 MUST, 3 SHOULD.

# Changelog

## 1.1.1 — 2026-10-20
- `scripts/install_check.py`: proves the install instead of trusting it — every
  discovery path must be a link to this repo, `SKILL.md` must parse, and ten files
  must be readable *through* the link. Exit 1 on any gap. `-Verify` in
  `install.ps1` runs it; `install.sh` runs it too.
- `install.sh` output was mojibake (an em dash written as UTF-8, read as cp1252);
  now ASCII-clean, like `install.ps1`.
- README/AGENTS: the verify step is part of the install, not a footnote.

## 1.1.0 — 2026-10-20
Sources wired in as tools instead of reading material.

- `scripts/ui_source.py` — scans a real app project into `film/ui-source.json`
  (Compose screens, nav routes, every string in every locale, colour tokens, font
  families) and bridges to REA for device capture and APK string decoding.
  Verified against the StudyAI Android project: `com.studyai.app`, 100 screens,
  6 routes, 40 strings x 2 locales, 50 colours, Tajawal family.
- `scripts/corpus.py` — whatships.com public index (2 652 published launch films),
  prompt-motion.com taxonomy (11 tags with live counts), card pinning and the
  phase-2 gate `check --min N`. Three cards ship pinned.
- `references/fidelity-pipeline.md` — scan -> capture -> rebuild -> compare at 1:1,
  with the px/dp math that keeps a device frame honest.
- `references/prompt-anatomy.md` — the six-block prompt structure the corpus
  publishes, and the four build rules that transfer to Remotion.
- `film/brief.template.md` — the brief is now those six blocks; `studio.py new`
  scaffolds from it.
- Sources added and verified: Remotion's resource index, OpenFilm, Remotion Bits /
  Onda / remocn / snapcn, video-shotcraft, remotion-qa, audio-bed-check, Mixkit,
  Freespeech/Freesound licensing notes, Google Fonts Arabic.
- SKILL.md, AGENTS.md, README and CI updated: fidelity is measured, not remembered.

## 1.0.0 — 2026-10-20
- First public cut of `video-studio`: a timeline-driven Remotion engine for
  Arabic-first product films, packaged as an Agent Skill.
- Eight reference notes: visual direction, reference sources, audio & voice,
  Arabic type, motion grammar, platform specs, QA gates, brief recipes.
- Fish Audio voice bridge (`scripts/voice.py`) with a hand-rolled WAV reader that
  survives placeholder RIFF sizes, plus loudness-aware QA.
- Orchestrator (`scripts/studio.py`) with `doctor / timeline / voice / score /
  still / render / qa`, and installers for DSH, Claude Code, opencode,
  OpenClaw and Hermes Agent.
- Worked example: the 118 s StudyAI promo, 16:9 + 9:16.
