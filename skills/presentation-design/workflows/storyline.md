# Storyline: the titles before the slides

It is the cheapest moment to be wrong. Do not draw until the titles stand.

1. **The one sentence.** What must this audience remember tomorrow? Write it with a verb. If it could be said of a
   competitor, it is not finished.
2. **The decision.** What will be asked at the end, exactly: an amount, a date, a trial, an approval.
3. **The facts.** List them in `DECK-FACTS.md` with source and why they matter. Pass the filter
   (`knowledge/02-what-deserves-a-slide.md`). Usually half stay out; that is the work.
4. **The doubts.** What will they object? The strongest doubt gets a slide, not a footnote.
5. **The order.** Start from the kind of deck (`knowledge/decks/`), then break it where this story asks for it:
   - What is their situation, and what changed in it?
   - What does that cost them, or allow them?
   - What do you propose, seen working?
   - Why believe it?
   - What does it ask of them?
6. **The titles.** One sentence per slide, with a verb and with the thing itself. First tell each one to a person of the
   audience, as it comes out, and then shorten it (`knowledge/13-how-people-say-it.md`). Save them in a `.txt`, one per line, and run
   `node scripts/slop.mjs titles.txt`. Read only the titles aloud, one after
   another. They must work as a short speech. Where you need to add "and then…", something is missing; where two say the
   same, one is left over.
7. **The proof of each.** Beside each title: what will be seen (a capture, a number, a photo, a quote, nothing) and which
   facts support it. A title with no proof is an opinion: change it or drop it.
8. **Time.** Assign it (`knowledge/04-length-and-depth.md`). What is not told goes to the appendix, after the end.
9. **Show it to the person** as a table: number, title, what is seen, why it is there. Mark what is missing. Ask what they
   would change, and write `Storyline approved: …` in the brief.

Then test it: could the first slide be removed? Could the last be the first? Is there a slide that is there because decks
"have" it?
