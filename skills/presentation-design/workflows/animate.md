# Animate: only when the person asked

The default is a still deck: it exports without surprises, it does not distract, it does not make anybody dizzy. If they
asked, first ask **what for**, because the answer decides:

| They want | What it needs |
| --- | --- |
| To tell something in steps | Several slides, each with one more thing. It works in PDF too. No animation |
| To show how something moves (a flow, a gesture) | A short recording of the real product, or one drawing that moves |
| "More life" | Often a better composition. If they insist, one short transition, the same in the whole deck |
| A video for social networks | Another delivery: agree length, format and tool |

Rules when there is motion:

1. Mark `<html data-motion="on">`. `deck-lint` rejects any motion without that mark.
2. Durations and curves in tokens (`--motion-time: 300ms; --motion-ease: cubic-bezier(.2, 0, 0, 1);`). It decelerates and
   ends; no bounce, no loops, no pulses.
3. Only on the current slide: `[data-current] .step { animation: … both; }`. The **final state** is the one in the CSS
   without animation, so that PDF, PNG and PowerPoint, which freeze it, come out complete.
4. Everything inside `@media (prefers-reduced-motion: no-preference)`.
5. Never animated numbers that count: in a capture they come out as 0, and the audience reads any number on the way.
6. Say it when delivering: PDF, images and the PowerPoint made here have no motion.
