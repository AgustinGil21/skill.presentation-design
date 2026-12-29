# Card: change a deck that exists

1. Read `DECK-BRIEF.md`, `DECK-BRAND.md`, `DECK-FACTS.md` and the slide concerned, not the whole file: slides have an
   `id` and a comment. `grep -n 'data-request' deck.html` finds what the person asked inside the file.
2. **Do what was asked, and only that.** Do not rewrite titles, move blocks or change colors nearby. If the change breaks
   the argument or repeats something, say it in one line, and still do it if they insist.
3. A new claim needs its line in the ledger first. If you do not have the data: `[data: …]` and ask.
4. Something that repeats changes in the **tokens**, not slide by slide.
5. A new slide: which title goes before and after? Read the three aloud: do they sound said, or like slogans? Its composition is not a copy of its neighbor.
6. A deleted slide: did another mention it? Was it the only proof of something?
7. `facts-check`, `deck-lint`, look at the slides touched and their neighbors, export again what had been delivered.
8. Answer with the slides changed, by name, and nothing else.

Full steps: `workflows/edit.md`. Shorter, longer or another canvas: `workflows/adapt.md`.
