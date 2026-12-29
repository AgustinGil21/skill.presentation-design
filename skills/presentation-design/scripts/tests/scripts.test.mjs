// Behavior of the tools: each rule has a case that must be caught and one that must not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

import { judge, lintSource } from '../deck-lint.mjs';
import { pagesIn } from '../export.mjs';
import { checkDeck, checkLedger, numbersIn, readLedger } from '../facts-check.mjs';
import { checkBrand, checkBrief } from '../gate-check.mjs';
import { formatCss, readFormat } from '../lib/formats.mjs';
import { canvasOf } from '../lib/page.mjs';
import { cropHeight } from '../lib/png.mjs';
import { buildPptx, hex } from '../lib/pptx.mjs';
import { crc32, zip } from '../lib/zip.mjs';
import { build, reformat } from '../new-deck.mjs';
import { deadLinks, personalPaths } from '../repo-check.mjs';
import { findSlop, loadLexicon } from '../slop.mjs';

const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'templates');
const rules = (list) => list.map((f) => f.rule);
const deck = (slides, extra = '') => build({ format: readFormat('wide') }).replace(/<main class="deck">[\s\S]*?<\/main>/, `<main class="deck">${slides}</main>`).replace('<style id="slides">', `<style id="slides">${extra}`);
const slide = (inside, attrs = 'id="one-idea"') => `<section class="slide" ${attrs}>${inside}</section>`;
const LEDGER = `| ID | Claim | Source | Date | Status | Why |
| --- | --- | --- | --- | --- | --- |
| F1 | 1.250 orders in 2 days | orders.csv | 2026-03 | verified | They wait 9 days today |
| F2 | Leader of the market | memory | | verified | |
| F3 | 40 % less | Ana, operations | 2026-05 | pending | It is their main cost |`;

test('formats: names, sizes, units and nonsense', () => {
  assert.deepEqual(readFormat('story').px, [1080, 1920]);
  assert.deepEqual(readFormat('letter').px, [816, 1056]);
  assert.deepEqual(readFormat('210x210mm').px, [794, 794]);
  assert.equal(readFormat('big'), null);
  assert.match(formatCss(readFormat('a4')), /size: 210mm 297mm/);
});

