'use strict';
// Draws the map in the classic fake-3D style: floors are painted bottom-up, and
// every floor above the camera floor is shifted one tile up-left on screen
// (floors below: down-right), so upper floors and roofs appear to have height.

// Trees and grass that sway in the wind.
const SWAYING = new Set(['tree', 'pine', 'palm', 'snow_pine', 'jungle_tree', 'dead_tree', 'ancient_tree', 'tallgrass', 'reeds', 'fern', 'flowers', 'bush']);
// What grows (its pictures take the ground's colour grading too, once: see Render.gradeOnce), so trees, bushes and
// grass keep the same relation to the grass they stand in as before the grading
const GROWING = new Set([...SWAYING, 'cactus', 'crops', 'mushrooms', 'stump', 'log', 'dry_bush', 'lilypad', 'leaves', 'grass_tuft']);
const LIQUID = new Set(['water', 'sewer_water', 'lava']); // grounds a wall can stand in
const EDGE_NEIGHBOURS = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0], [16, 1, -1], [32, 1, 1], [64, -1, 1], [128, -1, -1]]; // see Sprites.edge
const EAVE_NEIGHBOURS = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]]; // n e s w ne se sw nw (see Sprites.roofEave)
const BRIDGE_GROUNDS = new Set(['bridge_ns', 'bridge_ew', 'sewer_bridge_ns', 'sewer_bridge_ew']);
const CROWN_SHADOW = new Set(['tree', 'pine', 'ancient_tree', 'jungle_tree', 'snow_pine', 'palm']); // (trees whose crown shades the ground)
const SEE_THROUGH = new Set(['ramp_top', 'steps_top']); // grounds that draw nothing over what's below them
const FRINGE_WALL_END = TILE - 6; // (where a thin wall's face begins on a tile it doesn't go on from: its thickness short of the tile's end, as in sprites.js)
// Streets with a stone kerb where they meet these grounds (the kerb picture: Sprites.kerbEdge)
const KERBED = { cobble: new Set(['grass', 'jungle']) };
const KERB_PATHS = new Set(['gravel']); // (paths that open onto a street through its kerb, the kerb curving in)
const KERB_ON = new Set(Object.values(KERBED).flatMap(s => [...s])); // (the grounds a kerb lies on)
const BORDER_DIRS = [['ne', 1, -1, 'n', 'e'], ['se', 1, 1, 's', 'e'], ['sw', -1, 1, 's', 'w'], ['nw', -1, -1, 'n', 'w']];

