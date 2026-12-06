# The story panorama

SORTIA's opening (EMVORI, `docs/emvori/README.md`) is told over one panorama. The engine is `js/story-panorama.js`; what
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
- `depth: { factor, anchor, edge }`: the plane keeps `factor` of the camera's pace, placed as painted with the camera on
  `anchor` (world x): `x = anchor + (camera - anchor) * factor`. With `edge: true` the anchor is the view's left edge,
  as a package that gives `x = start - camera * factor` (the golden dragon). Not with reduced motion.

## The stops

```js
{ title, at: [x, y], frame: [x, y, w, h], looks: { way: [x, y] }, cut: true, stage: 3, text: '', canvas, beats }
```

- `at`: where the camera looks; `frame`: the part of the world the view must stay inside (the camera comes close enough
  for it to fill the screen); `looks`: other framings of the stop, for its beats.
- `cut`: reached through black (the picture fades out, the camera and the scene change while black, the new one fades
  in). All of the opening's stops are.
- `stage`: the stop's picture as one film shot at that width-to-height ratio, the same size at every stop that has it: as wide as
  the screen (1600 px at most) and as tall as the room left by the wordmark, the title and the way on allow, those right
  under it and the two together in the middle of the screen (`stage()` in `Intro`, `.si-stage` in `css/intro.css`).
- `canvas`: the name of a renderer on `window` (`{ mount(canvas, { url }) → Promise<{ renderAt(seconds), resize() }>,
  pictures, still }`), played from the moment the stop's scene comes in until the story leaves it. The stop's own picture plane
  lies under it while it loads.
- `beats`: `[{ text, look, travel, ms, wait, hold }]`, told one after the other: the first as the camera lands, each next
  after its `wait`; a `look` eases the camera to that framing over `ms` (`travel: 'steady'`: an even pace). After the
  last beat's `hold`, a story playing by itself goes on to the next stop (after the last stop, on to the path). With
  reduced motion all at once, the camera staying where it set off.
