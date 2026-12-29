#!/usr/bin/env node
// Is the research done? Reads DECK-BRAND.md and DECK-BRIEF.md in a folder and says what is empty, what has no source
// and which questions nobody answered. It finds gaps, not lies: a false source has to be noticed by a person.
// Usage: node gate-check.mjs [folder] [--json]     (exit 1 while something is missing)

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readArgs } from './lib/args.mjs';
import { print } from './lib/files.mjs';
import { readFormat } from './lib/formats.mjs';
import { isMainScript } from './lib/main.mjs';

const EMPTY = /^(?:|[-—…?]+|tbd|todo|<[^>]*>|\[data:.*\])$/i;
const NO_SOURCE = /^(?:|[-—…?]+|memory|model|general knowledge|common knowledge|obvious|assumed)$/i;
const HOW = /^(?:answered|assumed)\b/i;

const plain = (cell) => cell.replace(/[*`]/g, '').trim();
export function rowsOf(markdown, heading) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => new RegExp(`^##+ ${heading}`, 'i').test(l));
  if (start < 0) return null;
  const rows = [];
  for (let i = start + 1; i < lines.length && !/^## /.test(lines[i]); i++) {
    const cells = lines[i].split('|').slice(1, -1).map(plain);
    if (cells.length > 1 && !cells.every((c) => /^:?-+:?$/.test(c))) rows.push({ line: i + 1, cells });
  }
  return rows.slice(1);
}

const BRAND = { Identity: { columns: 3, needs: ['Logo', 'Colors', 'Type', 'Pictures', 'Voice'] }, Constants: { columns: 2, needs: [] } };
const ANSWERS = ['Format', 'Time', 'Live or read', 'Depth', 'Language and form of address', 'Tone', 'Alignment', 'Animations', 'Files to deliver'];

function table(file, markdown, heading, { columns, needs }, add) {
  const rows = rowsOf(markdown, heading);
  if (!rows) return add(1, 'section', `Missing: ## ${heading}`);
  for (const name of needs) {
    const row = rows.find((r) => r.cells[0].toLowerCase().startsWith(name.toLowerCase()));
    if (!row) add(1, 'row', `${heading}: missing ${name}`);
  }
  for (const r of rows) {
    if (EMPTY.test(r.cells[1] ?? '')) add(r.line, 'empty', `${heading}, ${r.cells[0]}: empty`);
    else if (columns === 3 && NO_SOURCE.test(r.cells[2] ?? '')) add(r.line, 'no-source', `${heading}, ${r.cells[0]}: where does it come from?`);
  }
  return rows;
}

export function checkBrand(markdown) {
  const out = [];
  const add = (line, rule, message) => out.push({ line, level: 'error', rule, message });
  for (const [heading, rule] of Object.entries(BRAND)) table('', markdown, heading, rule, add);
  const said = (rowsOf(markdown, 'In their own words') ?? []).filter((r) => !EMPTY.test(r.cells[0]) && !NO_SOURCE.test(r.cells[1] ?? ''));
  if (!said.some((r) => /^none\b/i.test(r.cells[0])) && said.length < 3) add(1, 'voice', `In their own words: ${said.length} real sentences with their source, at least 3 (or "none" and why). See knowledge/13-how-people-say-it.md`);
  return out;
}

export function checkBrief(markdown) {
  const out = [];
  const add = (line, rule, message, level = 'error') => out.push({ line, level, rule, message });
  table('', markdown, 'Occasion', { columns: 3, needs: ['Audience', 'What they know', 'What they doubt', 'What they must decide'] }, add);
  const answers = table('', markdown, 'Answers', { columns: 2, needs: ANSWERS }, add) ?? [];
  for (const r of answers) if (!HOW.test(r.cells[2] ?? '')) add(r.line, 'answer', `Answers, ${r.cells[0]}: say "answered" or "assumed, because…"`);
  const by = (name) => answers.find((r) => r.cells[0].toLowerCase().startsWith(name))?.cells;
  const format = by('format');
  if (format && !EMPTY.test(format[1]) && !readFormat(format[1].split(/[\s,(]/)[0])) add(1, 'format', `Unknown canvas "${format[1]}": see node scripts/new-deck.mjs --formats`);
  const motion = by('animations');
  if (motion && /^yes/i.test(motion[1]) && !/^answered/i.test(motion[2] ?? '')) add(1, 'motion', 'Animations only when the person asked for them');
  const references = rowsOf(markdown, 'References') ?? [];
  const opened = references.filter((r) => /https?:\/\/|\.(?:pdf|pptx|png|html)\b|knowledge\//i.test(r.cells.join(' ')) && !EMPTY.test(r.cells.at(-1)));
  if (opened.length < 3) add(1, 'references', `${opened.length} references with a link or a file and what they teach: at least 3`);
  const story = rowsOf(markdown, 'Storyline');
  if (!story?.length) add(1, 'storyline', 'There is no storyline: titles first, slides later');
  for (const r of story ?? []) if (r.cells.length < 4 || EMPTY.test(r.cells[1]) || EMPTY.test(r.cells[2])) add(r.line, 'storyline', `Slide ${r.cells[0]}: needs its title and why it is there`);
  const approved = markdown.match(/^Storyline approved:\s*(.*)$/im);
  if (!approved || EMPTY.test(approved[1])) add(1, 'approval', 'Write "Storyline approved: …" with who and when, or "assumed" when nobody could answer');
  return out;
}

if (isMainScript(import.meta.url)) {
  const { files, flags } = readArgs(process.argv.slice(2));
  const folder = files[0] ?? '.';
  const findings = [['DECK-BRAND.md', checkBrand], ['DECK-BRIEF.md', checkBrief]].flatMap(([name, check]) => {
    const path = join(folder, name);
    return existsSync(path) ? check(readFileSync(path, 'utf8')).map((f) => ({ file: path, ...f })) : [{ file: path, line: 1, level: 'error', rule: 'missing', message: `Does not exist: start it from templates/${name.toLowerCase()}` }];
  });
  print(findings, { json: flags.has('json'), title: 'Research' });
  process.exit(findings.some((f) => f.level === 'error') ? 1 : 0);
}
