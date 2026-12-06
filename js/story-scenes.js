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
//   format    the picture's shape in the opening (optional): a number, a film shot that wide to its height (1.5, the
//             opening's own), the words under it; or 'full', the picture filling the whole screen, the words over its foot
//   text      the words (optional): [{ at, text }], each line told at `at` ms after the scene comes in, after the lines
//             before it (the camera sets off at 250 ms)
//   canvas    (a scene drawn by a renderer of its own, as the fire and the city: flames, embers, smoke, a flying dragon)
//             the renderer's name on window (js/story-fire.js, js/story-city.js), drawn on a canvas over `picture` (its
//             approved still, shown while it loads); such a scene has no layers to move here, only its words and times:
//     picture   that still, under sprites/
//     ms        how long its own animation runs before the scene may move on
//     hold      how long it stays on after that, ms (the fire burning on)
//     camera    { from }: where the story's view of its still rests (0 its left end, 1 its right end)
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
    text: [
      { at: 0, text: 'Tekst abc abc ik eet een appel. Nu ben ik vergiftigd. Pijnlijk en zuur.' },
    ],
    layers: [
      { id: 'far', src: 'ui/story/emvori/dragon/far.png', x: -200, y: 0, w: 2572, h: 724, factor: 0.9, cover: true },
      { id: 'mid', src: 'ui/story/emvori/dragon/mid.png', x: 145, y: 0, w: 2172, h: 724, factor: 1 },
      { id: 'near', src: 'ui/story/emvori/dragon/near.png', x: -200, y: 0, w: 2572, h: 724, factor: 1.1 },
    ],
  },
  fire: {
    title: 'De eerste vuurstoot',
    size: [2172, 724],
    camera: { from: 0 },
    canvas: 'EmvoriStop02', picture: 'ui/story/emvori/stop02/reference.png', ms: 3800, hold: 1500,
    layers: [],
  },
  city: {
    title: 'Boven de brandende stad',
    size: [2172, 724],
    camera: { from: 0.5 },
    canvas: 'EmvoriStop03', picture: 'ui/story/emvori/stop03/reference.png', ms: 5650, hold: 0,
    layers: [],
  },
};
// The opening: its scenes in the order they're told (keys of STORY_SCENES)
const STORY_OPENING = ['dragon', 'fire', 'city'];

// How long a line of words is given to be read, ms (as the opening's own: game-ui.js Intro readMs)
const storyReadMs = text => Math.max(1600, Math.min(4200, text.trim().length * 55));
// when the camera sets off, after the scene has come in (ms)
const STORY_CAMERA_WAIT = 250;

