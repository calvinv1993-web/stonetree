'use strict';
// EMVORI's opening, a preview beside the story the game tells now (index.html?story&emvori; add &storydev for the
// development view). The format is js/story-manifest.js's and js/story-script.js's (docs/story-panorama.md); what it
// holds and why is in docs/emvori/README.md.
//
// Stops 01, 02 and 03 are one scene of their own, one valley the camera slides through without a break, a near rock
// covering each change (docs/emvori/continuous-01-02 and continuous-01-03, after the owner's three-plane opening,
// docs/emvori/opening-three-layers): see EMVORI_OPEN below. Stop 04 is a scene of its own beside it, through black (its
// terrace, the rock again, and under it the view from above: docs/emvori/stop-04-release-overhead; see EMVORI_TERRACE
// below), and stop 05 another, beside it, under a cloud. (Earlier pictures of stops 01 to 04, family-left/right, homecoming-left/right, homecoming-far/mid/front,
// gifts-left/right, release-left/right, hawk-takeoff and hawk-glide, are no longer shown; the files are kept.)
// One valley behind stop 06: the owner's EMVORI_Shared_Valley (5334 x 3200, lossless, kept unchanged in
// docs/emvori/source), shown from a derivative in two halves (sprites/ui/story/emvori/valley-left and valley-right, WebP
// at quality 90, 2699 x 3200 each, overlapping 64 of its pixels: one picture of 17 million pixels is more than an iPhone
// decodes safely at once). Placed at 724 / 3200 = 0.22625 world units a pixel, so the valley is 1206.8175 x 724. In
// front, the shared foreground: the owner's EMVORI_Shared_Foreground (5334 x 3200, RGBA, lossless, kept unchanged in
// docs/emvori/shared-foreground), on the same canvas, cut the same way (foreground-left and foreground-right). The
// middle planes of the later stops are on the valley's own canvas too, cut edge to edge at x 2667 (see-through halves
// drawn twice would show a line). The valley is a slower depth (factor 0.92) and the foreground a faster one (1.1).
// Stop 05, the return: reached from stop 04's view from above under a cloud (docs/emvori/stop-04-05-cloud; see
// EMVORI_CLOUD below), the evening a finished plate of its own, its dusk painted in and the hawk already on Tyvu's arm.
// (Stop 05's earlier pictures, the graded return terrace and the hawk's return flight and poses, evening-return-left/right
// and evening-hawk-glide/touchdown/preen/look, are no longer shown; the files are kept, as is docs/emvori/stop-05.)
// Stop 06, three bonds (docs/emvori/stop-06: the owner's package, its master unchanged), through black from stop 05:
// the evening valley and foreground (the owner's evening grade, Evening_Grade.json, applied once to derivatives made
// ahead), and its own middle plane, EMVORI_Stop_06_Three_Bonds (Dazek's calm command to Borzun, Esku holding Kesru in a closed cage, Tyvu's hand empty),
// shown at three quarters. One stop, three sentences: the camera on Dazek and the lion, then eased in to Esku, the cage
// and the raven, then over to the open sky above Tyvu, where Aevro (the painted glide, nothing more) glides off along
// the package's path and behind the ridge (its mask from p 0.5), only during that last sentence.
// After the valley, Sister Ama's room as in the story now (reached through black), so the preview ends as the story does.
const EMVORI_K = 724 / 3200; // world units a pixel of the valley
const EMVORI_W = 5334 * EMVORI_K; // the valley's width: 1206.8175
const EMVORI_AMA = EMVORI_W; // where Sister Ama's room begins (straight after the valley)
// stop 01, the opening (docs/emvori/opening-three-layers: the owner's package, its files used as they are): a scene of
// its own, reached through black, right after Sister Ama's room. Its three planes share one 4096 x 2048 picture
// rectangle (each scaled to it, whatever its file's own size), here 1448 x 724 world units; its camera (the view's left
// edge) goes from x 220 to 620 of those pixels, the far plane keeping behind at 0.2, the valley at 0.55, the family on
// their terrace at 1 (Layer_Manifest.json)
const EMVORI_OPEN = EMVORI_AMA + 407.48, EMVORI_OPEN_K = 724 / 2048, EMVORI_OPEN_W = 4096 * EMVORI_OPEN_K;
// The continuous sequence (docs/emvori/continuous-01-02, Sequence_Manifest.json), timed as its 34.4 s: stop 01's camera
// from 220 to 620 over 14 s, its fragments at 0, 3.2 and 9.4 s; then the sweep (6 s) to stop 02 at 1700, a near rock
// crossing the picture from right to left as the camera goes, the foreground changing under it half way; stop 02's
// camera from 1700 to 1950 over 14.4 s, its fragments at 0 and 7 s. The far distance and the valley stay all the way,
// held at 0.2 and 0.55 from the one camera (220 its start); stop 02's foreground, Narevima and Tyvu on their rock (a
// new painting, 1774 x 887, kept pixel for pixel as lossless WebP), on the same 4096 x 2048 rectangle moved x 1400 on.
const EMVORI_OPEN_WAITS = [3200, 6200], EMVORI_OPEN_HOLD = 4600, EMVORI_OPEN_MS = 3200 + 6200 + 4600;
const EMVORI_HOME_X = EMVORI_OPEN + 1400 * EMVORI_OPEN_K, EMVORI_SWEEP_MS = 6000;
const EMVORI_HOME_WAIT = 7000, EMVORI_HOME_HOLD = 7426, EMVORI_HOME_MS = 7000 + 7426;
// Then on to stop 03 the same way (docs/emvori/continuous-01-03, its manifest's second cut, 34.4 to 40.4 s): the same rock,
// mirrored, crossing as the camera slides on from 1950 to 2925 of the sequence's pixels, the picture changed under it half
// way. Stop 03 and stop 04's question are one camera on one picture (docs/emvori/stop-03-05-approved: the owner's approved
// 03 to 05, its Sequence_Manifest.json): stop 04's terrace (Dazek and Borzun on the left, Esku and Kesru beside them,
// Narevima and Tyvu with the hawk on his hand on the right), placed so that its first view (x 683 to 1617 of its 1774
// pixels, centred at 1149.84) lies where the sweep lands (below). Its camera, as the
// preview's keyframes (each move a smoothstep): on the hawk as the first is told; from 3.1 s down to Dazek and Borzun
// (its crop 182, 295, 575 wide, there at 7.7 s, he named at 6.2 s); from 9.9 s to Esku and Kesru (340, 304, 565 wide, at
// 12.4 s, named at 11.4 s); from 15.7 s back to the first view, Narevima and Tyvu (at 20.3 s, "Ieder dier droeg iets van
// haar levenskracht" at 15.8 s), held there; at 21 s stop 04 asks its question in that same view, without a cut. Each crop
// shown whole (fit: a wider screen sees more around it).
const EMVORI_SEQ = x => EMVORI_OPEN + x * EMVORI_OPEN_K; // (a place in the continuous sequence's pixels)
// (its first view's middle a little on from where the sweep used to land, the sequence's 3030 rather than 2925: on
// from where stop 02 ends on every screen, never back; held at its picture's edge, stop 02 ends at 3025 at most)
const EMVORI_TERRACE_K = 724 / 887, EMVORI_TERRACE_X = EMVORI_SEQ(3030) - 1149.84 * EMVORI_TERRACE_K;
const EMVORI_TERRACE = x => EMVORI_TERRACE_X + x * EMVORI_TERRACE_K; // (a place in the terrace's own pixels)
// (a crop of the preview's, [left, top, width] of the terrace's pixels, its height width x 684 / 720: shown whole)
const EMVORI_CROP = ([l, t, w]) => ({ fit: [EMVORI_TERRACE(l), t * EMVORI_TERRACE_K, w * EMVORI_TERRACE_K, w * 684 / 720 * EMVORI_TERRACE_K], max: 1.7 });
const EMVORI_GIFT_HOLD = 21000 - 15800; // (stop 03's last sentence held until stop 04's question, at 21 s)
// (Narevima's face to Tyvu's, the hawk between them: what the first view keeps on a screen narrower than the preview's)
const EMVORI_PAIR = [EMVORI_TERRACE(1085), EMVORI_TERRACE(1560)];
// Stop 04, Laat hem vrij (docs/emvori/stop-04-release-overhead, and as the approved 03 to 05 places it): on the same
// terrace as stop 03, its question in stop 03's last view. Narevima's answer 4.4 s after it (the preview's 21 and 25.4 s),
// the camera easing right to Narevima and Tyvu as she speaks (to 1380 of the terrace's pixels: a little further than the
// preview's 1301, so a phone's narrower view keeps Tyvu's face; the preview's 3.85 s), the hawk on Tyvu's right hand all
// the while. The near rock then crosses from right to left in 2.04 s (2.83 to 4.87 s after the answer); under its opaque
// middle the view from above comes in, and the words "Ik hief mijn arm..." with it: the hawk already gliding over the
// ridges, the ground and its mist sliding under him, clouds drifting faster below him, over 5.96 s (the preview's 3.85 to
// 9.81 s), the cloud to stop 05 setting off 3.06 s into it.
const EMVORI_ASK_MS = 4400, EMVORI_PAN_MS = 3850, EMVORI_ROCK_AT = 2830, EMVORI_WIPE_MS = 2040, EMVORI_OVER_MS = 5960;
// the view from above, as the preview's renderer lays it out (render_preview.py): in its 720 x 684 picture, the
// manifest's layout pixels times its layout_multiplier 1.5
const EMVORI_OVER = {
  ms: EMVORI_OVER_MS, ref: [720, 684], still: 0.5,
  terrain: { src: 'ui/story/emvori/release-over-terrain.webp', size: [1024, 1536], width: 648 * 1.5, from: [-56 * 1.5, -478 * 1.5], to: [-130 * 1.5, -168 * 1.5] },
  mist: [['01', 279, 192, 125, 600], ['02', 297, 208, 413, 716], ['03', 224, 152, 459, 475], ['04', 232, 162, 173, 338]]
    .map(([n, w, h, x, y]) => ({ src: `ui/story/emvori/release-mist-${n}.webp`, size: [w, h], at: [x * 1.5, y * 1.5] })),
  mistDrift: [18 * 1.5, 7 * 1.5],
  clouds: [['01', 488, 334, 38, 81], ['02', 442, 298, 425, -117]].map(([n, w, h, x, y]) => ({ src: `ui/story/emvori/release-clouds-${n}.webp`, size: [w, h], at: [x * 1.5, y * 1.5] })),
  cloudsDrift: [-142 * 1.5, 475 * 1.5],
  hawk: { src: 'ui/story/emvori/release-over-hawk.webp', size: [1774, 887], pivot: [887, 415], from: [165 * 1.5, 294 * 1.5], to: [297 * 1.5, 160 * 1.5],
    scale: [0.085 * 1.5, 0.07 * 1.5], arc: [9 * 1.5, 4 * 1.5], angle: -29, bank: 7 },
};
// 04 -> 05, the evening (docs/emvori/stop-04-05-cloud: the owner's package, its PNGs unchanged): a white cloud comes from
// where the hawk flew, upper right, and drifts on down to the lower left at one size over the view from above, while it
// still flies (the cloud sets off 3.06 s into it, the preview's 9.81 - 2.90 - 3.85); under it, once it covers the whole
// picture, the evening: the package's finished plate, its dusk painted in, the hawk already on Tyvu's arm (no flight, no
// landing), a scene of its own straight after the terrace. The cloud as the manifest prescribes it (made ahead by
// tests/emvori-cloud.py: its alpha made opaque, turned 62 degrees), at 1.76 times its pixels in the preview's 720 x 684
// picture, centred at (360 + 0.63 q, 342 - q), q 1980 to -1980 (smoothstep over 5.7 s, after 0.05 s); it covers every
// pixel of that picture from q 170 to -750 (measured from its alpha: the share 0.458 to 0.689 of its way), and the change
// comes from half way on (q 0, 2.9 s in, as the preview's). The evening shown full height, its view's left edge eased from
// x 825 to 837 of its pixels as it's revealed (the approved 03 to 05's crop, 934 of them wide: its centre 1291.84 to
// 1303.84). Its evening is the approved package's (evening-return: Narevima and Tyvu in their places, leaning to the hawk,
// who has landed lower on Tyvu's forearm and is smoothing his feathers).
const EMVORI_EVENING_X = EMVORI_TERRACE_X + 1774 * EMVORI_TERRACE_K;
const EMVORI_EVENING = x => EMVORI_EVENING_X + x * EMVORI_TERRACE_K; // (a place in the evening plate's own pixels)
const EMVORI_CLOUD_MS = 5700, EMVORI_CLOUD_AT = 3060, EMVORI_REVEAL_MS = 4300;
const EMVORI_CLOUD = { src: 'ui/story/emvori/evening-cloud.webp', size: [1618, 1983], scale: 1.76, ref: [720, 684], delay: 50, ms: EMVORI_CLOUD_MS,
  from: [360 + 0.63 * 1980, 342 - 1980], to: [360 - 0.63 * 1980, 342 + 1980], cover: [0.458, 0.689] };
