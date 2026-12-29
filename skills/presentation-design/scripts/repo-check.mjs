#!/usr/bin/env node
// For whoever edits this skill, from a clone: links and cited paths that lead nowhere, personal paths that slipped in,
// eval cases out of date, and how many references are linked. It does not run the tests.
// Usage: node repo-check.mjs   (exit 1 when something has to be fixed)

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect, lineOf, print } from './lib/files.mjs';
import { isMainScript } from './lib/main.mjs';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(SKILL, '..', '..');
// Folders from which a path between backticks may be read.
const BASES = [REPO, SKILL, join(REPO, 'demos'), ...['knowledge', 'knowledge/decks', 'knowledge/slides', 'knowledge/slop', 'knowledge/cases', 'templates', 'scripts'].map((f) => join(SKILL, f))];
// Names that belong to the user's project or to each demo, or that stand for any name.
const NOT_HERE = /^(?:DECK-BRAND|DECK-BRIEF|DECK-FACTS|DESIGN-CONTEXT|DESIGN|PRODUCT)\.md$|^deck\.html$|NN-|YYYY/;
const HOME = /(?:\/Users\/|\/home\/|[A-Z]:\\Users\\)(?!<)[\w.-]+/g;

const withoutBlocks = (text) => text.replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ' '));

export function deadLinks(file, text, exists = existsSync) {
  const out = [];
  const prose = withoutBlocks(text);
  for (const m of prose.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) if (!/^[a-z]+:/.test(m[1]) && !exists(join(dirname(file), m[1]))) out.push({ index: m.index, rule: 'link', message: `Leads nowhere: ${m[1]}` });
  for (const m of prose.matchAll(/`([\w./-]+\.(?:md|mjs|html|json))`/g)) {
    if (NOT_HERE.test(m[1]) || [dirname(file), ...BASES].some((base) => exists(join(base, m[1])))) continue;
    out.push({ index: m.index, rule: 'path', message: `Cited, and does not exist: ${m[1]}` });
  }
  return out;
}

export function personalPaths(text) {
  return [...text.matchAll(HOME)].map((m) => ({ index: m.index, rule: 'personal-path', message: 'A path of somebody\'s computer: this repository is public', excerpt: m[0] }));
}

if (isMainScript(import.meta.url)) {
  if (!existsSync(join(REPO, 'evals', 'build-cases.mjs'))) {
    console.error('Run it from a clone of the repository, not from an installed copy.');
    process.exit(2);
  }
  const findings = [];
  const references = { 'mobbin.com/screens': new Set(), 'mobbin.com/sites/sections': new Set() };
  for (const file of collect([REPO], new Set(['.md', '.mjs', '.json', '.html', '.txt', '.sh', '.ps1']))) {
    const path = relative(REPO, file);
    const text = readFileSync(file, 'utf8');
    const found = path.endsWith('.mjs') ? [] : personalPaths(text);
    // The sheets of a deck cite files of the project that it presents.
    if (path.endsWith('.md') && !/^evals[/\\]|DECK-\w+\.md$/.test(path)) found.push(...deadLinks(file, text));
    findings.push(...found.map(({ index, ...f }) => ({ file: path, line: lineOf(text, index), level: 'error', ...f })));
    if (/knowledge/.test(path)) for (const [host, set] of Object.entries(references)) for (const m of text.matchAll(new RegExp(`${host.replace('.', '\\.')}/([\\w%-]+)`, 'g'))) set.add(m[1]);
  }
  try {
    execFileSync(process.execPath, [join(REPO, 'evals', 'build-cases.mjs'), '--check'], { stdio: 'pipe' });
  } catch {
    findings.push({ file: 'evals/cases', line: 1, level: 'error', rule: 'eval-cases', message: 'Out of date: run node evals/build-cases.mjs' });
  }
  print(findings, { title: 'Repository' });
  console.log(`References linked: ${Object.entries(references).map(([host, set]) => `${set.size} in ${host}`).join(', ')}.`);
  process.exitCode = findings.length ? 1 : 0;
}
