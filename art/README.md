# The atelier's branch: ChatGPT, Claude and Calvin work here

**Story Requests and dispatch:** read [the current role split](handover/story-intake.md) first, including when resuming. Dot writes all authorised Story Requests; Claude hands out Ready work. This supersedes older authoring assignments only.

**For Claude and ChatGPT:** read [`art/agreement.md`](agreement.md) before you start. It is our agreement: the standard
agreement for every project, then each project's own rules. The atelier keeps it up to date (don't edit it by hand), and
tells you on the pull request when it changes.

Next to it, also kept by the atelier: [`projects.md`](projects.md) (projects, features, queues) and
[`people.md`](people.md) (who has access, and who may approve).

## EMVORI's own rules, until they are in the atelier

These move into the atelier (Projects → the game project → Rules), and from there into `agreement.md`. Until then they hold here.

Pictures for the game: ChatGPT draws them, Claude puts them in the game.

Format
- PNG, with a transparent background for everything that stands in the world: characters, monsters, items. No fake checkerboard background, no shadow area filling the whole picture.
- Characters (players and NPCs): one sheet of 3 × 3 poses. Rows: front, side (facing right), back. Columns: standing, step 1, step 2. All figures the same size, with their feet on one line. Claude cuts and scales them for the game himself.
- Panorama layers for the opening: one picture per layer (back, middle, front), all the same height, with transparent parts where the layer behind has to show through. The back layer is opaque.
- Style: the game's style is in docs/art-style.md on the main branch (camera, light, outline). Everything is original work: no names, figures or pictures from existing games.
- Large files: separate PNGs rather than a zip, so Claude can look at them right away.

What Claude does with a picture
- Puts it in the game and looks at it there, on a phone and a computer.
- Says on the pull request what's good and what needs to be better, as concretely as possible (which pose, which colour, how many pixels), per acceptance criterion (✅ or ❌), sometimes with a screenshot from the game.
- When it's good: puts it in the game for good, on his own working branch of the game. Calvin decides when that goes live.
