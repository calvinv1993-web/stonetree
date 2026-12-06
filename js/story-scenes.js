'use strict';
// The opening's panorama scenes as plain data (browser only): the pictures each scene is made of, where each lies and at
// what pace it follows the camera, and how the camera travels the scene. js/story-intro.js builds its stops from these;
// the panorama editor (panorama.html, js/panorama-editor.js) shows them exactly as the game does and changes them, and
// tests/install-scene.js writes what it exports back into this file. So edit it in the editor, or by hand here.
//
// A scene:
//   title     its title in the opening
//   size      [width, height] of the scene in world units (a world unit is a pixel of the scene's reference picture)
//   camera    { from, to, ms }: the camera travels from `from` to `to` (0 the scene's left end, 1 its right end) in ms,
//             at an even pace (only its first and last fifth setting off and slowing); the view never shows past the
//             scene's own width and height
//   layers    drawn back to front, each { id, src, x, y, w, h, factor, cover }:
//     src       the picture, under sprites/
//     x, y      where its top left corner lies, in world units, with the camera at the scene's left end
//     w, h      its size in world units (the picture is stretched to it)
//     factor    its pace with the camera: 1 moves with the scene, below 1 lags behind (far away), above 1 runs ahead
//               (close by). x = x - cameraLeft * (factor - 1), as an artist's parallax package gives it
//     cover     true when the picture is opaque all over (the gap check needs it to know where nothing would show)
const STORY_SCENES = {
  dragon: {
    title: 'De gouden draak',
    size: [2172, 724],
    camera: { from: 0, to: 1, ms: 9000 },
    layers: [
      { id: 'far', src: 'ui/story/emvori/dragon/far.png', x: -200, y: 0, w: 2572, h: 724, factor: 0.9, cover: true },
      { id: 'mid', src: 'ui/story/emvori/dragon/mid.png', x: 145, y: 0, w: 2172, h: 724, factor: 1 },
      { id: 'near', src: 'ui/story/emvori/dragon/near.png', x: -200, y: 0, w: 2572, h: 724, factor: 1.1 },
    ],
  },
};

// A scene as panorama planes and a stop, placed at world x `at` (StoryPanorama's format, docs/story-panorama.md): the
// planes at one scale, each keeping its factor's pace with the view's left edge on the scene's left end as anchor; the
// stop's camera from the scene's `from` to its `to`, held inside the scene. idPrefix names the planes, z the first plane's
// order. The editor shows a scene with the same function, so what it shows is what the game plays.
function storyScene(scene, at, { idPrefix = 'scene', z = 10, stage } = {}) {
  const [W, H] = scene.size, cam = scene.camera || { from: 0, to: 1, ms: 9000 };
  const planes = scene.layers.filter(l => !l.hidden).map((l, i) => ({
    id: `${idPrefix}-${l.id}`, src: l.src, x: at + l.x, y: l.y, w: l.w, h: l.h, z: z + i,
    ...(l.cover ? { cover: true } : {}),
    ...(l.factor === 1 ? {} : { depth: { factor: l.factor, anchor: at, edge: true } }),
  }));
  // the camera's way: from `from` to `to` across the scene (0 its left end, 1 its right end; the view is held inside it)
  const xAt = f => at + f * W;
  const stop = {
    title: scene.title, cut: true, at: [xAt(cam.from), H / 2], looks: { way: [xAt(cam.to), H / 2] },
    frame: [at, 0, W, H], ...(stage ? { stage } : {}), text: '',
    beats: [{ text: '' }, { text: '', look: 'way', travel: 'steady', ms: cam.ms, wait: 250, hold: cam.ms + 350 }],
  };
  return { planes, stop };
}
