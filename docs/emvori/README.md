# EMVORI: SORTIA's opening

A new character's story is EMVORI's opening: two stops, each reached through black, then Choose Your Path (offline,
without a name yet, Sister Ama first asks it). The stops are in `js/story-intro.js` (`STORY_INTRO`), told by `Intro` in
`js/game-ui.js` on the panorama of `js/story-panorama.js` (`docs/story-panorama.md`). Played by itself it takes about
20 s from the gate to the path; Continue, back, a sideways swipe, the arrow keys and Skip intro take over. With reduced
motion each stop is a still picture and waits for Continue.

- **The golden dragon** (`docs/emvori/dragon`: the owner's package, its README and `reference.png`; the three PNGs in
  `sprites/ui/story/emvori/dragon`, as delivered): the opening's first stop, a scene of its own. Far (sky, clouds, mountains, opaque, from -200, 0.9), mid (the town, the dragon, the father and son on the roof,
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
  scene comes in, in the black of the cut, until it has faded out to what comes next): its three planes at their places and
  paces, the fire's flow, the embers outside and inside, slates, dust and light. Three changes to the renderer, each
  marked: the pictures by their own versions; the fire and embers going on past the scene's 3.8 s for as long as it's
  shown (the camera and slates staying where the scene ends); and the camera's step back after the impact no further than
  keeps the fire in view (on a phone the preview's step back left only a sliver of it at the picture's edge). Its
  approved picture lies under the canvas while the renderer loads. Reduced motion: the renderer's still moment (1.43 s).
  Checked in Chromium as an iPhone 13 and at 1440 x 900, sampled every 0.1 s: the canvas drawn from its first moments,
  fire in the roof's hole from the impact on, every frame changing, through the fade out to the path. Not in Safari:
  WebKit couldn't be fetched here.

## The earlier opening, removed

The story cards (The Seal to The False Signal), Sister Ama's room and talk, the seven-part EMVORI panorama, its stops 01
to 06, the demonstration, the Bastion trial page, the preview switch and the `?emvori`, `?storydemo` and `?storydev`
addresses are gone from the game, with their pictures, scripts and tools. The owner's packages for them stay in this
folder (and `docs/sortia/`) as delivered, untouched: they're not served or loaded.
