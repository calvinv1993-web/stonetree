'use strict';
// EMVORI's opening, a preview beside the story the game tells now (index.html?story&emvori; add &storydev for the
// development view). The format is js/story-manifest.js's and js/story-script.js's (docs/story-panorama.md); what it
// holds and why is in docs/emvori/README.md.
//
// Stops 01, 02 and 03 are one scene of their own, one valley the camera slides through without a break, a near rock
// covering each change (docs/emvori/continuous-01-02 and continuous-01-03, after the owner's three-plane opening,
// docs/emvori/opening-three-layers): see EMVORI_OPEN below. Stop 04 is a scene of its own beside it, through black (its
// terrace, the rock again, and under it the view from above: docs/emvori/stop-04-release-overhead; see EMVORI_TERRACE
// below). (Earlier pictures of stops 01 to 04, family-left/right, homecoming-left/right, homecoming-far/mid/front,
// gifts-left/right, release-left/right, hawk-takeoff and hawk-glide, are no longer shown; the files are kept.)
// One valley behind the stops from 05 on: the owner's EMVORI_Shared_Valley (5334 x 3200, lossless, kept unchanged in
// docs/emvori/source), shown from a derivative in two halves (sprites/ui/story/emvori/valley-left and valley-right, WebP
// at quality 90, 2699 x 3200 each, overlapping 64 of its pixels: one picture of 17 million pixels is more than an iPhone
// decodes safely at once). Placed at 724 / 3200 = 0.22625 world units a pixel, so the valley is 1206.8175 x 724. In
// front, the shared foreground: the owner's EMVORI_Shared_Foreground (5334 x 3200, RGBA, lossless, kept unchanged in
// docs/emvori/shared-foreground), on the same canvas, cut the same way (foreground-left and foreground-right). The
// middle planes of the later stops are on the valley's own canvas too, cut edge to edge at x 2667 (see-through halves
// drawn twice would show a line). The valley is a slower depth (factor 0.92) and the foreground a faster one (1.1).
// Stop 05, the return (docs/emvori/stop-05: the owner's package, its masters unchanged): that evening. Its pictures are
// the owner's evening grade (Evening_Grade.json, the exact formula, applied once to derivatives made ahead, never in
// the page): the valley, the foreground, the return terrace (EMVORI_Stop_05_Return_Base: all four, the hawk taken off
// the arm) and the hawk's poses, all at three quarters of their size (the words and the rest of the page ungraded).
// At "Die avond" the evening planes come in over the day's (1.6 s, the world exactly where it was), and the same hawk
// comes back over the ridge from the right, by himself, along the package's path (Return_Sequence.json: the glide
// mirrored, small and behind the ridge's mask at first, then the compact touchdown pose), to land on Tyvu's bracer at
// the package's foot anchor [3845, 1420] as "Hij landde op mijn arm" is told. Then the poses as the words say: preening,
// looking up at Tyvu; the camera eases in to the two of them at the question and to Narevima's smile at the end. Only
// here is the hawk named: Aevro.
// Stop 06, three bonds (docs/emvori/stop-06: the owner's package, its master unchanged): the same evening (its grade
// applied ahead, as stop 05's; the evening valley and foreground simply stay, no second dusk), and its own middle plane,
// EMVORI_Stop_06_Three_Bonds (Dazek's calm command to Borzun, Esku holding Kesru in a closed cage, Tyvu's hand empty),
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
// mirrored, crossing as the camera slides on from 1950 to 2110, the foreground changed under it half way; stop 03's
// foreground, the three gifts (a new painting, 1774 x 887: Narevima and Tyvu with the hawk on the left, Dazek and Borzun
// in the middle, Esku and Kesru on the right; kept pixel for pixel as lossless WebP), on the same rectangle moved x 1950
// on, past the opening's own edge (the world reaches that far; the far distance and the valley, where they'd show their
// own edge, keep with the camera). Its camera, timed as the manifest's (each way a smoothstep, its fragments at 0, 9.048,
// 17.316 and 20.516 s): on the hawk with Narevima and Tyvu as the first is told, arriving at Dazek and Borzun as he's
// named, at Esku and Kesru as he's named, then a little on until the end. Framed on the figures' middles (the sequence's
// x, its 4096 pixels: Narevima, the hawk and Tyvu 2925, Dazek and the lion 4450, Esku and the raven 5450, the end 5530),
// not on the manifest's left edges (2110, 2790, 3720, 3880), which on a phone's narrower view left the lion's head and
// the raven out; a wide screen, which sees the whole family, travels less.
const EMVORI_SEQ = x => EMVORI_OPEN + x * EMVORI_OPEN_K; // (a place in the continuous sequence's pixels)
const EMVORI_GIFT_X = EMVORI_SEQ(1950);
const EMVORI_GIFT_WAITS = [9048, 8268, 3200], EMVORI_GIFT_END = 6600, EMVORI_GIFT_HOLD = 6600 - 3200 + 3000;
// Stop 04, Laat hem vrij (docs/emvori/stop-04-release-overhead, the owner's approved preview and its
// Sequence_Manifest.json): a scene of its own, its terrace plate placed right after the gifts (724 / 887 world units a
// pixel). The camera eases right across it, from the middle of the preview's first view (x 1149 of its 1774 pixels) to
// Narevima and Tyvu (1380: a little further than the preview's 1300, so a phone's narrower view keeps Tyvu's face), over
// the question and Narevima's answer (3.4 s and 4.8 s; the preview gives the answer 3.85 s), the hawk on Tyvu's right hand
// all the while. The near rock then crosses from right to left in 2.04 s (as the preview's, 2.83 to 4.87 s), starting
// 1.02 s before the pan ends; under its opaque middle the view from above comes in, and the words "Ik hief mijn arm..."
// with it: the hawk already gliding over the ridges, the ground and its mist sliding under him, clouds drifting faster
// below him, over 5.96 s (the preview's 3.85 to 9.81 s), then held to be read.
const EMVORI_TERRACE_K = 724 / 887, EMVORI_TERRACE_X = EMVORI_GIFT_X + EMVORI_OPEN_W;
const EMVORI_TERRACE = x => EMVORI_TERRACE_X + x * EMVORI_TERRACE_K; // (a place in the terrace's own pixels)
const EMVORI_ASK_MS = 3400, EMVORI_ANSWER_MS = 4800, EMVORI_WIPE_MS = 2040, EMVORI_OVER_MS = 5960;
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
// stop 05 opens on Tyvu's arm, where the earlier stop 04 ended (the package's portrait camera 0.775)
const EMVORI_RELEASE = 0.775;
const EMVORI_RETURN_MS = 8000;
const EMVORI_FREE_MS = 6000; // stop 06: Aevro gliding off over the ridge
// stop 06's free flight (Three_Bonds_Sequence.json, 41 samples, in the valley's pixels): [body x, body y, the picture's width]
const EMVORI_FREE_PATH = [[4050.0,250.0,480.0],[4081.491,235.656,453.221],[4112.566,221.617,427.026],[4143.218,207.967,401.483],[4173.441,194.792,376.66],[4203.226,182.179,352.627],[4232.568,170.213,329.453],[4261.458,158.98,307.204],[4289.89,148.565,285.952],[4317.857,139.055,265.763],[4345.351,130.534,246.707],[4372.366,123.089,228.852],[4398.894,116.806,212.267],[4424.929,111.769,197.021],[4450.463,108.066,183.182],[4475.489,105.781,170.819],[4500.0,105.0,160.0],[4524.078,105.084,150.296],[4547.802,105.332,141.204],[4571.158,105.742,132.684],[4594.132,106.311,124.694],[4616.712,107.035,117.194],[4638.884,107.911,110.142],[4660.635,108.936,103.499],[4681.953,110.106,97.223],[4702.822,111.418,91.274],[4723.232,112.87,85.611],[4743.167,114.457,80.192],[4762.616,116.176,74.978],[4781.565,118.025,69.928],[4800.0,120.0,65.0],[4817.965,123.291,60.198],[4835.507,128.91,55.561],[4852.621,136.584,51.102],[4869.302,146.041,46.835],[4885.545,157.01,42.772],[4901.344,169.218,38.928],[4916.695,182.393,35.315],[4931.591,196.263,31.947],[4946.028,210.556,28.838],[4960.0,225.0,26.0]];
// stop 06's framings (the package's portrait crops): Dazek's hand and the lion, Esku with the cage, the sky above Tyvu
const EMVORI_DAZEK = 1475 / 5334, EMVORI_TYVU = 4000 / 5334; // stop 05: the hawk's return, from over the ridge to his feet on the bracer
// the return's path (Return_Sequence.json, up to the landing at its p 0.82, made 0 to 1): [p, body x, body y, the
// picture's width, its pose: g(lide) or t(ouchdown)], in the valley's pixels
const EMVORI_RETURN_PATH = [[0.0,4960.0,225.0,26.0,'g'],[0.0203,4940.0,201.2,31.9,'g'],[0.0406,4919.4,177.5,37.9,'g'],[0.061,4898.0,155.2,43.9,'g'],[0.0813,4875.9,135.2,50.0,'g'],[0.1016,4853.0,118.7,56.2,'g'],[0.122,4829.4,106.8,62.4,'g'],[0.1423,4805.0,100.5,68.7,'g'],[0.1626,4779.9,98.7,75.1,'g'],[0.1829,4754.2,97.2,81.4,'g'],[0.2033,4727.9,95.8,87.8,'g'],[0.2236,4701.0,94.6,94.2,'g'],[0.2439,4673.3,93.5,100.6,'g'],[0.2642,4645.0,92.6,107.1,'g'],[0.2845,4615.8,91.8,113.7,'g'],[0.3049,4585.9,91.2,120.4,'g'],[0.3252,4555.0,90.7,127.2,'g'],[0.3455,4523.3,90.3,134.1,'g'],[0.3659,4490.6,90.1,141.2,'g'],[0.3862,4456.9,90.0,148.5,'g'],[0.4065,4420.6,92.1,155.9,'g'],[0.4268,4379.1,100.1,163.4,'g'],[0.4472,4333.9,113.5,170.9,'g'],[0.4675,4286.2,131.7,178.5,'g'],[0.4878,4237.4,154.1,186.3,'g'],[0.5081,4189.0,180.0,194.3,'g'],[0.5285,4142.2,208.8,202.7,'g'],[0.5488,4098.6,239.9,211.3,'g'],[0.5691,4059.4,272.5,220.4,'g'],[0.5894,4026.1,306.1,229.9,'g'],[0.6098,4000.0,340.0,240.0,'g'],[0.6301,3978.2,377.7,250.7,'g'],[0.6504,3957.2,422.6,262.2,'g'],[0.6707,3937.3,474.0,274.5,'g'],[0.6911,3918.9,531.2,287.4,'g'],[0.7114,3902.4,593.5,300.9,'g'],[0.7317,3888.1,660.2,315.0,'g'],[0.752,3876.6,730.7,329.5,'g'],[0.7724,3868.1,804.2,344.6,'g'],[0.7927,3845.0,1058.0,532.0,'t'],[0.813,3845.0,1093.5,532.0,'t'],[0.8333,3845.0,1129.0,532.0,'t'],[0.8537,3845.0,1164.5,532.0,'t'],[0.874,3845.0,1200.0,532.0,'t'],[0.8943,3845.0,1235.5,532.0,'t'],[0.9146,3845.0,1270.9,532.0,'t'],[0.935,3845.0,1306.4,532.0,'t'],[0.9553,3845.0,1341.9,532.0,'t'],[0.9756,3845.0,1377.4,532.0,'t'],[1.0,3845.0,1420.0,532.0,'t']]; // the flight, p 0 to 1 (the ridge starts to hide it at p 0.62, 4.0 s in)
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_TERRACE_X + 1774 * EMVORI_TERRACE_K, 724],
    view: 724,
    parallax: 'stops',
    layers: {
      // the shared valley: one continuous picture for stops 01 and 02, carrying straight on from the one to the other,
      // a slower depth than the family (as the owner's package asks): exactly registered at each stop, drifting a little
      // behind between them
      background: { factor: 0.92, planes: [
        { id: 'emvori-valley-left', src: 'ui/story/emvori/valley-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
        { id: 'emvori-valley-right', src: 'ui/story/emvori/valley-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 1, cover: true },
        // stop 05's evening: the same valley, graded, coming in over the day's
        { id: 'emvori-evening-valley-left', src: 'ui/story/emvori/evening-valley-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 2, cover: true, fromStop: 4, untilStop: 5, fade: 1600 },
        { id: 'emvori-evening-valley-right', src: 'ui/story/emvori/evening-valley-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 2, cover: true, fromStop: 4, untilStop: 5, fade: 1600 },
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
          untilStop: 2, instant: true, depth: { factor: 0.2, stop: 0, through: 2 } },
        { id: 'emvori-opening-mid', src: 'ui/story/emvori/opening-mid.webp', x: EMVORI_OPEN, y: 0, w: EMVORI_OPEN_W, h: 724, z: 2,
          untilStop: 2, instant: true, depth: { factor: 0.55, stop: 0, through: 2 } },
        { id: 'emvori-opening-front', src: 'ui/story/emvori/opening-front.webp', x: EMVORI_OPEN, y: 0, w: EMVORI_OPEN_W, h: 724, z: 3,
          untilStop: 0, instant: true },
        { id: 'emvori-homecoming-front', src: 'ui/story/emvori/continuous-homecoming.webp', x: EMVORI_HOME_X, y: 0, w: EMVORI_OPEN_W, h: 724, z: 3,
          fromStop: 1, untilStop: 1, instant: true, hold: true },
        // stop 03's three gifts, moved x 1950 on (beyond the opening's rectangle: the world goes on there), changed the
        // same way under the rock. Both foregrounds keep with the camera rather than show their own edge (hold: a wide
        // view, at stop 02 or on the way, would otherwise see the ground of their rock end in a straight line), as the
        // sequence's own preview holds them
        { id: 'emvori-continuous-gifts', src: 'ui/story/emvori/continuous-gifts.webp', x: EMVORI_GIFT_X, y: 0, w: EMVORI_OPEN_W, h: 724, z: 3,
          fromStop: 2, untilStop: 2, instant: true, hold: true },
        // stop 04's terrace (docs/emvori/stop-04-release-overhead: Narevima and Tyvu on the right, the hawk on his right
        // hand; a finished plate, 1774 x 887, kept pixel for pixel as lossless WebP), a scene of its own straight after
        // the gifts, reached through black; the view from above is laid over it under the rock (the stop's overhead)
        { id: 'emvori-release-terrace', src: 'ui/story/emvori/release-terrace.webp', x: EMVORI_TERRACE_X, y: 0, w: 1774 * EMVORI_TERRACE_K, h: 724, z: 3,
          cover: true, fromStop: 3, untilStop: 3, instant: true },
        // stop 05's return terrace, in the evening (all four; no hawk on the arm: he comes back as a bird of his own)
        { id: 'emvori-evening-return-left', src: 'ui/story/emvori/evening-return-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 4, untilStop: 4, fade: 1600 },
        { id: 'emvori-evening-return-right', src: 'ui/story/emvori/evening-return-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 4, untilStop: 4, fade: 1600 },
        // stop 06's three bonds, in the same evening
        { id: 'emvori-evening-bonds-left', src: 'ui/story/emvori/evening-bonds-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 5, untilStop: 5 },
        { id: 'emvori-evening-bonds-right', src: 'ui/story/emvori/evening-bonds-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 5, untilStop: 5 },
        // the hawk coming back (stop 05), on the middle plane's own transform so that, settled, he never leaves the arm
        // (the camera stands still while he flies, where every depth lies as placed); in a box over the valley's pixels
        // x 3000 to 5334, y 0 to 2000; the ridge's mask (the package's, over this box) only while he's still far, up to
        // the package's p 0.25. His poses are painted: never cycled, one shown at a time
        { kind: 'flight', id: 'emvori-return', stop: 4, show: 'start', stay: true, endPose: 'look', x: 3000 * EMVORI_K, y: 0, w: 2334 * EMVORI_K, h: 2000 * EMVORI_K, z: 3,
          unit: EMVORI_K, ms: EMVORI_RETURN_MS, poses: ['glide', 'touchdown'],
          sprites: { glide: { src: 'ui/story/emvori/evening-hawk-glide.webp', size: [1536, 1024], pivot: [736, 520] },
            touchdown: { src: 'ui/story/emvori/evening-hawk-touchdown.webp', size: [1024, 1536], pivot: [425, 992] },
            preen: { src: 'ui/story/emvori/evening-hawk-preen.webp', size: [1024, 1536], pivot: [425, 992] },
            look: { src: 'ui/story/emvori/evening-hawk-look.webp', size: [1024, 1536], pivot: [425, 992] } },
          path: EMVORI_RETURN_PATH.map(([p, x, y, w, pose]) => ({ p, x, y, w, pose: pose === 'g' ? 'glide' : 'touchdown' })),
          mask: { src: 'ui/story/emvori/evening-ridge-mask.png', until: Math.round(0.25 / 0.82 * 1000) / 1000 } },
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
        // stop 05's evening: the same foreground, graded
        { id: 'emvori-evening-foreground-left', src: 'ui/story/emvori/evening-foreground-left.webp', x: 0, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, fromStop: 4, untilStop: 5, fade: 1600 },
        { id: 'emvori-evening-foreground-right', src: 'ui/story/emvori/evening-foreground-right.webp', x: 2635 * EMVORI_K, y: 0, w: 2699 * EMVORI_K, h: 724, z: 3, fromStop: 4, untilStop: 5, fade: 1600 },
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
      // 03, the three gifts (the words of the continuous sequence's manifest, in its four fragments): in the same valley,
      // the camera sliding on from stop 02 without a break (sweep: the same rock, mirrored, the foreground changed under
      // it; back the same way), then travelling as it's told, the hawk with Narevima and Tyvu, Dazek and Borzun, Esku and
      // Kesru each in view in turn as they're named; the picture's height and the words' place as at stops 01 and 02. A
      // swipe to look around. Through black on to stop 04 (cut).
      { title: 'Drie geschenken', at: [EMVORI_SEQ(2925), 362], looks: { borzun: [EMVORI_SEQ(4450), 362], kesru: [EMVORI_SEQ(5450), 362], end: [EMVORI_SEQ(5530), 362] },
        frame: [EMVORI_GIFT_X, 0, EMVORI_OPEN_W, 724], cut: true, split: true, explore: true, snow: false, mist: false,
        sweep: { ms: EMVORI_SWEEP_MS, src: 'ui/story/emvori/continuous-rock.webp', size: [1774, 887], solid: [0.15, 0.85], fill: '#687065', flip: true },
        text: 'Als dank schonk ze me een havik.\n\nDazek had van haar een leeuw gekregen, Borzun. Esku een raaf, Kesru. Ieder dier droeg iets van haar levenskracht.',
        beats: [
          { text: 'Als dank schonk ze me een havik.', look: 'borzun', ms: EMVORI_GIFT_WAITS[0], travel: true },
          { text: '\n\nDazek had van haar een leeuw gekregen, Borzun.', look: 'kesru', ms: EMVORI_GIFT_WAITS[1], travel: true, wait: EMVORI_GIFT_WAITS[0] },
          { text: ' Esku een raaf, Kesru.', look: 'end', ms: EMVORI_GIFT_END, travel: true, wait: EMVORI_GIFT_WAITS[1] },
          { text: ' Ieder dier droeg iets van haar levenskracht.', wait: EMVORI_GIFT_WAITS[2], hold: EMVORI_GIFT_HOLD },
        ] },
      // 04, the release (the approved words, the question first), told a sentence at a time on the picture above, the
      // words under it (split): the camera easing right to Narevima and Tyvu over the question and the answer, then the
      // rock (wipe) and under it the view from above (overhead) and the last sentence (cue release). Through black from
      // stop 03 and on to stop 05 (cut). With reduced motion, still pictures (stillBeats): the two on the terrace, then,
      // as the last sentence comes, the view from above faded in, still.
      { title: 'Vrijlaten', at: [EMVORI_TERRACE(1149), 362], looks: { end: [EMVORI_TERRACE(1380), 362] }, frame: [EMVORI_TERRACE_X, 0, 1774 * EMVORI_TERRACE_K, 724],
        cut: true, split: true, stillBeats: true, snow: false, mist: false,
        wipe: { ms: EMVORI_WIPE_MS, src: 'ui/story/emvori/continuous-rock.webp', size: [1774, 887], solid: [0.15, 0.85], fill: '#687065', wide: 2 },
        overhead: EMVORI_OVER,
        text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.',
        beats: [
          { text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.', look: 'end', ms: EMVORI_ASK_MS + EMVORI_ANSWER_MS, travel: true },
          { text: '\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’', wait: EMVORI_ASK_MS },
          { text: '\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.', cue: 'release', wait: EMVORI_ANSWER_MS - EMVORI_WIPE_MS / 2,
            hold: EMVORI_WIPE_MS / 2 + EMVORI_OVER_MS + 3000 },
        ] },
      // 05, the return (the official words, unchanged), told a sentence at a time: the evening comes in and the hawk flies
      // back at the first sentence, lands as the second begins, preens, looks up before he's named; the camera eases in
      // to Tyvu and Narevima at the question (on a phone, where the view is already that close, it only moves a little)
      // and to her smile at the end. Through black from stop 04 (a scene of its own), the evening coming in over the day
      { title: 'Terugkeer', at: [EMVORI_RELEASE * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], snow: false, mist: false,
        looks: { naming: { fit: [2780 * EMVORI_K, 500 * EMVORI_K, 1800 * EMVORI_K, 1100 * EMVORI_K], max: 1.33 },
          smile: { fit: [2600 * EMVORI_K, 700 * EMVORI_K, 1000 * EMVORI_K, 600 * EMVORI_K], max: 1.35 } },
        text: 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.\n\n‘Heeft hij al een naam?’ vroeg ze.\n\nIk schudde mijn hoofd. De havik keek even naar me op.\n\n‘Aevro,’ zei ik.\n\nMijn zuster glimlachte.',
        beats: [
          { text: 'Die avond zat Narevima naast me toen hij terugkeerde.', cue: 'fly' },
          { text: ' Hij landde op mijn arm', wait: EMVORI_RETURN_MS },
          { text: ' en begon zijn veren glad te strijken.', pose: 'preen', wait: 1400 },
          { text: '\n\n‘Heeft hij al een naam?’ vroeg ze.', look: 'naming', ms: 3200, wait: 3400 },
          { text: '\n\nIk schudde mijn hoofd.' },
          { text: ' De havik keek even naar me op.', pose: 'look', wait: 1800 },
          { text: '\n\n‘Aevro,’ zei ik.', wait: 2800 },
          { text: '\n\nMijn zuster glimlachte.', look: 'smile', ms: 3600, wait: 2800, hold: 5000 },
        ] },
      // 06, three bonds (the official words, unchanged), a sentence at a time: the camera on Dazek and the lion, eased in
      // to Esku and the closed cage, then to the sky above Tyvu as Aevro glides off
      { title: 'Drie banden', at: [EMVORI_DAZEK * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], snow: false, mist: false,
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
