# The file: tokens, structure and editing

The deck will be changed by somebody who did not make it: a person in the browser, another agent, you in a month. That is what
decides how it is written.

## Four blocks and the slides

| Block | What it holds | Who touches it |
| --- | --- | --- |
| `<style id="canvas">` | Size, and `@page` with the same | `new-deck.mjs --reformat` |
| `<style id="tokens">` | Color by role, type, sizes, spaces, corners, lines | Here you change the look |
| `<style id="base">` | What all decks share, and printing | Nobody |
| `<style id="slides">` | The compositions of this deck | When drawing |
| `<main class="deck">` | One `<section class="slide">` per slide | Content |
| `<script id="viewer">` | Navigation and editing | `new-deck.mjs --refresh` |

Without the script, the slides are still there, one after another. No content depends on JavaScript.

## Tokens

- Named by **role**, not by look: `--color-accent`, not `--green`.
- `--color-bg`, `-surface`, `-text`, `-muted`, `-line`, `-accent`, `-on-accent`; `--font-display`, `-text`; `--text-display`,
  `-title`, `-lead`, `-body`, `-note`; `--space-xs` to `-xl`; `--margin`, `--radius`, `--line`.
- Add the ones this deck needs with the same logic (`--color-bg-inverted`), and a comment that says what for.
- Outside there are no raw colors, families, type sizes or corners: `deck-lint` finds them. Widths and positions of a
  composition may be numbers; those that repeat become a token.
- An inverted slide redefines roles, it does not repeat rules:
  `.night { --color-bg: …; --color-text: …; background: var(--color-bg); color: var(--color-text); }`

## A slide

```html
<!-- ===== SLIDE · two-days ===== one idea: orders arrive in 2 days -->
<section class="slide scale" id="two-days">
  <h2 data-block>Your order arrives in <span class="keep">2 days</span></h2>
  <figure class="ruler" data-fact="F2" data-block>…</figure>
  <p class="source" data-block>Orders of March 2026, Rosario</p>
  <aside class="notes">What is said.</aside>
</section>
```

- **`id` by its idea**, not by its number: slides move.
- **`data-block`** on what makes sense to delete whole. Try it: without that block, is the slide still standing? Grid and
  flex with `gap` resist better than positions that depend on a neighbor.
- **Real text**, never in an image, never cut into letters or lines by hand (`<br>` only if the cut has meaning).
- `.keep` for what is not broken: dates, prices, names. `data-hidden` hides a slide without deleting it.
- Classes that say what it is (`ruler`, `split`), not how it looks (`mt-40`). No framework: whoever opens the file must
  understand it.
- Inline styles only for a value that belongs to one datum (the width of a bar).
- Comments that explain why, or where the value comes from. Not what the next line does.
- `overflow: hidden` is on the slide to cut pictures, not to hide text that does not fit.

## Fonts and pictures

Fonts of the system, or files beside the deck with `@font-face` and a licence that allows it. Not from the network: in the room
there may be none, and a substitute changes every line. Static files export better to PDF than variable ones.

Pictures in `img/`, names that are understood, `alt` with what matters. To send **one** file, images can go inside as
`data:` at the end, in the delivery copy; keep the editable one with its folder.

## Editing in the browser

`E`: any text is edited by clicking; the selected block can be deleted; slides are duplicated, moved, hidden and deleted;
everything structural can be undone. "Ask for a change" writes `data-request` in the slide. "Save file" writes the HTML
clean, without traces of the viewer. In Chrome and Edge it can overwrite the original; other browsers download a copy.

Keys: `←` `→` space, `G` overview, `E` edit, `N` notes, `P` presenter view, `F` full screen, `Home`, `End`.
