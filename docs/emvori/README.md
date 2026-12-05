# EMVORI: the opening, in preview

EMVORI's opening is being built beside the story the game tells now. It runs only as a preview:

- **`index.html?story&emvori`** shows it.
- **`&storydev`**, or **Shift+D**, adds the development view.
- **Without `&emvori`** the game still tells its current story, unchanged.
- **On a phone**, the game opens only as the app on the home screen, and that app always opens the plain address. So
  there the way in is a switch: Menu (Settings), Game, **EMVORI intro (preview)**. While it's on, a new character sees
  EMVORI's opening. It's kept in this app's own storage (`tilequest.storyPreview`).

## Now: the whole intro as one panorama (`panorama/`)

The owner's package `EMVORI_Panorama_Claude.zip` (in `handoff/emvori/`, unpacked in `panorama/`: `Implementatie.md`,
`panorama.json`, `preview.html` and its scripts, `Intro_NL.txt`, `Overzicht.jpg`, the assets) replaces the stops below.
`js/story-emvori.js` tells it as one continuous panorama, in seven short parts:

- **The pictures.** Five painted strips, 2172 x 724 each (`sprites/ui/story/emvori/panorama/panorama-01` to `-05`, the
  package's WebPs byte for byte, kept as they are), edge to edge on one horizontal way at one scale: a world unit is a
  strip's pixel, so a place in `panorama.json` (1.65: 65 % of the second strip) is x x 2172.
- **Three depths, cut from the strips** (`sprites/ui/story/emvori/panorama/depth`, made by `python3 tests/emvori-depth.py
  [--check]`, then `node tests/sprite-versions.js`):
  - far (`far-01` to `-05`): the sky and the distant mountains (in the temple the land through its window, at the seal
    through the arches), found by GrabCut from their colours; the thin things of the figures against the sky (Tyvu's
    antlers) stay in the middle ground. What the middle ground hid is filled row by row from the sky and mountains beside
    it, a little past the strip's ends. 0.92 of the camera's pace about the strip's middle; each plane starts behind the
    strips' own rock at the seam before it, so where two meet never shows.
  - middle ground (`mid-01` to `-05`): the strip without its far part, its near rocks' place filled from the ground
    round them. The camera's own pace.
  - near: the rocks at the picture's foot (`rock-1a`, `-1b`, `-2a`, `-3a`, `-5a`), 1.1 about their own middle, and the
    package's stone on each of the four seams, 1.07 about the seam (it covers where two strips meet).

  Every plane is exactly where it was painted when the camera is at its anchor, so the strips put together again are the
  package's pictures; `--check` puts them together as the camera sees them every 12 units along the whole way (phone,
  wider and landscape screens, still and moving) and finds no gap, no far seam and no strip seam in sight.
