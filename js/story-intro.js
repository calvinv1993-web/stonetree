'use strict';
// SORTIA's opening, EMVORI (docs/emvori/README.md): three stops, each reached through black, told by Intro in
// js/game-ui.js on the panorama of js/story-panorama.js (its format: docs/story-panorama.md). After the last the
// story goes on to the new character's path (and, offline without a name yet, Sister Ama asks it first).
//
// Stop 1, De gouden draak (docs/emvori/dragon: the owner's package, its PNGs as delivered): the golden dragon over the
// town. Its planes and the camera's travel are the scene STORY_SCENES.dragon (js/story-scenes.js, changed in the panorama
// editor, panorama.html): three planes, back to front far, mid, near, at one scale (a world unit a pixel of its 2172 x 724
// reference), each where the package puts it, x = start - camera * factor with the camera at the view's left edge (depth:
// { edge }): far at -200 (0.9), mid at 145 (1, moved in the editor), near at -200 (1.1). The camera travels the scene from its left end to its
// right at an even pace (9 s).
//
// Stop 2, De eerste vuurstoot (docs/emvori/stop-02-fire: the owner's package): the boy under the hatch as the fire goes
// over the roof. Drawn by the package's own renderer on a canvas of its own over the picture (js/story-fire.js: its three
// planes, the fire, the embers, slates, dust and light, its own camera), its approved picture (reference.png) under the
// canvas while it loads. The impact at 3.8 s; the fire then keeps burning and the embers drifting until the story moves
// on (another 1.5 s by itself).
//
// Stop 3, Boven de brandende stad (docs/emvori/stop-03-city: the owner's package, preview.mp4 its approved timing): the
// golden dragon from above at an angle, the burning city sliding under him, the smoke drifting under his wings, his
// shadow gliding over the square, 6.4 s. Drawn by the package's renderer on a canvas of its own (js/story-city.js), its
// approved 3:1 composition filling the stage, the view moving across it from the dragon to the square. The renderer
// plays from the cut's black, so after 5.65 s on screen the scene is at its end and the story goes on.
// Every stop is one film shot at the same size (stage: INTRO_STAGE, half the pictures' 3:1, so twice as tall as the
// whole scene would be): each camera shows about half of its scene at a time and moves across it.
const INTRO_STAGE = 1.5;
// (the dragon's scene with room round it for planes that reach past its ends, as the far and near planes do; the fire
// beside it, far enough that nothing of the one shows at the other)
const INTRO_DRAGON_SCENE = STORY_SCENES.dragon;
const INTRO_DRAGON_REACH = INTRO_DRAGON_SCENE.layers.reduce((r, l) => [Math.min(r[0], l.x), Math.max(r[1], l.x + l.w)], [0, INTRO_DRAGON_SCENE.size[0]]);
const INTRO_DRAGON = 200 - INTRO_DRAGON_REACH[0];
const INTRO_DRAGON_STORY = storyScene(INTRO_DRAGON_SCENE, INTRO_DRAGON, { idPrefix: 'emvori-dragon', z: 10, stage: INTRO_STAGE });
const INTRO_FIRE = INTRO_DRAGON + INTRO_DRAGON_REACH[1] + 1000, INTRO_FIRE_MS = 3800;
const INTRO_CITY = INTRO_FIRE + 2172 + 1000, INTRO_CITY_MS = 5650;
const STORY_INTRO = {
  manifest: {
    world: [INTRO_CITY + 2172, 724],
    view: 724,
    layers: {
      main: { factor: 1, planes: [
        ...INTRO_DRAGON_STORY.planes,
        { id: 'emvori-fire', src: 'ui/story/emvori/stop02/reference.png', x: INTRO_FIRE, y: 0, w: 2172, h: 724, z: 20, cover: true },
        { id: 'emvori-city', src: 'ui/story/emvori/stop03/reference.png', x: INTRO_CITY, y: 0, w: 2172, h: 724, z: 30, cover: true },
      ] },
    },
  },
  script: {
    stops: [
      INTRO_DRAGON_STORY.stop,
      { title: 'De eerste vuurstoot', cut: true, at: [INTRO_FIRE, 362], frame: [INTRO_FIRE, 0, 2172, 724], stage: INTRO_STAGE,
        text: '', canvas: 'EmvoriStop02', beats: [{ text: '' }, { text: '', wait: INTRO_FIRE_MS, hold: 1500 }] },
      { title: 'Boven de brandende stad', cut: true, at: [INTRO_CITY + 1086, 362], frame: [INTRO_CITY, 0, 2172, 724], stage: INTRO_STAGE,
        text: '', canvas: 'EmvoriStop03', beats: [{ text: '' }, { text: '', wait: INTRO_CITY_MS, hold: 0 }] },
    ],
  },
};
