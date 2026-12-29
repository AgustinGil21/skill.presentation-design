# Card: export

1. The HTML is the original. Fix there and export again; never retouch the PDF.
2. `facts-check --final` and `deck-lint --final` first: what goes out has no `[data: …]` and no pending requests.
3. `node scripts/export.mjs deck.html --to pdf,png,pptx --out <folder>`.
4. **PDF**: one page per slide, selectable text. Right for sending, printing, LinkedIn.
5. **PNG**: one image per slide. Right for Instagram, stories, previews.
6. **PowerPoint**: a picture of the drawing with the **text on top as editable boxes**, and the notes. Shapes, charts and
   tables are in the picture. Say this to the person before they find out. The fonts must be installed where it opens.
7. Google Slides and Keynote open the .pptx: check fonts and line breaks there.
8. **Look at the result**, page by page, and say in which program you looked.

Something broke? `knowledge/10-export.md` lists what each format loses and what to use instead.
