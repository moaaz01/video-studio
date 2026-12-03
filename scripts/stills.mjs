#!/usr/bin/env node
/**
 * Many stills from one bundle (the CLI re-bundles for every frame).
 *
 *   node scripts/stills.mjs --comp Studio9x16,Square1x1 --beats 0.7 --out out/stills
 *   node scripts/stills.mjs --comp Studio9x16 --frames 120,300,640 --out out/stills --scale 0.5
 *
 * --beats f   one frame per beat of the compiled timeline, at fraction f of the beat
 *             (several fractions: --beats 0.15,0.7). Files: <comp>_<beat-id>_<pct>.jpg
 * --frames    explicit absolute frames. Files: <comp>_f<frame>.jpg
 */
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const comps = arg('comp', 'Studio9x16').split(',');
const out = path.resolve(ROOT, arg('out', 'out/stills'));
const scale = Number(arg('scale', '1'));
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/generated/timeline.json'), 'utf8'));
const jobs = [];
if (arg('frames')) {
  for (const f of arg('frames').split(',').map(Number)) jobs.push({frame: f, name: `f${f}`});
} else {
  const fractions = arg('beats', '0.7').split(',').map(Number);
  for (const b of timeline.beats) {
    for (const fr of fractions) jobs.push({frame: Math.min(timeline.frames - 1, b.start + Math.round(b.dur * fr)), name: `${b.id}_${Math.round(fr * 100)}`});
  }
}
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), publicDir: path.join(ROOT, 'public')});
for (const id of comps) {
  const composition = await selectComposition({serveUrl, id});
  for (const job of jobs) {
    const output = path.join(out, `${id}_${job.name}.jpg`);
    await renderStill({composition, serveUrl, output, frame: job.frame, imageFormat: 'jpeg', jpegQuality: 88, scale});
    process.stdout.write(`${path.relative(ROOT, output)}\n`);
  }
}
