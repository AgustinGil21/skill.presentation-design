#!/usr/bin/env node
// Flags what makes a deck sound or look generated: hollow phrases, basics presented as features, emoji as icons,
// sentences with the shape of a slogan, default gradients. A backstop: the catalog in knowledge/slop/ is the real list.
// Usage: node slop.mjs <decks, texts or folders> [--lang en,es] [--json]
// In a .txt file each line is read as a title: it is the way to check a storyline before drawing.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readArgs } from './lib/args.mjs';
import { collect, lineOf, print } from './lib/files.mjs';
import { parse, textOf, walk } from './lib/html.mjs';
import { isMainScript } from './lib/main.mjs';
import { bodyShapes, repeatedShape, titleShapes } from './lib/shapes.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const BLOCKS = new Set(['h1', 'h2', 'h3', 'h4', 'p', 'li', 'td', 'th', 'dt', 'dd', 'blockquote', 'figcaption', 'aside', 'title']);
const word = (source) => new RegExp(`(?<![\\p{L}\\d])(?:${source})(?![\\p{L}\\d])`, 'giu');

export async function loadLexicon(languages) {
  const names = languages ?? readdirSync(join(HERE, 'lexicon')).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
  const lists = await Promise.all(names.map((n) => import(`./lexicon/${n}.mjs`)));
  return lists.flatMap((l) => [...l.default.map(([s, why]) => [word(s), 'phrase', why]), ...l.basics.map(([s, why]) => [word(s), 'basic', `${why}. On a slide only if it passes knowledge/02-what-deserves-a-slide.md`])]);
}

const VISUAL = [
  [/linear-gradient\([^)]*(?:#(?:6366f1|8b5cf6|7c3aed|a855f7|4f46e5|667eea|764ba2|9333ea)|purple|violet|indigo)[^)]*/gi, 'purple-gradient', 'Purple to blue gradient: the default look of generated design'],
  [/background-clip:\s*text/gi, 'gradient-text', 'Gradient text'],
];
const EMOJI = /\p{Extended_Pictographic}(?!\uFE0E)/gu;
const NOT_EMOJI = new Set(['©', '®', '™', '↔', '▶', '◀', '✔']);

export function findSlop(text, lexicon, { html = false, lines = false } = {}) {
  const out = [];
  const add = (index, rule, message, excerpt) => out.push({ line: lineOf(text, index), level: 'warning', rule, message, excerpt: String(excerpt).replace(/\s+/g, ' ').trim().slice(0, 110) });
  const nodes = html ? [...walk(parse(text).root)] : [];
  const spans = html ? nodes.filter((n) => BLOCKS.has(n.name)).map((n) => [n.index, textOf(n).replace(/\s+/g, ' ').trim()]) : text.split('\n').reduce((all, l) => [...all, [all.at(-1) ? all.at(-1)[0] + all.at(-1)[1].length + 1 : 0, l]], []);
  for (const [index, copy] of spans) {
    for (const [pattern, rule, why] of lexicon) for (const m of copy.matchAll(pattern)) add(index, rule, why, m[0]);
    const emoji = [...copy.matchAll(EMOJI)].filter((m) => !NOT_EMOJI.has(m[0]));
    if (emoji.length) add(index, 'emoji', 'Emoji as icon or decoration', copy);
  }
  const prose = html ? nodes.filter((n) => ['p', 'li', 'td', 'dd', 'blockquote', 'figcaption'].includes(n.name)).map((n) => [n.index, textOf(n).replace(/\s+/g, ' ').trim()]) : lines ? spans : [];
  for (const [index, copy] of prose) for (const [rule, message, excerpt] of bodyShapes(copy)) add(index, rule, message, excerpt);
  const isTitle = (n) => n.name === 'h1' || n.name === 'h2';
  const titles = html ? nodes.filter(isTitle).map((n) => [n.index, textOf(n).replace(/\s+/g, ' ').trim()]) : lines ? spans.filter(([, t]) => t.trim()).map(([i, t]) => [i, t.trim()]) : [];
  for (const [index, title] of titles) for (const [rule, message] of titleShapes(title)) add(index, rule, message, title);
  const shapes = titles.map(([i, t]) => [i, t, repeatedShape(t)]).filter((x) => x[2]);
  for (const kind of new Set(shapes.map((x) => x[2]))) {
    const same = shapes.filter((x) => x[2] === kind);
    if (same.length >= 3) add(same[2][0], 'same-title', `${same.length} titles with the same shape (${kind})`, same[2][1]);
  }
  for (const [pattern, rule, message] of VISUAL) for (const m of text.matchAll(pattern)) add(m.index, rule, message, m[0]);
  return out;
}

if (isMainScript(import.meta.url)) {
  const { files, flags, values } = readArgs(process.argv.slice(2), ['lang']);
  if (!files.length) {
    console.error('Usage: node slop.mjs <files or folders> [--lang en,es] [--json]');
    process.exit(2);
  }
  const lexicon = await loadLexicon(values.lang?.split(','));
  const found = collect(files, new Set(['.html', '.htm', '.md', '.txt'])).flatMap((file) => findSlop(readFileSync(file, 'utf8').replace(/<script id="viewer">[\s\S]*?<\/script>/, ''), lexicon, { html: /\.html?$/i.test(file), lines: /\.txt$/i.test(file) }).map((f) => ({ file, ...f })));
  print(found, { json: flags.has('json'), title: 'Slop' });
  process.exit(found.length ? 1 : 0);
}