- **Seven parts** (instead of the package's fifteen stops, 34 pages): Emvori in vrede, Aevro (his free return), Borzun en
  Kesru, De keuze, Het verlies (Narevima's death), De vloek, Het gebroken zegel. Each part's words come in as the camera
  reaches its first place; the camera then travels on at an even pace (`travel: 'steady'`) past the package's other
  places to where the next part begins, so it never stops on the way.
- **Moving.** Continue, the arrow keys and a swipe go straight on to the next part (back to the one before), also while
  the camera travels.
- **By itself**: each part takes as long as its words take to read (50 ms a character, at least 5.5 s). Measured on an
  iPhone-sized screen: the golden dragon 56.9 s after the story starts (the first words show 6.2 s in, after the opening
  glide), Sister Ama about 11 s later.
- **Reduced motion**: every plane where it was painted (the five strips as they are), the camera straight to each part.
- **The golden dragon** (`docs/emvori/dragon`: the owner's package, its README and `reference.png`; the three PNGs in
  `sprites/ui/story/emvori/dragon`, as delivered): after the seventh part, through black, a scene of its own beside the
  way. Far (sky, clouds, mountains, opaque, from -200, 0.9), mid (the town, the dragon, the father and son on the roof,
  transparent round them, from 0, 1) and near (the chimney and the parapet, from -200, 1.1), back to front at one scale,
  each at `x = start - camera x factor` with the camera at the view's left edge (`depth: { factor, anchor, edge: true }`),
  so with the view's left edge on the scene's they lie exactly as `reference.png`. The camera travels it from its left end
  to its right in 9 s at an even pace, clamped to the scene at both ends; no words, only its title. Reduced motion: as
  painted. Checked: every frame of the travel on an iPhone 13 and at 1440 x 900 (`tests/story-panorama.test.js`), and
  composed in Python every 8 units across the whole range for views 655 to 2172 units wide: no gap, no file edge in view.
- **Stop 2, De eerste vuurstoot** (`docs/emvori/stop-02-fire`: the owner's package, its README, `stop02.js`, preview and
  `reference.png`; its pictures in `sprites/ui/story/emvori/stop02`, as delivered): after the golden dragon, through black,
  the boy under the hatch as the fire goes over the roof. The package's own renderer draws it on a canvas over the
  picture (`js/story-fire.js`; a stop with `canvas: 'EmvoriStop02'`, played by `Intro` in `game-ui.js` from the moment its
  scene comes in, in the black of the cut, until it has faded out to the next): its three planes at their places and
  paces, the fire's flow, the embers outside and inside, slates, dust and light. Three changes to the renderer, each
  marked: the pictures by their own versions; the fire and embers going on past the scene's 3.8 s for as long as it's
  shown (the camera and slates staying where the scene ends); and the camera's step back after the impact no further than
  keeps the fire in view (on a phone the preview's step back left only a sliver of it at the picture's edge). Its
  approved picture lies under the canvas while the renderer loads. Reduced motion: the renderer's still moment (1.43 s).
  Checked in Chromium as an iPhone 13 and at 1440 x 900, sampled every 0.1 s: the canvas drawn from its first moments,
  fire in the roof's hole from the impact on, every frame changing, through the fade out to Sister Ama. Not in Safari:
  WebKit couldn't be fetched here.
- **The end.** After the seventh part, the golden dragon and the first fire, Sister Ama's room through black, then the name and Choose Your Path, as in the
  story the game tells now (Skip intro goes there too).

What's described from "What's here" on is the earlier preview (stops 01 to 06 in scenes of their own): no longer shown,
its pictures and packages kept.

## What's here

| Where | What |
|---|---|
| `source/EMVORI_Shared_Valley_5334x3200.webp` | The owner's shared valley for intro stops 01 and 02: 5334 x 3200, lossless, opaque RGB. Kept exactly as delivered (sha256 in `source/Asset_Manifest.json`), with its handoff (`source/CLAUDE_HANDOFF.md`). The server never sends this file. |
| `stop-01/` | The owner's stop-01 package: its handoff, layer manifest, the prompts, the reference renderer (not used by the game) and the approved composition. |
| `sprites/ui/story/emvori/valley-left.webp`, `valley-right.webp` | What the game shows of the valley: a derivative of the master, two halves of 2699 x 3200, overlapping 64 of its pixels, WebP at quality 90 (about 3 MB each). |
| `stop-01-characters/EMVORI_Stop_01_Family_Terrace_5334x3200.webp` | The owner's high-resolution family and terrace for stop 01: 5334 x 3200, RGBA, lossless, on the valley's own canvas. Kept exactly as delivered (sha256 in its `Production_Manifest.json`), with its handoff, prompt and preview. The earlier 1620 x 971 middle layer it replaces is kept in `stop-01/` for the record. |
| `sprites/ui/story/emvori/family-left.webp`, `family-right.webp` | What the game showed of the family until the three-plane opening replaced it: two halves of 2667 x 3200 meeting edge to edge at x 2667, WebP 90, transparency exact. No longer in the manifest; kept so the change can be undone. |
| `opening-three-layers/` | The owner's three-plane opening for stop 01: `assets/far.webp` (sky and far mountains, opaque, 1774 x 887), `assets/mid.webp` (the green valley, river, villages, see-through, 1774 x 887), `assets/foreground.webp` (the four on their terrace, rock and shadows one plane, see-through, 4096 x 2048), `Layer_Manifest.json` (one 4096 x 2048 rectangle for all three, factors 0.2, 0.55, 1, camera x 220 to 620), its prompt, QA, reference page and the 36-second preview. Kept exactly as delivered. |
| `sprites/ui/story/emvori/opening-far.webp`, `opening-mid.webp`, `opening-front.webp` | The package's three files, byte for byte (no derivative). |
| `stop-02-characters/EMVORI_Stop_02_Homecoming_Terrace_5334x3200.webp` | The owner's high-resolution homecoming for stop 02 (Tyvu and Narevima on their terrace): 5334 x 3200, RGBA, lossless, on the same canvas. Kept exactly as delivered, with its handoff, manifests and previews (the JPEGs are viewing references only). |
| `sprites/ui/story/emvori/homecoming-left.webp`, `homecoming-right.webp` | What the game showed of it until stop 02's three planes replaced it: cut like the family. No longer in the manifest; kept so the change can be undone. |
| `stop-02-three-layers/` | The owner's three-plane homecoming for stop 02: `assets/far.png` (sky and far mountains, opaque), `assets/mid.png` (the valley, ridges, river, waterfall, villages, see-through), `assets/foreground.png` (Narevima and Tyvu with their rock, see-through), all 1780 x 883, `Layer_Manifest.json` (factors 0.2, 0.55, 1, camera x 180 to 260), its prompt, QA, reference page, storyboard and preview. Kept exactly as delivered. The layers are derived from the approved 1022 x 508 storyboard; the hidden landscape behind the figures was painted in. |
| `sprites/ui/story/emvori/homecoming-far.webp`, `homecoming-mid.webp`, `homecoming-front.webp` | The package's three PNGs as lossless WebP (every pixel the same). Shown until the continuous valley replaced them (below); no longer in the manifest, kept so the change can be undone. |
| `continuous-01-02/` | The owner's continuous sequence for stops 01 and 02, the original archive in five parts (join and check it as its README says): the opening's far, valley and foreground byte for byte, a new homecoming foreground (Narevima and Tyvu on their rock, 1774 x 887, see-through), the near rock that covers the change (`rock.png`, 1774 x 887), `Sequence_Manifest.json` (camera 220 to 620 to 1700 to 1950, the homecoming at x 1400 of the 4096, the rock from 14 to 20 s, the change at 17 s, the five Dutch fragments), its prompt, QA, reference page and preview. Kept as delivered. |
| `continuous-01-03/` | The owner's continuous sequence on to stop 03: its README, `Sequence_Manifest.json` (the camera on from 1950 through 2110, 2790, 3720 to 3880, the gifts at x 1950 of the 4096, the second rock from 34.4 to 40.4 s, the change at 37.4 s, the nine Dutch fragments), the reference page (`index.html`) and its assets: the opening's far, valley and foreground and the homecoming and rock byte for byte or pixel for pixel, and the new gifts foreground (`gifts.png`, 1774 x 887, see-through). Kept as delivered; `review/` holds the integration's screenshots and recordings. |
| `sprites/ui/story/emvori/continuous-homecoming.webp`, `continuous-rock.webp` | The package's two PNGs as lossless WebP (every pixel the same, 0.8 and 2.0 MB). |
| `shared-foreground/EMVORI_Shared_Foreground_5334x3200.webp` | The owner's high-resolution foreground shared by stops 01 and 02: 5334 x 3200, RGBA, lossless, on the same canvas. Kept exactly as delivered, with its handoff, manifests and previews. The earlier 1620 x 971 foreground is kept in `stop-01/` for the record. |
| `sprites/ui/story/emvori/foreground-left.webp`, `foreground-right.webp` | What the game shows of the foreground: cut like the valley, WebP at quality 90, transparency exact. |
| `stop-03-characters/` | The owner's stop-03 package (Drie geschenken): `EMVORI_Stop_03_Animal_Gifts_5334x3200.webp` (all four on the terrace; Narevima gives Tyvu the hawk, Dazek with Borzun the lion, Esku with Kesru the raven; RGBA, lossless, on the same canvas), its handoff, manifest, QA, animal crops and previews. Kept exactly as delivered; the JPEGs are references only. |
| `sprites/ui/story/emvori/gifts-left.webp`, `gifts-right.webp` | What the game shows of it: cut like the family, each half at 75 % (2000 x 2400), WebP 90, transparency exact. |
| `stop-03-05-approved/` | The owner's approved 03 to 05 (the newest reference for these stops): `CLAUDE_PROMPT.txt`, its README, `Sequence_Manifest.json` (stop 03's camera keyframes on the terrace, the captions' times, stop 04 after the question, the cloud, the evening's crop and caption), `QA_Report.json` and its PNGs in `assets/` (the terrace, rock, overhead and cloud as before; `evening-return.png` new). The approved preview MP4 is kept beside them locally only (`*.mp4` is ignored); `review/` holds the integration's pictures. |
| `sprites/ui/story/emvori/evening-return.webp` | The approved evening (`evening-return.png`, 1774 x 887) as lossless WebP, pixel for pixel, made by `tests/emvori-cloud.py`. |
| `stop-04-05-cloud/` | The owner's approved package for 04 -> 05 (the cloud and the evening): its prompt, README, `Sequence_Manifest.json` (the cloud's preparation, path and timing, the evening's crop, the caption) and its two PNGs in `assets/`. The approved MP4 is kept beside them locally only (`*.mp4` is ignored). |
| `stop-04-release-overhead/` | The owner's approved stop-04 package (Laat hem vrij): its README and prompt, `Sequence_Manifest.json` (the terrace's camera 683 to 834 of its pixels, the rock 2.83 to 4.87 s and the change at 3.85 s, the overhead's layout, the two narration cues), `render_preview.py`, `QA_Report.json` and its PNGs in `assets/` (sha256 as in the manifest). The approved preview `EMVORI_Stop_04_Approved_Preview.mp4` is kept beside them locally only (`*.mp4` is ignored). |
| `stop-04/` | The earlier stop-04 package, no longer shown (Vrijlaten): the release terrace `EMVORI_Stop_04_Release_Terrace_5334x3200.webp` (RGBA, on the same canvas), the hawk's two poses in `flight/` (takeoff and glide, 1536 x 1024), the ridge mask (701 x 500), `Flight_Path.json` (61 samples, pivots, pose switch at 0.42, mask from 0.62), its handoff, QA and previews. Kept exactly as delivered. The motion preview GIF is a reference only. |
| `sprites/ui/story/emvori/release-left.webp`, `release-right.webp` | What the game shows of the release terrace: cut like the family, then each half at 75 % (2000 x 2400), WebP 90, transparency exact. |
| `sprites/ui/story/emvori/hawk-takeoff.webp`, `hawk-glide.webp` | The hawk's poses at 1024 x 683 and 512 x 341 (big enough for the size they fly at). |
| `sprites/ui/story/emvori/hawk-ridge-mask.png` | The ridge mask as an alpha mask over the flight's box (the canvas from x 3000 to 5334, y 0 to 1600), 583 x 400: clear where the mountain stands in front of the hawk. |
| `stop-05/` | The owner's stop-05 package (Terugkeer): the return terrace `EMVORI_Stop_05_Return_Base_5334x3200.webp` (the hawk taken off the arm; ungraded, RGBA, on the same canvas), the hawk's poses in `bird/` (the glide again, and touchdown, preen and look, 1024 x 1536, one pivot [425, 992]), `Return_Sequence.json` (the path, the poses, the foot anchor, the camera's crops), `Evening_Grade.json` (and its LUT, not used), the ridge mask, its handoff, QA and previews. Kept exactly as delivered; the JPEGs and the GIF are references only. |
| `sprites/ui/story/emvori/evening-*.webp`, `evening-ridge-mask.png` | Stop 05's pictures, graded with `Evening_Grade.json` once, ahead of time: the valley, the foreground and the return terrace (75 %, cut as the day's), the four hawk poses (the glide mirrored), and the ridge mask over the return's box. |
| `stop-06/` | The owner's stop-06 package (Drie banden): `EMVORI_Stop_06_Three_Bonds_5334x3200.webp` (Dazek's command to Borzun, Kesru in Esku's closed cage, Tyvu's hand empty; ungraded, RGBA, on the same canvas), `Three_Bonds_Sequence.json` (the crops, the clause order, the free hawk's 41 samples), its handoff, QA and previews. Kept exactly as delivered; the JPEGs and the GIF are references only. |
| `sprites/ui/story/emvori/evening-bonds-*.webp`, `evening-hawk-free.webp` | Stop 06's middle plane (75 %) and Aevro's glide as painted, graded as stop 05's. |
| `js/story-emvori.js` | The preview's pictures and stops, in the story panorama's own format (`docs/story-panorama.md`). |

**Why the derivative is in two halves.** One picture of 17 million pixels is just over what an iPhone safely decodes at
once.

## How it's laid out

**Scale.** The valley sits at 724 / 3200 = 0.22625 world units a pixel, the same scale as the story now. So:
- the valley is 1206.82 x 724 world units;
- the panorama's view height is the valley's height.

**Depths.** (The valley and the foreground are shown at 75 % since stop 05, like the rest.)

| Depth | What | Pace |
|---|---|---|
| Background | The valley | A slower depth (factor 0.92), as the family's package asks: registered exactly at each stop, a little behind between them; its transform carries straight on from stop 01 to stop 02 |
| Main | Each stop's own terrace from stop 03 on (stops 01 and 02 are scenes of their own, below) | On the valley's own canvas: the same scale, origin and aspect |
| Foreground | The leaves, flowers and rocks | A little ahead of the camera between the stops (factor 1.1); exactly as composed at each stop |

**The new valley and the old figures.** The new valley keeps the composition of the earlier one, so the figures and
foreground of stop 01 fall in place:
- the aspect is 1.6669 against 1.6684;
- the mountain chain, the twin waterfall, the river and the settlement are all where they were.

**The stops.**

| Stop | Camera on | Words |
|---|---|---|
| 01, the family at peace | Its own picture (see below): x 220 to 620 of its pixels as it's told | The official words of stop 01, unchanged, in the package's three fragments |
| 02, Tyvu's homecoming | The same picture as stop 01, reached without a break (see below): x 1700 to 1950 of its pixels as it's told | The words of the continuous sequence, in two fragments |
| 03, Drie geschenken (the gifts) | Stop 04's terrace: the hawk with Narevima and Tyvu; Dazek and Borzun; Esku and Kesru; back to Narevima and Tyvu (see below) | The approved words, sentence by sentence |
| 04, Vrijlaten (the release) | The question in stop 03's last view, then right to Narevima and Tyvu with the answer; the view from above | The approved words, sentence by sentence (see below) |
| 05, Terugkeer (the return) | The approved evening, under a cloud | The approved words; the hawk named only here |
| 06, Drie banden (three bonds) | x 0.2765 on Dazek and the lion; in to Esku and the cage at the second sentence (up to 1.4x); the sky above Tyvu (x 0.75) at the third | The official words, sentence by sentence |

**Loading.**
- At each stop the next stop's pictures are fetched and decoded too, so stop 02 is ready before Continue.
- The opening's three files are 6.7 MB to download (the terrace alone 4.6 MB, lossless as delivered), about 46 MB once
  decoded; they're let go from stop 03 on. Watch how the phone copes.

## Stop 01: the opening, three planes

The owner's package (`opening-three-layers/`) replaces the earlier flat opening: one scene of its own, placed in the
panorama's world right after Sister Ama's room and reached through black (`cut`) from and to the valley, as her room
is. Its three planes share one 4096 x 2048 rectangle, each file scaled to it whatever its own size (1448 x 724 world
units: 724 / 2048 a pixel).

| Plane | File | Depth |
|---|---|---|
| Far: sky and far mountains (opaque) | `opening-far.webp`, 1774 x 887 | keeps behind at 0.2 |
| Middle: the green valley, river, waterfalls, bridges, villages | `opening-mid.webp`, 1774 x 887 | 0.55 |
| Front: Dazek, Esku, Narevima and Tyvu with their whole terrace, rock and shadows | `opening-front.webp`, 4096 x 2048 | 1: moves with the camera, so the four never move apart from their rock |

- **The camera** is the view's left edge, as in the package: x 220 of the picture at the start, 620 at the end; held in
  the picture, so a screen too wide for that travels less (a 540 x 261 column: not at all). Each plane's left edge is
  `220 + (camera - 220) × factor`, measured within a pixel of the 4096 on five screens.
- **The words** are the continuous sequence's three fragments (as the official ones, but "Mijn broers, Narevima en ik":
  Narevima is Tyvu's beloved, Dazek, Esku and Tyvu are brothers), told one after the other at the sequence's pace: the
  second after 3.2 s, the third after 6.2 s more, then 4.6 s to read, as the camera travels from 220 to 620 over those
  14 s, eased softly at both ends.
- **On a phone the picture stays clear of the words**: the picture above (as tall as the screen leaves once room is kept
  for all three fragments, at most 1.22 times the column's width, at least 224 px), the title, words and Continue under
  it on the ground's colour. Only the wordmark and Skip intro lie over its sky. The same on a computer, in the story's
  540-px column.
- **A swipe** looks around: the camera follows the finger calmly, at half its pace, between 220 and 620 (a little stiff
  past them, never past the picture), and stays where it's left; the fragments go on being told, but the story then
  waits for Continue. A swipe on from 620 goes on to stop 02, through the valley.
- **Reduced motion**: all three fragments at once, the camera still at 220, and a swipe moves the three planes as one
  picture (no depth).
- Continue while it's told shows all of it (the camera goes on travelling); Continue again goes on through the valley.
  Stop 01 is reached through black from Sister Ama's side only.

## Stop 02: Tyvu's homecoming, on through the same valley

The owner's continuous sequence (`continuous-01-02/`): stop 02 is in stop 01's own scene. The far distance and the
valley stay as they are, the same files at the same place, held at 0.2 and 0.55 from the one camera (its start 220) all
the way; only the foreground changes, from the four on their terrace to Narevima and Tyvu on their rock
(`continuous-homecoming.webp`, on the same 4096 x 2048 rectangle moved x 1400 on; where a wide view would see its rock end, it keeps with the camera instead: `hold`).

- **The way there** (Continue once stop 01 is told, a swipe on from its end, or by itself after its 4.6 s hold): the
  camera slides on from 620 to 1700 over 6 s, eased softly at both ends, never back, while a near rock
  (`continuous-rock.webp`) crosses the picture from right to left with it. The rock is at least 1.7 times the picture's
  width and as tall as it, an opaque backing (`#687065`) behind its middle 15 to 85 % (its painted middle is only 96 to
  99 % opaque). Half way, while that middle covers the whole picture, the four go and Narevima and Tyvu come, at once:
  the two versions are never seen together. No black, no reset. The words of stop 01 stay, readable in their place,
  until the camera lands; then stop 02's title and words.
- **The picture's height and the words' place** are the same at both stops and all the way between: room is kept for the
  longer of the two stops' words (at most 1.22 times the column's width, as stop 01).
- **At stop 02** the camera travels from 1700 to 1950 as its two fragments are told (the second after 7 s, then 7.4 s to
  read: 14.4 s), held in the picture (a 320-px phone: still at 1283; a 540 x 261 column shows the whole width). Both
  faces stay in view (Narevima's at about x 2393, Tyvu's at 2924 of the 4096).
- **Back** (back, or a swipe back from 1700): the same way, the rock left to right, to 620, where stop 01 ended; stop
  01's words are told again. On to stop 03 the same way (below).
- **A swipe** looks around between 1700 and 1950 as at stop 01.
- **Reduced motion**: no rock and no slide: stop 02's picture, words and camera at once, each stop's words whole.

## Stop 03: Drie geschenken, on stop 04's terrace

The owner's approved 03 to 05 (`stop-03-05-approved/`, its `Sequence_Manifest.json`): stop 03 and stop 04's question are
one camera on one picture, stop 04's terrace (`release-terrace.webp`: Dazek and Borzun on the left, Esku and Kesru beside
them, Narevima and Tyvu with the hawk on the right). It's placed so its first view (x 683 to 1617 of its 1774 pixels,
centred at 1149.84) lies where the way from stop 02 lands: the sequence's 3030 (it used to be 2925), so that the camera
only goes on from where stop 02 ends, on every screen. A screen narrower than the preview's view (a phone) keeps
Narevima's face to Tyvu's, the hawk between them (1085 to 1560 of the plate: the stop's `sees`), so its first view and
stop 04's question view sit a little further right there (834 to 1560 on a 390 px iPhone).

- **The way there** is unchanged: from where stop 02 ended the camera slides on over 6 s while the near rock, mirrored,
  crosses the picture; under its opaque middle the homecoming goes and the terrace comes, at once. No black.
- **At stop 03**, as the preview's keyframes (each move a smoothstep), each figure in view before it's named:

| Time | Camera (the terrace's pixels: left, top, width) | Words |
|---|---|---|
| 0 | the first view, on the hawk with Narevima and Tyvu | "Als dank schonk ze me een havik." |
| 3.1 to 7.7 s | down to Dazek and Borzun (182, 295, 575) | "Dazek had van haar een leeuw gekregen, Borzun." at 6.2 s |
| 9.9 to 12.4 s | to Esku and Kesru (340, 304, 565) | "Esku een raaf, Kesru." at 11.4 s |
| 15.7 to 20.3 s | back to the first view, Narevima and Tyvu | "Ieder dier droeg iets van haar levenskracht." at 15.8 s |
| 21 s | held: stop 04 asks its question in this view, no cut | |

  Each crop is shown whole (fitted inside the picture; a wider screen sees more around it, up to 1.7x the stop's zoom).
- **The picture's height and the words' place** stay the same from stop 01 to stop 05 (room kept for the longest words of
  the five). Where stop 04 had the lower picture, stops 01 to 03 now have it too: 551 instead of 597 px on a 1440 x 900
  desktop, 329 instead of 352 at 375 x 667, 224 instead of 233 at 320 x 568 (390, 428 px phones and a tablet unchanged).
- **Back**: the same way, the rock left to right, to where stop 02 ended.
- **Reduced motion**: no rock and no slide: the words whole at once, the camera in the question's view.

The three gifts picture of the continuous sequence (`continuous-gifts`) is no longer shown; its files are kept.

## Stop 04: Vrijlaten, the release from above

The owner's approved package (`stop-04-release-overhead/`: its preview, `Sequence_Manifest.json`, renderer and
pictures, kept as delivered), as the approved 03 to 05 places it: straight on from stop 03 on the same terrace plate
(`release-terrace.webp`, 1774 x 887), no black (the stop's `continues`), and on to stop 05 under a cloud. Its words are
told one sentence at a time under the picture, in one fixed place (split), the question kept first:
1. "'Moet ik hem opsluiten om hem bij me te houden?' vroeg ik.", in exactly stop 03's last view, the camera still. The
   hawk stays on Tyvu's hand: the plate is a still painting.
2. Narevima's answer, 4.4 s later (the preview's 21 and 25.4 s), the camera easing right to Narevima and Tyvu as she
   speaks (to 1380 of the plate, 3.85 s, smoothstep: a little further than the preview's 1301, so a phone keeps Tyvu's face).
3. 2.83 s after the answer the near rock (the same as between stops 01 to 03, at least twice the picture's width, its opaque
   backing behind its middle) crosses from right to left in 2.04 s, as the preview's. Half way, while its opaque middle
   covers the whole picture, the view from above comes in and, at the same moment, "Ik hief mijn arm. De havik vloog
   over de vallei en verdween achter de bergen." The takeoff happens behind the rock: no new arm movement or takeoff is
   drawn.

**The view from above** is the preview's own composition (`render_preview.py`), laid over the whole picture: its
720 x 684 picture cover-fitted to ours and centred. The ridges and the river valley (`release-over-terrain`) slide
slowly under the hawk with the mist on them (four wisps drifting a little more), two cloud wisps drift fast across
below him, and the hawk (`release-over-hawk`: his back and wings, seen from above) glides from lower
left to upper right, a little smaller as he climbs, with a slight arc and bank; 5.96 s, then held to be read (3 s), then
on to stop 05 through black. The hawk keeps to the reference's height (so in a picture much wider than tall, cut at
top and bottom, he flies a little smaller) and stays whole in view on every screen: measured 35–45 % of the picture's
width on phones, tablets and a desktop (145–176 px on a 390 x 844 iPhone, 168–204 px at 1440 x 900), 15 % on a phone
turned sideways (844 x 390, a picture only 224 px tall).

- **Continue** while it's told shows all of it at once: the view from above at its end. **Back** goes to stop 03
  (no overhead left); stop 04 is told again when you come back.
- **Reduced motion**: still pictures, the sentences still one at a time: the terrace at Narevima and Tyvu, then, with
  the last sentence, the view from above faded in (0.7 s), still (the hawk half way along his path). No rock.
- **Pictures**: all lossless WebP made from the package's PNGs, pixel for pixel; the earlier stop 04 (release-left and
  -right, the hawk's takeoff and glide over the valley) is no longer shown, its files kept.

## Stop 05: Terugkeer, under a cloud from the view from above

The owner's approved package for 04 -> 05 (`stop-04-05-cloud/`: its prompt, README, `Sequence_Manifest.json`, the
approved MP4 and its two PNGs, kept unchanged) gives the way from stop 04's view from above to stop 05's evening.

