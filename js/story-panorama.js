'use strict';
// SORTIA's story panorama (browser only): one world of pictures and one camera that moves over it from stop to stop.
// The world has up to three depths (background, main, foreground), each a set of picture planes placed in the world's
// own units; every depth follows the same camera, at its own pace (its factor). What it shows comes from two plain
// files: the picture manifest (js/story-manifest.js; the placeholders in js/story-demo.js) and the story's stops
// (js/story-script.js). Intro (game-ui.js) tells the words and drives the camera. The formats, the development view
// and how to fill them in: docs/story-panorama.md.
//
// How it draws: every picture is an <img> at its file's own size, laid out once per screen size at the scale that fits
// the manifest's view height to the column (css px per world unit); the camera only moves (and, for the opening, zooms)
// whole depths with a transform, so nothing is redrawn, shrunk ahead or recompressed. Plane edges are snapped outwards to
// whole device pixels, so planes that meet leave no hairline between them.
const StoryPanorama = (() => {
  const DEPTHS = ['background', 'main', 'foreground'];
  const DEV_COLORS = { background: '#46b8ff', main: '#ffd34d', foreground: '#ff70d8' };
  const DECODE_WAIT = 900; // ms: the longest a move waits for its pictures to be decoded
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const meet = (a, b) => { const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y); return { x, y, w: Math.min(a.x + a.w, b.x + b.w) - x, h: Math.min(a.y + a.h, b.y + b.h) - y }; };
  const grow = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });
  // the parts of a plane that are opaque: cover true (all of it), [x, y, w, h] or a list of those; a plane that drifts
  // (drift) counts only what stays covered wherever it drifts to
  // (the gap check moves them by the plane's drift for the camera it looks with)
  const coverRects = p => {
    if (!p.cover) return [];
    const list = p.cover === true ? [[p.x, p.y, p.w, p.h]] : Array.isArray(p.cover[0]) ? p.cover : [p.cover];
    return list.map(([x, y, w, h]) => ({ x, y, w, h, drift: p.drift, depth: p.depth, plane: p })).filter(r => r.w > 0 && r.h > 0);
  };
  // A plane's own drift (drift in the manifest) for the camera at cam, the stops at cams: [x, y] world units
  function driftAt(d, cams, cam, m, colW, s0) {
    if (!d || !cam) return [0, 0];
    if (d.between) { // (one drift shared by a block of scenes: none at each of its stops, most half way between two)
      const at = d.between.map(i => cams[clamp(i, 0, cams.length - 1)]);
      for (let i = 0; i + 1 < at.length; i++) {
        const a = at[i], b = at[i + 1], t = b.x - a.x > 1 ? (cam.x - a.x) / (b.x - a.x) : -1;
        if (t > 0 && t < 1) { const e = Math.sin(Math.PI * t); return [(d.x || 0) * e, (d.y || 0) * e]; }
      }
      return [0, 0];
    }
    const home = cams[clamp(d.stop, 0, cams.length - 1)], others = cams.filter(c => c !== home).map(c => Math.abs(c.x - home.x)).filter(v => v > 1);
    const reach = d.reach || (others.length ? Math.min(...others) : colW / s0), ease = u => Math.sin(clamp(u, -1, 1) * Math.PI / 2);
    return [(d.x || 0) * ease((cam.x - home.x) / reach), (d.y || 0) * ease((cam.y - home.y) / (d.reach || m.view / 2))];
  }
  // A plane of a scene with depths of its own (depth: { factor, stop }, as EMVORI's opening: three planes on one picture's
  // rectangle): it shows as placed with the camera at its stop, and as the camera moves across that stop's framings (its
  // at and looks) it keeps behind by its factor (0.2: a fifth of the way), as x = at + (camera - at) * factor; outside
  // that range it moves no further (so it never strays into a scene beside it). A scene the camera slides through over
  // several stops (through: the last of them, as EMVORI's stops 01 and 02) keeps the one start and spans all their
  // framings. World units across.
  // A plane with an anchor of its own (depth: { factor, anchor }, EMVORI's panorama: its far mountains, its near rocks)
  // shows as placed with the camera on its anchor (world x), and keeps its factor's pace with the camera all the way:
  // x = anchor + (camera - anchor) * factor, never held (the planes beside it, or the strips' rock at their seams, cover
  // where it leaves off).
  // With edge: true the anchor is where the view's left edge is, not its middle (hw: half the view's width, world units),
  // as a package that gives each plane's x as start - camera * factor, the camera at the view's left edge (EMVORI's
  // golden dragon): every screen then sees the planes as placed with its left edge on the anchor.
  function depthShift(d, cams, cam, hw = 0) {
    if (d && cam && Number.isFinite(d.anchor)) return (cam.x - (d.edge ? hw : 0) - d.anchor) * (1 - d.factor);
    if (!d || !cam || !cams.length) return 0;
    const c = cams[clamp(d.stop, 0, cams.length - 1)], last = clamp(Number.isFinite(d.through) ? d.through : d.stop, d.stop, cams.length - 1);
    const xs = cams.slice(clamp(d.stop, 0, cams.length - 1), last + 1).flatMap(k => [k, ...Object.values(k.looks || {})]).map(f => f.x);
    return (clamp(cam.x, Math.min(...xs), Math.max(...xs)) - c.x) * (1 - d.factor);
  }
  // ...but never so far that the plane (p: x, w) no longer fills the view across (vl to vr, world units), when it's wide
  // enough to: past that it keeps with the camera, held at its own edge (EMVORI's far distance and valley behind stop
  // 03's gifts, beyond the opening's rectangle; and with reduced motion, where the planes don't keep behind at all)
  const heldShift = (p, dz, vl, vr) => (p.w >= vr - vl ? clamp(dz, vr - (p.x + p.w), vl - p.x) : dz);
  // a cover rect where its plane has drifted to, for the camera at cam
  const drifted = (r, cams, cam, m, colW, s0) => {
    if (!r.drift && !r.depth) return r;
    const [dx, dy] = driftAt(r.drift, cams, cam, m, colW, s0), hw = colW / (2 * s0 * cam.zoom);
    const dz = !r.depth ? 0 : Number.isFinite(r.depth.anchor) ? depthShift(r.depth, cams, cam, hw) : heldShift(r.plane || r, depthShift(r.depth, cams, cam), cam.x - hw, cam.x + hw);
    return { x: r.x + dx + dz, y: r.y + dy, w: r.w, h: r.h };
  };
  const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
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
      if (!(layer.factor > 0)) out.push(`layers.${depth}.factor must be a number above 0`);
      const ids = new Set();
      (layer.planes || []).forEach((p, i) => {
        const where = `layers.${depth}.planes[${i}]${p.id ? ` (${p.id})` : ''}`;
        if (p.id && ids.has(p.id)) out.push(`${where}: the id is used twice`);
        ids.add(p.id);
        if (p.kind === 'glow') { if (![p.x, p.y, p.size].every(Number.isFinite)) out.push(`${where}: a glow needs x, y and size`); return; }
        if (p.kind === 'flight') { if (!(p.path && p.path.length > 1 && p.sprites && Number.isFinite(p.stop) && p.unit > 0)) out.push(`${where}: a flight needs path, sprites, stop and unit`); return; }
        if (!p.src && p.kind !== 'fill') out.push(`${where}: src is missing`);
        if (![p.x, p.y, p.w, p.h].every(Number.isFinite) || !(p.w > 0) || !(p.h > 0)) out.push(`${where}: x, y, w and h must be numbers, w and h above 0`);
        if (p.depth && Number.isFinite(p.depth.anchor)) { if (!(p.depth.factor > 0)) out.push(`${where}: depth needs a factor above 0`); } else if (p.depth && !(p.depth.factor > 0 && p.depth.factor <= 1 && Number.isFinite(p.depth.stop))) out.push(`${where}: depth needs a factor above 0, at most 1, and a stop`);
        if (p.depth && p.depth.through !== undefined && !(Number.isFinite(p.depth.through) && p.depth.through >= p.depth.stop)) out.push(`${where}: depth.through must be a stop at or after its stop`);
      });
    }
    return out;
  }

  // The camera's stop positions for a column of colW x colH css px: each stop's focus (its at, or the world's middle),
  // held so the view never shows past the world's edges
  function stopCams(m, stops, colW, colH, band) {
    const [W, H] = m.world, s0 = colH / m.view;
    return stops.map(st => {
      // frame: [x, y, w, h], the world the view must stay inside at this stop (a scene of its own): close enough in for
      // it to fill the screen, and held within it
      const [fx, fy, fw, fh] = st.frame || [0, 0, W, H];
      let zoom = Math.max(st.zoom > 0 ? st.zoom : 1, st.frame ? Math.max(colW / (s0 * fw), colH / (s0 * fh)) : 0);
      const at = st.at || [fx + fw / 2, fy + fh / 2];
      // edge: 'left', its at and looks give where the view's left edge is, not its middle (as a picture's own camera,
      // EMVORI's opening: x 220 to 620 of its pixels); held within the frame all the same
      const ex = (z, x) => (st.edge === 'left' ? x + colW / (2 * s0 * z) : x);
      // below: how far (world units) the view may reach under the frame, where the words' dark shade covers the screen
      // and the scene's fill (a plane) carries its picture's dark foot on
      const below = st.below || 0, held = (z, x, y) => {
        const hw = colW / (2 * s0 * z), hh = colH / (2 * s0 * z);
        return { x: fw >= 2 * hw ? clamp(x, fx + hw, fx + fw - hw) : fx + fw / 2, y: fh + below >= 2 * hh ? clamp(y, fy + hh, fy + fh + below - hh) : fy + fh / 2, zoom: z };
      };
      // keep: [x, y, w, h], what must be seen whole in the part of the screen the words leave free (band: [top, bottom]
      // css px, given by the story): the view moved from where it would be no more than needed for that (down into the
      // room below the frame if it must), the camera coming a little closer if the frame allows no room
      if (st.keep && band) {
        const [kx, ky, kw, kh] = st.keep, [bt, bb] = band;
        const place = z => {
          const s = s0 * z, hw = colW / (2 * s), c = held(z, at[0], at[1]);
          let y = c.y;
          const top = (ky - y) * s + colH / 2, foot = (ky + kh - y) * s + colH / 2;
          if (kh * s > bb - bt) y = ky + kh - (bb - colH / 2) / s; // (too tall for the free part: its foot kept clear of the words)
          else if (foot > bb) y += (foot - bb) / s;
          else if (top < bt) y -= (bt - top) / s;
          return { want: y, got: held(z, clamp(c.x, kx + kw - hw, kx + hw), y) };
        };
        let best = place(zoom);
        for (let z = zoom * 1.01; Math.abs(best.got.y - best.want) > 0.5 && z < zoom * 2.5; z *= 1.01) {
          if (kh * s0 * z > bb - bt || kw * s0 * z > colW) break; // (closer would no longer fit)
          best = place(z);
        }
        return best.got;
      }
      // looks: { name: [x, y] or [x, y, zoom] or { fit: [x, y, w, h], max } }, more framings of the same stop (a cue moves
      // the camera there: see cue; fit: as close as that part still fills the screen's width or height, never closer than
      // max nor further than the stop), and then: [x, y], the one the cue raise goes to; at each, as at a stop, every
      // depth shows its pictures exactly as placed
      // sees: [x0, x1], what of the world the view must take in across at its at and its plain looks, where the screen is
      // too narrow to show all it would around them (the camera moved over no more than needed: EMVORI's 03 and 04 keep
      // Narevima's and Tyvu's faces on a phone)
      const sees = (z, x) => { if (!st.sees) return x; const hw = colW / (2 * s0 * z), [a, b] = st.sees; return b - a <= 2 * hw ? clamp(x, b - hw, a + hw) : x; };
      const lookCam = v => {
        if (Array.isArray(v)) { const z = v[2] > 0 ? Math.max(zoom, v[2]) : zoom; return held(z, sees(z, ex(z, v[0])), v[1]); }
        const [x, y, w, h] = v.fit, z = clamp(Math.min(colW / (s0 * w), colH / (s0 * h)), zoom, Math.max(zoom, v.max || zoom));
        return held(z, x + w / 2, y + h / 2);
      };
      const c = held(zoom, sees(zoom, ex(zoom, at[0])), at[1]), looks = { ...(st.looks || {}), ...(st.then ? { raise: st.then } : {}) };
      if (Object.keys(looks).length) c.looks = Object.fromEntries(Object.entries(looks).map(([k, v]) => [k, lookCam(v)]));
      return c;
    });
  }
  // Where a depth's own camera is when the main one is at cam. 'stops' (the default): at every stop each depth shows its
  // pictures exactly as placed, and between two stops the depths drift apart (most half way) by their factor, as if
  // the far ones fell behind and the near ones ran ahead; 'anchor': classic parallax around the manifest's anchor.
  const framings = c => [c, ...Object.values(c.looks || {})]; // (a stop's camera and its other framings)
  // (those the depths meet exactly at: a framing closer in than its stop is passed through on the way, not met)
  const aligned = c => framings(c).filter(f => Math.abs(f.zoom - c.zoom) < 1e-6);
  function depthCam(m, cams, factor, cam) {
    if (factor === 1) return cam;
    if (m.parallax === 'anchor') {
      const [ax, ay] = m.anchor || [m.world[0] / 2, m.world[1] / 2];
      return { x: ax + (cam.x - ax) * factor, y: ay + (cam.y - ay) * factor, zoom: cam.zoom };
    }
    const byX = cams.flatMap(aligned).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < byX.length; i++) {
      const a = byX[i], b = byX[i + 1];
      if (b.x - a.x < 1 || cam.x < a.x || cam.x > b.x) continue;
      const t = (cam.x - a.x) / (b.x - a.x), k = Math.sin(Math.PI * t) / Math.PI * (factor - 1);
      return { x: cam.x + k * (b.x - a.x), y: cam.y + k * (b.y - a.y), zoom: cam.zoom };
    }
    return cam;
  }
  // The world a depth shows (in its own coordinates) with the main camera at cam
  const frame = (m, cams, factor, cam, colW, colH, extra = 1) => {
    const c = depthCam(m, cams, factor, cam), s = (colH / m.view) * cam.zoom * extra;
    return { x: c.x - colW / 2 / s, y: c.y - colH / 2 / s, w: colW / s, h: colH / s };
  };
  // The camera between the stops: by a fraction along the story (u: 0 at the first stop, 1 at the second, ...), or by
  // where it is across (x: for a drag)
  const lerpCam = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, zoom: a.zoom + (b.zoom - a.zoom) * t });
  function camAlong(cams, u) {
    const i = clamp(Math.floor(u), 0, cams.length - 2);
    return cams.length < 2 ? cams[0] : lerpCam(cams[i], cams[i + 1], clamp(u - i, 0, 1));
  }
  function camAtX(cams, x) {
    const byX = cams.slice().sort((a, b) => a.x - b.x);
    if (x <= byX[0].x) return { ...byX[0], x };
    for (let i = 0; i + 1 < byX.length; i++) if (x <= byX[i + 1].x) { const a = byX[i], b = byX[i + 1]; return { ...lerpCam(a, b, b.x > a.x ? (x - a.x) / (b.x - a.x) : 0), x }; }
    return { ...byX[byX.length - 1], x };
  }
  // The planes a depth needs to show around a frame (a margin of a quarter frame, so a move never starts on a blank)
  const planesIn = (layer, r) => (layer.planes || []).filter(p => !p.kind && hit({ x: p.x, y: p.y, w: p.w, h: p.h }, grow(r, r.w / 4)));

  // The pictures to fetch ahead for the first stops, without a page laid out yet (the gate loads these while it waits)
  function pictures(m, stops, upTo = 1) {
    const colW = Math.min(innerWidth || 390, 540), colH = Math.max(560, innerHeight || 800), cams = stopCams(m, stops, colW, colH), urls = new Set();
    for (let i = 0; i <= Math.min(upTo, cams.length - 1); i++) {
      for (const depth of DEPTHS) {
        const layer = m.layers[depth];
        if (layer) for (const p of planesIn(layer, frame(m, cams, layer.factor, cams[i], colW, colH))) urls.add(pictureUrl(p.src));
      }
    }
    return [...urls];
  }

  // Where the screen would show nothing, along the whole way the camera can go: the camera at every stop, every few
  // world units between them, past either end as far as a drag may pull (overscroll, css px, never past the world's
  // edges) and in the opening's zoom.
  // A point is covered when a plane marked cover (all of it opaque, or the [x, y, w, h] part of it that is) of any
  // depth lies under it. Returns the points left bare, with the camera that sees them.
  function gaps(m, stops, colW, colH, { overscroll = 48, opening = 1, band } = {}) {
    const cams = stopCams(m, stops, colW, colH, band), s0 = colH / m.view, byX = cams.slice().sort((a, b) => a.x - b.x);
    const covers = [];
    for (const depth of DEPTHS) {
      const layer = m.layers[depth];
      if (!layer) continue;
      for (const p of layer.planes || []) {
        for (const r of coverRects(p)) covers.push({ depth, factor: layer.factor, r });
      }
    }
    // (between two neighbouring stops the camera may glide; not between two scenes apart from each other, a cut's frame
    // not touching the other's, where it goes through black: EMVORI's golden dragon beside Sister Ama's room)
    const frameOf = c => stops[cams.indexOf(c)] && stops[cams.indexOf(c)].frame, apart = (a, b) => {
      const fa = frameOf(a), fb = frameOf(b), [l, r] = a.x <= b.x ? [fa, fb] : [fb, fa];
      return !!(l && r) && (stops[cams.indexOf(a)].cut || stops[cams.indexOf(b)].cut) && l[0] + l[2] < r[0] - 1e-6;
    };
    const samples = [];
    for (let i = 0; i + 1 < byX.length; i++) if (!apart(byX[i], byX[i + 1])) for (let k = 0; k < 16; k++) samples.push(camAtX(cams, byX[i].x + (byX[i + 1].x - byX[i].x) * k / 16));
    samples.push(...cams.flatMap(framings));
    const first = byX[0], last = byX[byX.length - 1], edge = c => colW / (2 * s0 * c.zoom); // (a drag never pulls the view past the world)
    samples.push({ ...first, x: Math.max(Math.min(first.x, edge(first)), first.x - overscroll / (s0 * first.zoom)) },
      { ...last, x: Math.min(Math.max(last.x, m.world[0] - edge(last)), last.x + overscroll / (s0 * last.zoom)) });
    const out = [], N = 24;
    for (const cam of samples) {
      for (const extra of opening < 1 ? [1, opening] : [1]) {
        let bare = 0;
        for (let gy = 0; gy <= N; gy++) for (let gx = 0; gx <= N; gx++) {
          const sx = (gx / N - 0.5) * colW, sy = (gy / N - 0.5) * colH, s = s0 * cam.zoom * extra;
          const covered = covers.some(c => { const dc = depthCam(m, cams, c.factor, cam); return inRect(drifted(c.r, cams, cam, m, colW, s0), dc.x + sx / s, dc.y + sy / s); });
          if (!covered) bare++;
        }
        if (bare) out.push({ cam, extra, bare: bare / ((N + 1) * (N + 1)) });
      }
    }
    return out;
  }

  // A panorama in a host element (the story's .si-world): opts.onFrame(cam, scale) after every move
  function create(host, manifest, stops, opts = {}) {
    const problems = check(manifest);
    if (problems.length) console.warn('Story panorama manifest:', problems.join('; '));
    const m = manifest, depths = DEPTHS.filter(d => m.layers && m.layers[d]);
    let colW = 0, colH = 0, s0 = 1, dpr = 1, cams = [], cam = null, extra = 1, glideReq = 0, devOn = false, canvas = null, hud = null;
    let zoomReq = 0, zoomTimer = 0;
    let state = 0, lookX = 0, lookY = 0; // the current stop and its bounded pointer parallax
    let lz = 1; // the zoom the planes are laid out at: at rest the camera's own, so no depth is scaled by a transform
    const still = () => (opts.still ? opts.still() : matchMedia('(prefers-reduced-motion: reduce)').matches);
    const layers = depths.map((depth, i) => {
      const el = document.createElement('div');
      el.className = `sp-layer sp-${depth}`;
      el.dataset.depth = depth;
      el.style.zIndex = String(i + 1);
      host.append(el);
      const planes = (m.layers[depth].planes || []).map((def, n) => {
        const box = document.createElement(def.kind === 'glow' ? 'i' : 'div');
        if (def.kind === 'glow') {
          box.className = `si-glow${def.tone ? ` si-${def.tone}` : ''}`;
          box.style.setProperty('--gd', `${def.delay || 0}s`);
          el.append(box);
          return { def, el: box, glow: true };
        }
        // a flight: a bird of its own crossing the scene along a path (see fly), in a box over the part of the scene it
        // crosses; one picture of it shown at a time (its poses), never two
        if (def.kind === 'flight') {
          box.className = 'sp-plane sp-flight';
          box.dataset.id = def.id || `${depth}-${n + 1}`;
          if (Number.isFinite(def.z)) box.style.zIndex = String(def.z);
          const birds = {};
          for (const pose of Object.keys(def.sprites)) {
            const img = document.createElement('img');
            img.alt = ''; img.draggable = false; img.decoding = 'async'; img.className = 'sp-bird'; img.style.display = 'none';
            box.append(img); birds[pose] = img;
          }
          el.append(box);
          return { def, el: box, id: box.dataset.id, flight: true, birds, at: 0, req: 0, loaded: false };
        }
        box.className = def.kind === 'fill' ? 'sp-plane sp-fill' : 'sp-plane si-layer';
        box.dataset.id = def.id || `${depth}-${n + 1}`;
        if (Number.isFinite(def.z)) box.style.zIndex = String(def.z);
        // a fill: no picture, only a colour or gradient (fill, css) where the view may reach past a scene's picture
        if (def.kind === 'fill') { box.style.background = def.fill; el.append(box); return { def, el: box, id: box.dataset.id, solid: true }; }
        if (Number.isFinite(def.fromStop) || Number.isFinite(def.untilStop) || def.beat || def.untilBeat) box.classList.add('sp-state');
        if (def.beat || def.untilBeat) box.classList.add('sp-beat');
        if (def.instant) box.style.transition = 'none'; // a separate scene changes only while the story's veil is black
        else if (def.fade > 0) box.style.transitionDuration = `${def.fade}ms`; // (a slower change of state: the evening coming)
        const img = document.createElement('img');
        img.alt = ''; img.draggable = false; img.decoding = 'async';
        box.append(img);
        el.append(box);
        return { def, el: box, img, id: box.dataset.id, ready: null, failed: false };
      });
      return { depth, factor: m.layers[depth].factor, el, planes };
    });
    // a plane's picture, fetched and decoded once (a promise that never fails: a missing picture is drawn as nothing)
    function load(p) {
      if (p.ready) return p.ready;
      p.ready = new Promise(done => {
        p.img.onload = () => (p.img.decode ? p.img.decode().catch(() => {}) : Promise.resolve()).then(() => { if (devOn) drawDev(); done(true); });
        p.img.onerror = () => { p.failed = true; console.warn(`Story panorama: ${p.def.src} did not load`); done(false); };
        p.img.src = pictureUrl(p.def.src);
      });
      return p.ready;
    }
    // a plane of one state of a scene (fromStop, untilStop) is needed only at those stops (others: never)
    const atStops = (d, ks) => !(Number.isFinite(d.fromStop) || Number.isFinite(d.untilStop)) || !ks
      || ks.some(k => (!Number.isFinite(d.fromStop) || k >= d.fromStop) && (!Number.isFinite(d.untilStop) || k <= d.untilStop));
    // the pictures around these camera positions (at these stops), fetched; a promise for them all decoded, or the wait
    // (DECODE_WAIT)
    function need(list, wait = DECODE_WAIT, ks = null) {
      const jobs = [];
      for (const L of layers) {
        const wanted = new Set(list.flatMap(c => planesIn(m.layers[L.depth], frame(m, cams, L.factor, c, colW, colH))));
        for (const p of L.planes) if (p.img && wanted.has(p.def) && atStops(p.def, ks)) jobs.push(load(p));
      }
      return Promise.race([Promise.all(jobs), new Promise(done => setTimeout(done, wait))]);
    }
    // the stops beside stop i fetched too (the one before and after), and the way there from where the camera is
    function prepare(i, wait) {
      const ks = [i - 1, i, i + 1].filter(k => k >= 0 && k < cams.length), around = ks.flatMap(k => framings(cams[k]));
      need(around, 0, ks);
      for (const p of flights()) if (ks.includes(p.def.stop)) loadBirds(p);
      const to = cams[clamp(i, 0, cams.length - 1)];
      // (a wipe's rock fetched ahead, without touching the rock on screen; an overhead's pictures; a cloud's)
      for (const k of ks) if (stops[k] && stops[k].wipe) new Image().src = pictureUrl(stops[k].wipe.src);
      for (const k of ks) if (stops[k] && stops[k].cloud && k !== i) loadCloud(k); // (a cloud to the stop beside it, ready)
      if (ks.some(k => stops[k] && stops[k].overhead)) loadOver();
      if (ks.some(k => stops[k] && stops[k].sweep)) return Promise.all([need(cam ? [cam, lerpCam(cam, to, 0.5), to] : [to], wait, [state, i]), loadRock(i)]);
      if (stops[i] && stops[i].cloud) return Promise.all([need([to], wait, [state, i]), loadCloud(i)]);
      return need(cam ? [cam, lerpCam(cam, to, 0.5), to] : [to], wait, [state, i]);
    }
    // the pictures of states two stops away or more let go (a phone keeps only what it may show next); fetched again
    // when they're near
    function unloadFar(i) {
      for (const L of layers) for (const p of L.planes) {
        if (!p.img || !p.ready || atStops(p.def, [i - 1, i, i + 1])) continue;
        p.img.onload = p.img.onerror = null; p.img.removeAttribute('src'); p.ready = null;
      }
    }
    // laid out for the column as it is now: the scale, and every plane's place and size in css px, its edges snapped
    // outwards to whole device pixels
    function layout() {
      colW = host.clientWidth || 1; colH = host.clientHeight || 1; dpr = devicePixelRatio || 1;
      s0 = colH / m.view;
      const at = cam && cams.length ? cams.indexOf(cam) : -1;
      cams = stopCams(m, stops, colW, colH, opts.band && opts.band());
      if (cam) cam = at >= 0 ? cams[at] : { ...cam };
      lay(cam ? cam.zoom * extra : 1);
      if (canvas) { canvas.width = Math.round(colW * dpr); canvas.height = Math.round(colH * dpr); }
      drawOver(); // (the overhead fitted to the picture's new size)
    }
    // the planes laid out at zoom z (css px per world unit: s0 * z)
    function lay(z) {
      lz = z;
      const sl = s0 * z, lo = v => Math.floor(v * dpr + 1e-6) / dpr, hi = v => Math.ceil(v * dpr - 1e-6) / dpr;
      for (const L of layers) for (const p of L.planes) {
        const d = p.def;
        if (p.glow) { Object.assign(p.el.style, { left: `${d.x * sl}px`, top: `${d.y * sl}px`, width: `${d.size * sl}px` }); continue; }
        const x0 = lo(d.x * sl), y0 = lo(d.y * sl), x1 = hi((d.x + d.w) * sl), y1 = hi((d.y + d.h) * sl);
        Object.assign(p.el.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
        if (p.flight) { p.sl = sl; p.box = [x0, y0]; for (const [pose, img] of Object.entries(p.birds)) img.style.width = `${d.sprites[pose].size[0] * d.unit * sl}px`; drawBird(p); continue; }
        // clip: [x, y, w, h], the part of the plane shown (world units), cut where a scene of its own lies over it
        if (d.clip) {
          const [cx, cy, cw, ch] = d.clip, t = Math.max(0, cy - d.y) * sl, l = Math.max(0, cx - d.x) * sl;
          const r = Math.max(0, d.x + d.w - (cx + cw)) * sl, b = Math.max(0, d.y + d.h - (cy + ch)) * sl;
          p.el.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px)`;
        }
      }
    }
    // at rest, laid out again at the camera's zoom (a scaled depth would be drawn from a scaled copy, a little soft)
    // (a moment after it stops moving: never while a drag or the story's drift moves it frame by frame)
    let settleTimer = 0;
    function settle() {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { if (!zoomReq && cam && Math.abs(cam.zoom * extra - lz) > 1e-4) { lay(cam.zoom * extra); render(); } }, 150);
    }
    // a plane's own small drift (drift: { x, y, stop, reach }): at its stop none; as the camera moves away it shifts,
    // smoothly, never more than x and y world units (as a view through a window, far behind its frame); not with
    // reduced motion
    const drift = d => (still() ? [0, 0] : driftAt(d, cams, cam, m, colW, s0));
    // ---- a flight (kind 'flight'): a bird crossing its stop's scene along its path (p 0 to 1). The path is in the scene's
    // own pixels (unit: world units a pixel): samples of { p, x, y, w } (the body's place, the picture's width), one pose
    // (a picture of the bird, its size and its body's pivot in its own pixels) up to switchAt, the other after; the box's
    // mask (mask.src, over the whole box) hides it behind what stands in front of it from mask.from on (or until
    // mask.until). It's shown at its stop from the start (show: 'start') or from the cue raise (show: 'raise') or fly (show: 'fly'); flown by the cue fly in ms,
    // gone at its end, or (stay) settled there, where the cue pose shows it in another pose (endPose: the one it ends in
    // when the stop is shown all at once). A sample may carry its own p and pose (a landing: glide, then touchdown).
    const flights = () => layers.flatMap(L => L.planes.filter(p => p.flight));
    // (samples evenly spread, or each at its own p; a sample's pose, when it has one, holds until the next sample's)
    function birdAt(d, t) {
      const path = d.path, n = path.length - 1;
      t = clamp(t, 0, 1);
      let i, f;
      if (Number.isFinite(path[0].p)) {
        i = 0;
        while (i < n - 1 && path[i + 1].p <= t) i++;
        f = clamp((t - path[i].p) / ((path[i + 1].p - path[i].p) || 1), 0, 1);
      } else { const k = t * n; i = Math.min(n - 1, Math.floor(k)); f = k - i; }
      const a = path[i], b = path[i + 1], pose = (f >= 1 && b.pose) || a.pose || (t < d.switchAt ? d.poses[0] : d.poses[1]);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w: a.w + (b.w - a.w) * f, pose };
    }
    function drawBird(p) {
      const d = p.def, sl = p.sl, show = p.visible && (p.at < 1 || d.stay) && p.loaded;
      p.el.classList.toggle('sp-masked', !!d.mask && (!Number.isFinite(d.mask.from) || p.at >= d.mask.from) && (!Number.isFinite(d.mask.until) || p.at < d.mask.until));
      if (!show || !sl) { for (const img of Object.values(p.birds)) img.style.display = 'none'; return; }
      // (the picture's top left: the body's place less its pivot at this size, in css px, less the box's own top left)
      const b = birdAt(d, p.at);
      if (p.at >= 1 && p.pose) b.pose = p.pose; // (settled: the pose a cue gave it)
      const spr = d.sprites[b.pose], k = b.w / spr.size[0], u = d.unit * sl;
      const left = (b.x - spr.pivot[0] * k) * u - p.box[0], top = (b.y - spr.pivot[1] * k) * u - p.box[1];
      for (const [pose, img] of Object.entries(p.birds)) {
        if (pose !== b.pose) { img.style.display = 'none'; continue; } // (one bird: the other pose is never shown with it)
        img.style.display = '';
        img.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
      }
    }
    function loadBirds(p) {
      if (p.loaded || p.loading) return;
      p.loading = Promise.all(Object.entries(p.birds).map(([pose, img]) => new Promise(done => {
        img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
        img.onerror = () => { console.warn(`Story panorama: ${p.def.sprites[pose].src} did not load`); done(false); };
        img.src = pictureUrl(p.def.sprites[pose].src);
      }))).then(() => { p.loaded = true; drawBird(p); });
      // (the mask's address made whole: a url() in a custom property would be read against the stylesheet's folder, and a
      // mask that doesn't load hides everything)
      if (p.def.mask) p.el.style.setProperty('--sp-mask', `url("${new URL(pictureUrl(p.def.mask.src), document.baseURI).href}")`);
    }
    function fly(p) {
      cancelAnimationFrame(p.req);
      if (still()) { p.at = 1; drawBird(p); return Promise.resolve(true); }
      const t0 = performance.now(), ms = p.def.ms || 6000, from = p.at;
      return new Promise(done => {
        const step = now => {
          p.at = from + (1 - from) * Math.min(1, Math.max(0, now - t0) / ms);
          drawBird(p);
          if (p.at < 1) p.req = requestAnimationFrame(step); else done(true);
        };
        p.req = requestAnimationFrame(step);
      });
    }
    // the cues of a stop told a sentence at a time (the story's beats): raise (its second state: the planes marked beat
    // 'raise' in, those marked untilBeat 'raise' out, the camera to the stop's framing raise), look (the camera eased to
    // another of its framings), fly (its flight flown), end (all of it at once: raised if it has a raise, the camera at
    // its last framing, the bird gone)
    const beats = new Set();
    function showStates() {
      for (const L of layers) for (const p of L.planes) {
        const d = p.def;
        if (p.flight) { p.visible = state === d.stop && (d.show === 'start' || beats.has(d.show || 'raise')); p.el.style.opacity = p.visible ? '1' : '0'; drawBird(p); continue; }
        if (!(Number.isFinite(d.fromStop) || Number.isFinite(d.untilStop) || d.beat || d.untilBeat)) continue;
        const on = (!Number.isFinite(d.fromStop) || state >= d.fromStop) && (!Number.isFinite(d.untilStop) || state <= d.untilStop)
          && (!d.beat || beats.has(d.beat)) && (!d.untilBeat || !beats.has(d.untilBeat));
        p.el.style.opacity = on && (!d.after || p.landed || p.el.style.opacity === '1') ? '1' : '0';
      }
      if (stops.some(st => st && st.overhead)) { const o = overOf(); showOver(state === o.stop && beats.has('release'), still()); }
    }
    const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), smooth = t => t * t * (3 - 2 * t);
    // (steady: an even pace, only its first and last fifth setting off and slowing: a long travel past several framings)
    const steady = t => { const r = 0.2, v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) * (1 - t) / (2 * r) : v * (t - r / 2); };
    function cue(name, to, ms, ease) {
      const c = cams[clamp(state, 0, cams.length - 1)], at = k => c && c.looks && c.looks[k];
      if (name === 'raise') { beats.add('raise'); showStates(); return at('raise') ? glide(at('raise'), still() ? 0 : 1100) : Promise.resolve(true); }
      // look: the camera eased to another framing of the stop (to: its name, or none for the stop's own), gently, over ms
      // (ease 'smooth': a slow travel, setting off and arriving more softly still; 'steady': an even pace)
      if (name === 'look') { const t = to ? at(to) : c; return t ? glide(t, still() ? 0 : ms || 2000, ease === 'smooth' ? smooth : ease === 'steady' ? steady : easeInOut) : Promise.resolve(true); }
      // pose: a settled bird of the stop shown in another of its poses (to), in the same place
      if (name === 'pose') { for (const p of flights()) if (p.def.stop === state) { p.pose = to; drawBird(p); } return Promise.resolve(true); }
      if (name === 'fly') { beats.add('fly'); showStates(); const ps = flights().filter(p => p.def.stop === state && p.visible); return Promise.all(ps.map(fly)); }
      // release: the stop's wipe (its rock across the picture), and under it its second state (beat release: the
      // overhead, flown from there; still with reduced motion), then to() (the words)
      if (name === 'release') {
        const i = state;
        return wipe(i, () => { if (state !== i) return; beats.add('release'); showStates(); if (over && over.stop === i) flyOver(still() ? over.d.still : undefined); if (typeof to === 'function') to(); });
      }
      if (name === 'end' && stops[state] && stops[state].overhead) { hideRock(); beats.add('release'); showStates(); flyOver(still() ? over.d.still : 1); return Promise.resolve(true); }
      if (name === 'end') {
        if (at('raise')) { beats.add('raise'); showStates(); }
        const t = to ? at(to) : at('raise');
        if (t) { halt(); place(t); }
        for (const p of flights()) if (p.def.stop === state) { cancelAnimationFrame(p.req); p.at = 1; p.pose = p.def.endPose || null; drawBird(p); }
      }
      return Promise.resolve(true);
    }

    // ---- a sweep (a stop's sweep: { ms, src, size, solid, fill, flip }): the way to that stop from the one before (and back)
    // through one scene, without a cut. The camera slides there over ms (smoothstep) while a near rock (src, size its
    // file's pixels) crosses the picture with it, right to left going on and left to right going back, from just outside
    // the picture to just outside the other side; at least 1.7 times the picture's width and as tall as it. Behind its
    // middle (solid: the share of its width from and to) an opaque backing (fill; flip: the picture mirrored), so nothing shows through its painted
    // edges. Half way, while that middle covers the whole picture, the story changes (onCover: the stop's planes changed
    // at once), so two states of the scene are never seen together. Not with reduced motion (no rock: the change at once).
    let rock = null, sweepReq = 0, sweepId = 0;
    function rockOf(i, key = 'sweep') {
      const sw = stops[i] && stops[i][key];
      if (!sw) return null;
      if (!rock) {
        const box = document.createElement('div'), fill = document.createElement('i'), img = document.createElement('img');
        box.className = 'sp-sweep'; box.setAttribute('aria-hidden', 'true'); box.style.display = 'none';
        fill.className = 'sp-sweep-fill'; img.alt = ''; img.draggable = false; img.decoding = 'async';
        box.append(fill, img); host.append(box);
        rock = { box, fill, img, src: null, ready: null, p: -1, covered: false, x: 0, w: 0 };
      }
      if (rock.src !== sw.src) {
        rock.src = sw.src;
        rock.ready = new Promise(done => {
          rock.img.onload = () => (rock.img.decode ? rock.img.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
          rock.img.onerror = () => { console.warn(`Story panorama: ${sw.src} did not load`); done(false); };
          rock.img.src = pictureUrl(sw.src);
        });
      }
      const [a, b] = solidOf(sw);
      rock.img.style.transform = sw.flip ? 'scaleX(-1)' : '';
      rock.fill.style.cssText = `left:${a * 100}%;right:${(1 - b) * 100}%;background:${sw.fill || 'transparent'}`;
      return rock;
    }
    // (flip: the rock's picture mirrored, its opaque middle with it)
    const solidOf = sw => { const [a, b] = sw.solid || [0, 1]; return sw.flip ? [1 - b, 1 - a] : [a, b]; };
    const loadRock = (i, key) => { const r = rockOf(i, key); return r ? r.ready : Promise.resolve(true); };
    // the rock at p (0: just outside the right edge, 1: just outside the left; dir -1 the other way), in css px
    function drawRock(sw, p, dir) {
      const [fw, fh] = sw.size, k = Math.max(colW * (sw.wide || 1.7) / fw, colH / fh), w = fw * k, h = fh * k, [a, b] = solidOf(sw);
      const x = dir > 0 ? colW + 20 - (colW + w + 40) * p : -w - 20 + (colW + w + 40) * p;
      Object.assign(rock.box.style, { display: p > 0 && p < 1 ? '' : 'none', width: `${w}px`, height: `${h}px`, transform: `translate3d(${x.toFixed(2)}px, ${((colH - h) / 2).toFixed(2)}px, 0)` });
      Object.assign(rock, { p, x, w, covered: x + a * w <= 0 && x + b * w >= colW && h >= colH });
    }
    function sweep(i, to, dir, onCover) {
      cancelAnimationFrame(glideReq); cancelAnimationFrame(sweepReq);
      const id = ++glideId, sid = ++sweepId, sw = stops[i].sweep, r = rockOf(i), from = cam || to, t0 = performance.now(), ms = sw.ms || 6000;
      let changed = false;
      return new Promise(done => {
        const step = now => {
          if (id !== glideId || sid !== sweepId) return done(false);
          const t = clamp((now - t0) / ms, 0, 1), e = smooth(t); // (a frame's time may be a moment before the start)
          cam = t < 1 ? lerpCam(from, to, e) : to;
          if (r) drawRock(sw, e, dir);
          // (the change under the rock: its middle over the whole picture, from half way on; a rock that couldn't be shown
          // still changes it half way)
          if (!changed && e >= 0.5 && (!r || r.covered || !r.img.naturalWidth)) { changed = true; onCover(); }
          render();
          if (t < 1) sweepReq = requestAnimationFrame(step); else { if (!changed) onCover(); if (r) drawRock(sw, 1, dir); settle(); done(true); }
        };
        sweepReq = requestAnimationFrame(step);
      });
    }
    function hideRock() { cancelAnimationFrame(sweepReq); sweepId++; wiping = false; if (rock) { rock.box.style.display = 'none'; rock.p = -1; rock.covered = false; } }
    // ---- a wipe (a stop's wipe: { ms, src, size, solid, fill, wide }): the same near rock crossing the picture from
    // right to left over ms (smoothstep), the camera going on as it was, and the stop's second state (onCover: the
    // overhead, the words) brought in while the rock's opaque middle covers the whole picture (wide: the rock at least
    // that many times the picture's width, so its cover lasts a few frames even on a short crossing). Not with reduced
    // motion: the change at once.
    let wiping = false;
    function wipe(i, onCover) {
      cancelAnimationFrame(sweepReq);
      const sid = ++sweepId, sw = stops[i] && stops[i].wipe, r = sw && rockOf(i, 'wipe'), t0 = performance.now(), ms = (sw && sw.ms) || 2000;
      if (!sw || still()) { onCover(); return Promise.resolve(true); }
      let changed = false;
      wiping = true;
      return new Promise(done => {
        const step = now => {
          if (sid !== sweepId) return done(false);
          const t = clamp((now - t0) / ms, 0, 1), e = smooth(t);
          drawRock(sw, e, 1);
          if (!changed && e >= 0.5 && (r.covered || !r.img.naturalWidth)) { changed = true; onCover(); }
          if (t < 1) sweepReq = requestAnimationFrame(step); else { if (!changed) onCover(); drawRock(sw, 1, 1); wiping = false; done(true); }
        };
        sweepReq = requestAnimationFrame(step);
      });
    }

    // ---- a cloud (a stop's cloud: { src, size, scale, ref, delay, ms, from, to, cover }): the way to that stop from the
    // one before (and back) between two scenes, without a cut and without the camera travelling: a near cloud drifting
    // across the whole picture in a reference picture's own place (ref: [w, h] px, cover-fitted to the picture, centred,
    // as an overhead), its centre from (just outside, where the bird flew to) to (just outside the other side), at one
    // size (scale: the file's pixels, size, in the reference's), after delay, over ms (smoothstep); back the other way.
    // While it covers every pixel of the reference picture (cover: the share of the way, from and to, measured from its
    // file's alpha), and from half way on, the scene changes beneath it (onCover: the camera put at the other stop and
    // its planes changed at once), so the two are never seen together. A cloud that couldn't be shown changes it half way.
    // Not with reduced motion (the change at once: the caller's).
    let cloud = null, cloudReq = 0, cloudId = 0;
    function cloudOf(i) {
      const d = stops[i] && stops[i].cloud;
      if (!d) return null;
      if (!cloud) {
        const box = document.createElement('div'), img = document.createElement('img');
        box.className = 'sp-cloud'; box.setAttribute('aria-hidden', 'true'); box.style.display = 'none';
        img.alt = ''; img.draggable = false; img.decoding = 'async'; box.append(img); host.append(box);
        cloud = { box, img, src: null, ready: null, f: -1, covered: false };
      }
      if (cloud.src !== d.src) {
        cloud.src = d.src;
        cloud.ready = new Promise(done => {
          cloud.img.onload = () => (cloud.img.decode ? cloud.img.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
          cloud.img.onerror = () => { console.warn(`Story panorama: ${d.src} did not load`); done(false); };
          cloud.img.src = pictureUrl(d.src);
        });
      }
      return cloud;
    }
    const loadCloud = i => { const c = cloudOf(i); return c ? c.ready : Promise.resolve(true); };
    // the cloud at f along its way (0: where it sets off going on, 1: where it ends; dir -1 the other way), in css px
    function drawCloud(d, f, dir) {
      const [rw, rh] = d.ref, S = Math.max(colW / rw, colH / rh), ox = (colW - rw * S) / 2, oy = (colH - rh * S) / 2, g = dir > 0 ? f : 1 - f;
      const x = d.from[0] + (d.to[0] - d.from[0]) * g, y = d.from[1] + (d.to[1] - d.from[1]) * g, k = d.scale * S;
      Object.assign(cloud.box.style, { display: f > 0 && f < 1 ? '' : 'none',
        transform: `translate3d(${(ox + x * S - d.size[0] * k / 2).toFixed(2)}px, ${(oy + y * S - d.size[1] * k / 2).toFixed(2)}px, 0) scale(${k.toFixed(5)})` });
      Object.assign(cloud, { f, covered: g >= d.cover[0] && g <= d.cover[1] && !!cloud.img.naturalWidth });
    }
    function cross(i, dir, onCover) {
      cancelAnimationFrame(cloudReq);
      const id = ++cloudId, d = stops[i] && stops[i].cloud, c = cloudOf(i), t0 = performance.now(), delay = d ? d.delay || 0 : 0, ms = d ? d.ms || 5000 : 0;
      if (!d) { onCover(); return Promise.resolve(true); }
      let changed = false;
      return new Promise(done => {
        const step = now => {
          if (id !== cloudId) return done(false);
          const t = clamp((now - t0 - delay) / ms, 0, 1), f = smooth(t);
          drawCloud(d, f, dir);
          if (!changed && f >= 0.5 && (c.covered || !c.img.naturalWidth)) { changed = true; onCover(); }
          if (t < 1) cloudReq = requestAnimationFrame(step); else { if (!changed) onCover(); drawCloud(d, 1, dir); done(true); }
        };
        cloudReq = requestAnimationFrame(step);
      });
    }
    function hideCloud() { cancelAnimationFrame(cloudReq); cloudId++; if (cloud) { cloud.box.style.display = 'none'; cloud.f = -1; cloud.covered = false; } }

    // ---- an overhead (a stop's overhead): the view from straight above, laid over the whole picture (in the picture's
    // own place, not the world's: it doesn't follow the camera), from the beat 'release' of its stop on, a composition
    // in a reference picture (ref: [w, h] px, cover-fitted to the picture, centred): the ground (terrain: from, to its
    // top left, width), mist moving with it and drifting a little (mist, mistDrift), clouds drifting faster across it
    // (clouds, cloudsDrift), each centred at its at, its file's own pixels in the reference's, and the bird above them
    // (hawk: its pivot, place from and to, scale from and to, a small arc and bank), all along p 0 to 1 over ms (linear),
    // held at its end. Its pictures are fetched with its stop's. With reduced motion: still, at p, faded in.
    const SPECS = ['terrain', 'mist', 'clouds', 'hawk'];
    let over = null;
    function overOf() {
      const k = stops.findIndex(st => st && st.overhead);
      if (k < 0) return null;
      if (!over) {
        const d = stops[k].overhead, box = document.createElement('div');
        box.className = 'sp-overhead'; box.setAttribute('aria-hidden', 'true'); box.style.display = 'none';
        const mk = src => { const img = document.createElement('img'); img.alt = ''; img.draggable = false; img.decoding = 'async'; img.dataset.src = src; box.append(img); return img; };
        const parts = { terrain: mk(d.terrain.src), mist: d.mist.map(x => mk(x.src)), clouds: d.clouds.map(x => mk(x.src)), hawk: mk(d.hawk.src) };
        host.append(box);
        over = { stop: k, d, box, parts, p: 0, req: 0, ready: null, shown: false };
      }
      return over;
    }
    function loadOver() {
      const o = overOf();
      if (!o) return Promise.resolve(true);
      if (!o.ready) o.ready = Promise.all([...o.box.querySelectorAll('img')].map(img => new Promise(done => {
        img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
        img.onerror = () => { console.warn(`Story panorama: ${img.dataset.src} did not load`); done(false); };
        img.src = pictureUrl(img.dataset.src);
      }))).then(() => { drawOver(); return true; });
      return o.ready;
    }
    function drawOver() {
      const o = over;
      if (!o || !o.shown) return;
      const d = o.d, p = clamp(o.p, 0, 1), [rw, rh] = d.ref, S = Math.max(colW / rw, colH / rh), ox = (colW - rw * S) / 2, oy = (colH - rh * S) / 2;
      const at = (img, x, y, k, extra = '') => { img.style.transform = `translate3d(${(ox + x * S).toFixed(2)}px, ${(oy + y * S).toFixed(2)}px, 0) scale(${(k * S).toFixed(5)})${extra}`; };
      const lerp = (a, b) => a + (b - a) * p, t = d.terrain, tx = lerp(t.from[0], t.to[0]), ty = lerp(t.from[1], t.to[1]);
      at(o.parts.terrain, tx, ty, t.width / t.size[0]);
      d.mist.forEach((m, n) => at(o.parts.mist[n], m.at[0] + tx + d.mistDrift[0] * p - m.size[0] / 2, m.at[1] + ty + d.mistDrift[1] * p - m.size[1] / 2, 1));
      d.clouds.forEach((c, n) => at(o.parts.clouds[n], c.at[0] + d.cloudsDrift[0] * p - c.size[0] / 2, c.at[1] + d.cloudsDrift[1] * p - c.size[1] / 2, 1));
      const h = d.hawk, x = lerp(h.from[0], h.to[0]) + h.arc[0] * Math.sin(p * Math.PI), y = lerp(h.from[1], h.to[1]) + h.arc[1] * Math.sin(2 * p * Math.PI);
      const k = lerp(h.scale[0], h.scale[1]), angle = h.angle + h.bank * Math.sin(p * Math.PI);
      // (turned about its pivot; the reference's angle counts anticlockwise, css's clockwise)
      // (the bird keeps to the reference's height: in a picture much wider than it, cut at top and bottom, it flies
      // a little smaller, so it stays whole in view and clear of the title over the picture's top)
      const Sh = colH / rh, oxh = (colW - rw * Sh) / 2, oyh = (colH - rh * Sh) / 2;
      o.parts.hawk.style.transform = `translate3d(${(oxh + x * Sh).toFixed(2)}px, ${(oyh + y * Sh).toFixed(2)}px, 0) scale(${(k * Sh).toFixed(5)})` +
        ` rotate(${(-angle).toFixed(3)}deg) translate(${-h.pivot[0]}px, ${-h.pivot[1]}px)`;
    }
    // shown or not (its stop, from its beat release), and flown from where it is to the end over what's left of ms
    function showOver(on, fade) {
      const o = overOf();
      if (!o) return;
      if (!on) { cancelAnimationFrame(o.req); o.p = 0; }
      if (on === o.shown) return;
      o.shown = on;
      o.box.style.transition = on && fade ? 'opacity 700ms ease' : '';
      if (on) { o.box.style.display = ''; if (fade) { o.box.style.opacity = '0'; o.box.getBoundingClientRect(); } o.box.style.opacity = '1'; drawOver(); }
      else { o.box.style.display = 'none'; o.box.style.opacity = '1'; }
    }
    function flyOver(at) {
      const o = overOf();
      if (!o) return Promise.resolve(true);
      cancelAnimationFrame(o.req);
      if (Number.isFinite(at)) { o.p = clamp(at, 0, 1); drawOver(); return Promise.resolve(true); }
      const t0 = performance.now(), from = o.p, ms = (o.d.ms || 6000) * (1 - from);
      return new Promise(done => {
        const step = now => {
          o.p = from + (1 - from) * clamp((now - t0) / (ms || 1), 0, 1); drawOver();
          if (o.p < 1 && o.shown) o.req = requestAnimationFrame(step); else done(true);
        };
        o.req = requestAnimationFrame(step);
      });
    }

    // the camera drawn: each depth moved (and zoomed) by one transform
    function render() {
      if (!cam) return;
      const z = cam.zoom * extra, s = s0 * z, k = z / lz;
      for (const L of layers) {
        const c = depthCam(m, cams, L.factor, cam);
        let tx = colW / 2 - c.x * s, ty = colH / 2 - c.y * s;
        if (Math.abs(k - 1) < 1e-6) { tx = Math.round(tx * dpr) / dpr; ty = Math.round(ty * dpr) / dpr; } // (at rest on whole device pixels: no shimmer)
        L.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)${Math.abs(k - 1) < 1e-6 ? '' : ` scale(${k})`}`;
        // only the planes in or near the view are drawn at all (a phone keeps nothing in memory for the others); the
        // rest wait, hidden, until the camera comes near
        const near = grow({ x: c.x - colW / 2 / s, y: c.y - colH / 2 / s, w: colW / s, h: colH / s }, colW / s / 2);
        for (const p of L.planes) {
          if (p.glow) continue;
          const on = hit({ x: p.def.x - 8, y: p.def.y - 8, w: p.def.w + 16, h: p.def.h + 16 }, near);
          if (on !== p.shown) { p.shown = on; p.el.style.display = on ? '' : 'none'; }
          if ((p.def.drift || p.def.look || p.def.depth || p.def.hold) && on) {
            const [dx, dy] = drift(p.def.drift), l = p.def.look, active = l && l.stop === state && !still();
            // (a scene's own depth: not with reduced motion, where its planes move as one picture; held so it fills the view)
            // (hold: a plane that keeps with the camera rather than show its own edge, as a scene's foreground beside the next)
            const anchored = p.def.depth && Number.isFinite(p.def.depth.anchor);
            const dz = anchored ? (still() ? 0 : depthShift(p.def.depth, cams, cam, colW / 2 / s))
              : p.def.depth || p.def.hold ? heldShift(p.def, p.def.depth && !still() ? depthShift(p.def.depth, cams, cam) : 0, c.x - colW / 2 / s, c.x + colW / 2 / s) : 0;
            p.el.style.translate = `${(dx + dz + (active ? lookX * l.x : 0)) * s0 * lz}px ${(dy + (active ? lookY * l.y : 0)) * s0 * lz}px`;
          }
        }
      }
      host.style.setProperty('--si-x', cam.x.toFixed(1));
      if (opts.onFrame) opts.onFrame(cam, s0 * cam.zoom * extra);
      if (devOn) drawDev();
    }
    function place(c) { cam = c; cancelAnimationFrame(glideReq); render(); if (!zoomReq) settle(); }
    function look(x = 0, y = 0) {
      const active = !still() && layers.some(L => L.planes.some(p => p.def.look && p.def.look.stop === state));
      const nx = active ? clamp(x, -1, 1) : 0, ny = active ? clamp(y, -1, 1) : 0;
      if (nx === lookX && ny === lookY) return;
      lookX = nx; lookY = ny; render();
    }
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => look());
    // a glide from where the camera is to c in ms, slowing as it lands; resolves true when there, false if another move
    // took over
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
          if (t < 1) glideReq = requestAnimationFrame(step); else { if (!zoomReq) settle(); done(true); }
        };
        glideReq = requestAnimationFrame(step);
      });
    }
    const halt = () => { glideId++; cancelAnimationFrame(glideReq); hideRock(); hideCloud(); };
    // the opening's zoom: from z down to the camera's own over ms, after delay (0 ms: at once); not with reduced motion
    function openingZoom(z, ms = 0, delay = 0) {
      cancelAnimationFrame(zoomReq); clearTimeout(zoomTimer); zoomReq = 0;
      extra = z;
      render();
      if (z === 1) { settle(); return; }
      const ease = t => 1 - Math.pow(1 - t, 2.4);
      zoomReq = -1; // (busy: the planes stay laid out as they are until it ends)
      zoomTimer = setTimeout(() => {
        const t0 = performance.now();
        const step = now => {
          const t = Math.min(1, Math.max(0, now - t0) / ms);
          extra = z + (1 - z) * ease(t); render();
          if (t < 1) zoomReq = requestAnimationFrame(step); else { zoomReq = 0; settle(); }
        };
        zoomReq = requestAnimationFrame(step);
      }, delay);
    }

    // ---- the development view: every plane's edges (by depth) with its magnification over its file's pixels, where
    // planes overlap, the camera's frame at every stop, the world's edge, and where the screen shows nothing now; a
    // panel with the numbers. On a canvas over the pictures, drawn as the camera moves.
    const overlapsOf = L => {
      const out = [], ps = L.planes.filter(p => p.img);
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i].def, b = ps[j].def;
        if (hit(a, b)) out.push(meet(a, b));
      }
      return out;
    };
    const magOf = p => {
      if (!p.img || !p.img.naturalWidth) return null;
      const s = s0 * cam.zoom * extra * dpr;
      return Math.max(p.def.w * s / p.img.naturalWidth, p.def.h * s / p.img.naturalHeight);
    };
    let pathGaps = null;
    function drawDev() {
      if (!canvas || !cam) return;
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, colW, colH);
      g.font = '600 10px ui-monospace, Menlo, monospace'; g.textBaseline = 'top';
      const toScreen = (L, r) => { const c = depthCam(m, cams, L.factor, cam), s = s0 * cam.zoom * extra; return { x: colW / 2 + (r.x - c.x) * s, y: colH / 2 + (r.y - c.y) * s, w: r.w * s, h: r.h * s }; };
      const label = (text, x, y, color) => { const w = g.measureText(text).width + 6; g.fillStyle = '#000b'; g.fillRect(x, y, w, 13); g.fillStyle = color; g.fillText(text, x + 3, y + 1.5); };
      const rows = [];
      for (const L of layers) {
        const color = DEV_COLORS[L.depth];
        g.save(); g.fillStyle = `${color}33`;
        for (const o of overlapsOf(L)) { const r = toScreen(L, o); g.fillRect(r.x, r.y, r.w, r.h); g.strokeStyle = `${color}aa`; g.setLineDash([2, 3]); g.strokeRect(r.x, r.y, r.w, r.h); }
        g.restore();
        for (const p of L.planes) {
          if (!p.img) continue;
          const r = toScreen(L, p.def), seen = r.x < colW && r.x + r.w > 0 && r.y < colH && r.y + r.h > 0;
          g.strokeStyle = color; g.lineWidth = p.def.cover ? 2 : 1; g.setLineDash(p.def.cover ? [] : [6, 4]);
          g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
          if (!seen) continue;
          const mag = magOf(p), text = p.failed ? `${p.id}: missing` : mag ? `${p.id} ${p.img.naturalWidth}×${p.img.naturalHeight} ${mag.toFixed(2)}×` : `${p.id} (not loaded)`;
          const mc = p.failed || (mag && mag > 1.5) ? '#ff6b5e' : mag && mag > 1.05 ? '#ffb347' : '#7dff9a';
          label(text, clamp(r.x + 4, 2, colW - 150), clamp(r.y + 4, 2, colH - 16), mc);
          rows.push([L.depth, p.id, p.img.naturalWidth ? `${p.img.naturalWidth}×${p.img.naturalHeight}` : '—', mag ? `${mag.toFixed(2)}×` : '—']);
        }
      }
      g.setLineDash([]);
      const main = layers.find(L => L.depth === 'main') || layers[0];
      g.strokeStyle = '#ffffffcc'; g.lineWidth = 1.5;
      const wr = toScreen(main, { x: 0, y: 0, w: m.world[0], h: m.world[1] }); g.strokeRect(wr.x, wr.y, wr.w, wr.h);
      cams.forEach((c, i) => {
        const hw = colW / (2 * s0 * c.zoom), hh = colH / (2 * s0 * c.zoom), r = toScreen(main, { x: c.x - hw, y: c.y - hh, w: 2 * hw, h: 2 * hh });
        g.setLineDash([10, 6]); g.strokeStyle = '#ffffff'; g.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); g.setLineDash([]);
        label(`stop ${i + 1}`, clamp(r.x + 6, 2, colW - 60), clamp(r.y + r.h - 20, 2, colH - 16), '#ffffff');
      });
      // where the screen shows nothing at this moment
      const covers = layers.flatMap(L => L.planes.filter(p => !p.glow).flatMap(p => coverRects(p.def).map(r => ({ L, r }))));
      g.fillStyle = '#ff2d2d66';
      const N = 32;
      for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
        const sx = (gx + 0.5) * colW / N, sy = (gy + 0.5) * colH / N, s = s0 * cam.zoom * extra;
        const ok = covers.some(({ L, r }) => { const c = depthCam(m, cams, L.factor, cam); return inRect(still() ? r : drifted(r, cams, cam, m, colW, s0), c.x + (sx - colW / 2) / s, c.y + (sy - colH / 2) / s); });
        if (!ok) g.fillRect(gx * colW / N, gy * colH / N, colW / N, colH / N);
      }
      if (!pathGaps) pathGaps = gaps(m, stops, colW, colH, { overscroll: opts.overscroll, opening: opts.openingZoom, band: opts.band && opts.band() });
      const worst = pathGaps.reduce((a, b) => (b.bare > (a ? a.bare : 0) ? b : a), null);
      hud.textContent = [
        `STORY PANORAMA · dev`,
        `column ${colW}×${colH} css px · dpr ${dpr}`,
        `camera x ${cam.x.toFixed(0)} y ${cam.y.toFixed(0)} · zoom ${(cam.zoom * extra).toFixed(3)} · ${(s0 * cam.zoom * extra).toFixed(3)} css px per unit`,
        `world ${m.world[0]}×${m.world[1]} · view ${m.view} · parallax ${m.parallax || 'stops'}`,
        `depths: ${layers.map(L => `${L.depth} ×${L.factor}`).join(' · ')}`,
        pathGaps.length ? `GAPS on the way: ${pathGaps.length} camera positions, worst ${(worst.bare * 100).toFixed(1)}% bare at x ${worst.cam.x.toFixed(0)}` : 'gaps on the way: none',
        '',
        'in view (depth · plane · file px · magnification):',
        ...rows.map(r => r.join(' · ')),
      ].join('\n');
    }
    function dev(on) {
      devOn = !!on;
      if (devOn && !canvas) {
        canvas = document.createElement('canvas'); canvas.className = 'sp-dev';
        hud = document.createElement('pre'); hud.className = 'sp-hud';
        host.parentElement.append(canvas, hud);
        canvas.width = Math.round(colW * dpr); canvas.height = Math.round(colH * dpr);
      }
      if (canvas) { canvas.hidden = hud.hidden = !devOn; }
      host.parentElement.classList.toggle('sp-dev-on', devOn);
      pathGaps = null;
      render();
    }

    layout();
    if (opts.dev) dev(true);
    const api = {
      get camera() { return cam; },
      get scale() { return s0 * (cam ? cam.zoom : 1) * extra; },
      get count() { return cams.length; },
      stop: i => cams[clamp(i, 0, cams.length - 1)],
      along: u => camAlong(cams, u),
      atX: x => camAtX(cams, x),
      // how far across the camera may go at this zoom without the view passing the world's edges
      range(zoom = 1) { const hw = colW / (2 * s0 * zoom); return m.world[0] >= 2 * hw ? [hw, m.world[0] - hw] : [m.world[0] / 2, m.world[0] / 2]; },
      relayout() { layout(); pathGaps = null; render(); },
      // the story at stop i: the planes of a state (fromStop, untilStop) fade in or out (at once with reduced motion;
      // the camera doesn't move for it)
      // (landed: the camera is at stop i, still; a plane marked after shows only then, and stays while the story is on)
      state(i, landed) {
        if (i !== state) { if (wiping) hideRock(); beats.clear(); for (const p of flights()) { cancelAnimationFrame(p.req); p.at = 0; p.pose = null; } } // (another stop: its beats told again)
        state = i;
        look();
        for (const L of layers) for (const p of L.planes) p.landed = landed;
        for (const p of flights()) if (Math.abs(p.def.stop - i) <= 1) loadBirds(p);
        unloadFar(i);
        showStates();
      },
      cue,
      // a flight's progress now (0 to 1), by its id
      // (for checking a flight: its bird held at p, its mask on as it would be there)
      flightAt(id, at) { const p = flights().find(f => f.id === id); if (!p) return; cancelAnimationFrame(p.req); p.at = clamp(at, 0, 1); p.visible = true; p.el.style.opacity = '1'; drawBird(p); },
      flight: id => { const p = flights().find(f => f.id === id); return p ? { at: p.at, visible: !!p.visible, pose: Object.keys(p.birds).find(k => p.birds[k].style.display !== 'none') || null, masked: p.el.classList.contains('sp-masked') } : null; },
      // the pictures let go (once the story is over): fetched again if it's shown again
      release() { for (const L of layers) for (const p of L.planes) if (p.img) { p.img.onload = p.img.onerror = null; p.img.removeAttribute('src'); p.ready = null; } },
      place, glide, halt, prepare, openingZoom, dev, look,
      // the way between stop i and the stop before it through one scene (stop i's sweep; dir 1 on, -1 back), the camera
      // to c, the story changed under the rock by onCover; resolves true when there, false if another move took over
      sweep: (i, c, dir, onCover) => sweep(i, c || cams[clamp(i, 0, cams.length - 1)], dir, onCover),
      // the sweep's rock now (for checking: where it is, how wide, whether its opaque middle covers the whole picture)
      get rock() { return rock ? { p: rock.p, x: rock.x, w: rock.w, covered: rock.covered, shown: rock.box.style.display !== 'none', loaded: !!rock.img.naturalWidth } : null; },
      // the rock held at p, as a sweep would show it (for checking)
      rockAt(i, p, dir = 1, key = 'sweep') { const r = rockOf(i, key); if (r) drawRock(stops[i][key], p, dir); },
      // the way between stop i and the stop before it through a cloud (stop i's cloud; dir 1 on, -1 back), the scene
      // changed under it by onCover; resolves true once it's gone, false if another move took over
      cross: (i, dir, onCover) => cross(i, dir, onCover),
      // the cloud now (for checking: where along its way, whether it covers the whole picture), and held at f
      get cloud() { if (!cloud) return null; const r = cloud.box.getBoundingClientRect(); return { f: cloud.f, covered: cloud.covered, shown: cloud.box.style.display !== 'none', loaded: !!cloud.img.naturalWidth, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; },
      cloudAt(i, f, dir = 1) { const c = cloudOf(i); if (c) drawCloud(stops[i].cloud, f, dir); },
      // the overhead now (for checking), and held at p
      get overhead() { const o = over; if (!o) return null; const b = o.parts.hawk.getBoundingClientRect(), t = o.parts.terrain.getBoundingClientRect();
        return { p: o.p, shown: o.shown && o.box.style.display !== 'none', loaded: [...o.box.querySelectorAll('img')].every(i => i.naturalWidth > 0),
          hawk: { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height }, terrain: { left: t.left, top: t.top, right: t.right, bottom: t.bottom } }; },
      overheadAt(p) { const o = overOf(); if (o) { showOver(true); flyOver(p); } },
      get devOn() { return devOn; },
      gaps: () => gaps(m, stops, colW, colH, { overscroll: opts.overscroll, opening: opts.openingZoom, band: opts.band && opts.band() }),
      // the planes (ids) a stop shows, in every depth
      needed: i => layers.flatMap(L => { const ps = planesIn(m.layers[L.depth], frame(m, cams, L.factor, cams[clamp(i, 0, cams.length - 1)], colW, colH)); return L.planes.filter(p => p.img && ps.includes(p.def) && atStops(p.def, [i])).map(p => p.id); }),
      planes: () => layers.flatMap(L => L.planes.filter(p => p.img).map(p => ({ depth: L.depth, id: p.id, src: p.def.src, loaded: !!(p.img.complete && p.img.naturalWidth), file: [p.img.naturalWidth, p.img.naturalHeight], magnification: cam && p.img.naturalWidth ? magOf(p) : null }))),
    };
    api.state(0);
    return api;
  }
  return { create, check, pictures, gaps, pictureUrl, DEPTHS };
})();
