#!/usr/bin/env node
// Puts many images side by side with their names, to look at them together: all the slides of a deck, several decks of
// one brand, or references. Local images only.
// Usage: node contact-sheet.mjs <images or folders> [--out contact-sheets] [--per 12] [--width 480] [--height 300]

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { collect } from './lib/files.mjs';
import { isMainScript } from './lib/main.mjs';
import { readArgs } from './lib/args.mjs';
import { withChrome } from './lib/chrome.mjs';

const GAP = 10;
const COLUMNS = 4;
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function groups(list, size) {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
}

export function sheetHtml(images, { width, height }) {
  const cells = images.map((file) => `<div style="width:${width}px;height:${height}px;flex:none;overflow:hidden;background:#fff"><p style="margin:0;padding:4px 6px;font:12px Arial;background:#222;color:#fff;white-space:nowrap;overflow:hidden">${escape(basename(file))}</p><img src="${escape(pathToFileURL(resolve(file)).href)}" width="${width}" style="display:block"></div>`);
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#778;display:flex;flex-wrap:wrap;gap:${GAP}px">${cells.join('')}`;
}

if (isMainScript(import.meta.url)) {
  const { files, values } = readArgs(process.argv.slice(2), ['out', 'per', 'width', 'height']);
  const images = collect(files, new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']));
  if (!images.length) {
    console.error('Usage: node contact-sheet.mjs <images or folders> [--out contact-sheets] [--per 12] [--width 480] [--height 300]');
    process.exit(2);
  }
  const options = { width: Number(values.width ?? 480), height: Number(values.height ?? 300) };
  const out = resolve(values.out ?? 'contact-sheets');
  mkdirSync(out, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'contact-sheet-'));
  try {
    await withChrome(async (chrome) => {
      for (const [i, group] of groups(images, Number(values.per ?? 12)).entries()) {
        const page = join(work, `sheet-${i}.html`);
        const target = join(out, `sheet-${String(i + 1).padStart(2, '0')}.png`);
        writeFileSync(page, sheetHtml(group, options));
        const columns = Math.min(COLUMNS, group.length);
        await chrome.image(page, target, [columns * (options.width + GAP) - GAP, Math.ceil(group.length / COLUMNS) * (options.height + GAP) - GAP]);
        console.log(`✓ ${target}  ${group.map((f) => basename(f)).join(' · ')}`);
      }
    });
  } finally {
    rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
