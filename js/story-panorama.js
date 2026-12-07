'use strict';
// EMVORI's story panorama (browser only): one world of pictures and one camera that moves over it from stop to stop,
// for the opening (js/story-intro.js: its pictures, the manifest, and its stops; Intro in game-ui.js tells it and drives
// the camera). The world has up to three depths (background, main, foreground), each a set of picture planes placed in
// the world's own units; a plane may keep its own pace with the camera (its depth). The format: docs/story-panorama.md.
//
// How it draws: every picture is an <img> at its file's own size, laid out once per screen size at the scale that fits
// the manifest's view height to the column (css px per world unit); the camera only moves whole depths with a transform,
// so nothing is redrawn, shrunk ahead or recompressed. Plane edges are snapped outwards to whole device pixels, so planes
// that meet leave no hairline between them.
const StoryPanorama = (() => {
  const DEPTHS = ['background', 'main', 'foreground'];
  const DECODE_WAIT = 900; // ms: the longest a move waits for its pictures to be decoded
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const grow = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });
  const inRect = (r, x, y, e = 1e-6) => x >= r.x - e && x <= r.x + r.w + e && y >= r.y - e && y <= r.y + r.h + e; // (e: a rounding's worth)
  // the parts of a plane that are opaque: cover true (all of it), [x, y, w, h] or a list of those
  const coverRects = p => {
    if (!p.cover) return [];
    const list = p.cover === true ? [[p.x, p.y, p.w, p.h]] : Array.isArray(p.cover[0]) ? p.cover : [p.cover];
    return list.map(([x, y, w, h]) => ({ x, y, w, h, depth: p.depth })).filter(r => r.w > 0 && r.h > 0);
  };
  // A plane with a pace of its own (depth: { factor, anchor }): it shows as placed with the camera on its anchor (world
  // x), and keeps its factor's pace with the camera all the way: x = anchor + (camera - anchor) * factor. With edge: true
  // the anchor is where the view's left edge is, not its middle (hw: half the view's width, world units), as a package
  // that gives each plane's x as start - camera * factor, the camera at the view's left edge (EMVORI's golden dragon):
  // every screen then sees the planes as placed with its left edge on the anchor. World units across.
  const depthShift = (d, cam, hw = 0) => (d && cam ? (cam.x - (d.edge ? hw : 0) - d.anchor) * (1 - d.factor) : 0);
  // a picture's address: a path under sprites/ gets its own version (sprites/versions.js), as every picture in the game
  const pictureUrl = src => {
    if (/^(https?:|data:|blob:|\/|\.)/.test(src)) return src;
    const h = typeof SPRITE_HASHES !== 'undefined' && SPRITE_HASHES[src];
    return `sprites/${src}${h ? `?h=${h}` : ''}`;
  };

  // What's wrong with a manifest, in words (an empty list: nothing)
  function check(m) {
    const out = [];
    if (!m || !Array.isArray(m.world) || !(m.world[0] > 0) || !(m.world[1] > 0)) return ['world: [width, height] in world units is missing'];
    if (!(m.view > 0) || m.view > m.world[1]) out.push(`view: ${m.view} must be above 0 and at most the world's height (${m.world[1]})`);
    for (const key of Object.keys(m.layers || {})) if (!DEPTHS.includes(key)) out.push(`layers.${key}: only ${DEPTHS.join(', ')} are allowed`);
    for (const depth of DEPTHS) {
      const layer = m.layers && m.layers[depth];
      if (!layer) continue;
      if (layer.factor !== 1) out.push(`layers.${depth}.factor must be 1 (a plane's own pace is its depth)`);
      const ids = new Set();
      (layer.planes || []).forEach((p, i) => {
        const where = `layers.${depth}.planes[${i}]${p.id ? ` (${p.id})` : ''}`;
        if (p.id && ids.has(p.id)) out.push(`${where}: the id is used twice`);
        ids.add(p.id);
        if (!p.src) out.push(`${where}: src is missing`);
        if (![p.x, p.y, p.w, p.h].every(Number.isFinite) || !(p.w > 0) || !(p.h > 0)) out.push(`${where}: x, y, w and h must be numbers, w and h above 0`);
        if (p.depth && !(p.depth.factor > 0 && Number.isFinite(p.depth.anchor))) out.push(`${where}: depth needs a factor above 0 and an anchor`);
        if (p.screen && p.screen !== 'tall' && p.screen !== 'wide') out.push(`${where}: screen must be 'tall' or 'wide'`);
      });
    }
    return out;
  }

  // The camera's stop positions for a column of colW x colH css px: each stop's focus (its at, or its frame's middle),
  // held so the view never shows past its frame (frame: [x, y, w, h], the world the view must stay inside at this stop:
  // close enough in for it to fill the screen, and held within it). looks: { name: [x, y] }, more framings of the same
  // stop (the cue look moves the camera there).
  function stopCams(m, stops, colW, colH) {
    const [W, H] = m.world, s0 = colH / m.view;
    return stops.map(st => {
      const [fx, fy, fw, fh] = st.frame || [0, 0, W, H];
      // (roam: the part of the frame's width the camera travels, kept free: a screen as wide as the picture comes that
      // much closer, so its camera has room to move)
      const roam = st.frame && st.roam > 0 && st.roam < 0.5 ? colW / (s0 * fw * (1 - st.roam)) : 0;
      const zoom = Math.max(st.zoom > 0 ? st.zoom : 1, st.frame ? Math.max(colW / (s0 * fw), colH / (s0 * fh)) : 0, roam);
      const at = st.at || [fx + fw / 2, fy + fh / 2];
      const held = (x, y) => {
        const hw = colW / (2 * s0 * zoom), hh = colH / (2 * s0 * zoom);
        return { x: fw >= 2 * hw ? clamp(x, fx + hw, fx + fw - hw) : fx + fw / 2, y: fh >= 2 * hh ? clamp(y, fy + hh, fy + fh - hh) : fy + fh / 2, zoom };
      };
      const c = held(at[0], at[1]);
      if (st.looks) c.looks = Object.fromEntries(Object.entries(st.looks).map(([k, v]) => [k, held(v[0], v[1])]));
      return c;
    });
  }
  const framings = c => [c, ...Object.values(c.looks || {})]; // (a stop's camera and its other framings)
  // The world the view shows with the camera at cam
  const frame = (m, cam, colW, colH) => { const s = (colH / m.view) * cam.zoom; return { x: cam.x - colW / 2 / s, y: cam.y - colH / 2 / s, w: colW / s, h: colH / s }; };
  const lerpCam = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: a.zoom + (b.zoom - a.zoom) * t });
  // The camera's paces from one framing to another (t from 0 to 1): steady is an even pace, only its first and last fifth
  // setting off and slowing (a long travel). The panorama editor plays a scene with the same ones.
  const EASE = {
    easeInOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    smooth: t => t * t * (3 - 2 * t),
    // (steady over ms: its setting off and slowing at most 1.2 s each, so a long, slow travel is seen moving at once)
    steady: (t, ms) => { const r = ms > 0 ? Math.min(0.2, 1200 / ms) : 0.2, v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) * (1 - t) / (2 * r) : v * (t - r / 2); },
  };
  // A plane made for one shape of screen only (screen: 'tall', a phone held upright, or 'wide'): shown on that shape
  // only, as an artist's foreground composed for each (EMVORI's Age of Legends: near and near-mobile)
  const fits = (p, w, h) => !p.screen || (p.screen === 'tall') === (h > w);
  // The planes a depth needs to show around a frame (a margin of a quarter frame, so a move never starts on a blank)
  const planesIn = (layer, r) => (layer.planes || []).filter(p => fits(p, r.w, r.h) && hit({ x: p.x, y: p.y, w: p.w, h: p.h }, grow(r, r.w / 4)));

  // The pictures to fetch ahead for the first stops, without a page laid out yet (the gate loads these while it waits)
  function pictures(m, stops, upTo = 1) {
    const colW = Math.min(innerWidth || 390, 540), colH = Math.max(560, innerHeight || 800), cams = stopCams(m, stops, colW, colH), urls = new Set();
    for (let i = 0; i <= Math.min(upTo, cams.length - 1); i++) {
      for (const depth of DEPTHS) {
        const layer = m.layers[depth];
        if (layer) for (const p of planesIn(layer, frame(m, cams[i], colW, colH))) urls.add(pictureUrl(p.src));
      }
    }
    return [...urls];
  }

  // Where the screen would show nothing, wherever the camera can be: at every stop and its framings, and every few world
  // units along the way between a stop and its framings. A point is covered when a plane marked cover (all of it
  // opaque, or the [x, y, w, h] part of it that is) lies under it, where its depth has moved it. Returns the points left
  // bare, with the camera that sees them.
  function gaps(m, stops, colW, colH) {
    const cams = stopCams(m, stops, colW, colH), s0 = colH / m.view, covers = [];
    for (const depth of DEPTHS) for (const p of (m.layers[depth] && m.layers[depth].planes) || []) if (fits(p, colW, colH)) covers.push(...coverRects(p));
    const samples = cams.flatMap(c => framings(c).flatMap(f => Array.from({ length: 17 }, (_, k) => lerpCam(c, f, k / 16))));
    const out = [], N = 24;
    for (const cam of samples) {
      const s = s0 * cam.zoom, hw = colW / (2 * s);
      let bare = 0;
      for (let gy = 0; gy <= N; gy++) for (let gx = 0; gx <= N; gx++) {
        const x = cam.x + (gx / N - 0.5) * colW / s, y = cam.y + (gy / N - 0.5) * colH / s;
        if (!covers.some(r => inRect({ ...r, x: r.x + (r.depth ? depthShift(r.depth, cam, hw) : 0) }, x, y))) bare++;
      }
      if (bare) out.push({ cam, bare: bare / ((N + 1) * (N + 1)) });
    }
    return out;
  }

  // A panorama in a host element (the story's .si-world)
  function create(host, manifest, stops, opts = {}) {
    const problems = check(manifest);
    if (problems.length) console.warn('Story panorama manifest:', problems.join('; '));
    const m = manifest, depths = DEPTHS.filter(d => m.layers && m.layers[d]);
    let colW = 0, colH = 0, s0 = 1, dpr = 1, cams = [], cam = null, glideReq = 0, state = 0;
    let lz = 1; // the zoom the planes are laid out at: at rest the camera's own, so no depth is scaled by a transform
    const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layers = depths.map((depth, i) => {
      const el = document.createElement('div');
      el.className = `sp-layer sp-${depth}`;
      el.dataset.depth = depth;
      el.style.zIndex = String(i + 1);
      host.append(el);
      const planes = (m.layers[depth].planes || []).map((def, n) => {
        const box = document.createElement('div');
        box.className = 'sp-plane si-layer';
        box.dataset.id = def.id || `${depth}-${n + 1}`;
        if (Number.isFinite(def.z)) box.style.zIndex = String(def.z);
        const img = document.createElement('img');
        img.alt = ''; img.draggable = false; img.decoding = 'async';
        box.append(img);
        el.append(box);
        return { def, el: box, img, id: box.dataset.id, ready: null, failed: false };
      });
      return { depth, el, planes };
    });
    // a plane's picture, fetched and decoded once (a promise that never fails: a missing picture is drawn as nothing)
    function load(p) {
      if (p.ready) return p.ready;
      p.ready = new Promise(done => {
        p.img.onload = () => (p.img.decode ? p.img.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
        p.img.onerror = () => { p.failed = true; console.warn(`Story panorama: ${p.def.src} did not load`); done(false); };
        p.img.src = pictureUrl(p.def.src);
      });
      return p.ready;
    }
    // the pictures around these camera positions, fetched; a promise for them all decoded, or the wait (DECODE_WAIT)
    function need(list, wait = DECODE_WAIT) {
      const jobs = [];
      for (const L of layers) {
        const wanted = new Set(list.flatMap(c => planesIn(m.layers[L.depth], frame(m, c, colW, colH))));
        for (const p of L.planes) if (wanted.has(p.def)) jobs.push(load(p));
      }
      return Promise.race([Promise.all(jobs), new Promise(done => setTimeout(done, wait))]);
    }
    // stop i's pictures (and those of the stops beside it) fetched
    function prepare(i, wait) {
      const ks = [i - 1, i, i + 1].filter(k => k >= 0 && k < cams.length);
      need(ks.flatMap(k => framings(cams[k])), 0);
      return need(framings(cams[clamp(i, 0, cams.length - 1)]), wait);
    }
    // laid out for the column as it is now: the scale, and every plane's place and size in css px, its edges snapped
    // outwards to whole device pixels
    function layout() {
      colW = host.clientWidth || 1; colH = host.clientHeight || 1; dpr = devicePixelRatio || 1;
      s0 = colH / m.view;
      const at = cam && cams.length ? cams.indexOf(cam) : -1;
      cams = stopCams(m, stops, colW, colH);
      if (cam) cam = at >= 0 ? cams[at] : { ...cam };
      lay(cam ? cam.zoom : 1);
    }
    // the planes laid out at zoom z (css px per world unit: s0 * z)
    function lay(z) {
      lz = z;
      const sl = s0 * z, lo = v => Math.floor(v * dpr + 1e-6) / dpr, hi = v => Math.ceil(v * dpr - 1e-6) / dpr;
      for (const L of layers) for (const p of L.planes) {
        const d = p.def, x0 = lo(d.x * sl), y0 = lo(d.y * sl), x1 = hi((d.x + d.w) * sl), y1 = hi((d.y + d.h) * sl);
        Object.assign(p.el.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
      }
    }
    // at rest, laid out again at the camera's zoom (a scaled depth would be drawn from a scaled copy, a little soft)
    let settleTimer = 0;
    function settle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { if (cam && Math.abs(cam.zoom - lz) > 1e-4) { lay(cam.zoom); render(); } }, 150);
    }
    // the camera drawn: each depth moved by one transform; a plane with a depth of its own shifted by it (not with
    // reduced motion, where the planes are where they were painted)
    function render() {
      if (!cam) return;
      const s = s0 * cam.zoom, k = cam.zoom / lz;
      for (const L of layers) {
        let tx = colW / 2 - cam.x * s, ty = colH / 2 - cam.y * s;
        if (Math.abs(k - 1) < 1e-6) { tx = Math.round(tx * dpr) / dpr; ty = Math.round(ty * dpr) / dpr; } // (at rest on whole device pixels: no shimmer)
        L.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)${Math.abs(k - 1) < 1e-6 ? '' : ` scale(${k})`}`;
        // only the planes in or near the view are drawn at all (a phone keeps nothing in memory for the others)
        const near = grow({ x: cam.x - colW / 2 / s, y: cam.y - colH / 2 / s, w: colW / s, h: colH / s }, colW / s / 2);
        for (const p of L.planes) {
          const on = fits(p.def, colW, colH) && hit({ x: p.def.x - 8, y: p.def.y - 8, w: p.def.w + 16, h: p.def.h + 16 }, near);
          if (on !== p.shown) { p.shown = on; p.el.style.display = on ? '' : 'none'; }
          if (p.def.depth && on) p.el.style.translate = `${(still() ? 0 : depthShift(p.def.depth, cam, colW / 2 / s)) * s0 * lz}px 0px`;
        }
      }
      host.style.setProperty('--si-x', cam.x.toFixed(1));
    }
    function place(c) { cam = c; cancelAnimationFrame(glideReq); render(); settle(); }
    // a glide from where the camera is to c in ms; resolves true when there, false if another move took over
    let glideId = 0;
    function glide(c, ms, ease = t => 1 - Math.pow(1 - t, 3)) {
      cancelAnimationFrame(glideReq);
      const id = ++glideId;
      if (!cam || !(ms > 0)) { cam = c; render(); return Promise.resolve(true); }
      const from = cam, t0 = performance.now();
      return new Promise(done => {
        const step = now => {
          if (id !== glideId) return done(false);
          const t = Math.min(1, Math.max(0, now - t0) / ms); // (a frame stamped a moment before the glide began: not a step back)
          cam = t < 1 ? lerpCam(from, c, ease(t)) : c;
          render();
          if (t < 1) glideReq = requestAnimationFrame(step); else { settle(); done(true); }
        };
        glideReq = requestAnimationFrame(step);
      });
    }
    const halt = () => { glideId++; cancelAnimationFrame(glideReq); };
    const { easeInOut, smooth, steady } = EASE;
    // the cues of a stop's beats: look (the camera eased to another framing of the stop, to: its name, or none for the
    // stop's own, over ms; ease 'smooth' softer, 'steady' an even pace) and end (the camera at once at the framing to)
    function cue(name, to, ms, ease) {
      const c = cams[clamp(state, 0, cams.length - 1)], t = to ? c.looks && c.looks[to] : c;
      if (name === 'look' && t) return glide(t, still() ? 0 : ms || 2000, ease === 'smooth' ? smooth : ease === 'steady' ? u => steady(u, ms) : easeInOut);
      if (name === 'end' && t) { halt(); place(t); }
      return Promise.resolve(true);
    }
    const magOf = p => {
      if (!p.img || !p.img.naturalWidth) return null;
      const s = s0 * cam.zoom * dpr;
      return Math.max(p.def.w * s / p.img.naturalWidth, p.def.h * s / p.img.naturalHeight);
    };
    layout();
    return {
      get camera() { return cam; },
      get scale() { return s0 * (cam ? cam.zoom : 1); },
      get count() { return cams.length; },
      stop: i => cams[clamp(i, 0, cams.length - 1)],
      relayout() { layout(); render(); },
      state(i) { state = i; }, // (the stop the story is at: its framings are the ones a cue goes to)
      cue, place, glide, halt, prepare,
      // the pictures let go (once the story is over): fetched again if it's shown again
      release() { for (const L of layers) for (const p of L.planes) { p.img.onload = p.img.onerror = null; p.img.removeAttribute('src'); p.ready = null; } },
      gaps: () => gaps(m, stops, colW, colH),
      // the planes (ids) a stop shows, in every depth
      needed: i => layers.flatMap(L => { const ps = planesIn(m.layers[L.depth], frame(m, cams[clamp(i, 0, cams.length - 1)], colW, colH)); return L.planes.filter(p => ps.includes(p.def)).map(p => p.id); }),
      planes: () => layers.flatMap(L => L.planes.map(p => ({ depth: L.depth, id: p.id, src: p.def.src, loaded: !!(p.img.complete && p.img.naturalWidth), file: [p.img.naturalWidth, p.img.naturalHeight], magnification: cam && p.img.naturalWidth ? magOf(p) : null }))),
    };
  }
  return { create, check, pictures, gaps, pictureUrl, lerpCam, frame, depthShift, stopCams, EASE, DEPTHS };
})();
