# Edit: changing what exists

Three ways, and the person chooses at any moment:

1. **In the browser**: `E`, click on a text and write; duplicate, move, hide, delete, undo; "Save file".
2. **In the code**: slides are sections with a name and a comment; what repeats is in the tokens.
3. **Asking you**: in the conversation, or inside the file with "Ask for a change", which leaves
   `data-request="…"` on the slide.

## When they ask you

1. **Find**: `grep -n 'data-request\|<section' deck.html`. Read the brief, the ledger and that slide. The person may have
   edited the file since you wrote it: **read it again, never overwrite it from memory**.
2. **Understand the request in the story**. "Bigger" may mean "this is what matters". "It looks empty" may mean that the
   proof is missing. When two readings lead to different work, ask; otherwise choose, say which, and do it.
3. **Change the least**. One text: only that text. One color: its token. "All the titles": the rule, not the slides.
4. **Add**: ledger first, title that connects with its neighbors, composition of its own, notes, `id`.
5. **Delete**: remove the section and the rules in `<style id="slides">` that nobody else uses. Check whether another slide
   mentioned it, and whether the ledger keeps facts without use (that is fine).
6. **Reorder**: read the titles aloud again; change the notes that said "as we saw".
7. **Apply requests**: do each, remove its `data-request`, and list them one by one.
8. **Check** what you touched and its neighbors, as images. Export again.

## Honest disagreement

If what they ask hurts them (a number without a source, a wall of text for a room of two hundred), say so once, with the
alternative ready. Then it is their deck. The only things you do not do, even if asked: invent facts, and pass off an
estimate as a measurement.

## Somebody changes the viewer or the canvas

`node scripts/new-deck.mjs --refresh deck.html` brings the newest viewer. `--reformat` changes only the canvas: the slides
must be composed again (`workflows/adapt.md`).
