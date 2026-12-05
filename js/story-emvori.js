'use strict';
// EMVORI, The Broken Seal: the story before a new character as one continuous panorama (index.html?story&emvori, or the
// switch in the phone's Menu; add &storydev for the development view). The format is js/story-manifest.js's and
// js/story-script.js's (docs/story-panorama.md); the package it follows is in docs/emvori/panorama (Implementatie.md,
// panorama.json, preview.html), and what was made of it, and why, in docs/emvori/README.md.
//
// Five painted strips, each 2172 x 724 (the package's panorama-01 to -05), side by side on one horizontal way at one
// scale: a world unit is a strip's pixel, so a place x in panorama.json (1.65: 65 % of the second strip) is x * 2172.
//
// Three depths, cut from those strips (sprites/ui/story/emvori/panorama/depth, made by tests/emvori-depth.py; what a cut
// leaves behind filled from the layer's own picture), each at its own pace as the camera moves:
// - far: the sky and the distant mountains (in the temple, the land through its window; at the seal, through the arches),
//   one plane a strip, keeping 0.92 of the camera's pace about the strip's middle. Where one meets the next it's behind
//   the strips' own rock at their seam (the planes cropped so, tests/emvori-depth.py: JOIN).
// - the middle ground: each strip without its far part and its nearest rocks, at the camera's pace (the figures, the
//   valley, the halls).
// - near: the rocks at the picture's foot, 1.1 about their own middle, and the package's stone at the four seams (it
//   covers where two strips meet), 1.07 about the seam.
// With reduced motion every plane is where it was painted: the five strips as they are.
//
// The story is told in seven short parts. Each comes in as the camera reaches its first place and is told while the
// camera travels on, at an even pace past the package's other places, to where the next part begins; so the camera
// never stops on the way, and playing by itself the story takes under a minute to Sister Ama. Continue, a swipe or the
// arrow keys go on to the next part at once (back to the one before). After the seventh, Sister Ama's room (through
// black), then the name and Choose Your Path, as in the story the game tells now.
//
// (The earlier EMVORI preview, stops 01 to 06 in scenes of their own, is no longer shown; its pictures are kept in
// sprites/ui/story/emvori and its packages in docs/emvori.)
const EMVORI_STRIP = 2172; // a strip's width, world units (its pixels)
const EMVORI_X = x => x * EMVORI_STRIP; // a place on the way, as panorama.json gives it (strips from 0)
const EMVORI_END = 5 * EMVORI_STRIP; // the way's end: 10860
const EMVORI_FRAME = [0, 0, EMVORI_END, 724]; // (what the story's views stay inside: never past the strips, nor into Sister Ama's room)
const EMVORI_AMA = EMVORI_END; // Sister Ama's room, straight after the way (reached through black)
const EMVORI_DEPTH = 'ui/story/emvori/panorama/depth';
const EMVORI_PACE = { far: 0.92, near: 1.1, stone: 1.07 };
// the far planes: [left edge, width] (each starts a little past the seam before it, behind the strips' rock there)
const EMVORI_FAR = [[-200, 2572], [2202, 2342], [4424, 2292], [6616, 2272], [8838, 2062]];
// the near rocks: [file, x, y, w, h] (their pace is about their own middle)
const EMVORI_ROCKS = [['rock-1a', 0, 606, 393, 118], ['rock-1b', 725, 601, 754, 123], ['rock-2a', 3021, 621, 239, 100],
  ['rock-3a', 5754, 620, 368, 104], ['rock-5a', 10548, 593, 312, 131]];
// the package's stone at a meeting of two strips: its opaque middle (x 150 to 350 of its 450 pixels) centred on the seam,
// as tall as the picture
const EMVORI_STONE_K = 724 / 901, EMVORI_STONE = i => ({ id: `emvori-panorama-rock-${i}`, src: 'ui/story/emvori/panorama/stone-occluder.webp',
  x: i * EMVORI_STRIP - 250 * EMVORI_STONE_K, y: 0, w: 450 * EMVORI_STONE_K, h: 724, z: 5, depth: { factor: EMVORI_PACE.stone, anchor: i * EMVORI_STRIP } });
