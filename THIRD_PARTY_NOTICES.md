# Third-party notices

The **MIT license in `LICENSE`** covers the studio's own code, scenes, scripts and
documentation. It does **not** relicense the dependencies or the demo product
content. Read this file before redistributing the repo or a film.

## Fonts (SIL Open Font License 1.1)

Bundled in `public/fonts/`:

- **Tajawal** — Copyright 2018 The Tajawal Project Authors.
- **IBM Plex Sans Arabic** — Copyright 2017 IBM Corp.
- **Reem Kufi** — Copyright 2017 The Reem Kufi Project Authors.
- **Amiri** — Copyright 2010–2022 The Amiri Project Authors.
- **Noto Naskh Arabic** — Copyright 2012 Google Inc.

All are licensed under the **SIL Open Font License, Version 1.1**. The full license
and the per-face copyright notices are in [`public/fonts/OFL.txt`](public/fonts/OFL.txt).
The OFL permits bundling and embedding; it does not permit selling the fonts by
themselves. Do not rename a modified font with its Reserved Font Name.

## Remotion and the renderer

This repo renders with **Remotion** (`remotion`, `@remotion/*`). Remotion is **not**
MIT-licensed; it has its own license with commercial-use terms. See
<https://www.remotion.dev/license> and the `LICENSE` file in the installed package.
The MIT license of this repo does not override it.

## The mockup factory (Astryx)

`tools/mockups/` uses **Astryx** (`@astryxdesign/core`,
`@astryxdesign/theme-neutral`) by Meta, licensed **MIT**, and **StyleX**
(`@stylexjs/stylex`), licensed **MIT**. Icons come from **Lucide**
(`lucide-react`), licensed **ISC**. The factory is a separate app; none of these
packages is imported by the Remotion bundle.

The `waha` brand, its services, prices, ratings, customer names and order numbers
in `tools/mockups/src/data/waha.ts` are **fictional fixtures** for layout testing.
They are not a real store and are not covered by any client's rights. Replace them
before capturing screens for a film.

## Node and Python dependencies

`package-lock.json` and `requirements.txt` pin the full dependency tree. Each package
carries its own license; the common ones are MIT, ISC, Apache-2.0 and BSD. Run your
own license audit before a commercial distribution.

## Generated voice and music

- The score and SFX are synthesized by `scripts/make_bed.py` and the studio's SFX
  generator; no samples or library music are included.
- The delivered voice was generated with Fish Audio (and, in an earlier experiment,
  ElevenLabs). Voice cloning and TTS outputs are subject to the provider's terms and
  to the rights of the voice owner. The repository does not grant rights to a
  third-party voice; replace the voice reference before commercial use.
- The delivered WAVs under `public/audio/vo/` are included so a fresh clone renders
  with sound. They are not a license to a voice identity.

## Demo product content

The storefront, Arabic strings, product names, prices, wallet numbers, payment method
names and setup labels are a **technical example** reconstructed from the operator's
demo app. They remain the property of their owners and are not relicensed by MIT.
Replace them with your own product, your own strings and your own demo data before
shipping a commercial film.

The contacts printed in the reference films (`t.me/abumooaz1`,
`wa.me/905528552420`) are the operator's business contacts, included as part of the
example. Replace them with your own before publishing a new film.

## Reference cards and prompt packs

`references/corpus/` links to public films, posts and prompt pages. The cards record
the **move** and the reason, not the frames, assets, fonts, music or full prompt text
of the source. `references/prompt-packs/` contains prompts written for this studio,
informed by the linked public material. If you reuse a linked source, check its own
license and attribution requirements.

## Ideas adapted from other projects

No code was copied from these projects. The methods below were adapted, rewritten for
this engine and for Arabic, and are credited here; some tables (story devices and
forms, the transition feedback map) follow the structure of the HyperFrames originals.

- **HyperFrames** (HeyGen, Apache-2.0): review loop (P0/P1/P2, phone sheet, REVIEW.md),
  measurable craft checks (unread lines, dead stretches, small text), titles that land
  and hold, transitions with a cause, three storylines of devices and forms, the
  `SPEC.md` / `frame.md` numeric brief shape, and the 360 px phone + cut-seam review
  sheets (`scripts/craft.py spec`, `scripts/qa.py --phone --seams`). Restated for this
  engine; no HyperFrames runtime dependency.
- **impeccable** (Paul Bakaus, Apache-2.0): deterministic slop rules as a gate.
- **unslop** (Damir Sokolovsky, CC BY 4.0, https://github.com/heydamir/unslop): audit
  first, then a direction; the anti-template checks in `references/craft.md`.
- **Lemo-Opuscar** (lemomo-ai): the general idea of one card per style, and of checking
  a new film against the starter it came from. Its styles, demos and texts were not used.
- **rea-video** (Apache-2.0): shot-by-shot reverse engineering of a reference video,
  basis for `studio.py craft breakdown`.
- **pixelfx** (MIT): one-shot particle accents, basis for the gfx `burst` layer
  (written from scratch).

## No warranty

The studio is provided “as is”. The authors are not liable for a claim arising from a
product name, price, voice, font, music, screenshot or client asset you put into a
film. Clear the rights before you publish.
