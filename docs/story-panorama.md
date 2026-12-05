# The story panorama

The story before a new character (the cards, Sister Ama, then Choose Your Path) is told over one panorama. The engine is
`js/story-panorama.js`. What it shows lives in two plain files, so new pictures and a new story need no code:

| File | What it holds |
|---|---|
| `js/story-manifest.js` | `STORY_MANIFEST`: the pictures (the world, its depths and their planes) |
| `js/story-script.js` | `STORY_SCRIPT`: the camera stops with their titles and words, the opening, Sister Ama's lines |
| `js/story-demo.js` | `STORY_DEMO`: a complete placeholder manifest and script that use every feature |
| `tests/story-placeholders.py` | draws the demo's placeholder PNGs into `sprites/ui/story/demo/` |
| `tests/story-panorama.test.js` | the browser test (both panoramas, four screens) |

`Intro` in `js/game-ui.js` tells the story and drives the camera; the login before it and Choose Your Path after it are
unchanged.

## Looking at it

- `index.html?story`: the story as it is (in browser tests the story is skipped unless `?story` is given)
- `index.html?story&storydemo`: the placeholder demonstration
- `index.html?story&emvori`: EMVORI's opening in preview (`js/story-emvori.js`, `docs/emvori/README.md`)
- add `&storydev`, or press **Shift+D** while the story is open: the development view

## The world and the camera

- **One coordinate system.** Every plane and every camera stop is in world units. `world: [width, height]` is the
  world's size; it never grows: planes may reach past it (room for parallax and overscroll), and overlapping planes
  don't change it.
- **Scale.** The column shows `view` world units of height at zoom 1. The scale (css px per world unit) is the column's
  height divided by `view`, times the stop's zoom. The width follows from the screen.
- **Camera stops.** `at: [x, y]` is the world point the camera centres on, `zoom` how close (1: `view` high). A stop is
  held so the view never shows past the world's edges, so a stop near an end settles where the world allows.
- **Depths.** At most three, back to front: `background`, `main`, `foreground`. They all follow the one camera; `factor`
  sets the pace (1 with the main depth, below 1 falls behind as if far away, above 1 runs ahead as if near).
