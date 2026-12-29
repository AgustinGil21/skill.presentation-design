#!/usr/bin/env node
// Starts a deck: one HTML file with the canvas, the tokens for that size, one empty slide and the viewer.
// Also changes the canvas of a deck that exists, or brings its viewer up to date, without touching its slides.
// Usage: node new-deck.mjs deck.html --format wide [--lang es] [--title "…"]
//        node new-deck.mjs --reformat deck.html --format story     (canvas only: the slides must be laid out again)
//        node new-deck.mjs --refresh deck.html                     (viewer only)
//        node new-deck.mjs --formats                               (list of canvases)

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readArgs } from './lib/args.mjs';
import { FORMATS, formatCss, readFormat } from './lib/formats.mjs';
import { isMainScript } from './lib/main.mjs';

const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), '..', 'templates');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const viewer = () => readFileSync(join(TEMPLATES, 'deck-viewer.js'), 'utf8').trim();

// Starting sizes for each kind of canvas. They are a place to begin, not a scale of the brand.
const SCALES = {
  screen: { type: { display: 136, title: 76, lead: 48, body: 36, note: 24 }, space: { xs: 12, s: 24, m: 48, l: 80, xl: 128 }, margin: 96, radius: 16, line: 2 },
  phone: { type: { display: 132, title: 84, lead: 52, body: 42, note: 28 }, space: { xs: 12, s: 24, m: 44, l: 72, xl: 112 }, margin: 80, radius: 24, line: 3 },
  paper: { type: { display: 54, title: 28, lead: 18, body: 15, note: 11 }, space: { xs: 5, s: 10, m: 20, l: 36, xl: 60 }, margin: 56, radius: 6, line: 1 },
};
const familyOf = (f) => (f.unit !== 'px' ? 'paper' : f.px[1] >= f.px[0] ? 'phone' : 'screen');

export function build({ format, lang = 'en', title = 'Presentation' }) {
  const s = SCALES[familyOf(format)];
  const list = (prefix, sizes) => Object.entries(sizes).map(([k, v]) => `  --${prefix}-${k}: ${v}px;`).join('\n');
  // Stories have the interface of the app over the top and the bottom.
  const margin = format.name === 'story' ? '270px 80px 400px' : `${s.margin}px`;
  const parts = { lang, title: escape(title), format: formatCss(format), type: list('text', s.type), space: `${list('space', s.space)}\n  --margin: ${margin};\n  --radius: ${s.radius}px;\n  --line: ${s.line}px;`, viewer: viewer() };
  return readFileSync(join(TEMPLATES, 'deck.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name) => parts[name]);
}

const swap = (html, tag, id, content) => {
  const pattern = new RegExp(`(<${tag} id="${id}">)[\\s\\S]*?(</${tag}>)`);
  if (!pattern.test(html)) throw new Error(`<${tag} id="${id}"> not found: this file was not made with this skill`);
  return html.replace(pattern, (_, open, close) => `${open}\n${content}\n${close}`);
};
export const reformat = (html, format) => swap(html, 'style', 'canvas', formatCss(format));
export const refresh = (html) => swap(html, 'script', 'viewer', viewer());

if (isMainScript(import.meta.url)) {
  const { files, flags, values } = readArgs(process.argv.slice(2), ['format', 'lang', 'title', 'reformat', 'refresh']);
  if (flags.has('formats')) {
    for (const [name, f] of Object.entries(FORMATS)) console.log(`${name.padEnd(18)}${`${f.w}×${f.h} ${f.unit}`.padEnd(16)}${f.use}`);
    process.exit(0);
  }
  const format = values.format ? readFormat(values.format) : null;
  if (values.refresh) {
    writeFileSync(values.refresh, refresh(readFileSync(values.refresh, 'utf8')));
    console.log(`✓ Viewer updated: ${values.refresh}`);
  } else if (!format || (!files[0] && !values.reformat)) {
    console.error('Usage: node new-deck.mjs deck.html --format wide [--lang es] [--title "…"]\nCanvases: node new-deck.mjs --formats, or a size such as 1600x900 or 210x210mm.');
    process.exit(2);
  } else if (values.reformat) {
    writeFileSync(values.reformat, reformat(readFileSync(values.reformat, 'utf8'), format));
    console.log(`✓ Canvas changed to ${format.w}×${format.h} ${format.unit}. The slides keep the old layout: lay them out again.`);
  } else if (existsSync(files[0])) {
    console.error(`Already exists, leaving it alone: ${files[0]}`);
    process.exit(1);
  } else {
    writeFileSync(files[0], build({ format, lang: values.lang, title: values.title }));
    console.log(`✓ ${files[0]}  ${format.w}×${format.h} ${format.unit}`);
  }
}
