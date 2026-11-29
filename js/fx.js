'use strict';
// How the world looks and feels around the game. Nothing here changes the game itself;
// it only draws (and listens). Online, everyone sees the same light, weather and seasons:
// they follow the shared clock and the real date.
//  - light: dawn, day, dusk and a deep blue night; warm pools of light round fires,
//    lamps and windows, cold glows of crystals and portals; clouds drifting over the land
//  - weather by region: snow and blizzards in the north, rain and thunder in the fen and
//    the jungle, sandstorms in the desert, ash and embers by the volcano
//  - the seasons: blossom in spring, fireflies in summer, falling leaves in autumn, snow in winter
//  - life: butterflies, birds that take off as you come close, jumping fish, gulls over the
//    sea; trees and grass swaying in the wind (render.js)
//  - fights: hits flash and knock back, big hits shake the screen, spells leave sparks,
//    and whatever dies bursts and fades
//  - footprints in snow and sand, dust on the roads, splashes in the fen
//  - the name of a place, large across the screen, as you arrive

const Fx = (() => {
  const MAX = 480;
  const parts = [];  // particles, in world pixels: { x, y, z, vx, vy, age, life, size, color, glow, kind }
  const prints = []; // footprints: { x, y, z, dir, at }
  const stains = []; // blood where someone was hit: { x, y, z, at, kind, v }
  const STAIN_TIME = 20000;
  const BLOOD = { red: ['#6a0a0a', '#9a1212', '#c82222'], green: ['#345e12', '#4f8a1a', '#79b232'] };
  const seen = new WeakSet(); // effects that have had their particles
  const known = new Map(); // creature id -> { hp, flash, kx, ky, x, y, z, img, dead }
  const ghosts = []; // what just died, fading: { x, y, z, img, at }
  const birds = [];  // { x, y, z, vx, vy, flying, at }
  const steps = new Map(); // creature id -> the tile it was last on
  let shake = 0, shakeAt = 0, thunderAt = -1e9, nextThunder = 0, banner = null, place = '', placeCheck = 0;
  let climate = { kind: 'green', water: 0, flowers: [], waters: [], grass: [], underground: false }, climateAt = -1e9;

  const add = p => { if (parts.length < MAX) parts.push({ age: 0, glow: false, size: 1.5, vx: 0, vy: 0, ...p }); };
  const tileAt = (x, y, z) => map.get(x, y, z);
  const groundAt = (x, y, z) => (tileAt(x, y, z) || {}).ground;

  // ---- where we are: the climate around you, the season, the weather ------------------------
  function readClimate() {
    const z = player.z, counts = {}, flowers = [], waters = [], grass = [];
    let n = 0;
    for (let y = player.y - 9; y <= player.y + 9; y += 1) for (let x = player.x - 12; x <= player.x + 12; x += 1) {
      const t = tileAt(x, y, z);
      if (!t || !t.ground) continue;
      n++;
      counts[t.ground] = (counts[t.ground] || 0) + 1;
      if (t.ground === 'water') waters.push([x, y]);
      if (t.items.includes('flowers')) flowers.push([x, y]);
      if ((t.ground === 'grass' || t.ground === 'jungle') && !t.items.length) grass.push([x, y]);
    }
    const share = id => (counts[id] || 0) / Math.max(1, n);
    // hot ground anywhere near (sand, sandstone, ash, lava, jungle): never any snow here
    const hot = share('sand') + share('sandstone') + share('ash') + share('lava') + share('jungle'), cold = share('snow') + share('ice');
    const kind = cold > 0.25 && cold > hot ? 'frost' : share('ash') + share('lava') > 0.25 ? 'volcano' : share('sand') + share('sandstone') > 0.25 ? 'desert'
      : share('swamp') > 0.2 ? 'swamp' : share('jungle') > 0.25 ? 'jungle' : 'green';
    // (and what kind of place it is for the colour grading, see grade: a temple's hall, the woods, a town, outdoors)
    let trees = 0;
    for (let y = player.y - 6; y <= player.y + 6; y++) for (let x = player.x - 8; x <= player.x + 8; x++) { const t = tileAt(x, y, z); if (t && t.items.some(id => id === 'tree' || id === 'pine')) trees++; }
    const here = tileAt(player.x, player.y, z), roofed = !!tileAt(player.x, player.y, z + 1);
    const place = z < map.surfaceZ ? 'underground' : roofed && here && (here.ground === 'marble' || here.ground === 'marble_check') ? 'temple' : trees > 18 ? 'forest' : nearTown() ? 'town' : 'wild';
    return { kind, hot, water: share('water'), flowers, waters, grass, underground: z < map.surfaceZ, town: nearTown(), place };
  }
  const nearTown = () => typeof MAP_TOWNS !== 'undefined' && MAP_TOWNS.some(([, x, y, z]) => z === map.surfaceZ && Math.abs(x - player.x) < 26 && Math.abs(y - player.y) < 22);

  // By the real date, so it's the same season for everyone.
  function season() {
    const m = new Date().getMonth();
    return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  }
  // Here and now: it follows the shared clock, so everyone in the region sees the same.
  function weather() {
    if (climate.underground) return null;
    const t = now / 60000, wave = k => (Math.sin(t / 6.1 + k) + Math.sin(t / 2.7 + k * 2.3)) / 2;
    const k = climate.kind;
    if (k === 'volcano') return { kind: 'ash', strength: 0.6 + 0.4 * wave(1) };
    if (k === 'frost') return { kind: 'snow', strength: wave(2) > 0.55 ? 1 : 0.35 };
    if (k === 'desert') { const w = wave(3); return w > 0.5 ? { kind: 'sand', strength: Math.min(1, (w - 0.5) * 2.5) } : null; }
    if (k === 'swamp' || k === 'jungle') { const w = wave(4); return w > 0 ? { kind: 'rain', strength: Math.min(1, w * 1.6), thunder: w > 0.55 } : null; }
    const w = wave(5), winter = season() === 'winter' && climate.hot < 0.05; // no snow anywhere near sand or jungle
    if (w < 0.45) return winter ? { kind: 'snow', strength: 0.25 } : null;
    return { kind: winter ? 'snow' : 'rain', strength: Math.min(1, (w - 0.45) * 2.2), thunder: w > 0.85 };
  }
  // How hard the wind blows trees and grass about.
  // How much snow lies on the roofs: it settles while it snows, and melts slowly after.
  // In the frozen north the roofs are always white.
  let snowCover = 0, snowAt = 0;
  function roofSnow() {
    const dt = Math.max(0, Math.min(1000, now - snowAt)), w = weather();
    snowAt = now;
    if (climate.underground) return snowCover;
    if (climate.kind === 'frost') snowCover = Math.min(1, snowCover + dt / 4000);
    else if (w && w.kind === 'snow') snowCover = Math.min(1, snowCover + (dt * w.strength) / 40000);
    else if (climate.hot > 0.05 || climate.kind !== 'green') snowCover = 0; // somewhere warm: no snow on the roofs, not even what you brought
    else snowCover = Math.max(0, snowCover - dt / 150000);
    return snowCover;
  }
  function wind() {
    const w = weather();
    return climate.underground ? 0 : 1 + (w ? w.strength * (w.kind === 'sand' || w.kind === 'snow' ? 2 : 1.5) : 0);
  }

  // ---- every frame: weather, life, footprints, the punch of fights ---------------------------
  let last = 0;
  function frame(view) {
    const dt = Math.min(100, Math.max(0, now - last));
    last = now;
    if (now - climateAt > 600) { climate = readClimate(); climateAt = now; }
    const z = player.z, W0 = view.cx - view.w / 2, H0 = view.cy - view.h / 2;
    const inView = () => [W0 + Math.random() * view.w, H0 + Math.random() * view.h];
    const day = daylight(), sea = season(), w = weather();

    // the weather
    if (w) {
      const n = Math.round(w.strength * (w.kind === 'rain' ? 11 : w.kind === 'sand' ? 6 : 3) * (dt / 16));
      for (let i = 0; i < n && parts.length < MAX - 140; i++) { // leave room for the fighting
        const [x, y] = inView();
        if (w.kind === 'rain') add({ kind: 'rain', x: x + 40, y: y - 90, z, vx: -2.4, vy: 12 + Math.random() * 3, life: 160 + Math.random() * 200, len: 7 + Math.random() * 8, color: `rgba(200,220,250,${0.45 + Math.random() * 0.4})`, splash: true });
        else if (w.kind === 'snow') add({ kind: 'snow', x, y: y - 40, z, vx: w.strength > 0.8 ? -2.6 : -0.3, vy: 0.45 + Math.random() * 0.6, life: 3400, size: 1 + Math.random() * 2.2, seed: Math.random() * 10, color: '#ffffff' });
        else if (w.kind === 'sand') add({ kind: 'sand', x: W0 + view.w + 10, y, z, vx: -7 - Math.random() * 5, vy: (Math.random() - 0.5) * 0.6, life: 1100, len: 4 + Math.random() * 9, color: `rgba(228,198,140,${0.35 + Math.random() * 0.4})` });
        else if (w.kind === 'ash') {
          if (Math.random() < 0.3) add({ kind: 'ember', x, y: y + 60, z, vx: (Math.random() - 0.5) * 0.5, vy: -0.6 - Math.random() * 0.8, life: 2600, size: 1.4, seed: Math.random() * 10, color: Math.random() < 0.5 ? '#ff8a20' : '#ffc850', glow: true });
          else add({ kind: 'snow', x, y: y - 30, z, vx: 0.3, vy: 0.3 + Math.random() * 0.3, life: 3200, size: 1 + Math.random(), seed: Math.random() * 10, color: '#6e6864' });
        }
      }
      if (w.thunder && now > nextThunder) {
        thunderAt = now;
        nextThunder = now + 9000 + Math.random() * 14000;
        if (typeof Sound !== 'undefined') Sound.play('thunder');
      }
    }
    // deep underground: dust drifting through your light, and water dripping now and then
    if (climate.underground) {
      if (Math.random() < dt / 160 && parts.filter(p => p.kind === 'mote').length < 24) {
        const a = Math.random() * Math.PI * 2, d = Math.random() * 3 * TILE;
        add({ kind: 'mote', x: player.x * TILE + 16 + Math.cos(a) * d, y: player.y * TILE + 16 + Math.sin(a) * d, z, vx: (Math.random() - 0.5) * 0.15, vy: -0.05 - Math.random() * 0.1, life: 4000, size: 1, seed: Math.random() * 10, color: 'rgba(255,240,210,0.5)', glow: true });
      }
      if (Math.random() < dt / 2500) { const [x, y] = inView(); add({ kind: 'drip', x, y: y - 60, z, vx: 0, vy: 5, life: 220, size: 1, color: 'rgba(160,200,240,0.8)', splash: true }); }
    }
    // the season
    if (!climate.underground && climate.kind === 'green' && Math.random() < dt / 260) {
      const [x, y] = inView();
      if (sea === 'autumn') add({ kind: 'leaf', x, y: y - 40, z, vx: -0.4, vy: 0.5, life: 4000, size: 2, color: ['#c8642a', '#e0a030', '#a83a20', '#d8b040'][Math.floor(Math.random() * 4)] });
      if (sea === 'spring') add({ kind: 'leaf', x, y: y - 40, z, vx: -0.3, vy: 0.4, life: 4000, size: 1.6, color: ['#f8c8d8', '#ffe0ea', '#f0a8c0'][Math.floor(Math.random() * 3)] });
    }
    // life: butterflies by the flowers, fireflies at night, fish in the water, gulls over the sea
    if (!climate.underground) {
      if (day > 0.7 && sea !== 'winter' && climate.flowers.length && Math.random() < dt / 900 && parts.filter(p => p.kind === 'butterfly').length < 5) {
        const [fx, fy] = climate.flowers[Math.floor(Math.random() * climate.flowers.length)];
        add({ kind: 'butterfly', x: fx * TILE + 16, y: fy * TILE + 12, z, life: 9000, size: 2, color: ['#f0e040', '#f08ad0', '#80c8ff', '#ffffff'][Math.floor(Math.random() * 4)], seed: Math.random() * 100 });
      }
      if (day < 0.5 && ['green', 'swamp', 'jungle'].includes(climate.kind) && Math.random() < dt / (sea === 'summer' ? 120 : 260) && parts.filter(p => p.kind === 'firefly').length < 30) {
        const [x, y] = inView();
        add({ kind: 'firefly', x, y, z, life: 6000, size: 1.5, color: '#e8ff80', glow: true, seed: Math.random() * 100 });
      }
      if (climate.waters.length > 4 && Math.random() < dt / 1800) {
        const [fx, fy] = climate.waters[Math.floor(Math.random() * climate.waters.length)];
        add({ kind: 'fish', x: fx * TILE + 16, y: fy * TILE + 18, z, vx: (Math.random() < 0.5 ? -1 : 1) * 0.5, life: 700, size: 3, color: '#c0d0e0' });
      }
      if (climate.water > 0.25 && day > 0.6 && parts.filter(p => p.kind === 'gull').length < 2 && Math.random() < dt / 3000) {
        const [x, y] = inView();
        add({ kind: 'gull', x, y, z, life: 14000, size: 3, color: '#f4f4f4', seed: Math.random() * 100, cx: x, cy: y });
      }
      // birds resting in the grass, until somebody comes close
      if (day > 0.6 && climate.grass.length && birds.filter(b => !b.flying).length < 4 && Math.random() < dt / 2500) {
        const [bx, by] = climate.grass[Math.floor(Math.random() * climate.grass.length)];
        if (Math.abs(bx - player.x) > 4 || Math.abs(by - player.y) > 4) birds.push({ x: bx * TILE + 8 + Math.random() * 16, y: by * TILE + 10 + Math.random() * 14, z, flying: false, vx: 0, vy: 0, at: now });
      }
    }
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      const people = players.filter(p => !p.dead && p.z === b.z);
      if (!b.flying && people.some(p => Math.hypot(p.x * TILE + 16 - b.x, p.y * TILE + 16 - b.y) < 3 * TILE)) {
        b.flying = true;
        b.vx = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 2);
        b.vy = -2 - Math.random() * 1.5;
        if (typeof Sound !== 'undefined') Sound.play('flutter');
      }
      if (b.flying) { b.x += b.vx * dt / 16; b.y += b.vy * dt / 16; b.vy *= 0.995; }
      if ((b.flying && now - b.at > 9000) || Math.abs(b.x / TILE - player.x) > 20 || Math.abs(b.y / TILE - player.y) > 16 || b.z !== player.z) birds.splice(i, 1);
      if (b.flying && b.at < now - 4000) b.at = now - 4000;
    }

    // spells and hits: each element its own particles along a missile's way, and a burst
    // with a shockwave where it lands; a sparkle of light rising
    for (const fx of effects) {
      if (fx.z !== z) continue;
      const t = (now - fx.start) / fx.dur;
      if (fx.kind === 'missile' && t >= 0 && t < 1 && fx.style !== 'arrow' && fx.style !== 'bolt') {
        const x = (fx.fx + (fx.tx - fx.fx) * t) * TILE + 16, y = (fx.fy + (fx.ty - fx.fy) * t) * TILE + 16, el = ELEMENTS[fx.style] || ELEMENTS.holy;
        for (let i = 0; i < 3; i++) element(el, x + (Math.random() - 0.5) * 5, y + (Math.random() - 0.5) * 5, z, 0.4);
      }
      if (seen.has(fx)) continue;
      if (fx.kind === 'burst') {
        seen.add(fx);
        const el = ELEMENTS[elementOf(fx.color)], x = fx.x * TILE + 16, y = fx.y * TILE + 16;
        if (fx.color === '#9cf') { // missed, blocked or shrugged off: a grey puff, no blood
          for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2, v = 0.4 + Math.random() * 0.8; add({ kind: 'dust', x, y: y + 2, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 0.5, life: 380, size: 2.4, color: 'rgba(200,215,230,0.75)' }); }
        } else if (!el) { // a plain blow: blood flies, and splashes on the ground (as in Tibia)
          const blood = bloodOf(fx.x, fx.y, z);
          if (blood === undefined) { // nobody there: just the swish of the blow in the dust
            for (let i = 0; i < 4; i++) { const a = Math.random() * Math.PI * 2, v = 0.3 + Math.random() * 0.6; add({ kind: 'dust', x, y: y + 6, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 0.3, life: 360, size: 2.2, color: 'rgba(190,180,160,0.55)' }); }
          } else {
            const colors = blood ? BLOOD[blood] : ['#d8d0c0', '#a8a090', '#f0e8d8']; // bones chip instead
            for (let i = 0; i < 7; i++) { const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 1.4; add({ kind: blood ? 'drop' : 'shard', x, y: y + 2, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 420, size: 1.6, color: colors[1 + (i % 2)] }); }
            if (blood) stain(fx.x, fx.y, z, blood);
          }
          add({ kind: 'ring', x, y: y + 4, z, life: 260, size: 4, grow: 14, color: 'rgba(255,255,255,0.5)' });
        } else {
          for (let i = 0; i < 14; i++) element(el, x, y, z, 1.6);
          add({ kind: 'ring', x, y: y + 4, z, life: 380, size: 4, grow: 22, color: el.colors[0] });
        }
      } else if (fx.kind === 'sparkle') {
        seen.add(fx);
        for (let i = 0; i < 10; i++) add({ kind: 'mote', x: fx.x * TILE + 6 + Math.random() * 20, y: fx.y * TILE + 22, z, vx: (Math.random() - 0.5) * 0.3, vy: -0.7 - Math.random() * 0.8, life: 900, size: 1.5, seed: Math.random() * 10, color: fx.color || '#fff6a0', glow: true });
      }
    }

    // a level up: a column of golden light, a ring, and the news across the screen
    if (lastLevel && player.level > lastLevel && player.level <= lastLevel + 2 && !player.dead) { // (not the jump to your level when you log in)
      const x = player.x * TILE + 16, y = player.y * TILE + 24;
      for (let i = 0; i < 40; i++) add({ kind: 'mote', x: x + (Math.random() - 0.5) * 22, y: y - Math.random() * 10, z, vx: (Math.random() - 0.5) * 0.3, vy: -1 - Math.random() * 1.8, life: 1400, size: 2, seed: Math.random() * 10, color: Math.random() < 0.5 ? '#ffe070' : '#fff6c0', glow: true });
      add({ kind: 'ring', x, y, z, life: 700, size: 6, grow: 40, color: '#ffe070' });
      add({ kind: 'column', x, y, z, life: 1300, size: 14, color: '#ffe8a0' });
      levelBanner = { text: `Level ${player.level}!`, at: now };
    }
    lastLevel = player.level;

    // particles move and grow old; raindrops and drips leave a ring where they land
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age > p.life || p.z !== z) {
        if (p.splash && p.z === z && parts.length < MAX - 20) add({ kind: 'ring', x: p.x, y: p.y, z, life: 280, size: 1, grow: 5, color: 'rgba(200,225,255,0.6)', flat: true });
        parts.splice(i, 1);
        continue;
      }
      const k = dt / 16;
      if (p.kind === 'butterfly') { p.x += Math.sin(p.age / 300 + p.seed) * 0.8 * k; p.y += Math.cos(p.age / 210 + p.seed * 2) * 0.6 * k - 0.05 * k; }
      else if (p.kind === 'firefly') { p.x += Math.sin(p.age / 700 + p.seed) * 0.3 * k; p.y += Math.cos(p.age / 900 + p.seed) * 0.25 * k; }
      else if (p.kind === 'gull') { p.x = p.cx + Math.cos(p.age / 1400 + p.seed) * 70; p.y = p.cy + Math.sin(p.age / 1400 + p.seed) * 30; }
      else if (p.kind === 'leaf') { p.x += (p.vx + Math.sin(p.age / 400) * 0.6) * k; p.y += p.vy * k; }
      else if (p.kind === 'fish' || p.kind === 'ring' || p.kind === 'column') { p.x += (p.vx || 0) * k; }
      else if (p.kind === 'snow' || p.kind === 'mote' || p.kind === 'ember' || p.kind === 'wisp') { p.x += (p.vx + Math.sin(p.age / 500 + p.seed) * 0.25) * k; p.y += p.vy * k; }
      else if (p.kind === 'flame') { p.x += p.vx * k; p.y += p.vy * k; p.vy -= 0.02 * k; p.size *= 0.985; }
      else if (p.kind === 'bubble') { p.x += Math.sin(p.age / 120 + p.seed) * 0.3 * k; p.y += p.vy * k; }
      else {
        p.x += p.vx * k;
        p.y += p.vy * k;
        if (p.kind === 'spark' || p.kind === 'dust' || p.kind === 'drop' || p.kind === 'shard') p.vy += 0.05 * k;
      }
    }
    for (let i = prints.length - 1; i >= 0; i--) if (now - prints[i].at > 12000) prints.splice(i, 1);
    while (stains.length && now - stains[0].at > STAIN_TIME) stains.shift();
    for (let i = ghosts.length - 1; i >= 0; i--) if (now - ghosts[i].at > 600) ghosts.splice(i, 1);

    // footprints, dust and splashes where people walk
    for (const c of [...players, ...monsters]) {
      if (c.dead || c.z !== z || Math.abs(c.x - player.x) > 14 || Math.abs(c.y - player.y) > 11) continue;
      const key = `${c.x},${c.y}`, was = steps.get(c.id);
      steps.set(c.id, key);
      if (!was || was === key) continue;
      const g = groundAt(c.x, c.y, z), x = c.x * TILE + 16, y = c.y * TILE + 26;
      if (['snow', 'sand', 'ash'].includes(g)) prints.push({ x, y, z, dir: c.dir, at: now, color: g === 'snow' ? 'rgba(150,170,200,0.55)' : g === 'ash' ? 'rgba(20,18,16,0.5)' : 'rgba(150,120,70,0.45)' });
      if (['dirt', 'gravel', 'sandstone', 'sand'].includes(g)) for (let i = 0; i < 3; i++) add({ kind: 'dust', x: x + (Math.random() - 0.5) * 10, y, z, vx: (Math.random() - 0.5) * 0.5, vy: -0.3 - Math.random() * 0.3, life: 500, size: 2, color: g === 'gravel' ? 'rgba(170,165,155,0.6)' : 'rgba(170,140,90,0.5)' });
      if (g === 'swamp') for (let i = 0; i < 4; i++) add({ kind: 'drop', x, y, z, vx: (Math.random() - 0.5) * 1.6, vy: -1.2 - Math.random(), life: 450, size: 1.4, color: 'rgba(120,150,110,0.8)' });
    }
    if (prints.length > 200) prints.splice(0, prints.length - 200);
    if (steps.size > 3000) steps.clear(); // monsters get new ids as they respawn: forget the old ones

    // where you are: the name across the screen as you arrive somewhere new
    if (now - placeCheck > 500) {
      placeCheck = now;
      const here = placeName();
      if (here && here !== place) banner = { name: here, at: now };
      if (here) place = here;
      else if (!placeNear()) place = '';
    }
  }
  // How each element looks flying and bursting: flames rise, ice shards fall, energy
  // crackles, earth and poison bubble up, holy light drifts, death trails wisps.
  const ELEMENTS = {
    fire: { colors: ['#ff7a20', '#ffb040', '#ff4a10'], kind: 'flame' },
    ice: { colors: ['#e8faff', '#a8e0ff', '#ffffff'], kind: 'shard' },
    energy: { colors: ['#e0b0ff', '#b070ff', '#ffffff'], kind: 'zap' },
    earth: { colors: ['#98e058', '#60c030', '#c8ff90'], kind: 'bubble' },
    poison: { colors: ['#98e058', '#60c030', '#c8ff90'], kind: 'bubble' },
    holy: { colors: ['#fff6b0', '#ffe070', '#ffffff'], kind: 'mote' },
    death: { colors: ['#b070d0', '#7040a0', '#e0b0ff'], kind: 'wisp' },
    magic: { colors: ['#a0c8ff', '#d0e4ff', '#ffffff'], kind: 'mote' },
    boulder: { colors: ['#9a9aa0', '#7a7a80', '#b0b0b8'], kind: 'dust' },
  };
  const elementOf = color => Object.keys(ELEMENT_COLORS).find(k => ELEMENT_COLORS[k] === color);
  function element(el, x, y, z, force) {
    const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * force, color = el.colors[Math.floor(Math.random() * el.colors.length)];
    const base = { x, y, z, color, seed: Math.random() * 10, glow: el.kind !== 'dust' };
    if (el.kind === 'flame') add({ ...base, kind: 'flame', vx: Math.cos(a) * v * 0.6, vy: -0.4 - Math.random() * force * 0.6, life: 520, size: 2.6 });
    else if (el.kind === 'shard') add({ ...base, kind: 'shard', vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 560, size: 2 });
    else if (el.kind === 'zap') add({ ...base, kind: 'zap', vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v * 1.4, life: 240, size: 1.5 });
    else if (el.kind === 'bubble') add({ ...base, kind: 'bubble', vx: 0, vy: -0.3 - Math.random() * 0.6, life: 800, size: 1.5 + Math.random() * 1.5, glow: false });
    else if (el.kind === 'wisp') add({ ...base, kind: 'wisp', vx: Math.cos(a) * v * 0.5, vy: -0.3 - Math.random() * 0.5, life: 900, size: 2 });
    else if (el.kind === 'dust') add({ ...base, kind: 'dust', vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life: 500, size: 2.5 });
    else add({ ...base, kind: 'mote', vx: Math.cos(a) * v * 0.5, vy: -0.4 - Math.random() * force * 0.5, life: 800, size: 1.8 });
  }
  let lastLevel = 0, levelBanner = null;

  // The named place you're in: a town, a sight, an island.
  function places() {
    const list = [];
    if (typeof MAP_TOWNS !== 'undefined' && (typeof builtinWorld === 'undefined' || builtinWorld)) {
      for (const [name, x, y, z] of MAP_TOWNS) list.push([name, x, y, z, name === 'Glintvault Bank' ? 8 : 24]);
      for (const [name, x, y, z] of MAP_SIGHTS) list.push([name, x, y, z, 14]);
      for (const l of map.labels || []) list.push([l.name, l.x, l.y, l.z, 12]);
    }
    return list;
  }
  // (On the starter island you're on the starter island, whatever lies close across the water.)
  const placeName = () => (places().find(([, x, y, z, r]) => z === player.z && Math.abs(x - player.x) <= r && Math.abs(y - player.y) <= r && onIsle({ x, y }) === onIsle(player)) || [])[0];
  const placeNear = () => places().some(([, x, y, z, r]) => z === player.z && Math.abs(x - player.x) <= r + 6 && Math.abs(y - player.y) <= r + 6);

  // ---- creatures: a white flash and a knock when hit; a burst and a fade when they die -------
  function creature(c, img) {
    let k = known.get(c.id);
    if (!k) { k = { hp: c.hp, flash: 0, kx: 0, ky: 0 }; known.set(c.id, k); }
    if (c.hp < k.hp && c.hp >= 0) {
      const lost = k.hp - c.hp;
      k.flash = 1;
      const dx = c === player ? 0 : Math.sign(c.x - player.x), dy = c === player ? 0 : Math.sign(c.y - player.y);
      k.kx = dx * 0.09; k.ky = dy * 0.09;
      if (c === player && lost > c.maxHp * 0.12) { shake = Math.min(7, 2 + (lost / c.maxHp) * 18); shakeAt = now; }
      else if (c !== player && lost > c.maxHp * 0.3) { shake = 2.5; shakeAt = now; }
    }
    if (c.hp > k.hp && c.type === 'player' && c.hp - k.hp >= c.maxHp * 0.06 && c.z === player.z) { // healed: green light rising
      for (let i = 0; i < 12; i++) add({ kind: 'mote', x: c.x * TILE + 6 + Math.random() * 20, y: c.y * TILE + 26 - Math.random() * 8, z: c.z, vx: (Math.random() - 0.5) * 0.2, vy: -0.6 - Math.random() * 0.9, life: 900, size: 1.8, seed: Math.random() * 10, color: Math.random() < 0.5 ? '#80ff90' : '#d0ffd0', glow: true });
    }
    k.hp = c.hp;
    Object.assign(k, { x: c.x, y: c.y, z: c.z, img, at: now, monster: c.type !== 'player' && c.type !== 'npc', blood: bloodKind(c) });
    k.flash = Math.max(0, k.flash - 0.09);
    k.kx *= 0.8; k.ky *= 0.8;
    return { flash: k.flash, dx: k.kx, dy: k.ky };
  }
  // after the creatures were drawn: whoever we knew that is gone (or dead) burst and fade
  function settle(alive) {
    for (const [id, k] of known) {
      if (alive.has(id)) continue;
      known.delete(id);
      if (!k.monster || k.z !== player.z || now - k.at > 300 || Math.abs(k.x - player.x) > 12 || Math.abs(k.y - player.y) > 10) continue;
      ghosts.push({ x: k.x, y: k.y, z: k.z, img: k.img, at: now });
      add({ kind: 'wisp', x: k.x * TILE + 16, y: k.y * TILE + 12, z: k.z, vx: 0, vy: -0.55, life: 1300, size: 3, seed: Math.random() * 10, color: '#dceaff', glow: true }); // a soul rising
      for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 1.6; add({ kind: 'spark', x: k.x * TILE + 16, y: k.y * TILE + 18, z: k.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 520, size: 2, color: Math.random() < 0.5 ? '#c03030' : '#f0e0d0' }); }
    }
  }
  function offset() { // the screen shaking, in world pixels
    const t = (now - shakeAt) / 280;
    if (t > 1) return [0, 0];
    const a = shake * (1 - t);
    return [(Math.random() - 0.5) * 2 * a, (Math.random() - 0.5) * 2 * a];
  }

  // ---- drawing --------------------------------------------------------------------------------
  // A soft round glow of a colour, and a soft snowflake: made once, drawn at any size.
  const sprites = new Map();
  const soft = (key, color, core) => {
    if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d'), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, color);
    grad.addColorStop(core, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = core > 0.3 ? 1 : 0.55;
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    sprites.set(key, c);
    return c;
  };
  const glowSprite = color => soft(`glow:${color}`, color, 0.05);
  const flakeSprite = color => soft(`flake:${color}`, color, 0.45);
  // A splash of blood in pixels: a blob and a few drops around it (a dozen of each kind).
  const splashSprite = (kind, v) => {
    const key = `splash:${kind}:${v}`;
    if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement('canvas');
    c.width = c.height = 24;
    const g = c.getContext('2d'), cols = BLOOD[kind];
    let s = v * 7919 + 13;
    const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = r() * 4.5;
      g.fillStyle = cols[i % 4 === 0 ? 0 : 1];
      g.fillRect(Math.round(12 + Math.cos(a) * d) - 1, Math.round(12 + Math.sin(a) * d * 0.7) - 1, 2 + Math.round(r()), 2);
    }
    for (let i = 0, n = 3 + Math.floor(r() * 4); i < n; i++) {
      const a = r() * Math.PI * 2, d = 5 + r() * 6;
      g.fillStyle = cols[Math.floor(r() * 3)];
      g.fillRect(Math.round(12 + Math.cos(a) * d), Math.round(12 + Math.sin(a) * d * 0.7), r() < 0.5 ? 2 : 1, r() < 0.5 ? 2 : 1);
    }
    g.fillStyle = cols[2];
    g.fillRect(11, 10, 2, 1); // still wet
    sprites.set(key, c);
    return c;
  };
  // Whose blood: red for players and most beasts, green for slimy things, null for bones and
  // spirits - and undefined when nobody is there (an area attack sweeping empty ground).
  const bloodKind = c => {
    const corpse = c.type === 'player' ? 'blood' : c.def && c.def.corpse;
    return corpse === 'slime' ? 'green' : corpse === 'bones' || corpse === 'none' ? null : 'red';
  };
  function bloodOf(x, y, z) {
    const at = o => !o.dead && o.x === x && o.y === y && o.z === z;
    const c = players.find(at) || monsters.find(at);
    if (c) return bloodKind(c);
    for (const k of known.values()) if (k.x === x && k.y === y && k.z === z && now - k.at < 500) return k.blood; // the blow that killed it
    return undefined;
  }
  function stain(x, y, z, kind) {
    const g = groundAt(x, y, z);
    if (!g || g === 'water' || g === 'lava' || g === 'swamp') return;
    stains.push({ x: x * TILE + 16 + (Math.random() - 0.5) * 12, y: y * TILE + 20 + (Math.random() - 0.5) * 8, z, at: now, kind, v: Math.floor(Math.random() * 12) });
    if (stains.length > 90) stains.shift();
  }
  // On the ground, under what stands on it: footprints, and deep water darker with glints of sun.
  function ground(g, ox, oy, z, x0, x1, y0, y1, groundOf = (x, y) => groundAt(x, y, z)) {
    for (const s of stains) { // blood soaks in and fades
      if (s.z !== z) continue;
      const left = STAIN_TIME - (now - s.at);
      g.globalAlpha = Math.max(0, Math.min(0.92, left / (STAIN_TIME * 0.35)));
      g.drawImage(splashSprite(s.kind, s.v), Math.round(ox + s.x - 12), Math.round(oy + s.y - 12));
    }
    g.globalAlpha = 1;
    for (const p of prints) {
      if (p.z !== z) continue;
      const fade = 1 - (now - p.at) / 12000, side = (Math.floor(p.at / 120) % 2) * 2 - 1, across = p.dir === 1 || p.dir === 3;
      g.globalAlpha = Math.max(0, fade);
      g.fillStyle = p.color;
      g.fillRect(ox + p.x - 2 + (across ? 0 : side * 3), oy + p.y - 2 + (across ? side * 2 : 0), across ? 4 : 2, across ? 2 : 4);
    }
    g.globalAlpha = 1;
    const wet = (x, y) => groundOf(x, y) === 'water';
    const day = daylight();
    // Deeper the further from land (up to 4 tiles out). The shade is blended between the middles of the
    // tiles in 8-pixel steps, so it fades smoothly instead of showing each tile as a square.
    const depths = new Map(), SHADE = [0, 0.02, 0.08, 0.17, 0.26];
    const depthAt = (x, y) => {
      const k = x * 65536 + y;
      if (depths.has(k)) return depths.get(k);
      let depth = 0;
      if (wet(x, y)) while (depth < 4) {
        const d = depth + 1;
        let open = true;
        for (let i = -d; i <= d && open; i++) open = wet(x + i, y - d) && wet(x + i, y + d) && wet(x - d, y + i) && wet(x + d, y + i);
        if (!open) break;
        depth = d;
      }
      depths.set(k, SHADE[depth]);
      return SHADE[depth];
    };
    // a step of a staircase of land with its own border pictures: the land runs across this water tile on the diagonal
    // (render.js), so only the water's half is shaded and glints. Its corner, as [dx, dy] towards the land, or null.
    const landCorner = (x, y) => {
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const n = groundOf(x + dx, y + dy);
        if (!n || n === 'water' || !Sprites.hasOwnEdge(n) || groundOf(x + dx, y) !== n || groundOf(x, y + dy) !== n) continue;
        if (wet(x - dx, y) && wet(x, y - dy) && wet(x - dx, y - dy)) return [dx, dy];
      }
      return null;
    };
    // whether a point (u, v: 0..1 across the tile) lies on the land's side of that diagonal
    const onLand = (c, u, v) => c && (c[0] < 0 ? 1 - u : u) + (c[1] < 0 ? 1 - v : v) > 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!wet(x, y)) continue;
      const land = landCorner(x, y);
      const a = depthAt(x, y), aw = depthAt(x - 1, y), ae = depthAt(x + 1, y), an = depthAt(x, y - 1), as = depthAt(x, y + 1);
      if (a + aw + ae + an + as > 0) {
        const corner = (dx, dy) => (a + depthAt(x + dx, y) + depthAt(x, y + dy) + depthAt(x + dx, y + dy)) / 4;
        const c = [[corner(-1, -1), corner(1, -1)], [corner(-1, 1), corner(1, 1)]]; // the shade at the tile's corners
        for (let by = 0; by < 4; by++) for (let bx = 0; bx < 4; bx++) {
          const u = (bx + 0.5) / 4, v = (by + 0.5) / 4;
          if (onLand(land, u, v)) continue;
          // from the corners to the middle (where it is exactly this tile's shade)
          const edge = (c[0][0] * (1 - u) + c[0][1] * u) * (1 - v) + (c[1][0] * (1 - u) + c[1][1] * u) * v;
          const mid = 1 - Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
          const alpha = a * mid + edge * (1 - mid);
          if (alpha > 0.004) { g.fillStyle = `rgba(8,24,70,${alpha.toFixed(3)})`; g.fillRect(ox + x * TILE + bx * 8, oy + y * TILE + by * 8, 8, 8); }
        }
      }
      if (day > 0.6) { // the sun glinting on the water
        const h = ((x * 73856093) ^ (y * 19349663)) >>> 0, phase = ((now / 900 + (h % 1000) / 100) % 6);
        if (phase < 0.6 && !onLand(land, ((h % 26) + 3) / TILE, (((h >> 8) % 26) + 3) / TILE)) {
          const a = Math.sin((phase / 0.6) * Math.PI) * 0.85, gx = ox + x * TILE + (h % 26) + 3, gy = oy + y * TILE + ((h >> 8) % 26) + 3;
          g.fillStyle = `rgba(255,255,255,${a})`;
          g.fillRect(gx - 2, gy, 5, 1);
          g.fillRect(gx, gy - 2, 1, 5);
        }
      }
    }
  }

  // Above the world: particles, birds, fading dead (in world pixels, with ox/oy).
  function world(g, ox, oy, z) {
    for (const k of ghosts) {
      if (k.z !== z || !k.img) continue;
      const w = Sprites.w(k.img), h = Sprites.h(k.img), t = (now - k.at) / 600, lift = w - TILE + 6;
      g.globalAlpha = Math.max(0, 1 - t);
      g.drawImage(k.img, ox + k.x * TILE - lift, oy + k.y * TILE - lift - t * 10, w, h);
    }
    g.globalAlpha = 1;
    for (const b of birds) {
      if (b.z !== z) continue;
      const x = ox + b.x, y = oy + b.y, flap = b.flying ? Math.sin(now / 60) * 2 : 0;
      g.fillStyle = '#3a3028';
      if (b.flying) { g.fillRect(x - 3, y - flap, 3, 1); g.fillRect(x + 1, y - flap, 3, 1); g.fillRect(x - 1, y, 2, 2); }
      else { g.fillRect(x - 2, y, 4, 2); g.fillRect(x + (Math.floor(now / 700 + b.x) % 2 ? 1 : 2), y - 1 - (Math.floor(now / 500 + b.y) % 3 === 0 ? 0 : 1), 2, 2); }
    }
    for (const p of parts) {
      if (p.z !== z) continue;
      const fade = p.kind === 'rain' ? Math.min(1, p.age / 40, (p.life - p.age) / 40) : Math.max(0, Math.min(1, (p.life - p.age) / 300, p.age / 120)), x = ox + p.x, y = oy + p.y, t = p.age / p.life;
      g.globalAlpha = fade;
      if (p.glow) { // a soft halo first, then the bright core
        g.globalCompositeOperation = 'lighter';
        const halo = p.kind === 'firefly' ? 9 : p.kind === 'column' ? 0 : p.size * 3.2;
        if (halo) g.drawImage(glowSprite(p.color), x - halo, y - halo, halo * 2, halo * 2);
      }
      g.fillStyle = p.color;
      g.strokeStyle = p.color;
      if (p.kind === 'rain') { g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx * p.len / p.vy, y - p.len); g.stroke(); }
      else if (p.kind === 'sand') g.fillRect(x, y, p.len, 1);
      else if (p.kind === 'drip') g.fillRect(x, y, 1, 3);
      else if (p.kind === 'snow') { const r = p.size; g.drawImage(flakeSprite(p.color), x - r, y - r, r * 2, r * 2); }
      else if (p.kind === 'ring') {
        const r = p.size + p.grow * Math.sqrt(t);
        g.globalAlpha = fade * (1 - t);
        g.lineWidth = p.flat ? 1 : 2;
        g.beginPath();
        g.ellipse(x, y, r, r * (p.flat ? 0.4 : 0.55), 0, 0, Math.PI * 2);
        g.stroke();
      } else if (p.kind === 'column') { // a pillar of light going up
        const h = 70 * Math.min(1, t * 3), grad = g.createLinearGradient(x, y - h, x, y);
        grad.addColorStop(0, 'rgba(255,240,180,0)');
        grad.addColorStop(1, `rgba(255,240,180,${0.6 * (1 - t)})`);
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = grad;
        g.fillRect(x - p.size / 2, y - h, p.size, h);
      } else if (p.kind === 'butterfly') {
        const f = Math.abs(Math.sin(p.age / 60)) * 3 + 0.5;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - f, y - 2); g.lineTo(x - f, y + 2); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 1 + f, y - 2); g.lineTo(x + 1 + f, y + 2); g.closePath(); g.fill();
        g.fillStyle = '#2a2a2a'; g.fillRect(x, y - 1, 1, 3);
      } else if (p.kind === 'firefly') { g.globalAlpha = (0.45 + 0.55 * Math.sin(p.age / 300 + p.seed)) * fade; g.fillRect(x - 1, y - 1, 2, 2); }
      else if (p.kind === 'gull') { const f = Math.sin(p.age / 120) * 2; g.fillRect(x - 4, y - f, 4, 1); g.fillRect(x + 1, y - f, 4, 1); g.fillRect(x - 1, y, 2, 1); }
      else if (p.kind === 'fish') { const hy = y - Math.sin(t * Math.PI) * 10; g.fillRect(x - 2, hy - 1, 5, 2); g.fillStyle = 'rgba(255,255,255,0.6)'; if (t > 0.85 || t < 0.15) g.fillRect(x - 3, y, 7, 1); }
      else if (p.kind === 'leaf') { g.save(); g.translate(x, y); g.rotate(Math.sin(p.age / 300) * 1.2); g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); g.restore(); }
      else if (p.kind === 'flame') { const r = Math.max(0.6, p.size * (1 - t * 0.7)); g.fillStyle = t < 0.3 ? '#fff0a0' : p.color; g.fillRect(x - r / 2, y - r, r, r * 1.6); }
      else if (p.kind === 'shard') { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 1.2, y); g.lineTo(x, y + 2); g.lineTo(x - 1.2, y); g.closePath(); g.fill(); }
      else if (p.kind === 'zap') { g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 6, y + (Math.random() - 0.5) * 6); g.lineTo(x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8); g.stroke(); }
      else if (p.kind === 'bubble') { g.lineWidth = 1; g.beginPath(); g.arc(x, y, p.size, 0, Math.PI * 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - p.size / 2, y - p.size / 2, 1, 1); }
      else if (p.kind === 'wisp') { g.globalAlpha = fade * 0.8; g.beginPath(); g.ellipse(x, y, p.size * 0.7, p.size * 1.3, 0, 0, Math.PI * 2); g.fill(); }
      else g.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  }

  // ---- colour grading: the mood of each kind of place --------------------------------------------------------
  // The palette itself (calmer colours, cooler shadows, warmer light) is baked into the ground as it's kept in chunks
  // (Render.gradeChunk): nothing a frame. On top, each kind of place has a faint tint of its own, laid over the view by
  // the page's sky layer (see overlay: a fill the browser lays over for next to nothing, easing from one place to the
  // next with a CSS transition): [r, g, b, strength].
  const MOOD = {
    temple: [255, 210, 160, 0.05],    // warm stone, calm
    forest: [24, 64, 44, 0.07],       // deeper, organic greens
    underground: [24, 44, 86, 0.1],   // cool and threatening
    town: null, wild: null,           // natural, as it is
  };
  const NIGHT_MOOD = [30, 42, 92, 0.07]; // (night outdoors: a touch of blue, mysterious; its light is the light layer's)

  // Light and dark, in canvas pixels: the night, holes of light, and coloured glows on top.
  const LIGHT_COLORS = {
    temple_lantern_se: '255,214,140', torch: '255,170,80', wall_torch: '255,170,80', campfire: '255,150,60', brazier: '255,150,60', smith_hearth: '255,140,50', lamppost: '255,210,130', crystal: '120,210,255', obelisk: '120,220,255',
    cauldron: '130,255,110', teleport: '190,130,255', lava: '255,90,30', window: '255,200,120', shot: '255,213,74', you: '255,230,190', fire: '255,120,40', energy: '200,140,255', poison: '140,255,100',
  };
  // What burns in the open and so flickers; every other light (a lantern behind glass, a crystal, a rune stone) is steady
  const FLAMES = new Set(['torch', 'wall_torch', 'campfire', 'brazier', 'smith_hearth', 'candelabra', 'votive_rack']);
  // How each kind of light looks at night (phase 4: local light): its warm glow (a faint colour laid in its pool, never
  // over the dark round it), how strongly it flickers and how slowly its flame breathes, how wide its pool is, and the
  // fall-off of its pool (HOLES). A candle: small and soft, barely moving; a torch: warmer, alive; a fire basket: wide,
  // in slow waves; a lantern behind glass: steady. Coloured lights (crystals, portals) keep their own colour, faintly.
  const CANDLE = { glow: '255,198,132', tint: 0.11, flicker: 0.035, slow: 3, hole: 'candle' };
  const TORCH = { glow: '255,170,92', tint: 0.16, flicker: 0.07, slow: 4 };
  const FIRE = { glow: '255,152,74', tint: 0.17, flicker: 0.055, slow: 7, wide: 1.12 };
  const LAMP = { glow: '255,208,146', tint: 0.12 };
  const LOOKS = {
    candelabra: CANDLE, votive_rack: CANDLE, torch: TORCH, wall_torch: TORCH, campfire: FIRE, brazier: FIRE, smith_hearth: FIRE,
    lantern: LAMP, lamppost: LAMP, temple_lantern_se: LAMP, lighthouse_lamp_lit: LAMP, window_gothic: { glow: '255,204,140', tint: 0.07 },
    west_front_2: { glow: '255,204,140', tint: 0.07 }, opening: { glow: '255,198,128', tint: 0.09 },
    crystal: { glow: '130,200,255', tint: 0.07 }, obelisk: { glow: '130,215,255', tint: 0.06 }, teleport: { glow: '190,140,255', tint: 0.07 },
    cauldron: { glow: '140,230,120', tint: 0.06 }, sun: { glow: '255,246,228', tint: 0.06, hole: 'sun' }, // (daylight in at a window or door) lava: { glow: '255,110,50', tint: 0.1, flicker: 0.03, slow: 9 },
  };
  const LOOK_PLAIN = { tint: 0, flicker: 0.06, slow: 4 }; // (a fire field, a shot, a spell: as they were)
  // (the time the light takes each frame, for the performance test: js/bench.js)
  const stats = { lightMs: 0, lights: 0, roofs: 0, kept: 0 }; // (and this frame's pools of light and flat roof tiles drawn; kept: frames whose night was the last one's)
  function light(view, screen, pv, amount, underground) {
    const t0 = performance.now();
    stats.lights = stats.roofs = 0;
    lightLayer(view, screen, pv, amount, underground);
    stats.lightMs = performance.now() - t0;
  }
  // Inside a building its rooms are a little dimmer than the open air at any hour (INDOOR_DIM more than outside), lit by
  // the daylight through its windows and open doors (as strong as the day: gone by dusk) and by its own lamps and
  // candles. Only while a building's inside shows: you're in it (the floors above you are left out), or you look in at a
  // window or door (its roof lifted). Stepping in, the dimness eases in over a moment, never at once (indoorLevel).
  const INDOOR_DIM = 0.34, INDOOR = '24,17,11'; // (a warm dark: old stone and wood, not the night's blue)
  const indoorAllowed = () => true; // (every building; phase 5 B had the temple alone, to get it right there first)
  let indoorLevel = 0, indoorAt = 0;
  function indoorsInView(view) {
    if (view.z < map.surfaceZ) return null; // (below ground it's dark anyway)
    const L = typeof peekLift !== 'undefined' && peekLift;
    if (view.maxZ === view.z && map.get(player.x, player.y, view.z + 1)) return 'all';
    return L || null;
  }
  function lightLayer(view, screen, pv, amount, underground) {
    const inside = indoorsInView(view), day = underground ? 0 : Math.max(0, Math.min(1, daylight()));
    const sun = Math.max(0, Math.min(1, (day - 0.2) / 0.6)); // (daylight in at the windows: full by mid-morning, gone at dusk)
    const target = inside ? INDOOR_DIM : 0, step = Math.min(1, Math.max(0, now - indoorAt) / 450);
    indoorAt = now;
    indoorLevel += (target - indoorLevel) * step;
    if (Math.abs(indoorLevel - target) < 0.004) indoorLevel = target;
    if (amount <= 0.02 && indoorLevel < 0.01) { lastNight = ''; return; } // (broad day, outdoors: nothing at all)
    const night = amount > 0.02; // (else: a building's inside by day, and only that)
    // (your own light: below ground a little wider, so the way ahead can be seen while the dark round it still threatens;
    // by day you carry none)
    const lights = night ? [{ x: pv.x, y: pv.y, r: now < player.lightUntil ? 6.5 : underground ? 4 : 3.5, color: LIGHT_COLORS.you, flicker: false }] : [];
    // other players' torchlight lights up the night for everyone, as in Tibia
    for (const c of players) {
      if (c === player || c.dead || c.z !== player.z || !(now < c.lightUntil)) continue;
      const v = visual(c);
      lights.push({ x: v.x, y: v.y, r: 6.5, color: LIGHT_COLORS.you, flicker: false, carried: true });
    }
    // the roofs on the floor you're on and above, where they're drawn: lights on a floor below them (the lamps down in the
    // street) don't light them; lights on their own floor or higher (your torch on the wall beside one) do. What lights
    // and roofs a floor has is kept per chunk (keptLights, below): only the roofs lifted away this frame are worked out.
    const roofs = [], L = typeof peekLift !== 'undefined' && peekLift;
    const near = (ax0, ay0, ax1, ay1) => L && ax1 >= L.x0 - 1 && ax0 <= L.x1 + 1 && ay1 >= L.y0 - 1 && ay0 <= L.y1 + 1;
    const cx0 = Math.floor((player.x - 16) / LC), cx1 = Math.floor((player.x + 16) / LC);
    const cy0 = Math.floor((player.y - 13) / LC), cy1 = Math.floor((player.y + 13) / LC);
    for (let z = view.minZ; z <= view.maxZ; z++) {
      const d = z - view.z, below = z < view.maxZ;
      for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        const c = keptLights(cx, cy, z, below);
        for (const l of c.lights) lights.push(l);
        if (d >= 0) for (const [x, y, r] of c.roofs) {
          // (a roof lifted away, over the building you look into at a window or door: no night of its own, it isn't there)
          if (!r) { if (!(d > 0 && near(x, y, x, y))) roofs.push([x - d, y - d, z]); continue; }
          if (d > 0 && near(r.x0, r.y0, r.x1, r.y1)) continue;
          roofs.push([x - d, y - d, z, roofOutline(r).map(([px, py]) => [x - d + px, y - d + py])]); // (a roof standing up: its whole outline, once)
        }
      }
    }
    // the inside of the building(s) in view, on your floor: its tiles to dim, and its daylight
    const runs = [];
    if (indoorLevel >= 0.01 && inside) {
      for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        const c = interiorOf(cx, cy, view.z);
        for (const r of c.runs) {
          const [y, x0, x1] = r;
          if (inside !== 'all' && (y < inside.y0 || y > inside.y1 || x1 < inside.x0 || x0 > inside.x1)) continue;
          if (!indoorAllowed(x0, y, view.z)) continue;
          runs.push(inside === 'all' ? r : [y, Math.max(x0, inside.x0), Math.min(x1, inside.x1)]);
        }
        if (sun > 0.02) for (const s of c.sun) if (indoorAllowed(Math.round(s.x), Math.round(s.y), view.z) && (inside === 'all' || (s.x >= inside.x0 - 1 && s.x <= inside.x1 + 1 && s.y >= inside.y0 - 1 && s.y <= inside.y1 + 1))) lights.push(s);
      }
    }
    // a power shot lights the dark: the bow glows brighter as it's drawn, then the arrow carries its light all the way,
    // a fading wake of light behind it (the effect's timing as game.js draws it)
    for (const e of effects) {
      if (e.kind !== 'shot' || e.z !== player.z || now < e.start || now > e.start + e.dur) continue;
      const t = now - e.start;
      if (t < e.charge) { lights.push({ x: e.x, y: e.y, r: 1 + 1.2 * t / e.charge, color: LIGHT_COLORS.shot, flicker: true, carried: true }); continue; }
      const r = t - e.charge, fade = r > e.flight ? Math.max(0, 1 - (r - e.flight) / 200) : 1;
      for (const [back, size] of [[0, 1.9], [0.18, 1.4], [0.36, 1.0]]) {
        const p = Math.max(0, Math.min(1, r / Math.max(1, e.flight)) - back);
        if (r > e.flight && back) continue; // (once it has struck: only the burst where it ended, no trail left lying)
        if (fade * size > 0.3) lights.push({ x: e.x + (e.tx - e.x) * p, y: e.y + (e.ty - e.y) * p, r: size * fade, color: LIGHT_COLORS.shot, flicker: false, carried: back === 0 });
      }
      // and at its head a great arrowhead of light, pointing the way it flies
      const p = Math.min(1, r / Math.max(1, e.flight));
      if (fade > 0.1) lights.push({ x: e.x + (e.tx - e.x) * p, y: e.y + (e.ty - e.y) * p, r: 1.3 * fade, color: LIGHT_COLORS.shot, flicker: false, arrow: Math.atan2(e.ty - e.y, e.tx - e.x) });
    }
    // a lightning bolt lights up each monster it strikes, for a moment
    for (const e of effects) {
      if (e.kind !== 'chain' || e.z !== player.z) continue;
      for (let i = 0; i + 1 < e.points.length; i++) { const t = now - e.start - i * e.step; if (t >= 0 && t < 220) lights.push({ x: e.points[i + 1].x, y: e.points[i + 1].y, r: 2.2 * (1 - t / 220), color: LIGHT_COLORS.energy, flicker: true }); }
    }
    for (const f of fields) if (f.z === player.z && f.kind !== 'magic_wall') lights.push({ x: f.x, y: f.y, r: 1.6, color: LIGHT_COLORS[f.kind] || '255,150,60', flicker: f.kind === 'fire' });
    // fire breathes, each flame on its own: a slow swell and a quicker flutter, from soft noise that moves on 20 times a
    // second (whatever the frame rate: the night needn't be made again between), never in step, never a regular beat
    const tick = Math.floor(now / 50);
    const flick = l => {
      const p = LOOKS[l.kind] || LOOK_PLAIN, seed = l.x * 73.1 + l.y * 151.7;
      return 1 + (p.flicker ?? 0.04) * (1.3 * (noise(tick / (p.slow || 4), seed) - 0.5) + 0.7 * (noise(tick / 1.5, seed + 17) - 0.5));
    };
    const rad = l => l.r * TILE * SCALE * (l.flicker ? flick(l) : 1) * ((LOOKS[l.kind] || LOOK_PLAIN).wide || 1);
    const holeOf = l => (l.soft ? 'soft' : (LOOKS[l.kind] || LOOK_PLAIN).hole || 'yours');
    // The night is made again only when something in it changed: the view moved, a light came or went or moved, a roof
    // was lifted, the dusk deepened, or (with a flame in view) the flicker moved on, 20 times a second. Standing still
    // by lamps, the night of the frame before is simply laid again.
    const [ox0, oy0] = screen(0, 0);
    let sig = `${Math.round(ox0 * 4)},${Math.round(oy0 * 4)},${amount.toFixed(2)},${underground ? 1 : 0},${dark.width}x${dark.height},${roofs.length},${lights.length},${keptGen}`;
    if (L) sig += `,${L.x0},${L.y0},${L.x1},${L.y1}`;
    let flame = false;
    for (const l of lights) {
      if (l.flicker) flame = true;
      if (l.z === undefined) sig += `,${Math.round(l.x * 64)},${Math.round(l.y * 64)},${Math.round(l.r * 64)}`; // (yours, others', a shot's: they move)
    }
    if (flame) sig += `,${tick}`;
    if (runs.length) sig += `,in${indoorLevel.toFixed(2)},${sun.toFixed(2)},${runs.length},${inside === 'all' ? 'all' : `${inside.x0},${inside.y0}`}`;
    const same = sig === lastNight;
    lastNight = sig;
    const W = dark.width / LIGHT_RES, H = dark.height / LIGHT_RES, size = TILE * SCALE;
    // (by day only the inside is laid over the view: the box round its tiles on screen, not the whole view)
    let box = null;
    if (!night) {
      for (const [y, x0, x1] of runs) {
        const [ax, ay] = screen(x0, y), [bx, by] = screen(x1 + 1, y + 1);
        box = box ? [Math.min(box[0], ax), Math.min(box[1], ay), Math.max(box[2], bx), Math.max(box[3], by)] : [ax, ay, bx, by];
      }
      if (box) box = [Math.max(0, Math.floor(box[0] / 4) * 4), Math.max(0, Math.floor(box[1] / 4) * 4), Math.min(W, Math.ceil(box[2] / 4) * 4), Math.min(H, Math.ceil(box[3] / 4) * 4)];
      if (!box || box[2] <= box[0] || box[3] <= box[1]) { lastNight = ''; return; }
    }
    if (!same) {
      dctx.setTransform(LIGHT_RES, 0, 0, LIGHT_RES, 0, 0); // (drawn in overlay pixels, kept at LIGHT_RES)
      dctx.globalCompositeOperation = 'source-over';
      dctx.clearRect(0, 0, W, H);
      const nightA = night ? (underground ? amount : Math.min(0.92, amount * 1.3)) : 0;
      const nightStyle = underground ? `rgba(4,3,10,${amount})` : `rgba(6,12,40,${nightA})`;
      // (the glows fade with the dusk and dawn, as the pools do; indoors by day a lamp or candle still glows)
      const warmth = Math.min(1, Math.max(amount, runs.length ? indoorLevel * 2 : 0) / 0.6);
      if (night) { dctx.fillStyle = nightStyle; dctx.fillRect(0, 0, W, H); }
      // the inside: its tiles a little dimmer than outside (over the night already there), as one shape
      const more = indoorLevel, total = 1 - (1 - nightA) * (1 - more), sunShare = total > 0 ? (total - nightA) / total : 0;
      if (runs.length && more > 0.005) {
        dctx.fillStyle = `rgba(${INDOOR},${more.toFixed(3)})`;
        dctx.beginPath();
        for (const [y, x0, x1] of runs) {
          const [ax, ay] = screen(x0, y), [bx, by] = screen(x1 + 1, y + 1);
          dctx.rect(Math.floor(ax), Math.floor(ay), Math.ceil(bx) - Math.floor(ax), Math.ceil(by) - Math.floor(ay));
        }
        dctx.fill('nonzero');
      }
      const night_ = nightStyle;
      dctx.globalCompositeOperation = 'destination-out';
      dctx.imageSmoothingEnabled = true;
      const onView = (sx, sy, r) => sx + r > 0 && sy + r > 0 && sx - r < W && sy - r < H;
      // floor by floor from the bottom: first the roofs on that floor keep the night (the pools of light from the floors
      // below would show through them), then that floor's own lights (yours and every light without a floor: player.z)
      const floorOf = l => (l.z === undefined ? view.z : l.z);
      const floors = [...new Set([...lights.map(floorOf), ...(night ? roofs.map(r => r[2]) : [])])].sort((a, b) => a - b);
      for (const f of floors) {
        // (all of a floor's roofs as one shape, on whole pixels: tile by tile, the overlaps were darker and showed a grid)
        // (the eaves sticking out past a roof's edge may catch the light: only the roof's own tiles stay dark)
        const here = night ? roofs.filter(r => r[2] === f) : []; // (by day the roofs keep no night)
        if (here.length) {
          dctx.globalCompositeOperation = 'source-over';
          dctx.fillStyle = night_;
          // (the flat roofs' tiles as one shape: the night laid fresh inside it, once, rather than cleared tile by tile)
          dctx.beginPath();
          let any = false;
          for (const [rx, ry, , out] of here) {
            if (out) continue; // (a roof standing up: by its outline, below)
            const [sx, sy] = screen(rx, ry);
            if (!onView(sx + size / 2, sy + size / 2, size)) continue;
            const x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.ceil(sx + size), y1 = Math.ceil(sy + size);
            dctx.rect(x0, y0, x1 - x0, y1 - y0);
            any = true;
            stats.roofs++;
          }
          if (any) { dctx.save(); dctx.clip('nonzero'); dctx.clearRect(0, 0, W, H); dctx.fillRect(0, 0, W, H); dctx.restore(); }
          for (const [, , , out] of here) if (out) { // a roof standing up: the night over its whole outline, just once
            const pts = out.map(([px, py]) => screen(px, py));
            dctx.save();
            dctx.beginPath(); pts.forEach(([px, py], i) => (i ? dctx.lineTo(px, py) : dctx.moveTo(px, py))); dctx.closePath();
            dctx.clip(); dctx.clearRect(0, 0, W, H); dctx.fillRect(0, 0, W, H);
            dctx.restore();
          }
        }
        dctx.globalCompositeOperation = 'destination-out';
        for (const l of lights) { // pools of light, every one clear as your own torchlight (no coloured haze over them)
          if (floorOf(l) !== f) continue;
          const up = l.z === undefined ? 0 : l.z - view.z; // (a kept light: drawn where its floor is, shifted up-left)
          const [sx, sy] = screen(l.x - up + 0.5, l.y - up + 0.5), r = rad(l) * (l.soft ? 0.7 : 1);
          if (l.arrow !== undefined) { if (onView(sx, sy, r)) arrowLight(sx, sy, rad(l), l.arrow, arrowPicture('hole')); continue; }
          if (!onView(sx, sy, r)) continue;
          // (daylight in at a window: as strong as the day outside, and taking away only the room's own dimness, never
          // the dusk outside: a room is never lighter than the street)
          dctx.globalAlpha = l.kind === 'sun' ? sun * sunShare : 1;
          dctx.drawImage(holePicture(holeOf(l)), sx - r, sy - r, r * 2, r * 2);
          stats.lights++;
        }
        // then the warm glow of each in its pool (a faint colour, the night's own pixels: no layer more), on its floor
        // before the roofs over it are laid, so nothing shines through a floor; laid behind the night (destination-over),
        // so it shows only as far as the light has cleared it: no warm haze over the dark round a pool
        dctx.globalCompositeOperation = 'destination-over';
        for (const l of lights) {
          const p = l.kind && LOOKS[l.kind];
          if (!p || !p.tint || floorOf(l) !== f) continue;
          const up = l.z === undefined ? 0 : l.z - view.z, [sx, sy] = screen(l.x - up + 0.5, l.y - up + 0.5), r = rad(l) * (l.soft ? 0.7 : 1) * 0.8;
          if (!onView(sx, sy, r)) continue;
          dctx.globalAlpha = p.tint * (l.kind === 'sun' ? sun : warmth);
          dctx.drawImage(glowPicture(p.glow), sx - r, sy - r, r * 2, r * 2);
        }
        dctx.globalAlpha = 1;
      }
      dctx.globalCompositeOperation = 'source-over';
      dctx.globalAlpha = 1;
    } else stats.kept++;
    ctx.imageSmoothingEnabled = true; // (the night is soft: no blocks when it's spread over a finer canvas)
    if (box) ctx.drawImage(dark, box[0] * LIGHT_RES, box[1] * LIGHT_RES, (box[2] - box[0]) * LIGHT_RES, (box[3] - box[1]) * LIGHT_RES, box[0], box[1], box[2] - box[0], box[3] - box[1]);
    else ctx.drawImage(dark, 0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
  }
  let lastNight = ''; // (what the night was last made of: see above)
  // ---- the light sources and roofs of the map, kept per chunk of 8 x 8 tiles and floor ------------------------------
  // Looking through every tile round you for lamps, roofs, doors and windows each frame took most of the light's time;
  // a chunk's are found once and kept until a tile in or next to it changes (Render.ground tells us: lightChanged).
  //  - lights: the lights that shine of themselves there, and the glow out of each door and window of a lit room
  //  - roofs: [x, y, raised roof or null] (a roof standing up only at its corner tile, once)
  // A floor under another floor shown (below) keeps its lights indoors, so its chunks are kept both ways.
  const LC = 8, kept = new Map(), KEPT_MAX = 1500, outlines = new WeakMap();
  let keptMap = null;
  let keptGen = 0; // (counts the changes, so a night kept from before one is made again)
  function lightChanged(x, y, z) {
    keptGen++;
    if (x === undefined) { kept.clear(); return; }
    const cx = Math.floor(x / LC), cy = Math.floor(y / LC);
    // (its own floor, and the one under it: a tile over a lamp makes it indoors; and the chunks round it, whose
    // rooms' light may come out of a window here)
    for (const zz of [z, z - 1]) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const b of [0, 1]) {
      kept.delete(`s:${zz}:${cx + dx}:${cy + dy}:${b}`);
      kept.delete(`l:${zz}:${cx + dx}:${cy + dy}:${b}`);
      kept.delete(`i:${zz}:${cx + dx}:${cy + dy}`);
    }
  }
  const roofOutline = r => { // (a raised roof's outline in tiles from its corner, made once per roof)
    let o = outlines.get(r);
    if (!o) outlines.set(r, o = Sprites.raisedRoofOutline(r.x1 - r.x0 + 1, r.y1 - r.y0 + 1).map(([px, py]) => [px / TILE, py / TILE]));
    return o;
  };
  // (a lamp or torch hung on a wall shines into the room it faces, not half into the wall: its pool sits 0.4 of a tile
  // out from the wall, south of a wall running east-west, east of one running north-south, as the wall's face is seen)
  const lightOf = (id, x, y, z, r) => {
    let lx = x, ly = y;
    if (THINGS[id].onWall) {
      const wall = (wx, wy) => { const t = map.get(wx, wy, z); return !!t && t.items.some(i => THINGS[i].wall); };
      if ((wall(x, y - 1) || wall(x, y + 1)) && !wall(x - 1, y) && !wall(x + 1, y)) lx += 0.4; else ly += 0.4;
    }
    return { x: lx, y: ly, z, r, color: LIGHT_COLORS[id] || '255,190,110', flicker: FLAMES.has(id), kind: id };
  };
  function sourcesOf(cx, cy, z, below) { // what a chunk holds itself: its lights, the lights indoors, its doors and windows, its roofs
    const key = `s:${z}:${cx}:${cy}:${below ? 1 : 0}`;
    let c = kept.get(key);
    if (c) return c;
    c = { lights: [], inside: [], openings: [], roofs: [] };
    for (let y = cy * LC; y < cy * LC + LC; y++) for (let x = cx * LC; x < cx * LC + LC; x++) {
      const t = map.get(x, y, z);
      if (!t) continue;
      if (THINGS[t.ground] && THINGS[t.ground].roof) {
        const r = raisedAt(map, x, y, z);
        if (!r) c.roofs.push([x, y, null]);
        else if (r.x0 === x && r.y0 === y) c.roofs.push([x, y, r]);
      }
      // (doors and windows with open sky in front, on a side you see (south, east): where light from inside gets out)
      if (below && t.items.some(id => id === 'window' || id === 'window_stained' || id.startsWith('door'))) {
        const out = [[0, 1], [1, 0]].find(([ox, oy]) => { const n = map.get(x + ox, y + oy, z); return n && !map.get(x + ox, y + oy, z + 1) && !n.items.some(i => THINGS[i].wall); });
        if (out) c.openings.push([x, y, out, t.items.some(id => id.startsWith('door'))]);
      }
      // (a light indoors stays in while its roof or the floor above shows: it shines out through the doors and windows
      // of its room instead; only a lamp on an outer wall shines out itself)
      if (below && map.get(x, y, z + 1) && (!t.items.some(id => THINGS[id].wall) || facesIn(x, y, z))) {
        for (const id of [t.ground, ...t.items]) if (id && THINGS[id] && THINGS[id].light) c.inside.push([x, y, THINGS[id].light, LIGHT_COLORS[id] || '255,190,110', FLAMES.has(id), id]);
        continue;
      }
      if (t.ground && THINGS[t.ground].light) c.lights.push(lightOf(t.ground, x, y, z, 1.6));
      for (const id of t.items) if (THINGS[id].light) c.lights.push(lightOf(id, x, y, z, THINGS[id].light));
    }
    kept.set(key, c);
    return c;
  }
  // ---- inside buildings (phase 5): which tiles of a chunk are indoors, and where daylight comes in ------------------
  // A tile is indoors when something lies on the floor above it (a roof, an upper storey): there are no rooms of their
  // own in the map, so this is what makes one. Kept per chunk with the lights (and forgotten with them):
  //  - runs: [y, x0, x1], the indoor tiles of each row, to darken them in one shape
  //  - sun: the windows and open doors with open sky outside: a soft pool of daylight just inside each, on the side
  //    away from the sky (a closed door lets none in: opening or closing one changes the map, and so this)
  const SUN_IN = id => (id.startsWith('window') && id !== 'window_box') || id === 'door' || id === 'door_house_open' || id === 'sea_gate_open' || id.startsWith('arch_');
  function interiorOf(cx, cy, z) {
    const key = `i:${z}:${cx}:${cy}`;
    let c = kept.get(key);
    if (c) return c;
    c = { runs: [], sun: [] };
    const covered = (x, y) => !!map.get(x, y, z) && !!map.get(x, y, z + 1);
    // (the walls themselves stay as they are: their tops and outer faces belong to the street as much as to the room)
    const solid = (x, y) => map.get(x, y, z).items.some(i => THINGS[i].wall && !THINGS[i].onWall);
    for (let y = cy * LC; y < cy * LC + LC; y++) {
      let run = -1;
      for (let x = cx * LC; x <= cx * LC + LC; x++) {
        const roofed = x < cx * LC + LC && covered(x, y), inside = roofed && !solid(x, y);
        if (inside && run < 0) run = x;
        if (!inside && run >= 0) { c.runs.push([y, run, x - 1]); run = -1; }
        if (!roofed) continue; // (a window or door is in the wall: it's looked at even though the wall isn't dimmed)
        const t = map.get(x, y, z), id = t.items.find(SUN_IN);
        if (!id) continue;
        for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { // (the sky on one side, the room on the other)
          const n = map.get(x + dx, y + dy, z);
          if (!n || map.get(x + dx, y + dy, z + 1) || n.items.some(i => THINGS[i].wall && !THINGS[i].onWall) || !covered(x - dx, y - dy)) continue;
          const door = !id.startsWith('window');
          c.sun.push({ x: x - dx * 0.7, y: y - dy * 0.7, z, r: door ? 3 : 2.6, kind: 'sun', door });
          break;
        }
      }
    }
    kept.set(key, c);
    return c;
  }
  function keptLights(cx, cy, z, below) { // a chunk's lights, with the glow out of its doors and windows, and its roofs
    if (keptMap !== map) { kept.clear(); keptMap = map; keptGen++; }
    const key = `l:${z}:${cx}:${cy}:${below ? 1 : 0}`;
    let c = kept.get(key);
    if (c) return c;
    if (kept.size > KEPT_MAX) kept.clear(); // (wandered far: start again, rather than keep the whole world)
    const own = sourcesOf(cx, cy, z, below), lights = own.lights.slice();
    if (own.openings.length) {
      // a fire or a lamp inside a house, seen from the street: its light out of each door and window of its room it
      // reaches (only real lights: a dark house stays dark), weaker the further it has to come
      const inside = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) inside.push(...sourcesOf(cx + dx, cy + dy, z, below).inside);
      for (const [ox, oy, out, door] of own.openings) {
        let best = null;
        for (const l of inside) {
          const far = Math.max(Math.abs(l[0] - ox), Math.abs(l[1] - oy));
          if (far > l[2] + 2 || (best && far >= best.far) || !sameRoom(l[0], l[1], ox, oy, z)) continue;
          best = { far, r: l[2], color: l[3], flame: l[4], kind: l[5] };
        }
        if (!best) continue;
        const k = Math.max(0.35, 1 - best.far / (best.r + 3));
        lights.push({ x: ox + out[0] * 0.6, y: oy + out[1] * 0.6, z, r: (door ? 2.4 : 2) * k, color: best.color, flicker: best.flame, soft: !door, kind: 'opening' });
      }
    }
    c = { lights, roofs: own.roofs };
    kept.set(key, c);
    return c;
  }
  // Whether a wall's face (where a lamp or torch hangs on it) looks into a room: a wall running east-west shows its
  // south face, one running north-south its east face; the tile in front of that face under a floor above is indoors
  function facesIn(x, y, z) {
    const wall = (wx, wy) => { const t = map.get(wx, wy, z); return !!t && t.items.some(id => THINGS[id].wall); };
    const northSouth = (wall(x, y - 1) || wall(x, y + 1)) && !wall(x - 1, y) && !wall(x + 1, y);
    const [fx, fy] = northSouth ? [x + 1, y] : [x, y + 1];
    return !!map.get(fx, fy, z + 1) && !wall(fx, fy);
  }
  // Whether a light at (ax, ay) reaches the door or window at (bx, by) without a wall between: the tiles on the straight
  // line between them, the opening's own excepted (it's in the wall), all without one
  function sameRoom(ax, ay, bx, by, z) {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i < n; i++) {
      const t = map.get(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), z);
      if (t && t.items.some(id => THINGS[id].wall && !THINGS[id].onWall)) return false;
    }
    return true;
  }
  // A pool of light, made once: how much of the night it takes away, from its middle out
  // (a light clears it as your torchlight does; light out of a window only a glimmer)
  // (a natural fall-off, from the middle (d 0) to the edge (1): as strong as before in its heart (falling gently to the
  // plateau at d0), then easing out to nothing with a smooth step, flat at the edge, so no ring shows where it ends;
  // a candle's heart is smaller and softer, a window's a glimmer)
  const HOLES = { yours: [1, 0.85, 0.45], candle: [0.92, 0.7, 0.3], soft: [0.5, 0.25, 0.45], sun: [0.85, 0.55, 0.3] }, holes = new Map();
  const fallOff = (g, size, rgb, [a, b, d0]) => {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (let i = 0; i <= 20; i++) {
      const d = i / 20, t = (d - d0) / (1 - d0), v = d < d0 ? a + (b - a) * d / d0 : b * (1 - t * t * (3 - 2 * t));
      grad.addColorStop(d, `rgba(${rgb},${v.toFixed(4)})`);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  };
  function holePicture(kind) {
    let c = holes.get(kind);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 64;
      fallOff(c.getContext('2d'), 64, '0,0,0', HOLES[kind]);
      holes.set(kind, c);
    }
    return c;
  }
  // A light's warm glow, made once per colour (a dozen at most, 64 x 64 each): strongest in the middle, gone well before
  // the pool's edge
  const glows = new Map();
  function glowPicture(rgb) {
    let c = glows.get(rgb);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 64;
      fallOff(c.getContext('2d'), 64, rgb, [1, 0.6, 0.25]);
      glows.set(rgb, c);
    }
    return c;
  }
  // Soft noise for a flame: a value for each whole step, eased from one to the next
  const hash01 = (k, seed) => { const v = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  const noise = (t, seed) => { const k = Math.floor(t), f = t - k, a = hash01(k, seed), b = hash01(k + 1, seed); return a + (b - a) * f * f * (3 - 2 * f); };
  // A soft arrowhead (pointing right), made once: as a hole in the night ('hole'), or as a glow of a colour
  const arrows = new Map();
  function arrowPicture(kind) {
    let c = arrows.get(kind);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 96;
      const g = c.getContext('2d'), fill = kind === 'hole' ? 'rgba(0,0,0,0.95)' : `rgba(${kind},0.9)`;
      g.fillStyle = fill;
      g.beginPath(); g.moveTo(86, 48); g.lineTo(30, 12); g.lineTo(50, 48); g.lineTo(30, 84); g.closePath(); // (a chevron: tip, wing, notch, wing)
      g.filter = 'blur(8px)'; g.globalAlpha = 0.45; g.fill(); // (a soft halo round it)
      g.filter = 'blur(1.5px)'; g.globalAlpha = 1; g.fill(); // (and the arrowhead itself, crisp)
      arrows.set(kind, c);
    }
    return c;
  }
  function arrowLight(sx, sy, r, angle, pic) {
    dctx.save(); dctx.translate(sx, sy); dctx.rotate(angle);
    dctx.drawImage(pic, -r * 1.1, -r, r * 2, r * 2); // (the tip just ahead of the arrow)
    dctx.restore();
  }

  // Over everything, in canvas pixels: clouds, the colours of dawn and dusk and of the
  // season, the weather's tint, lightning, and the name of the place you arrive at.
  // The sky over the view - the clouds' shadows drifting over the land, the colours of dawn, dusk and the season, the
  // weather's tint and the soft dark edge - isn't painted into the canvas each frame: it's a few layers of the page laid
  // over it (#sky), which the browser puts on top for next to nothing; only where they are and how strong changes.
  const sky = { el: null, clouds: [], tint: null, edge: null, at: 0, k: 1, key: '' };
  function skyLayer() {
    if (sky.el || typeof document === 'undefined') return sky.el;
    const view = document.getElementById('view');
    if (!view) return null;
    sky.el = document.createElement('div');
    sky.el.id = 'sky';
    view.after(sky.el);
    for (let i = 0; i < 4; i++) { const c = document.createElement('div'); c.className = 'sky-cloud'; sky.el.append(c); sky.clouds.push(c); }
    sky.tint = document.createElement('div'); sky.tint.className = 'sky-fill'; sky.el.append(sky.tint);
    sky.edge = document.createElement('div'); sky.edge.className = 'sky-fill'; sky.el.append(sky.edge);
    return sky.el;
  }
  function overlay(screen, lite = false) { // (lite: the quality leaves out the sky's drifting parts; its tint and edge stay)
    const W = viewPxW(), H = viewPxH(), w = weather(), h = worldMinutes() / 60, el = skyLayer();
    if (el) {
      // (the tint of dawn, dusk, season and weather and the soft edge are on every quality: a fill and a gradient, laid
      // over by the browser for next to nothing; only the drifting clouds go at medium and low)
      const off = typeof Render !== 'undefined' && Render.off.has('sky'), noClouds = typeof Render !== 'undefined' && Render.skip('sky');
      el.hidden = off;
      if (!off) {
        const view = document.getElementById('view');
        if (now - sky.at > 500 || now < sky.at) { // (where the canvas is on the page: looked up now and then)
          sky.at = now;
          Object.assign(el.style, { left: `${view.offsetLeft + view.clientLeft}px`, top: `${view.offsetTop + view.clientTop}px`, width: `${view.clientWidth}px`, height: `${view.clientHeight}px` });
          sky.k = view.clientWidth / W; // (page pixels per overlay pixel)
        }
        const k = sky.k;
        // clouds drifting over the land (the sky is the same for everyone: it follows the clock)
        const clouds = !noClouds && !climate.underground && daylight() > 0.5;
        // (each written only when it changes: a cloud's size and look hardly ever do, and it moves a whole pixel only
        // now and then; writing the same again each frame still made the browser work the page's look out again)
        sky.clouds.forEach((c, i) => {
          const was = c.__sky || (c.__sky = {});
          if (!clouds) { if (was.shown !== false) { was.shown = false; c.style.display = 'none'; } return; }
          const span = 3000, wx = ((i * 977 + now * 0.012) % span) - span / 2, wy = ((i * 613) % 1200) - 600;
          const [px] = screen(player.x, player.y);
          const cx = (wx - (player.x * TILE) % span) * SCALE + px, cy = H / 2 + wy * SCALE * 0.5, r = (180 + (i * 53) % 120) * SCALE;
          if (was.shown !== true) { was.shown = true; c.style.display = ''; }
          const size = `${Math.round(2 * r * k)}px`;
          if (was.size !== size) { was.size = size; c.style.width = c.style.height = size; }
          const shade = w ? 'wet' : 'dry';
          if (was.shade !== shade) { was.shade = shade; c.style.background = `radial-gradient(closest-side, rgba(0,0,20,${w ? 0.18 : 0.1}), rgba(0,0,20,0))`; }
          const at = `translate(${Math.round((cx - r) * k)}px, ${Math.round((cy - r) * k)}px)`;
          if (was.at !== at) { was.at = at; c.style.transform = at; }
        });
        // one tint: dawn and dusk, the season, the weather (blended into a single colour)
        const tints = [];
        if (!climate.underground) {
          // (dawn and dusk a soft warmth, not a sepia veil: gentler than they were, now that every quality shows them)
          if (h >= 5 && h < 8) tints.push([255, 160, 120, 0.1 * (1 - Math.abs(h - 6.4) / 1.6)]);
          else if (h >= 18 && h < 21.2) tints.push([255, 130, 60, 0.12 * (1 - Math.abs(h - 19.6) / 1.6)]);
          const sea = season();
          if (sea === 'autumn') tints.push([255, 160, 70, 0.05]);
          if (sea === 'winter') tints.push([170, 200, 255, 0.06]);
          if (w && w.kind === 'rain') tints.push([24, 34, 56, 0.26 * w.strength]);
          if (w && w.kind === 'sand') tints.push([210, 170, 100, 0.22 * w.strength]);
          if (w && w.kind === 'snow' && w.strength > 0.8) tints.push([230, 240, 255, 0.16]);
          const night = Math.max(0, Math.min(1, (1 - daylight()) / 0.75));
          if (night > 0.01) tints.push([...NIGHT_MOOD.slice(0, 3), NIGHT_MOOD[3] * night]);
        }
        const mood = MOOD[climate.place];
        if (mood) tints.push(mood);
        let a = 0, rgb = [0, 0, 0];
        for (const [r0, g0, b0, a0] of tints.filter(t => t[3] > 0)) { // (painted one over another, as before)
          const na = a0 + a * (1 - a0);
          rgb = [0, 1, 2].map(c => ([r0, g0, b0][c] * a0 + rgb[c] * a * (1 - a0)) / (na || 1));
          a = na;
        }
        const tint = a > 0.001 ? `rgba(${rgb.map(Math.round).join(',')},${a.toFixed(3)})` : 'transparent';
        if (sky.tintKey !== tint) { sky.tintKey = tint; sky.tint.style.backgroundColor = tint; } // (not read back: the browser writes it
        // its own way, rgba(255, 160, 70, 0.05), so it never matched and the page's look was worked out again every frame)
        // a soft dark edge round the view, deeper at night and below ground
        const edge = (climate.underground ? 0.5 : 0.18 + (1 - daylight()) * 0.3).toFixed(2);
        const key = `${edge}:${Math.round(W * k)}x${Math.round(H * k)}`;
        if (key !== sky.key) {
          sky.key = key;
          const inner = Math.min(W, H) * 0.35 * k, outer = Math.max(W, H) * 0.75 * k;
          sky.edge.style.background = `radial-gradient(circle closest-side at 50% 50%, rgba(0,0,0,0) 0, rgba(0,0,0,0) ${Math.round(inner)}px, rgba(0,0,0,${edge}) ${Math.round(outer)}px)`;
          sky.edge.style.backgroundSize = `${Math.round(outer * 2)}px ${Math.round(outer * 2)}px`;
          sky.edge.style.backgroundPosition = 'center';
          sky.edge.style.backgroundColor = 'transparent';
        }
      }
    }
    if (lite) return; // (as before at medium and low: no blowing dust, lightning or banners drawn here)
    if (!climate.underground) {
      if (w && w.kind === 'sand') {
        for (let i = 0; i < 4; i++) { // bands of dust blowing through
          const by = ((i * 211 + now * 0.02) % (H + 200)) - 100, bx = W - ((now * (0.35 + i * 0.07) + i * 400) % (W + 600));
          const grad = ctx.createLinearGradient(0, by - 40, 0, by + 40);
          grad.addColorStop(0, 'rgba(225,190,130,0)');
          grad.addColorStop(0.5, `rgba(225,190,130,${0.22 * w.strength})`);
          grad.addColorStop(1, 'rgba(225,190,130,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(bx - 300, by - 40, W + 300, 80);
        }
      }
      const flash = now - thunderAt;
      if (flash < 400) { ctx.fillStyle = `rgba(230,240,255,${0.5 * (1 - flash / 400) * (flash < 80 || flash > 160 ? 1 : 0.3)})`; ctx.fillRect(0, 0, W, H); }
    }
    if (levelBanner) {
      const t = (now - levelBanner.at) / 3000;
      if (t > 1) levelBanner = null;
      else {
        const a = t < 0.1 ? t / 0.1 : t > 0.7 ? (1 - t) / 0.3 : 1, pop = t < 0.1 ? 1.4 - t * 4 : 1, size = Math.round(Math.min(52, W / 12) * pop);
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        ctx.font = `800 ${size}px Inter, system-ui, sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.7)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 2;
        const gold = ctx.createLinearGradient(0, H * 0.4 - size, 0, H * 0.4);
        gold.addColorStop(0, '#fff3cf');
        gold.addColorStop(1, '#e8b54a');
        ctx.fillStyle = gold;
        ctx.fillText(levelBanner.text, W / 2, H * 0.4);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.globalAlpha = 1;
      }
    }
    if (banner) {
      const t = (now - banner.at) / 3800;
      if (t > 1) banner = null;
      else {
        const a = t < 0.15 ? t / 0.15 : t > 0.75 ? (1 - t) / 0.25 : 1;
        ctx.globalAlpha = a;
        ctx.textAlign = 'center';
        // the place's name in spaced capitals, a short gold line either side, a soft shadow to read over any ground
        const size = Math.round(Math.min(30, W / 20)), y = H * 0.22, name = banner.name.toUpperCase();
        ctx.font = `600 ${size}px Inter, system-ui, sans-serif`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(size * 0.18)}px`;
        ctx.shadowColor = 'rgba(0,0,0,0.75)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = '#f3eee6';
        ctx.fillText(name, W / 2, y);
        const half = ctx.measureText(name).width / 2 + 18;
        ctx.fillStyle = '#e8b54a';
        ctx.fillRect(W / 2 - half - 36, y - size * 0.36, 36, 2);
        ctx.fillRect(W / 2 + half, y - size * 0.36, 36, 2);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.globalAlpha = 1;
      }
    }
  }

  // What the sound should be like here: the music's mood, and the sounds around you.
  function ambience() {
    if (typeof Sound === 'undefined' || now - lastAmbienceAt < 700) return;
    lastAmbienceAt = now;
    const w = weather(), night = daylight() < 0.5, k = climate.kind;
    let fire = 0;
    for (let y = player.y - 4; y <= player.y + 4; y++) for (let x = player.x - 4; x <= player.x + 4; x++) { const t = tileAt(x, y, player.z); if (t && (t.ground === 'lava' || t.items.some(id => id === 'campfire' || id === 'torch'))) fire = 1; }
    const mood = climate.underground ? 'cave' : climate.town ? (night ? 'night' : 'town') : k === 'frost' ? 'frost' : k === 'desert' ? 'desert' : k === 'swamp' ? 'swamp' : k === 'jungle' ? 'jungle' : k === 'volcano' ? 'volcano' : climate.water > 0.4 ? 'sea' : night ? 'night' : 'wilds';
    Sound.setMood(mood);
    Sound.setAmbience({
      wind: climate.underground ? 0.15 : k === 'frost' || k === 'desert' ? 0.6 + (w ? w.strength * 0.4 : 0) : 0.15 + (w ? w.strength * 0.3 : 0),
      waves: climate.underground ? 0 : Math.min(1, climate.water * 2),
      rain: w && w.kind === 'rain' ? w.strength : 0,
      crickets: !climate.underground && night && ['green', 'swamp', 'jungle'].includes(k) ? 0.7 : 0,
      crowd: climate.town && !night && !climate.underground ? 0.5 : 0,
      fire,
    });
  }
  let lastAmbienceAt = 0;

  // a shake of the screen from something else (a cannon on the wall: The Last Town)
  const quake = a => { shake = Math.max(a, (now - shakeAt) / 280 < 1 ? shake : 0); shakeAt = now; };
  return { frame, creature, settle, offset, ground, world, light, overlay, ambience, wind: () => wind(), roofSnow, quake, stats, lightChanged };
})();
