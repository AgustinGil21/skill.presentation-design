# Export

1. Ask what it is for: to present, to send, to print, to post, to be edited by somebody in PowerPoint. The format follows.

| For | Deliver |
| --- | --- |
| Presenting from your computer | The HTML (and the PDF as insurance) |
| Sending, archiving | PDF |
| Printing | PDF of a letter or A4 canvas; ask color, one side or two, and tell them to print at 100 % |
| LinkedIn document | PDF, all pages of one size |
| Instagram, stories, WhatsApp | PNG |
| Somebody will edit it in PowerPoint, Google Slides or Keynote | PPTX, explaining what is editable |

2. `facts-check --final`, `deck-lint --final`. Hidden slides (`data-hidden`) are not exported: say which there are.
3. `node scripts/export.mjs deck.html --to … --out <folder>`. The PDF warns if pages and slides do not match.
4. **Look at each page of the result.** PowerPoint: open it in some program and compare at least the slides with most text.
   Say in which one; "it should look the same" is not a check.
5. Weight: a PDF over 10 MB rarely arrives by email. Usually it is images larger than needed.
6. Before it leaves: metadata, notes with internal comments, figures that this audience must not see. The HTML and the
   PPTX carry the notes; the PDF and the PNG do not. **Sending it is done by the person, or with their explicit yes.**

What each format loses: `knowledge/10-export.md`.
