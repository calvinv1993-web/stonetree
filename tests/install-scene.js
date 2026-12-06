'use strict';
// Puts scenes made in the panorama editor (panorama.html: Bewaren, Exporteren, or sent to Claude) into the game: checks
// them, writes their new pictures to sprites/ui/story/scenes/<scene>/<layer>.<png|webp|jpg>, writes each scene into
// STORY_SCENES in js/story-scenes.js (the other scenes kept as they are), the opening's order into STORY_OPENING when a
// file gives one, and gives the pictures their versions (tests/sprite-versions.js).
//   node tests/install-scene.js scene-dragon.json [more.json ...] [--dry]     (--dry: only check and say what it would do)
// A file is the editor's sortia-scene-1 format: { format, key, scene: { title, size, camera, ..., layers }, pictures,
// opening }, a picture a layer has as `local:<id>` given in pictures[id] as a data: URL; opening (optional) the keys of
// the scenes the opening tells, in order (the scenes given with it put in first).

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SPRITES = path.join(ROOT, 'sprites');
const SCENES = path.join(ROOT, 'js', 'story-scenes.js');
const TYPES = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg' };

const num = v => typeof v === 'number' && Number.isFinite(v);
const round = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;

// What's wrong with an exported scene, in words (an empty list: nothing)
const KEY = /^[a-z][a-z0-9-]*$/;
const pictureThere = src => typeof src === 'string' && !/(^|[\\/])\.\.([\\/]|$)/.test(src) && fs.existsSync(path.join(SPRITES, ...src.split('/')));
function problems(data) {
  const out = [];
  if (!data || data.format !== 'sortia-scene-1') return ['not a scene from the panorama editor (format sortia-scene-1)'];
  if (data.opening !== undefined && (!Array.isArray(data.opening) || !data.opening.every(k => typeof k === 'string' && KEY.test(k)))) out.push('opening must be a list of scene keys');
  if (data.scene === undefined && data.opening !== undefined) return out; // (only the order)
  if (typeof data.key !== 'string' || !KEY.test(data.key)) out.push(`the scene's key "${data.key}" must be lower case letters, digits and -`);
  const s = data.scene || {};
  if (typeof s.title !== 'string') out.push('the title is missing');
  if (!Array.isArray(s.size) || s.size.length !== 2 || !s.size.every(v => num(v) && v > 0)) out.push('size must be [width, height]');
  const c = s.camera || {};
  if (s.canvas !== undefined) { // (drawn by its own renderer: no layers, only its still, words and times)
    if (typeof s.canvas !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(s.canvas)) out.push('canvas must be a renderer\'s name');
    if (!pictureThere(s.picture)) out.push(`its still sprites/${s.picture} doesn't exist`);
    if (![s.ms, s.hold].every(v => num(v) && v >= 0)) out.push('ms and hold must be times in ms');
    if (!num(c.from)) out.push('camera must be { from }');
  } else if (![c.from, c.to, c.ms].every(num) || c.ms <= 0) out.push('camera must be { from, to, ms }');
  if (s.format !== undefined && s.format !== 'full' && s.format !== 'half' && !(num(s.format) && s.format >= 0.5 && s.format <= 5)) out.push(`format must be a number (the picture's width to its height), 'full' or 'half'`);
  if (s.text !== undefined && (!Array.isArray(s.text) || !s.text.every(l => l && typeof l.text === 'string' && num(l.at) && l.at >= 0))) out.push('text must be lines { at, text }, at in ms from 0');
  if (s.anchor !== undefined && !(num(s.anchor) && s.anchor >= 0 && s.anchor <= 1)) out.push('anchor must be a number from 0 to 1');
  if (s.say !== undefined && s.say !== 'line') out.push(`say can only be 'line'`);
  if (s.enter !== undefined) { // (how the scene is come into: past something close by, or a cross-fade)
    const e = s.enter || {};
    if (e.fade !== undefined ? e.fade !== true || Object.keys(e).length !== 1
      : !(pictureThere(e.wipe) && Array.isArray(e.size) && e.size.length === 2 && e.size.every(v => num(v) && v > 0)
        && Array.isArray(e.core) && e.core.length === 2 && e.core.every(num) && e.core[0] >= 0 && e.core[1] > e.core[0] && e.core[1] <= e.size[0]
        && (e.cover === undefined || typeof e.cover === 'boolean'))) {
      out.push('enter must be { fade: true }, or { wipe, size: [w, h], core: [from, to], cover } with its picture under sprites/');
    }
  }
  if (s.canvas !== undefined) return Array.isArray(s.layers) && !s.layers.length ? out : out.concat('a drawn scene has no layers');
  if (!Array.isArray(s.layers) || !s.layers.length) return out.concat('the scene has no layers');
  const ids = new Set();
  for (const l of s.layers) {
    const who = `layer "${l && l.id}"`;
    if (!l || typeof l.id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 _-]*$/.test(l.id)) { out.push(`${who}: its name may hold only letters, digits, spaces, - and _`); continue; }
    if (ids.has(l.id)) out.push(`${who}: two layers have this name`);
    ids.add(l.id);
    if (l.screen !== undefined && l.screen !== 'tall' && l.screen !== 'wide') out.push(`${who}: screen must be 'tall' or 'wide'`);
    if (![l.x, l.y, l.w, l.h, l.factor].every(num) || l.w <= 0 || l.h <= 0 || l.factor < 0) out.push(`${who}: x, y, w, h and factor must be numbers (w, h above 0)`);
    if (typeof l.src !== 'string') { out.push(`${who}: its picture is missing`); continue; }
    if (l.src.startsWith('local:')) {
      const url = (data.pictures || {})[l.src.slice(6)];
      const type = typeof url === 'string' && (url.match(/^data:([^;,]+);base64,/) || [])[1];
      if (!TYPES[type]) out.push(`${who}: its picture isn't in the file (export with the pictures, as a file)`);
    } else if (!pictureThere(l.src)) {
      out.push(`${who}: sprites/${l.src} doesn't exist`);
    }
  }
  return out;
}

