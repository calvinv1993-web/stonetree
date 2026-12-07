// The picture of The Vanishing at Flannan Isles, in comic style: drawn on one canvas per frame, from the timeline
// (timeline.js). frame(i) draws frame i; render.js takes each one to the video. Everything is drawn in code: ink
// outlines, flat colours, halftone dots for shadow, caption boxes and comic sound words at the moment a sound starts.
'use strict';
const T = globalThis.TIMELINE;
const W = T.width, H = T.height;
const cv = document.getElementById('c');
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const C = { ink: '#0b0d14', night: '#141c30', deep: '#1f2d4a', sea: '#25485c', foam: '#e8eef0', paper: '#f4e8c8',
  lamp: '#f6d466', red: '#b52a2a', stone: '#6d7480', grass: '#4d6a3e', white: '#f2f0ea', wood: '#5a3b26', wood2: '#77503a' };
const BORDER = 26;

// a fixed random, so every render is the same
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;

// halftone dots, for shadows: a pattern laid over a shape
const dots = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 12;
  const g = c.getContext('2d'); g.fillStyle = '#000';
  g.beginPath(); g.arc(3, 3, 2.3, 0, 7); g.arc(9, 9, 2.3, 0, 7); g.fill();
  return ctx.createPattern(c, 'repeat');
})();
function shape(path, fill, { lw = 6, halftone = 0, stroke = C.ink } = {}) {
  ctx.beginPath(); path(); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (halftone) { ctx.save(); ctx.globalAlpha = halftone; ctx.fillStyle = dots; ctx.fill(); ctx.restore(); }
  if (lw) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = stroke; ctx.stroke(); }
}
const poly = (pts) => () => { ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); };

