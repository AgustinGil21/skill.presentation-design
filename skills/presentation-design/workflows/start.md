# Start: understand before drawing

The result is three files beside the deck, or in a `presentations/` folder: `DECK-BRAND.md` (one per brand, reused),
`DECK-BRIEF.md` (one per deck) and `DECK-FACTS.md` (one per subject). Templates in `templates/`.

## 1. What is being presented

Go to the thing itself. In this order: use the product or run the project; its repository (README, routes, texts,
changelog); its site, help and prices; documents the person gives you; what customers say in public. Take real captures as
you go.

Write three sentences: what it is, for whom, what changes for them. Then the harder question: **what does it do that the
alternative does not?** The alternative is often a spreadsheet, a phone call or doing nothing. If you cannot answer, that is
your first question.

A feature you saw in the code is not a feature people have: check that it is released, for whom and in which plan.

## 2. The brand

If `DECK-BRAND.md` exists, read it and the last decks of that brand, and skip to 3. If not: `workflows/brand.md`.

## 3. The audience and the occasion

| Question | Why it changes the deck |
| --- | --- |
| Who is in the room, and who decides? | What is proof for one is noise for another |
| What do they know already? | Where to start; what to leave out |
| What do they doubt or fear? | The slide they are waiting for |
| What must happen when it ends? | The last slide, and everything before it |
| What happens just before and after? | Energy, patience, whether it will be read again |
| Who will get the file without having been there? | Words on the slide or in the notes |

## 4. References

At least three, opened, that disagree: `workflows/reference.md`. Write what each teaches **for this deck**.

## 5. Ask once, and wait

Start with what you understood, so that they can correct it. Then the questions, each with a recommendation and its
reason. Do not ask what you could find out. A model, to be written in the person's language and words:

> **What I understood.** Turnero lets clinics give appointments without phone calls. You present it on Thursday to three
> clinic owners, and you want each one to try it with one doctor.
>
> 1. **Format**: 1920×1080, because you said there is a projector. Do you also need it to print?
> 2. **Time**: I recommend 10 minutes and 8 slides, with the price at the end. How long do you have?
> 3. **Will they read it afterwards without you?** If so, I make a PDF with a bit more text.
> 4. **Tone**: close and direct, like your site. OK?
> 5. **Animations**: none, unless you want them.
> 6. **I am missing**: how many clinics use it today, and one that lets us name it.

Use the tool for asking questions if there is one. Answers go to the "Answers" table of the brief as `answered`; what
nobody answered, as `assumed, because …`.

## 6. Close the gate

`node scripts/gate-check.mjs <folder>`. It finds gaps, not lies: do not fill a cell to make it pass. Then
`workflows/storyline.md`.

**In a hurry?** The gate gets shorter, it does not disappear: ten minutes of looking, one message with four questions and
the titles proposed in it. "Just a test" is still somebody's product.
