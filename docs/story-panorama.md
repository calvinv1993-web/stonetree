# The story panorama

EMVORI's opening (The Age of Legends, `docs/emvori/README.md`) is told over one panorama. The engine is `js/story-panorama.js`; what
it shows is plain data in `js/story-intro.js` (`STORY_INTRO = { manifest, script }`). `Intro` in `js/game-ui.js` tells
it and drives the camera; the login before it and Choose Your Path after it are their own.

| File | What it holds |
|---|---|
| `js/story-intro.js` | `STORY_INTRO`: the pictures (`manifest`) and the stops (`script.stops`) |
| `js/story-fire.js`, `js/story-city.js` | the renderers of stop 2's fire (`EmvoriStop02`) and stop 3's city (`EmvoriStop03`), each drawn on a canvas of its own over the picture |
| `tests/story-panorama.test.js` | the browser test (four screens, every frame of the dragon, the fire, the controls, no old files) |

In browser tests the opening is skipped unless the address has `?story` (and plays by itself only with `&autoplay`).

## The world and the camera

- **One coordinate system.** Every plane and every camera stop is in world units. `world: [width, height]` is the
  world's size. The column shows `view` world units of height at zoom 1; the scale (css px per world unit) is the
  picture's height divided by `view`, times the stop's zoom.
- **The pictures** are `<img>`s at their files' own size; the camera moves whole depths with one transform, so nothing
  is redrawn. Only planes in or near the view are shown.

## The manifest

```js
manifest: {
  world: [width, height], view: 724,
  layers: { main: { factor: 1, planes: [ { id, src, x, y, w, h, z, cover, depth } ] } },
}
```

- `layers`: `background`, `main` and `foreground`, drawn in that order; `factor` is always 1 (a plane's own pace is its
  `depth`).
- A plane: `src` under `sprites/` (fetched by its own version, `sprites/versions.js`), `x, y, w, h` in world units, `z`
  its order in its depth.
- `cover`: `true` when the picture is opaque all over (or `[x, y, w, h]`, or a list of those, for the opaque parts). The
  gap check (`Intro.panorama.gaps()`) needs it to know where the screen would show nothing.
- `screen`: `'tall'` or `'wide'` (optional): the plane is shown only on that shape of screen (a phone held upright is
  tall), as an artist's foreground composed for each.
- `depth: { factor, anchor, edge }`: the plane keeps `factor` of the camera's pace, placed as painted with the camera on
  `anchor` (world x): `x = anchor + (camera - anchor) * factor`. With `edge: true` the anchor is the view's left edge,
  as a package that gives `x = start - camera * factor` (the golden dragon). Not with reduced motion.

## The stops

```js
{ title, at: [x, y], frame: [x, y, w, h], looks: { way: [x, y] }, cut: true, stage: 3, text: '', canvas, beats }
```

- `at`: where the camera looks; `frame`: the part of the world the view must stay inside (the camera comes close enough
  for it to fill the screen); `looks`: other framings of the stop, for its beats.
