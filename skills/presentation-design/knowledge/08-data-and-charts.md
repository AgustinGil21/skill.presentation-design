# Data and charts

## First, whether it is a chart

One number: written large, with its meaning almost as large. Two: a sentence or two bars. A few exact values that they will
look up: a table. A **shape** (rises, differs, concentrates): a chart.

## One question, one answer

The title says what the chart proves, and the drawing confirms it at a glance.

| To show | Use |
| --- | --- |
| Change in time | Line; bars if there are few periods |
| Compare | Horizontal bars, sorted |
| Part of a whole | One bar divided; a ring only with two or three parts |
| Against the plan | Bar with a mark, or the difference alone |
| Before and after of several | Two points joined |
| Distribution, relation | Points |
| Quantity hard to imagine | A drawing to scale, with something known beside it |

- **Quiet the rest**: the protagonist in the accent, the others in one grey.
- **Labels on the data**, not in a legend to be deciphered. Straight text.
- Without frame, 3D or shadows; faint grid or none.
- **Never two vertical axes**: they make coincide whatever you want.
- Mark on the chart what explains it: "Prices changed here".

## Honest

- Bars begin at zero. Always. Lines may not, if it is said and does not exaggerate.
- Equal intervals are drawn equal. A missing period is seen missing.
- The whole period, not the piece that suits. If it is cut, say why.
- Projections are distinguished from real data by drawing and by word.
- Areas and icons that grow in two dimensions multiply the difference: use length.
- Few cases: say how many (`n = 12`).

For companies that publish results, some words and measures have legal rules (`decks/board-and-shareholders.md`).

## In a table

Numbers at the right, aligned by the decimal, same precision; units in the heading. The row that matters, marked. More than
about 6×6 is not seen in a room: cut or appendix. Lines only where they help.

## In the HTML

SVG inside the file, colors with tokens (`fill: var(--color-accent)`), text as text, `role="img"` and an `aria-label` that says
the conclusion. **Calculate the coordinates, do not estimate them by eye**: write a small script with the values of the ledger,
paste the result and keep the scale in a comment, so that whoever changes a value can change the bar:

```html
<!-- Scale: 1 % = 12 px. Values: F4 -->
<svg role="img" aria-label="Of every 100 appointments, 31 were lost in March and 12 in June" viewBox="0 0 1200 220" data-fact="F4">
```

For something simple, HTML with widths in percentage is easier to edit than an SVG.
