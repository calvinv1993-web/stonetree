# EMVORI: the opening, in preview

EMVORI's opening is being built beside the story the game tells now. It runs only as a preview:

- **`index.html?story&emvori`** shows it.
- **`&storydev`**, or **Shift+D**, adds the development view.
- **Without `&emvori`** the game still tells its current story, unchanged.
- **On a phone**, the game opens only as the app on the home screen, and that app always opens the plain address. So
  there the way in is a switch: Menu (Settings), Game, **EMVORI intro (preview)**. While it's on, a new character sees
  EMVORI's opening. It's kept in this app's own storage (`tilequest.storyPreview`).

## What's here

| Where | What |
|---|---|
| `source/EMVORI_Shared_Valley_5334x3200.webp` | The owner's shared valley for intro stops 01 and 02: 5334 x 3200, lossless, opaque RGB. Kept exactly as delivered (sha256 in `source/Asset_Manifest.json`), with its handoff (`source/CLAUDE_HANDOFF.md`). The server never sends this file. |
| `stop-01/` | The owner's stop-01 package: its handoff, layer manifest, the prompts, the reference renderer (not used by the game) and the approved composition. |
| `sprites/ui/story/emvori/valley-left.webp`, `valley-right.webp` | What the game shows of the valley: a derivative of the master, two halves of 2699 x 3200, overlapping 64 of its pixels, WebP at quality 90 (about 3 MB each). |
| `stop-01-characters/EMVORI_Stop_01_Family_Terrace_5334x3200.webp` | The owner's high-resolution family and terrace for stop 01: 5334 x 3200, RGBA, lossless, on the valley's own canvas. Kept exactly as delivered (sha256 in its `Production_Manifest.json`), with its handoff, prompt and preview. The earlier 1620 x 971 middle layer it replaces is kept in `stop-01/` for the record. |
| `sprites/ui/story/emvori/family-left.webp`, `family-right.webp` | What the game shows of the family: cut like the valley, WebP at quality 90 with its transparency exact (alpha checked pixel for pixel). |
| `shared-foreground/EMVORI_Shared_Foreground_5334x3200.webp` | The owner's high-resolution foreground shared by stops 01 and 02: 5334 x 3200, RGBA, lossless, on the same canvas. Kept exactly as delivered, with its handoff, manifests and previews. The earlier 1620 x 971 foreground is kept in `stop-01/` for the record. |
| `sprites/ui/story/emvori/foreground-left.webp`, `foreground-right.webp` | What the game shows of the foreground: cut like the valley, WebP at quality 90, transparency exact. |
| `js/story-emvori.js` | The preview's pictures and stops, in the story panorama's own format (`docs/story-panorama.md`). |

**Why the derivative is in two halves.** One picture of 17 million pixels is just over what an iPhone safely decodes at
once.

## How it's laid out

**Scale.** The valley sits at 724 / 3200 = 0.22625 world units a pixel, the same scale as the story now. So:
- the valley is 1206.82 x 724 world units;
- the panorama's view height is the valley's height.

**Depths.**

| Depth | What | Pace |
|---|---|---|
| Background | The valley | A slower depth (factor 0.92), as the family's package asks: registered exactly at each stop, a little behind between them; its transform carries straight on from stop 01 to stop 02 |
| Main | Stop 01's family and terrace | On the valley's own canvas: the same scale, origin and aspect |
| Foreground | The leaves, flowers and rocks | A little ahead of the camera between the stops (factor 1.1); exactly as composed at each stop |

**The new valley and the old figures.** The new valley keeps the composition of the earlier one, so the figures and
foreground of stop 01 fall in place:
- the aspect is 1.6669 against 1.6684;
- the mountain chain, the twin waterfall, the river and the settlement are all where they were.

**The stops.**

| Stop | Camera on | Words |
|---|---|---|
| 01, the family at peace | x 0.38 of the valley | The official words of stop 01, unchanged |
| 02, Tyvu's homecoming | x 0.62 of the valley, on Tyvu | Not written yet; a placeholder line says so |

After them, Sister Ama's room is reached through black, as in the story now. This is only so the preview ends the way
the story does (your name, then Choose Your Path).

## Checked

On an iPhone screen (428 x 746, 3x) and on a desktop:
- no bare spot anywhere the camera goes;
- no errors;
- the blank line in stop 01's words kept.

`tests/story-panorama.test.js` now runs the preview on its four screens too.

Sharpness, as magnification on the iPhone:
- the valley, the family and the foreground: all 0.70x (sharp: the files have more pixels than needed).

## Still to come

- Stop 02's own high-resolution homecoming figures (stop 02 shows stop 01's family for now).
- The words of stop 02, and Tyvu's own figures for it.
- The game's name on screen: the wordmark still says SORTIA.
- Whether, and when, EMVORI replaces the current story.
