# Card: make a presentation

1. **Gate** (`workflows/start.md`): understand the product by using it, research the brand, the audience and the occasion,
   open three references, ask once with recommendations, wait. Files: `DECK-BRAND.md`, `DECK-BRIEF.md`, `DECK-FACTS.md`.
   `node scripts/gate-check.mjs <folder>` without errors.
2. **Always ask**: format (canvas), time and depth, live or read, tone, language, animations (default no), files to
   deliver, and the missing facts by name.
3. **Facts first.** Nothing enters the storyline without a line in the ledger: source, date, status and why this audience
   cares.
4. **Filter.** If the audience would shrug, it is out. Basics are not features.
5. **Storyline** (`workflows/storyline.md`): only titles, as you would tell them to one person of that audience
   (`knowledge/13-how-people-say-it.md`). Put them in a `.txt`, run `slop.mjs`, read them aloud. Get them approved.
6. **Idea of the drawing** (`knowledge/06-art-direction.md`): something from this product, not from presentations. Write
   the skeleton of each slide in one line and compare: are three in a row the same? Is it that of your last deck?
7. **Build** (`workflows/create.md`): `new-deck.mjs`, tokens of the brand, slides with `id`, comment, `data-fact`,
   `data-block` and notes. No motion.
8. **Check**: `facts-check`, `deck-lint` (`--live` if presented), `slop`. Then export PNG and **look at every slide**.
9. **Refine** (`workflows/refine.md`), at most two rounds.
10. **Deliver**: the HTML and the files asked for; how to edit; what was verified, assumed and is pending.

Hard bans: invented data or features · titles that are slogans · interfaces drawn to look like the product · colored side stripes on cards ·
the same skeleton on every slide · icons in circles over three columns · "Thank you" as an ending · emoji as icons.