// A scene as panorama planes and a stop, placed at world x `at` (StoryPanorama's format, docs/story-panorama.md): the
// planes at one scale, each keeping its factor's pace with the view's left edge on the scene's left end as anchor; the
// stop's camera from the scene's `from` to its `to`, held inside the scene; its words told as beats, each line at its
// time, the camera's travel one of them. idPrefix names the planes, z the first plane's order, stage the film shot's
// shape when the scene doesn't give its format. The editor shows a scene with the same function, so what it shows is
// what the game plays.
function storyScene(scene, at, { idPrefix = 'scene', z = 10, stage } = {}) {
  const [W, H] = scene.size, cam = scene.camera || { from: 0, to: 1, ms: 9000 };
  const format = scene.format !== undefined ? scene.format : stage;
  const drawn = !!scene.canvas; // (drawn by its renderer over one picture: its approved still)
  const planes = drawn ? [{ id: idPrefix, src: scene.picture, x: at, y: 0, w: W, h: H, z, cover: true }] : scene.layers.filter(l => !l.hidden).map((l, i) => ({
    id: `${idPrefix}-${l.id}`, src: l.src, x: at + l.x, y: l.y, w: l.w, h: l.h, z: z + i,
    ...(l.cover ? { cover: true } : {}),
    ...(l.factor === 1 ? {} : { depth: { factor: l.factor, anchor: at, edge: true } }),
  }));
  // the camera's way: from `from` to `to` across the scene (0 its left end, 1 its right end; the view is held inside it)
  const xAt = f => at + f * W;
  // the beats: what happens at each moment (the camera setting off, lines of words), in time order, each after the last
  const lines = (scene.text || []).filter(l => l && typeof l.text === 'string' && l.text.trim())
    .map(l => ({ t: Math.max(0, Math.round(Number(l.at) || 0)), text: l.text.trim() }));
  const moments = new Map([[0, { text: [] }]]);
  const momentAt = t => moments.get(t) || moments.set(t, { text: [] }).get(t);
  if (drawn) momentAt(Math.max(0, Math.round(scene.ms || 0))); else momentAt(STORY_CAMERA_WAIT).look = true;
  for (const l of lines) momentAt(l.t).text.push(l.text);
  const times = [...moments.keys()].sort((a, b) => a - b);
  const last = lines.reduce((m, l) => (l.t >= m.t ? l : m), { t: -1, text: '' });
  const end = Math.max(drawn ? Math.round(scene.ms || 0) + Math.round(scene.hold || 0) : STORY_CAMERA_WAIT + cam.ms + 350,
    last.t >= 0 ? last.t + storyReadMs(last.text) : 0);
  let said = false;
  const beats = times.map((t, i) => {
    const m = moments.get(t), words = m.text.join(' '), b = { text: said && words ? ` ${words}` : words };
    if (words) said = true;
    if (m.look) Object.assign(b, { look: 'way', travel: 'steady', ms: cam.ms });
    if (i) b.wait = t - times[i - 1];
    if (i === times.length - 1) b.hold = end - t;
    return b;
  });
  const shape = format === 'full' ? { full: true } : format ? { stage: format } : {};
  const stop = drawn
    ? { title: scene.title, cut: true, at: [xAt(cam.from || 0), H / 2], frame: [at, 0, W, H], ...shape, text: '', canvas: scene.canvas, beats }
    : { title: scene.title, cut: true, at: [xAt(cam.from), H / 2], looks: { way: [xAt(cam.to), H / 2] }, frame: [at, 0, W, H], ...shape, text: '', beats };
  return { planes, stop };
}
// how far a scene's planes reach, world units from its left end: [left, right] (layers may reach past its ends)
const storySceneReach = scene => (scene.canvas ? [0, scene.size[0]]
  : scene.layers.reduce((r, l) => [Math.min(r[0], l.x), Math.max(r[1], l.x + l.w)], [0, scene.size[0]]));
// The opening as the panorama tells it (StoryPanorama's manifest and its stops): the scenes of `order`, side by side in
// one world, 1000 units apart so nothing of one shows at the next, each a cut through black. idPrefix names the planes
// (<prefix>-<scene>), each scene's planes ordered after the one before's.
function storyOpening(order = STORY_OPENING, { idPrefix = 'scene', stage, scenes = STORY_SCENES } = {}) {
  const planes = [], stops = [];
  let end = -800, height = 1;
  order.filter(k => Object.hasOwn(scenes, k)).forEach((k, i) => {
    const scene = scenes[k], reach = storySceneReach(scene), at = end + 1000 - reach[0];
    const told = storyScene(scene, at, { idPrefix: `${idPrefix}-${k}`, z: 10 * (i + 1), stage });
    planes.push(...told.planes); stops.push(told.stop);
    end = at + reach[1]; height = Math.max(height, scene.size[1]);
  });
  return { manifest: { world: [end, height], view: height, layers: { main: { factor: 1, planes } } }, script: { stops } };
}
// how long a scene lasts, ms: from coming in to its last beat's hold
const storySceneLength = stop => stop.beats.reduce((n, b) => n + (b.wait || 0), 0) + (stop.beats[stop.beats.length - 1].hold || 0);
