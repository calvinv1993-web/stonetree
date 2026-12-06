'use strict';
// Puts a scene made in the panorama editor (panorama.html: Bewaren, Exporteren) into the game: checks it, writes its
// new pictures to sprites/ui/story/scenes/<scene>/<layer>.<png|webp|jpg>, writes the scene into STORY_SCENES in
// js/story-scenes.js (the other scenes kept as they are) and gives the pictures their versions (tests/sprite-versions.js).
//   node tests/install-scene.js scene-dragon.json [--dry]     (--dry: only check it and say what it would do)
// The file is the editor's sortia-scene-1 format: { format, key, scene: { title, size, camera, layers }, pictures }, a
// picture a layer has as `local:<id>` given in pictures[id] as a data: URL.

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
function problems(data) {
  const out = [];
  if (!data || data.format !== 'sortia-scene-1') return ['not a scene from the panorama editor (format sortia-scene-1)'];
  if (typeof data.key !== 'string' || !/^[a-z][a-z0-9-]*$/.test(data.key)) out.push(`the scene's key "${data.key}" must be lower case letters, digits and -`);
  const s = data.scene || {};
  if (typeof s.title !== 'string') out.push('the title is missing');
  if (!Array.isArray(s.size) || s.size.length !== 2 || !s.size.every(v => num(v) && v > 0)) out.push('size must be [width, height]');
  const c = s.camera || {};
  if (![c.from, c.to, c.ms].every(num) || c.ms <= 0) out.push('camera must be { from, to, ms }');
  if (s.format !== undefined && s.format !== 'full' && !(num(s.format) && s.format >= 0.5 && s.format <= 5)) out.push(`format must be a number (the picture's width to its height) or 'full'`);
  if (s.text !== undefined && (!Array.isArray(s.text) || !s.text.every(l => l && typeof l.text === 'string' && num(l.at) && l.at >= 0))) out.push('text must be lines { at, text }, at in ms from 0');
  if (!Array.isArray(s.layers) || !s.layers.length) return out.concat('the scene has no layers');
  const ids = new Set();
  for (const l of s.layers) {
    const who = `layer "${l && l.id}"`;
    if (!l || typeof l.id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 _-]*$/.test(l.id)) { out.push(`${who}: its name may hold only letters, digits, spaces, - and _`); continue; }
    if (ids.has(l.id)) out.push(`${who}: two layers have this name`);
    ids.add(l.id);
    if (![l.x, l.y, l.w, l.h, l.factor].every(num) || l.w <= 0 || l.h <= 0 || l.factor < 0) out.push(`${who}: x, y, w, h and factor must be numbers (w, h above 0)`);
    if (typeof l.src !== 'string') { out.push(`${who}: its picture is missing`); continue; }
    if (l.src.startsWith('local:')) {
      const url = (data.pictures || {})[l.src.slice(6)];
      const type = typeof url === 'string' && (url.match(/^data:([^;,]+);base64,/) || [])[1];
      if (!TYPES[type]) out.push(`${who}: its picture isn't in the file (export with the pictures, as a file)`);
    } else if (/(^|[\\/])\.\.([\\/]|$)/.test(l.src) || !fs.existsSync(path.join(SPRITES, ...l.src.split('/')))) {
      out.push(`${who}: sprites/${l.src} doesn't exist`);
    }
  }
  return out;
}

// the scenes in js/story-scenes.js now
function currentScenes() {
  const box = {};
  vm.runInNewContext(`${fs.readFileSync(SCENES, 'utf8')}\nthis.out = JSON.stringify(STORY_SCENES);`, box);
  return JSON.parse(box.out);
}

// STORY_SCENES written in the file's own style
const q = v => `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const key = k => (/^[a-z_$][a-z0-9_$]*$/i.test(k) ? k : q(k));
function sceneText(scenes) {
  const lines = ['const STORY_SCENES = {'];
  for (const [k, s] of Object.entries(scenes)) {
    const c = s.camera;
    lines.push(`  ${key(k)}: {`, `    title: ${q(s.title)},`, `    size: [${s.size.map(v => round(v)).join(', ')}],`,
      `    camera: { from: ${round(c.from)}, to: ${round(c.to)}, ms: ${Math.round(c.ms)} },`);
    if (s.format !== undefined) lines.push(`    format: ${s.format === 'full' ? q('full') : round(s.format)},`);
    const said = (s.text || []).filter(l => l.text.trim());
    if (said.length) lines.push('    text: [', ...said.map(l => `      { at: ${Math.round(l.at)}, text: ${q(l.text.trim()).replace(/\n/g, '\\n')} },`), '    ],');
    lines.push('    layers: [');
    for (const l of s.layers) {
      lines.push(`      { id: ${q(l.id)}, src: ${q(l.src)}, x: ${round(l.x)}, y: ${round(l.y)}, w: ${round(l.w)}, h: ${round(l.h)}, factor: ${round(l.factor)}`
        + `${l.cover ? ', cover: true' : ''}${l.hidden ? ', hidden: true' : ''} },`);
    }
    lines.push('    ],', '  },');
  }
  lines.push('};');
  return lines.join('\n');
}

function install(data, { dry = false } = {}) {
  const wrong = problems(data);
  if (wrong.length) throw new Error(`The scene can't go in:\n  ${wrong.join('\n  ')}`);
  const scene = JSON.parse(JSON.stringify(data.scene)), done = [];
  const folder = path.join(SPRITES, 'ui', 'story', 'scenes', data.key);
  for (const l of scene.layers) {
    if (!l.src.startsWith('local:')) continue;
    const url = data.pictures[l.src.slice(6)], type = url.match(/^data:([^;,]+);base64,/)[1];
    const name = `${l.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}.${TYPES[type]}`;
    l.src = `ui/story/scenes/${data.key}/${name}`;
    done.push(`sprites/${l.src}`);
    if (!dry) {
      fs.mkdirSync(folder, { recursive: true });
      fs.writeFileSync(path.join(folder, name), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    }
  }
  const scenes = currentScenes();
  const was = Object.hasOwn(scenes, data.key);
  scenes[data.key] = { title: scene.title, size: scene.size, camera: scene.camera,
    ...(scene.format !== undefined ? { format: scene.format } : {}), ...(scene.text ? { text: scene.text } : {}), layers: scene.layers };
  const old = fs.readFileSync(SCENES, 'utf8');
  const start = old.indexOf('const STORY_SCENES = {'), end = old.indexOf('\n};', start);
  if (start < 0 || end < 0) throw new Error('STORY_SCENES not found in js/story-scenes.js');
  if (!dry) {
    fs.writeFileSync(SCENES, old.slice(0, start) + sceneText(scenes) + old.slice(end + 3));
    // (the pictures' versions, written by tests/sprite-versions.js itself)
    require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'sprite-versions.js')], { stdio: 'ignore' });
  }
  return { key: data.key, replaced: was, pictures: done };
}

if (require.main === module) {
  const file = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (!file) { console.log('node tests/install-scene.js <scene.json> [--dry]'); process.exit(1); }
  try {
    const r = install(JSON.parse(fs.readFileSync(file, 'utf8')), { dry: process.argv.includes('--dry') });
    console.log(`${process.argv.includes('--dry') ? 'Would put' : 'Put'} the scene "${r.key}" ${r.replaced ? 'in place of the old one' : 'in as a new scene'}`
      + ` in js/story-scenes.js${r.pictures.length ? `, with ${r.pictures.join(', ')}` : ''}.`);
  } catch (e) { console.error(e.message); process.exit(1); }
}

module.exports = { problems, install, sceneText, currentScenes };
