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
| 03, Drie geschenken (the gifts) | x 0.69 on the hawk, Narevima and Tyvu; x 0.28 (Dazek and the lion) at "Borzun"; x 0.43 (Esku and the raven) at "Kesru"; back to 0.69 at the last sentence | The official words, sentence by sentence |
| 04, Vrijlaten (the release) | x 0.705 for the talk, then x 0.775 as Tyvu raises his arm | The official words, sentence by sentence (see below) |
| 05, Terugkeer (the return) | x 0.775, where stop 04 ended; in to Tyvu and Narevima at the question, to her smile at the end | The official words, sentence by sentence; the hawk named only here |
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

## Stop 03: Drie geschenken, on through the same valley

The owner's continuous sequence (`continuous-01-03/`): stop 03 is in the same scene as stops 01 and 02. The far distance
and the valley stay, the same files, still at 0.2 and 0.55 from the one camera (start 220); only the foreground changes
again, from Narevima and Tyvu on their rock to the three gifts (`continuous-gifts.webp`, 1774 x 887, kept pixel for pixel
as lossless WebP: Narevima and Tyvu with the hawk on the left, Dazek and Borzun in the middle, Esku and Kesru on the
right), on the same 4096 x 2048 rectangle moved x 1950 on. That reaches past the opening's own edge, so the world goes on
there; where the far distance and the valley would show their own right edge they keep with the camera instead
(`depth` planes never show past their edge, `docs/story-panorama.md`).

- **The way there** (Continue once stop 02 is told, a swipe on from its end, or by itself after its hold): the camera
  slides on from where stop 02 ended to stop 03's first framing over 6 s, eased softly at both ends, never back, while
  the same near rock, mirrored (`flip`), crosses the picture from right to left. Half way, while its opaque middle
  covers the whole picture, Narevima and Tyvu on their rock go and the gifts come, at once: never both. No black. On a
  phone that's a short, slow slide (1950 to about 2090 of the view's left edge); a wide screen, which sees most of the
  picture, slides further in the same 6 s.
- **The picture's height and the words' place** stay as at stops 01 and 02 (room kept for the longest of the three
  stops' words).
- **At stop 03** the four fragments come at the manifest's times (0, 9.05, 17.32, 20.52 s), and the camera, each way a
  smoothstep as the manifest's, starts on the hawk with Narevima and Tyvu, arrives at Dazek and Borzun as Borzun is
  named, at Esku and Kesru as Kesru is named, then drifts a little on to the end (6.6 s), held 3 s more for reading.
  It's framed on the figures' middles (x 2925, 4450, 5450 and 5530 of the sequence's 4096 pixels) rather than the
  manifest's left edges (2110, 2790, 3720, 3880): on a phone's narrower picture those left the lion's head and the raven
  out. On a wide screen, which sees the whole family, the camera travels less.
- **Back**: the same way, the rock left to right, to where stop 02 ended. **On** to stop 04 through black, as before.
- **A swipe** looks around between the stop's framings.
- **Reduced motion**: no rock and no slide: the picture, the words and the camera at once.

The earlier gifts picture (`gifts-left`/`gifts-right`) is now only behind stop 04's talk, until "Ik hief mijn arm".

## Stop 04: Vrijlaten, the release from above

The owner's approved package (`stop-04-release-overhead/`: its preview, `Sequence_Manifest.json`, renderer and
pictures, kept as delivered). A scene of its own, reached through black from stop 03 and on to stop 05 through black:
its terrace plate (`release-terrace.webp`, 1774 x 887, Narevima and Tyvu on the right, the hawk on his right hand),
placed in the world right after the gifts. Its words are told one sentence at a time under the picture, in one fixed
place (split), the question kept first:
1. "'Moet ik hem opsluiten om hem bij me te houden?' vroeg ik.": the camera starts easing right across the terrace
   (from the middle of the preview's first view, x 1149 of the plate, to 1380, Narevima and Tyvu; 8.2 s in all,
   smoothstep). The hawk stays on Tyvu's hand: the plate is a still painting.
2. Narevima's answer, 3.4 s later, as the camera goes on.
3. 3.78 s later the near rock (the same as between stops 01 to 03, at least twice the picture's width, its opaque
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
  through black (no overhead left); stop 04 is told again when you come back.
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

**The evening** is the package's finished plate (`evening-perched`, lossless WebP pixel for pixel; its dusk painted in),
a scene of its own beside the terrace:
- the hawk is already on Tyvu's arm in its first frame: no bird flies or lands;
- "Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm" is told as it changes;
- the view's left edge eases from 821 to 833 of its pixels as the cloud goes (the preview's crop).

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
