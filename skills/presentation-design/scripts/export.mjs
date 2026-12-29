#!/usr/bin/env node
// Turns the deck into other files. The HTML stays the original: change it there and export again.
// Usage: node export.mjs deck.html --to pdf,png,pptx [--out folder] [--scale 2] [--slides cover,price]
//   pdf   one page per slide, at the size of the canvas, with text that can be selected
//   png   one picture per slide (posts, stories, previews)
//   pptx  picture of the drawing with the text on top as editable boxes, and the notes

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { readArgs } from './lib/args.mjs';
import { withChrome } from './lib/chrome.mjs';
import { isMainScript } from './lib/main.mjs';
import { measure, onlySlide, withPage } from './lib/page.mjs';
import { buildPptx, hex } from './lib/pptx.mjs';

const LIST = `() => [...document.querySelectorAll('.slide')].map((s) => s.id)`;

// Marks each block that has text of its own and describes it as a text box. SVG text stays in the drawing.
const MARK = `(slide) => {
  const box = slide.getBoundingClientRect(); const boxes = [];
  const inline = (el) => /^inline/.test(getComputedStyle(el).display) && getComputedStyle(el).display !== 'inline-flex' && getComputedStyle(el).display !== 'inline-grid';
  const ownText = (el) => { for (const n of el.childNodes) { if (n.nodeType === 3 && n.textContent.trim()) return true; if (n.nodeType === 1 && inline(n) && !n.matches('svg,img') && ownText(n)) return true; } return false; };
  const visit = (el) => {
    if (el.matches('.notes, svg, img, .slide-number, [data-as-picture]') || getComputedStyle(el).visibility === 'hidden' || !el.getClientRects().length) return;
    if (!ownText(el)) { for (const c of el.children) visit(c); return; }
    const s = getComputedStyle(el); const paragraphs = [[]]; const later = [];
    const run = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) {
          const c = getComputedStyle(n.parentElement); let text = c.whiteSpace.startsWith('pre') ? n.textContent : n.textContent.replace(/\\s+/g, ' ');
          if (c.textTransform === 'uppercase') text = text.toUpperCase(); else if (c.textTransform === 'lowercase') text = text.toLowerCase();
          const now = paragraphs.at(-1); if (!now.length || now.at(-1).text.endsWith(' ')) text = text.replace(/^ /, '');
          if (text) now.push({ text, size: parseFloat(c.fontSize), weight: Number(c.fontWeight), italic: c.fontStyle !== 'normal', underline: c.textDecorationLine.includes('underline'), strike: c.textDecorationLine.includes('line-through'), color: c.color, spacing: parseFloat(c.letterSpacing) || 0, font: c.fontFamily.split(',')[0].replace(/["']/g, '').trim() });
        } else if (n.nodeType === 1) {
          if (n.tagName === 'BR') paragraphs.push([]);
          else if (n.matches('svg, img')) continue;
          else if (inline(n)) run(n);
          else later.push(n);
        }
      }
    };
    run(el);
    const kept = paragraphs.filter((p) => p.some((r) => r.text.trim()));
    if (kept.length) {
      const r = document.createRange(); r.selectNodeContents(el);
      if (later.length) r.setEndBefore(later[0]);
      const t = r.getBoundingClientRect(); const px = (v) => parseFloat(v) || 0;
      const leading = parseFloat(s.lineHeight) || px(s.fontSize) * 1.2;
      const lines = Math.max(1, Math.round(t.height / leading)); const mid = (t.top + t.bottom) / 2; const h = lines * leading;
      const item = s.display === 'list-item' && s.listStyleType !== 'none';
      boxes.push({ x: t.left - box.left, y: mid - h / 2 - box.top, w: t.width, h, lines: lines - paragraphs.length + 1, size: px(s.fontSize), leading, align: s.textAlign, rtl: s.direction === 'rtl', title: el.matches('h1, h2') && !boxes.some((b) => b.title), bullet: item ? (s.listStyleType === 'decimal' ? 'number' : 'dot') : null, order: item ? [...el.parentElement.children].indexOf(el) + 1 : 0, paragraphs: kept });
      el.setAttribute('data-as-text', '');
    }
    for (const c of later) visit(c);
  };
  for (const c of slide.children) visit(c);
  return boxes;
}`;
const TEXT = `() => { const root = getComputedStyle(document.documentElement); const paint = (name) => { const i = document.createElement('i'); i.style.color = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
  return { title: document.title, lang: document.documentElement.lang, fonts: ['--font-display', '--font-text'].map((n) => (root.getPropertyValue(n).split(',')[0] || 'Arial').replace(/["']/g, '').trim()), colors: ['--color-bg', '--color-text', '--color-accent', '--color-surface', '--color-muted'].map(paint),
  slides: [...document.querySelectorAll('.slide')].map((s) => ({ id: s.id, notes: (s.querySelector(':scope > .notes')?.innerText || s.querySelector(':scope > .notes')?.textContent || '').trim().replace(/[ \\t]*\\n[ \\t]*/g, '\\n'), describe: [...s.querySelectorAll('img[alt], svg[aria-label]')].map((i) => i.getAttribute('alt') || i.getAttribute('aria-label')).filter(Boolean).join('. '), boxes: (${MARK})(s) })) }; }`;