// the scenes in js/story-scenes.js now, and the opening's order
function currentScenes() {
  const box = {};
  vm.runInNewContext(`${fs.readFileSync(SCENES, 'utf8')}\nthis.out = JSON.stringify(STORY_SCENES);`, box);
  return JSON.parse(box.out);
}
function currentOpening() {
  const box = {};
  vm.runInNewContext(`${fs.readFileSync(SCENES, 'utf8')}\nthis.out = JSON.stringify(STORY_OPENING);`, box);
  return JSON.parse(box.out);
}

// STORY_SCENES written in the file's own style
const q = v => `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const key = k => (/^[a-z_$][a-z0-9_$]*$/i.test(k) ? k : q(k));
function sceneText(scenes, opening) {
  const lines = ['const STORY_SCENES = {'];
  for (const [k, s] of Object.entries(scenes)) {
    const c = s.camera;
    lines.push(`  ${key(k)}: {`, `    title: ${q(s.title)},`, `    size: [${s.size.map(v => round(v)).join(', ')}],`);
    if (s.canvas !== undefined) {
      lines.push(`    camera: { from: ${round(c.from)} },`, `    canvas: ${q(s.canvas)}, picture: ${q(s.picture)}, ms: ${Math.round(s.ms)}, hold: ${Math.round(s.hold)},`);
    } else lines.push(`    camera: { from: ${round(c.from)}, to: ${round(c.to)}, ms: ${Math.round(c.ms)} },`);
    if (s.anchor !== undefined) lines.push(`    anchor: ${round(s.anchor)},`);
    if (s.format !== undefined) lines.push(`    format: ${typeof s.format === 'string' ? q(s.format) : round(s.format)},`);
    if (s.say !== undefined) lines.push(`    say: ${q(s.say)},`);
    if (s.enter !== undefined) {
      const e = s.enter;
      lines.push(e.fade ? '    enter: { fade: true },' : `    enter: { wipe: ${q(e.wipe)}, size: [${e.size.map(v => round(v)).join(', ')}], `
        + `core: [${e.core.map(v => round(v)).join(', ')}]${e.cover ? ', cover: true' : ''} },`);
    }
    const said = (s.text || []).filter(l => l.text.trim());
    if (said.length) lines.push('    text: [', ...said.map(l => `      { at: ${Math.round(l.at)}, text: ${q(l.text.trim()).replace(/\n/g, '\\n')} },`), '    ],');
    if (!s.layers.length) { lines.push('    layers: [],', '  },'); continue; }
    lines.push('    layers: [');
    for (const l of s.layers) {
      lines.push(`      { id: ${q(l.id)}, src: ${q(l.src)}, x: ${round(l.x)}, y: ${round(l.y)}, w: ${round(l.w)}, h: ${round(l.h)}, factor: ${round(l.factor)}`
        + `${l.cover ? ', cover: true' : ''}${l.screen ? `, screen: ${q(l.screen)}` : ''}${l.hidden ? ', hidden: true' : ''} },`);
    }
    lines.push('    ],', '  },');
  }
  lines.push('};', '// The opening: its scenes in the order they\'re told (keys of STORY_SCENES)', `const STORY_OPENING = [${opening.map(q).join(', ')}];`);
  return lines.join('\n');
}

// The scenes and the order of these files put in (each checked first; nothing written if one is wrong)
function install(files, { dry = false } = {}) {
  const list = Array.isArray(files) ? files : [files];
  const wrong = list.flatMap((data, n) => problems(data).map(p => (list.length > 1 ? `file ${n + 1}: ${p}` : p)));
  if (wrong.length) throw new Error(`It can't go in:\n  ${wrong.join('\n  ')}`);
  const scenes = currentScenes(), done = [];
  let opening = currentOpening(), ordered = null;
  for (const data of list) {
    if (data.opening) ordered = data.opening;
    if (data.scene === undefined) continue;
    const scene = JSON.parse(JSON.stringify(data.scene)), pictures = [];
    const folder = path.join(SPRITES, 'ui', 'story', 'scenes', data.key);
    for (const l of scene.layers) {
      if (!l.src.startsWith('local:')) continue;
      const url = data.pictures[l.src.slice(6)], type = url.match(/^data:([^;,]+);base64,/)[1];
      const name = `${l.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}.${TYPES[type]}`;
      l.src = `ui/story/scenes/${data.key}/${name}`;
      pictures.push(`sprites/${l.src}`);
      if (!dry) {
        fs.mkdirSync(folder, { recursive: true });
        fs.writeFileSync(path.join(folder, name), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
      }
    }
    done.push({ key: data.key, replaced: Object.hasOwn(scenes, data.key), pictures });
    const drawn = scene.canvas !== undefined;
    scenes[data.key] = { title: scene.title, size: scene.size,
      camera: drawn ? { from: scene.camera.from } : scene.camera,
      ...(drawn ? { canvas: scene.canvas, picture: scene.picture, ms: scene.ms, hold: scene.hold } : {}),
      ...(scene.anchor !== undefined ? { anchor: scene.anchor } : {}), ...(scene.format !== undefined ? { format: scene.format } : {}),
      ...(scene.say !== undefined ? { say: scene.say } : {}), ...(scene.enter !== undefined ? { enter: scene.enter } : {}), ...(scene.text ? { text: scene.text } : {}), layers: scene.layers };
  }
  // (the order: only scenes the game has, each once)
  let dropped = [];
  if (ordered) {
    dropped = ordered.filter(k => !Object.hasOwn(scenes, k));
    opening = [...new Set(ordered.filter(k => Object.hasOwn(scenes, k)))];
    if (!opening.length) throw new Error('The opening would have no scenes.');
  }
  const old = fs.readFileSync(SCENES, 'utf8');
  const start = old.indexOf('const STORY_SCENES = {'), endAt = old.indexOf('const STORY_OPENING = [', start), end = old.indexOf('];', endAt);
  if (start < 0 || endAt < 0 || end < 0) throw new Error('STORY_SCENES and STORY_OPENING not found in js/story-scenes.js');
  if (!dry) {
    fs.writeFileSync(SCENES, old.slice(0, start) + sceneText(scenes, opening) + old.slice(end + 2));
    // (the pictures' versions, written by tests/sprite-versions.js itself)
    require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'sprite-versions.js')], { stdio: 'ignore' });
  }
  return { scenes: done, opening: ordered ? opening : null, dropped };
}

if (require.main === module) {
  const files = process.argv.slice(2).filter(a => !a.startsWith('--')), dry = process.argv.includes('--dry');
  if (!files.length) { console.log('node tests/install-scene.js <scene.json> [more.json ...] [--dry]'); process.exit(1); }
  try {
    const r = install(files.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), { dry });
    for (const s of r.scenes) {
      console.log(`${dry ? 'Would put' : 'Put'} the scene "${s.key}" ${s.replaced ? 'in place of the old one' : 'in as a new scene'}`
        + ` in js/story-scenes.js${s.pictures.length ? `, with ${s.pictures.join(', ')}` : ''}.`);
    }
    if (r.opening) console.log(`The opening: ${r.opening.join(', ')}.${r.dropped.length ? ` Left out, not in the game: ${r.dropped.join(', ')}.` : ''}`);
  } catch (e) { console.error(e.message); process.exit(1); }
}

module.exports = { problems, install, sceneText, currentScenes, currentOpening };
