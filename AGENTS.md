# Presentation design skill: instructions for any agent

For agents that do not load skills automatically. The skill lives in
[skills/presentation-design/](skills/presentation-design/SKILL.md): read its `SKILL.md` first and follow its router. The paths
below are relative to that folder.

**Going to change this repository?** Read [CONTRIBUTING.md](CONTRIBUTING.md) whole before editing.

To use it, in short:

- For any slides or deck: product, app, service, feature, investors, board, sales, internal, carousel, story, printed page.
- **Nothing is invented**: each claim has its line in `DECK-FACTS.md` and `data-fact` on the slide. Missing: `[data: …]`, and ask.
- **Only what matters to this audience** gets a slide. Basics are not features.
- **The gate** (`workflows/start.md`): understand the product, research the brand, the audience, three references, one round of
  questions (format, time and depth, live or read, tone, **animations: no by default**, files) and wait. Then the titles alone.
- **HTML first**, from `node scripts/new-deck.mjs deck.html --format wide --lang es`: tokens, one section per slide, easy to change.
- Never a colored stripe on one side of a card. No moulds: `knowledge/06-art-direction.md`, `knowledge/slop/README.md`.
- Check: `gate-check.mjs`, `facts-check.mjs`, `deck-lint.mjs`, `slop.mjs`. **Look at every slide.** Export: `export.mjs`.
- Say what was checked and what was not. Do not send or publish without permission.
- `agents/` has the roles; without subagents, take them in turn.

From a project, add to its `AGENTS.md`:

```
For any presentation, follow the skill at <where you cloned it>/skills/presentation-design/SKILL.md
```
