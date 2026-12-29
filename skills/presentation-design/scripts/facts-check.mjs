#!/usr/bin/env node
// Nothing on a slide without a source. Compares the deck with its ledger (DECK-FACTS.md): each number, quote and claim
// must point to a fact with data-fact="F1", the fact must have a source and a reason to be shown, and the number on the
// slide must be the one in the ledger. It finds gaps and mismatches; it cannot tell whether a source is true.
// Usage: node facts-check.mjs deck.html [DECK-FACTS.md] [--final] [--json]

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readArgs } from './lib/args.mjs';
import { lineOf, print } from './lib/files.mjs';
import { parse, textOf, walk } from './lib/html.mjs';
import { isMainScript } from './lib/main.mjs';

export const STATUS = ['verified', 'told', 'estimate', 'pending'];
const NO_SOURCE = /^(?:|[-—?]+|n\/?a|tbd|unknown|\[data:.*|.*\b(?:model|training|my|general) (?:memory|knowledge|data)\b.*|memory|general knowledge|common knowledge|assum(?:ed|ption)|invented|example|placeholder)$/i;
const NO_REASON = /^(?:|[-—?]+|tbd|\[data:.*|important|relevant|interesting|good to know|it is a feature|nice to have)$/i;

// | ID | Claim | Source | Date | Status | Why it matters to this audience |
export function readLedger(markdown) {
  const facts = new Map();
  markdown.split('\n').forEach((line, i) => {
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
    if (!/^F\d+$/.test(cells[0] ?? '')) return;
    const [id, claim = '', source = '', date = '', status = '', why = ''] = cells;
    facts.set(id, { id, claim, source, date, status: status.toLowerCase(), why, line: i + 1, repeated: facts.has(id) });
  });
  return facts;
}

export function checkLedger(facts, { final = false, used = null } = {}) {
  const out = [];
  const add = (f, level, rule, message) => out.push({ line: f.line, level, rule, message: `${f.id}: ${message}`, excerpt: f.claim.slice(0, 100) });
  for (const f of facts.values()) {
    if (f.repeated) add(f, 'error', 'repeated-id', 'the ID appears twice');
    if (!STATUS.includes(f.status)) add(f, 'error', 'status', `status must be one of ${STATUS.join(', ')}`);
    if (f.status !== 'pending' && NO_SOURCE.test(f.source)) add(f, 'error', 'no-source', 'no source that somebody can open or ask. What the model remembers is not a source');
    if (f.status === 'verified' && !/\d{4}/.test(f.date)) add(f, 'error', 'no-date', 'verified without the date of the data or of the check');
    if (f.status === 'pending' && (!used || used.has(f.id))) add(f, final ? 'error' : 'warning', 'pending', 'still not confirmed: confirm it or take it off the slide');
    if (used?.has(f.id) && NO_REASON.test(f.why)) add(f, 'error', 'no-reason', 'on a slide without saying why this audience cares. If nobody can say it, it does not deserve the slide');
  }
  return out;
}

// Digits stuck to a letter are names (H1, B2B, a user name), not figures.
const NUMBER = /(?<![\p{L}\p{N}_-])\p{N}+(?:[.,\u00a0\u202f ]\p{N}{3})*(?:[.,]\p{N}+)?/gu;
export const numbersIn = (text) => [...text.matchAll(NUMBER)].map((m) => m[0].replace(/[.,\s\u00a0\u202f]/g, ''));

const ownText = (node) => (node.children ?? []).filter((c) => c.name === '#text').map((c) => c.text).join(' ').trim();
const upTo = (node, test) => {
  for (let n = node; n && n.name !== '#root'; n = n.parent) if (test(n)) return n;
  return null;
};
const has = (node, name) => node.attrs && name in node.attrs;
const isSlide = (n) => n.name === 'section' && /(?:^|\s)slide(?:\s|$)/.test(n.attrs?.class ?? '');

export function checkDeck(html, facts) {
  const out = [];
  const used = new Set();
  const add = (node, level, rule, message, excerpt = '') => out.push({ line: lineOf(html, node.index), level, rule, message, excerpt: excerpt.replace(/\s+/g, ' ').trim().slice(0, 100) });
  const nodes = [...walk(parse(html).root)];
  for (const n of nodes) {
    if (has(n, 'data-fact')) {
      const ids = n.attrs['data-fact'].split(/[\s,]+/).filter(Boolean);
      const known = ids.filter((id) => facts.has(id));
      for (const id of ids) {
        used.add(id);
        if (!facts.has(id)) add(n, 'error', 'unknown-fact', `${id} is not in the ledger`, textOf(n));
      }
      if (!known.length) continue;
      const allowed = new Set(known.flatMap((id) => numbersIn(facts.get(id).claim)));
      // A step number, a date of the cover… inside the claim is marked apart with data-nofact.
      const inside = [...walk(n)].filter((c) => c.name === '#text' && !c.raw && !upTo(c, (x) => has(x, 'data-nofact')) && upTo(c, (x) => has(x, 'data-fact')) === n);
      for (const number of numbersIn(inside.map((c) => c.text).join(' '))) if (!allowed.has(number)) add(n, 'error', 'other-number', `The slide says ${number} and ${known.join(', ')} does not`, textOf(n));
    }
    if (!isSlide(n)) continue;
    const notes = (x) => /(?:^|\s)notes(?:\s|$)/.test(x.attrs?.class ?? '');
    const covered = [...walk(n)].some((c) => c !== n && has(c, 'data-fact') && !upTo(c, notes));
    if (has(n, 'data-fact')) add(n, 'error', 'whole-slide', 'data-fact goes on the words that make the claim, not on the whole slide', n.attrs.id);
    if (!covered && n.attrs['data-claim'] !== 'none') add(n, 'error', 'claim', `Slide ${n.attrs.id ?? ''} claims something without pointing to a fact. If it claims nothing (cover, question, divider) mark it data-claim="none"`);
  }
  for (const n of nodes) {
    const text = ownText(n);
    if (!text || n.raw || !upTo(n, isSlide) || upTo(n, (x) => has(x, 'data-fact') || has(x, 'data-nofact'))) continue;
    if (n.name !== 'code' && numbersIn(text).length) add(n, 'error', 'loose-number', 'Number without a fact: add data-fact, or data-nofact="reason" when it is not a claim (step number, date of the event)', text);
    else if (upTo(n, (x) => x.name === 'blockquote' || x.name === 'q')) add(n, 'error', 'loose-quote', 'Quote without a fact: who said it, where, and whether it may be used', text);
  }
  return { findings: out, used };
}

if (isMainScript(import.meta.url)) {
  const { files, flags } = readArgs(process.argv.slice(2));
  const [deck, ledger = deck && join(dirname(deck), 'DECK-FACTS.md')] = files;
  if (!deck) {
    console.error('Usage: node facts-check.mjs deck.html [DECK-FACTS.md] [--final] [--json]');
    process.exit(2);
  }
  if (!existsSync(ledger)) {
    console.error(`There is no ledger: ${ledger}. Start it from templates/deck-facts.md before writing slides.`);
    process.exit(1);
  }
  const facts = readLedger(readFileSync(ledger, 'utf8'));
  const { findings, used } = checkDeck(readFileSync(deck, 'utf8'), facts);
  const all = [...findings.map((f) => ({ file: deck, ...f })), ...checkLedger(facts, { final: flags.has('final'), used }).map((f) => ({ file: ledger, ...f }))];
  print(all, { json: flags.has('json'), title: `Facts (${used.size} of ${facts.size} used)` });
  process.exit(all.some((f) => f.level === 'error') ? 1 : 0);
}