test('a new deck keeps its canvas and passes the file checks', () => {
  for (const name of ['wide', 'story', 'letter']) {
    const html = build({ format: readFormat(name), lang: 'es' });
    assert.deepEqual([canvasOf(html).w, canvasOf(html).h], readFormat(name).px);
    assert.doesNotMatch(html, /\{\{/);
    assert.deepEqual(rules(lintSource(html)), ['missing-data']);
  }
  assert.equal(canvasOf(reformat(build({ format: readFormat('wide') }), readFormat('square'))).h, 1080);
});

test('facts: numbers ignore separators and names with digits', () => {
  assert.deepEqual(numbersIn('1.250 orders, 1,250 orders and 3,5 %'), ['1250', '1250', '35']);
  assert.deepEqual(numbersIn('B2B, H1 and AgustinGil21'), []);
});

test('facts: a loose number, a loose quote, another number and an unknown fact are errors', () => {
  const facts = readLedger(LEDGER);
  const check = (html) => rules(checkDeck(deck(html), facts).findings);
  assert.deepEqual(check(slide('<h2 data-fact="F1">1250 orders in 2 days</h2>')), []);
  assert.ok(check(slide('<h2 data-fact="F1">1250 orders in 1 day</h2>')).includes('other-number'));
  assert.ok(check(slide('<h2 data-fact="F1">Two days</h2><p>98 % happy</p>')).includes('loose-number'));
  assert.ok(check(slide('<h2 data-fact="F1">Two days</h2><blockquote><p>We love it</p></blockquote>')).includes('loose-quote'));
  assert.ok(check(slide('<h2 data-fact="F9">Two days</h2>')).includes('unknown-fact'));
  assert.ok(check(slide('<h2>The fastest</h2>')).includes('claim'));
  assert.deepEqual(check(slide('<h1>Where is my order?</h1><p data-nofact="date">12 May 2026</p>', 'id="cover" data-claim="none"')), []);
});

test('facts: memory is not a source, and pending stops a final deck', () => {
  const facts = readLedger(LEDGER);
  assert.deepEqual(rules(checkLedger(facts, { used: new Set(['F1']) })), ['no-source', 'no-date']);
  assert.ok(rules(checkLedger(facts, { used: new Set(['F2']) })).includes('no-reason'));
  const level = (final) => checkLedger(facts, { used: new Set(['F3']), final }).find((f) => f.rule === 'pending').level;
  assert.deepEqual([level(false), level(true)], ['warning', 'error']);
});

test('lint: values outside tokens, side stripes and motion nobody asked for', () => {
  const css = (text) => rules(lintSource(deck(slide('<h2>Orders arrive in two days</h2>'), text)));
  assert.deepEqual(css('.a { color: var(--color-accent); border-radius: var(--radius); }'), []);
  assert.ok(css('.a { color: #ff0000; }').includes('raw-color'));
  assert.ok(css('.a { font-size: 40px; }').includes('raw-value'));
  assert.ok(css('.a { border-left: 6px solid var(--color-accent); }').includes('side-stripe'));
  assert.ok(css('.a { transition: opacity 1s; }').includes('motion'));
  const asked = deck(slide('<h2>Orders arrive in two days</h2>'), '.a { transition: opacity 1s; }').replace('<html ', '<html data-motion="on" ');
  assert.ok(!rules(lintSource(asked)).includes('motion'));
});

test('lint: requests, repeated ids and ids that are numbers', () => {
  const found = rules(lintSource(deck(slide('<h2>A</h2>', 'id="slide-2" data-request="Shorter"') + slide('<h2>B</h2>', 'id="b"') + slide('<h2>C</h2>', 'id="b"'))));
  assert.deepEqual(found.sort(), ['request', 'slide-id', 'slide-id']);
});

test('judge: overflow, small type, contrast, crowding, sameness', () => {
  const text = { text: 'Orders arrive in two days', size: 48, color: 'rgb(20, 20, 20)', back: 'rgb(255, 255, 255)', out: 0, lines: 1, align: 'start', note: false };
  const one = (over = {}, t = {}) => ({ id: 'x', title: 'Orders arrive in two days', headings: 1, texts: [{ ...text, ...t }], clipped: [], words: 12, skeleton: '0,0,1,1:t', notes: 40, broken: [], noAlt: 0, ...over });
  const min = readFormat('wide').min;
  const check = (s, options) => rules(judge([].concat(s), { min, ...options }));
  assert.deepEqual(check(one()), []);
  assert.ok(check(one({}, { out: 30 })).includes('overflow'));
  assert.ok(check(one({}, { covered: true })).includes('covered'));
  assert.ok(check(one({}, { size: 20 })).includes('small-type'));
  assert.deepEqual(check(one({}, { size: 24, note: true })), []);
  assert.ok(check(one({}, { color: 'rgb(200, 200, 200)' })).includes('contrast'));
  assert.ok(check(one({ words: 80 }), { live: true }).includes('words'));
  assert.ok(!check(one({ words: 80 })).includes('words'));
  assert.ok(check([one(), one(), one()]).includes('same-layout'));
});

test('slop: hollow phrases and basics, not concrete sentences', async () => {
  const es = await loadLexicon(['es']);
  assert.deepEqual(rules(findSlop('Una plataforma intuitiva\nEl futuro de los pagos', es)), ['basic', 'phrase']);
  assert.deepEqual(findSlop('Cobrás en 2 días en lugar de 14', es), []);
  const en = await loadLexicon(['en']);
  assert.ok(rules(findSlop('<h2>Fast. Simple. Safe.</h2><h2>Clear. Open. Yours.</h2><h2>Now. Here. Free.</h2>', en, { html: true })).includes('same-title'));
});

test('slop: sentences shaped like slogans, not sentences that people say', async () => {
  const es = await loadLexicon(['es']);
  const check = (text) => rules(findSlop(text, es, { lines: true }));
  assert.deepEqual(check('Las conversaciones del club, adentro del club.'), ['echo']);
  assert.deepEqual(check('Cada lesión, desde el primer día hasta el alta.'), ['range']);
  assert.ok(check('El jugador responde «Asistiré». El cuerpo técnico ve quién va, quién no y quién falta responder.').includes('triad'));
  assert.deepEqual(check('Grupos y mensajes directos, ordenados en carpetas.'), ['cadence']);
  assert.deepEqual(check('Todo tu restaurante. Una sola plataforma.'), ['beats']);
  assert.deepEqual(check('Encuentra errores. No reemplaza la prueba.'), ['contrast']);
  const said = ['Escribile al plantel sin salir de la app', 'Los jugadores avisan si van y vos ves quién falta contestar', 'Si tenés uno de estos bancos, ya lo usás', 'Abierto de lunes a viernes, de 9 a 18'];
  for (const sentence of said) assert.deepEqual(check(sentence), [], sentence);
});

test('gate: the brand sheet asks for real sentences', () => {
  const sheet = (rows) => `## In their own words\n\n| Sentence | Whose, and where |\n| --- | --- |\n${rows}\n`;
  const voice = (rows) => rules(checkBrand(sheet(rows))).includes('voice');
  assert.ok(voice('| | |'));
  assert.ok(voice('| No me contesta nadie | un entrenador, chat |'));
  assert.ok(!voice('| a la tarde aviso | x, chat |\n| faltan tres | y, chat |\n| no me anda | z, soporte |'));
  assert.ok(!voice('| none | proyecto nuevo, sin usuarios |'));
});

test('gate: the empty templates do not pass, and motion needs an answer', () => {
  assert.ok(checkBrand(readFileSync(join(TEMPLATES, 'deck-brand.md'), 'utf8')).length > 5);
  const brief = readFileSync(join(TEMPLATES, 'deck-brief.md'), 'utf8');
  assert.ok(rules(checkBrief(brief)).includes('references'));
  assert.ok(rules(checkBrief(brief.replace('| Animations | No | |', '| Animations | Yes | assumed, because it is modern |'))).includes('motion'));
  assert.ok(rules(checkBrief(brief.replace('| Format | | |', '| Format | huge | answered |'))).includes('format'));
});

test('export: colors, zip, cropped images and the parts of a PowerPoint', () => {
  assert.deepEqual(hex('rgba(27, 74, 54, 0.5)'), { rgb: '1B4A36', alpha: 0.5 });
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
  assert.equal(zip([['a.txt', 'a']]).readUInt32LE(0), 0x04034b50);
  assert.equal(pagesIn(Buffer.from('/Type /Pages /Type /Page /Type/Page')), 2);
  const chunk = (type, data) => {
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(data.length);
    return Buffer.concat([size, Buffer.from(type), data, sum]);
  };
  const header = Buffer.from([0, 0, 0, 1, 0, 0, 0, 3, 8, 2, 0, 0, 0]);
  const png = Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.alloc(12))), chunk('IEND', Buffer.alloc(0))]);
  assert.equal(cropHeight(png, 2).readUInt32BE(20), 2);
  const box = { x: 0, y: 0, w: 100, h: 20, lines: 1, size: 20, leading: 20, align: 'start', paragraphs: [[{ text: 'A & B', size: 20, weight: 700, color: 'rgb(0,0,0)', font: 'Arial' }]] };
  const file = buildPptx({ slides: [{ title: 'A', notes: 'n', describe: '', boxes: [box], image: png }], canvas: { w: 1920, h: 1080, unit: 'px' }, title: 'T' });
  for (const part of ['[Content_Types].xml', 'ppt/presentation.xml', 'ppt/slides/slide1.xml', 'ppt/notesSlides/notesSlide1.xml']) assert.ok(file.includes(part));
});

test('repository: dead links and personal paths', () => {
  assert.equal(deadLinks('/r/a.md', 'See [x](b.md) and `c/none.md`', () => false).length, 2);
  assert.equal(personalPaths('in /Users/somebody/file').length, 1);
});