// ---------- pieces of the world ----------
function sky(t, top, bottom, clouds = 9, seed = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(seed);
  for (let i = 0; i < clouds; i++) {
    const y = 40 + r() * 380, w = 260 + r() * 420, sp = 8 + r() * 18;
    const x = ((r() * (W + 800) + t * sp) % (W + 800)) - 400;
    shape(() => {
      for (let k = 0; k < 5; k++) ctx.ellipse(x + k * w / 5, y + Math.sin(k * 1.7) * 18, w / 4.2, 46 + (k % 2) * 18, 0, 0, 7);
    }, i % 2 ? '#26304a' : '#1d2640', { lw: 0, halftone: 0.18 });
  }
}
function sea(t, y0, rough = 1, seed = 2, col = C.sea) {
  const r = rng(seed);
  for (let band = 0; band < 6; band++) {
    const y = y0 + band * (H - y0) / 5.5, amp = (10 + band * 9) * rough, len = 180 + band * 60, sp = (0.8 + r()) * (1 + band * 0.3);
    shape(() => {
      ctx.moveTo(-100, H + 100);
      for (let x = -100; x <= W + 100; x += 20) ctx.lineTo(x, y + Math.sin(x / len * 6.28 + t * sp + band) * amp + Math.sin(x / 97 + t * 1.3) * amp * 0.3);
      ctx.lineTo(W + 100, H + 100);
    }, band % 2 ? col : '#1d3b4d', { lw: 5, halftone: 0.12 + band * 0.03 });
    // whitecaps
    ctx.strokeStyle = C.foam; ctx.lineWidth = 4;
    for (let k = 0; k < 7; k++) {
      const x = ((k * 331 + band * 120 + t * 40 * sp) % (W + 200)) - 100;
      const yy = y + Math.sin(x / len * 6.28 + t * sp + band) * amp;
      ctx.beginPath(); ctx.moveTo(x - 30, yy + 4); ctx.quadraticCurveTo(x, yy - 10, x + 30, yy + 4); ctx.stroke();
    }
  }
}
function rain(t, n = 140, seed = 3, a = 0.55) {
  const r = rng(seed); ctx.save(); ctx.strokeStyle = `rgba(200,215,235,${a})`; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const x = (r() * (W + 400) + t * 300) % (W + 400) - 200, y = (r() * H + t * (1400 + r() * 500)) % (H + 100) - 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 60); ctx.stroke();
  }
  ctx.restore();
}
function island(x, y, s) {
  shape(poly([[x - 520 * s, y + 40], [x - 470 * s, y - 120 * s], [x - 380 * s, y - 210 * s], [x - 210 * s, y - 250 * s], [x - 40 * s, y - 262 * s],
    [x + 160 * s, y - 240 * s], [x + 330 * s, y - 190 * s], [x + 430 * s, y - 90 * s], [x + 500 * s, y + 40]]), C.stone, { halftone: 0.35 });
  shape(poly([[x - 390 * s, y - 205 * s], [x - 210 * s, y - 245 * s], [x - 40 * s, y - 258 * s], [x + 160 * s, y - 236 * s], [x + 320 * s, y - 188 * s],
    [x + 280 * s, y - 165 * s], [x - 340 * s, y - 180 * s]]), C.grass, { lw: 5, halftone: 0.2 });
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 300 * s + k * 120 * s, y - 150 * s); ctx.lineTo(x - 330 * s + k * 120 * s, y + 10); ctx.stroke(); }
}
// the lighthouse with the keepers' house beside it; lit: the lamp burns, beam: its angle
function lighthouse(x, y, s, lit, beam = null) {
  shape(poly([[x - 150 * s, y], [x - 150 * s, y - 70 * s], [x - 40 * s, y - 70 * s], [x - 40 * s, y]]), C.white, { halftone: 0.15 });
  shape(poly([[x - 160 * s, y - 70 * s], [x - 95 * s, y - 110 * s], [x - 30 * s, y - 70 * s]]), '#3a3f4a', { lw: 5 });
  shape(poly([[x - 32 * s, y], [x - 22 * s, y - 150 * s], [x + 22 * s, y - 150 * s], [x + 32 * s, y]]), C.white, { halftone: 0.2 });
  shape(poly([[x - 34 * s, y - 150 * s], [x + 34 * s, y - 150 * s], [x + 34 * s, y - 160 * s], [x - 34 * s, y - 160 * s]]), C.ink, { lw: 3 });
  shape(poly([[x - 24 * s, y - 160 * s], [x + 24 * s, y - 160 * s], [x + 24 * s, y - 200 * s], [x - 24 * s, y - 200 * s]]), lit ? C.lamp : '#20242e', { lw: 5 });
  shape(() => { ctx.moveTo(x - 30 * s, y - 200 * s); ctx.quadraticCurveTo(x, y - 236 * s, x + 30 * s, y - 200 * s); }, C.red, { lw: 5 });
  if (lit && beam !== null) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lx = x, ly = y - 180 * s, len = 1500;
    for (const dir of [beam, beam + Math.PI]) {
      const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, len); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(dir - 0.09) * len, ly + Math.sin(dir - 0.09) * len * 0.35);
      ctx.lineTo(lx + Math.cos(dir + 0.09) * len, ly + Math.sin(dir + 0.09) * len * 0.35); ctx.fill();
    }
    ctx.restore();
  }
}
function bolt(x, y, seed) {
  const r = rng(seed); const pts = [[x, y]];
  let cx = x, cy = y; while (cy < 620) { cx += (r() - 0.5) * 120; cy += 50 + r() * 50; pts.push([cx, cy]); }
  ctx.save(); ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 40;
  for (const [lw, col] of [[18, C.ink], [8, '#fffbe8']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'miter'; ctx.beginPath(); poly(pts)(); ctx.stroke(); }
  ctx.restore();
}
function keeperFigure(x, y, s, col = '#d9b23a') {
  shape(() => { ctx.ellipse(x, y - 120 * s, 16 * s, 18 * s, 0, 0, 7); }, '#e3c3a0', { lw: 4 });
  shape(poly([[x - 26 * s, y], [x - 20 * s, y - 100 * s], [x + 20 * s, y - 100 * s], [x + 26 * s, y]]), col, { lw: 4, halftone: 0.2 });
  shape(poly([[x - 22 * s, y - 126 * s], [x + 22 * s, y - 126 * s], [x + 14 * s, y - 142 * s], [x - 14 * s, y - 142 * s]]), C.ink, { lw: 2 });
}

// ---------- the scenes ----------
const SCENE = {
  title(t, s) {
    sky(t, '#0c1222', '#24314d', 10, 11);
    const flash = flashAt(s, t);
    if (flash > 0.05) bolt(460, -10, 7);
    island(1300, 820, 1.1);
    lighthouse(1300, 560, 1.15, true, t * 1.1);
    sea(t, 760, 1.3, 4);
    rain(t, 160, 5);
    // the title, as on a comic's cover
    const a = ease((t - 1.6) / 0.5);
    if (a > 0) {
      ctx.save(); ctx.translate(W / 2 - 330, 300); ctx.rotate(-0.04); ctx.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); ctx.globalAlpha = a;
      ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      ctx.font = '150px Bangers';
      for (const [line, y] of [['THE VANISHING', -60], ['AT FLANNAN ISLES', 100]]) {
        ctx.fillStyle = C.red; ctx.fillText(line, 10, y + 10);
        ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText(line, 0, y);
        ctx.fillStyle = C.lamp; ctx.fillText(line, 0, y);
      }
      ctx.restore();
    }
    const b = ease((t - 2.6) / 0.5);
    if (b > 0) caption(T.sub, 330, 520, b, { size: 40, width: 900, rot: -0.02 });
  },

  door(t, s) {
    // a white wall, the iron gate in front, the wooden door; it opens at s.open onto darkness
    ctx.fillStyle = '#d8d4c8'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = dots; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.strokeStyle = 'rgba(11,13,20,.35)'; ctx.lineWidth = 3;
    for (let y = 60; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const dx = 760, dy = 170, dw = 400, dh = 760;
    shape(poly([[dx - 30, dy - 30], [dx + dw + 30, dy - 30], [dx + dw + 30, dy + dh], [dx - 30, dy + dh]]), '#9a958a', { halftone: 0.3 });
    // the dark inside
    shape(poly([[dx, dy], [dx + dw, dy], [dx + dw, dy + dh], [dx, dy + dh]]), '#06070b', { lw: 4 });
    const o = ease((t - s.open) / 2.4) * 0.82; // how far open
    const w = dw * Math.cos(o * Math.PI / 2);
    shape(poly([[dx, dy], [dx + w, dy + o * 26], [dx + w, dy + dh - o * 26], [dx, dy + dh]]), C.wood, { halftone: 0.25 + o * 0.3 });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    for (let k = 1; k < 5; k++) { const x = dx + w * k / 5; ctx.beginPath(); ctx.moveTo(x, dy + o * 26 * k / 5); ctx.lineTo(x, dy + dh - o * 26 * k / 5); ctx.stroke(); }
    shape(() => ctx.arc(dx + w - 40 * Math.cos(o * 1.5), dy + dh / 2, 14, 0, 7), '#b08d3a', { lw: 4 });
    // two pale eyes of light in the dark, once it's open? No: only an empty dark room, a chair's edge
    if (o > 0.4) { ctx.save(); ctx.globalAlpha = (o - 0.4) * 1.5; shape(poly([[dx + dw - 120, dy + dh - 40], [dx + dw - 120, dy + dh - 220], [dx + dw - 100, dy + dh - 220], [dx + dw - 100, dy + dh - 40]]), '#1a1c22', { lw: 3 }); ctx.restore(); }
    // the iron gate in front, half its height, open a little
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12;
    for (let k = 0; k < 9; k++) { const x = 560 + k * 100; ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, H); ctx.stroke(); shape(poly([[x - 14, 640], [x, 600], [x + 14, 640]]), C.ink, { lw: 0 }); }
    ctx.beginPath(); ctx.moveTo(520, 680); ctx.lineTo(1400, 680); ctx.moveTo(520, 960); ctx.lineTo(1400, 960); ctx.stroke();
    // wind on the wall
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) { const x = (k * 420 + t * 900) % (W + 400) - 200, y = 150 + k * 140; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 80, y - 30, x + 160, y + 30, x + 260, y); ctx.stroke(); }
  },

  wave(t, s) {
    sky(t, '#0e1424', '#33405e', 9, 21);
    // the west landing: a rock shelf, railings, three tiny figures
    const crash = s.crash, rise = ease((t - (crash - 3)) / 3), after = clamp((t - crash) / 2.5);
    sea(t, 700 - rise * 40, 1.6, 22);
    shape(poly([[-50, H + 50], [-50, 700], [300, 660], [620, 690], [820, 760], [900, H + 50]]), C.stone, { halftone: 0.4 });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(120, 600); ctx.lineTo(700, 640); ctx.stroke();
    for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(120 + k * 95, 603 + k * 6); ctx.lineTo(120 + k * 95, 668 + k * 4); ctx.stroke(); }
    if (t < crash + 0.15) { keeperFigure(380, 676, 0.75, '#d9b23a'); keeperFigure(470, 682, 0.75, '#d9b23a'); keeperFigure(560, 690, 0.75, '#5a6b80'); }
    // the wave: rising from the right, curling, then falling over the landing
    if (t > crash - 3) {
      // a tall wall of water from the right, its lip curling over towards the landing
      // (after the crash it collapses over the landing and sinks back, leaving it empty)
      const crest = lerp(H + 60, 140, rise) + ease(after) * 1000, xf = lerp(W + 250, 760, rise) - after * 450, curl = 160 * rise * (1 - after);
      shape(() => {
        ctx.moveTo(W + 200, H + 100); ctx.lineTo(W + 200, crest - 30);
        ctx.bezierCurveTo(W - 300, crest - 90, xf + 300, crest - 70, xf, crest + 20);          // the top, to the lip
        ctx.quadraticCurveTo(xf - curl * 0.6, crest + curl * 0.6, xf + curl * 0.2, crest + curl * 1.1); // the lip curls down
        ctx.quadraticCurveTo(xf + curl * 0.9, crest + curl * 0.8, xf + curl * 0.7, crest + curl * 0.3);  // and back in
        ctx.bezierCurveTo(xf + 260, crest + 380, xf + 330, H - 200, xf + 260, H + 100);         // the face, down to the sea
      }, '#2b5a6e', { lw: 8, halftone: 0.32 });
      // its darker inside under the lip, and foam along the top
      shape(() => { ctx.ellipse(xf + curl * 0.55, crest + curl * 0.75, curl * 0.35, curl * 0.25, 0.3, 0, 7); }, '#163544', { lw: 0, halftone: 0.4 });
      ctx.strokeStyle = C.foam; ctx.lineWidth = 7; ctx.lineCap = 'round';
      const r = rng(41);
      for (let k = 0; k < 14; k++) {
        const u = k / 14, x = lerp(xf + 30, W + 100, u), y = crest - 40 * Math.sin(u * 3) + 6;
        ctx.beginPath(); ctx.arc(x, y + 20, 22 + r() * 20, 3.6, 5.8); ctx.stroke();
      }
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(xf + 200 + k * 140, crest + 200 + k * 30); ctx.quadraticCurveTo(xf + 300 + k * 140, crest + 400, xf + 260 + k * 140, H); ctx.stroke(); }
    }
    // the crash: white water over everything, then falling away
    if (t >= crash) {
      const a = 1 - after, r = rng(31);
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < 40; i++) {
        const x = r() * W, y = H - (r() * 900 + 200) * (0.4 + after) , rad = 60 + r() * 140;
        shape(() => ctx.arc(x, y, rad, 0, 7), i % 3 ? C.foam : '#cde3ea', { lw: 5 });
      }
      ctx.restore();
    }
    rain(t, 150, 23);
  },
};

