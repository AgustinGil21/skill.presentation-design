# Create: from the storyline to the file

## 1. The idea of the drawing

`knowledge/06-art-direction.md`. One idea, taken from the product or its world, that can live in the compositions and not
only in the cover. For an important deck, or a new look, show two or three directions as one real slide each and
recommend one.

Write the **skeleton of every slide in one line** ("full-bleed photo, sentence below" · "number at the left, drawing to
scale at the right"). Look at the list: three equal in a row? the same as your last deck for somebody else? Change it now.

## 2. The file

```
node scripts/new-deck.mjs deck.html --format <canvas> --lang <es-AR> --title "<…>"
```

- **Tokens** first: colors by role, type, sizes, spaces, corners, from `DECK-BRAND.md`. The sizes it brings are a
  beginning; adjust them to this type and this content, not below the minimums.
- **Slides**, one by one, in the order of the storyline. For each: comment with its idea, `id` with a name, one `h1` or
  `h2`, `data-fact` on the words that claim, `data-block` on what can be deleted as a unit, notes in
  `<aside class="notes">`.
- **Drawing of the slides** in `<style id="slides">`, with classes that say what they are. Only values from tokens for
  color, type and corners; positions and widths may be numbers.
- **Pictures** in a folder beside the file, at twice the size at which they are seen, with their licence written down if
  they are not of the person.
- Charts as SVG in the HTML, with the values written: `knowledge/08-data-and-charts.md`.
- Nothing from the network, no frameworks, no script that draws content.

Details: `knowledge/09-html-architecture.md`.

## 3. The notes

For a presented deck, what is said: in the voice of whoever presents, in short sentences, with the transition to the next.
Not a reading of the slide. For a deck to be read, sources and nuances.

## 4. Check, look, refine

```
node scripts/facts-check.mjs deck.html
node scripts/deck-lint.mjs deck.html [--live]
node scripts/slop.mjs deck.html --lang <es>
node scripts/export.mjs deck.html --to png --out /tmp/look && node scripts/contact-sheet.mjs /tmp/look
```

Then `workflows/refine.md`.

## 5. Deliver

The HTML with its folder of pictures, the files asked for, and a short message: what the deck argues, what was verified and
how, what was assumed, which data are missing, and how to change it:

> Open it in Chrome. `→` and `←` to move, `E` to edit the text, duplicate, move or delete slides, then "Save file". `N`
> shows the notes and `P` opens the presenter view. In edit mode, "Ask for a change" writes a request in the slide: save, and
> tell me "apply the requests".
