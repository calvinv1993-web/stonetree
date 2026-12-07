# EMVORI: the opening, The Age of Legends

A new character's story is EMVORI's opening, *The Age of Legends*: eight scenes as one journey to the right, then Choose
Your Path (offline, without a name yet, Sister Ama first asks it). The scenes are `STORY_OPENING` in
`js/story-scenes.js`, told by `Intro` in `js/game-ui.js` on the panorama of `js/story-panorama.js`
(`docs/story-panorama.md`). Played by itself it takes 120 s; Continue, back, a sideways swipe, the arrow keys and Skip
intro take over. With reduced motion each scene is a still picture and waits for Continue.

- **One journey** (ChatGPT's delivery `art/inbox/2026-12-06-intro-continuous-topdown`, as the owner asked: no black
  between the scenes, something close by bridging them, and a moment seen from above). Each scene is come into past
  something passing close in front of the camera, from right to left in 1.5 s (`enter` in `js/story-scenes.js`,
  `wipeInto` in `Intro`): golden light into Creation, the waterfall's mist into The Golden Age (the scene before fading
  out under it), a stone pillar into Stolen Power, a cross-fade into The Awakening (the same hall), a tree into The Age
  of Legends, a bank of clouds into the flight, a linen sail into Kelvressa's harbour. Their PNGs are 1500 x 941, each
  with a measured core opaque from top to bottom (950 px or more); scaled to the picture's height and to a quarter
  wider than the picture, the scene changes at a frame where that core covers the whole picture (checked on five
  screens). The new scene's camera and words start at the change. Going back, and with reduced motion, it's a cut
  through black. The flight to Kelvressa (`08-flight-kelvressa`: 2400 x 1350, shown at 1672 x 941) is seen from straight
  above: the sea and the harbour moving with the camera, the hawk keeping its place in the view (pace 0.05, whole in
  view on every screen), the clouds faster (1.6); it carries the first of Kelvressa's lines, and its sail is the one the
  wipe into the harbour shows. The scenes now take 10, 21, 15, 19, 21, 13, 13 and 9 s with the way into each (Creation
  3 s shorter, Kelvressa's harbour two lines), 120 s in all.
- **The Age of Legends** (ChatGPT's delivery `art/inbox/2026-12-06-intro-panorama-for-sortia` on the branch
  `art/chatgpt`: the canon, `Master_Bible_v1.md`, its notes and the source PNGs, 1672 x 941; here as WebP, 4.6 MB for all
  28, in `sprites/ui/story/emvori/legends/<scene>/`): The Eternal Flame, Creation, The Golden Age, Stolen Power, The
  Awakening, The Age of Legends and Your Journey on Kelvressa, first 10, 25, 16, 20, 22, 14 and 13 s with the cut into
  each, 120 s in all, and the canon's approved English, 19 lines at ChatGPT's cues, each on screen 3.2 s or more
  (`art/inbox/2026-12-06-intro-120-seconds-english`: the owner asked for 120 s and English; the first cut was 240 s,
  in Dutch). Each has three planes at the artist's paces, far 0.25, mid 0.65, near 1.5, registered on one
  canvas: they lie as painted with the view in the middle of the scene (`anchor: 0.5`) and each moves its pace of the
  camera's way from there; the camera drifts from 0.35 to 0.65 of the scene's width over the scene (±250 units,
  where ChatGPT checked ±24, so the depth shows: the owner saw no movement at ±33). A screen as wide as the picture (16:9
  is) would leave the camera no room at all, so such a screen comes closer until 12% of the width is free to travel
  (the stop's `roam`: 16:9 about 14% closer, 1440 x 900 about 2%). The camera sets off and slows in at most 1.2 s, so it
  is seen moving at once (within 3 s on an iPhone mid about 6 px and near 13 px, at 16:9 more). Upright, the picture fades into the ground only in its last 7%, so the foreground, which moves
  most, stays in sight. Near is composed apart for a phone held upright
  (`near-mobile`, `screen: 'tall'`). The owner asked for half picture, half words (`format: 'half'`): upright the picture is
  the top half of the screen, the title and words the bottom half; on a wide screen the picture is the left half, the
  words the right; the picture fades into the ground at the edge it shares with them. A picture's box taller than wide
  (a phone's top half, a computer's left half) takes `near-mobile`. Being smaller, the pictures are enlarged less: on an
  iPhone about 1.35 times (2.7 when they filled the screen); on a computer they keep the screen's height, as sharp as
  before (at 16:9 sharper: no longer brought closer). The canon's words are told a line at a time (`say: 'line'`). Checked on four screens
  (`tests/story-panorama.test.js`). The golden dragon, the fire and the burning city below, the opening before it, are
  still in `STORY_SCENES` (left out of the opening in the panorama editor; tick them to bring them back).

- **The golden dragon** (`docs/emvori/dragon`: the owner's package, its README and `reference.png`; the three PNGs in
  `sprites/ui/story/emvori/dragon`, as delivered): the opening's first stop, a scene of its own. Far (sky, clouds, mountains, opaque, from -200, 0.9), mid (the town, the dragon, the father and son on the roof,
  transparent round them, from 145, 1: moved 145 to the right in the panorama editor) and near (the chimney and the parapet, from -200, 1.1), back to front at one scale,
  each at `x = start - camera x factor` with the camera at the view's left edge (`depth: { factor, anchor, edge: true }`),
  so with the view's left edge on the scene's they lie exactly as `reference.png`. The camera travels it from its left end
  to its right in 9 s at an even pace, clamped to the scene at both ends; no words, only its title. Reduced motion: as
  painted. Checked: every frame of the travel on an iPhone 13 and at 1440 x 900 (`tests/story-panorama.test.js`), and
  composed in Python every 8 units across the whole range for views 655 to 2172 units wide: no gap, no file edge in view.
  Its layers and camera are the scene `STORY_SCENES.dragon` (`js/story-scenes.js`): change them in the panorama editor
  (`panorama.html`, below) and put them back with `node tests/install-scene.js scene-dragon.json`.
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
- **Stop 3, Boven de brandende stad** (`docs/emvori/stop-03-city`: the owner's package, its README, `stop03.js`,
  `preview.html`, `preview.mp4` (the approved timing) and `reference.png`; its pictures in `sprites/ui/story/emvori/stop03`,
  as delivered): after the fire, through black, the golden dragon seen from above at an angle while the burning city
  slides under him, the smoke drifting under his wings and his shadow gliding over the square, 6.4 s. The package's
  renderer draws it on a canvas over the picture (`js/story-city.js`, `canvas: 'EmvoriStop03'`), in its order: city, fire
  glow, shadow, smoke, dragon. Three changes, each marked: the pictures by their own versions; the approved 3:1 composition
  filling the stage (below), its height whole, the view going across it from the dragon to the square and its fires over
  the 6.4 s (so the dragon is partly out of view for a while: the owner chose the taller picture over that); and the
  wings, smoke and flicker going on past 6.4 s if it's shown longer (the camera's way held at its end). It starts in the
  cut's black and the story goes on as it reaches its end. Reduced motion: the preview's still moment, 3.2 s. Checked in
  Chromium as an iPhone 13, at 320 px and at 1440 x 900: the stage's picture whole on screen under the wordmark, the
  scene from its start to its end, played again from its start after going back and on, then Choose Your Path. Not in
  Safari: WebKit couldn't be fetched here.
- **The stage** (`stage: INTRO_STAGE` on every stop, 1.5; `stage()` in `Intro`, `.si-stage` in `css/intro.css`): the
  owner found the stops too close up and each framed differently, then asked for the picture twice as tall as the whole
  3:1 scene. So every stop is one 1.5:1 film shot at the same size, as wide as the screen (1600 px at most) and as tall
  as the room under the wordmark allows, its title and the way on right under it, the two together in the middle of the
  screen. Each camera shows the scene's full height and about half its width, and moves across it: the dragon from left
  to right, the fire as its renderer does on a narrow screen, the city from the dragon to the square. Checked on the four
  screens of `tests/story-panorama.test.js`: each stop's picture box the same size, 1.5:1, between the wordmark and its
  title.

## The earlier opening, removed

The story cards (The Seal to The False Signal), Sister Ama's room and talk, the seven-part EMVORI panorama, its stops 01
to 06, the demonstration, the Bastion trial page, the preview switch and the `?emvori`, `?storydemo` and `?storydev`
addresses are gone from the game, with their pictures, scripts and tools. The owner's packages for them stay in this
folder (and `docs/sortia/`) as delivered, untouched: they're not served or loaded.
