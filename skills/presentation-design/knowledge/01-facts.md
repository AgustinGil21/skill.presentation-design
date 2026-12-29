# Facts: nothing is invented

An invented figure in a presentation does more harm than in any other place: somebody says it aloud, with their name, in
front of the person who can check it.

## What counts as a claim

Numbers, dates, prices, features, customers and logos, quotes, prizes, certifications, comparisons ("faster"), firsts and
onlys, causes ("thanks to"), the size of a market, what a competitor does not have, what is coming. Also a drawing: a bar, an
arrow that goes up, a map with points, a capture.

## The ledger

`DECK-FACTS.md`, one line per claim:

| Column | What goes there |
| --- | --- |
| ID | `F1`, `F2`… It is never reused |
| Claim | The exact sentence that can be defended, with unit, period and base |
| Source | Something that can be opened or somebody who can be asked: link, file and page, query, name |
| Date | Of the data, or of when you checked it |
| Status | `verified` (you saw the source) · `told` (the person says so) · `estimate` (calculated: the method goes in the source) · `pending` |
| Why it matters | What this audience will decide or feel differently |

Two sources that disagree are written in two lines, and the person chooses. The older or the prettier is not chosen in
silence.

## In the slide

`data-fact="F3"` on the element with the words that claim it. Several: `data-fact="F3 F4"`. A slide that claims nothing
(cover, question, divider) carries `data-claim="none"`. A number that is not a claim (the number of a step) carries
`data-nofact="step"`. These marks are not seen.

What the audience does see: source and date in small type, when the figure is from outside, when it surprises, or when it
will be read without you.

## Traps

- **A percentage without its base**: "grew 300 %" from 2 to 8 customers. Give both numbers.
- **Accumulated drawn as growth**: a total can only go up. Show what is new per period.
- **"Up to"**, "more than", "almost": they need the real number in the ledger.
- **Rounding** in favor. 4.6 is not "almost 5" when 4.8 is the rival's.
- **Correlation told as cause.**
- **A market size** taken from an article that quotes another article. Go to the origin, or calculate from below: how many
  customers there are, how much each would pay.
- **Users**: registered, active, paying? In which period?
- **A feature that is planned** shown as if it existed. The word "planned", with its date, goes on the slide.
- **A competitor**: what you say of them, as they publish it, with the date. Prices and features change.

## Permissions

A true fact may not be yours to tell: names and logos of customers, quotes, photos of people, internal figures, results not
yet published. Write the permission in the source ("may be used: yes, email of 3 March"). When in doubt: "a clinic with 12
doctors in Rosario", which is true and identifies less.

## When something is missing

1. Look for it. 2. Ask for it by name, saying who may have it. 3. Meanwhile `[data: …]` on the slide, visible. 4. If it does
not arrive, the slide changes or goes. It is never filled with a plausible number, not even "just to see how it looks": use
`[data: …]` to see how it looks.

Illustrative examples (a made-up customer in a demo) are possible if the slide says "Example" and nobody could take it for a
result.