const STANDING = new WeakMap(); // tile -> whether something stands on it filling it (for the grass round things' feet)
// how far (in tiles) a floor mosaic reaches from its centre tile (THINGS mosaic), so the ground around it knows to draw it
const MOSAIC_REACH = Math.max(0, ...Object.values(THINGS).map(d => Math.ceil((d.mosaic || 0) / 2)));
const NEAR = Math.max(1, MOSAIC_REACH), NEAR_CORNERS = [[-NEAR, -NEAR], [NEAR, -NEAR], [-NEAR, NEAR], [NEAR, NEAR], [0, 0]]; // (what a changed tile reaches)
// Roofs that stand up over their building (Sprites.raisedRoof) instead of lying flat as the floor above it: the roof over
// each of these tiles (x, y, z), a rectangle of one roof. Only where a pitched roof belongs: Oakvale's houses, shops,
// barn, mill, inn, academy and temple (the gatehouses on the wall have battlements instead). Worked out once per version
// of the map: each roof's bounds, and which tiles are under one.
const RAISED_ROOFS = [
  [137, 127, 9], [145, 127, 9],                  // the smithy, Hide and Iron
  [114, 126, 9], [114, 112, 9], [106, 112, 9],   // the bakery, the fisher's hut, Bell Cottage
  [142, 116, 9], [147, 116, 9], [106, 126, 9],   // Pip's Provisions, the Watch House, Moonpetal Magic
  [122, 138, 9], [114, 141, 9], [120, 155, 9],   // the depot, the water mill, the cottage south of the wall
  [110, 132, 10], [109, 103, 10],                // the hay barn, the Sleepy Boar
  [136, 137, 10], [137, 103, 9, 134, 100, 141, 108, 104], // the academy, the church (its tower rising through its south end)
];
function raisedRoofs(map) {
  if (map.raised && map.raised.version === map.version) return map.raised;
  const list = [], tiles = new Map();
  for (const [sx, sy, z, ...bounds] of RAISED_ROOFS) {
    const t = map.get(sx, sy, z), id = t && t.ground;
    if (!id || !THINGS[id] || !THINGS[id].roof) continue;
    const cells = [], seen = new Set([`${sx},${sy}`]), todo = [[sx, sy]];
    while (todo.length) {
      const [x, y] = todo.pop();
      cells.push([x, y]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`, n = map.get(x + dx, y + dy, z);
        if (!seen.has(k) && n && n.ground === id) { seen.add(k); todo.push([x + dx, y + dy]); }
      }
    }
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]);
    const r = { id, z, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
    r.drawY = r.y1;
    if (bounds.length >= 4) [r.x0, r.y0, r.x1, r.y1, r.drawY = r.y1] = bounds; // (a roof with something rising through it: its own bounds given, and the row
    // after which it's drawn: before what rises through it, so that stands over it)
    else if (cells.length !== (r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1)) continue; // (otherwise only a rectangle stands up)
    r.holes = []; // (tiles in its bounds that aren't its roof: what rises through it)
    const own = new Set(cells.map(([x, y]) => `${x},${y}`));
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (!own.has(`${x},${y}`) && map.get(x, y, z)) r.holes.push([x, y]);
    list.push(r);
    for (const [x, y] of cells) tiles.set((z * map.height + y) * map.width + x, r);
  }
  map.raised = { version: map.version, list, tiles };
  return map.raised;
}
// How many tiles past the view's right and bottom edges things on floor z can still reach into it (THINGS reach), worked
// out once per map (what reaches so far is built, not dropped: it doesn't come and go)
function floorReach(map, z) {
  if (!map.reach) {
    const most = {};
    for (let k = 0; k < map.depth; k++) {
      let r = 0;
      for (const t of map.floors[k] || []) if (t) for (const id of t.items) { const d = THINGS[id]; if (d && d.reach > r) r = d.reach; }
      most[k] = r;
    }
    map.reach = { most };
  }
  return map.reach.most[z] || 0;
}
// The ambient occlusion mask of one tile (see Render.aoMask): the thin walls round it, 0 if none or not indoors
const aoWall = (map, x, y, z) => { const t = map.get(x, y, z); if (!t || !t.items.length) return 0; for (const id of t.items) { const d = THINGS[id]; if (d && d.wall === 'thin' && !d.roof) return 1; } return 0; };
function aoMaskAt(map, x, y, z) {
  const t = map.get(x, y, z), over = map.floors[z + 1];
  if (!t || !t.ground || !over || !over[y * map.width + x] || THINGS[t.ground].roof || THINGS[t.ground].block || aoWall(map, x, y, z)) return 0;
  const w = (dx, dy) => aoWall(map, x + dx, y + dy, z);
  return w(0, -1) | (w(-1, 0) << 1) | (w(0, 1) << 2) | (w(1, 0) << 3) | (w(-1, -1) << 4) | (w(1, -1) << 5) | (w(-1, 1) << 6) | (w(1, 1) << 7);
}
// The raised roof over tile (x, y, z), if any
const raisedAt = (map, x, y, z) => (x < 0 || y < 0 || x >= map.width || y >= map.height ? null : raisedRoofs(map).tiles.get((z * map.height + y) * map.width + x) || null);

const Render = {
  // Draw an upright picture (a creature, drawn at px, py) leaning into the walls' slant from its feet: every pixel
  // as far left as it stands above the feet, so its height runs up-left as a wall's does (32 up, 32 left).
  CREATURE_LEAN: 0, // creatures are built in 3D now (Sprites' dolls): they stand upright, as in the world they would
  // It has some depth too: a darker copy of it a few pixels behind (north of) it, which shows along its top and
  // its east side, as a block's top and east face do.
  CREATURE_DEPTH: 0, // (a darker copy behind a flat picture, for depth; not needed for dolls)
  slanted(g, img, px, py, draw) {
    const foot = py + Sprites.h(img) - 2;
    g.save();
    g.transform(1, 0, Render.CREATURE_LEAN, 1, -foot * Render.CREATURE_LEAN, 0); // x' = x + lean * (y - foot)
    if (Render.CREATURE_DEPTH) {
      const back = Render.shadeOf(img), a = g.globalAlpha;
      for (let d = Render.CREATURE_DEPTH; d >= 1; d--) g.drawImage(back, px + d * 0.8, py - d * 0.6, Sprites.w(img), Sprites.h(img)); // its shaded east side and top, behind it
      g.globalAlpha = a;
    }
    draw();
    g.restore();
  },
  // The ambient occlusion indoors (see the ground's pass): for tile (x, y) of floor z, which walls round it shade it (a
  // mask for Sprites.ambientShadow, 0 for none). Indoors: a floor above the tile. Only thin walls, a building's (a block
  // of rock or brickwork casts its own shadow, and two would darken twice). Worked out once and kept, so no frame works
  // it out again.
  // (worked out a block of 8 x 8 tiles at a time, as they're first needed: never the whole floor in one frame)
  aoMask(map, x, y, z) {
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return 0;
    // (kept with the map: a tile changed is put right through map.dirty, aoChanged below, so nothing else ever throws
    // them away; at most one byte a tile per floor seen, 64 KB a floor, and one bit-block per 8 x 8 tiles)
    const keep = map.aoMasks || (map.aoMasks = {});
    let k = keep[z];
    if (!k) k = keep[z] = { masks: new Uint8Array(map.width * map.height), done: new Uint8Array(Math.ceil(map.width / 8) * Math.ceil(map.height / 8)) };
    const cols = Math.ceil(map.width / 8), b = (y >> 3) * cols + (x >> 3);
    if (!k.done[b]) {
      k.done[b] = 1;
      const bx = (x >> 3) << 3, by = (y >> 3) << 3;
      for (let ty = by; ty < Math.min(by + 8, map.height); ty++) for (let tx = bx; tx < Math.min(bx + 8, map.width); tx++) k.masks[ty * map.width + tx] = aoMaskAt(map, tx, ty, z);
    }
    return k.masks[y * map.width + x];
  },
  // A tile changed (its things: a door, a wall): the masks round it worked out again (see ground: map.dirty)
  aoChanged(map, x, y, z) {
    for (const dz of [z, z - 1]) { // (a floor above a tile makes it indoors: the floor below too)
      const k = map.aoMasks && map.aoMasks[dz];
      if (!k) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const tx = x + dx, ty = y + dy;
        if (tx >= 0 && ty >= 0 && tx < map.width && ty < map.height && k.done[(ty >> 3) * Math.ceil(map.width / 8) + (tx >> 3)]) k.masks[ty * map.width + tx] = aoMaskAt(map, tx, ty, dz);
      }
    }
  },
  // ---- the colour grading of the ground (phase 3: docs/perf/results.md) -----------------------------------------
  // The world's palette, baked into the ground once as a chunk is kept (gradeChunk), never a frame: the colours a little
  // calmer (a grey in 'saturation'), the deepest shadows a touch cooler (a cool dark in 'lighten': only what is darker
  // than it takes some of its blue, so shadows lean blue-grey and never crush to black) and the brightest light a touch
  // warmer (a warm white in 'darken': only the blue of what's brighter is held back). Where the chunk has no ground (an
  // upper floor's holes) it stays clear. Each kind of place adds its own mood on top (Fx: MOOD).
  GRADE: { desat: 0.12, shadow: 'rgb(24,30,46)', shadowA: 0.45, light: 'rgb(255,248,234)', lightA: 0.4 },
  gradeFills(g, x, y, w, h, k = 1) { // (k: how much of it; a plant takes half, see gradeOnce)
    const G = Render.GRADE;
    g.globalCompositeOperation = 'saturation'; g.globalAlpha = G.desat * k; g.fillStyle = '#808080'; g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'lighten'; g.globalAlpha = G.shadowA * k; g.fillStyle = G.shadow; g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'darken'; g.globalAlpha = G.lightA * k; g.fillStyle = G.light; g.fillRect(x, y, w, h);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
  gradeChunk(cv, much = 1) {
    const w = cv.width, h = cv.height, keep = Render.gradeKeep || (Render.gradeKeep = document.createElement('canvas'));
    if (keep.width < w || keep.height < h) { keep.width = Math.max(keep.width, w); keep.height = Math.max(keep.height, h); }
    const k = keep.getContext('2d'), g = cv.getContext('2d');
    k.clearRect(0, 0, w, h); k.drawImage(cv, 0, 0); // (its shape, to cut the grading back to it)
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    Render.gradeFills(g, 0, 0, w, h, much);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0, w, h, 0, 0, w, h);
    g.restore();
  },
  gradeRect(g, x, y, w, h) { g.save(); Render.gradeFills(g, x, y, w, h); g.restore(); },
  // A picture of what grows graded as the ground is, at half strength (its leaves are darker than the grass, and the
  // cooler shade lifts dark greens most: at full strength a tree came out duller than the grass round it), once, in place (a kept picture of a plant is drawn only over the
  // ground, never into it: the ground's chunks are graded on their own, so nothing is graded twice); and a graded copy
  // of a picture also drawn into the ground (the grass's blades: in the chunks round a mountain top's rim, and over
  // things' feet each frame), kept beside it.
  graded: new WeakSet(),
  gradeOnce(img) {
    if (!img || !img.getContext || Render.graded.has(img)) return img;
    Render.graded.add(img); Render.gradeChunk(img, 0.5);
    return img;
  },
  gradedCopies: new WeakMap(),
  gradedCopy(img) {
    let c = Render.gradedCopies.get(img);
    if (!c) {
      c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0); Render.gradeChunk(c);
      Render.gradedCopies.set(img, c);
    }
    return c;
  },
  // ---- the ground, kept in chunks --------------------------------------------------------------------------------
  // The ground of a floor (its textures, shores, borders, lips and rugs) doesn't change from frame to frame, but
  // drawing it is hundreds of pictures a frame. So it's drawn once per chunk of CHUNK x CHUNK tiles, into a picture
  // kept for later (CHUNK_RES pixels per world pixel: the ground's pictures are drawn that fine), and each frame only
  // the chunks in view are put down. A chunk is drawn again when a tile in or next to it changes (map.dirty, filled by
  // the map and by mapChanged), and not kept at all while it holds moving ground (lava, sewer water; water while it
  // ripples): that is drawn live. At most CHUNKS_KEPT are kept, the least recently used going first. A frame makes chunks
  // for CHUNK_MS at most (what isn't made yet is drawn live, as before), and with time to spare makes the ones round
  // the view, so walking into new ground never stops the game.
  CHUNK: 8,
  CHUNK_RES: 2,
  CHUNKS_KEPT: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 64 : 110, // (fewer on a phone, where memory is tight)
  CHUNK_MS: 4, // how long a frame may spend making chunks (Render.budget: until when)
  budget: 0,
  chunks: new Map(),
  pictures: 0, // how many of them hold a picture
  spare: [], // pictures of chunks let go of, to use again
  off: new Set(), // parts left out, to measure what they cost on a phone (the speed meter's test: see game.js)
  quality: new Set(), // parts left out by the quality chosen (Menu, Game: see setQuality in game.js)
  skip: part => Render.off.has(part) || Render.quality.has(part), // (parts: floors, sky, water, wind, fx, names, fringe, ao)
  noLive: false, // (the ground not drawn live while it's being made behind the loading screen: see Preload in game.js)
  stats: { live: 0, finished: 0, chunksMade: 0, chunkMs: 0, chunkMaxMs: 0 }, // (how often a chunk in view wasn't ready, and how many chunks were made and the time it took: for measuring, see bench.js)
  later: new Map(), // chunks in view that weren't made in their frame
  chores: [], // small jobs for the quiet time between frames: making pictures before they're needed
  shoreTiles: new Map(), // the borders drawn over the ripples by a shore, per tile, kept (see world)
  forget(key) {
    Render.shoreTiles.clear(); // (the ground changed: they're drawn again as needed)
    const c = Render.chunks.get(key);
    if (!c) return;
    Render.chunks.delete(key);
    if (c.canvas) Render.pictures -= c.weight || 1;
    if (c.canvas && Render.spare.length < 16) Render.spare.push(c.canvas);
  },
  ground(g, map, z, v, ox, oy, gx0, gx1, gy0, gy1, x0, x1, y0, y1, shoreFrame, pass, beyond, prepare) {
    const C = Render.CHUNK, R = Render.CHUNK_RES, keep = Render.chunks;
    const lit = typeof Fx !== 'undefined' && Fx.lightChanged; // (the light's kept lamps and roofs: forgotten with the ground)
    if (keep.map !== map) { for (const k of [...keep.keys()]) Render.forget(k); keep.map = map; map.dirty = []; map.aoMasks = null; if (lit) lit(); }
    if (map.dirty && map.dirty.length) { // forget the chunks round what changed
      if (map.dirty.length > 400) { map.aoMasks = null; for (const k of [...keep.keys()]) Render.forget(k); if (lit) lit(); }
      else for (const [x, y, dz] of map.dirty) { Render.aoChanged(map, x, y, dz); if (lit) lit(x, y, dz); for (const [dx, dy] of NEAR_CORNERS) Render.forget(`${dz}:${Math.floor((x + dx) / C)}:${Math.floor((y + dy) / C)}`); }
      map.dirty.length = 0;
    }
    const snow = v.roofSnow > 0.05 ? Math.min(5, Math.ceil(v.roofSnow * 5)) : 0, MOVING = ['lava', 'sewer_water'];
    const floor = map.floors[z], tag = `${snow}:${beyond}`;
    // A chunk: kept, or made now if there's time left this frame (Render.budget); null if not (it's drawn live). A chunk
    // is made in parts of 2 x 2 tiles (the ground of a tile is drawn on that tile only, so they fit together): one in
    // view is finished at once, one round the view (ahead: soon) a part at a time while the frame has time to spare.
    const PART = 2, PARTS = (C / PART) * (C / PART);
    const chunk = (cx, cy, ahead) => {
      const key = `${z}:${cx}:${cy}`;
      let c = keep.get(key);
      if (c && c.tag !== tag) { Render.forget(key); c = null; }
      if (!ahead && c) c.seen = Render.frameNo; // (in view: not let go of while it is, see below)
      if (c && c.made >= PARTS) { keep.delete(key); keep.set(key, c); return c; } // (to the back of the line: just used)
      const tx0 = cx * C, ty0 = cy * C;
      if (!c) { // (seeing what's in it is quick: done even without time to spare)
        // (round the view, only while there's room: one made ahead would push out one in view, to be made again next
        // frame, and that one another... a place with many floors over each other went round in that circle: a stall)
        if (ahead && Render.pictures + 1 > Render.CHUNKS_KEPT) return null; // (a whole one must fit, or it pushes one out)
        // what's in it: nothing (an empty upper floor), moving ground (drawn live), or ground to keep
        let any = false, moving = false, bx0 = C, by0 = C, bx1 = -1, by1 = -1; // (and the box of its tiles with ground: only that is put down)
        for (let y = ty0; y < ty0 + C; y++) for (let x = tx0; x < tx0 + C; x++) {
          const t = x >= 0 && y >= 0 && x < map.width && y < map.height ? floor[y * map.width + x] : null;
          const gid = t ? t.ground : beyond;
          if (gid || (t && t.items.length)) any = true;
          if (gid) { bx0 = Math.min(bx0, x - tx0); by0 = Math.min(by0, y - ty0); bx1 = Math.max(bx1, x - tx0); by1 = Math.max(by1, y - ty0); }
          if (MOVING.includes(gid)) moving = true;
        }
        // a roof's eave and a mountain top's rim lie on the tiles round them (see groundPass): they're in the box too,
        // even in a chunk next to theirs
        for (let y = ty0 - 1; y <= ty0 + C; y++) for (let x = tx0 - 1; x <= tx0 + C; x++) {
          const t = x >= 0 && y >= 0 && x < map.width && y < map.height ? floor[y * map.width + x] : null;
          if (!t || !t.ground || !(THINGS[t.ground].roof || Sprites.hasLip(t.ground))) continue; // (and a mountain top's rim)
          const ax0 = Math.max(0, x - 1 - tx0), ax1 = Math.min(C - 1, x + 1 - tx0), ay0 = Math.max(0, y - 1 - ty0), ay1 = Math.min(C - 1, y + 1 - ty0);
          if (ax0 > ax1 || ay0 > ay1) continue;
          any = true; bx0 = Math.min(bx0, ax0); by0 = Math.min(by0, ay0); bx1 = Math.max(bx1, ax1); by1 = Math.max(by1, ay1);
        }
        c = { tag, empty: !any || bx1 < 0, canvas: null, made: PARTS, box: bx1 < 0 ? null : [bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1] }; // (no ground at all: nothing to put down)
        if (any && !moving && c.box) { // (a picture freed by a chunk let go of, if there is one: making new ones is slow)
          // only as big as its box (on an upper floor often a roof or a strip of wall: a fraction of the chunk), so a phone
          // has far fewer pixels to keep and to put down each frame where floors are seen over each other
          const [bx, by, bw, bh] = c.box, W = bw * TILE * R, H = bh * TILE * R;
          c.canvas = Render.spare.pop() || document.createElement('canvas');
          if (c.canvas.width !== W || c.canvas.height !== H) { c.canvas.width = W; c.canvas.height = H; }
          const cg = c.canvas.getContext('2d');
          cg.setTransform(R, 0, 0, R, -bx * TILE * R, -by * TILE * R);
          cg.clearRect(bx * TILE, by * TILE, bw * TILE, bh * TILE);
          cg.imageSmoothingEnabled = false;
          c.made = 0;
          c.weight = (bw * bh) / (C * C);
        }
        if (c.canvas) { // at most CHUNKS_KEPT pictures' worth (a part of one counts as its part): the least recently used go first (empty chunks cost nothing: they stay)
          Render.pictures += c.weight;
          // (never one shown this frame or the last: those are made again at once; if every one is, more are kept a while)
          for (const [k, o] of keep) { if (Render.pictures <= Render.CHUNKS_KEPT) break; if (o.canvas && !(o.seen >= Render.frameNo - 1)) Render.forget(k); }
        }
        keep.set(key, c);
      }
      if (c.made >= PARTS) return c; // (empty, or moving ground: nothing to make)
      const wasMade = c.made;
      if (performance.now() > Render.budget) { if (!ahead && !Render.later.has(key)) Render.later.set(key, () => chunk(cx, cy, true)); return null; } // (made between frames)
      const cg = c.canvas.getContext('2d');
      if (!ahead) Render.stats.finished++;
      const making = performance.now(); // (measured: see stats)
      while (c.made < PARTS && (!ahead || performance.now() < Render.budget)) {
        const px = tx0 + (c.made % (C / PART)) * PART, py = ty0 + Math.floor(c.made / (C / PART)) * PART;
        const [bx, by, bw, bh] = c.box;
        if (px + PART > tx0 + bx && px < tx0 + bx + bw && py + PART > ty0 + by && py < ty0 + by + bh) // (a part outside the box has nothing to draw)
          pass(cg, -tx0 * TILE, -ty0 * TILE, px, px + PART - 1, py, py + PART - 1, px, px + PART - 1, py, py + PART - 1, 0);
        c.made++;
      }
      if (c.made >= PARTS && wasMade < PARTS && !Render.skip('grade')) Render.gradeChunk(c.canvas); // (its colours graded once, as it's finished)
      { const ms = performance.now() - making; Render.stats.chunkMs += ms; if (ms > Render.stats.chunkMaxMs) Render.stats.chunkMaxMs = ms; if (c.made >= PARTS) Render.stats.chunksMade++; }
      if (ahead && c.made >= PARTS && !c.warm && !c.empty && performance.now() < Render.budget) { // and the pictures of what stands there (trees, bushes, things), ready too
        c.warm = true;
        for (let y = ty0; y < ty0 + C; y++) for (let x = tx0; x < tx0 + C; x++) {
          const t = x >= 0 && y >= 0 && x < map.width && y < map.height ? floor[y * map.width + x] : null;
          if (t) for (const id of t.items) { const d = THINGS[id]; if (!d.wall && !d.roof && !d.onWall && !d.mosaic && id !== 'carpet_rug') Sprites.thing(id, x, y, 0); }
        }
      }
      return c.made >= PARTS ? c : null;
    };
    const cx0 = Math.floor(gx0 / C), cx1 = Math.floor(gx1 / C), cy0 = Math.floor(gy0 / C), cy1 = Math.floor(gy1 / C);
    if (prepare) { // a floor not drawn now (hidden above you): its chunks in view made with the time to spare, nothing drawn
      for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        if (performance.now() >= Render.budget) return;
        const k = keep.get(`${z}:${cx}:${cy}`);
        if (!k || k.made < PARTS) chunk(cx, cy, true);
      }
      return;
    }
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const c = chunk(cx, cy), tx0 = cx * C, ty0 = cy * C;
      if (c && c.empty) continue;
      if (c && c.canvas && c.made >= PARTS) { // only the part with ground on it: on an upper floor often a thin strip
        if (c.box) { const [bx, by, bw, bh] = c.box; g.drawImage(c.canvas, ox + (tx0 + bx) * TILE, oy + (ty0 + by) * TILE, bw * TILE, bh * TILE); }
        continue;
      }
      // moving ground, or not made yet: this chunk's part of the view, drawn live (except behind the loading screen,
      // Render.noLive: there it's only made, a bit each frame, so no frame takes long)
      if (!c && Render.noLive) continue;
      if (!c || c.canvas) Render.stats.live++;
      const ax0 = Math.max(gx0, tx0), ax1 = Math.min(gx1, tx0 + C - 1), ay0 = Math.max(gy0, ty0), ay1 = Math.min(gy1, ty0 + C - 1);
      g.save(); g.beginPath(); g.rect(ox + tx0 * TILE, oy + ty0 * TILE, C * TILE, C * TILE); g.clip();
      pass(g, ox, oy, ax0, ax1, ay0, ay1, Math.max(x0, ax0), Math.min(x1, ax1), Math.max(y0, ay0), Math.min(y1, ay1), shoreFrame);
      // (a chunk to be kept, not made yet: graded here as it will be when it's kept, so nothing changes the moment it
      // is; moving ground, never kept, isn't graded at all, the same every frame)
      if (c && c.canvas && !Render.skip('grade')) Render.gradeRect(g, ox + tx0 * TILE, oy + ty0 * TILE, C * TILE, C * TILE);
      g.restore();
    }
    // With time to spare (this frame's, and the quiet time between frames: see idle), make the chunks round the view on
    // the floor you're on, nearest first, so they're ready before you get there.
    if (z !== v.z) return;
    Render.ahead = () => {
      for (let r = 1; r <= 2; r++) for (let cy = cy0 - r; cy <= cy1 + r; cy++) for (let cx = cx0 - r; cx <= cx1 + r; cx++) {
        if (cy > cy0 - r && cy < cy1 + r && cx > cx0 - r && cx < cx1 + r) continue; // (the ring only)
        if (performance.now() >= Render.budget) return false;
        const k = keep.get(`${z}:${cx}:${cy}`);
        if ((!k || k.made < PARTS) && Render.pictures + 1 > Render.CHUNKS_KEPT) return true; // (no room for more ahead: as far as it goes - not "not yet", or a jump's loading screen waits for it to its very end)
        if ((!k || k.made < PARTS) && !chunk(cx, cy, true)) return false;
      }
      return true; // all made
    };
    Render.ahead();
  },
  // Between frames, while the page is idle, go on making the chunks ahead (requestIdleCallback says for how long; where
  // there's none, as on iPhones, a few ms after each frame).
  idle() {
    if (Render.idleAsked || (!Render.ahead && !Render.chores.length && !Render.later.size)) return;
    Render.idleAsked = true;
    const run = deadline => {
      Render.idleAsked = false;
      Render.budget = performance.now() + (deadline ? Math.max(0, deadline.timeRemaining() - 1) : 5);
      for (const [k, f] of Render.later) { if (performance.now() >= Render.budget) break; if (f() || performance.now() < Render.budget) Render.later.delete(k); } // chunks in view not made in their frame
      if (Render.ahead && Render.ahead()) Render.ahead = null;
      while (Render.chores.length && performance.now() < Render.budget) Render.chores.shift()(); // then other pictures to make (see game.js)
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 100 });
    else setTimeout(() => run(null), 1);
  },
  // A picture made round: lit on its left, in shade on its right, so a body, arms and a head look round, not flat.
  roundOf(img) {
    const cache = Render.rounds || (Render.rounds = new WeakMap());
    let c = cache.get(img);
    if (!c) {
      c = document.createElement('canvas');
      Object.assign(c, { width: img.width, height: img.height, res: img.res });
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      const gr = g.createLinearGradient(img.width * 0.15, 0, img.width * 0.85, 0);
      gr.addColorStop(0, 'rgba(255,250,235,0.16)');
      gr.addColorStop(0.45, 'rgba(255,255,255,0)');
      gr.addColorStop(1, 'rgba(10,8,20,0.32)');
      g.fillStyle = gr;
      g.fillRect(0, 0, img.width, img.height);
      cache.set(img, c);
    }
    return c;
  },
  // A darker copy of a picture (its sides in shade), made once per picture.
  shadeOf(img) {
    const cache = Render.shades || (Render.shades = new WeakMap());
    let c = cache.get(img);
    if (!c) {
      c = document.createElement('canvas');
      Object.assign(c, { width: img.width, height: img.height, res: img.res });
      const g = c.getContext('2d');
      g.filter = 'brightness(0.45) saturate(0.8)';
      g.drawImage(img, 0, 0);
      cache.set(img, c);
    }
    return c;
  },
  DEEPEST: 0.75, // the floors far below you never get darker than this (25% darker at most)
  // v = {
  //   cx, cy:     world pixel (on floor v.z) at the center of the view
  //   z:          camera floor; minZ..maxZ: floors to draw
  //   w, h:       view size in world pixels
  //   time:       for animated tiles
  //   objects:    [{ x, y, z, vx?, vy?, img, lift?, alpha?, slant? }] drawn after the items of
  //               tile (x, y), at the visual position (vx, vy) if given (walking
  //               creatures), raised `lift` pixels up-left, see-through with alpha
  //   dimLower:   darken the floors below the camera floor (editor)
  //   depth:      how much darker each floor below the camera floor gets (0..1; the game: they lie deeper, in shadow)
  //   onFloor(g, ox, oy, z): drawn on each floor after its ground and rugs, before anything standing on it
  //   afterGround(g, ox, oy, z, x0, x1, y0, y1, groundAt): drawn over each floor's ground,
  //               under everything on it (footprints, deep water)
  //   beyond(z):  the ground shown past the edge of the map on floor z (the open sea), or
  //               null to leave it black (the editor shows where the map ends)
  //   wind:       how hard trees and grass sway (0: still)
  //   roofSnow:   how much snow lies on the roofs (0: none, 1: thick)
  //   lift:       { x0, y0, x1, y1 }: the floors above the camera floor aren't drawn over these tiles (a building looked
  //               into at its window or door); the rest of them is
  //   seeThrough: { x, y, z }: tall things standing in front of this tile turn see-through (the game doesn't: things
  //               stay solid, and the player shows through them as a silhouette instead)
  //   objects may also have flash: 0..1, a white flash over the sprite (a hit)
  // }
  world(g, map, v) {
    Render.budget = performance.now() + Render.CHUNK_MS;
    Render.frameNo = (Render.frameNo || 0) + 1; // (which chunks this frame shows: see seen in ground)
    g.fillStyle = '#000';
    g.fillRect(0, 0, v.w, v.h);

    const byFloor = new Map();
    for (const o of v.objects || []) {
      if (!byFloor.has(o.z)) byFloor.set(o.z, new Map());
      const tiles = byFloor.get(o.z), k = o.y * map.width + o.x;
      if (!tiles.has(k)) tiles.set(k, []);
      tiles.get(k).push(o);
    }

    let lit = 1; // how bright what's drawn so far still is, after the floors above it darkened it
    // (and one floor more, not drawn: the floor above that's hidden while you're under a roof, so its chunks are ready
    // when you step out from under it; made only with time to spare, see prepare in Render.ground)
    const hiddenAbove = v.maxZ + 1 < map.depth && v.maxZ >= v.z ? v.maxZ + 1 : -1;
    for (let z = v.minZ; z <= Math.max(v.maxZ, hiddenAbove); z++) {
      const prepare = z === hiddenAbove;
      // (looking in at a window or a door: the floors above that one building aren't drawn, all else stays: v.lift)
      const lifted = !prepare && v.lift && z > v.z;
      if (lifted) {
        const sh = (z - v.z) * TILE, lx = Math.round(v.w / 2 - v.cx - sh), ly = Math.round(v.h / 2 - v.cy - sh), L = v.lift;
        g.save(); g.beginPath(); g.rect(0, 0, v.w, v.h);
        g.rect(lx + (L.x0 - 1) * TILE, ly + (L.y0 - 1) * TILE, (L.x1 - L.x0 + 3) * TILE, (L.y1 - L.y0 + 3) * TILE); // (its eaves too)
        g.clip('evenodd');
      }
      // what's drawn so far lies below this floor: darker, a floor at a time down to the camera floor
      let shade = z > v.minZ && z <= v.z ? (v.dimLower ? (z === v.z ? 0.5 : 0) : v.depth || 0) : 0;
      if (shade && !v.dimLower) { // however deep, what's below stays at least DEEPEST lit: not night under a tower
        shade = Math.max(0, Math.min(shade, 1 - Render.DEEPEST / lit));
        lit *= 1 - shade;
      }
      if (shade && !prepare) {
        g.fillStyle = `rgba(0,0,0,${shade})`;
        g.fillRect(0, 0, v.w, v.h);
      }
      const shift = (z - v.z) * TILE;
      const ox = Math.round(v.w / 2 - v.cx - shift), oy = Math.round(v.h / 2 - v.cy - shift);
      // Visible tile range on this floor, with a margin for tall things and walking creatures (wider on a floor where
      // something reaches further up-left than that: a tower's cap, see THINGS reach)
      const reach = Math.max(2, floorReach(map, z));
      const x0 = Math.max(0, Math.floor(-ox / TILE) - 1), x1 = Math.min(map.width - 1, Math.floor((v.w - ox) / TILE) + reach);
      const y0 = Math.max(0, Math.floor(-oy / TILE) - 1), y1 = Math.min(map.height - 1, Math.floor((v.h - oy) / TILE) + reach);
      const floor = map.floors[z], beyond = v.beyond ? v.beyond(z) : null;
      const tileAt = (x, y) => (x >= 0 && y >= 0 && x < map.width && y < map.height ? floor[y * map.width + x] : null);
      const rawGroundAt = (x, y) => (x >= 0 && y >= 0 && x < map.width && y < map.height ? (floor[y * map.width + x] || {}).ground || null : beyond);
      // The ground as it shows: under a wall, the ground the wall stands in (groundShown), so every border, shore
      // and edge treats a wall's tile as what you see there, not the grass hidden under it. (Once per tile.)
      const shownCache = new Map();
      const groundAt = (x, y) => {
        const t = tileAt(x, y);
        if (!t || !t.items.some(id => THINGS[id].wall)) return rawGroundAt(x, y);
        const k = y * map.width + x;
        if (!shownCache.has(k)) shownCache.set(k, groundShown(x, y, t) || t.ground);
        return shownCache.get(k);
      };
      // The ground layers also cover what shows past the edge of the map.
      const gx0 = beyond ? Math.floor(-ox / TILE) - 1 : x0, gx1 = beyond ? Math.floor((v.w - ox) / TILE) + 2 : x1;
      const gy0 = beyond ? Math.floor(-oy / TILE) - 1 : y0, gy1 = beyond ? Math.floor((v.h - oy) / TILE) + 2 : y1;
      // The wall (if any) on a tile, for shaping walls and dressing doors.
      const wallAt = (x, y) => {
        const t = tileAt(x, y);
        return (t && t.items.find(id => THINGS[id].wall)) || null;
      };

      // A thin wall stands on the south edge of its tile (or the east edge, for an
      // arm going north only), so what shows of the tile past the end of the wall or
      // through a doorway is the ground on the north (west) side of the wall.
      // (On an upper floor there's often nothing on that side - open air - and then nothing shows.)
      const groundShown = (x, y, t) => {
        if (t.items.some(id => THINGS[id].wall === 'block')) { // a mountain side stands on the ground at its foot (seen through its ragged foot)
          for (const [dx, dy] of [[0, 1], [1, 0]]) {
            const g2 = rawGroundAt(x + dx, y + dy);
            if (g2 && !wallAt(x + dx, y + dy) && !THINGS[g2].block && !LIQUID.has(g2)) return g2;
          }
          return t.ground;
        }
        if (!t.items.some(id => THINGS[id].wall === 'thin')) return t.ground;
        let beside = wallAt(x - 1, y) || !wallAt(x, y - 1) ? rawGroundAt(x, y - 1) : rawGroundAt(x - 1, y);
        // a building's corner on its terrace or street: the wall stands on that paving, not on the grass beside it
        if (!beside) { // at the edge of a raised floor: the open ground beside it (not another wall's floor), or nothing
          const open = [[1, 0], [-1, 0], [0, 1]].find(([dx, dy]) => rawGroundAt(x + dx, y + dy) && !wallAt(x + dx, y + dy));
          beside = open ? rawGroundAt(x + open[0], y + open[1]) : null;
          // a building's corner on the very edge of a raised mount stands on the mount's own top
          const under = !beside && z > 0 && map.get(x, y, z - 1);
          if (under && under.items.includes('cliff')) beside = 'grass';
        }
        const below = rawGroundAt(x, y + 1);
        if (below && !wallAt(x, y + 1) && Sprites.paved(below) && !(beside && Sprites.paved(beside))) beside = below;
        return beside && THINGS[beside].block && !LIQUID.has(beside) ? t.ground : beside; // (a wall stands in water, as a quay or a moat wall does; not in rock)
      };
      // A roof tile's shape: how much further the roof reaches north, south, west and
      // east than towards its nearest edge (0, 1, or 2 for more), and whether the
      // tile is on that edge ('o') or not ('i'). Sprites makes slopes and ridges of it.
      // Kept until the ground of the map changes.
      if (!map.roofShapes || map.roofShapes.version !== map.version) map.roofShapes = { version: map.version, shapes: new Map() };
      const roofShape = (x, y, id) => {
        const key = (z * map.height + y) * map.width + x;
        let shape = map.roofShapes.shapes.get(key);
        if (shape) return shape;
        const reach = (dx, dy) => {
          let d = 0;
          while (d < 16 && groundAt(x + dx * (d + 1), y + dy * (d + 1)) === id) d++;
          return d;
        };
        const d = [reach(0, -1), reach(0, 1), reach(-1, 0), reach(1, 0)], h = Math.min(...d);
        shape = d.map(n => Math.min(2, n - h)).join('') + (h ? 'i' : 'o');
        map.roofShapes.shapes.set(key, shape);
        return shape;
      };
      // A bridge's shape: whether the same bridge goes on past its left and right side (west and east for one
      // you cross north-south, north and south for one you cross east-west), so a wide bridge is one deck.
      const bridgeShape = (x, y, id) => {
        if (!id.endsWith('bridge_ns') && !id.endsWith('bridge_ew')) return undefined;
        const [a, b] = id.endsWith('_ns') ? [groundAt(x - 1, y), groundAt(x + 1, y)] : [groundAt(x, y - 1), groundAt(x, y + 1)];
        return `${a === id ? 1 : 0}${b === id ? 1 : 0}`;
      };
      // The ground of tiles gx0..gx1, gy0..gy1 (the lips of x0..x1, y0..y1), at (ox, oy): what lies flat,
      // under everything on the floor. Drawn live, or once into a chunk kept for later (see groundChunk).
      // A rounded shore (Sprites.shoreField): out in the wilds, where open land meets open water, the two are one smooth
      // shape across the tiles, corners rounded and staircases sloping. A tile has one when it or a tile round it is
      // water and another land, and all nine are plain water or open land: no paving, bridge, wall, rock or roof among
      // them, and not in town (a town's banks are its quays). Its bits: the 9 tiles, row by row, 1 for land.
      const SHORE_LAND = id => !!id && id !== 'water' && !LIQUID.has(id) && !BRIDGE_GROUNDS.has(id) && !Sprites.paved(id) && !THINGS[id].block && !THINGS[id].roof;
      const townList = (map.zones || []).filter(r => r.town && r.z === z);
      const roundCache = new Map();
      const roundShoreAt = (x, y) => {
        const key = y * 4096 + x;
        if (roundCache.has(key)) return roundCache.get(key);
        let bits = 0, land = 0, water = 0, ok = !townList.some(r => x >= r.x0 - 1 && x <= r.x1 + 1 && y >= r.y0 - 1 && y <= r.y1 + 1);
        const grounds = [];
        for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1; i++) {
          const id = groundAt(x + i, y + j);
          if (wallAt(x + i, y + j) || !(id === 'water' || SHORE_LAND(id))) { ok = false; break; }
          grounds.push(id);
          if (id === 'water') water++; else { land++; bits |= 1 << ((j + 1) * 3 + (i + 1)); }
        }
        const r = ok && land && water ? { bits, grounds, wet: grounds[4] === 'water' } : null;
        roundCache.set(key, r);
        return r;
      };
      const groundPass = (g, ox, oy, gx0, gx1, gy0, gy1, x0, x1, y0, y1, shoreFrame, noBase) => {
        if (!noBase) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) { // (noBase: all but the grounds themselves)
          const t = tileAt(x, y);
          if (!t && beyond && !(x >= 0 && y >= 0 && x < map.width && y < map.height)) {
            g.save();
            if (beyond === 'water') {
              g.imageSmoothingEnabled = true;
              g.drawImage(Sprites.water(x, y, v.time) || Sprites.thing(beyond, x, y, v.time), ox + x * TILE, oy + y * TILE, TILE, TILE);
            } else g.drawImage(Sprites.thing(beyond, x, y, v.time), ox + x * TILE, oy + y * TILE);
            g.restore(); continue;
          }
          if (!t || !t.ground) continue;
          const id = groundShown(x, y, t);
          if (!id) continue;
          if (THINGS[id].roof && raisedAt(map, x, y, z)) continue; // (a roof that stands up: drawn whole, with what's on the floor)
          const shape = THINGS[id].roof ? roofShape(x, y, id) : bridgeShape(x, y, id);
          if (id === 'water') {
            g.save(); g.imageSmoothingEnabled = true;
            g.drawImage(Sprites.water(x, y, v.time) || Sprites.thing(id, x, y, v.time), ox + x * TILE, oy + y * TILE, TILE, TILE);
            g.restore();
          } else {
            const img = Sprites.thing(id, x, y, v.time, shape);
            if (img.res > 1) g.drawImage(img, ox + x * TILE, oy + y * TILE, TILE, TILE); // (a finer texture, at its world size)
            else g.drawImage(img, ox + x * TILE, oy + y * TILE);
          }
          if (shape && v.roofSnow > 0.05) { // snow settles on the roofs, in patches that grow together
            g.globalAlpha = 0.95;
            g.drawImage(Sprites.roofSnow(id, shape, Math.min(5, Math.ceil(v.roofSnow * 5))), ox + x * TILE, oy + y * TILE);
            g.globalAlpha = 1;
          }
        }

        // The eaves of roofs overhanging the tiles beside them (over the tops of the walls below), drawn from those tiles.
        if (!noBase) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          const here = rawGroundAt(x, y);
          if (here && THINGS[here].roof) continue;
          let roof = null;
          const sides = EAVE_NEIGHBOURS.map(([dx, dy]) => { const n = rawGroundAt(x + dx, y + dy); if (n && THINGS[n].roof && !raisedAt(map, x + dx, y + dy, z)) { roof = roof || n; return '1'; } return '0'; }).join('');
          const eave = roof && Sprites.roofEave(roof, sides);
          if (eave) g.drawImage(eave, ox + x * TILE, oy + y * TILE, TILE, TILE);
        }

        // Along the shores: shallow water and foam (under the sand or grass spilling over it).
        const wet = id => id === 'water';
        const dry = id => !!id && id !== 'water' && id !== 'lava' && !BRIDGE_GROUNDS.has(id); // (a bridge stands over the water: no beach along it)
        // a ground's own border pictures (Sprites.ownEdge) over dry ground; over water the game's own shore is drawn
        // instead: wet sand, a line of foam, rounded corners
        const WET = new Set(['water', 'sewer_water', 'lava']);
        const ownOver = (ground, lower) => Sprites.hasOwnEdge(ground) && !WET.has(lower);
        const SQUASH_WET = 0.45; // (over water a ground's own border reaches less far: the beach's foam shows past it)
        // water at a staircase's inner corner: [corner, land] when one land with border pictures of its own lies on two
        // sides and across the corner between them, and water on the other two sides and their corner
        // (in town the water meets a bank of stones, square at its corners: no beach on the diagonal there, its foam
        // showed as a pale streak across the water at every inside bend; see the quay below)
        const townWater = (() => {
          const all = map.townZones && map.townZones.zones === map.zones && map.townZones.count === map.zones.length ? map.townZones.list
            : (map.townZones = { zones: map.zones, count: (map.zones || []).length, list: (map.zones || []).filter(r => r.town) }).list;
          const here = all.filter(r => r.z === z && r.x1 >= gx0 - 1 && r.x0 <= gx1 + 1 && r.y1 >= gy0 - 1 && r.y0 <= gy1 + 1);
          return (tx, ty) => here.some(r => tx >= r.x0 && tx <= r.x1 && ty >= r.y0 && ty <= r.y1);
        })();
        const shoreDiagonal = (x, y, bank) => {
          if (townWater(x, y)) return null;
          for (const [d, dx, dy] of BORDER_DIRS) {
            const n = bank(x + dx, y + dy);
            if (!n || WET.has(n) || BRIDGE_GROUNDS.has(n) || !Sprites.hasOwnEdge(n) || bank(x + dx, y) !== n || bank(x, y + dy) !== n) continue;
            if (wet(bank(x - dx, y)) && wet(bank(x, y - dy)) && wet(bank(x - dx, y - dy))) return [d, n];
          }
          return null;
        };
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          if (!wet(groundAt(x, y)) || roundShoreAt(x, y)) continue; // (a rounded shore: drawn below)
          // (a wall rises straight out of the water: no beach along it)
          const bank = (bx, by) => (wallAt(bx, by) ? 'water' : groundAt(bx, by));
          const sides = { n: bank(x, y - 1), e: bank(x + 1, y), s: bank(x, y + 1), w: bank(x - 1, y) };
          // a step of a staircase of land (land on two sides and across the corner between them, water on the other
          // two): the beach runs straight across this tile on the diagonal, as the land's edge does (see below)
          const diag = shoreDiagonal(x, y, bank);
          if (diag) {
            const pic = Sprites.diagonalShore(diag[0], shoreFrame);
            g.drawImage(pic, ox + x * TILE, oy + y * TILE, TILE, TILE);
            continue;
          }
          for (const [d, n] of Object.entries(sides)) if (dry(n)) g.drawImage(Sprites.shore(d, shoreFrame), ox + x * TILE, oy + y * TILE, TILE, TILE);
          for (const [d, dx, dy, a, b] of BORDER_DIRS) {
            if (!dry(bank(x + dx, y + dy)) || dry(sides[a]) || dry(sides[b])) continue;
            // (the land's corner is the tip of a step whose beach runs on the diagonal beside it: that beach runs on here)
            const step = shoreDiagonal(x + dx, y, bank) || shoreDiagonal(x, y + dy, bank);
            if (step) { if (step[0] === d) g.drawImage(Sprites.diagonalShore(d, shoreFrame, true), ox + x * TILE, oy + y * TILE, TILE, TILE); continue; }
            g.drawImage(Sprites.shore(d, shoreFrame), ox + x * TILE, oy + y * TILE, TILE, TILE);
          }
        }

        // Ground borders: a higher neighbour (grass over dirt over sand over water, and any
        // of those over paving) spills over the edge. Two kinds of paving meet at a kerb.
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          // a wall stands on this tile: the ground round it meets the wall; nothing spills under it, unless the wall
          // stands on paving (a building's corner on its terrace), whose edge then runs on as the paving's beside it
          const walled = (wx, wy) => { const t = tileAt(wx, wy); return !!t && t.items.some(id => THINGS[id].wall); };
          const wt = tileAt(x, y), onWall = walled(x, y), shown = onWall && wt ? groundShown(x, y, wt) : null;
          if (onWall && !(shown && Sprites.paved(shown))) continue;
          const here = onWall ? shown : groundAt(x, y), p = Sprites.borderPriority(here);
          if (p === undefined) continue;
          const round = roundShoreAt(x, y);
          if (round && round.wet) continue; // (a rounded shore's water: its beach and the land's edge are drawn below)
          if (Sprites.paved(here)) {
            const n = groundAt(x, y - 1), w = groundAt(x - 1, y);
            // (not along a wall: the two pavings don't meet there, the wall stands between them)
            if (n && n !== here && Sprites.paved(n) && !walled(x, y - 1)) g.drawImage(Sprites.kerb('n'), ox + x * TILE, oy + y * TILE);
            if (w && w !== here && Sprites.paved(w) && !walled(x - 1, y)) g.drawImage(Sprites.kerb('w'), ox + x * TILE, oy + y * TILE);
          }
          // Each higher ground around this tile spills its edge in, all its sides and corners at once (lowest first).
          let higher = null;
          for (const [bit, dx, dy] of EDGE_NEIGHBOURS) {
            const n = groundAt(x + dx, y + dy), q = n && n !== here ? Sprites.borderPriority(n) : undefined;
            if (q === undefined || !(q > p) || walled(x + dx, y + dy)) continue;
            higher = higher || new Map();
            higher.set(n, (higher.get(n) || 0) | bit);
          }
          // this tile's own corners: rounded off where a lower ground lies on both sides and across the corner
          if (Sprites.cornerCut) for (const [d, dx, dy, a, b] of BORDER_DIRS) {
            const n = groundAt(x + dx, y + dy), q = n && n !== here ? Sprites.borderPriority(n) : undefined;
            if (q === undefined || !(q < p) || Sprites.paved(n) || groundAt(x + dx, y) !== n || groundAt(x, y + dy) !== n) continue; // (built ground keeps its square corners)
            if (ownOver(here, n)) continue; // (a ground with its own border pictures bends its border round the corner instead)
            if (WET.has(n)) continue; // (over water the shore rounds the corner: a cut here would show still, flat water)
            if (walled(x + dx, y) || walled(x, y + dy) || walled(x + dx, y + dy)) continue;
            g.drawImage(Sprites.cornerCut(here, n, d, x, y), ox + x * TILE, oy + y * TILE);
          }
          if (!higher) continue;
          // A diagonal: where a higher ground with border pictures of its own lies on two sides of this tile and across the
          // corner between them (a staircase of tiles), its edge runs straight across this tile on the diagonal instead of
          // round two sides, the corner beyond it filled with that ground: a run of such steps reads as one sloping edge.
          if (WET.has(here)) { // (a step of a staircase of land by the water: its edge on the diagonal, the beach under it)
            const diag = here === 'water' && shoreDiagonal(x, y, (bx, by) => (walled(bx, by) ? 'water' : groundAt(bx, by)));
            const pic = diag && higher.has(diag[1]) && Sprites.diagonalEdge(diag[1], diag[0], x, y, false, SQUASH_WET);
            if (pic) { g.drawImage(pic, ox + x * TILE, oy + y * TILE, TILE, TILE); higher.delete(diag[1]); }
            // beyond a step's tip (the land only across a corner, a step beside it): the edge's fringe runs on here
            else if (here === 'water') for (const [d, dx, dy] of BORDER_DIRS) {
              const n = groundAt(x + dx, y + dy);
              if (!n || !higher.has(n) || groundAt(x + dx, y) === n || groundAt(x, y + dy) === n) continue;
              const bank = (bx, by) => (walled(bx, by) ? 'water' : groundAt(bx, by));
              const step = shoreDiagonal(x + dx, y, bank) || shoreDiagonal(x, y + dy, bank);
              if (!step || step[0] !== d || step[1] !== n) continue;
              const fringe = Sprites.diagonalEdge(n, d, x, y, true, SQUASH_WET);
              if (fringe) { g.drawImage(fringe, ox + x * TILE, oy + y * TILE, TILE, TILE); higher.delete(n); }
            }
          }
          for (const [n, mask] of [...higher]) {
            if (!ownOver(n, here)) continue;
            const has = b => (mask & b) === b, sides = [1, 2, 4, 8].filter(has).length;
            if (sides !== 2) continue;
            const corner = has(1 | 8 | 128) ? 'nw' : has(1 | 2 | 16) ? 'ne' : has(4 | 2 | 32) ? 'se' : has(4 | 8 | 64) ? 'sw' : null;
            if (!corner || walled(x, y)) continue;
            // only on open ground, with this ground on the far sides too: beside a third (rock, a paving, a shore) the
            // edge keeps to the tiles
            const [, cx, cy] = BORDER_DIRS.find(d => d[0] === corner);
            if (Sprites.paved(here) || here === 'mountain' || [[-cx, 0], [0, -cy], [-cx, -cy]].some(([dx, dy]) => groundAt(x + dx, y + dy) !== here)) continue;
            const pic = Sprites.diagonalEdge(n, corner, x, y);
            if (!pic) continue;
            g.drawImage(pic, ox + x * TILE, oy + y * TILE, TILE, TILE);
            higher.delete(n);
          }
          const variant = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 3; // which wobble, fixed per tile
          for (const [n, mask] of [...higher].sort((a, b) => Sprites.borderPriority(a[0]) - Sprites.borderPriority(b[0]))) {
            // a street meeting the grass: no grass spilling over it, the kerb lies on the grass instead (below)
            if (KERBED[here] && KERBED[here].has(n) && Sprites.hasOwnKerb()) continue;
            const own = Sprites.hasOwnEdge(n) && Sprites.ownEdge(n, mask, x, y, WET.has(here) ? SQUASH_WET : 1); // (a ground's own border pictures, if it has any)
            if (own) g.drawImage(own, ox + x * TILE, oy + y * TILE, TILE, TILE);
            else g.drawImage(Sprites.edge(n, mask, variant, x, y, Sprites.paved(here)), ox + x * TILE, oy + y * TILE);
          }
        }

        // The stone kerb, on the grass along a street (Sprites.kerbEdge): straight along its sides, round its corners
        if (Sprites.hasOwnKerb()) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          const here = groundAt(x, y);
          if (!here || !KERB_ON.has(here) || (tileAt(x, y) && tileAt(x, y).items.some(id => THINGS[id].wall))) continue;
          let mask = 0, street = null, soft = 0, path = null;
          for (const [bit, dx, dy] of EDGE_NEIGHBOURS) {
            const n = groundAt(x + dx, y + dy), nt = tileAt(x + dx, y + dy);
            if (nt && nt.items.some(id => THINGS[id].wall)) continue; // (a house's wall: its floor is no street, no kerb along it)
            if (n && KERBED[n] && KERBED[n].has(here)) { mask |= bit; street = street || n; }
            else if (n && KERB_PATHS.has(n) && bit < 16) { soft |= bit; path = path || n; } // (a path opening onto the street)
          }
          const pic = mask && Sprites.kerbEdge(mask, x, y, street, soft, path);
          if (pic) g.drawImage(pic, ox + x * TILE, oy + y * TILE, TILE, TILE);
        }

        // The rounded shores: on a land tile the water where its corner is rounded off (still: the ripples move on the
        // water tiles), then on every one the shallows and foam, and the land (on water, a corner filled round) with its
        // ragged edge
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          const round = roundShoreAt(x, y);
          if (!round) continue;
          const X = ox + x * TILE, Y = oy + y * TILE;
          if (!round.wet) {
            if (noBase) continue; // (the ripples' redraw is for water tiles only)
            const patch = Sprites.roundWater(round.bits, x, y);
            if (patch) g.drawImage(patch, X, Y, TILE, TILE);
          }
          g.drawImage(Sprites.roundShore(round.bits, shoreFrame || 0), X, Y, TILE, TILE);
          g.drawImage(Sprites.roundLand(round.bits, round.grounds, x, y, round.wet), X, Y, TILE, TILE);
        }

        // A bank of round stones where water meets the land (Sprites.quayStones: a strip of them, the water on its left,
        // the boundary at QUAY_AT pixels in): drawn on both tiles of the boundary, each clipped to its own, so it runs on
        // across the ground's chunks. A wall standing in the water, a bridge, or a sandy or swampy shore has none.
        const quay = Sprites.quayStones && Sprites.quayStones();
        if (quay) {
          const QW = quay.width, QA = quay.at, ANG = { e: 0, s: Math.PI / 2, w: Math.PI, n: -Math.PI / 2 }, OPP = { e: 'w', w: 'e', n: 's', s: 'n' };
          const SIGN = { e: 1, s: -1, w: -1, n: 1 }; // (which way the strip runs, turned, against x or y)
          const banked = id => !!id && id !== 'water' && id !== 'lava' && !id.includes('bridge') && !['sand', 'swamp', 'mountain', 'rock_top', 'snow', 'ash'].includes(id);
          const piece = (frameSide, along, isWater, X0, Y0) => { // frameSide: the side, seen from this tile, where the boundary is
            const rot = isWater ? frameSide : OPP[frameSide], i = ((SIGN[rot] * along) % quay.count + quay.count) % quay.count;
            g.save();
            g.beginPath(); g.rect(X0, Y0, TILE, TILE); g.clip();
            g.translate(X0 + TILE / 2, Y0 + TILE / 2); g.rotate(ANG[rot]);
            // (drawn as if the water were west and the land east of x = 0 relative to the boundary)
            const bx = isWater ? TILE / 2 : -TILE / 2;
            g.drawImage(quay.img, 0, i * quay.src, quay.img.naturalWidth, quay.src, bx - QA, -TILE / 2, QW, TILE);
            g.restore();
          };
          // (only in town: the zones marked town on this floor, its walls and moat; out in the wilds the shores stay natural)
          const allTowns = map.townZones && map.townZones.zones === map.zones && map.townZones.count === map.zones.length ? map.townZones.list
            : (map.townZones = { zones: map.zones, count: (map.zones || []).length, list: (map.zones || []).filter(r => r.town) }).list;
          const towns = allTowns.filter(r => r.z === z && r.x1 >= gx0 && r.x0 <= gx1 && r.y1 >= gy0 && r.y0 <= gy1);
          const inTown = (tx, ty) => towns.some(r => tx >= r.x0 && tx <= r.x1 && ty >= r.y0 && ty <= r.y1);
          // With the owner's border kit the bank is its band of stones, lying in the water against the land (a border lies
          // beside what it borders), joined round the corners as a mountain top's rim is
          const kitBank = Sprites.kitTile && Sprites.kitTile('10000000', 0, 0);
          if (towns.length && kitBank) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
            if (!wet(groundAt(x, y)) || !inTown(x, y)) continue;
            const mask = EAVE_NEIGHBOURS.map(([dx, dy]) => (banked(groundAt(x + dx, y + dy)) && !wallAt(x + dx, y + dy) && inTown(x + dx, y + dy) ? '1' : '0')).join('');
            if (mask.includes('1')) g.drawImage(Sprites.kitTile(mask, x, y), ox + x * TILE, oy + y * TILE, TILE, TILE);
          }
          if (towns.length && !kitBank) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
            const here = groundAt(x, y), w = wet(here);
            if ((!w && !banked(here)) || !inTown(x, y)) continue;
            for (const [d, dx, dy] of [['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0]]) {
              const n = groundAt(x + dx, y + dy);
              if ((w ? !(banked(n) && !wallAt(x + dx, y + dy)) : !wet(n)) || !inTown(x + dx, y + dy)) continue;
              if (!w && wallAt(x, y)) continue;
              piece(d, d === 'n' || d === 's' ? x : y, w, ox + x * TILE, oy + y * TILE);
            }
          }
        }

        // (no scree round the foot of rock walls: their pictures have a ragged foot of their own, and a band of loose grey
        // stones a tile out read as a dotted outline on the grass)

        // Flowers here and there in the grass (Sprites.grassFlowers: a few clumps, picked by place, about one tile in three)
        const flowers = Sprites.grassFlowers && Sprites.grassFlowers();
        if (flowers) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const t = tileAt(x, y);
          if (!t || t.ground !== 'grass' || t.items.length) continue;
          const h = (Math.imul(x, 2654435761) ^ Math.imul(y, 2246822519)) >>> 0;
          if (h % 100 >= 30) continue;
          const i = (h >>> 8) % flowers.count, fw = flowers.res * TILE;
          g.drawImage(flowers.img, i * fw, 0, fw, fw, ox + x * TILE, oy + y * TILE, TILE, TILE);
        }

        // Shadows: what stands north, west or north-west of a tile shades its ground, the light coming from the north-west
        const casts = (cx, cy) => { const n = tileAt(cx, cy); return !!n && n.items.some(id => Sprites.castsShadow(id)); };
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const t = tileAt(x, y);
          if (!t || !t.ground || casts(x, y) || THINGS[t.ground].roof) continue;
          const mask = (casts(x, y - 1) ? 1 : 0) | (casts(x - 1, y) ? 2 : 0) | (casts(x - 1, y - 1) ? 4 : 0);
          if (mask) g.drawImage(Sprites.castShadow(mask), ox + x * TILE, oy + y * TILE);
        }
        // Indoors (a floor or a roof over the tile), the ambient shade where the floor meets the walls round it, deepest
        // in the corners (Sprites.ambientShadow): kept with the ground in its chunks like the shadows above. Each tile looks
        // only at its own neighbours and is drawn on its own tile, so it runs on across chunks without a seam. (Outdoors
        // the walls' own shadows do this.)
        // (its masks worked out once and kept, Render.aoMask: ground drawn live every frame, moving water, only looks
        // them up)
        if (!Render.skip('ao') && z + 1 < map.depth) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const mask = Render.aoMask(map, x, y, z);
          if (mask) g.drawImage(Sprites.ambientShadow(mask), ox + x * TILE, oy + y * TILE, TILE, TILE);
        }

        // Trees' crowns cast a soft round shadow on the ground beside their trunk, down and to the right (the light from the
        // north-west): kept with the ground in its chunks, so it costs nothing a frame. Drawn per tile it falls on, so it
        // runs on across chunks.
        const crown = Sprites.crownShadow && Sprites.crownShadow();
        if (crown) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          const t = tileAt(x, y);
          if (!t || !t.ground || THINGS[t.ground].roof || wallAt(x, y)) continue;
          for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) {
            const n = tileAt(x + dx, y + dy);
            if (!n || !n.items.some(id => CROWN_SHADOW.has(id))) continue;
            g.save(); g.beginPath(); g.rect(ox + x * TILE, oy + y * TILE, TILE, TILE); g.clip();
            g.drawImage(crown.img, ox + (x + dx) * TILE + crown.ax, oy + (y + dy) * TILE + crown.ay, crown.w, crown.h);
            g.restore();
          }
        }

        // The shadows things cast on the floor in their own shape (Sprites.dropShadow), kept with the ground in its chunks,
        // not drawn every frame: the things of these tiles and of the tiles just north and west, whose shadows reach in
        for (let y = gy0 - 2; y <= gy1; y++) for (let x = gx0 - 2; x <= gx1; x++) {
          const t = tileAt(x, y);
          if (!t || !t.items.length) continue;
          for (const id of t.items) {
            if (!Sprites.dropsShadow(id)) continue;
            // (a wall whose shadow would fall into a building - a roof over the tile south or east of it - casts none:
            // indoors the light doesn't come from one side)
            if (THINGS[id].wall === 'thin') {
              const up = map.floors[z + 1], roofed = (rx, ry) => { const t2 = up && up[ry * map.width + rx]; return !!(t2 && t2.ground && THINGS[t2.ground].roof); };
              if (roofed(x, y + 1) || roofed(x + 1, y) || roofed(x, y)) continue;
            }
            let shape;
            if (THINGS[id].wall === 'thin') shape = [wallAt(x - 1, y), wallAt(x, y - 1), wallAt(x, y + 1), wallAt(x + 1, y)].map(w => (w ? '1' : '0')).join('');
            const img = Sprites.thing(id, x, y, 0, shape), iw = Sprites.w(img), ih = Sprites.h(img);
            g.drawImage(Sprites.dropShadow(img, Sprites.LEGGED.has(id)), ox + x * TILE - (iw - TILE), oy + y * TILE - (ih - TILE), iw + 8, ih + 8);
          }
        }

        // The open edges of raised ground (mountain tops): a rim of stones, so they don't end in a straight line. With the
        // rim's own picture it lies outside the top, against its edge: drawn from the open tile beside it (see below).
        const ownRim = Sprites.ownLip('n', 0, 0);
        if (!ownRim) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const lt = tileAt(x, y), here = lt && lt.items.some(id => THINGS[id].wall === 'thin') ? groundShown(x, y, lt) : groundAt(x, y); // (a wall at the edge stands on the ground beside it, rocks and all)
          if (!Sprites.hasLip(here)) continue;
          const variant = ((x * 73856093) ^ (y * 19349663)) >>> 0;
          const open = (dx, dy) => !tileAt(x + dx, y + dy) && x + dx >= 0 && y + dy >= 0 && x + dx < map.width && y + dy < map.height;
          const sides = [['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0]].filter(([, dx, dy]) => open(dx, dy));
          const owns = sides.map(([d]) => Sprites.ownLip(d, x, y));
          // Where the rim turns, two sides' stones meet on the corner's diagonal, as a frame's corner does: each side keeps
          // its half of the corner square (B wide). A corner whose diagonal neighbour alone is open (the rim turning the
          // other way) is filled the same way from the two sides that run into it.
          const X0 = ox + x * TILE, Y0 = oy + y * TILE, B = 12;
          const CORNERS = { nw: [0, 0, 1, 1, 'n', 'w'], ne: [TILE, 0, -1, 1, 'n', 'e'], se: [TILE, TILE, -1, -1, 's', 'e'], sw: [0, TILE, 1, -1, 's', 'w'] };
          const half = (c, h) => { // the triangle of corner c's square that side h (the n or s side) keeps; otherwise the other one's
            const C = B + 3, [cx, cy, sx, sy] = CORNERS[c], pts = h ? [[0, 0], [C, 0], [C, C]] : [[0, 0], [0, C], [C, C]]; // (a little past the stones' outline)
            g.moveTo(X0 + cx + sx * pts[0][0], Y0 + cy + sy * pts[0][1]);
            for (const [u, v] of pts.slice(1)) g.lineTo(X0 + cx + sx * u, Y0 + cy + sy * v);
            g.closePath();
          };
          const has = d => sides.some(s => s[0] === d);
          const pictureOf = d => Sprites.ownLip(d, x, y);
          sides.forEach(([d], i) => {
            if (!owns[i]) { g.drawImage(Sprites.lip(d, variant % 3), X0, Y0); return; }
            const horiz = d === 'n' || d === 's', turns = Object.entries(CORNERS).filter(([, c]) => (c[4] === d || c[5] === d) && has(c[4]) && has(c[5]));
            g.save();
            if (turns.length) { // (cut away the other side's half of each corner it shares)
              g.beginPath(); g.rect(X0, Y0, TILE, TILE);
              for (const [c] of turns) half(c, !horiz);
              g.clip('evenodd');
            }
            g.drawImage(owns[i], X0, Y0, TILE, TILE);
            g.restore();
          });
          for (const [c, [, , , , h, v]] of Object.entries(CORNERS)) { // the rim turning the other way round this tile's corner
            const [dx, dy] = { nw: [-1, -1], ne: [1, -1], se: [1, 1], sw: [-1, 1] }[c];
            if (!open(dx, dy) || open(dx, 0) || open(0, dy)) continue;
            const ph = pictureOf(h), pv = pictureOf(v);
            if (!ph || !pv) continue;
            for (const [pic, hWins] of [[ph, true], [pv, false]]) {
              g.save(); g.beginPath(); half(c, hWins); g.clip(); g.drawImage(pic, X0, Y0, TILE, TILE); g.restore();
            }
          }
          const f = here === 'grass' && owns.some(Boolean) && Sprites.grassFringe && Sprites.grassFringe();
          if (f) { // the top's grass grows up over the stones' inner side (kept off the stones of the other sides)
            g.save();
            g.beginPath();
            g.rect(ox + x * TILE + (has('w') ? B : 0), oy + y * TILE + (has('n') ? B : 0), TILE - (has('w') ? B : 0) - (has('e') ? B : 0), TILE - (has('n') ? B : 0) - (has('s') ? B : 0));
            g.clip();
            sides.forEach(([d], i) => {
              if (!owns[i]) return;
              const piece = (((x * 3 + y * 5 + i) % f.pieces) + f.pieces) % f.pieces, fw = f.res * TILE;
              g.save();
              g.translate(ox + x * TILE + TILE / 2, oy + y * TILE + TILE / 2);
              g.rotate(({ n: 0, e: 1, s: 2, w: 3 })[d] * Math.PI / 2);
              g.drawImage(f.img, piece * fw, 0, fw, f.height, -TILE / 2, -TILE / 2 + B - f.reach, TILE, f.height / f.res);
              g.restore();
            });
            g.restore();
            // the blades over the stones: drawn again, only where the stones are, so they cross the stones' lower edge
            sides.forEach(([d], i) => {
              if (!owns[i]) return;
              const piece = (((x * 3 + y * 5 + i) % f.pieces) + f.pieces) % f.pieces, fw = f.res * TILE;
              g.save();
              g.translate(ox + x * TILE + TILE / 2, oy + y * TILE + TILE / 2);
              g.rotate(({ n: 0, e: 1, s: 2, w: 3 })[d] * Math.PI / 2);
              g.beginPath(); g.rect(-TILE / 2 + B, -TILE / 2 + B - 6, TILE - 2 * B, 6); g.clip(); // (not into the corners, where the stones turn)
              g.drawImage(f.img, piece * fw, 0, fw, f.height, -TILE / 2, -TILE / 2 + B - f.reach, TILE, f.height / f.res);
              g.restore();
            });
          }
        }

        // The rim of stones from its own picture, drawn from each open tile (nothing on this floor) beside a mountain top:
        // each side's stones lie in this tile against the edge they belong to, so the top keeps all of its ground and the
        // rim joins it exactly. Where two sides meet in a corner of this tile (the top turning round it), each keeps its
        // half of the corner on the diagonal; a top's outer corner (only the diagonal neighbour is top) is filled from
        // its two sides the same way. The top's grass grows over the stones' inner edge.
        if (ownRim) {
          // open: nothing on this floor, or only the top of a path up (a ramp's or steps' top, which shows what's below)
          const isOpen = (x, y) => {
            if (x < 0 || y < 0 || x >= map.width || y >= map.height) return false;
            const t = tileAt(x, y);
            return !t || (SEE_THROUGH.has(t.ground) && !t.items.length);
          };
          const topAt = (x, y) => { // the ground of a mountain top's tile (as it shows), or null
            const t = tileAt(x, y);
            if (!t) return null;
            const id = t.items.some(i => THINGS[i].wall === 'thin') ? groundShown(x, y, t) : groundAt(x, y);
            return Sprites.hasLip(id) ? id : null;
          };
          const fringe = Sprites.grassFringe && Sprites.grassFringe();
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            if (!isOpen(x, y)) continue;
            let mask = EAVE_NEIGHBOURS.map(([dx, dy]) => (topAt(x + dx, y + dy) ? '1' : '0')).join(''); // (n e s w ne se sw nw)
            const t = tileAt(x, y);
            if (t && t.ground === 'steps_top') continue; // (stone steps have their own stone sides)
            // no corner turning round into the foot of a path up beside it (its top on this floor shows the path below)
            const pathUp = (dx, dy) => { const n = tileAt(x + dx, y + dy); return !!(n && SEE_THROUGH.has(n.ground)); };
            mask = [...mask].map((c, i) => (i >= 4 && c === '1' && (pathUp(EAVE_NEIGHBOURS[i][0], 0) || pathUp(0, EAVE_NEIGHBOURS[i][1])) ? '0' : c)).join('');
            if (t) { // a ramp's top: no rim on the side it leads onto (north, or else west), nor round its corners there
              const up = tileAt(x, y - 1) ? 0 : tileAt(x - 1, y) ? 3 : -1;
              if (up >= 0) mask = [...mask].map((c, i) => (i === up || (up === 0 ? i === 4 || i === 7 : i === 6 || i === 7) ? '0' : c)).join('');
            }
            if (!mask.includes('1')) continue;
            const X0 = ox + x * TILE, Y0 = oy + y * TILE;
            g.drawImage(Sprites.rimTile(mask, x, y), X0, Y0, TILE, TILE);
            // the top's grass growing over the stones' inner edge, along each straight side (kept out of the corners,
            // where another side turns: the stones are one band there)
            if (!fringe) continue;
            [[0, -1, 's'], [1, 0, 'w'], [0, 1, 'n'], [-1, 0, 'e']].forEach(([dx, dy, side], k) => {
              if (mask[k] !== '1' || topAt(x + dx, y + dy) !== 'grass') return;
              const f = fringe, piece = ((((x + dx) * 3 + (y + dy) * 5 + k) % f.pieces) + f.pieces) % f.pieces, fw = f.res * TILE;
              // kept to this tile, and out of a corner where the side before or after it turns (both are tops there)
              const cut = 16;
              let cx0 = X0, cy0 = Y0, cx1 = X0 + TILE, cy1 = Y0 + TILE;
              if (dx === 0) { if (mask[3] === '1') cx0 += cut; if (mask[1] === '1') cx1 -= cut; }
              else { if (mask[0] === '1') cy0 += cut; if (mask[2] === '1') cy1 -= cut; }
              g.save();
              g.beginPath(); g.rect(cx0, cy0, cx1 - cx0, cy1 - cy0); g.clip();
              // drawn from the top's tile: its edge on our side is the blades' ground line, the blades reach out over the stones
              g.translate(X0 + dx * TILE + TILE / 2, Y0 + dy * TILE + TILE / 2);
              g.rotate(({ n: 0, e: 1, s: 2, w: 3 })[side] * Math.PI / 2);
              g.drawImage(f.img, piece * fw, 0, fw, f.height, -TILE / 2, -TILE / 2 - f.reach, TILE, f.height / f.res);
              g.restore();
            });
          }
        }

        // Rugs are floor objects: paint them before furniture, walls and creatures.
        const rugAt = (x, y) => { const t = tileAt(x, y); return !!t && t.items.includes('carpet_rug'); };
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
          if (!rugAt(x, y)) continue;
          const shape = [[0, -1], [1, 0], [0, 1], [-1, 0]]
            .map(([dx, dy]) => rugAt(x + dx, y + dy) ? '1' : '0').join('');
          g.drawImage(Sprites.thing('carpet_rug', x, y, v.time, shape), ox + x * TILE, oy + y * TILE);
        }
        // Mosaics laid in the floor, several tiles across: each drawn whole from its centre tile, kept to this part.
        g.save();
        g.beginPath(); g.rect(ox + gx0 * TILE, oy + gy0 * TILE, (gx1 - gx0 + 1) * TILE, (gy1 - gy0 + 1) * TILE); g.clip();
        for (let y = gy0 - MOSAIC_REACH; y <= gy1 + MOSAIC_REACH; y++) for (let x = gx0 - MOSAIC_REACH; x <= gx1 + MOSAIC_REACH; x++) {
          const t = tileAt(x, y);
          if (t) for (const id of t.items) {
            const n = THINGS[id].mosaic, img = n && Sprites.mosaic(id);
            if (img) { // (at 2 pixels a world pixel, centred on its tile: its picture can reach past its tiles with its shadow)
              const w = img.naturalWidth / 2, h = img.naturalHeight / 2;
              g.drawImage(img, ox + (x + 0.5) * TILE - w / 2, oy + (y + 0.5) * TILE - h / 2, w, h);
            }
          }
        }
        g.restore();
      };
      Render.ground(g, map, z, v, ox, oy, gx0, gx1, gy0, gy1, x0, x1, y0, y1, 0, groundPass, beyond, prepare);
      if (prepare) continue; // (never lifted)
      // The water ripples: a picture of its loop over the still water kept in the chunks, once that picture is made
      // (between frames: until then it lies still). Water by a shore, a quay or a bridge has its borders drawn again
      // over the ripples.
      if (Sprites.WATER_MOVES && !Render.skip('water')) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
        if (groundAt(x, y) !== 'water' || wallAt(x, y)) continue;
        const f = Sprites.waterFrame(x, y, v.time);
        if (!f) continue;
        let open = true;
        for (let dy = -1; dy <= 1 && open; dy++) for (let dx = -1; dx <= 1; dx++) if (groundAt(x + dx, y + dy) !== 'water' || wallAt(x + dx, y + dy)) { open = false; break; }
        if (open) { g.drawImage(f, ox + x * TILE, oy + y * TILE); continue; }
        // (its borders over the ripples: drawn once into a picture of the tile and kept, not worked out every frame.
        // Made only while the frame has time for it, as the chunks are: a shore coming into view by the dozen made them
        // all in one frame, a stall; until its picture is made the tile's water lies still a moment, borders and all)
        const key = `${z}:${x}:${y}`, R = Render.CHUNK_RES;
        let over = Render.shoreTiles.get(key);
        if (over) { Render.shoreTiles.delete(key); Render.shoreTiles.set(key, over); } // (the most recently used last)
        else {
          if (performance.now() > Render.budget) continue;
          // (too many kept: the least recently used go, a few at a time, not all at once)
          for (const k of Render.shoreTiles.keys()) { if (Render.shoreTiles.size <= 600) break; Render.shoreTiles.delete(k); }
          over = document.createElement('canvas'); over.width = over.height = TILE * R;
          const og = over.getContext('2d'); og.scale(R, R); og.imageSmoothingEnabled = false;
          groundPass(og, -x * TILE, -y * TILE, x, x, y, y, x, x, y, y, 0, true);
          Render.shoreTiles.set(key, over);
        }
        g.drawImage(f, ox + x * TILE, oy + y * TILE);
        g.drawImage(over, ox + x * TILE, oy + y * TILE, TILE, TILE);
      }
      // a land tile with a corner rounded off into the water: the ripples move there too (only on the water's part)
      if (Sprites.WATER_MOVES && !Render.skip('water')) for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++) {
        const round = groundAt(x, y) !== 'water' && roundShoreAt(x, y);
        if (!round) continue;
        const f = Sprites.waterFrame(x, y, v.time), clip = f && Sprites.roundRipples(round.bits, f);
        if (!clip) continue;
        g.drawImage(clip, ox + x * TILE, oy + y * TILE, TILE, TILE);
        g.drawImage(Sprites.roundShore(round.bits, 0), ox + x * TILE, oy + y * TILE, TILE, TILE);
        g.drawImage(Sprites.roundLand(round.bits, round.grounds, x, y, false), ox + x * TILE, oy + y * TILE, TILE, TILE);
      }
      if (v.afterGround && !Render.skip('fx')) v.afterGround(g, ox, oy, z, gx0, gx1, gy0, gy1, groundAt);
      if (v.onFloor) v.onFloor(g, ox, oy, z); // marks on the floor itself (where you're walking): under everything on it

      const objects = byFloor.get(z);
      // A block (rock, a town wall) with blocks south, east and south-east of it, and the floor above drawn over its top,
      // can't be seen at all: its faces lie under its neighbours' tops and its top under the ground above. Inside a
      // mountain that's most of them: only the outer ones are drawn.
      const above = z < v.maxZ ? map.floors[z + 1] : null;
      const blockAt = (bx, by) => { const t = tileAt(bx, by); return !!t && t.items.some(id => THINGS[id].wall === 'block'); };
      const buried = (bx, by) => {
        if (!above || bx < 0 || by < 0 || bx >= map.width || by >= map.height) return false;
        const up = above[by * map.width + bx], gid = up && up.ground;
        return !!gid && !SEE_THROUGH.has(gid) && !THINGS[gid].roof && blockAt(bx, by + 1) && blockAt(bx + 1, by) && blockAt(bx + 1, by + 1);
      };
      // Grass grows up round the foot of what stands next to it: blades over the bottom of the thing north or west of a
      // grass tile (its south or east face), so it stands in the grass instead of on it (Sprites.grassFringe)
      // (what fills its tile to the edge: walls, rock sides, a statue's plinth... - not a tree, whose trunk stands in the middle)
      const standing = (sx, sy) => {
        const n = tileAt(sx, sy);
        if (!n || !n.items.length) return false;
        const sig = n.items.length === 1 ? n.items[0] : n.items.join(','), memo = STANDING.get(n); // (worked out once per tile's things)
        if (memo && memo.sig === sig) return memo.val;
        const val = n.items.some(id => { const d = THINGS[id]; return (d.wall && !d.onWall && !d.roof) || Sprites.fillsTile(id); });
        STANDING.set(n, { sig, val });
        return val;
      };
      let fringe = !Render.skip('fringe') && Sprites.grassFringe && Sprites.grassFringe(); // (the blades over things' feet: drawn each frame)
      if (fringe && !Render.skip('grade')) fringe = { ...fringe, img: Render.gradedCopy(fringe.img) }; // (graded as the grass under it)
      // Stairs are pictures wider than their tile: a wall beside them that is drawn after them (east, or south-west) would cut a
      // piece out, so they wait until that wall is drawn (late, by the wall's tile)
      const late = new Map();
      // The roofs that stand up, each drawn whole once its southmost row is done (what stands behind it is drawn by then,
      // and it rises over that), with what stands on it (a chimney) raised to the slope's height there
      // (one over the building you look into at a window or door is lifted away whole, the verge sticking out past it too)
      const L = lifted ? v.lift : null, inLift = r => L && r.x1 >= L.x0 - 1 && r.x0 <= L.x1 + 1 && r.y1 >= L.y0 - 1 && r.y0 <= L.y1 + 1;
      const raised = raisedRoofs(map).list.filter(r => r.z === z && r.y1 >= y0 && r.x1 >= x0 - 2 && r.x0 <= x1 + 2 && !inLift(r));
      const raise = r => {
        const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, img = Sprites.raisedRoof(r.id, w, h);
        g.imageSmoothingEnabled = true;
        if (r.holes.length) { // (not over the floor of what rises through it: that stays open, its walls drawn after)
          g.save(); g.beginPath(); g.rect(ox + r.x0 * TILE - img.mx, oy + r.y0 * TILE - img.my, img.w, img.h);
          for (const [hx, hy] of r.holes) g.rect(ox + hx * TILE, oy + hy * TILE, TILE, TILE);
          g.clip('evenodd');
        }
        g.drawImage(img, ox + r.x0 * TILE - img.mx, oy + r.y0 * TILE - img.my, img.w, img.h);
        if (r.holes.length) g.restore();
        g.imageSmoothingEnabled = false;
        for (let ty = r.y0; ty <= r.y1; ty++) for (let tx = r.x0; tx <= r.x1; tx++) {
          const t = tileAt(tx, ty);
          if (!t || raisedAt(map, tx, ty, r.z) !== r) continue; // (only what stands on the roof itself, not what rises through it)
          const up = Math.round(Sprites.raisedRoofHeight(w, h, (tx - r.x0 + 0.5) * TILE, (ty - r.y0 + 0.75) * TILE));
          for (const id of t.items) {
            const img2 = Sprites.thing(id, tx, ty, v.time), iw = Sprites.w(img2), ih = Sprites.h(img2);
            if (img2.res > 1) g.imageSmoothingEnabled = true;
            g.drawImage(img2, ox + tx * TILE - (iw - TILE) - up, oy + ty * TILE - (ih - TILE) - up, iw, ih);
            g.imageSmoothingEnabled = false;
          }
        }
      };
      const isWall = (wx, wy) => wx >= x0 && wx <= x1 && wy <= y1 && (tileAt(wx, wy)?.items || []).some(id => { const d = THINGS[id]; return d.wall && !d.onWall && !d.roof; });
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = floor[y * map.width + x];
        if (t && fringe && t.ground === 'grass' && !standing(x, y)) {
          const f = fringe, piece = (((x + y * 7) % f.pieces) + f.pieces) % f.pieces, fw = f.res * TILE, fh = f.height;
          // (only as far along the edge as the face stands there: a thin wall that doesn't go on west - or north - ends
          // its face a wall's thickness from the corner, and the blades end with it)
          const thin = (tx, ty) => { const w = wallAt(tx, ty); return !!w && THINGS[w].wall === 'thin'; };
          const from = (sx, sy, bx, by) => (thin(sx, sy) && !wallAt(bx, by) ? FRINGE_WALL_END : 0);
          if (standing(x, y - 1)) {
            const s0 = from(x, y - 1, x - 1, y - 1);
            g.drawImage(f.img, piece * fw + s0 * f.res, 0, fw - s0 * f.res, fh, ox + x * TILE + s0, oy + y * TILE - f.reach, TILE - s0, fh / f.res);
          }
          if (standing(x - 1, y)) { // (turned: the blades and their shadow along the east face)
            const s0 = from(x - 1, y, x - 1, y - 1);
            g.save();
            g.transform(0, 1 / f.res, 1 / f.res, 0, ox + x * TILE - f.reach, oy + y * TILE);
            g.drawImage(f.img, ((piece + 5) % f.pieces) * fw + s0 * f.res, 0, fw - s0 * f.res, fh, s0 * f.res, 0, fw - s0 * f.res, fh);
            g.restore();
          }
        }
        // the thick posts at a wooden bridge's corners, where its edge beams meet the land (Sprites.bridgePost)
        const post = t && (t.ground === 'bridge_ew' || t.ground === 'bridge_ns') && Sprites.bridgePost && Sprites.bridgePost();
        if (post) {
          const id = t.ground, ns = id === 'bridge_ns', same = (bx, by) => groundAt(bx, by) === id;
          // (ends: along the way you cross it; edges: its sides, where a beam runs)
          const ends = ns ? [[0, -1, same(x, y - 1)], [0, 1, same(x, y + 1)]] : [[-1, 0, same(x - 1, y)], [1, 0, same(x + 1, y)]];
          const edges = ns ? [[-1, 0, same(x - 1, y)], [1, 0, same(x + 1, y)]] : [[0, -1, same(x, y - 1)], [0, 1, same(x, y + 1)]];
          for (const [ex, ey, eSame] of ends) for (const [sx, sy, sSame] of edges) {
            if (eSame || sSame) continue;
            // the corner: the end's edge of the tile, along the beam's middle (5.5 world pixels in from the side)
            const cx = ox + x * TILE + (ex ? (ex < 0 ? 0 : TILE) : (sx < 0 ? 5.5 : TILE - 5.5));
            const cy = oy + y * TILE + (ey ? (ey < 0 ? 0 : TILE) : (sy < 0 ? 5.5 : TILE - 5.5));
            g.drawImage(post.img, cx - post.ax, cy - post.ay, post.w, post.h);
          }
        }
        if (t && !(t.ground && THINGS[t.ground].roof && raisedAt(map, x, y, z))) { // (what's on a raised roof stands on it: see raised below)
          let wallShape = null;
          for (const id of t.items) {
            if (id === 'carpet_rug') continue;
            const def = THINGS[id];
            if (def.mosaic && Sprites.mosaic(id)) continue; // (drawn with the ground)
            if (def.wall === 'block' && t.items.length === 1 && buried(x, y)) continue;
            let shape, material;
            if (def.wall === 'thin') {
              const sides = [wallAt(x - 1, y), wallAt(x, y - 1), wallAt(x, y + 1), wallAt(x + 1, y)]; // w n s e
              shape = wallShape = sides.map(w => (w ? '1' : '0')).join('');
              // which of its faces (east, south) look into a building (a roof over the tile in front of it): a wall's own
              // pictures can have an inside and an outside (see wallFromPictures)
              const roofed = (rx, ry) => { const up = map.floors[z + 1], t2 = up && up[ry * map.width + rx]; return !!(t2 && t2.ground && THINGS[t2.ground].roof); };
              shape += `:${roofed(x + 1, y) ? 'i' : 'o'}${roofed(x, y + 1) ? 'i' : 'o'}`;
              const plain = w => w && THINGS[w].wall === 'thin' && !(THINGS[THINGS[w].sprite || w] || {}).toggle && !(THINGS[w].sprite || w).startsWith('door');
              const wall = sides.find(plain);
              material = wall ? THINGS[wall].sprite || wall : 'wall_stone';
            } else if (def.onWall) {
              shape = wallShape || '1000';
            } else if (def.wall === 'block') { // a mountain side: whether more of it stands south and east (its open corners are rounded)
              const blockAt = (bx, by) => { const w = wallAt(bx, by); return w && THINGS[w].wall === 'block' ? '1' : '0'; };
              shape = blockAt(x, y + 1) + blockAt(x + 1, y);
              if (id === 'rampart') { // the town wall: which of its edges are outer (the battlements on its walkway above)
                const up = map.floors[z + 1], t2 = up && up[y * map.width + x];
                shape += `:${t2 ? t2.items.filter(i => i.startsWith('battlement_')).map(i => i.slice(-1)).join('') : ''}`;
              }
            } else if (id === 'steps') { // a flight of steps several tiles wide: its ends and its middle
              const stepsAt = sx => { const n = tileAt(sx, y); return n && n.items.includes('steps') ? '1' : '0'; };
              shape = stepsAt(x - 1) + stepsAt(x + 1);
            } else if (id === 'stairs_up' || id === 'stairs_down') { // stairs of the floor they stand on: wood in a house, stone in a tower or the crypt
              shape = t.ground === 'wood' ? 'wood' : 'stone';
            } else if (id === 'fence') { // fences join up with the fences next to them
              const fenceAt = (fx, fy) => { const n = tileAt(fx, fy); return n && n.items.includes('fence') ? '1' : '0'; };
              shape = fenceAt(x - 1, y) + fenceAt(x, y - 1) + fenceAt(x, y + 1) + fenceAt(x + 1, y);
            }
            const img = Sprites.thing(id, x, y, v.time, shape, material), iw = Sprites.w(img), ih = Sprites.h(img), lift = iw - TILE, rise = ih - TILE; // tall things rise up-left
            if (GROWING.has(id) && !Render.skip('grade')) Render.gradeOnce(img); // (a plant graded as the ground it grows in)
            if (id === 'stairs_up' || id === 'stairs_down') {
              const wait = isWall(x - 1, y + 1) ? (y + 1) * map.width + x - 1 : isWall(x + 1, y) ? y * map.width + x + 1 : -1;
              const draw = (dx, dy) => { g.imageSmoothingEnabled = img.res > 1; g.drawImage(img, dx, dy, iw, ih); g.imageSmoothingEnabled = false; };
              if (wait >= 0) {
                const dx = ox + x * TILE - lift, dy = oy + y * TILE - rise;
                if (!late.has(wait)) late.set(wait, []);
                late.get(wait).push(() => draw(dx, dy));
              } else draw(ox + x * TILE - lift, oy + y * TILE - rise);
              continue;
            }
            const fine = img.res > 1; // (a picture finer than a pixel a world pixel: drawn at its world size, smoothly)
            if (fine) g.imageSmoothingEnabled = true;
            const st = v.seeThrough, hides = def.tall && !def.wall && st && st.z === z && st.x >= x - 1 && st.x <= x && st.y >= y - 1 && st.y <= y && !(st.x === x && st.y === y);
            if (hides) g.globalAlpha = 0.45;
            if (v.wind && SWAYING.has(id)) { // anchored at its foot, its top sways
              const bx = ox + x * TILE + TILE / 2, by = oy + y * TILE + TILE - 2;
              const lean = v.wind * Math.sin(v.time / 700 + x * 0.9 + y * 1.7) * (id === 'tallgrass' ? 0.12 : 0.035);
              g.save();
              g.translate(bx, by);
              g.transform(1, 0, -lean, 1, 0, 0);
              g.translate(-bx, -by);
              g.drawImage(img, ox + x * TILE - lift, oy + y * TILE - rise, iw, ih); // (at its world size, however fine the picture)
              g.restore();
            } else g.drawImage(img, ox + x * TILE - lift, oy + y * TILE - rise, iw, ih);
            if (hides) g.globalAlpha = 1;
            if (fine) g.imageSmoothingEnabled = false;
          }
        }
        const waiting = late.size && late.get(y * map.width + x);
        if (waiting) for (const draw of waiting) draw();
        const here = objects && objects.get(y * map.width + x);
        if (here) for (const o of here) {
          // (a picture has its tile in its bottom right; one with rx has that much of it right of its tile: a strike's weapon)
          const iw = Sprites.w(o.img), ih = Sprites.h(o.img), liftX = iw - TILE - (o.img.rx || 0) + (o.lift || 0), liftY = ih - TILE + (o.lift || 0);
          if (o.alpha !== undefined) g.globalAlpha = o.alpha;
          const px = Math.round(ox + (o.vx ?? o.x) * TILE - liftX), py = Math.round(oy + (o.vy ?? o.y) * TILE - liftY);
          // a figure from a sheet stands on its contact shadow: flat on the ground under its feet (where its picture says
          // they are, Sprites: feetOf), one kept picture per width; not slanted, not lifted (it's on the floor, the figure
          // stands up off it). Code-drawn creatures draw their own.
          const feet = o.slant && o.img.feet;
          if (feet && !Render.skip('contact')) {
            const sh = Sprites.contactShadow(feet.w, feet.painted), fx = px + feet.x, fy = py + feet.y - 0.5;
            g.drawImage(sh, fx - sh.cw / 2, fy - sh.ch / 2, sh.cw, sh.ch);
          }
          if (o.slant) Render.slanted(g, o.img, px, py, () => { // creatures: round, with depth, standing in the slant
            g.drawImage(Render.CREATURE_DEPTH ? Render.roundOf(o.img) : o.img, px, py, iw, ih);
            if (o.flash > 0) { g.globalAlpha = o.flash; g.drawImage(Sprites.silhouette(o.img), px, py, iw, ih); }
          });
          else {
            g.drawImage(o.img, px, py, iw, ih);
            if (o.flash > 0) { g.globalAlpha = o.flash; g.drawImage(Sprites.silhouette(o.img), px, py, iw, ih); }
          }
          g.globalAlpha = 1;
        }
        if (x === x1 && raised.length) for (const r of raised) if (Math.min(Math.max(r.drawY, y0), y1) === y) raise(r);
      }
      if (lifted) g.restore();
    }
  },
};


