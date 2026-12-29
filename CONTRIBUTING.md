# Contributing

For whoever improves this skill, person or agent, without the conversation in which it was born. Read it whole.

## What must not be broken

The owner asked for these. They are not changed without asking.

| Rule | Why |
| --- | --- |
| Nothing is invented: data, features, customers, quotes | It is the main one. A deck is said aloud before people who can check it |
| Only what is important and gives value is highlighted; basics are not | A person would not boast of having a login |
| Research brand, subject and audience, ask and wait, before drawing | Without that, everything looks the same |
| The format is asked, and the canvas follows it exactly | Afterwards it becomes a PDF, a print, a post |
| Animations: asked, and no by default | They only make sense if the person wants them |
| HTML first, with tokens, easy to edit, delete and ask for | The person keeps working on it |
| It must not seem written or drawn by an AI, in any language | The owner heard it in titles without one forbidden word: the shape gave them away (`knowledge/13-how-people-say-it.md`) |
| No moulds. Each brand and each idea, its composition; coherence inside a brand | The repeated skeleton was the most frequent complaint in the sister skill |
| Alignment, tone and the like are the taste of the person: consult, do not impose | Do not turn a preference into a rule |
| Never a colored stripe on one side of a card | |
| Say what was checked and what was not | |

## How it is written

- English, simple, direct. Demos in the language of their audience.
- `SKILL.md` directs; `cards/` are one page; `workflows/` say how; `knowledge/` says why. Do not repeat: link.
- A figure or a study: with its link and how solid it is (`knowledge/12-evidence.md`). What could not be opened, say so.
- What expires carries `> Verified: … · Review by: … · Time-sensitive: …` (`scripts/freshness.mjs`).
- Examples to understand, never to copy. If you add a composition, add others that differ.

## What to update together

| If you change | Also |
| --- | --- |
| An agent | Table in `SKILL.md` 7, `README.md` (number) |
| A script | Table in `SKILL.md` 6, its test, `AGENTS.md` if it is of the main path |
| A canvas | `scripts/lib/formats.mjs`, `knowledge/03-formats.md` |
| `templates/deck-viewer.js` | Texts in its three languages; `new-deck.mjs --refresh` on each deck in `demos/` |
| Columns of a sheet | Template, `gate-check.mjs` or `facts-check.mjs`, the sheets of the demos |
| A shape in `scripts/lib/shapes.mjs` | Try it on sentences that people wrote: if it stops them, it is wrong. Its test, and `knowledge/13-how-people-say-it.md` |
| A rule | The scenario that catches its failure, in `evals/scenarios.md`, and `node evals/build-cases.mjs` |

## Adding references

1. What is missing is in `knowledge/cases/README.md`. Look for that, not for "nice slides".
2. Open each one and look. Not opened, not added.
3. In `references-looked-at.md`, in its problem: name, link, **what it teaches** or what not to copy, in one line.
4. No copied images or texts. Do not repeat links.

## From a correction to an improvement

When the owner corrects a deck, fixing the deck is half. Look for which part of the skill allowed it: was the rule missing, was
it where nobody reads it, or can a script catch it? Change that, and write the scenario.

## Checking

```
node skills/presentation-design/scripts/repo-check.mjs        # links, paths, personal data, cases
node skills/presentation-design/scripts/facts-check.mjs demos/…/x.html
node skills/presentation-design/scripts/deck-lint.mjs demos/…/x.html
claude plugin validate .
```

A change in the viewer or the export: use it and **look** at it, in the browser and in the exported files. **Tests
(`scripts/tests/`) and evals are written but not run** unless the owner asks.

## Delivering

Commits in English, in the imperative, without co-author or "generated with". Push, publish and create repositories only
when the owner asks. No personal data or paths of a computer.

## Pending

- Tests and evals have never been run. No model has been seen going through the whole process in a clean session.
- PowerPoint export: seen in the preview of macOS; not opened in PowerPoint, Google Slides or Windows.
- The viewer: tested in Chrome. Safari and Firefox, no.
- Meta's covered areas come from guides by third parties, not from its official page.
- How people talk: read above all in English, and in Spanish of Argentina and Spain. Missing: Portuguese, French and German, and
  voices that are not written, like calls and talks. The marks of generated text change: review them with each model.
- References are thin in: real decks of public companies, tenders, health, public sector, Spanish and Portuguese, print.
- Only one brand in the demos. An investor deck and a board deck, with real data, are missing.