**The cloud** comes from where the hawk flew, upper right, and drifts at one size down to the lower left over the view
from above while the hawk is still flying. In the story playing by itself it sets off 3.06 s into his flight, as the
preview does (9.81 - 2.90 - 3.85). It is laid out exactly as the manifest says, in the preview's 720 x 684 picture
(cover-fitted to ours and centred, as the view from above):
- the cloud is made ahead by `python3 tests/emvori-cloud.py` and only the cloud: alpha 232 and over made opaque, turned
  62 degrees anticlockwise, alpha 249 and over opaque again;
- it is shown at 1.76 times its pixels, centred at (360 + 0.63 q, 342 - q), with q going from 1980 to -1980
  (smoothstep over 5.7 s, after 0.05 s);
- checked against the MP4 frame by frame: the same cloud in the same place.

**The change** comes only while the cloud covers every pixel of the picture:
- measured from its alpha, that is from q 170 to -750 (0.458 to 0.689 of its way, 2.74 to 3.68 s);
- the change comes from half way on, at 2.9 s as in the preview;
- a cover-fitted picture of any shape shows only part of the reference picture, so the cover holds on every screen.
  The browser test checks it again from the cloud's own pixels, on a phone, a 320 px phone and a desktop, both ways.

**The evening** is the approved 03 to 05's finished plate (`evening-return`, lossless WebP pixel for pixel; the earlier
`evening-perched` is kept, no longer shown), a scene of its own beside the terrace:
- Narevima and Tyvu in their places on the right, leaning to the hawk; he has already landed, lower on Tyvu's forearm,
  and is smoothing his feathers: no bird flies or lands;