- `roam`: (optional, under 0.5) the part of the frame's width kept free for the camera's way: a screen as wide as the
  frame comes that much closer (a scene laid out from its `anchor` sets it from its camera's way, at most 0.12).
- `cut`: reached through black (the picture fades out, the camera and the scene change while black, the new one fades
  in). All of the opening's stops are.
- `stage`: the stop's picture as one film shot at that width-to-height ratio, the same size at every stop that has it: as wide as
  the screen (1600 px at most) and as tall as the room left by the wordmark, the title and the way on allow, those right
  under it and the two together in the middle of the screen (`stage()` in `Intro`, `.si-stage` in `css/intro.css`).
- `half`: (with `full`, a scene in the format 'half') the picture half the screen, upright the top half, on a wide screen
  the left half; the title and words the other half (`si-half` in `css/intro.css`).
- `enter`: (a scene's `enter`) how the story comes into this stop from the one before, without black: `{ wipe, size,
  core, cover }`, a picture of something close by passing across the picture from right to left (`wipeInto` in
  `Intro`), the stop changing at a frame where the opaque `core` covers the whole picture (`cover`), or half way with the
  stop before fading out over it (a copy of its planes, `.si-ghost`); or `{ fade: true }`, only that fade. Going back, and
  with reduced motion, the cut through black.
- `full`: (a scene in the format 'full') the picture fills the whole screen, a computer's too, the title and words over its
  foot on a shade (game-ui.js Intro stage(): the column's class `si-full`).
- `canvas`: the name of a renderer on `window` (`{ mount(canvas, { url }) → Promise<{ renderAt(seconds), resize() }>,
  pictures, still }`), played from the moment the stop's scene comes in until the story leaves it. The stop's own picture plane
  lies under it while it loads.
- `beats`: `[{ text, look, travel, ms, wait, hold }]`, told one after the other: the first as the camera lands, each next
  after its `wait`; a `look` eases the camera to that framing over `ms` (`travel: 'steady'`: an even pace). After the
  last beat's `hold`, a story playing by itself goes on to the next stop (after the last stop, on to the path). With
  reduced motion all at once, the camera staying where it set off.

## Scenes and the panorama editor

A scene with layers that each keep their own pace with the camera (the golden dragon) is plain data in `STORY_SCENES`
(`js/story-scenes.js`: title, size, camera `{ from, to, ms }`, format (a film shot's width to its height, or 'full'),
text `[{ at, text }]` (each line told at its time, after the ones before), layers `{ id, src, x, y, w, h, factor, cover }`,
back to front, each optionally for one `screen`), optionally `anchor` (where the layers lie as painted with the view's
middle there, 0 to 1 across the scene, instead of with the view's left edge on the scene's left end) and `say: 'line'`
(each line of words in place of the one before: a beat with `clear`), and `enter` (how the opening comes into it: past
something close by, or a cross-fade; chosen in the editor as *Overgang naar deze scène*). `storyScene(scene, at, { idPrefix, z, stage })` turns one into planes and a stop at world x `at`, and
`js/story-intro.js` builds its first stop with it.

`panorama.html` (`js/panorama-editor.js`, `css/panorama-editor.css`) shows a scene with the same function on the same
panorama, at a phone's or a computer's own size, and changes it: each layer's depth (factor), place and size,
dragged in the picture or with sliders; layers added (an uploaded picture), replaced, hidden, reordered and removed; the
camera's start, end and duration; the format (a film shot of 1.5:1 or 2:1, or the whole screen) and the words, a line at
a time, shown where the game shows them; played, or any moment chosen. Under the picture the check looks at four screens over
the whole travel for a bare spot (`StoryPanorama.gaps`) or the edge of a layer as wide or as tall as the view. Work is
kept in the browser (IndexedDB `sortia-panorama`), with undo. Bewaren, Exporteren gives `scene-<key>.json`
(`sortia-scene-1`: the scene and its uploaded pictures), and `node tests/install-scene.js scene-<key>.json` puts it in
the game: the pictures under `sprites/ui/story/scenes/<key>/`, the scene in `STORY_SCENES`, the pictures' versions.
Published as an artifact on claude.ai, the editor also has Naar Claude sturen: the scene goes into the artifact's
database at `scenes/<key>` (`{ format, key, scene, assets: { <local id>: <asset id> }, sentAt }`), its new pictures as
the artifact's assets, where Claude reads them and installs them the same way. Bewaren uses the page's downloads there.
`tests/panorama-editor.test.js` checks the editor in a browser.

The opening tells the scenes of `STORY_OPENING` (`js/story-scenes.js`), in that order: `storyOpening(order, { idPrefix,
stage })` lays them side by side in one world, 1000 units apart, and gives the manifest and the stops
(`js/story-intro.js`'s `STORY_INTRO`). A scene drawn by a renderer of its own (the fire, the city: `canvas`, `picture`,
`ms`, `hold`, `camera: { from }`) has no layers; the editor plays its renderer over its still, as the game does, and
changes its title, format, words, `hold` and its place in the opening. The editor's De opening box sets the order (moved,
left out, a new scene added at the end); Naar Claude sturen sends every scene kept in the browser and the order
(`scenes/_opening`), and `tests/install-scene.js` takes several files and a file's `opening`.
