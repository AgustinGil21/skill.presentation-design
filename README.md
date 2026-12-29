# Presentation design skill

A story editor, a presentation designer and a front-end developer for any AI agent (Claude Code, Codex and others), any
product and any language. It finds out what is worth telling and to whom, proves every claim, asks before drawing, and
delivers an HTML deck that its owner can change, plus PDF, images and PowerPoint.

Sister of [skill.design](https://github.com/AgustinGil21/skill.design) and
[skill.email-design](https://github.com/AgustinGil21/skill.email-design), with the same structure.

## What makes it different

- **It does not invent.** Each number, feature and quote points to a ledger with its source; a script rejects the rest.
- **It chooses.** What any product has does not get a slide.
- **It asks**: canvas, time, live or read, tone, animations (none unless you want them), files.
- **It is easy to change**: in the browser (`E`), in the code (tokens and named sections) or by asking.
- **Exact canvases**: 1920×1080, letter, A4, 4:5, square, 9:16 or any size, also in the PDF.

## What's inside

```
├── skills/presentation-design/
│   ├── SKILL.md         Entry point: rules, the gate, router
│   ├── cards/           create, edit, review, export
│   ├── workflows/       start, brand, storyline, create, edit, adapt, redesign, reference, review, refine, animate, export
│   ├── knowledge/       foundations, 8 kinds of deck, kinds of slide, slop catalog, references looked at
│   ├── templates/       deck with tokens and viewer; brand sheet, brief, ledger of facts, review report
│   └── scripts/         tools without dependencies (Node ≥ 18; drawing needs Chrome or Edge) and their tests
├── agents/              12 specialists
├── demos/               decks made with the skill, with their sources
└── evals/               scenarios, fixtures and generated cases
```

## Install

**Claude Code**, one command at a time:

```
/plugin marketplace add AgustinGil21/skill.presentation-design
/plugin install presentation-design@skill-presentation-design
```

**Codex**:

```
codex plugin marketplace add AgustinGil21/skill.presentation-design
```

**From a clone**: `./install.sh` (Claude Code, Codex and other agents that read `~/.agents/skills`). `./install.sh --remove`
uninstalls.

Choose one way: twice, it loads twice.

## Try it

> Make a presentation of this product for three possible customers. I have ten minutes.

It should study the project, tell you what it understood, ask, and show you the titles before drawing.

## Limits

- PowerPoint comes out with editable text over a picture of the drawing: charts and shapes are changed in the HTML.
- The scripts find gaps, not lies: a false source has to be noticed by a person.
- It is not legal or financial advice.

MIT.