- "Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken." is
  told as it changes;
- the view's left edge eases from 825 to 837 of its pixels over 4.3 s as the cloud goes (the approved crop).

The picture's height and the words' place stay as at stop 04 throughout:
- the room for the words is the longest told while the cloud passes: all of stop 04 and stop 05's first sentence;
- stop 04's layout is unchanged;
- stop 05's later sentences (after the reveal, not part of this step) make the page longer on a phone or a desktop:
  Continue is then below the screen, a scroll away.

**Back** goes the other way, the cloud from lower left to upper right, to the terrace (stop 04 told again).

**Reduced motion**: no cloud; the evening at once, its words whole.

**On to stop 06** through black.

The earlier stop 05 (the graded return terrace, the hawk flying back and landing, preening and looking up, the camera in to
the two) is no longer shown; its files are kept, with its package in `stop-05/`.

## Stop 06: Drie banden

One stop, three sentences, the camera following the bond each names, left to right:
1. "Dazek verlangde gehoorzaamheid van Borzun.": on Dazek's hand and the lion (the package's portrait crop);
2. "Esku hield Kesru gevangen om diens vermogens te onderzoeken.": eased in to Esku, the closed cage, his supporting
   palm and the raven;
3. "Ik liet Aevro gaan waar hij wilde.": over to the open sky above Tyvu; once the camera is there, Aevro (the painted
   glide only, faded in) glides off along the package's path, shrinking, behind the ridge's mask from p 0.5, gone at
   its end. He's seen only in this sentence.

