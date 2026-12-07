'use strict';
// EMVORI's opening, The Age of Legends (docs/emvori/README.md): the scenes of STORY_OPENING (js/story-scenes.js, its order and
// its scenes set in the panorama editor, panorama.html): The Age of Legends, eight scenes after ChatGPT's art and the
// canon, 120 s, one journey to the right (each come into past something close by: a scene's enter), told by Intro in
// js/game-ui.js on the panorama of js/story-panorama.js (its format: docs/story-panorama.md). After the last the
// story goes on to the new character's path (and, offline without a name yet, Sister Ama asks it first).
//
// The opening before it, kept in STORY_SCENES for the editor (left out of STORY_OPENING):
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
// (the scenes, in the order of STORY_OPENING, each beside the one before in one world: js/story-scenes.js storyOpening)
const STORY_INTRO = storyOpening(STORY_OPENING, { idPrefix: 'emvori', stage: INTRO_STAGE });