- **Parallax** (`parallax` in the manifest):
  - `'stops'` (the default): at every stop each depth shows its planes exactly where they're placed, so the composition
    at a stop is as painted. Between two stops the depths drift apart and meet again: a depth's camera is
    `x + (factor − 1) · (b − a) · sin(π t) / π`, where `a` and `b` are the stops' positions and `t` runs from 0 to 1
    between them (the same for y).
  - `'anchor'`: classic parallax around `anchor` (default: the world's middle): a depth's camera is
    `anchor + (camera − anchor) · factor`. Pictures line up only at the anchor; every depth needs room for its whole way.
- **Moving.** Continue, the arrow keys and a swipe all move the same camera: a swipe follows the finger (stiff past the
  ends, at most 48 css px, never past the world), and lands on the next stop or glides back. The text and controls stay
  where they are. With reduced motion the camera goes straight to a stop, and there's no opening zoom and no snow.
- **The opening** (`opening` in the script): the camera starts `zoom` times closer and settles back over `ms`, after
  `delay`. Anything you do settles it at once.

## The manifest

```js
const STORY_MANIFEST = {
  world: [3000, 1000],          // world units
  view: 900,                    // world units of height shown at zoom 1
  parallax: 'stops',            // or 'anchor' (with anchor: [x, y])
  layers: {
    background: { factor: 0.55, planes: [ /* ... */ ] },
    main:       { factor: 1,    planes: [ /* ... */ ] },
    foreground: { factor: 1.3,  planes: [ /* ... */ ] },
  },
};
```

A plane:

| Field | Meaning |
|---|---|
| `id` | its name (the development view shows it) |
| `src` | the file under `sprites/` (PNG with transparency, WebP or JPEG) |
| `x, y, w, h` | where it lies and how big, in world units, in its depth's own place |
| `z` | order among the depth's planes (higher in front; default: the order listed) |
| `cover` | `true` if it's opaque all over, or `[x, y, w, h]` (or a list of those) for the parts that are (world units); the gap check uses these |
| `clip` | `[x, y, w, h]`: only this part of the plane is shown (world units), e.g. where a scene of its own lies over it |
| `fromStop`, `untilStop` | a plane of one state of a scene (stop indices): shown only from / up to that stop of the story, fading in and out where it lies (none with reduced motion); the camera doesn't move for it |
| `drift` | `{ x, y, stop, reach }`: a small shift of its own, at most `x` and `y` world units: none at that stop (its index), growing smoothly as the camera moves away, full from `reach` units on (default: the nearest other stop), never more wherever the camera goes; none with reduced motion. For a view through a window: the frame stays, the view behind moves |
| `depth` | `{ factor, stop }`: a depth of its own for a scene of its own (EMVORI's opening: three planes on one picture's rectangle). With the camera at that stop it shows as placed; as the camera moves across the stop's framings (its `at` and `looks`) it keeps behind by `factor` (0.2: a fifth of the way), `x = at + (camera - at) × factor`; outside that range it moves no further. `through: k`: a scene the camera slides through over several stops (EMVORI's 01 and 02) keeps the one start and spans the framings of stops `stop` to `k`. Never past its own edge: where it would show it, it keeps with the camera (EMVORI's far distance behind stop 03, beyond the opening's rectangle). None with reduced motion: there its planes move as one picture (held the same way). The gap check knows it. `{ factor, anchor }` instead: a plane of a way of its own (EMVORI's three depths), exactly where it's placed with the camera at `anchor` and `(camera - anchor) × (1 - factor)` off elsewhere, never held; none with reduced motion. With `edge: true` the anchor is where the view's left edge is, not its middle (a package that gives `x = start - camera × factor` with the camera at the left edge: EMVORI's golden dragon) |
| `hold` | `true`: a plane that never shows its own edge where it is wide enough to fill the view: past it, it keeps with the camera (EMVORI's stop 02 and 03 foregrounds: a wide view, at stop 02 or on the way to 03, would otherwise see the ground of their rock end in a straight line, as the sequence's preview holds them). Planes with `depth` are held the same way. |
| `instant` | changed at once, never faded (a scene reached only through black) |
| `beat`, `untilBeat` | with `fromStop`/`untilStop`: shown only once that sentence's cue has come at that stop (`beat`), or only until it has (`untilBeat`); fading in 450 ms |

A flight: `{ kind: 'flight', id, stop, show, x, y, w, h, z, unit, ms, switchAt, poses, sprites, path, mask }`, a bird
flying off along a drawn path, at stop `stop` only. `x, y, w, h` is the box it flies in (world units); `path` its
samples `{ x, y, w }` in the source canvas's pixels (`unit`: world units a pixel), `w` the bird's width there;
`sprites` a picture per pose (`src`, `size`, `pivot` in the picture's pixels, the point on the path); one pose at a
time, the first until `switchAt` (0 to 1), the next after; never two birds. `mask: { src, from }`: an alpha mask over the
box (stretched to it) from `from` on, so it can go behind a ridge. `show: 'start'` shows it held at the start from the
stop's arrival, `'raise'` only from that cue. `show: 'fly'` shows it only from the cue `fly`. It flies (`ms`) on the cue `fly` (after the camera arrives, when that sentence also has a `look`); with reduced motion it's gone at once.
A path's samples may carry their own `p` and `pose`; `stay: true` keeps the bird settled at the end (`endPose`: its
pose when the stop is shown all at once); `mask.until` masks it only up to a point. A plane's `fade` (ms) slows its
change of state. The test helpers `flightAt(id, at)` and `flight(id)` hold it at a point and read it back.