// the white of a lightning flash at a thunder cue (0..1)
function flashAt(s, t) {
  let f = 0;
  for (const c of s.cues) if (c.sfx === 'thunder' && t >= c.t) f = Math.max(f, Math.exp(-(t - c.t) * 7) * (t - c.t < 0.08 ? 1 : 0.7));
  return f;
}

// ---------- captions and sound words ----------
function wrap(text, width) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const next = line ? `${line} ${w}` : w; if (ctx.measureText(next).width > width && line) { lines.push(line); line = w; } else line = next; }
  if (line) lines.push(line);
  return lines;
}
function caption(text, x, y, a, { size = 38, width = 760, rot = -0.015 } = {}) {
  ctx.save(); ctx.font = `700 ${size}px "Comic Neue"`; ctx.textBaseline = 'top';
  const lines = wrap(text.toUpperCase(), width), lh = size * 1.22, pad = 24;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + pad * 2, h = lines.length * lh + pad * 2 - (lh - size);
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(10, 10, w, h);
  shape(poly([[0, 0], [w, 0], [w, h], [0, h]]), C.paper, { lw: 5 });
  ctx.fillStyle = C.ink;
  lines.forEach((l, i) => ctx.fillText(l, pad, pad + i * lh));
  ctx.restore();
}
function soundWord(word, x, y, age, rot) {
  if (age < 0 || age > 1.7) return;
  const pop = age < 0.12 ? lerp(0.3, 1.15, age / 0.12) : age < 0.22 ? lerp(1.15, 1, (age - 0.12) / 0.1) : 1;
  const a = age > 1.3 ? 1 - (age - 1.3) / 0.4 : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop, pop); ctx.globalAlpha = a;
  ctx.font = '130px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.strokeText(word, 8, 8); ctx.strokeText(word, 0, 0);
  ctx.fillStyle = C.red; ctx.fillText(word, 8, 8);
  ctx.fillStyle = C.lamp; ctx.fillText(word, 0, 0);
  ctx.restore();
}
const WORD_AT = { title: [1320, 220, 0.08], door: [1450, 300, 0.1], wave: [1100, 260, -0.08] };

