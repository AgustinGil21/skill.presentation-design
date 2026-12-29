#!/usr/bin/env node
// Checks a deck in two passes: the file (tokens, canvas, motion nobody asked for, things left open) and the drawing in
// Chrome (text that leaves the canvas or its box, small type, contrast, crowded slides, repeated layouts, images).
// It does not replace looking at every slide.
// Usage: node deck-lint.mjs deck.html [--live] [--final] [--static] [--json]
//   --live: somebody presents it (fewer words)   --final: nothing may be left open   --static: without Chrome

import { readFileSync } from 'node:fs';
import { readArgs } from './lib/args.mjs';
import { withChrome } from './lib/chrome.mjs';
import { contrast } from './contrast.mjs';
import { lineOf, print } from './lib/files.mjs';
import { FORMATS, readFormat } from './lib/formats.mjs';
import { isMainScript } from './lib/main.mjs';
import { canvasOf, measure, withPage } from './lib/page.mjs';

const WORDS = { live: 40, read: 120, paper: 260 };
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/gi;

export function lintSource(html, { final = false } = {}) {
  const out = [];
  const add = (index, level, rule, message, excerpt = '') => out.push({ line: lineOf(html, index), level, rule, message, excerpt: String(excerpt).replace(/\s+/g, ' ').trim().slice(0, 110) });
  const viewer = html.indexOf('<script id="viewer">');
  const text = (viewer < 0 ? html : html.slice(0, viewer)).replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  const canvas = canvasOf(html);
  const page = text.match(/@page\s*\{[^}]*size:\s*([^;}]+)/);
  if (!page || page[1].trim() !== canvas.written) add(page?.index ?? 0, 'error', 'page-size', `@page must have the size of the canvas (${canvas.written}), or the PDF is cut`);

  const tokens = text.match(/<style id="tokens">[\s\S]*?<\/style>/);
  const outside = tokens ? text.replace(tokens[0], (c) => c.replace(/[^\n]/g, ' ')) : text;
  if (!tokens) add(0, 'error', 'tokens', 'There is no <style id="tokens">');
  for (const m of outside.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"|\s(?:fill|stroke|stop-color)="([^"]*)"/g)) for (const c of (m[1] ?? m[2] ?? m[3]).matchAll(COLOR)) add(m.index + m[0].indexOf(c[0]), 'warning', 'raw-color', 'Color written by hand: give it a role in the tokens', c[0]);
  const styles = [...outside.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"/g)];
  for (const m of styles) {
    const css = m[1] ?? m[2];
    const at = m.index + m[0].indexOf(css);
    for (const d of css.matchAll(/(?:^|[;{\s])((?:border-radius|font-size|font-family)\s*:\s*)([^;}]+)/g)) if (!/var\(|inherit|^0$|50%|100%/.test(d[2].trim())) add(at + d.index, 'warning', 'raw-value', 'Value that the tokens should hold', d[1] + d[2]);
    for (const d of css.matchAll(/border-(?:left|right|inline-start|inline-end)\s*:\s*(?:var\([^)]*\)|[2-9]px|\d{2}px)\s+solid/g)) add(at + d.index, 'warning', 'side-stripe', 'Line on one side: allowed between columns, never as a colored stripe on a card or a quote', d[0]);
    if (/background-clip:\s*text/.test(css)) add(at + css.search(/background-clip/), 'warning', 'gradient-text', 'Gradient text: generic, and lost in PowerPoint');
    if (!/<html[^>]*data-motion="on"/.test(html)) for (const d of css.matchAll(/(?:^|[;{\s])(?:animation(?:-name)?|transition)\s*:\s*(?!none)[^;}]+|@keyframes\s+\S+/g)) add(at + d.index, 'error', 'motion', 'Motion that nobody asked for. If the person did ask, mark <html data-motion="on">', d[0]);
    for (const d of css.matchAll(/(?:backdrop-filter|mix-blend-mode|filter)\s*:\s*(?!none)[^;}]+/g)) add(at + d.index, 'warning', 'export', 'May become a picture, or be lost, in PDF and PowerPoint: look at the export', d[0]);
  }
  for (const m of text.matchAll(/(?:src|href)="(https?:)?\/\/[^"]+"|url\(["']?https?:[^)]+\)|@import[^;]+/g)) if (!/^href/.test(m[0]) || /<link[^>]*$/.test(text.slice(Math.max(0, m.index - 200), m.index))) add(m.index, 'warning', 'network', 'Needs the network to be seen: keep the file beside the deck, with its licence', m[0]);
  for (const m of text.matchAll(/\[data:[^\]]*\]/g)) add(m.index, final ? 'error' : 'warning', 'missing-data', 'Data that somebody still has to give', m[0]);
  for (const m of text.matchAll(/data-request="([^"]+)"/g)) add(m.index, final ? 'error' : 'warning', 'request', 'The person asked for a change here: apply it and remove the attribute', m[1]);
  const ids = [...text.matchAll(/<section[^>]*class="slide[^>]*>/g)].map((m) => [m.index, m[0].match(/\sid="([^"]+)"/)?.[1]]);
  ids.forEach(([index, id], i) => {
    if (!id) add(index, 'error', 'slide-id', 'Slide without id: nobody can point to it');
    else if (ids.findIndex((x) => x[1] === id) !== i) add(index, 'error', 'slide-id', `Repeated id: ${id}`);
    else if (/^(?:slide|s)-?\d+$/.test(id)) add(index, 'warning', 'slide-id', `Name it by its idea, not by its number (${id}): numbers change when slides move`);
  });
  return out;
}

// Runs inside the page.
const PROBE = `() => [...document.querySelectorAll('.slide')].map((slide) => {
  slide.scrollIntoView({ block: 'start', behavior: 'instant' });
  const box = slide.getBoundingClientRect();
  const paints = (el) => el.matches('img, video, canvas') || !/^(?:rgba\\(0, 0, 0, 0\\)|transparent)$/.test(getComputedStyle(el).backgroundColor) || getComputedStyle(el).backgroundImage !== 'none';
  // Something painted over the beginning or the end of a line.
  const covered = (el, range) => [...range.getClientRects()].some((r) => [r.left + 2, r.right - 2].some((x) => { const top = document.elementFromPoint(x, (r.top + r.bottom) / 2); return top && top !== el && !top.contains(el) && !el.contains(top) && paints(top); }));
  const seen = (el) => !el.closest('.notes') && getComputedStyle(el).visibility !== 'hidden' && el.getClientRects().length;
  const name = (el) => (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 80);
  const texts = [];
  for (const el of slide.querySelectorAll('*')) {
    const direct = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!direct.length || !seen(el) || el.closest('[aria-hidden="true"]')) continue;
    const range = document.createRange(); range.setStartBefore(direct[0]); range.setEndAfter(direct.at(-1));
    const r = range.getBoundingClientRect(); const s = getComputedStyle(el);
    let back = el, color = null;
    while (back) { const b = getComputedStyle(back); if (b.backgroundImage !== 'none') break; if (b.backgroundColor !== 'rgba(0, 0, 0, 0)') { color = b.backgroundColor; break; } if (back === slide) break; back = back.parentElement; }
    const inSvg = !!el.closest('svg');
    const scale = inSvg && el.getScreenCTM ? el.getScreenCTM().a : 1;
    texts.push({ text: name(el), covered: covered(el, range), size: parseFloat(s.fontSize) * scale, weight: Number(s.fontWeight), color: inSvg ? s.fill : s.color, back: color, note: !!el.closest('.source, .slide-number, [data-note]'), out: Math.round(Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom)), lines: Math.round(r.height / (parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2)), align: s.textAlign });
  }
  const clipped = [...slide.querySelectorAll('*')].filter((el) => seen(el) && el !== slide && !el.closest('svg') && getComputedStyle(el).overflow !== 'visible' && el.textContent.trim() && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2)).map(name);
  const blocks = [...slide.querySelectorAll(':scope > *:not(.notes)')].filter(seen).map((el) => { const r = el.getBoundingClientRect(); return [(r.left - box.left) / box.width, (r.top - box.top) / box.height, r.width / box.width, r.height / box.height].map((v) => Math.round(v * 10)).join(',') + ':' + (el.querySelector('img,svg,table') || el.matches('img,svg,table') ? 'v' : 't'); });
  const words = texts.filter((t) => !t.note).map((t) => t.text).length ? [...slide.children].filter((c) => !c.matches('.notes')).map((c) => c.innerText || '').join(' ').split(/\\s+/).filter(Boolean).length : 0;
  return { id: slide.id, title: name(slide.querySelector('h1,h2') || document.createElement('i')), headings: slide.querySelectorAll('h1,h2').length, texts, clipped, words, skeleton: blocks.join(' '), notes: (slide.querySelector('.notes')?.textContent || '').trim().length, broken: [...slide.querySelectorAll('img')].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')), noAlt: slide.querySelectorAll('img:not([alt]), svg:not([aria-hidden="true"]):not([aria-label]):not([aria-labelledby])').length };
})`;

// Null when the color is written in a space that contrast.mjs does not read.
function ratioOf(text, background) {
  try {
    return contrast(text, background).ratio;
  } catch {
    return null;
  }
}

export function judge(slides, { min, live = false, paper = false }) {
  const out = [];
  const add = (slide, level, rule, message, excerpt = '') => out.push({ line: 0, level, rule, message: `#${slide.id}: ${message}`, excerpt });
  const limit = paper ? WORDS.paper : live ? WORDS.live : WORDS.read;
  const sizes = new Set();
  slides.forEach((s, i) => {
    for (const t of s.texts) {
      sizes.add(Math.round(t.size));
      if (t.out > 2) add(s, 'error', 'overflow', `text leaves the canvas by ${t.out}px`, t.text);
      if (t.covered) add(s, 'error', 'covered', 'something is drawn over this text', t.text);
      const least = t.note ? min.note : min.text;
      if (t.size < least - 0.5) add(s, t.size < min.note - 0.5 ? 'error' : 'warning', 'small-type', `${Math.round(t.size)}px, the least here is ${least}px${t.note ? '' : ` (${min.note}px only for sources, with class "source" or data-note)`}`, t.text);
      if (t.back) {
        const ratio = ratioOf(t.color, t.back);
        const need = t.size >= min.text * 1.3 ? 3 : 4.5;
        if (ratio !== null && ratio < need) add(s, 'error', 'contrast', `${ratio.toFixed(1)}:1, needs ${need}:1`, t.text);
      }
      if (t.align === 'center' && t.lines > 3 && t.text.length > 70) add(s, 'warning', 'centered-text', 'long centered text: hard to follow', t.text);
    }
    for (const c of s.clipped) add(s, 'error', 'clipped', 'text cut by its own box', c);
    for (const b of s.broken) add(s, 'error', 'image', `image not found: ${b}`);
    if (s.noAlt) add(s, 'warning', 'alt', `${s.noAlt} picture(s) without alt or aria-label (alt="" when they only decorate)`);
    if (!s.headings) add(s, 'warning', 'heading', 'no h1 or h2: without a title it has no name in the outline, the PDF or PowerPoint');
    if (s.words > limit) add(s, 'warning', 'words', `${s.words} words; more than ${limit} is a page, not a slide${live ? ': move them to the notes' : ''}`);
    if (live && !s.notes) add(s, 'warning', 'notes', 'no notes for whoever presents');
    if (s.title && s.title.split(' ').length <= 2 && i > 0 && i < slides.length - 1) add(s, 'warning', 'topic-title', 'the title names a topic; say what the audience must conclude', s.title);
  });
  for (let i = 2; i < slides.length; i++) if (slides[i].skeleton && slides[i].skeleton === slides[i - 1].skeleton && slides[i].skeleton === slides[i - 2].skeleton) add(slides[i], 'warning', 'same-layout', 'third slide in a row with the same composition');
  if (sizes.size > 8) out.push({ line: 0, level: 'warning', rule: 'sizes', message: `${sizes.size} type sizes in the deck: ${[...sizes].sort((a, b) => a - b).join(', ')}` });
  return out;
}

const minimum = ({ w, h, unit }) => Object.values(FORMATS).find((f) => f.px[0] === w && f.px[1] === h && f.unit === unit)?.min ?? readFormat(unit === 'px' ? `${w}x${h}` : `${(w / 96).toFixed(3)}x${(h / 96).toFixed(3)}in`).min;

if (isMainScript(import.meta.url)) {
  const { files, flags } = readArgs(process.argv.slice(2));
  if (files.length !== 1) {
    console.error('Usage: node deck-lint.mjs deck.html [--live] [--final] [--static] [--json]');
    process.exit(2);
  }
  const findings = lintSource(readFileSync(files[0], 'utf8'), { final: flags.has('final') });
  let drawn = false;
  if (!flags.has('static')) {
    try {
      const slides = await withPage(files[0], (page) => withChrome((chrome) => measure(chrome, page, page.canvas, PROBE)));
      const canvas = canvasOf(readFileSync(files[0], 'utf8'));
      findings.push(...judge(slides, { min: minimum(canvas), live: flags.has('live'), paper: canvas.unit !== 'px' }));
      drawn = true;
    } catch (error) {
      console.error(`The drawing was not checked: ${error.message}`);
    }
  }
  print(findings.map((f) => ({ file: files[0], ...f })), { json: flags.has('json'), title: `Deck${drawn ? '' : ' (file only)'}` });
  process.exit(findings.some((f) => f.level === 'error') ? 1 : 0);
}