A fill: `{ kind: 'fill', id, x, y, w, h, z, cover, fill }` (no picture: a css colour or gradient), for where the view may
reach past a scene's picture.

A light: `{ kind: 'glow', x, y, size, delay, tone }` (x, y its middle; `tone`: `'dim'` or `'candle'`, or none).

**Planes that meet.** Planes can meet side by side and one above another, and can overlap. Lay them out from one
master picture cut into pieces, and let neighbours overlap by a few units (the demo uses 40): the engine snaps every
plane's edges outwards to whole device pixels, and an overlap of identical pixels never shows.

**Sharpness.** Every picture is drawn from its own file at its own resolution: the engine never shrinks, re-encodes or
redraws a picture. A plane looks sharp when its file has at least `w × scale × devicePixelRatio` pixels across. On an
iPhone in Safari (746 css px high, 3x) with `view: 724` that's about 3.1 file pixels per world unit, or 3.9 in the
installed app (926 px high). The development view shows every plane's magnification; above 1.05x it's stretched.

## The story script

```js
const STORY_SCRIPT = {
  opening: { zoom: 1.09, ms: 10000, delay: 1400 },
  stops: [
    { title: 'The Broken Seal', text: '…', at: [217, 362], zoom: 1, snow: false, mist: true },
    // ... as many as wanted; the last stop is where Sister Ama talks (its text isn't shown)
    { title: 'Sister Ama', at: [1955, 362], snow: false, mist: false },
  ],
  ama: { ask: '…your name?', talk: ['“$name, …”', '…'] },
};
```

A stop can have a `frame: [x, y, w, h]` (world units): a scene of its own that the view must stay inside. The camera
comes in just close enough for it to fill the screen on any shape of screen, and `at` is held within it (Sister Ama's
room uses this, held at its top so she stands above the words).

A stop can have a `keep: [x, y, w, h]` (world units): what must be seen whole above the words. The story gives the
panorama the part of the screen the words leave free (from under the wordmark to above the title); the view moves from
where it would be no more than needed to hold `keep` in it, and the camera comes a little closer if the frame allows no
room. `below` lets the view reach that many world units under its frame, where the words' dark shade covers the screen
(a fill plane carries the picture's dark foot on there). On a screen too short for it all, `keep`'s foot stays clear of
the words.

Two stops with the same camera are two states of one place: Continue, back or a swipe between them don't move the
camera; the pictures of the next state are decoded first, then fade in (`fromStop`) as the words change.

A stop can have `cut: true`: it's reached (and left) through black instead of a glide. The picture fades to black
(550 ms), holds a moment, the camera and the scene change while it's black, and the new place fades in (750 ms); with
reduced motion it changes at once. A swipe towards it doesn't move the camera, and the story playing by itself glides only
up to the stop before it, then goes on through black. Sister Ama's room uses it: from the bridge the camera never glides
across the landscape's end into her temple (losing consciousness, waking).

A stop can have `looks: { name: [x, y] | [x, y, zoom] | { fit: [x, y, w, h], max } }`: more framings of the same
stop, which a beat's `look: 'name'` eases the camera to (over its `ms`; `fit`: as close as that part still fills the
column's width or height, at most `max`), and `then: [x, y]`: the framing the cue `raise` glides to (1.1 s); the depths
meet exactly at each framing at the stop's own zoom (closer ones are passed through). A beat's `pose` shows the stop's
settled bird in another pose. And `beats`: its words told sentence by sentence, `[{ text, cue, look, ms, wait, hold }]` (joined,
they're `text` exactly): each shows after the one before has had time to be read, or after its `wait` (ms). A cue
`raise` moves to `then` and shows its `beat` planes, `fly` sends the stop's flights off (the wordmark and the top shade
fade while it flies); Continue while it's told shows all of it at once (cue `end`: the camera at `then`, the flights
gone), Continue again goes on. Reduced motion shows all of it at once. Pictures of a state (`fromStop`/`untilStop`) are
fetched only for the stops either side and let go further away.