// ---------- one frame ----------
function frame(i) {
  const time = i / T.fps;
  const s = T.scenes.find((x) => time >= x.start && time < x.start + x.dur) || T.scenes[T.scenes.length - 1];
  const t = time - s.start;
  ctx.save();
  ctx.fillStyle = '#f7f1e3'; ctx.fillRect(0, 0, W, H); // the page
  ctx.beginPath(); ctx.rect(BORDER, BORDER, W - BORDER * 2, H - BORDER * 2); ctx.clip();
  // a slow push in, and a shake when the wave hits
  const z = 1 + 0.05 * (t / s.dur);
  let sx = 0, sy = 0;
  if (s.crash && t > s.crash && t < s.crash + 0.8) { const k = 1 - (t - s.crash) / 0.8; sx = Math.sin(t * 90) * 22 * k; sy = Math.cos(t * 77) * 16 * k; }
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  SCENE[s.draw](t, s);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // lightning lights the whole panel
  const f = flashAt(s, t);
  if (f > 0) { ctx.fillStyle = `rgba(235,240,255,${f * 0.75})`; ctx.fillRect(0, 0, W, H); }
  // a dark edge
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // captions, then the sound words (each at the very moment its sound starts)
  s.caps.forEach((c, k) => { const a = ease((t - c.t) / 0.3); if (a > 0) caption(c.text, k % 2 ? 980 : 70, k % 2 ? 820 : 66, a); });
  for (const c of s.cues) if (c.word) { const [x, y, r] = WORD_AT[s.id] || [W / 2, 300, 0]; soundWord(c.word, x, y, t - c.t, r); }
  ctx.restore();
  // the panel's ink border
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.strokeRect(BORDER, BORDER, W - BORDER * 2, H - BORDER * 2);
  // in and out of each scene: a quick black
  const edge = Math.min(t, s.dur - t);
  if (edge < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - edge / 0.25})`; ctx.fillRect(0, 0, W, H); }
}
globalThis.frame = frame;
globalThis.grab = (i, q = 0.9) => { frame(i); return cv.toDataURL('image/jpeg', q); };