The evening is stop 05's, already there: the evening valley and foreground simply stay (no second dusk), and only the
middle plane changes, from the return to the three bonds. Nothing is added to the pictures: no labels, no panels, the
cage never opens. Reduced motion, or Continue, shows all of it at once, on the sky above Tyvu.

**Memory at stop 06**: the valleys, the evening foreground, the return (next door), the bonds and Sister Ama's room,
about 230 MB.

After them, Sister Ama's room is reached through black, as in the story now. This is only so the preview ends the way
the story does (your name, then Choose Your Path).

## Checked

On an iPhone screen (428 x 746, 3x) and on a desktop:
- no bare spot anywhere the camera goes;
- no errors;
- the blank line in stop 01's words kept.

`tests/story-panorama.test.js` now runs the preview on its four screens too, and stops 03 to 06 on an iPhone, a
desktop (05: a 320 px phone) and with reduced motion (their sentences, the camera on each gift, one hawk at a time, the poses, the mask,
Continue).

Sharpness, as magnification on the iPhone:
- the valley, the family, the homecoming and the foreground: all 0.70x on a 428 px wide iPhone, 0.62x at 390 px (sharp: the files have more pixels than needed).

## Still to come

- The rest of the narration revised to the approved relationships (stop 05 still says "Mijn zuster glimlachte").
- A wing cycle for the hawk (stops 04 to 06 have painted poses only).
- Memory and frame rate measured on a real iPhone.
- Stop 05 after the evening's reveal (its later sentences on the one evening plate; they push Continue below the screen
  on a phone and a desktop) and stop 06: painted key poses only. Stop 07 isn't delivered yet.
- The game's name on screen: the wordmark still says SORTIA.
- Whether, and when, EMVORI replaces the current story.
