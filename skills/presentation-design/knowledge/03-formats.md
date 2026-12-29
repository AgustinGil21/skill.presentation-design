# Canvases

> Verified: 2026-12-29 · Review by: 2027-06-29 · Time-sensitive: sizes and covered areas of social networks, limits of files.

The canvas is asked for before designing: it decides how much fits, how it is composed and how it is exported.

| Name in `new-deck.mjs` | Size | For |
| --- | --- | --- |
| `wide` | 1920×1080 px | Projector, call, most screens. The default to recommend |
| `wide-16-10` | 1920×1200 px | Laptops and some projectors |
| `classic` | 1440×1080 px | Old projectors, tablets |
| `letter`, `letter-landscape` | 8.5×11 in | Reading or printing where letter paper is used |
| `a4`, `a4-landscape` | 210×297 mm | Reading or printing in the rest |
| `portrait` | 1080×1350 px | Carousel for Instagram and LinkedIn |
| `square` | 1080×1080 px | Carousel or single post |
| `story` | 1080×1920 px | Vertical phone: stories, reels, status |
| `1600x900`, `210x210mm`… | any | What the person needs (a stand, a tablet, a screen in an elevator) |

**What to ask**: where will it be seen, from how far, who chooses the screen? If there is an event, ask the organizers for
the size. In doubt between screen and paper, they are two files.

A deck has **one** size: PowerPoint and LinkedIn do not accept mixed pages.

## Smallest type

In CSS pixels of each canvas. `deck-lint` uses these.

| Canvas | What must be read | Sources and legal lines | Comes from |
| --- | --- | --- | --- |
| 1920×1080 | 36 | 24 | 36 px are 18 pt in PowerPoint's 13.33 in slide |
| Phone, 1080 wide | 40 | 28 | It is seen at about a third of its size |
| Letter, A4 | 14 (10.5 pt) | 11 (8 pt) | Reading distance |

They are minimums, not targets. In a large room, body text of 48 px or more. Advice in the field goes from 18 to 30 pt and
there is no single truth: the check is to look at the slide at a quarter of its size, or from the back of the room.

## Areas covered by the app (vertical)

Stories and reels draw their interface over the image. Sources disagree and Meta moves it. For 1080×1920:

- Always: nothing important in the 270 px above, nor in 65 px at each side.
- Below: 400 px for stories; for reels and ads several guides say 35 %, 672 px. If it will be a reel, use 672.
- `new-deck.mjs` starts `story` with 270 above and 400 below. **Look at the preview in the app**: it is the only proof.

In the Instagram grid, the first image of a carousel is seen cropped (about 34 px less per side in 4:5): do not put the title
against the edge. Up to 20 images; all take the shape of the first.

LinkedIn, documents: PDF, up to 100 MB and 300 pages, one size, without motion; whoever sees it can download it.

## Paper

Office printers do not print to the edge: they leave about 5 mm. A full-color background comes out with a white frame, and
uses ink. Ask whether it will be printed; if so, light background, 15 mm of margin and color that survives in grey. For a
print shop: bleed of 3 mm and its own conditions; this skill does not prepare that by itself, say so.
