# What survives each format

> Verified: 2026-12-29 · Review by: 2027-06-29 · Time-sensitive: behavior of Chrome when printing, sizes of PowerPoint.

## PDF

Chrome draws one page per slide at the size of `@page`. Text and SVG stay sharp and selectable.

| Loses or changes | Instead |
| --- | --- |
| Shadows, blur, `filter`, `backdrop-filter`, blend modes: they become images, heavy or blurred | Flat colors, lines |
| `mask` and complicated `clip-path` | Simple `inset()`, or the image already cut |
| Long gradients: bands may appear | Flat color, or an image |
| Animations: frozen at any point | Final state in the CSS |
| Video, `<details>`, frames | A capture and the link |
| Lazy images | The exporter loads them; do not depend on it if you print by hand |
| Variable fonts, sometimes | Static files |
| Backgrounds, when printing by hand | "Background graphics" on, no margins, 100 % |

The titles are real text, but the PDF of Chrome is not a fully accessible document: if it must meet a standard, say that it
needs its own work.

## PNG

It is exactly what is seen, at the scale you ask (`--scale 2` by default). For social networks `--scale 1`: they compress the
rest.

## PowerPoint

`export.mjs` puts, in each slide, a **picture of the drawing** and over it the **text as editable boxes**, with its font,
size, weight, color and alignment, and the notes. The title is marked as a title.

- It can be edited: texts, order of slides, notes. It cannot: charts, shapes, tables, colors of the background. For that, the
  HTML.
- Text inside an SVG, and what carries `data-as-picture`, stays in the picture.
- **The font must be installed** where it opens; if not, another replaces it and lines break elsewhere. For a deck that will
  end in PowerPoint, choose from the beginning a font that everybody has or that the company distributes.
- 1920×1080 becomes 13.33×7.5 in, the widescreen of PowerPoint. Pages keep their size.
- Deleting a text there leaves the drawing underneath: if the box had a background, it stays.
- Checked in the preview of macOS. PowerPoint and Google Slides themselves: open it and look, it is not proven here.

If the person needs native charts and shapes, this is not the way: agree on it at the beginning, and build it in PowerPoint
with the same storyline, sheet and facts.

## Video

It is not made here. The HTML can be recorded on screen; agree on size, length and sound.
