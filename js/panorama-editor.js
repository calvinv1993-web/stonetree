'use strict';
// The panorama editor (panorama.html, browser only): one scene of the opening (STORY_SCENES in js/story-scenes.js) shown
// by the game's own panorama (js/story-panorama.js), built by the game's own storyScene(), on a stage of the opening's
// own size (1.5:1) for a phone or a computer, so what it shows is what the game plays. Its layers are moved, scaled, put
// at another depth (their pace with the camera), reordered, added and replaced; the camera's way across the scene and its
// time are set; the scene is played or scrubbed through, and checked for spots where nothing would show and for layer
// edges that come into view.
//
// Kept in this browser (IndexedDB: the scenes as changed, and the pictures added here), so nothing is lost on a reload.
// Exported as one file (format sortia-scene-1: the scene, and the pictures added here as data URLs), which
// tests/install-scene.js writes into the game (js/story-scenes.js and sprites/ui/story/scenes/).
const PanoramaEditor = (() => {
  const $ = id => document.getElementById(id);
  const STAGE = 1.5; // (the opening's stage: INTRO_STAGE in js/story-intro.js)
  const AT = 4000; // where the scene lies in the editor's world (room on its left for layers that reach past it)
  // The screens to look at, for the scene's format: a film shot as big as the opening's stage is there (game-ui.js Intro
  // stage(): the screen's width, or 1.5 times the height left under the wordmark and over the title, at most 1600 px), or,
  // for 'full', the whole screen; for 'half', the half the picture has (upright the top half, wide the left half)
  const SCREENS = [
    { id: 'phone', name: 'Telefoon', w: 390, full: [390, 844], half: [390, 422] },
    { id: 'small', name: 'Kleine telefoon', w: 320, full: [320, 568], half: [320, 284] },
    { id: 'laptop', name: 'Computer', w: 975, full: [1440, 900], half: [720, 900] },
    { id: 'wide', name: 'Groot scherm', w: 1600, full: [1920, 1080], half: [960, 1080] },
  ];
  const formatOf = s => (s && s.format !== undefined ? s.format : STAGE);
  const devices = () => SCREENS.map(d => {
    const f = formatOf(scene), [w, h] = f === 'full' ? d.full : f === 'half' ? d.half : [d.w, Math.round(d.w / f)];
    return { id: d.id, name: `${d.name} (${w} × ${h})`, w, h };
  });
  const clone = v => JSON.parse(JSON.stringify(v));
  const round = (v, d = 0) => { const k = 10 ** d; return Math.round(v * k) / k; };
  const nl = (v, d = 1) => v.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });

  // ---------- Kept in this browser: scenes and pictures (IndexedDB) ----------
  const db = (() => {
    let open = null;
    const conn = () => open || (open = new Promise((done, fail) => {
      const r = indexedDB.open('sortia-panorama', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('scenes'); r.result.createObjectStore('pictures'); };
      r.onsuccess = () => done(r.result);
      r.onerror = () => fail(r.error);
    }));
    const run = (store, mode, fn) => conn().then(d => new Promise((done, fail) => {
      const t = d.transaction(store, mode), req = fn(t.objectStore(store));
      t.oncomplete = () => done(req && req.result);
      t.onerror = () => fail(t.error);
    }));
    // (and in memory too, for a browser that keeps nothing: the work then lasts as long as the page)
    const mem = { scenes: new Map(), pictures: new Map() };
    return {
      get: (store, key) => (mem[store].has(key) ? Promise.resolve(mem[store].get(key)) : run(store, 'readonly', s => s.get(key)).catch(() => undefined)),
      put: (store, key, value) => { mem[store].set(key, value); return run(store, 'readwrite', s => s.put(value, key)).catch(e => console.warn('Panorama editor: not kept', e)); },
      del: (store, key) => { mem[store].delete(key); return run(store, 'readwrite', s => s.delete(key)).catch(() => {}); },
      keys: store => run(store, 'readonly', s => s.getAllKeys()).catch(() => []).then(k => [...new Set([...k, ...mem[store].keys()])]),
    };
  })();

  // A picture added here is 'local:<id>', its blob in IndexedDB, shown from an object URL
  const urls = new Map();
  async function pictureSrc(src) {
    if (!src.startsWith('local:')) return src;
    if (urls.has(src)) return urls.get(src);
    const blob = await db.get('pictures', src.slice(6));
    const url = blob ? URL.createObjectURL(blob) : '';
    urls.set(src, url);
    return url;
  }
  const shownSrc = src => (src.startsWith('local:') ? urls.get(src) || '' : src);
  const thumbOf = src => (src.startsWith('local:') ? shownSrc(src) : StoryPanorama.pictureUrl(src));

  // ---------- The editor's state ----------
  let key = 'dragon', scene = null, selected = null, deviceId = 'phone', t = 0, playing = false, pano = null, built = null;
  // undo and redo: the scene as text at each step (committed: as it was after the last step)
  let history = [], future = [], committed = '';

  // the scene as the panorama shows it: the game's own storyScene() at AT, the layers' pictures as they are shown here
  function manifestOf(s) {
    const st = storyScene({ ...s, layers: s.layers.map(l => ({ ...l, src: shownSrc(l.src) })) }, AT, { idPrefix: 'pe', z: 1, stage: STAGE });
    const reach = s.layers.reduce((r, l) => Math.max(r, l.x + l.w), s.size[0]);
    return { manifest: { world: [AT + reach + 4000, s.size[1]], view: s.size[1], layers: { main: { factor: 1, planes: st.planes } } }, stop: st.stop };
  }

  const device = () => devices().find(d => d.id === deviceId) || devices()[0];
  // The stage laid out at the device's own size, scaled to fit the room it has here
  function fitStage() {
    const { w, h } = device(), stage = $('peStage'), room = $('peFit').clientWidth || w;
    // (on a big screen a small device is shown larger, as far as the window's height allows)
    const k = Math.max(0.1, Math.min(room / w, (innerHeight * 0.62) / h));
    Object.assign(stage.style, { width: `${w}px`, height: `${h}px`, transform: `scale(${k})` });
    $('peFit').style.height = `${Math.ceil(h * k)}px`;
    stage.dataset.k = String(k);
    // the words where the game puts them: over the picture's foot (full), or under it
    const full = formatOf(scene) === 'full';
    stage.classList.toggle('pe-full', full);
    stage.style.setProperty('--pe-title', `${Math.min(34, Math.max(25, w * 0.074))}px`);
    $('peWordsIn').hidden = !full; $('peWordsOut').hidden = full;
    if (drawnScene) drawnScene.resize();
  }

  // A scene drawn by its own renderer (the fire, the city): played on a canvas over its still, as the game does
  // (game-ui.js Intro mountCanvas), its time the scene's
  let drawnScene = null, drawnOf = '';
  function mountDrawn() {
    drawnScene = null; drawnOf = '';
    const name = scene.canvas, R = name && window[name];
    if (!R) return;
    const el = document.createElement('canvas'), base = R.pictures || '';
    el.className = 'si-canvas';
    $('peWorld').appendChild(el);
    const url = file => { const k = base + file, h = typeof SPRITE_HASHES !== 'undefined' && SPRITE_HASHES[k]; return `sprites/${k}${h ? `?h=${h}` : ''}`; };
    const mine = drawnOf = `${key}:${Date.now()}`;
    R.mount(el, { url }).then(d => { if (drawnOf !== mine) return; drawnScene = d; d.resize(); show(); })
      .catch(e => toast(`De animatie laadde niet (${e.message}).`));
  }

  // Built again from scratch (layers added, removed, reordered, a picture changed), or only laid out again (numbers)
  async function build() {
    await Promise.all(scene.layers.map(l => pictureSrc(l.src)));
    const world = $('peWorld');
    world.replaceChildren();
    built = manifestOf(scene);
    pano = StoryPanorama.create(world, built.manifest, [built.stop]);
    pano.state(0);
    mountDrawn();
    outlines();
    show();
  }
  function update() {
    if (!pano) return build();
    const next = manifestOf(scene), planes = built.manifest.layers.main.planes;
    if (next.manifest.layers.main.planes.length !== planes.length || next.manifest.layers.main.planes.some((p, i) => p.src !== planes[i].src)) return build();
    // (the same planes changed in place: the panorama holds these objects)
    next.manifest.layers.main.planes.forEach((p, i) => { const o = planes[i]; delete o.depth; delete o.cover; Object.assign(o, p); });
    Object.assign(built.manifest, { world: next.manifest.world, view: next.manifest.view });
    Object.assign(built.stop, next.stop);
    pano.relayout();
    show();
  }
  // the camera where it is at time t (ms after the scene came in): setting off a moment later (STORY_CAMERA_WAIT), from
  // its start to its end at the game's steady pace
  function camAt(ms) {
    const c0 = pano.stop(0), c1 = (c0.looks && c0.looks.way) || c0, dur = scene.camera.ms;
    if (c1 === c0 || !(dur > 0)) return c0;
    return StoryPanorama.lerpCam(c0, c1, StoryPanorama.EASE.steady(Math.max(0, Math.min(1, (ms - STORY_CAMERA_WAIT) / dur)), dur));
  }
  const length = () => (built ? storySceneLength(built.stop) : scene.camera.ms);
  // the words told by time t, as the game tells them (its beats)
  function wordsAt(ms) {
    let when = 0, text = '';
    for (const b of built.stop.beats) { when += b.wait || 0; if (when <= ms) text = b.clear ? b.text : text + b.text; }
    return text;
  }
  function show() {
    if (!pano) return;
    pano.place(camAt(t));
    pano.prepare(0, 0); // (the pictures the scene shows fetched, once)
    if (drawnScene) drawnScene.renderAt(t / 1000);
    $('peTime').max = String(length());
    $('peTime').value = String(Math.round(t));
    $('peClock').textContent = `${nl(t / 1000)} s`;
    const text = wordsAt(t);
    for (const box of [$('peWordsIn'), $('peWordsOut')]) {
      box.querySelector('.pe-w-title').textContent = scene.title || '';
      box.querySelector('.pe-w-text').textContent = text;
    }
  }

  // ---------- Playing ----------
  let last = 0, req = 0;
  function play(on) {
    playing = on;
    $('pePlay').textContent = on ? '❚❚' : '▶';
    $('pePlay').setAttribute('aria-label', on ? 'Pauzeren' : 'Afspelen');
    cancelAnimationFrame(req);
    if (!on) return;
    if (t >= length()) t = 0;
    last = performance.now();
    const step = now => {
      t += now - last; last = now;
      if (t >= length()) {
        if ($('peLoop').checked) t = 0; else { t = length(); show(); return play(false); }
      }
      show();
      req = requestAnimationFrame(step);
    };
    req = requestAnimationFrame(step);
  }

  // ---------- Checking: spots where nothing would show, layer edges in view, on every screen ----------
  // (the time a camera position is reached: the steady pace turned back into time)
  function timeOf(cam) {
    const c0 = pano.stop(0), c1 = (c0.looks && c0.looks.way) || c0, span = c1.x - c0.x;
    if (Math.abs(span) < 1e-6) return 0;
    const f = (cam.x - c0.x) / span;
    let lo = 0, hi = 1;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (StoryPanorama.EASE.steady(mid, scene.camera.ms) < f) lo = mid; else hi = mid; }
    return STORY_CAMERA_WAIT + lo * scene.camera.ms;
  }
  function check() {
    const out = [], m = built.manifest, stop = built.stop, [W, H] = scene.size;
    if (scene.canvas) return [{ bad: false, text: 'Deze scène tekent zichzelf (het vuur, de vonken, de rook, de vliegende draak). De controle op lege stukken geldt hier niet: kijk in het voorbeeld op elk scherm.' }];
    if (!scene.layers.length) { out.push({ bad: true, text: 'Er zijn nog geen lagen. Voeg er een toe met + Laag.' }); return out; }
    if (!scene.layers.some(l => l.cover && !l.hidden)) out.push({ bad: true, text: 'Geen enkele laag staat op “Dekkend”. Zet het aan bij de achterste laag (de lucht), dan kan de controle gaten vinden.' });
    for (const d of devices()) {
      const { w, h } = d;
      const gaps = StoryPanorama.gaps(m, [stop], w, h);
      if (gaps.length) {
        const worst = gaps.reduce((a, b) => (b.bare > a.bare ? b : a));
        out.push({ bad: true, device: d.id, at: timeOf(worst.cam), text: `${d.name}: er komt een leeg stuk in beeld (${Math.round(worst.bare * 100)}% van het beeld) rond ${nl(timeOf(worst.cam) / 1000)} s.` });
      }
      // a layer as wide (or tall) as the scene whose edge comes into view
      const cams = StoryPanorama.stopCams(m, [stop], w, h), c0 = cams[0], c1 = (c0.looks && c0.looks.way) || c0;
      const s0 = h / m.view;
      for (const p of m.layers.main.planes) {
        const layer = scene.layers.find(l => `pe-${l.id}` === p.id);
        if (!layer || (p.w < W - 1 && p.h < H - 1)) continue;
        for (let k = 0; k <= 40; k++) {
          const cam = StoryPanorama.lerpCam(c0, c1, k / 40), hw = w / (2 * s0 * cam.zoom), hh = h / (2 * s0 * cam.zoom);
          const x = p.x + StoryPanorama.depthShift(p.depth, cam, hw), e = 0.5;
          const side = p.w >= W - 1 && x > cam.x - hw + e ? 'linkerrand' : p.w >= W - 1 && x + p.w < cam.x + hw - e ? 'rechterrand'
            : p.h >= H - 1 && p.y > cam.y - hh + e ? 'bovenrand' : p.h >= H - 1 && p.y + p.h < cam.y + hh - e ? 'onderrand' : null;
          if (side) {
            const when = timeOf(cam);
            out.push({ bad: !layer.cover ? 'warn' : true, device: d.id, at: when, text: `${d.name}: de ${side} van “${layer.id}” komt in beeld rond ${nl(when / 1000)} s.` });
            break;
          }
        }
      }
    }
    if (!out.length) out.push({ bad: false, text: 'Alles in orde: op geen enkel scherm komt een leeg stuk of een rand van een laag in beeld.' });
    return out;
  }
  let checkTimer = 0;
  function showCheck() {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(() => {
      const list = check(), box = $('peCheck');
      box.replaceChildren(...list.map(r => {
        const el = document.createElement(r.device ? 'button' : 'p');
        el.className = `pe-check-line ${r.bad === true ? 'bad' : r.bad ? 'warn' : 'ok'}`;
        el.textContent = `${r.bad === true ? '✗' : r.bad ? '!' : '✓'} ${r.text}`;
        if (r.device) el.onclick = () => { setDevice(r.device); t = r.at; play(false); show(); };
        return el;
      }));
    }, 120);
  }

  // ---------- Changes, undo and keeping ----------
  let keepTimer = 0;
  // a step done: what it was before goes on the undo list (a slider's or a drag's run of changes is one step, recorded
  // when the finger lifts)
  function commit() {
    const now = JSON.stringify(scene);
    if (now === committed) return;
    history.push(committed); if (history.length > 200) history.shift();
    future = []; committed = now;
  }
  function changed(rebuild, { record = true } = {}) {
    if (record) commit();
    (rebuild ? build() : update());
    showCheck();
    renderLayers();
    renderSceneBox();
    renderLayerBox();
    renderLines();
    clearTimeout(keepTimer);
    keepTimer = setTimeout(() => db.put('scenes', key, clone(scene)), 300);
  }
  const begin = () => {}, end = () => commit();
  addEventListener('pointerup', end);
  function undo() { commit(); if (!history.length) return; future.push(committed); scene = JSON.parse(history.pop()); afterJump(); }
  function redo() { if (!future.length) return; history.push(committed); scene = JSON.parse(future.pop()); afterJump(); }
  function afterJump() {
    committed = JSON.stringify(scene);
    if (selected && !scene.layers.some(l => l.id === selected)) selected = null;
    changed(true, { record: false });
  }

  // ---------- Panels ----------
  const layerOf = id => scene.layers.find(l => l.id === id);
  function renderLayers() {
    const list = $('peLayers');
    list.replaceChildren(...[...scene.layers].reverse().map(l => {
      const li = document.createElement('li');
      li.className = `pe-layer${l.id === selected ? ' on' : ''}${l.hidden ? ' off' : ''}`;
      const img = document.createElement('img'); img.src = thumbOf(l.src); img.alt = '';
      const name = document.createElement('span'); name.className = 'pe-layer-name'; name.textContent = l.id;
      const info = document.createElement('span'); info.className = 'pe-layer-info'; info.textContent = `diepte ${nl(l.factor, 2)}${l.cover ? ' · dekkend' : ''}`;
      const eye = document.createElement('button'); eye.className = 'pe-eye'; eye.textContent = l.hidden ? '◌' : '◉';
      eye.setAttribute('aria-label', l.hidden ? 'Tonen' : 'Verbergen'); eye.title = l.hidden ? 'Tonen' : 'Verbergen';
      eye.onclick = e => { e.stopPropagation(); l.hidden = !l.hidden; changed(true); };
      const text = document.createElement('span'); text.className = 'pe-layer-text'; text.append(name, info);
      li.append(img, text, eye);
      li.onclick = () => { selected = selected === l.id ? null : l.id; renderLayers(); renderLayerBox(); outlines(); };
      return li;
    }));
  }
  function renderSceneBox() {
    $('peTitle').value = scene.title || '';
    $('peW').value = scene.size[0]; $('peH').value = scene.size[1];
    $('peFrom').value = scene.camera.from; $('peFromVal').textContent = nl(scene.camera.from, 2);
    $('peTo').value = scene.camera.to; $('peToVal').textContent = nl(scene.camera.to, 2);
    $('peMs').value = scene.camera.ms; $('peMsVal').textContent = `${nl(scene.camera.ms / 1000)} s`;
    $('peFormat').value = String(formatOf(scene));
    renderEnter();
    const drawn = !!scene.canvas;
    $('peCamBits').hidden = drawn; $('peDrawnBits').hidden = !drawn;
    $('peLayersBox').hidden = drawn; $('peDrawnNote').hidden = !drawn;
    if (drawn) { $('peHold').value = scene.hold || 0; $('peHoldVal').textContent = `${nl((scene.hold || 0) / 1000)} s`; $('peAnimVal').textContent = `${nl((scene.ms || 0) / 1000)} s`; }
    $('peLength').textContent = `De scène duurt ${nl(length() / 1000)} s.`;
  }
  // How the opening comes into this scene from the one before (a scene's enter, js/story-scenes.js): through black, a
  // cross-fade, or past one of the things close by the opening's scenes pass (each with its measured opaque core). The
  // opening plays it (game-ui.js Intro wipeInto); here it's only chosen.
  const WIPE_NAME = { gold: 'gouden licht', mist: 'nevel van de waterval', pillar: 'een stenen pilaar', trunk: 'een boomstam', cloud: 'een wolkenbank', sail: 'een zeil' };
  const wipesKnown = () => {
    const out = new Map();
    for (const s of [...Object.values(STORY_SCENES), scene]) if (s && s.enter && s.enter.wipe && !out.has(s.enter.wipe)) out.set(s.enter.wipe, s.enter);
    return out;
  };
  function renderEnter() {
    const sel = $('peEnter'), known = wipesKnown(), name = src => { const k = src.split('/').pop().replace(/\.\w+$/, ''); return WIPE_NAME[k] || k; };
    sel.replaceChildren(...[['', 'Door zwart (een snede)'], ['fade', 'Overvloeien'],
      ...[...known].map(([src, e]) => [src, `Langs ${name(src)}${e.cover ? ' (dekt het hele beeld)' : ' (vloeit eronder over)'}`])]
      .map(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; }));
    sel.value = !scene.enter ? '' : scene.enter.fade ? 'fade' : scene.enter.wipe;
  }
  // the words, a line at a time (rebuilt only when lines come or go, so typing in one keeps its place)
  let linesShown = '';
  function renderLines(force) {
    const list = $('peLines'), lines = scene.text || [], shape = lines.map((l, i) => i).join() + key;
    if (!force && shape === linesShown && list.contains(document.activeElement)) return;
    linesShown = shape;
    list.replaceChildren(...lines.map(l => {
      const li = document.createElement('li'); li.className = 'pe-line';
      const text = document.createElement('textarea'); text.rows = 2; text.value = l.text; text.placeholder = 'Wat de verteller zegt…';
      text.setAttribute('aria-label', 'Tekst');
      text.oninput = () => { l.text = text.value; changed(false, { record: false }); };
      text.onchange = end;
      const at = document.createElement('input'); at.type = 'number'; at.min = '0'; at.step = '0.1'; at.value = String(round((l.at || 0) / 1000, 1));
      at.setAttribute('aria-label', 'Verschijnt na (seconden)');
      at.onchange = () => { const v = Number(at.value); if (Number.isFinite(v) && v >= 0) { l.at = Math.round(v * 1000); sortLines(); changed(false); } };
      const nowBtn = document.createElement('button'); nowBtn.textContent = 'Nu'; nowBtn.title = 'Op de tijd van het voorbeeld zetten';
      nowBtn.onclick = () => { l.at = Math.round(t); sortLines(); changed(false); renderLines(true); };
      const del = document.createElement('button'); del.textContent = '✕'; del.className = 'pe-danger'; del.setAttribute('aria-label', 'Regel verwijderen');
      del.onclick = () => { scene.text.splice(scene.text.indexOf(l), 1); if (!scene.text.length) delete scene.text; changed(false); renderLines(true); };
      const when = document.createElement('div'); when.className = 'pe-line-when';
      const lab = document.createElement('span'); lab.textContent = 'na';
      const sec = document.createElement('span'); sec.textContent = 's';
      when.append(lab, at, sec, nowBtn, del);
      li.append(text, when);
      return li;
    }));
  }
  const sortLines = () => { if (scene.text) scene.text.sort((a, b) => (a.at || 0) - (b.at || 0)); };
  function renderLayerBox() {
    const l = selected && layerOf(selected);
    $('peLayerBox').hidden = !l;
    if (!l) return;
    const [W, H] = scene.size;
    $('peLayerTitle').textContent = `Laag “${l.id}”`;
    if (document.activeElement !== $('peName')) $('peName').value = l.id;
    $('peFactor').value = l.factor; $('peFactorVal').textContent = nl(l.factor, 2);
    Object.assign($('peX'), { min: String(-W), max: String(W) }); $('peX').value = l.x; $('peXVal').textContent = String(round(l.x));
    Object.assign($('peY'), { min: String(-H), max: String(H) }); $('peY').value = l.y; $('peYVal').textContent = String(round(l.y));
    const pct = Math.round(100 * l.h / H);
    $('peSize').value = String(pct); $('peSizeVal').textContent = `${pct}% van de hoogte`;
    for (const [id, v] of [['peXn', l.x], ['peYn', l.y], ['peWn', l.w], ['peHn', l.h]]) if (document.activeElement !== $(id)) $(id).value = String(round(v, 1));
    $('peCover').checked = !!l.cover;
    const i = scene.layers.indexOf(l);
    $('peUp').disabled = i === scene.layers.length - 1;
    $('peDown').disabled = i === 0;
  }
  // the layers' outlines on the picture, the chosen one brighter (only shown with Randen on)
  function outlines() {
    const on = $('peOutlines').checked;
    $('peStage').classList.toggle('pe-outlines', on);
    for (const el of $('peWorld').querySelectorAll('.sp-plane')) el.classList.toggle('pe-chosen', el.dataset.id === `pe-${selected}`);
  }

  // ---------- Pictures added here ----------
  const readImage = blob => new Promise((done, fail) => {
    const url = URL.createObjectURL(blob), img = new Image();
    img.onload = () => done({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('Dat bestand is geen plaatje dat de browser kan lezen.')); };
    img.src = url;
  });
  // opaque all over? (its alpha looked at on a small copy)
  function opaque(img) {
    const c = document.createElement('canvas'), w = Math.min(256, img.naturalWidth), h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return false;
    return true;
  }
  async function addPicture(file, into) {
    const { img, url } = await readImage(file);
    const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    await db.put('pictures', id, file);
    urls.set(`local:${id}`, url);
    const [W, H] = scene.size, h = H, w = Math.round(img.naturalWidth * H / img.naturalHeight);
    if (into) {
      Object.assign(into, { src: `local:${id}`, w: Math.round(into.h * img.naturalWidth / img.naturalHeight), cover: opaque(img) });
    } else {
      const base = (file.name || 'laag').replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'laag';
      let name = base, n = 2;
      while (layerOf(name)) name = `${base}-${n++}`;
      scene.layers.push({ id: name, src: `local:${id}`, x: Math.round((W - w) / 2), y: 0, w, h, factor: 1, ...(opaque(img) ? { cover: true } : {}) });
      selected = name;
    }
    changed(true);
    toast(`Plaatje ${img.naturalWidth} × ${img.naturalHeight} toegevoegd.`);
  }

  // ---------- Saving: export, copy, import ----------
  const blobToDataUrl = blob => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
  async function exported(withPictures) {
    const pictures = {};
    if (withPictures) {
      for (const l of scene.layers) {
        if (!l.src.startsWith('local:')) continue;
        const blob = await db.get('pictures', l.src.slice(6));
        if (blob) pictures[l.src.slice(6)] = await blobToDataUrl(blob);
      }
    }
    return { format: 'sortia-scene-1', key, scene: clone(scene), ...(withPictures ? { pictures } : {}), opening: [...opening] };
  }
  // ---------- Shown on claude.ai (an artifact): its capabilities, when the page has them ----------
  // downloads (Exporteren), db and assets (Naar Claude sturen: the scene in the artifact's db, at scenes/<key>, its new
  // pictures as the artifact's assets, so Claude reads them itself). Elsewhere each is null and the page does without.
  const claudeUse = name => (window.claude && typeof window.claude.use === 'function'
    ? Promise.resolve(window.claude.use(name)).catch(() => null) : Promise.resolve(null));
  const SENT = 'sortia.panorama.sent'; // (pictures already sent: local id -> asset id)
  // every scene kept here (the one open as it is now), each with its new pictures, and the opening's order
  async function sendToClaude() {
    const [store, files] = await Promise.all([claudeUse('db'), claudeUse('assets')]);
    if (!store) return toast('Naar Claude sturen kan alleen in de versie op claude.ai. Gebruik hier Exporteren.');
    clearTimeout(keepTimer); await db.put('scenes', key, clone(scene));
    const keys = [...new Set([...(await db.keys('scenes')), key])];
    const all = [];
    for (const k of keys) { const s = k === key ? scene : await db.get('scenes', k); if (s) all.push([k, clone(s)]); }
    const local = [...new Set(all.flatMap(([, s]) => s.layers.filter(l => l.src.startsWith('local:')).map(l => l.src.slice(6))))];
    if (local.length && !files) return toast('Je eigen plaatjes kunnen vanaf hier niet mee. Gebruik Exporteren.');
    let sent = {};
    try { sent = JSON.parse(localStorage.getItem(SENT) || '{}'); } catch { sent = {}; }
    toast('Bezig met versturen…');
    try {
      const assets = {};
      for (const id of local) {
        if (!sent[id]) {
          const blob = await db.get('pictures', id);
          if (!blob) continue;
          sent[id] = (await files.upload(blob, { type: blob.type || 'image/png' })).id;
          try { localStorage.setItem(SENT, JSON.stringify(sent)); } catch { /* (sent again next time) */ }
        }
        assets[id] = sent[id];
      }
      const at = new Date().toISOString();
      for (const [k, s] of all) {
        const mine = Object.fromEntries(Object.entries(assets).filter(([id]) => s.layers.some(l => l.src === `local:${id}`)));
        await store.doc(`scenes/${k}`).set({ format: 'sortia-scene-1', key: k, scene: s, assets: mine, sentAt: at });
      }
      await store.doc('scenes/_opening').set({ format: 'sortia-scene-1', opening: [...opening], sentAt: at });
      toast(`Verstuurd: ${all.length === 1 ? 'de scène' : `${all.length} scènes`} en de volgorde van de opening. Zeg in de chat tegen Claude: “Ik heb het gestuurd.”`);
    } catch (e) {
      toast(`Versturen lukte niet (${(e && (e.code || e.message)) || e}). Probeer het zo nog eens, of gebruik Exporteren.`);
    }
  }
  async function exportFile() {
    const data = await exported(true), text = JSON.stringify(data);
    const saver = await claudeUse('downloads');
    if (saver) {
      try { await saver.save({ filename: `scene-${key}.json`, data: text }); toast(`scene-${key}.json bewaard. Geef het aan Claude.`); }
      catch (e) { if (!e || e.code !== 'declined') toast(`Bewaren lukte niet (${(e && e.code) || e}). Gebruik Naar Claude sturen.`); }
      return;
    }
    const blob = new Blob([text], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `scene-${key}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(`scene-${key}.json gemaakt. Geef het aan Claude, of zet het in de game met: node tests/install-scene.js scene-${key}.json`);
  }
  async function copySettings() {
    const data = await exported(false);
    const text = JSON.stringify(data, null, 1);
    try { await navigator.clipboard.writeText(text); toast(scene.layers.some(l => l.src.startsWith('local:'))
      ? 'Gekopieerd. Let op: nieuwe plaatjes zitten er niet in; gebruik daarvoor Exporteren.' : 'Gekopieerd. Plak het in de chat bij Claude.'); }
    catch { await ask('Kopieer deze tekst:', { input: text, yes: 'Klaar' }); }
  }
  async function importFile(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch { return toast('Dat bestand is geen panorama-scène.'); }
    if (!data || data.format !== 'sortia-scene-1' || !data.scene || !Array.isArray(data.scene.layers)) return toast('Dat bestand is geen panorama-scène (sortia-scene-1).');
    for (const [id, url] of Object.entries(data.pictures || {})) {
      const blob = await (await fetch(url)).blob();
      await db.put('pictures', id, blob);
      urls.delete(`local:${id}`);
    }
    await openScene(data.key || 'geimporteerd', data.scene);
    changed(true);
    toast('Geïmporteerd.');
  }

  // ---------- The opening: which scenes it tells, in what order (kept here; sent with the scenes) ----------
  const OPENING = 'sortia.panorama.opening';
  let opening = [...STORY_OPENING];
  try { const kept = JSON.parse(localStorage.getItem(OPENING) || 'null'); if (Array.isArray(kept)) opening = kept.filter(k => typeof k === 'string'); } catch { /* (the game's) */ }
  const keepOpening = () => { try { localStorage.setItem(OPENING, JSON.stringify(opening)); } catch { /* (not kept) */ } renderOpening(); };
  async function renderOpening() {
    const all = await sceneList(), list = $('peOpening');
    const titled = async k => (k === key ? scene.title : ((await db.get('scenes', k)) || STORY_SCENES[k] || {}).title) || k;
    const rows = [...opening.filter(k => all.includes(k)), ...all.filter(k => !opening.includes(k))];
    const items = [];
    for (const k of rows) {
      const inIt = opening.includes(k), n = opening.indexOf(k);
      const li = document.createElement('li'); li.className = `pe-op${k === key ? ' on' : ''}${inIt ? '' : ' off'}`;
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = inIt; box.setAttribute('aria-label', 'In de opening');
      box.onchange = () => { opening = box.checked ? [...opening, k] : opening.filter(o => o !== k); keepOpening(); };
      const num = document.createElement('span'); num.className = 'pe-op-n'; num.textContent = inIt ? String(n + 1) : '–';
      const name = document.createElement('button'); name.className = 'pe-op-name'; name.textContent = await titled(k);
      name.onclick = async () => { if (k !== key) await openScene(k); scrollTo({ top: 0, behavior: 'smooth' }); };
      const up = document.createElement('button'); up.textContent = '▲'; up.setAttribute('aria-label', 'Eerder'); up.disabled = !inIt || n === 0;
      const down = document.createElement('button'); down.textContent = '▼'; down.setAttribute('aria-label', 'Later'); down.disabled = !inIt || n === opening.length - 1;
      const swap = d => { const o = [...opening]; [o[n], o[n + d]] = [o[n + d], o[n]]; opening = o; keepOpening(); };
      up.onclick = () => swap(-1); down.onclick = () => swap(1);
      li.append(box, num, name, up, down);
      items.push(li);
    }
    list.replaceChildren(...items);
  }

  // ---------- Scenes ----------
  const blank = title => ({ title, size: [2172, 724], camera: { from: 0, to: 1, ms: 9000 }, layers: [] });
  async function sceneList() {
    const kept = await db.keys('scenes');
    return [...new Set([...Object.keys(STORY_SCENES), ...kept])];
  }
  async function renderScenePicker() {
    const sel = $('peScene'), list = await sceneList();
    sel.replaceChildren(...list.map(k => { const o = document.createElement('option'); o.value = k; o.textContent = (STORY_SCENES[k] && STORY_SCENES[k].title) || k; return o; }));
    sel.value = key;
  }
  async function openScene(k, given) {
    play(false);
    key = k;
    scene = given ? clone(given) : (await db.get('scenes', k)) || clone(STORY_SCENES[k] || blank(k));
    scene.camera = { from: 0, to: 1, ms: 9000, ...(scene.camera || {}) };
    history = []; future = []; committed = JSON.stringify(scene); selected = null; t = 0;
    try { localStorage.setItem('sortia.panorama.scene', k); } catch { /* (not kept) */ }
    await renderScenePicker();
    fitStage();
    await build();
    renderDevices(); renderLayers(); renderSceneBox(); renderLayerBox(); renderLines(true); showCheck(); renderOpening();
  }

  function setDevice(id) {
    deviceId = SCREENS.some(d => d.id === id) ? id : 'phone';
    $('peDevice').value = deviceId;
    try { localStorage.setItem('sortia.panorama.device', deviceId); } catch { /* (not kept) */ }
    fitStage();
    if (pano) { pano.relayout(); show(); }
  }
  // the screens' names (their sizes follow the format)
  function renderDevices() {
    $('peDevice').replaceChildren(...devices().map(d => { const o = document.createElement('option'); o.value = d.id; o.textContent = d.name; return o; }));
    $('peDevice').value = deviceId;
  }

  // A question in the page itself (a page shown inside another, as on claude.ai, may not be allowed confirm() or prompt()):
  // resolves true / the text typed, or false / null
  function ask(text, { input = null, yes = 'OK', danger = false } = {}) {
    return new Promise(done => {
      const box = $('peAsk'), field = $('peAskInput'), ok = $('peAskYes');
      $('peAskText').textContent = text;
      field.hidden = input === null; field.value = input || '';
      ok.textContent = yes; ok.classList.toggle('pe-danger', danger);
      box.hidden = false;
      (input === null ? ok : field).focus();
      const end = answer => { box.hidden = true; ok.onclick = $('peAskNo').onclick = field.onkeydown = null; done(answer); };
      ok.onclick = () => end(input === null ? true : field.value);
      $('peAskNo').onclick = () => end(input === null ? false : null);
      field.onkeydown = e => { if (e.key === 'Enter') ok.click(); if (e.key === 'Escape') $('peAskNo').click(); };
    });
  }

  let toastTimer = 0;
  function toast(text) {
    const el = $('peToast');
    el.textContent = text; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
  }

  // ---------- Wiring ----------
  function wire() {
    $('peDevice').onchange = e => setDevice(e.target.value);
    $('peOutlines').onchange = outlines;
    $('pePlay').onclick = () => play(!playing);
    $('peTime').oninput = e => { play(false); t = Number(e.target.value); show(); };
    $('peScene').onchange = e => openScene(e.target.value);
    $('peUndo').onclick = undo;
    $('peRedo').onclick = redo;
    addEventListener('keydown', e => {
      if (e.target.closest('input, textarea, select')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
      else if (e.key === ' ') { e.preventDefault(); play(!playing); }
    });
    // the menu
    const menu = $('peMenuList');
    const openMenu = on => { menu.hidden = !on; $('peMenu').setAttribute('aria-expanded', String(on)); };
    $('peMenu').onclick = e => { e.stopPropagation(); openMenu(menu.hidden); };
    addEventListener('click', e => { if (!e.target.closest('#peMenuList')) openMenu(false); });
    menu.onclick = async e => {
      const what = e.target.dataset.do;
      if (!what) return;
      openMenu(false);
      if (what === 'export') exportFile();
      else if (what === 'claude') sendToClaude();
      else if (what === 'copy') copySettings();
      else if (what === 'import') $('peImportFile').click();
      else if (what === 'new') {
        const name = ((await ask('Naam van de nieuwe scène (kleine letters, bijv. "bos"):', { input: '', yes: 'Maken' })) || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!name) return;
        if ((await sceneList()).includes(name)) return toast(`Er is al een scène “${name}”.`);
        await openScene(name, blank(name));
        db.put('scenes', name, clone(scene));
        opening = [...opening, name]; keepOpening(); // (at the end of the opening: move it where it belongs)
        await renderScenePicker();
      } else if (what === 'reset') {
        if (!STORY_SCENES[key]) return toast('Deze scène zit nog niet in de game.');
        if (!(await ask('Je wijzigingen aan deze scène weggooien en terug naar de versie in de game?', { yes: 'Weggooien', danger: true }))) return;
        await db.del('scenes', key);
        await openScene(key);
      }
    };
    $('peImportFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
    $('peAddFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) addPicture(f).catch(err => toast(err.message)); };
    $('peReplace').onchange = e => { const f = e.target.files[0], l = layerOf(selected); e.target.value = ''; if (f && l) addPicture(f, l).catch(err => toast(err.message)); };

    // the scene's fields
    $('peTitle').onchange = e => { scene.title = e.target.value.trim(); changed(false); renderOpening(); renderScenePicker(); };
    $('peFormat').onchange = e => {
      const v = e.target.value === 'full' || e.target.value === 'half' ? e.target.value : Number(e.target.value);
      if (v === STAGE) delete scene.format; else scene.format = v;
      renderDevices(); fitStage(); changed(true);
    };
    $('peEnter').onchange = e => {
      const v = e.target.value, known = wipesKnown();
      if (!v) delete scene.enter; else scene.enter = v === 'fade' ? { fade: true } : clone(known.get(v));
      changed(false);
    };
    $('peAddLine').onclick = () => {
      play(false);
      (scene.text = scene.text || []).push({ at: Math.round(t), text: '' });
      sortLines(); changed(false); renderLines(true);
      const box = [...$('peLines').querySelectorAll('textarea')].find(a => !a.value);
      if (box) box.focus();
    };
    $('peW').onchange = e => { scene.size[0] = Math.max(100, Math.round(Number(e.target.value) || scene.size[0])); changed(false); };
    $('peH').onchange = e => { scene.size[1] = Math.max(100, Math.round(Number(e.target.value) || scene.size[1])); changed(false); };
    const slide = (id, apply) => {
      const el = $(id);
      el.addEventListener('pointerdown', begin);
      el.addEventListener('keydown', begin);
      el.oninput = () => { begin(); apply(Number(el.value)); changed(false, { record: false }); };
      el.onchange = end;
    };
    slide('peFrom', v => { scene.camera.from = v; });
    slide('peTo', v => { scene.camera.to = v; });
    slide('peMs', v => { scene.camera.ms = v; t = Math.min(t, v); });
    slide('peHold', v => { scene.hold = v; });

    // the chosen layer's fields
    const withLayer = fn => v => { const l = layerOf(selected); if (l) fn(l, v); };
    slide('peFactor', withLayer((l, v) => { l.factor = round(v, 2); }));
    slide('peX', withLayer((l, v) => { l.x = v; }));
    slide('peY', withLayer((l, v) => { l.y = v; }));
    slide('peSize', withLayer((l, v) => { // (scaled about its middle, keeping its shape)
      const h = Math.max(1, Math.round(scene.size[1] * v / 100)), w = Math.max(1, Math.round(l.w * h / l.h));
      l.x = Math.round(l.x + (l.w - w) / 2); l.y = Math.round(l.y + (l.h - h) / 2); l.w = w; l.h = h;
    }));
    for (const [id, field] of [['peXn', 'x'], ['peYn', 'y'], ['peWn', 'w'], ['peHn', 'h']]) {
      $(id).onchange = e => { const l = layerOf(selected), v = Number(e.target.value); if (!l || !Number.isFinite(v)) return; if ((field === 'w' || field === 'h') && v < 1) return; l[field] = v; changed(false); };
    }
    $('peName').onchange = e => {
      const l = layerOf(selected), name = e.target.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!l || !name || name === l.id) return;
      if (layerOf(name)) { toast(`Er is al een laag “${name}”.`); e.target.value = l.id; return; }
      l.id = name; selected = name; changed(true);
    };
    $('peCover').onchange = e => { const l = layerOf(selected); if (!l) return; if (e.target.checked) l.cover = true; else delete l.cover; changed(false); };
    const move = d => { const l = layerOf(selected), i = scene.layers.indexOf(l), j = i + d; if (!l || j < 0 || j >= scene.layers.length) return; scene.layers.splice(i, 1); scene.layers.splice(j, 0, l); changed(true); };
    $('peUp').onclick = () => move(1);
    $('peDown').onclick = () => move(-1);
    $('peFitH').onclick = () => { const l = layerOf(selected); if (!l) return; const H = scene.size[1], w = Math.round(l.w * H / l.h); l.x = Math.round(l.x + (l.w - w) / 2); l.y = 0; l.w = w; l.h = H; changed(false); };
    $('peDelete').onclick = async () => {
      const l = layerOf(selected);
      if (!l || !(await ask(`Laag “${l.id}” verwijderen?`, { yes: 'Verwijderen', danger: true }))) return;
      scene.layers.splice(scene.layers.indexOf(l), 1); selected = null; changed(true);
    };

    // dragging the chosen layer on the picture (world units: the stage's own scale and the panorama's)
    let drag = null;
    const dragEl = $('peDrag');
    dragEl.addEventListener('pointerdown', e => {
      const l = layerOf(selected);
      if (scene.canvas) return;
      if (!l) return toast('Kies eerst een laag in de lijst om hem te verschuiven.');
      play(false); begin();
      drag = { x0: e.clientX, y0: e.clientY, lx: l.x, ly: l.y, k: Number($('peStage').dataset.k) || 1 };
      dragEl.setPointerCapture(e.pointerId);
    });
    dragEl.addEventListener('pointermove', e => {
      const l = layerOf(selected);
      if (!drag || !l) return;
      const per = 1 / (drag.k * pano.scale);
      l.x = Math.round(drag.lx + (e.clientX - drag.x0) * per);
      l.y = Math.round(drag.ly + (e.clientY - drag.y0) * per);
      changed(false, { record: false });
    });
    const stopDrag = () => { if (drag) { drag = null; end(); } };
    dragEl.addEventListener('pointerup', stopDrag);
    dragEl.addEventListener('pointercancel', stopDrag);

    addEventListener('resize', () => { fitStage(); if (pano) { pano.relayout(); show(); } });
  }

  async function start() {
    wire();
    claudeUse('db').then(store => { $('peSend').hidden = !store; });
    setDevice(localStorage.getItem('sortia.panorama.device') || 'phone');
    const want = localStorage.getItem('sortia.panorama.scene');
    await openScene(want && (STORY_SCENES[want] || (await db.keys('scenes')).includes(want)) ? want : 'dragon');
  }
  start();
  // (for tests and the console)
  return { get scene() { return scene; }, get key() { return key; }, check: () => check(), seek: ms => { t = ms; show(); }, exported, setDevice, openScene };
})();