export const pagesIn = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length;

export async function exportDeck(file, { to, out = dirname(file), scale = 2, slides: wanted = null }) {
  const name = basename(file).replace(/\.html?$/i, '');
  const done = [];
  mkdirSync(out, { recursive: true });
  await withPage(file, (page) => withChrome(async (chrome) => {
    const { canvas } = page;
    const size = [canvas.w, canvas.h];
    const ids = await measure(chrome, page, canvas, LIST);
    const chosen = ids.map((id, i) => ({ id, n: i + 1 })).filter((s) => !wanted || wanted.includes(s.id));
    if (!chosen.length) throw new Error(`No slide with that id. There are: ${ids.join(', ')}`);

    if (to.includes('pdf')) {
      const target = resolve(out, `${name}.pdf`);
      const drop = wanted ? `.slide:not(${chosen.map((s) => `#${CSS_escape(s.id)}`).join(', ')}) { display: none; }` : '';
      await chrome.pdf(page.write({ css: `${drop} .slide * { animation: none !important; transition: none !important; }` }), target);
      const pages = pagesIn(readFileSync(target));
      done.push({ path: target, note: `${pages} pages`, warning: pages === chosen.length ? '' : `there are ${chosen.length} slides: something overflows or the page size is wrong` });
    }
    if (to.includes('png')) {
      for (const s of chosen) {
        const target = resolve(out, `${name}-${String(s.n).padStart(2, '0')}-${s.id}.png`);
        await chrome.image(page.write({ css: onlySlide(s.n) }), target, size, scale);
        done.push({ path: target, note: `${canvas.w * scale}×${canvas.h * scale}` });
      }
    }
    if (to.includes('pptx')) {
      const work = mkdtempSync(join(tmpdir(), 'deck-pptx-'));
      try {
        const info = await measure(chrome, page, canvas, TEXT);
        const kept = info.slides.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => chosen.some((c) => c.id === s.id));
        for (const s of kept) {
          const target = join(work, `${s.n}.png`);
          await chrome.image(page.write({ css: `${onlySlide(s.n)} [data-as-text] { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; } [data-as-text]::marker { color: transparent; }`, script: `document.fonts.ready.then(() => document.querySelectorAll('.slide').forEach(${MARK}));` }), target, size, scale);
          s.image = readFileSync(target);
        }
        const target = resolve(out, `${name}.pptx`);
        writeFileSync(target, buildPptx({ slides: kept, canvas, title: info.title, lang: info.lang, fonts: info.fonts, colors: info.colors.map((c) => hex(c).rgb) }));
        done.push({ path: target, note: `${kept.length} slides; needs these fonts installed: ${[...new Set(kept.flatMap((s) => s.boxes.flatMap((b) => b.paragraphs.flat().map((r) => r.font))))].join(', ')}` });
      } finally {
        rmSync(work, { recursive: true, force: true });
      }
    }
  }));
  return done;
}
const CSS_escape = (id) => id.replace(/[^\w-]/g, (c) => `\\${c}`);

if (isMainScript(import.meta.url)) {
  const { files, values } = readArgs(process.argv.slice(2), ['to', 'out', 'scale', 'slides']);
  const to = (values.to ?? '').split(',').filter(Boolean);
  if (files.length !== 1 || !to.length || to.some((k) => !['pdf', 'png', 'pptx'].includes(k))) {
    console.error('Usage: node export.mjs deck.html --to pdf,png,pptx [--out folder] [--scale 2] [--slides cover,price]');
    process.exit(2);
  }
  try {
    const done = await exportDeck(files[0], { to, out: values.out, scale: Number(values.scale ?? 2), slides: values.slides?.split(',') ?? null });
    for (const f of done) console.log(`✓ ${f.path}  (${f.note})${f.warning ? `  ✗ ${f.warning}` : ''}`);
    process.exitCode = done.some((f) => f.warning) ? 1 : 0;
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
  }
}
