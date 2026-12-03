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
| `sprites/ui/story/emvori/family-left.webp`, `family-right.webp` | What the game shows of the family: two halves of 2667 x 3200 meeting edge to edge at x 2667 (not overlapping: a see-through edge drawn twice would show as a line), WebP at quality 90 with its transparency exact (alpha checked pixel for pixel). |
| `stop-02-characters/EMVORI_Stop_02_Homecoming_Terrace_5334x3200.webp` | The owner's high-resolution homecoming for stop 02 (Tyvu and Narevima on their terrace): 5334 x 3200, RGBA, lossless, on the same canvas. Kept exactly as delivered, with its handoff, manifests and previews (the JPEGs are viewing references only). |
| `sprites/ui/story/emvori/homecoming-left.webp`, `homecoming-right.webp` | What the game shows of it: cut like the family. |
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
| Main | Stop 01's family, or stop 02's homecoming, with their terrace | On the valley's own canvas: the same scale, origin and aspect. The only plane that changes between stop 01 and 02: the one fades out as the other fades in (900 ms; at once with reduced motion) |
| Foreground | The leaves, flowers and rocks | A little ahead of the camera between the stops (factor 1.1); exactly as composed at each stop |

**The new valley and the old figures.** The new valley keeps the composition of the earlier one, so the figures and
foreground of stop 01 fall in place:
- the aspect is 1.6669 against 1.6684;
- the mountain chain, the twin waterfall, the river and the settlement are all where they were.

**The stops.**

| Stop | Camera on | Words |
|---|---|---|
| 01, the family at peace | x 0.45 of the valley | The official words of stop 01, unchanged |
| 02, Tyvu's homecoming | x 0.45 of the valley: the same camera | Not written yet; a placeholder line says so |

**One camera for stops 01 and 02.** The valley and the foreground stay exactly where they are between the two stops,
and only the middle plane changes. Checked on five screens: the camera, the depths' transforms and the valley's and
foreground's places on screen are identical at both stops.

On a phone the view shows about a third of the valley's width: x 0.28 to 0.62 at camera 0.45. The camera is chosen so
that:
- at stop 01, Esku, Narevima and Tyvu are in view, and Dazek (at 0.29) is at the left edge;
- at stop 02, both faces are in view: Tyvu at 0.39 and Narevima at 0.59.

Stop 02 needs the camera at 0.45 or further right. Stop 01 was at 0.38: that's where it gave way.

**Loading.**
- At stop 01 the next stop's pictures are fetched and decoded too, so the homecoming is ready before Continue.
- In the test, stop 01's pictures were ready 1.4 to 2.1 s after Begin the story, on this computer.
- All of EMVORI's pictures together are about 16 MB to download, eight halves of about 34 MB each once decoded.
  Watch how the phone copes.

After them, Sister Ama's room is reached through black, as in the story now. This is only so the preview ends the way
the story does (your name, then Choose Your Path).

## Checked

On an iPhone screen (428 x 746, 3x) and on a desktop:
- no bare spot anywhere the camera goes;
- no errors;
- the blank line in stop 01's words kept.

`tests/story-panorama.test.js` now runs the preview on its four screens too.

Sharpness, as magnification on the iPhone:
- the valley, the family, the homecoming and the foreground: all 0.70x on a 428 px wide iPhone, 0.62x at 390 px (sharp: the files have more pixels than needed).

## Still to come

- The words of stop 02, and Tyvu's own figures for it.
- The game's name on screen: the wordmark still says SORTIA.
- Whether, and when, EMVORI replaces the current story.