A stop can have `edge: 'left'`: its `at` and `looks` give where the view's left edge is, not its middle (a picture's
own camera, as EMVORI's opening: x 220 to 620 of its pixels); held within its `frame` all the same, so a wide screen
travels less. A beat's `travel: true` makes its `look` a slow travel across the picture while the stop is told (eased
softly at both ends; `travel: 'steady'`: an even pace, only its first and last fifth eased, for a camera that goes on
without stopping, EMVORI's): shown all at once (Continue), the stop leaves the camera on its way; with reduced motion there's
none. A stop with nothing left untold goes on at once with Continue, a swipe or an arrow key, also mid-travel. `split: true` keeps the picture clear of the words: the picture above (`--si-pic`: as tall as the screen leaves
once room is kept for all of its words, at most 1.22 times the column's width, or `split: { max }` times it, at least 224 px), the title, words and
way on under it on the ground's colour (`css/intro.css`, `.si-split`); laid out again only while the story is black, so
it goes with `cut`. `explore: true` makes a swipe look around the stop instead of turning: the camera follows the
finger at half its pace between the stop's own framings (a little stiff past them, never past its picture) and stays
where it's left; the words go on being told but the camera is yours, and the story waits for Continue. A swipe on from
its far end (or back from its start) turns as ever.

A stop with `sweep: { ms, src, size, solid, fill, flip }` is joined to the stop before it in one scene, without a cut (EMVORI's
02 after 01, and 03 after 02 with the rock mirrored: `flip`): going on, the camera slides there over `ms` (eased softly at both ends) while a near rock (`src`, `size` its
file's pixels) crosses the picture from right to left, at least 1.7 times the picture's width and as tall as it, an
opaque backing (`fill`) behind its middle (`solid`: the share of its width from and to). Half way, while that middle
covers the whole picture, the story changes to the stop (the planes of its state, `instant`, at once), so two versions of
a figure are never seen together; back the same way, the rock left to right, to where the stop before ended. The words
of the stop left stay readable in their place until the camera lands. The two keep one picture height and one place for
the words (room kept for the longer of their words). Autoplay goes straight on through it; reduced motion: no rock, at
once.

A stop with `wipe: { ms, src, size, solid, fill, wide }` has the same rock cross it without moving the camera's way: the
beat with `cue: 'release'` starts it, and while its opaque middle covers the whole picture (`wide`: the rock at least that
many times the picture's width, so the cover lasts a few frames on a short crossing) the stop's second state comes (beat
`release`) and that beat's words are shown, not before. With `overhead: { ms, ref, terrain, mist, mistDrift, clouds,
cloudsDrift, hawk, still }` that state is a view from above over the whole picture (in the picture's place, not the
world's): a composition in a `ref` picture of [w, h] px, cover-fitted and centred, its ground, mist, clouds and bird moved
along p 0 to 1 over `ms` (EMVORI's stop 04, as its package's renderer); Continue shows it at its end, reduced motion at
`still`, faded in. `stillBeats: true` tells a stop a sentence at a time even with reduced motion (each change a still
picture).

A stop with `cloud: { src, size, scale, ref, delay, ms, from, to, cover }` is reached from the stop before (and left
back to it) under a cloud: two scenes, the camera not travelling. The cloud moves in the `ref` picture's place over the
whole picture (cover-fitted and centred, as an overhead): from its centre at `from` to `to`, at one size (`scale` times
its file's `size`), after `delay`, over `ms` (smoothstep); back the other way. While it covers every pixel of the `ref`
picture (`cover`: the share of its way, from and to, measured from its alpha) and from half way on, the camera is put
at the other stop and its planes change at once. That stop's words are told from there, while the cloud drifts off.
The two keep one picture height and one place for the words; the room counts only the cloud stop's first sentence (what's
told as it passes). Autoplay goes straight on through it; reduced motion: no cloud, at once (EMVORI's 04 to 05).

A stop's `sees: [x0, x1]` is what of the world its view must take in across, at its `at` and its plain looks, where the
screen is too narrow to show all of it around them: the camera moved over no more than needed (EMVORI's 03 and 04 keep
Narevima's and Tyvu's faces on a phone).

A stop with `continues: true` goes straight on from the stop before on the same picture: no cut, no rock; the camera
keeps where the stop before ended (it ends in this stop's first view), the two keep one picture height and one place for
the words, and autoplay goes on at once (EMVORI's 03 to 04).

A beat with `page: true` starts a page of its own: the words before it go, so only the page told now shows (EMVORI's
panorama: each of the package's frames a page). A stop told in pages is told a page at a time even with reduced motion;
Continue, the right arrow key and a swipe turn to its next page at once, back to the one before (the camera to that
page's framing), and coming back to it from the stop after shows its last page. The room under the picture is kept for
its longest page.

Every stop but the last is a card (a dot each in the progress row). `snow` and `mist` say what weather is drawn in front
at that stop; between stops it fades from one to the other.

## The opening: the seal, the mill and the refugees, one joined block

`sprites/ui/story/opening/` holds the owner's packages (sortia-opening and sortia-oakvale-aanvulling, both in two
parts), their PNGs unchanged: one world of 7087 x 3200 of their pixels, placed at 724 / 3200 = 0.22625 world units a
pixel against the world's left edge (x 0 to 1603.43). Five tiles meet edge to edge, see-through only in their sky:
`02-zegel-links` (the seal), `04-overgang` (the way between), `09-molen-midden` (the mill), `10-overgang-molen-vluchtelingen`
(the road on) and `11-vluchtelingen-rechts` (the refugees, Oakvale beyond). Behind them, in a depth of their own (`background`, factor 1:
the main camera's pace and scale, as the package asks), the far mountains: four sky tiles (`12` to `15`), one continuous
sky at its package place -64, -64, 7215 x 1228 of its pixels, all four with one shared drift (`drift.between: [0, 2, 4]`):
none at the seal, the mill or the refugees (and so none at The Last Crossing and The False Signal, at the refugees' place too), at most 7.24 x 5.43
world units between them. Everything else of the landscape, the state patches included, is the main depth.
The seal broken is two patches (`03-zegel-breuk-links`, `05-overgang-breuk`) fading in together from the second stop on.

Stops: The Seal and The Broken Seal share one camera (`at` x 189.94, the package focus; `keep` the ring; `below` 200 with
the dark fill `seal-foot`); The Hollow Host centres on the mill (x 841.32: the package camera x 2979 plus half its view);
The Road to Oakvale on the refugees walking there (x 1379.56: the package camera x 5358 plus half its view). All are
framed by the block.

The Last Crossing is a second state at the refugees' place (the owner's sortia-last-crossing-aanvulling), the camera
still: the rescue, `01-reddingsmoment` (1957 x 1500 at 5130, 800 of the block's pixels) and the far watchman
`02-wachter` (48 x 43 at 6608, 574), over the walking refugees in the main depth, fading in together (900 ms), gone
again going back to The Road to Oakvale.

The False Signal is a third state at that place (the owner's sortia-false-signal-aanvulling): `01-vals-signaal`
(1957 x 1500 at the same 5130, 800), the goblin with the lantern and the wolf behind him, over the rescue (which stays
shown beneath it, so the walking refugees never show through), fading in as its words come, the camera still; back to
The Last Crossing, only it fades out.

The whole outside world is this one landscape: the seal, the mill, the refugees and Oakvale. The old night scene (the
blue bridge, the traveler, the old goblin and wolf, the tree, the mountains behind it) is no longer in the story; Sister
Ama's room follows straight after it (x 1603.43), so the world is 2010.91 wide. The way from Oakvale into her temple is
through black (her stop's `cut`), so the hard edge where the landscape ends is never seen.

## A scene of its own: Sister Ama's room

`sprites/ui/story/ama/` holds the owner's two-layer package (sortia-ama-parallax-v1): `02-ama-tempel.png` (1801 x 3200,
see-through only in the window's panes) and `01-raamuitzicht.png` (the view through the window, 846 x 1860, placed in
the package at x 1251, y -60, 600 x 1320 of the room's pixels). In the world the room is scaled to the panorama's
height (724 / 3200 = 0.22625 world units a pixel) against its right edge, so: room x 1603.43, y 0, 407.48 x 724; view
x 1886.47, y -13.58, 135.75 x 298.65, behind the room (z), drifting at most 24 x 16 of the room's pixels (5.43 x 3.62
world units). Both are kept as the package's PNGs (no recompression). The room's `cover` lists its opaque parts (all but
the window), the ground strip in front is clipped where the room begins, and Ama's stop has the room as its `frame`.

## Pictures fetched ahead

Planes are fetched only when needed: those of the stop being shown and the stops either side, and before every move
the pictures along the way are fetched and decoded (for at most 0.9 s), so the camera never glides onto a blank. The
gate's loading screen fetches the first two stops' pictures. Pictures get their own versions (`sprites/versions.js`):
run `node tests/sprite-versions.js` after adding or changing them.

## The development view

- every plane's edges, coloured by depth (background blue, main yellow, foreground pink; solid: `cover`, dashed: not)
- its file's size and its magnification now (green ≤ 1.05x, orange up to 1.5x, red above, or "missing")
- where planes of one depth overlap (shaded)
- the camera's frame at every stop (white, dashed) and the world's edge
- where the screen shows nothing right now (red cells)
- a panel: the column, the device pixel ratio, the camera, the scale, the depths, the planes in view, and whether
  anywhere along the camera's whole way (every stop, between them, overscroll, the opening) would show a gap

## Filling it in

1. Put the pictures in `sprites/` and run `node tests/sprite-versions.js`.
2. Describe them in `js/story-manifest.js`: the world, the view height, each depth's factor and planes (mark the opaque
   ones `cover`).
3. Put the stops, titles and words in `js/story-script.js`.
4. Open `index.html?story&storydev`, go through every stop: no red cells, "gaps on the way: none", every plane in view
   at or below 1.05x on the phone you care about.
5. Run `node tests/story-panorama.test.js`, then `node tests/onboarding.test.js`.

## Bastion at the first night crossing

The stop after The Hollow Host is **Bastion Holds the Crossing**, before The Road to Oakvale. It introduces the player as
a refugee and shows a Bastion protecting the escape. The road explains the sleepless journey before the collapse at Oakvale.

The four original `ui/proef/bastion/` PNGs are reused unchanged at 724/3200 world units per source pixel. The local
scene's origin is [1144.373125, 0]; its frame is 413.81125 by 724. It temporarily covers the road at stop 3 and is
absent at all other stops. No painted seam to the neighbouring pictures exists: entering and leaving uses `cut`, even
when two stops share a camera. This is a change of time/place through black, not an approved continuous painted join.

The forest, framing tree and fixed terrain/figures are three independently placed depths within the main composite,
drawn above the existing landscape. The fixed depth is still two 1829 by 1800 strips at local y=0 and 1400. No
new image, recompression, blur or separate motion of the bridge/characters is introduced.

Optional plane fields: `instant: true` disables state-opacity transitions for pictures exchanged under the black veil.
`look: {x, y, stop}` gives maximum pointer parallax in world units at that stop only. `panorama.look(nx, ny)` accepts
normalised coordinates bounded to [-1,1]; letting go, leaving, changing stops and reduced motion reset it. The forest
uses 7.24 by 5.43 units (32 by 24 source pixels), the tree 2.715 by 1.81 (12 by 8); both fixed main strips use zero.
Horizontal story swipes and cut transitions take priority. No idle animation loop is added.
