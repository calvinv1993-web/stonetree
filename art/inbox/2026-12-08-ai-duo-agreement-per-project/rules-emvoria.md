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
