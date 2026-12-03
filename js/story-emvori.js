'use strict';
// EMVORI's opening, a preview beside the story the game tells now (index.html?story&emvori; add &storydev for the
// development view). The format is js/story-manifest.js's and js/story-script.js's (docs/story-panorama.md); what it
// holds and why is in docs/emvori/README.md.
//
// One valley behind the first two stops: the owner's EMVORI_Shared_Valley (5334 x 3200, lossless, kept unchanged in
// docs/emvori/source), shown from a derivative in two halves (sprites/ui/story/emvori/valley-left and valley-right, WebP
// at quality 90, 2699 x 3200 each, overlapping 64 of its pixels: one picture of 17 million pixels is more than an iPhone
// decodes safely at once). Placed at 724 / 3200 = 0.22625 world units a pixel, so the valley is 1206.8175 x 724.
// Over it, stop 01's family on their terrace: the owner's EMVORI_Stop_01_Family_Terrace (5334 x 3200, RGBA, lossless, kept
// unchanged in docs/emvori/stop-01-characters), on the valley's own canvas, shown from a derivative cut the same way
// (family-left and family-right, WebP at quality 90, its transparency exact; the see-through middle planes are cut
// edge to edge at x 2667, not overlapping as the opaque valley does: drawn twice, a soft edge would show as a line). In front, the shared foreground of both
// stops: the owner's EMVORI_Shared_Foreground (5334 x 3200, RGBA, lossless, kept unchanged in docs/emvori/shared-foreground),
// on the same canvas, cut the same way (foreground-left and foreground-right).
// Stop 02 has its own middle plane, Tyvu's homecoming with Narevima: the owner's EMVORI_Stop_02_Homecoming_Terrace
// (5334 x 3200, RGBA, lossless, kept unchanged in docs/emvori/stop-02-characters), cut the same way (homecoming-left and
// homecoming-right). Stops 01 and 02 share one camera, so the valley and the foreground stay exactly where they are and
// only the middle plane changes: the family fades out as the homecoming fades in (900 ms, at once with reduced motion).
// The valley is a slower depth (factor 0.92) and the foreground a faster one (1.1): that shows only on the way to and
// from Sister Ama's room, which is reached through black anyway.
// After the valley, Sister Ama's room as in the story now (reached through black), so the preview ends as the story does.
const EMVORI_K = 724 / 3200; // world units a pixel of the valley
const EMVORI_W = 5334 * EMVORI_K; // the valley's width: 1206.8175
const EMVORI_AMA = EMVORI_W; // where Sister Ama's room begins (straight after the valley)
const EMVORI_CAM = 0.45; // where across the valley stops 01 and 02 look (a share of its width)
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_AMA + 407.48, 724],
    view: 724,
    parallax: 'stops',
    layers: {
      // the shared valley: one continuous picture for stops 01 and 02, carrying straight on from the one to the other,
      // a slower depth than the family (as the owner's package asks): exactly registered at each stop, drifting a little
      // behind between them
      background: { factor: 0.92, planes: [
        { id: 'emvori-valley-left', src: 'ui/story/emvori/valley-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
        { id: 'emvori-valley-right', src: 'ui/story/emvori/valley-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
      ] },
      main: { factor: 1, planes: [
        // stop 01's four on their terrace (Dazek, Esku, Narevima, Tyvu), on the valley's own canvas, in its two halves:
        // only at stop 01
        { id: 'emvori-family-left', src: 'ui/story/emvori/family-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, untilStop: 0 },
        { id: 'emvori-family-right', src: 'ui/story/emvori/family-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, untilStop: 0 },
        // stop 02's homecoming (Tyvu and Narevima on their terrace), on the same canvas: only at stop 02
        { id: 'emvori-homecoming-left', src: 'ui/story/emvori/homecoming-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 1, untilStop: 1 },
        { id: 'emvori-homecoming-right', src: 'ui/story/emvori/homecoming-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 1, untilStop: 1 },
        // Sister Ama's room, as in js/story-manifest.js, moved to follow the valley
        { id: 'ama-window-view', src: 'ui/story/ama/01-raamuitzicht.png', x: EMVORI_AMA + 283.04, y: -13.58, w: 135.75, h: 298.65, z: 1,
          cover: true, drift: { x: 5.43, y: 3.62, stop: 2 } },
        { id: 'ama-temple', src: 'ui/story/ama/02-ama-tempel.png', x: EMVORI_AMA, y: 0, w: 407.48, h: 724, z: 2,
          cover: [[EMVORI_AMA, 0, 343, 724], [EMVORI_AMA + 343, 246.61, 64.48, 477.39], [EMVORI_AMA + 343, 0, 64.48, 27.83]] },
      ] },
      // the leaves above and the flowers and rocks in the lower corners, a little ahead of the camera between the stops
      foreground: { factor: 1.1, planes: [
        { id: 'emvori-foreground-left', src: 'ui/story/emvori/foreground-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3 },
        { id: 'emvori-foreground-right', src: 'ui/story/emvori/foreground-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3 },
      ] },
    },
  },
  script: {
    opening: { zoom: 1.09, ms: 10000, delay: 1400 },
    stops: [
      // 01, the family at peace (the official words of stop 01, unchanged). Stops 01 and 02 share this camera (EMVORI_CAM):
      // on a phone it shows about a third of the valley's width, x 0.28 to 0.62, so Esku, Narevima and Tyvu at stop 01 and
      // both faces at stop 02 (Tyvu at 0.39, Narevima at 0.59) are in view; Dazek, at 0.29, at its left edge
      { title: 'Emvori', at: [EMVORI_CAM * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], snow: false, mist: false,
        text: 'Lang geleden kende Emvori vrede.\n\nMijn broers, mijn zuster en ik hadden die wereld samen geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.' },
      // 02, Tyvu's homecoming: the same place and camera, only the middle plane changing (its words are to follow)
      { title: 'Tyvu', at: [EMVORI_CAM * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], snow: false, mist: false,
        text: '(De vertelling van stop 02, Tyvu’s thuiskomst, volgt nog.)' },
      { title: 'Sister Ama', cut: true, at: [EMVORI_AMA + 203.74, 0], frame: [EMVORI_AMA, 0, 407.48, 724], snow: false, mist: false },
    ],
    ama: STORY_SCRIPT.ama,
  },
};
