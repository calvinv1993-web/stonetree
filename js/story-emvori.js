'use strict';
// EMVORI's opening, a preview beside the story the game tells now (index.html?story&emvori; add &storydev for the
// development view). The format is js/story-manifest.js's and js/story-script.js's (docs/story-panorama.md); what it
// holds and why is in docs/emvori/README.md.
//
// Stops 01 and 02 are one scene of their own, one valley the camera slides through without a break
// (docs/emvori/continuous-01-02, after the owner's three-plane opening, docs/emvori/opening-three-layers): see EMVORI_OPEN
// below. (Their earlier pictures, family-left/right, homecoming-left/right and stop 02's own three planes
// homecoming-far/mid/front, are no longer shown; the files are kept.)
// One valley behind the stops from 03 on: the owner's EMVORI_Shared_Valley (5334 x 3200, lossless, kept unchanged in
// docs/emvori/source), shown from a derivative in two halves (sprites/ui/story/emvori/valley-left and valley-right, WebP
// at quality 90, 2699 x 3200 each, overlapping 64 of its pixels: one picture of 17 million pixels is more than an iPhone
// decodes safely at once). Placed at 724 / 3200 = 0.22625 world units a pixel, so the valley is 1206.8175 x 724. In
// front, the shared foreground: the owner's EMVORI_Shared_Foreground (5334 x 3200, RGBA, lossless, kept unchanged in
// docs/emvori/shared-foreground), on the same canvas, cut the same way (foreground-left and foreground-right). The
// middle planes of the later stops are on the valley's own canvas too, cut edge to edge at x 2667 (see-through halves
// drawn twice would show a line). The valley is a slower depth (factor 0.92) and the foreground a faster one (1.1).
// Stop 04, the release (docs/emvori/stop-04: the owner's package, its masters unchanged): over the same valley and
// foreground, its own middle plane, EMVORI_Stop_04_Release_Terrace (all four, the lion and the raven, Tyvu's arm raised
// and the hawk gone from it), shown from a derivative at three quarters of its size (release-left and release-right,
// 2000 x 2400 each: sharp on a phone, half the memory); and the hawk flying off his arm, a bird of its own (a flight in
// the background depth, registered with the valley and its ridge): two painted poses from the package (takeoff, then
// glide from p 0.42, never both), along the package's path (Flight_Path.json, 61 samples of its body's place and
// size), hidden behind the ridge by the package's mask (applied only to the bird, from p 0.62) and gone at its end.
// Its words are told a sentence at a time (the stop's beats): the question, Narevima's answer, then "Ik hief mijn
// arm" (the release terrace and the hawk on its way in, the camera moving on to the flight), "De havik vloog over de
// vallei" (the hawk leaves the arm), "en verdween achter de bergen" (as the ridge starts to hide it). Until "Ik hief
// mijn arm" the talk is shown on stop 03's picture: the hawk perched on Tyvu's arm, one hawk only.
// Stop 03, the three gifts (docs/emvori/stop-03-characters: the owner's package, its master unchanged): over the same
// valley and foreground, EMVORI_Stop_03_Animal_Gifts (all four; Narevima giving Tyvu the hawk, Dazek with Borzun the
// lion, Esku with Kesru the raven), shown like the release at three quarters of its size (gifts-left and gifts-right).
// It stays through stop 04's talk. Its words are told a sentence at a time, the camera easing from the hawk (0.69) to
// Dazek and the lion (0.28) at "Borzun", to Esku and the raven (0.43) at "Kesru", and back to the hawk at the last
// sentence; on a wide screen the whole family is in view and the camera hardly moves.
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
// stop 03: the framings of its gifts, as the package's portrait views: the hawk with Narevima and Tyvu (0.69, a little left of the
// package's 0.73, so Narevima's face is in view on a phone), Dazek and the
// lion, Esku and the raven
const EMVORI_HAWK = 0.69, EMVORI_LION = 0.28, EMVORI_RAVEN = 0.43;
// stop 04: the dialogue framed on Narevima (face at 0.58) and Tyvu (0.83); the release framed on Tyvu's raised hand
// (0.69) and the whole flight (to 0.93), as the package's portrait camera (0.73 to 0.775)
const EMVORI_TALK = 0.705, EMVORI_RELEASE = 0.775;
const EMVORI_FLY_MS = 6500;
const EMVORI_RETURN_MS = 8000;
const EMVORI_FREE_MS = 6000; // stop 06: Aevro gliding off over the ridge
// stop 06's free flight (Three_Bonds_Sequence.json, 41 samples, in the valley's pixels): [body x, body y, the picture's width]
const EMVORI_FREE_PATH = [[4050.0,250.0,480.0],[4081.491,235.656,453.221],[4112.566,221.617,427.026],[4143.218,207.967,401.483],[4173.441,194.792,376.66],[4203.226,182.179,352.627],[4232.568,170.213,329.453],[4261.458,158.98,307.204],[4289.89,148.565,285.952],[4317.857,139.055,265.763],[4345.351,130.534,246.707],[4372.366,123.089,228.852],[4398.894,116.806,212.267],[4424.929,111.769,197.021],[4450.463,108.066,183.182],[4475.489,105.781,170.819],[4500.0,105.0,160.0],[4524.078,105.084,150.296],[4547.802,105.332,141.204],[4571.158,105.742,132.684],[4594.132,106.311,124.694],[4616.712,107.035,117.194],[4638.884,107.911,110.142],[4660.635,108.936,103.499],[4681.953,110.106,97.223],[4702.822,111.418,91.274],[4723.232,112.87,85.611],[4743.167,114.457,80.192],[4762.616,116.176,74.978],[4781.565,118.025,69.928],[4800.0,120.0,65.0],[4817.965,123.291,60.198],[4835.507,128.91,55.561],[4852.621,136.584,51.102],[4869.302,146.041,46.835],[4885.545,157.01,42.772],[4901.344,169.218,38.928],[4916.695,182.393,35.315],[4931.591,196.263,31.947],[4946.028,210.556,28.838],[4960.0,225.0,26.0]];
// stop 06's framings (the package's portrait crops): Dazek's hand and the lion, Esku with the cage, the sky above Tyvu
const EMVORI_DAZEK = 1475 / 5334, EMVORI_TYVU = 4000 / 5334; // stop 05: the hawk's return, from over the ridge to his feet on the bracer
// the return's path (Return_Sequence.json, up to the landing at its p 0.82, made 0 to 1): [p, body x, body y, the
// picture's width, its pose: g(lide) or t(ouchdown)], in the valley's pixels
const EMVORI_RETURN_PATH = [[0.0,4960.0,225.0,26.0,'g'],[0.0203,4940.0,201.2,31.9,'g'],[0.0406,4919.4,177.5,37.9,'g'],[0.061,4898.0,155.2,43.9,'g'],[0.0813,4875.9,135.2,50.0,'g'],[0.1016,4853.0,118.7,56.2,'g'],[0.122,4829.4,106.8,62.4,'g'],[0.1423,4805.0,100.5,68.7,'g'],[0.1626,4779.9,98.7,75.1,'g'],[0.1829,4754.2,97.2,81.4,'g'],[0.2033,4727.9,95.8,87.8,'g'],[0.2236,4701.0,94.6,94.2,'g'],[0.2439,4673.3,93.5,100.6,'g'],[0.2642,4645.0,92.6,107.1,'g'],[0.2845,4615.8,91.8,113.7,'g'],[0.3049,4585.9,91.2,120.4,'g'],[0.3252,4555.0,90.7,127.2,'g'],[0.3455,4523.3,90.3,134.1,'g'],[0.3659,4490.6,90.1,141.2,'g'],[0.3862,4456.9,90.0,148.5,'g'],[0.4065,4420.6,92.1,155.9,'g'],[0.4268,4379.1,100.1,163.4,'g'],[0.4472,4333.9,113.5,170.9,'g'],[0.4675,4286.2,131.7,178.5,'g'],[0.4878,4237.4,154.1,186.3,'g'],[0.5081,4189.0,180.0,194.3,'g'],[0.5285,4142.2,208.8,202.7,'g'],[0.5488,4098.6,239.9,211.3,'g'],[0.5691,4059.4,272.5,220.4,'g'],[0.5894,4026.1,306.1,229.9,'g'],[0.6098,4000.0,340.0,240.0,'g'],[0.6301,3978.2,377.7,250.7,'g'],[0.6504,3957.2,422.6,262.2,'g'],[0.6707,3937.3,474.0,274.5,'g'],[0.6911,3918.9,531.2,287.4,'g'],[0.7114,3902.4,593.5,300.9,'g'],[0.7317,3888.1,660.2,315.0,'g'],[0.752,3876.6,730.7,329.5,'g'],[0.7724,3868.1,804.2,344.6,'g'],[0.7927,3845.0,1058.0,532.0,'t'],[0.813,3845.0,1093.5,532.0,'t'],[0.8333,3845.0,1129.0,532.0,'t'],[0.8537,3845.0,1164.5,532.0,'t'],[0.874,3845.0,1200.0,532.0,'t'],[0.8943,3845.0,1235.5,532.0,'t'],[0.9146,3845.0,1270.9,532.0,'t'],[0.935,3845.0,1306.4,532.0,'t'],[0.9553,3845.0,1341.9,532.0,'t'],[0.9756,3845.0,1377.4,532.0,'t'],[1.0,3845.0,1420.0,532.0,'t']]; // the flight, p 0 to 1 (the ridge starts to hide it at p 0.62, 4.0 s in)
// the hawk's path (Flight_Path.json samples, in the valley's pixels): [body x, body y, the picture's width]
const EMVORI_HAWK_PATH = [[3969.0,596.0,1152.0],[3969.3,584.1,1120.3],[3970.2,572.0,1088.4],[3971.6,559.7,1056.3],[3973.6,547.1,1024.1],[3976.1,534.4,991.7],[3979.0,521.5,959.1],[3982.4,508.4,926.4],[3986.2,495.1,893.4],[3990.4,481.6,860.3],[3995.0,467.9,827.1],[3999.8,454.0,793.6],[4005.0,440.0,760.0],[4013.7,425.5,725.0],[4028.5,410.3,687.9],[4048.6,394.6,649.2],[4073.1,378.5,609.5],[4101.0,362.1,569.4],[4131.7,345.6,529.4],[4164.0,329.1,490.3],[4197.2,312.8,452.4],[4230.4,296.7,416.6],[4262.8,281.0,383.2],[4293.3,265.8,352.9],[4321.2,251.3,326.3],[4345.6,237.6,303.9],[4366.8,224.2,285.1],[4387.1,210.0,267.3],[4406.5,195.2,250.5],[4425.2,180.2,234.6],[4443.4,165.1,219.6],[4461.2,150.4,205.5],[4478.5,136.3,192.2],[4495.7,123.2,179.7],[4512.7,111.2,167.9],[4529.7,100.8,157.0],[4546.9,92.1,146.7],[4564.2,85.6,137.2],[4581.9,81.4,128.3],[4600.0,80.0,120.0],[4618.6,80.4,112.3],[4637.4,81.6,105.0],[4656.5,83.4,98.1],[4675.6,85.9,91.7],[4694.8,88.8,85.7],[4713.8,92.3,80.0],[4732.6,96.1,74.7],[4751.0,100.2,69.8],[4769.1,104.6,65.1],[4786.6,109.1,60.8],[4803.6,114.1,56.7],[4820.4,120.6,52.8],[4836.9,128.4,48.9],[4853.2,137.3,45.3],[4869.3,147.4,41.8],[4885.1,158.5,38.5],[4900.6,170.5,35.5],[4915.9,183.2,32.7],[4930.9,196.6,30.1],[4945.6,210.6,27.9],[4960.0,225.0,26.0]];
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_GIFT_X + EMVORI_OPEN_W, 724],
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
        // stop 04's hawk (index 3: the stops below), shown from "Ik hief mijn arm" on (until then stop 03's picture has it on the arm), in a box over the valley's pixels x 3000 to 5334, y 0 to 1600; the
        // ridge mask (the package's, made an alpha mask over the box at a quarter of its pixels: see-through where the
        // mountain stands in front) from p 0.62
        { kind: 'flight', id: 'emvori-hawk', stop: 3, show: 'raise', x: 3000 * EMVORI_K, y: 0, w: 2334 * EMVORI_K, h: 1600 * EMVORI_K, z: 3,
          unit: EMVORI_K, ms: EMVORI_FLY_MS, switchAt: 0.42, poses: ['takeoff', 'glide'],
          sprites: { takeoff: { src: 'ui/story/emvori/hawk-takeoff.webp', size: [1536, 1024], pivot: [995, 640] },
            glide: { src: 'ui/story/emvori/hawk-glide.webp', size: [1536, 1024], pivot: [800, 520] } },
          path: EMVORI_HAWK_PATH.map(([x, y, w]) => ({ x, y, w })), mask: { src: 'ui/story/emvori/hawk-ridge-mask.png', from: 0.62 } },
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
        // the earlier gifts picture (the owner's stop-03 package): all four, the lion, the raven and the hawk on Tyvu's arm
        // (at three quarters of its pixels: 2000 x 2400 a half, on the same canvas), now only behind stop 04's talk, until
        // "Ik hief mijn arm" (stop 03 itself is in the continuous valley above)
        { id: 'emvori-gifts-left', src: 'ui/story/emvori/gifts-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 3, untilStop: 3, untilBeat: 'raise' },
        { id: 'emvori-gifts-right', src: 'ui/story/emvori/gifts-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 3, untilStop: 3, untilBeat: 'raise' },
        // stop 04's release: all four, the lion and the raven, Tyvu's arm raised, no hawk on it (as the gifts), from
        // "Ik hief mijn arm"
        { id: 'emvori-release-left', src: 'ui/story/emvori/release-left.webp', x: 0, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 3, untilStop: 3, beat: 'raise' },
        { id: 'emvori-release-right', src: 'ui/story/emvori/release-right.webp', x: 2667 * EMVORI_K, y: 0, w: 2667 * EMVORI_K, h: 724, z: 2, fromStop: 3, untilStop: 3, beat: 'raise' },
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
      // 04, the release (the official words, unchanged), told a sentence at a time: the beats together are its text
      { title: 'Vrijlaten', at: [EMVORI_TALK * EMVORI_W, 362], then: [EMVORI_RELEASE * EMVORI_W, 362], frame: [0, 0, EMVORI_W, 724], snow: false, mist: false,
        text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.',
        beats: [
          { text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.' },
          { text: '\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’' },
          { text: '\n\nIk hief mijn arm.', cue: 'raise' },
          { text: ' De havik vloog over de vallei', cue: 'fly', wait: 1500 },
          { text: ' en verdween achter de bergen.', wait: Math.round(0.62 * EMVORI_FLY_MS) },
        ] },
      // 05, the return (the official words, unchanged), told a sentence at a time: the evening comes in and the hawk flies
      // back at the first sentence, lands as the second begins, preens, looks up before he's named; the camera eases in
      // to Tyvu and Narevima at the question (on a phone, where the view is already that close, it only moves a little)
      // and to her smile at the end. The camera opens where stop 04 ended (EMVORI_RELEASE), so the evening is a dissolve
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
