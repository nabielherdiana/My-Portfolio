# Design direction

Visual reference: the owner's deck, "Nabiel Portfolio 2026". Content comes from the earlier website, the CV, supplied files, and the thesis, never from the deck.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Decisions and reasons

- **Large pictures, foldable sections.** Work with pictures opens large. Each role, project, and section can be minimized, so a recruiter in a hurry gets a plain list. The section button is an icon: two chevrons point inward to minimize and outward to open. Its label is in the tooltip and for screen readers.
- **Dark, one theme.** The deck is charcoal.
- **Portrait on a light panel.** The owner's black blazer disappears on charcoal.
- **Type, Poppins.** The deck's typeface. Headings start in bold italic and finish in regular. The name is all medium (500), with only "Nabiel" in italic.
- **Zigzag lines and paired hairlines.** The deck's background and heading motifs.
- **Picture frames share fixed shapes.** Square or two squares wide in Experience, square in the gallery, 16:10 in Projects.
- **Pictures open in full.** The frames are crops, so a click shows the whole picture.
- **Accent, teal.** Marks one data point per chart and keyboard focus.
- **Gallery.** Shows only work named on the earlier site or the CV.

## Motion and its purpose

- Opening screen, on every page load: loads the fonts and every picture first, so the page is complete when it opens. The percentage and the two rules follow real progress. After four seconds a button can open the page early, and after fifteen it opens by itself.
- From opening screen to page: the screen tears along the zigzag motif with a light edge, and the large name shrinks into the site name in the header. It shows that the name on the loading screen and the one in the header are the same thing. It takes 1.2 seconds and runs once.
- Image placeholders: show where a picture will appear.
- The name and the opening line are typed, with code symbols flickering before each letter settles: a nod to working in code. It runs once and ends in under three seconds, plus a short cursor blink.
- Letters of headings enter in order: marks the start of each section.
- Portrait tilts with the pointer: gives the first screen depth.
- Tools band moves only while scrolling: shows the toolset in one glance.
- Background zigzags draw themselves in every section, sway while scrolling, move away from the pointer, and carry short bright runs: give the page energy and lead the eye down. They fade to rest about two seconds after the last input, so nothing loops. One or two lines per section, because more than that competes with the text.
- Pictures unveil and drift in their frames: ties each one to its role.
- Project cards stack: keeps one project in focus.
- Gallery moves sideways: shows many pieces in one screen.
- Bars grow and heat cells fill month by month: shows the order in which to read them.
- Line under the header: shows reading progress.
- With reduced motion on, everything is visible and still, and the gallery scrolls by hand.
