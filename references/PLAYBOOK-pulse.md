# Playbook — Pulse (one continuous take, real UI, 9:16 + 1:1)

The recipe behind a 2026-12 client launch ad (project kept private): a 75 s SaaS ad cut
to a client's single MP3, every screen rendered from the product's current source,
one beat per spoken line, the line itself on screen as it is heard.

Start here when the brief is: *a platform with several surfaces (bot / app / site /
panel), a client-recorded voice in one file, social delivery (phones first).*

## 1. Voice first — the take sets the clock

```bash
ffmpeg -i take.mp3 -ac 1 -ar 48000 -c:a pcm_s16le projects/<slug>/voice-take.wav
python scripts/studio.py vo-split transcribe projects/<slug>/voice-take.wav --out projects/<slug>/take-asr.json
# film/film.json: one beat per script line, `vo: [line]`, any `bars`
python scripts/studio.py vo-split split --film film/film.json --take projects/<slug>/voice-take.wav \
    --asr projects/<slug>/take-asr.json --dir public/audio/vo/<slug> --tail 3 --write
python scripts/studio.py vo-import --film film/film.json --dir public/audio/vo/<slug>
```

- `transcribe` is local faster-whisper (medium, int8, CPU ~3 min for 75 s). Use it when
  the Fish ASR answers **402** (empty account). Audio is decoded with scipy: recent PyAV
  rejects faster-whisper's `metadata_errors` argument.
- `split` finds each line by its **first and last words** (fuzzy, Arabic-folded), only
  narrowed by the share of letters — the share alone drifts a full line over 70 s.
  Cuts go to the middle of the nearest measured pause, on whole frames; the wavs
  re-join sample-exact. The film gets `bars`, `data.words` (script words, take timing)
  and `voice.take = "continuous"` (the compiler then skips the per-line air check).
- Latin brand words (Binance, Payeer) are heard as Arabic syllables: the aligner leaves
  them to the letter spread. When a scene must land on them, put exact times in the
  beat data (`methodsAt`) from the raw ASR words.
- Name in the delivery note the words the ASR heard differently (it may be the
  recogniser or the take): the client checks those by ear.

## 2. Real screens of the current source (never an old capture)

Three capture paths, all with the product's own demo data (no real store, customer or
supplier):

| surface | how | script |
|---|---|---|
| Mini App, Android app, assistant, top-up flows, admin panel | the webapp mock (`npm run dev:mock`), Playwright at 390×844 DPR 3, driven through the real flows (type, send, submit) | `capture.cjs`, `capture_flows.cjs` (client project) |
| website (SSR) | the backend's own page-dump test with the showcase catalogue, rendered as the **same store** (name, accent, currency) via a temporary untracked test, then screenshotted with route interception (no server) | `capture_ssr.cjs` |
| landing page | the landing renderer called directly with a demo `Identity` | `render_landing.py` |

Check every capture on one contact sheet (`sheet.py` in the client project), not one
image at a time. Drop any screen that shows supplier names, alarms or red failure cards.

## 3. The grammar (`kind: "pulse"`, `src/pulse/`)

- **Layout bands** (`useStage`): 9:16 stage 150–1300, caption 1320–1650; 1:1 stage
  34–760, caption 778–1048. Sizes scale by `k = stageH / 1150`.
- **Ground**: one navy night drawn from the absolute frame, so overlapping beats share
  the sky; the logo's pixel squares twinkle on a faint grid.
- **Cuts** (`Cut.tsx`, 8 frames, all reveals — never a transform of the beat):
  `pixel` (right-to-left square dissolve via an SVG mask), `whip` (inset clip + light
  bar), `slide` (diagonal), `iris`/`zoom` (circle + rim light), `flash`, `dark`, `none`.
  Film.tsx skips its global seam light between two pulse beats.
- **Caption**: the spoken line, whole and faint from the first frame, each word lit on
  its time, emphasis words in the logo gradient. It is drawn **above** the cut and
  disappears when its beat ends (two lines never overlap). Each word is
  `unicode-bidi: isolate`; consecutive Latin words are merged into one LTR phrase, or
  «Binance Pay» reads «Pay Binance».
- **Arabic safety**: no transform above live Arabic. Chips are anchored with a wide flex
  box (not `translate`), revealed by opacity + clip. Phones, laptops, icons and Latin
  numerals may rotate and scale.
- **Devices** float slowly and carry a drifting glass reflection: nothing is dead still.

## 4. Sound

- the project's `cues.py` places foley on the spoken words (93 cues for 16
  beats) and writes the music sections **on the voice**, not on the beats:
  hook → store (DROP 1 on the logo) → admin → security (riser that stops) → cta
  (DROP 2 exactly on the price word).
- `make_bed.py --style souk-drop --timeline <sections.json>` composes it; any section
  length works (the 808 pattern cycles, the turnaround stays on the last bar).
- Name the file in `film.json` (`"music": {"file": ...}`).

## 5. Checks before the masters

1. `node scripts/stills.mjs --comp Studio9x16,Square1x1 --beats 0.75 --scale 0.5` →
   one sheet per aspect (bundles once; the CLI re-bundles per frame).
2. A half-scale 9:16 preview, then frames at `start + 4` of every beat on one sheet:
   that is where cut defects live (double captions, stray seam light).
3. Mix: peak ≤ −3 dBFS before mastering, 0 clipped, voice ≈ 10 dB over the bed.
4. Masters: `studio.py render 9x16 1x1 --crf 14 --preset slow`, then `studio.py master`,
   then a share copy small enough for WhatsApp.