const EMVORI_FREE_MS = 6000; // stop 06: Aevro gliding off over the ridge
// stop 06's free flight (Three_Bonds_Sequence.json, 41 samples, in the valley's pixels): [body x, body y, the picture's width]
const EMVORI_FREE_PATH = [[4050.0,250.0,480.0],[4081.491,235.656,453.221],[4112.566,221.617,427.026],[4143.218,207.967,401.483],[4173.441,194.792,376.66],[4203.226,182.179,352.627],[4232.568,170.213,329.453],[4261.458,158.98,307.204],[4289.89,148.565,285.952],[4317.857,139.055,265.763],[4345.351,130.534,246.707],[4372.366,123.089,228.852],[4398.894,116.806,212.267],[4424.929,111.769,197.021],[4450.463,108.066,183.182],[4475.489,105.781,170.819],[4500.0,105.0,160.0],[4524.078,105.084,150.296],[4547.802,105.332,141.204],[4571.158,105.742,132.684],[4594.132,106.311,124.694],[4616.712,107.035,117.194],[4638.884,107.911,110.142],[4660.635,108.936,103.499],[4681.953,110.106,97.223],[4702.822,111.418,91.274],[4723.232,112.87,85.611],[4743.167,114.457,80.192],[4762.616,116.176,74.978],[4781.565,118.025,69.928],[4800.0,120.0,65.0],[4817.965,123.291,60.198],[4835.507,128.91,55.561],[4852.621,136.584,51.102],[4869.302,146.041,46.835],[4885.545,157.01,42.772],[4901.344,169.218,38.928],[4916.695,182.393,35.315],[4931.591,196.263,31.947],[4946.028,210.556,28.838],[4960.0,225.0,26.0]];
// stop 06's framings (the package's portrait crops): Dazek's hand and the lion, Esku with the cage, the sky above Tyvu
const EMVORI_DAZEK = 1475 / 5334, EMVORI_TYVU = 4000 / 5334;
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_EVENING_X + 1774 * EMVORI_TERRACE_K, 724],
    view: 724,
    parallax: 'stops',
    layers: {
      // the shared valley: one continuous picture for stops 01 and 02, carrying straight on from the one to the other,
      // a slower depth than the family (as the owner's package asks): exactly registered at each stop, drifting a little
      // behind between them
      background: { factor: 0.92, planes: [
        { id: 'emvori-valley-left', src: 'ui/story/emvori/valley-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
        { id: 'emvori-valley-right', src: 'ui/story/emvori/valley-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
        // stop 06's evening: the same valley, graded (stop 05's own evening is a plate of its own: see EMVORI_EVENING)
        { id: 'emvori-evening-valley-left', src: 'ui/story/emvori/evening-valley-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 2, cover: true, fromStop: 5, untilStop: 5, fade: 1600 },
        { id: 'emvori-evening-valley-right', src: 'ui/story/emvori/evening-valley-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 2, cover: true, fromStop: 5, untilStop: 5, fade: 1600 },
        // stop 06's Aevro gliding off freely (only in its last sentence), in stop 04's box over the valley and with its
        // ridge mask, from p 0.5
        { kind: 'flight', id: 'emvori-free', stop: 5, show: 'fly', x: 3000 * EMVORI_K, y: 0, w: 2334 * EMVORI_K, h: 1600 * EMVORI_K, z: 3,
          unit: EMVORI_K, ms: EMVORI_FREE_MS, switchAt: 2, poses: ['glide', 'glide'],
          sprites: { glide: { src: 'ui/story/emvori/evening-hawk-free.webp', size: [1536, 1024], pivot: [800, 520] } },
          path: EMVORI_FREE_PATH.map(([x, y, w]) => ({ x, y, w })), mask: { src: 'ui/story/emvori/hawk-ridge-mask.png', from: 0.5 } },
      ] },
      main: { factor: 1, planes: [
        // stops 01 and 02, one valley: three planes on one rectangle, each with its own depth (depth.factor, from stop 01's
        // camera, all the way to stop 02's end: through): the sky and far mountains (opaque) and the green valley with its
        // river and villages, at both stops; in front the four (Dazek, Esku, Narevima, Tyvu) on their terrace at stop 01,
        // Narevima and Tyvu on their rock at stop 02 (moved x 1400 on), changed at once (instant)
        // while the near rock covers the whole picture (the stop's sweep), never both at a time
        { id: 'emvori-opening-far', src: 'ui/story/emvori/opening-far.webp', x: EMVORI_OPEN, y: 0, w: EMVORI_OPEN_W, h: 724, z: 1, cover: true,
          untilStop: 1, instant: true, depth: { factor: 0.2, stop: 0, through: 2 } },
        { id: 'emvori-opening-mid', src: 'ui/story/emvori/opening-mid.webp', x: EMVORI_OPEN, y: 0, w: EMVORI_OPEN_W, h: 724, z: 2,
          untilStop: 1, instant: true, depth: { factor: 0.55, stop: 0, through: 2 } },
        { id: 'emvori-opening-front', src: 'ui/story/emvori/opening-front.webp', x: EMVORI_OPEN, y: 0, w: EMVORI_OPEN_W, h: 724, z: 3,
          untilStop: 0, instant: true },
        { id: 'emvori-homecoming-front', src: 'ui/story/emvori/continuous-homecoming.webp', x: EMVORI_HOME_X, y: 0, w: EMVORI_OPEN_W, h: 724, z: 3,
          fromStop: 1, untilStop: 1, instant: true, hold: true },
        // stops 03 and 04's terrace (docs/emvori/stop-03-05-approved and stop-04-release-overhead: Dazek and Borzun on the
        // left, Esku and Kesru beside them, Narevima and Tyvu on the right, the hawk on his right hand; a finished plate,
        // 1774 x 887, kept pixel for pixel as lossless WebP), changed in under the rock from stop 02 and kept with the
        // camera on its way there (hold); the view from above is laid over it under the rock of stop 04 (its overhead)
        { id: 'emvori-release-terrace', src: 'ui/story/emvori/release-terrace.webp', x: EMVORI_TERRACE_X, y: 0, w: 1774 * EMVORI_TERRACE_K, h: 724, z: 3,
          cover: true, fromStop: 2, untilStop: 3, instant: true, hold: true },
        // stop 05's evening (the hawk landed on Tyvu's forearm, smoothing his feathers), reached under the cloud
        { id: 'emvori-evening-return', src: 'ui/story/emvori/evening-return.webp', x: EMVORI_EVENING_X, y: 0, w: 1774 * EMVORI_TERRACE_K, h: 724, z: 3,
          cover: true, fromStop: 4, untilStop: 4, instant: true },
        // stop 06's three bonds, in the same evening
        { id: 'emvori-evening-bonds-left', src: 'ui/story/emvori/evening-bonds-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 5, untilStop: 5 },
        { id: 'emvori-evening-bonds-right', src: 'ui/story/emvori/evening-bonds-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 5, untilStop: 5 },
        // Sister Ama's room, as in js/story-manifest.js, moved to follow the valley
        { id: 'ama-window-view', src: 'ui/story/ama/01-raamuitzicht.png', x: EMVORI_AMA + 283.04, y: -13.58, w: 135.75, h: 298.65, z: 1,
          cover: true, drift: { x: 5.43, y: 3.62, stop: 6 } },
        { id: 'ama-temple', src: 'ui/story/ama/02-ama-tempel.png', x: EMVORI_AMA, y: 0, w: 407.48, h: 724, z: 2,
          cover: [[EMVORI_AMA, 0, 343, 724], [EMVORI_AMA + 343, 246.61, 64.48, 477.39], [EMVORI_AMA + 343, 0, 64.48, 27.83]] },
      ] },
      // the leaves above and the flowers and rocks in the lower corners, a little ahead of the camera between the stops
      foreground: { factor: 1.1, planes: [
        { id: 'emvori-foreground-left', src: 'ui/story/emvori/foreground-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, untilStop: 3, fade: 1600 },
        { id: 'emvori-foreground-right', src: 'ui/story/emvori/foreground-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, untilStop: 3, fade: 1600 },
        // stop 06's evening: the same foreground, graded
        { id: 'emvori-evening-foreground-left', src: 'ui/story/emvori/evening-foreground-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, fromStop: 5, untilStop: 5, fade: 1600 },
        { id: 'emvori-evening-foreground-right', src: 'ui/story/emvori/evening-foreground-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, fromStop: 5, untilStop: 5, fade: 1600 },
      ] },
    },
  },
  script: {
    opening: { zoom: 1.09, ms: 10000, delay: 1400 },
    stops: [
      // 01, the family at peace (the words of the continuous sequence's manifest: Narevima named, Tyvu's beloved, where
      // it said "mijn zuster"; in its three fragments): the picture above, its words under it (split), told a fragment at
      // a time while the camera travels slowly from x 220 to 620 (its view's left edge, held in the picture: a wide screen
      // travels less); a swipe looks around between those two (explore), and at the end goes on, through the valley to
      // stop 02 (its sweep). Reached through black (cut) from the valley.
      { title: 'Emvori', at: [EMVORI_OPEN + 220 * EMVORI_OPEN_K, 362], edge: 'left', looks: { end: [EMVORI_OPEN + 620 * EMVORI_OPEN_K, 362] },
        frame: [EMVORI_OPEN, 0, EMVORI_OPEN_W, 724], cut: true, split: true, explore: true, snow: false, mist: false,
        text: 'Lang geleden kende Emvori vrede.\n\nMijn broers, Narevima en ik hadden die wereld samen geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.',
        beats: [
          { text: 'Lang geleden kende Emvori vrede.', look: 'end', ms: EMVORI_OPEN_MS, travel: true },
          { text: '\n\nMijn broers, Narevima en ik hadden die wereld samen geschapen. Dazek, de oudste, beschermde wat we bouwden.', wait: EMVORI_OPEN_WAITS[0] },
          { text: ' Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.', wait: EMVORI_OPEN_WAITS[1], hold: EMVORI_OPEN_HOLD },
        ] },
      // 02, Tyvu's homecoming (the words of the continuous sequence, in its two fragments): in the same valley, the camera
      // sliding on from stop 01 without a break (sweep: the near rock crossing the picture, the foreground changed under
      // it; back the same way), then travelling slowly from x 1700 to 1950 as it's told; the picture's height and the
      // words' place as at stop 01 (split: room kept for the longer of the two stops' words); a swipe to look around.
      // On to stop 03 the same way (its sweep).
      { title: 'Tyvu', at: [EMVORI_OPEN + 1700 * EMVORI_OPEN_K, 362], edge: 'left', looks: { end: [EMVORI_OPEN + 1950 * EMVORI_OPEN_K, 362] },
        frame: [EMVORI_OPEN, 0, EMVORI_OPEN_W, 724], cut: true, split: true, explore: true, snow: false, mist: false,
        sweep: { ms: EMVORI_SWEEP_MS, src: 'ui/story/emvori/continuous-rock.webp', size: [1774, 887], solid: [0.15, 0.85], fill: '#687065' },
        text: 'Ik was Tyvu, de jongste. Ik verkende de bergen en zocht veilige plaatsen voor haar schepselen. Wanneer ik thuiskwam, legde ze haar werk neer om naar mijn verhalen te luisteren.',
        beats: [
          { text: 'Ik was Tyvu, de jongste. Ik verkende de bergen en zocht veilige plaatsen voor haar schepselen.', look: 'end', ms: EMVORI_HOME_MS, travel: true },
          { text: ' Wanneer ik thuiskwam, legde ze haar werk neer om naar mijn verhalen te luisteren.', wait: EMVORI_HOME_WAIT, hold: EMVORI_HOME_HOLD },
        ] },
      // 03, the three gifts (the approved words, a sentence at a time): on the terrace, the camera sliding on from stop 02
      // without a break (sweep: the same rock, mirrored, the picture changed under it; back the same way), then as the
      // approved preview: on the hawk, down to Dazek and Borzun, to Esku and Kesru, each before he's named, and back to
      // Narevima and Tyvu as the last is told, where stop 04 goes on without a cut. The picture's height and the words'
      // place as at stops 01, 02 and 04.
      { title: 'Drie geschenken', at: [EMVORI_TERRACE(1149.84), 362],
        looks: { borzun: EMVORI_CROP([182, 295, 575]), kesru: EMVORI_CROP([340, 304, 565]), end: [EMVORI_TERRACE(1149.84), 362] },
        frame: [EMVORI_TERRACE_X, 0, 1774 * EMVORI_TERRACE_K, 724], sees: EMVORI_PAIR, split: true, snow: false, mist: false,
        sweep: { ms: EMVORI_SWEEP_MS, src: 'ui/story/emvori/continuous-rock.webp', size: [1774, 887], solid: [0.15, 0.85], fill: '#687065', flip: true },
        text: 'Als dank schonk ze me een havik.\n\nDazek had van haar een leeuw gekregen, Borzun. Esku een raaf, Kesru. Ieder dier droeg iets van haar levenskracht.',
        beats: [
          { text: 'Als dank schonk ze me een havik.' },
          { text: '', look: 'borzun', ms: 4600, travel: true, wait: 3100 },
          { text: '\n\nDazek had van haar een leeuw gekregen, Borzun.', wait: 3100 },
          { text: '', look: 'kesru', ms: 2500, travel: true, wait: 3700 },
          { text: ' Esku een raaf, Kesru.', wait: 1500 },
          { text: '', look: 'end', ms: 4600, travel: true, wait: 4300 },
          { text: ' Ieder dier droeg iets van haar levenskracht.', wait: 100, hold: EMVORI_GIFT_HOLD },
        ] },
      // 04, the release (the approved words, the question first), told a sentence at a time on the picture above, the
      // words under it (split): the question in stop 03's last view, the camera easing right to Narevima and Tyvu over the
      // answer, then the
      // rock (wipe) and under it the view from above (overhead) and the last sentence (cue release). Straight on from stop
      // 03's last view (continues: the same picture, no cut), and on to stop 05 under a cloud (stop 05's). With reduced motion, still pictures (stillBeats): the two on the terrace, then,
      // as the last sentence comes, the view from above faded in, still.
      { title: 'Vrijlaten', at: [EMVORI_TERRACE(1149.84), 362], looks: { end: [EMVORI_TERRACE(1380), 362] }, frame: [EMVORI_TERRACE_X, 0, 1774 * EMVORI_TERRACE_K, 724],
        sees: EMVORI_PAIR, continues: true, split: true, stillBeats: true, snow: false, mist: false,
        wipe: { ms: EMVORI_WIPE_MS, src: 'ui/story/emvori/continuous-rock.webp', size: [1774, 887], solid: [0.15, 0.85], fill: '#687065', wide: 2 },
        overhead: EMVORI_OVER,
        text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.',
        beats: [
          { text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.' },
          { text: '\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’', look: 'end', ms: EMVORI_PAN_MS, travel: true, wait: EMVORI_ASK_MS },
          { text: '\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.', cue: 'release', wait: EMVORI_ROCK_AT,
            hold: EMVORI_WIPE_MS / 2 + EMVORI_CLOUD_AT }, // (on to 05 while the hawk still flies: the cloud from his way)
        ] },
      // 05, the return (the official words, unchanged), told a sentence at a time: reached from the view from above under
      // a cloud (cloud: from the hawk's way, upper right, to the lower left; back the other way), the evening already there
      // beneath it, the hawk on Tyvu's forearm smoothing his feathers, the first sentence told as it changes; the view eased a little right as the
      // cloud goes (the preview's). The picture's height and the words' place as at stop 04 (split). Through black on to 06.
      { title: 'Terugkeer', at: [EMVORI_EVENING(1291.84), 362], looks: { end: [EMVORI_EVENING(1303.84), 362] }, frame: [EMVORI_EVENING_X, 0, 1774 * EMVORI_TERRACE_K, 724],
        split: true, snow: false, mist: false, cloud: EMVORI_CLOUD,
        text: 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.\n\n‘Heeft hij al een naam?’ vroeg ze.\n\nIk schudde mijn hoofd. De havik keek even naar me op.\n\n‘Aevro,’ zei ik.\n\nMijn zuster glimlachte.',
        beats: [
          { text: 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.', look: 'end', ms: EMVORI_REVEAL_MS, travel: true },
          { text: '\n\n‘Heeft hij al een naam?’ vroeg ze.', wait: EMVORI_REVEAL_MS + 3400 },
          { text: '\n\nIk schudde mijn hoofd.' },
          { text: ' De havik keek even naar me op.', wait: 1800 },
          { text: '\n\n‘Aevro,’ zei ik.', wait: 2800 },
          { text: '\n\nMijn zuster glimlachte.', wait: 2800, hold: 5000 },
        ] },
      // 06, three bonds (the official words, unchanged), a sentence at a time: the camera on Dazek and the lion, eased in
      // to Esku and the closed cage, then to the sky above Tyvu as Aevro glides off
      { title: 'Drie banden', at: [EMVORI_DAZEK * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], cut: true, snow: false, mist: false,
        looks: { esku: { fit: [1750 * EMVORI_K, 550 * EMVORI_K, 1150 * EMVORI_K, 1533 * EMVORI_K], max: 1.4 }, tyvu: [EMVORI_TYVU * EMVORI_W, 362] },
        text: 'Dazek verlangde gehoorzaamheid van Borzun. Esku hield Kesru gevangen om diens vermogens te onderzoeken. Ik liet Aevro gaan waar hij wilde.',
        beats: [
          { text: 'Dazek verlangde gehoorzaamheid van Borzun.' },
          { text: ' Esku hield Kesru gevangen om diens vermogens te onderzoeken.', look: 'esku', ms: 2600, wait: 3400 },
          { text: ' Ik liet Aevro gaan waar hij wilde.', look: 'tyvu', ms: 2600, cue: 'fly', wait: 5200, hold: 9500 },
        ] },
      { title: 'Sister Ama', cut: true, at: [EMVORI_AMA + 203.74, 0], frame: [EMVORI_AMA, 0, 407.48, 724], snow: false, mist: false },
    ],
    ama: STORY_SCRIPT.ama,
  },
};