// The golden dragon over the town (docs/emvori/dragon: the owner's package, its PNGs as delivered): a scene of its own,
// after the seventh part, through black, beside the way (so nothing of it shows from Sister Ama's room). Three planes,
// back to front far, mid, near, at one scale (a world unit a pixel of its 2172 x 724 reference), each where the package
// puts it, x = start - camera * factor with the camera at the view's left edge (depth: { edge }): far at -200 (0.9), mid
// at 0 (1), near at -200 (1.1). The camera travels the scene from its left end to its right, at an even pace.
const EMVORI_DRAGON = EMVORI_AMA + 1000, EMVORI_DRAGON_MS = 9000;
const EMVORI_DRAGON_PLANES = [['far', -200, 2572, 0.9], ['mid', 0, 2172, 1], ['near', -200, 2572, 1.1]];
// Stop 2, De eerste vuurstoot (docs/emvori/stop-02-fire: the owner's package): after the roof with the golden dragon, through
// black, the boy under the hatch as the fire goes over the roof. Drawn by the package's own renderer on a canvas of its
// own over the picture (js/story-fire.js: its three planes, the fire, the embers, slates, dust and light, the camera its
// own), its approved picture (reference.png) on the way beside the dragon's, under the canvas while it loads. 3.8 s, the
// fire then going on until the story moves on (another 1.5 s by itself).
const EMVORI_FIRE = EMVORI_DRAGON + 2372 + 1000, EMVORI_FIRE_MS = 3800;
// The seven parts: their title, words, and the places (panorama.json's x) the camera goes past while they're told
const EMVORI_PARTS = [
  ['Emvori in vrede', [0.135, 0.46], 'Lang geleden kende Emvori vrede. Samen met Narevima schiepen mijn broers en ik die wereld. Ik was Tyvu, de jongste.'],
  ['Aevro', [0.79, 1.18, 1.39], 'Narevima schonk me een havik. ‘Laat hem vrij,’ zei ze. ‘Dan kiest hij zelf of hij blijft.’ Die avond keerde hij terug: Aevro.'],
  ['Borzun en Kesru', [1.65, 1.855], 'Dazek eiste gehoorzaamheid van zijn leeuw Borzun. Esku sloot zijn raaf Kesru op. Aevro liet ik vrij. Narevima gunde ik dat vertrouwen niet.'],
  ['De keuze', [2.16, 2.51], 'De mensen leerden bouwen zonder ons. Mijn broers vreesden hun gezag te verliezen en wilden Narevima’s kracht nemen. Ik moest haar vasthouden.'],
  ['Het verlies', [2.835, 3.175], 'In de Tempel van de Schepping vroeg ze me haar los te laten. Ik koos voor mijn broers en wachtte. Ze stierf in mijn armen.'],
  ['De vloek', [3.48, 3.83], 'Wat we haar ontnamen, werd een vloek. Borzun en Kesru namen die in zich op en hun macht groeide. Alleen de vrije Aevro bleef ongeschonden.'],
  ['Het gebroken zegel', [4.16, 4.52, 4.865], 'We sloten Borzun en Kesru op achter Emvaruun. Generaties lang hield het zegel stand. Nu is het gebroken.'],
];
// how long a part takes: as long as its words take to read (50 ms a character, at least 5.5 s), the camera travelling
// all that time; then on at once to the next
const EMVORI_READ = text => Math.round(Math.max(5500, text.length * 50) / 100) * 100;
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_FIRE + 2172, 724],
    view: 724,
    layers: {
      background: { factor: 1, planes: EMVORI_FAR.map(([x, w], i) => ({ id: `emvori-far-0${i + 1}`, src: `${EMVORI_DEPTH}/far-0${i + 1}.webp`,
        x, y: 0, w, h: 724, z: 1 + i, cover: true, depth: { factor: EMVORI_PACE.far, anchor: (i + 0.5) * EMVORI_STRIP } })) },
      main: { factor: 1, planes: [
        ...[1, 2, 3, 4, 5].map(n => ({ id: `emvori-mid-0${n}`, src: `${EMVORI_DEPTH}/mid-0${n}.webp`, x: (n - 1) * EMVORI_STRIP, y: 0, w: EMVORI_STRIP, h: 724, z: 1 })),
        // Sister Ama's room, as in js/story-manifest.js, moved to follow the way
        { id: 'ama-window-view', src: 'ui/story/ama/01-raamuitzicht.png', x: EMVORI_AMA + 283.04, y: -13.58, w: 135.75, h: 298.65, z: 1,
          cover: true, drift: { x: 5.43, y: 3.62, stop: EMVORI_PARTS.length + 2 } },
        { id: 'ama-temple', src: 'ui/story/ama/02-ama-tempel.png', x: EMVORI_AMA, y: 0, w: 407.48, h: 724, z: 2,
          cover: [[EMVORI_AMA, 0, 343, 724], [EMVORI_AMA + 343, 246.61, 64.48, 477.39], [EMVORI_AMA + 343, 0, 64.48, 27.83]] },
        // the golden dragon's three planes (in the main depth, ordered by z: far, mid, near)
        ...EMVORI_DRAGON_PLANES.map(([n, x, w, factor], i) => ({ id: `emvori-dragon-${n}`, src: `ui/story/emvori/dragon/${n}.png`,
          x: EMVORI_DRAGON + x, y: 0, w, h: 724, z: 10 + i, ...(n === 'far' ? { cover: true } : {}),
          ...(factor === 1 ? {} : { depth: { factor, anchor: EMVORI_DRAGON, edge: true } }) })),
        // stop 2's approved picture, under its canvas
        { id: 'emvori-fire', src: 'ui/story/emvori/stop02/reference.png', x: EMVORI_FIRE, y: 0, w: 2172, h: 724, z: 20, cover: true },
      ] },
      foreground: { factor: 1, planes: [
        ...EMVORI_ROCKS.map(([id, x, y, w, h]) => ({ id: `emvori-${id}`, src: `${EMVORI_DEPTH}/${id}.webp`, x, y, w, h, z: 1,
          depth: { factor: EMVORI_PACE.near, anchor: x + w / 2 } })),
        ...[1, 2, 3, 4].map(EMVORI_STONE),
      ] },
    },
  },
  script: {
    opening: { zoom: 1.06, ms: 7000, delay: 1000 },
    // each part: its words at once as the camera reaches its first place, then the camera's even travel (look way) to
    // where the next part begins (the last: to its own last place), and on as soon as it's there
    stops: [
      ...EMVORI_PARTS.map(([title, xs, text], i) => {
        const to = i + 1 < EMVORI_PARTS.length ? EMVORI_PARTS[i + 1][1][0] : xs[xs.length - 1], ms = EMVORI_READ(text);
        return { title, at: [EMVORI_X(xs[0]), 362], looks: { way: [EMVORI_X(to), 362] }, frame: EMVORI_FRAME, continues: i > 0, split: true,
          snow: false, mist: false, text, places: xs.map(EMVORI_X),
          beats: [{ text }, { text: '', look: 'way', travel: 'steady', ms, wait: 250, hold: ms + 350 }] };
      }),
      { title: 'De gouden draak', cut: true, at: [EMVORI_DRAGON, 362], looks: { way: [EMVORI_DRAGON + 2172, 362] },
        frame: [EMVORI_DRAGON, 0, 2172, 724], split: true, snow: false, mist: false, text: '',
        beats: [{ text: '' }, { text: '', look: 'way', travel: 'steady', ms: EMVORI_DRAGON_MS, wait: 250, hold: EMVORI_DRAGON_MS + 350 }] },
      { title: 'De eerste vuurstoot', cut: true, at: [EMVORI_FIRE, 362], frame: [EMVORI_FIRE, 0, 2172, 724], split: true, snow: false, mist: false,
        text: '', canvas: 'EmvoriStop02', beats: [{ text: '' }, { text: '', wait: EMVORI_FIRE_MS, hold: 1500 }] },
      { title: 'Sister Ama', cut: true, at: [EMVORI_AMA + 203.74, 0], frame: [EMVORI_AMA, 0, 407.48, 724], snow: false, mist: false },
    ],
    ama: STORY_SCRIPT.ama,
  },
};
