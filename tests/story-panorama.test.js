// The story panorama (js/story-panorama.js) in a real browser: the story as it is (js/story-manifest.js) and the
// placeholder demonstration (?storydemo): its depths and planes, no bare spot anywhere the camera can go on four screens,
// Continue and a swipe moving the same camera from stop to stop with the next pictures decoded first, the pictures at
// their files' own size, reduced motion, the development view, Sister Ama's room with its window, and on to Choose Your Path.
// Run: node tests/story-panorama.test.js   (needs Playwright, as the other browser tests)
'use strict';
const path = require('path');
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright');
const { serve } = require(path.join(__dirname, 'serve.js'));
let passed = 0, failed = 0;
const check = (ok, what) => { if (ok) passed++; else { failed++; console.log('FAIL', what); } };
const SCREENS = [
  ['iPhone 13 Pro Max', { ...pw.devices['iPhone 13 Pro Max'] }],
  ['320 px', { viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['tablet', { viewport: { width: 834, height: 1194 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
];
async function openStory(browser, device, query, extra = {}) {
  const context = await browser.newContext({ ...device, ...extra });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Story panorama/.test(m.text())) errors.push(m.text()); });
  await page.goto(`${URL}/index.html?story${query}`);
  await page.waitForSelector('#sgAuth:not([hidden])', { timeout: 30000 });
  await page.waitForTimeout(300);
  await page.fill('#sgName', 'Pano tester'); await page.fill('#sgPass', 'secret12'); await page.fill('#sgPass2', 'secret12'); await page.click('#sgGo');
  await page.waitForSelector('#sgChars:not([hidden])'); await page.click('#sgNewGo');
  await page.waitForSelector('#sortiaIntro:not([hidden])', { timeout: 30000 });
  await page.waitForFunction(() => Intro.panorama.needed(0).every(id => Intro.panorama.planes().find(p => p.id === id).loaded), null, { timeout: 15000 });
  return { context, page, errors };
}
const cam = page => page.evaluate(() => ({ ...Intro.panorama.camera }));
let URL;
(async () => {
  URL = await serve();
  const browser = await pw.chromium.launch();

  // every screen, both panoramas: no bare spot anywhere the camera can go, and every stop reachable
  for (const [name, device] of SCREENS) for (const query of ['', '&storydemo', '&emvori']) {
    const { context, page, errors } = await openStory(browser, device, query);
    const label = `${name}${query || ' (story)'}`;
    const info = await page.evaluate(() => ({ gaps: Intro.panorama.gaps().length, count: Intro.panorama.count, depths: [...document.querySelectorAll('.sp-layer')].map(l => l.dataset.depth), dots: siDots.children.length }));
    check(info.gaps === 0, `${label}: no bare spot anywhere the camera can go (${info.gaps})`);
    // (the story: the far mountains a depth of their own behind the main one, as the owner's packages ask; the demo: three)
    check(info.depths.join() === (query ? 'background,main,foreground' : 'background,main'), `${label}: its depths, back to front (${info.depths})`);
    check(info.dots === info.count - 1, `${label}: a dot for every card (${info.dots} for ${info.count} stops)`);
    check(errors.length === 0, `${label}: no errors (${errors})`);
    await context.close();
  }

  // EMVORI's preview switched on in the app (Menu, Game), the plain address: the app on a phone's home screen can't add ?emvori
  {
    const context = await browser.newContext(SCREENS[0][1]);
    await context.addInitScript(() => localStorage.setItem('tilequest.storyPreview', 'emvori'));
    const page = await context.newPage();
    await page.goto(`${URL}/index.html?story`);
    await page.waitForSelector('#sgAuth:not([hidden])', { timeout: 30000 });
    await page.waitForTimeout(300);
    await page.fill('#sgName', 'Preview tester'); await page.fill('#sgPass', 'secret12'); await page.fill('#sgPass2', 'secret12'); await page.click('#sgGo');
    await page.waitForSelector('#sgChars:not([hidden])'); await page.click('#sgNewGo');
    await page.waitForSelector('#sortiaIntro:not([hidden])', { timeout: 30000 });
    check(await page.evaluate(() => siTitle.textContent === 'Emvori' && Intro.panorama.count === STORY_EMVORI.script.stops.length), 'the switch in the app: EMVORI\'s opening without ?emvori');
    await context.close();
  }

  // EMVORI stops 01 and 02, one valley, and on to 03 (docs/emvori/opening-three-layers, docs/emvori/continuous-01-02 and
  // -01-03, and docs/emvori/stop-03-05-approved for stop 03 itself, checked on its own below):
  // the far distance and the valley on one 4096 x 2048 rectangle at 0.2 and 0.55 from one camera (held at their own edge
  // past it), the foreground at 1 (stop 02's moved x 1400 on, stop 03's 1950); the camera travelling across it as each
  // is told in fragments; the picture above, the words under it; a swipe looks around and stays; from the one to the
  // next the camera slides on behind a near rock, the foreground changed only while the rock covers the whole picture,
  // never two versions of the figures at once. (Places in the sequence's 4096 pixels; a stop framed on its middles
  // (center) rather than its view's left edge.)
  const SCENES = [
    { stop: 0, front: 'emvori-opening-front', offset: 0, from: 220, to: 620, fragments: 3, title: 'Emvori',
      text: 'Lang geleden kende Emvori vrede.\n\nMijn broers, Narevima en ik hadden die wereld samen geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.' },
    { stop: 1, front: 'emvori-homecoming-front', offset: 1400, from: 1700, to: 1950, fragments: 2, title: 'Tyvu', faces: [2393, 2924],
      text: 'Ik was Tyvu, de jongste. Ik verkende de bergen en zocht veilige plaatsen voor haar schepselen. Wanneer ik thuiskwam, legde ze haar werk neer om naar mijn verhalen te luisteren.' },
  ];
  const VALLEY = ['emvori-opening-far', 'emvori-opening-mid'];
  const scene = (page, sc) => page.evaluate(([sc, VALLEY]) => {
    const r = id => document.querySelector(`.sp-plane[data-id="${id}"]`).getBoundingClientRect(), w = document.querySelector('.si-world').getBoundingClientRect();
    const left = (id, off = 0) => { const k = r(id); return (w.left - k.left) / (k.width / 4096) + off; }, far = r(VALLEY[0]), front = r(sc.front), k = front.width / 4096;
    const shown = e => e.style.display !== 'none' && getComputedStyle(e).opacity !== '0' && e.getBoundingClientRect().right > w.left && e.getBoundingClientRect().left < w.right;
    // (the view's left edge in the sequence's pixels, from the camera: a foreground held at its edge (hold) isn't where it's placed)
    const L = (Intro.panorama.camera.x - w.width / 2 / Intro.panorama.scale - STORY_EMVORI.script.stops[0].frame[0]) / (724 / 2048);
    return { h: w.height, far: left(VALLEY[0]), mid: left(VALLEY[1]), front: L, view: [L, L + w.width / k], top: (w.top - front.top) / k,
      frontOk: front.left <= w.left + 0.5 && front.right >= w.right - 0.5,
      x: Intro.panorama.camera.x, start: Intro.panorama.stop(sc.stop).x, end: Intro.panorama.stop(sc.stop).looks.end.x,
      covered: far.left <= w.left + 0.5 && far.right >= w.right - 0.5 && far.top <= w.top + 0.5 && far.bottom >= w.bottom - 0.5 && front.bottom >= w.bottom - 0.5,
      below: siTitle.getBoundingClientRect().top >= w.bottom - 0.5, footIn: siFoot.getBoundingClientRect().bottom <= innerHeight + 0.5, copy: siCopy.textContent, title: siTitle.textContent,
      split: document.querySelector('.si-col').classList.contains('si-split'), gaps: Intro.panorama.gaps().length,
      others: [...document.querySelectorAll('.sp-plane')].filter(e => ![...VALLEY, sc.front].includes(e.dataset.id) && shown(e)).map(e => e.dataset.id) };
  }, [sc, VALLEY]);
  const settledStory = page => page.waitForFunction(() => !['moving', 'si-cut', 'si-waking', 'si-sweep'].some(c => sortiaIntro.classList.contains(c)), null, { timeout: 15000 });
  const swipe = page => page.evaluate(() => { const box = sortiaIntro, target = document.querySelector('.si-world');
    const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 200 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 200 })] }));
    t('touchstart', 300); for (const x of [290, 260, 230, 200]) t('touchmove', x); t('touchend', 200); });
  const checkScene = async (page, sc, label, device, extra) => {
    const st = await page.evaluate(i => STORY_EMVORI.script.stops[i], sc.stop);
    check(st.title === sc.title && st.beats.length === sc.fragments && st.beats.map(b => b.text).join('') === st.text && st.text === sc.text, `${label}: its ${sc.fragments} fragments together are the words of the sequence's manifest`);
    await page.waitForFunction(ids => ids.every(id => Intro.panorama.planes().find(p => p.id === id).loaded), [...VALLEY, sc.front], { timeout: 20000 });
    const a = await scene(page, sc);
    check(a.split && a.below && a.covered && a.gaps === 0 && !a.others.length, `${label}: the picture above, the words under it, no bare edge, nothing of another scene (${JSON.stringify(a)})`);
    if (!extra.reducedMotion) {
      // told a fragment at a time while the camera travels; it has room for all of it below the picture (and where the
      // stop names its figures, each in view as its fragment begins, at the manifest's times)
      const told = await page.waitForFunction(t => siCopy.textContent === t, st.text, { timeout: 30000 }).then(() => true, () => false);
      const b = await scene(page, sc);
      check(told && b.below && b.footIn && b.x > a.start, `${label}: all fragments told, under the picture, the camera on its way (${b.x.toFixed(1)} from ${a.start.toFixed(1)})`);
      if (sc.onsets) {
        const rec = await page.evaluate(() => onsetRec), t0 = rec[0] ? rec[0].t : 0;
        check(rec.slice(1).every((r, n) => r && Math.abs((r.t - t0) / 1000 - (sc.onsets[n + 1] - sc.onsets[0])) < 0.35),
          `${label}: its fragments at the manifest's times (${rec.map(r => r && ((r.t - t0) / 1000).toFixed(2)).join(', ')} s)`);
        check(rec.every((r, n) => !n || (r && r.L <= sc.framed[n][0] && r.R >= sc.framed[n][1])), `${label}: each named figure in view as its fragment begins (${rec.map(r => r && `${Math.round(r.L)}-${Math.round(r.R)}`).join(', ')})`);
      }
    } else {
      await page.waitForTimeout(600);
      const b = await scene(page, sc);
      check(b.copy === st.text && Math.abs(b.x - b.start) < 0.5 && b.footIn, `${label}: told whole at once, the camera not travelling`);
    }
    // the camera held at its start, middle and end: each plane's left edge in the picture's pixels as the package's
    // x = 220 + (camera - 220) * factor (within a css pixel on screen: the planes are placed on whole device pixels), the
    // camera held in the picture (a view too wide for the whole way travels less)
    const rows = [];
    for (const u of [0, 0.5, 1]) {
      await page.evaluate(([u, i]) => { const c = Intro.panorama.stop(i); Intro.panorama.halt(); Intro.panorama.place({ ...c, x: c.x + (c.looks.end.x - c.x) * u }); }, [u, sc.stop]);
      rows.push(await scene(page, sc));
    }
    const vw = rows[0].view[1] - rows[0].view[0], held = x => Math.max(Math.min(x, (sc.limit || 4096) - vw), sc.offset);
    const lo = held(sc.center ? sc.from - vw / 2 : sc.from), hi = held(sc.center ? sc.to - vw / 2 : sc.to);
    // (the far planes keep behind, but never past their own edge: there they keep with the camera)
    const ratio = (k, f) => Math.max(...rows.map(r => Math.abs(r[k] - Math.min(220 + (r.front - 220) * f, 4096 - vw)) * r.h / 2048));
    check(Math.abs(rows[0].front - lo) < 2.5 && Math.abs(rows[2].front - hi) < 2.5, `${label}: the camera from x ${lo.toFixed(0)} to ${hi.toFixed(0)} of the picture (${rows[0].front.toFixed(1)} to ${rows[2].front.toFixed(1)})`);
    check(rows.every(r => r.covered && r.frontOk), `${label}: every plane where it should be, no bare edge and no edge of the foreground at start, middle and end`);
    if (sc.faces) check(rows.every(r => r.view[0] <= sc.faces[0] - 60 && r.view[1] >= sc.faces[1] + 60 && r.top <= 90), `${label}: both faces in view all the way (${rows.map(r => r.view.map(Math.round).join('-'))})`);
    if (sc.looks) {
      const views = [];
      for (const [k, [x0, x1]] of Object.entries(sc.looks)) {
        await page.evaluate(([k, i]) => { const c = Intro.panorama.stop(i); Intro.panorama.halt(); Intro.panorama.place(k ? c.looks[k] : c); }, [k, sc.stop]);
        const r = await scene(page, sc); views.push({ k, ok: r.view[0] <= x0 && r.view[1] >= x1 && r.covered && r.top <= 90, v: r.view.map(Math.round).join('-') });
      }
      check(views.every(v => v.ok), `${label}: each framing has its figures in view, whole in height, no bare edge (${views.map(v => `${v.k || 'at'} ${v.v}`).join(', ')})`);
    }
    if (extra.reducedMotion) check(ratio('far', 1) < 1 && ratio('mid', 1) < 1, `${label}: the planes moving as one picture`);
    else check(ratio('far', 0.2) < 1 && ratio('mid', 0.55) < 1, `${label}: far at 0.2, the valley at 0.55, the figures on their rock at 1 (${ratio('far', 0.2).toFixed(2)}, ${ratio('mid', 0.55).toFixed(2)})`);
    if (device.hasTouch) {
      // a swipe looks around (at half the finger's pace) and the camera stays there
      await page.evaluate(i => { Intro.panorama.halt(); Intro.panorama.place(Intro.panorama.stop(i)); }, sc.stop);
      const before = await scene(page, sc);
      await swipe(page); await page.waitForTimeout(900);
      const after = await scene(page, sc), scale = await page.evaluate(() => Intro.panorama.scale), want = Math.min(50 / scale, before.end - before.x);
      check(Math.abs((after.x - before.x) - want) < 1 && after.copy === st.text && after.title === sc.title, `${label}: a swipe looks around calmly, at half the finger's 100 px, and the camera stays (${(after.x - before.x).toFixed(1)} of ${want.toFixed(1)})`);
    }
  };
  // every frame of the way between them: the camera, which foreground shows, the rock, the picture's height, the words
  const recordWay = (page, ids = ['emvori-opening-front', 'emvori-homecoming-front']) => page.evaluate(ids => { window.wayRec = []; const op = id => { const e = document.querySelector(`[data-id="${id}"]`); return e.style.display === 'none' ? 0 : +getComputedStyle(e).opacity; };
    const w = document.querySelector('.si-world');
    // (bare: a part of the view the foreground shown doesn't reach, wider than 2 css px, not under the rock's painted part)
    const bareOf = () => { const id = op(ids[0]) > 0.5 ? ids[0] : op(ids[1]) > 0.5 ? ids[1] : null, v = w.getBoundingClientRect(); if (!id) return 0;
      const p = document.querySelector(`[data-id="${id}"]`).getBoundingClientRect(), box = document.querySelector('.sp-sweep'), r = box && box.style.display !== 'none' ? box.getBoundingClientRect() : null;
      const gaps = [[v.left, Math.min(v.right, p.left)], [Math.max(v.left, p.right), v.right]].filter(([a, b]) => b - a > 2);
      return gaps.filter(([a, b]) => !(r && r.left + 0.11 * r.width <= a + 2 && r.left + 0.89 * r.width >= b - 2)).length; };
    const f = () => { const r = Intro.panorama.rock; wayRec.push({ bare: bareOf(), x: Intro.panorama.camera.x, a: op(ids[0]), h: op(ids[1]), rock: !!(r && r.shown), cov: !!(r && r.covered),
      picH: Math.round(w.getBoundingClientRect().height), top: Math.round(siCopy.getBoundingClientRect().top), dim: +getComputedStyle(siCopy).opacity }); window.wayReq = requestAnimationFrame(f); }; f(); }, ids);
  const wayOf = async page => { const rec = await page.evaluate(() => { cancelAnimationFrame(wayReq); return wayRec; });
    const swaps = rec.filter((r, i) => i && (rec[i - 1].a > 0.5) !== (r.a > 0.5));
    return { frames: rec.length, rockFrames: rec.filter(r => r.rock).length, both: rec.filter(r => r.a > 0.01 && r.h > 0.01).length, swaps: swaps.length, swapCovered: swaps.every(r => r.cov),
      up: rec.every((r, i) => !i || r.x >= rec[i - 1].x - 1e-6), down: rec.every((r, i) => !i || r.x <= rec[i - 1].x + 1e-6),
      bare: rec.filter(r => r.bare).length, picH: new Set(rec.map(r => r.picH)).size, top: new Set(rec.map(r => r.top)).size, dim: Math.min(...rec.map(r => r.dim)) }; };
  // EMVORI stop 03 (docs/emvori/stop-03-05-approved, its Sequence_Manifest.json): the terrace, the camera as the approved
  // preview's keyframes: on the hawk (Narevima and Tyvu) as the first sentence comes, down to Dazek and Borzun (in view by
  // 7.7 s, before he's named at 6.2 s... the move begun at 3.1 s), to Esku and Kesru (12.4 s, named at 11.4 s), back to
  // Narevima and Tyvu by 20.3 s ("levenskracht" at 15.8 s), stop 04's question view, held. Each crop whole in view.
  // (Places in the terrace's 1774 x 887 pixels, the view read from the terrace's own place on screen.)
  const S3_TEXT = 'Als dank schonk ze me een havik.\n\nDazek had van haar een leeuw gekregen, Borzun. Esku een raaf, Kesru. Ieder dier droeg iets van haar levenskracht.';
  const PAIR = [1090, 1545]; // (Narevima's face to Tyvu's, the hawk between them)
  const CROPS = { hawk: [683, 0, 933.684], borzun: [182, 295, 575], kesru: [340, 304, 565] };
  const cropBox = ([l, t, w]) => [l, t, l + w, t + w * 684 / 720];
  const terraceView = page => page.evaluate(() => { const ter = document.querySelector('[data-id="emvori-release-terrace"]'), t = ter.getBoundingClientRect(), v = document.querySelector('.si-world').getBoundingClientRect(), k = t.width / 1774;
    return { L: (v.left - t.left) / k, R: (v.right - t.left) / k, T: (v.top - t.top) / k, B: (v.bottom - t.top) / k, op: +getComputedStyle(ter).opacity, picH: Math.round(v.height) }; });
  const holds = (v, [l, t, r, b]) => v.L <= l + 2 && v.R >= r - 2 && v.T <= t + 2 && v.B >= b - 2; // (within 2 of its pixels)
  const record3 = page => page.evaluate(() => { window.rec3 = []; const w = document.querySelector('.si-world');
    const f = () => { const ter = document.querySelector('[data-id="emvori-release-terrace"]'), t = ter.getBoundingClientRect(), v = w.getBoundingClientRect(), k = t.width / 1774;
      rec3.push({ t: performance.now(), title: siTitle.textContent, copy: siCopy.textContent, cut: sortiaIntro.classList.contains('si-cut') || sortiaIntro.classList.contains('si-waking'),
        L: (v.left - t.left) / k, R: (v.right - t.left) / k, T: (v.top - t.top) / k, B: (v.bottom - t.top) / k, op: +getComputedStyle(ter).opacity, picH: Math.round(v.height), top: Math.round(siCopy.getBoundingClientRect().top) });
      window.rec3Req = requestAnimationFrame(f); }; f(); });
  const stop3 = page => page.evaluate(() => { cancelAnimationFrame(rec3Req); return rec3; });
  const checkStop3 = async (page, label, extra) => {
    const st = await page.evaluate(() => STORY_EMVORI.script.stops[2]);
    check(st.title === 'Drie geschenken' && st.text === S3_TEXT && st.beats.map(b => b.text).join('') === st.text && !st.cut && !st.explore, `${label}: its sentences together are the approved words`);
    await page.waitForFunction(() => Intro.panorama.planes().find(p => p.id === 'emvori-release-terrace').loaded, null, { timeout: 20000 });
    const a = await page.evaluate(() => { const w = document.querySelector('.si-world').getBoundingClientRect();
      return { split: document.querySelector('.si-col').classList.contains('si-split'), below: siTitle.getBoundingClientRect().top >= w.bottom - 0.5 }; });
    const ask = await page.evaluate(() => { const c = Intro.panorama.camera, s = Intro.panorama.stop(3); return Math.abs(c.x - s.x) < 0.5 && Math.abs(c.y - s.y) < 0.5 && Math.abs(c.zoom - s.zoom) < 1e-3; });
    if (!extra.reducedMotion) {
      const told = await page.waitForFunction(t => siCopy.textContent === t, st.text, { timeout: 30000 }).then(() => true, () => false);
      await page.waitForFunction(() => { const c = Intro.panorama.camera, s = Intro.panorama.stop(3); return Math.abs(c.x - s.x) < 0.5 && Math.abs(c.zoom - s.zoom) < 1e-3; }, null, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(400);
      const rec = (await stop3(page)).filter(r => r.title === st.title), t0 = rec.find(r => r.copy === st.beats[0].text);
      const at = s => rec.filter(r => t0 && (r.t - t0.t) / 1000 >= s[0] && (r.t - t0.t) / 1000 <= s[1]);
      const onset = text => { const r = rec.find(r => r.copy.endsWith(text)); return r && t0 ? (r.t - t0.t) / 1000 : NaN; };
      const times = [onset('Borzun.'), onset('Kesru.'), onset('levenskracht.')];
      check(told && [6.2, 11.4, 15.8].every((w, n) => Math.abs(times[n] - w) < 0.35), `${label}: Borzun, Kesru and the last sentence at the preview's 6.2, 11.4 and 15.8 s (${times.map(t => t.toFixed(2)).join(', ')} s)`);
      const first = rec[0];
      check(at([0, 3.0]).every(r => Math.abs(r.L - first.L) < 0.5 && r.L <= PAIR[0] && r.R >= PAIR[1]), `${label}: on Narevima, Tyvu and the hawk until 3.1 s (${Math.round(first.L)}-${Math.round(first.R)})`);
      const b = at([7.8, 9.8]), k = at([12.5, 15.6]);
      check(b.length > 20 && b.every(r => holds(r, cropBox(CROPS.borzun))), `${label}: Dazek and Borzun whole in view from 7.7 to 9.9 s (${b[0] && [b[0].L, b[0].T, b[0].R, b[0].B].map(Math.round).join(',')})`);
      check(k.length > 20 && k.every(r => holds(r, cropBox(CROPS.kesru))), `${label}: Esku and Kesru whole in view from 12.4 to 15.7 s (${k[0] && [k[0].L, k[0].T, k[0].R, k[0].B].map(Math.round).join(',')})`);
      const last = rec[rec.length - 1];
      check(Math.abs(last.L - first.L) < 0.5 && Math.abs(last.T - first.T) < 0.5 && Math.abs(last.R - first.R) < 0.5, `${label}: back on Narevima and Tyvu at the end, the view it began in (stop 04's) (${Math.round(last.L)}-${Math.round(last.R)})`);
      // (smooth: no frame's view more than a twentieth of the picture's width from the one before)
      const jump = Math.max(...rec.slice(1).map((r, n) => Math.max(Math.abs(r.L - rec[n].L), Math.abs(r.T - rec[n].T))));
      check(jump < (first.R - first.L) / 20 && rec.every(r => !r.cut && r.op === 1 && r.picH === first.picH && r.top === first.top), `${label}: the camera smooth, never black, the picture and words in place (largest step ${jump.toFixed(1)} px)`);
    } else {
      await page.waitForTimeout(600);
      check(await page.evaluate(t => siCopy.textContent === t, st.text) && ask, `${label}: told whole at once, in stop 04's question view`);
    }
    // each crop placed whole in view (the camera put on each of the stop's looks)
    // (the first view: the preview's whole where the screen is wide enough, else at least Narevima's face to Tyvu's)
    const views = [], wide = await page.evaluate(() => { const c = Intro.panorama.stop(2); return document.querySelector('.si-world').clientWidth / Intro.panorama.scale / c.zoom >= 933.684 * 724 / 887 - 1; });
    for (const [key, crop] of [['', CROPS.hawk], ['borzun', CROPS.borzun], ['kesru', CROPS.kesru], ['end', CROPS.hawk]]) {
      await page.evaluate(k => { const c = Intro.panorama.stop(2); Intro.panorama.halt(); Intro.panorama.place(k ? c.looks[k] : c); }, key);
      const v = await terraceView(page), [l, t, r, b] = cropBox(crop);
      views.push({ key, ok: (key === 'borzun' || key === 'kesru' ? holds(v, [l, t, r, b]) : v.L <= PAIR[0] && v.R >= PAIR[1] && (wide ? v.L <= l + 1 && v.R >= r - 1 : true)) && v.L >= -0.5 && v.R <= 1774.5 && v.T >= -0.5 && v.B <= 887.5, v: [v.L, v.T, v.R, v.B].map(Math.round).join(',') });
    }
    check(views.every(v => v.ok), `${label}: each framing whole in view, within the picture (${views.map(v => `${v.key || 'at'} ${v.v}`).join(' / ')})`);
    check(a && a.split && a.below, `${label}: the picture above, the words under it`);
  };
  for (const [name, device, extra] of [['375x667', { ...SCREENS[1][1], viewport: { width: 375, height: 667 } }, {}], ['390x844', { ...SCREENS[1][1], viewport: { width: 390, height: 844 } }, {}],
    ['428x926', { ...SCREENS[1][1], viewport: { width: 428, height: 926 } }, {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, '&emvori', extra);
    const still = !!extra.reducedMotion;
    await checkScene(page, SCENES[0], `EMVORI opening, ${name}`, device, extra);
    // on through the same valley to stop 02: no black; the camera only onward, the rock across the picture, the four
    // changed for Narevima and Tyvu once, while the rock's opaque middle covers it all; the picture's height and the words'
    // place unchanged, the words not dimmed (with reduced motion: no rock, at once)
    await page.evaluate(i => { Intro.panorama.halt(); Intro.panorama.place(Intro.panorama.stop(i).looks.end); }, 0);
    await recordWay(page);
    await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => siTitle.textContent === 'Tyvu', null, { timeout: 15000 }); await settledStory(page);
    const on = await wayOf(page);
    check(!(await page.evaluate(() => sortiaIntro.classList.contains('si-cut'))) && on.both === 0 && on.bare === 0 && on.swaps === 1 && on.up && on.picH === 1 && on.top === 1 && on.dim === 1
      && (still ? on.rockFrames === 0 : on.rockFrames > 20 && on.swapCovered), `EMVORI 01 to 02, ${name}: through the valley without black, the foreground changed once ${still ? 'at once' : 'under the rock'}, never both, the picture and words in place (${JSON.stringify(on)})`);
    await checkScene(page, SCENES[1], `EMVORI stop 02, ${name}`, device, extra);
    // and back the same way, the rock crossing the other way, to where stop 01 ended
    await page.evaluate(i => { Intro.panorama.halt(); Intro.panorama.place(Intro.panorama.stop(i)); }, 1);
    await recordWay(page);
    await page.keyboard.press('ArrowLeft'); await page.waitForFunction(() => siTitle.textContent === 'Emvori', null, { timeout: 15000 }); await settledStory(page);
    const backWay = await wayOf(page), back = await scene(page, SCENES[0]);
    check(backWay.both === 0 && backWay.bare === 0 && backWay.swaps === 1 && backWay.down && backWay.picH === 1 && (still ? backWay.rockFrames === 0 : backWay.swapCovered), `EMVORI 02 to 01, ${name}: back the same way (${JSON.stringify(backWay)})`);
    const vw = back.view[1] - back.view[0];
    check(back.split && back.covered && back.below && !back.others.length && Math.abs(back.front - Math.min(620, 4096 - vw)) < 2.5, `EMVORI opening, ${name}: back where stop 01 ended (${back.front.toFixed(1)})`);
    // on to stop 02 again, and on through the same valley to stop 03 the same way (the rock mirrored), from where stop 02
    // ends; stop 03 told and framed; back to where stop 02 ended
    await onTo(page, 'Tyvu');
    if (await page.evaluate(() => siCopy.textContent !== STORY_EMVORI.script.stops[1].text)) await page.click('#siNext');
    await page.evaluate(i => { Intro.panorama.halt(); Intro.panorama.place(Intro.panorama.stop(i).looks.end); }, 1);
    await recordWay(page, ['emvori-homecoming-front', 'emvori-release-terrace']);
    if (!still) await record3(page);
    await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => siTitle.textContent === 'Drie geschenken', null, { timeout: 15000 }); await settledStory(page);
    const on3 = await wayOf(page);
    check(!(await page.evaluate(() => sortiaIntro.classList.contains('si-cut'))) && on3.both === 0 && on3.bare === 0 && on3.swaps === 1 && on3.up && on3.picH === 1 && on3.top === 1 && on3.dim === 1
      && (still ? on3.rockFrames === 0 : on3.rockFrames > 20 && on3.swapCovered), `EMVORI 02 to 03, ${name}: on through the valley without black, the foreground changed once ${still ? 'at once' : 'under the rock'}, never both, the picture and words in place (${JSON.stringify(on3)})`);
    if (!still) check(await page.evaluate(() => document.querySelector('.sp-sweep img').style.transform === 'scaleX(-1)'), `EMVORI 02 to 03, ${name}: the rock mirrored`);
    await checkStop3(page, `EMVORI stop 03, ${name}`, extra);
    await page.evaluate(i => { Intro.panorama.halt(); Intro.panorama.place(Intro.panorama.stop(i)); }, 2);
    await recordWay(page, ['emvori-homecoming-front', 'emvori-release-terrace']);
    await page.keyboard.press('ArrowLeft'); await page.waitForFunction(() => siTitle.textContent === 'Tyvu', null, { timeout: 15000 }); await settledStory(page);
    const back3 = await wayOf(page), b2 = await scene(page, SCENES[1]);
    check(back3.both === 0 && back3.bare === 0 && back3.swaps === 1 && back3.down && back3.picH === 1 && (still ? back3.rockFrames === 0 : back3.swapCovered), `EMVORI 03 to 02, ${name}: back the same way (${JSON.stringify(back3)})`);
    const vw2 = b2.view[1] - b2.view[0];
    check(b2.split && b2.covered && b2.below && !b2.others.length && Math.abs(b2.front - Math.min(1950, 4096 - vw2)) < 2.5, `EMVORI stop 02, ${name}: back where it ended (${b2.front.toFixed(1)})`);
    check(!errors.length, `EMVORI 01, 02 and 03, ${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }
  // (Continue until the stop called title is there, each move waited for)
  async function onTo(page, title) {
    for (let i = 0; i < 14 && await page.evaluate(() => siTitle.textContent) !== title; i++) { await page.click('#siNext'); await page.waitForTimeout(300); await settledStory(page); }
    check(await page.evaluate(() => siTitle.textContent) === title, `on to ${title}`);
  }
  // (on past the opening: Continue until stop 02 is there, each move waited for)
  const pastOpening = async page => {
    for (let i = 0; i < 4 && await page.evaluate(() => siTitle.textContent) !== 'Tyvu'; i++) { await page.click('#siNext'); await page.waitForTimeout(300); await settledStory(page); }
    // (stop 02 told in fragments: once it has begun, Continue tells the rest at once, so the next Continue moves on)
    await page.waitForFunction(() => siCopy.textContent.length > 0, null, { timeout: 10000 });
    if (await page.evaluate(() => siCopy.textContent !== STORY_EMVORI.script.stops[1].text)) await page.click('#siNext');
    await page.waitForFunction(() => siCopy.textContent === STORY_EMVORI.script.stops[1].text, null, { timeout: 10000 });
  };

  // EMVORI stop 03 (its own checks above), straight on to stop 04, Vrijlaten (docs/emvori/stop-03-05-approved and
  // stop-04-release-overhead): the same terrace, the question in stop 03's last view (no black, no jump), the camera
  // easing right to Narevima and Tyvu with the hawk on his hand through the answer; then the rock across the picture, and under its opaque middle the view from above and the last sentence at
  // once (never the terrace and the overhead without the rock between them); the hawk gliding over the ridges, the
  // overhead filling the picture all the way; Continue shows all of it; back and on again. With reduced
  // motion: told a sentence at a time in still pictures, no rock, the overhead still.
  const N_FACE = [1090, 1170], T_FACE = [1480, 1610]; // (Narevima's and Tyvu's faces in the terrace's pixels)
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['320 px', SCREENS[1][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, '&emvori', extra);
    const still = !!extra.reducedMotion;
    const byTitle = t => page.evaluate(t => STORY_EMVORI.script.stops.find(s => s.title === t), t);
    const s3 = await byTitle('Drie geschenken'), st = await byTitle('Vrijlaten');
    check(st.beats.map(b => b.text).join('') === st.text && st.text.startsWith('‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.')
      && st.text.endsWith('Ik hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.'), `${name}: stop 04's sentences together are its words, the question first`);
    await pastOpening(page); await onTo(page, 'Drie geschenken');
    if (await page.evaluate(t => siCopy.textContent !== t, s3.text)) await page.click('#siNext');
    await page.waitForFunction(t => siCopy.textContent === t, s3.text, { timeout: 10000 });
    await page.evaluate(() => { window.sawCut = false; new MutationObserver(() => { if (sortiaIntro.classList.contains('si-cut')) sawCut = true; }).observe(sortiaIntro, { attributes: true }); });
    // every frame of stop 04: the words, the camera across the terrace, the rock, the overhead, what covers the picture
    await page.evaluate(() => { window.rec4 = []; const K = 724 / 887, w = document.querySelector('.si-world');
      const f = () => { const st = STORY_EMVORI.script.stops[3], v = w.getBoundingClientRect(), sc = Intro.panorama.scale, r = Intro.panorama.rock, o = Intro.panorama.overhead;
        const ter = document.querySelector('[data-id="emvori-release-terrace"]').getBoundingClientRect(), L = (Intro.panorama.camera.x - v.width / 2 / sc - st.frame[0]) / K;
        const tv = (v.left - ter.left) / (ter.width / 1774), tt = (v.top - ter.top) / (ter.width / 1774);
        if (siTitle.textContent === 'Drie geschenken') window.last3 = { tv, tt, picH: Math.round(v.height) };
        if (sortiaIntro.classList.contains('si-cut') || sortiaIntro.classList.contains('si-waking')) window.sawCut = true;
        if (siTitle.textContent === 'Vrijlaten' && !rec4.length) window.first4 = { tv, tt, picH: Math.round(v.height) };
        if (siTitle.textContent === 'Vrijlaten') rec4.push({ t: performance.now(), copy: siCopy.textContent, L, R: L + v.width / sc / K,
          rock: !!(r && r.shown), cov: !!(r && r.covered), over: !!(o && o.shown), p: o ? o.p : 0, picH: Math.round(v.height), top: Math.round(siCopy.getBoundingClientRect().top),
          filled: o && o.shown ? o.terrain.left <= v.left + 0.5 && o.terrain.right >= v.right - 0.5 && o.terrain.top <= v.top + 0.5 && o.terrain.bottom >= v.bottom - 0.5
            : ter.left <= v.left + 0.5 && ter.right >= v.right - 0.5 && ter.top <= v.top + 0.5 && ter.bottom >= v.bottom - 0.5,
          hawk: o && o.shown ? (h => h.x - h.w / 2 >= v.left - 2 && h.x + h.w / 2 <= v.right + 2 && h.y - h.h / 2 >= v.top - 2 && h.y + h.h / 2 <= v.bottom + 2 && h.w >= 0.2 * v.width && h.w <= 0.6 * v.width)(o.hawk) : null });
        window.rec4Req = requestAnimationFrame(f); }; f(); });
    await page.click('#siNext');
    await page.waitForFunction(() => siTitle.textContent === 'Vrijlaten', null, { timeout: 10000 });
    const join = await page.evaluate(() => ({ sawCut, last3, first4 }));
    check(!join.sawCut && join.last3 && join.first4 && Math.abs(join.last3.tv - join.first4.tv) < 0.5 && Math.abs(join.last3.tt - join.first4.tt) < 0.5 && join.last3.picH === join.first4.picH,
      `${name}: from stop 03 to 04 without black, the question in exactly stop 03's last view (${JSON.stringify(join)})`);
    await page.waitForFunction(t => siCopy.textContent === t, st.text, { timeout: 30000 });
    await page.waitForTimeout(still ? 800 : 6200);
    const rec = await page.evaluate(() => { cancelAnimationFrame(rec4Req); return rec4; });
    const texts = st.beats.map((_, n) => st.beats.slice(0, n + 1).map(b => b.text).join('')), on = texts.map(t => rec.find(r => r.copy === t));
    const swapAt = rec.findIndex(r => r.over), pre = rec.slice(0, swapAt), post = rec.slice(swapAt);
    check(swapAt > 0 && on.every(Boolean) && on[0].t - rec[0].t < 400 && on[2] === rec[swapAt], `${name}: its sentences one at a time, the last as the view from above comes (${on.map(r => r && ((r.t - rec[0].t) / 1000).toFixed(2)).join(', ')} s)`);
    check(Math.abs((on[1].t - on[0].t) / 1000 - st.beats[1].wait / 1000) < 0.3 && Math.abs((on[2].t - on[1].t) / 1000 - (still ? st.beats[2].wait : st.beats[2].wait + st.wipe.ms / 2) / 1000) < 0.35,
      `${name}: the answer after the question's ${st.beats[1].wait / 1000} s, the overhead ${still ? 'after its wait' : 'under the rock half way across'}`);
    check(rec.every(r => r.filled) && new Set(rec.map(r => r.picH)).size === 1 && new Set(rec.map(r => r.top)).size === 1, `${name}: the picture filled all the way, its height and the words' place unchanged`);
    // (a picture too wide for the terrace to move across shows it whole and stays)
    const room = await page.evaluate(() => Intro.panorama.stop(3).looks.end.x - Intro.panorama.stop(3).x);
    check(pre.every((r, i) => !i || r.L >= pre[i - 1].L - 1e-6) && (still || room < 1 || pre[pre.length - 1].L > pre[0].L + 50), `${name}: the camera only rightward across the terrace (${Math.round(pre[0].L)} to ${Math.round(pre[pre.length - 1].L)})`);
    const asking = rec.filter(r => r.t < on[1].t);
    check(asking.every(r => Math.abs(r.L - rec[0].L) < 0.5), `${name}: the camera still while the question is asked, moving only with the answer`);
    const end = pre[pre.length - 1];
    check(end.L <= N_FACE[0] && end.R >= T_FACE[1], `${name}: Narevima and Tyvu both in view before the rock (${Math.round(end.L)}-${Math.round(end.R)})`);
    if (still) check(!rec.some(r => r.rock) && post.every(r => r.p === post[0].p), `${name}: no rock, the overhead a still picture`);
    else {
      check(rec[swapAt - 1].rock && rec[swapAt - 1].cov && rec[swapAt].cov, `${name}: the overhead comes only while the rock covers the whole picture`);
      check(pre.filter(r => r.rock).length > 20 && post.filter(r => r.rock).length > 20 && !rec.slice(-5).some(r => r.rock), `${name}: the rock across and gone`);
      check(post.every((r, i) => !i || r.p >= post[i - 1].p) && post[post.length - 1].p === 1, `${name}: the hawk glides on to the end of its way (${post[post.length - 1].p.toFixed(2)})`);
    }
    check(post.every(r => r.hawk), `${name}: the hawk in view all the way, recognisably large (a fifth to three fifths of the picture's width)`);
    // back (no overhead left), on again, Continue during the question shows all of it at once
    await page.click('#siBack'); await page.waitForFunction(() => siTitle.textContent === 'Drie geschenken', null, { timeout: 10000 }); await settledStory(page);
    check(await page.evaluate(() => !Intro.panorama.overhead.shown && !(Intro.panorama.rock && Intro.panorama.rock.shown)), `${name}: back to stop 03, no overhead left`);
    await onTo(page, 'Vrijlaten'); await page.waitForTimeout(300);
    await page.click('#siNext'); await page.waitForTimeout(600);
    const all = await page.evaluate(() => ({ copy: siCopy.textContent, o: Intro.panorama.overhead, rock: !!(Intro.panorama.rock && Intro.panorama.rock.shown) }));
    check(all.copy === st.text && all.o.shown && !all.rock && all.o.p === (still ? st.overhead.still : 1), `${name}: Continue while it's told shows all of it, the view from above at its end`);
    await page.click('#siNext');
    await page.waitForFunction(() => siTitle.textContent === 'Terugkeer', null, { timeout: 10000 });
    check(await page.evaluate(() => !Intro.panorama.overhead.shown), `${name}: on to stop 05, the overhead gone`);
    check(!errors.length, `${name}: stop 04 without errors (${errors.join(' | ')})`);
    await context.close();
  }

  // EMVORI 04 -> 05 (docs/emvori/stop-04-05-cloud): from the view from above, a white cloud from the hawk's way (upper
  // right) drifting at one size to the lower left; under it, only while it covers every pixel of the picture (checked here
  // on its own, from the cloud's pixels), the evening of stop 05 with the hawk already on Tyvu's arm (no bird flying or
  // landing), its first sentence told as it changes, the picture's height and the words' place unchanged, the view eased
  // a little right as the cloud goes; back the other way (lower left to upper right) to the terrace; on to 06 through
  // black. With reduced motion: no cloud, the evening at once.
  const coverAt = (page, f, dir) => page.evaluate(([f, dir]) => new Promise(done => {
    // (the cloud held at f, then its own pixels drawn where it is: every 3 px of the picture opaque?)
    Intro.panorama.cloudAt(4, f, dir);
    requestAnimationFrame(() => requestAnimationFrame(() => {
    const img = document.querySelector('.sp-cloud img'), box = document.querySelector('.sp-cloud'), v = document.querySelector('.si-world').getBoundingClientRect();
    const r = box.getBoundingClientRect(), c = document.createElement('canvas'); c.width = Math.ceil(v.width); c.height = Math.ceil(v.height);
    const g = c.getContext('2d'); g.drawImage(img, r.left - v.left, r.top - v.top, r.width, r.height);
    const a = g.getImageData(0, 0, c.width, c.height).data; let bare = 0;
    for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) if (a[(y * c.width + x) * 4 + 3] < 255) bare++;
    done({ bare, covered: Intro.panorama.cloud.covered });
    }));
  }), [f, dir]);
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['320 px', SCREENS[1][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, '&emvori', extra);
    const still = !!extra.reducedMotion;
    const byTitle = t => page.evaluate(t => STORY_EMVORI.script.stops.find(s => s.title === t), t);
    const s4 = await byTitle('Vrijlaten'), st = await byTitle('Terugkeer');
    check(st.beats.map(b => b.text).join('') === st.text && st.beats[0].text === 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.' && st.text.endsWith('Mijn zuster glimlachte.'),
      `${name}: stop 05's sentences together are its official words`);
    check(await page.evaluate(() => (ss => ss.slice(0, ss.findIndex(s => s.title === 'Terugkeer')).every(s => !/Aevro/.test(`${s.title} ${s.text || ''}`)))(STORY_EMVORI.script.stops)), `${name}: Aevro is named nowhere before stop 05`);
    await pastOpening(page); await onTo(page, 'Vrijlaten');
    if (await page.evaluate(t => siCopy.textContent !== t, s4.text)) await page.click('#siNext');
    await page.waitForFunction(t => siCopy.textContent === t, s4.text, { timeout: 10000 });
    // the cloud's own pixels: the whole picture covered over the share of its way it counts as covering, both ways
    if (!still) {
      await page.evaluate(() => Intro.panorama.cloudAt(4, 0.3, 1)); await page.waitForFunction(() => Intro.panorama.cloud && Intro.panorama.cloud.loaded, null, { timeout: 10000 });
      const cov = [];
      for (const [f, dir] of [[st.cloud.cover[0] + 1e-4, 1], [0.5, 1], [st.cloud.cover[1] - 1e-4, 1], [1 - st.cloud.cover[1] + 1e-4, -1], [0.5, -1], [1 - st.cloud.cover[0] - 1e-4, -1]]) cov.push(await coverAt(page, f, dir));
      check(cov.every(c => c.covered && c.bare === 0), `${name}: the cloud's pixels cover the whole picture wherever it counts as covering (${cov.map(c => c.bare).join()} bare)`);
      const out = [await coverAt(page, 0.3, 1), await coverAt(page, 0.85, 1)];
      check(out.every(c => !c.covered && c.bare > 0), `${name}: and before and after that it doesn't count as covering`);
      await page.evaluate(() => Intro.panorama.cloudAt(4, 1, 1));
    }
    // every frame of the way: the cloud, what's shown, the words, the camera
    const record = () => page.evaluate(() => { window.recC = []; const w = document.querySelector('.si-world');
      const f = () => { const v = w.getBoundingClientRect(), c = Intro.panorama.cloud, o = Intro.panorama.overhead, op = id => +getComputedStyle(document.querySelector(`[data-id="${id}"]`)).opacity;
        recC.push({ t: performance.now(), title: siTitle.textContent, copy: siCopy.textContent, cloud: c && c.shown ? { x: c.x, y: c.y, w: c.w, h: c.h, cov: c.covered, f: c.f } : null,
          over: !!(o && o.shown), evening: op('emvori-evening-return'), terrace: op('emvori-release-terrace'), birds: [...document.querySelectorAll('.sp-bird')].filter(b => b.style.display !== 'none' && b.closest('.sp-plane').style.opacity !== '0').length,
          picH: Math.round(v.height), top: Math.round(siCopy.getBoundingClientRect().top), x: Intro.panorama.camera.x });
        window.recReq = requestAnimationFrame(f); }; f(); });
    const stopRec = () => page.evaluate(() => { cancelAnimationFrame(recReq); return recC; });
    await record();
    await page.click('#siNext');
    await page.waitForFunction(() => siTitle.textContent === 'Terugkeer', null, { timeout: 15000 });
    await page.waitForTimeout(still ? 600 : 5000);
    let rec = await stopRec();
    const sw = rec.findIndex(r => r.title === 'Terugkeer'), seen = rec.filter(r => r.cloud).map(r => r.cloud);
    check(sw > 0 && rec[sw].copy === (still ? st.text : st.beats[0].text) && rec.slice(0, sw).every(r => r.copy === s4.text), `${name}: stop 04's words until the change, then "Die avond…" (${JSON.stringify(rec[sw] && rec[sw].copy)})`);
    check(new Set(rec.map(r => r.picH)).size === 1 && new Set(rec.map(r => r.top)).size === 1, `${name}: the picture's height and the words' place unchanged (${[...new Set(rec.map(r => r.picH))]} / ${[...new Set(rec.map(r => r.top))]})`);
    check(rec.slice(sw).every(r => !r.over) && rec.slice(0, sw).every(r => r.over && r.evening === 0) && rec.slice(sw).every(r => r.evening === 1 && r.terrace === 0),
      `${name}: the view from above until the change, the evening from it`);
    if (still) check(!seen.length, `${name}: reduced motion, no cloud: the evening at once`);
    else {
      check(rec[sw].cloud && rec[sw].cloud.cov && rec[sw - 1].cloud && rec[sw - 1].cloud.cov && rec[sw].cloud.f >= 0.5, `${name}: the change only while the cloud covers the whole picture (f ${rec[sw].cloud && rec[sw].cloud.f.toFixed(3)})`);
      check(seen.length > 60 && seen.every((r, i) => !i || (r.x <= seen[i - 1].x + 0.01 && r.y >= seen[i - 1].y - 0.01)) && seen[seen.length - 1].x < seen[0].x - 100 && seen[seen.length - 1].y > seen[0].y + 100,
        `${name}: the cloud from upper right to lower left (${Math.round(seen[0].x)},${Math.round(seen[0].y)} to ${Math.round(seen[seen.length - 1].x)},${Math.round(seen[seen.length - 1].y)})`);
      check(new Set(seen.map(r => `${r.w.toFixed(1)}x${r.h.toFixed(1)}`)).size === 1, `${name}: at one size all the way`);
      const after = rec.slice(sw);
      check(after.every((r, i) => !i || r.x >= after[i - 1].x - 1e-6), `${name}: the view only eased right as the cloud goes`);
      check(!rec.slice(-3).some(r => r.cloud), `${name}: the cloud gone off the picture`);
    }
    check(rec.slice(sw).every(r => r.birds === 0), `${name}: no bird flying or landing: the hawk is on the arm in the picture itself`);
    // the evening's framing: Narevima, Tyvu and the hawk on his arm in view (its pixels: her face from 1120, the hawk 1200-1380, his face to 1620)
    const frame = await page.evaluate(() => { const st = STORY_EMVORI.script.stops[4], v = document.querySelector('.si-world').getBoundingClientRect(), sc = Intro.panorama.scale, K = 724 / 887;
      const L = (Intro.panorama.camera.x - v.width / 2 / sc - st.frame[0]) / K; return { L, R: L + v.width / sc / K }; });
    check(frame.L >= -0.5 && frame.R <= 1774.5 && frame.L <= 1120 && frame.R >= 1620, `${name}: the evening framed on the two and the hawk, within the picture (${Math.round(frame.L)}-${Math.round(frame.R)})`);
    // back: the other way, lower left to upper right, to the terrace; Continue to 05 again; on to 06 through black
    await record();
    await page.click('#siBack');
    await page.waitForFunction(() => siTitle.textContent === 'Vrijlaten', null, { timeout: 15000 });
    await page.waitForTimeout(still ? 600 : 3500);
    rec = await stopRec();
    const bw = rec.findIndex(r => r.title === 'Vrijlaten'), back = rec.filter(r => r.cloud).map(r => r.cloud);
    if (!still) check(bw > 0 && rec[bw].cloud && rec[bw].cloud.cov && back.length > 30 && back[back.length - 1].x > back[0].x + 100 && back[back.length - 1].y < back[0].y - 100,
      `${name}: back under the cloud the other way, changed while it covers the picture`);
    check(rec.slice(bw).every(r => r.evening === 0 && r.terrace === 1 && !r.over), `${name}: back on the terrace, no evening, no view from above left`);
    await onTo(page, 'Terugkeer');
    await page.waitForTimeout(still ? 300 : 6000);
    if (!still) { await page.click('#siNext'); await page.waitForTimeout(300); }
    check(await page.evaluate(t => siCopy.textContent === t, st.text), `${name}: Continue while it's told shows all of it (with reduced motion: all at once)`);
    await page.click('#siNext');
    await page.waitForFunction(() => siTitle.textContent === 'Drie banden', null, { timeout: 15000 }); await settledStory(page);
    check(await page.evaluate(() => !(Intro.panorama.cloud && Intro.panorama.cloud.shown) && +getComputedStyle(document.querySelector('[data-id="emvori-evening-return"]')).opacity === 0),
      `${name}: on to stop 06, no cloud or evening plate left`);
    check(!errors.length, `${name}: 04 to 05 without errors (${errors.join(' | ')})`);
    await context.close();
  }

  // EMVORI stop 06, Drie banden: through black, the evening valley, the camera from Dazek and the lion to Esku and the
  // closed cage to the sky above Tyvu, where Aevro glides off only in the last sentence
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, '&emvori', extra);
    const st = await page.evaluate(() => STORY_EMVORI.script.stops.find(s => s.title === 'Drie banden'));
    check(st.beats.map(b => b.text).join('') === st.text && st.text === 'Dazek verlangde gehoorzaamheid van Borzun. Esku hield Kesru gevangen om diens vermogens te onderzoeken. Ik liet Aevro gaan waar hij wilde.',
      `${name}: stop 06's sentences together are its official words`);
    await pastOpening(page); await onTo(page, 'Terugkeer');
    if (!extra.reducedMotion) { await page.click('#siNext'); await page.waitForTimeout(300); } // (all its words)
    await page.click('#siNext');
    await page.waitForFunction(() => siTitle.textContent === 'Drie banden', null, { timeout: 10000 });
    const now = () => page.evaluate(() => { const h = Intro.panorama.flight('emvori-free'), on = id => getComputedStyle(document.querySelector(`.sp-plane[data-id="${id}"]`)).opacity;
      return { ...h, birds: [...document.querySelectorAll('.sp-bird')].filter(b => b.style.display !== 'none').length, copy: siCopy.textContent, x: Intro.panorama.camera.x / 1206.8175,
        zoom: Intro.panorama.camera.zoom, gaps: Intro.panorama.gaps().length, bonds: on('emvori-evening-bonds-left') === '1',
        evening: on('emvori-evening-valley-left') === '1' && on('emvori-evening-foreground-left') === '1' }; });
    await page.waitForTimeout(1900); // (through black, the evening valley's 1.6 s)
    const a = await now();
    check(a.bonds && a.evening && a.gaps === 0, `${name}: stop 06's own picture in the same evening`);
    if (extra.reducedMotion) {
      check(a.copy === st.text && a.birds === 0 && Math.abs(a.x - 0.75) < 0.01, `${name}: stop 06 told whole at once, on the sky above Tyvu, the hawk gone (${JSON.stringify(a)})`);
    } else {
      check(a.copy === st.beats[0].text && Math.abs(a.x - 0.2765) < 0.01 && a.birds === 0 && !a.visible, `${name}: "Dazek verlangde gehoorzaamheid": on Dazek and the lion, no hawk (${a.x.toFixed(3)})`);
      await page.waitForFunction(() => /Kesru/.test(siCopy.textContent), null, { timeout: 8000 });
      await page.waitForTimeout(2900);
      const b = await now();
      check(Math.abs(b.x - 0.436) < 0.01 && b.zoom > 1.2 && b.birds === 0 && !/Aevro/.test(b.copy), `${name}: "Esku hield Kesru gevangen": in to Esku and the cage, no hawk yet (${b.x.toFixed(3)} @ ${b.zoom.toFixed(2)})`);
      await page.waitForFunction(() => /Aevro/.test(siCopy.textContent), null, { timeout: 8000 });
      await page.waitForFunction(() => Intro.panorama.flight('emvori-free').at > 0.05, null, { timeout: 8000 });
      const c = await now();
      check(Math.abs(c.x - 0.75) < 0.01 && c.birds === 1 && c.visible, `${name}: "Ik liet Aevro gaan": the sky above Tyvu, one hawk gliding off`);
      const poses = [];
      for (const at of [0.2, 0.49, 0.51, 0.9, 1]) { await page.evaluate(a => Intro.panorama.flightAt('emvori-free', a), at); poses.push({ at, ...await now() }); }
      check(poses.map(p => p.birds).join() === '1,1,1,1,0' && poses.map(p => p.masked).join() === 'false,false,true,true,true', `${name}: one hawk, behind the ridge from 0.5, gone at the end (${poses.map(p => p.birds + (p.masked ? 'M' : '')).join()})`);
    }
    check(!errors.length, `${name}: stop 06 without errors (${errors.join(' | ')})`);
    await context.close();
  }

  // the demonstration: its planes, overlaps both ways, Continue and a swipe
  {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '&storydemo');
    const planes = await page.evaluate(() => Intro.panorama.planes());
    check(planes.length === 13 && ['background', 'main', 'foreground'].every(d => planes.some(p => p.depth === d)), `demo: 13 planes in three depths (${planes.length})`);
    const m = await page.evaluate(() => STORY_DEMO.manifest.layers.main.planes.filter(p => p.src));
    const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    check(m.some((a, i) => m.some((b, j) => i < j && meets(a, b) && a.y === b.y)), 'demo: main planes overlap side by side');
    check(m.some((a, i) => m.some((b, j) => i < j && meets(a, b) && a.x === b.x)), 'demo: main planes overlap one above another');
    check(await page.evaluate(() => STORY_DEMO.manifest.world.join() === '3000,1000'), 'demo: overlapping planes leave the world its own size');
    // Continue: the next stop's pictures decoded before the camera sets off
    const start = await cam(page);
    await page.click('#siNext');
    await page.waitForFunction(x => Intro.panorama.camera.x !== x, start.x, { timeout: 5000 });
    check(await page.evaluate(() => Intro.panorama.needed(1).every(id => Intro.panorama.planes().find(p => p.id === id).loaded)), 'Continue: the next stop\'s pictures are in before the camera moves');
    await page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 5000 });
    const two = await cam(page), stop2 = await page.evaluate(() => Intro.panorama.stop(1));
    check(Math.abs(two.x - stop2.x) < 0.5 && Math.abs(two.y - stop2.y) < 0.5 && await page.evaluate(() => siTitle.textContent) === 'Placeholder 2', `Continue: on stop 2, its words (${JSON.stringify(two)})`);
    // a swipe to the left: the same camera on to stop 3 (closer in, higher up)
    await page.evaluate(async () => {
      const box = sortiaIntro, target = box.querySelector('.si-copy');
      const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })] }));
      t('touchstart', 320); t('touchmove', 300); t('touchmove', 220); t('touchmove', 160); t('touchend', 160);
    });
    await page.waitForTimeout(150);
    await page.waitForFunction(() => !sortiaIntro.classList.contains('moving') && siTitle.textContent === 'Placeholder 3', null, { timeout: 5000 }).catch(() => {});
    const three = await cam(page), stop3 = await page.evaluate(() => Intro.panorama.stop(2));
    check(await page.evaluate(() => siTitle.textContent) === 'Placeholder 3' && Math.abs(three.zoom - stop3.zoom) < 1e-6 && Math.abs(three.y - stop3.y) < 0.5, `a swipe: on to stop 3, its height and zoom (${JSON.stringify(three)})`);
    // the depths follow the camera at their own pace: half way between two stops they've drifted apart, at a stop not
    const drift = await page.evaluate(() => {
      const p = Intro.panorama, a = p.stop(2), b = p.stop(3), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, zoom: (a.zoom + b.zoom) / 2 };
      const t = () => [...document.querySelectorAll('.sp-layer')].map(l => new DOMMatrix(getComputedStyle(l).transform).m41);
      p.place(mid); const m = t(); p.place(a); const s = t();
      return { mid: m, stop: s };
    });
    check(drift.mid[0] !== drift.mid[1] && drift.mid[2] !== drift.mid[1], `between stops the depths drift apart (${drift.mid.map(v => v.toFixed(1))})`);
    // the pictures drawn at their files' own size: no plane in view stretched past 1.05x on a phone at 3x (the placeholders' main planes are drawn for it)
    const mags = await page.evaluate(() => Intro.panorama.planes().filter(p => p.depth === 'main' && p.magnification).map(p => p.magnification));
    check(mags.length && mags.every(v => v <= 1.05), `demo: the main depth's pictures at 3x are never stretched (${mags.map(v => v.toFixed(2))})`);
    // the development view
    await page.keyboard.press('Shift+D');
    await page.waitForTimeout(200);
    const dev = await page.evaluate(() => ({ canvas: !!document.querySelector('.sp-dev:not([hidden])'), hud: (document.querySelector('.sp-hud') || {}).textContent || '' }));
    check(dev.canvas && /gaps on the way: none/.test(dev.hud) && /magnification/.test(dev.hud), 'Shift+D: the development view, its numbers and no gaps');
    check(errors.length === 0, `demo: no errors (${errors})`);
    await context.close();
  }

  // reduced motion: no glide (the camera is there at once), no snow, no opening zoom
  {
    const { context, page } = await openStory(browser, SCREENS[0][1], '&storydemo', { reducedMotion: 'reduce' });
    await page.click('#siNext');
    await page.waitForTimeout(60);
    const at = await cam(page), stop2 = await page.evaluate(() => Intro.panorama.stop(1));
    check(Math.abs(at.x - stop2.x) < 0.5, `reduced motion: Continue goes straight to the next stop (${at.x} vs ${stop2.x})`);
    check(await page.evaluate(() => +getComputedStyle(document.querySelector('.si-snow-far')).opacity === 0), 'reduced motion: no snow');
    await context.close();
  }

  // the seal, the first two stops: one place, one camera; whole, then broken (decoded first, fading in while the camera
  // stays), back to whole; the whole ring above the words on every screen; only then does the camera move on
  for (const [name, device] of SCREENS) for (const rm of ['no-preference', 'reduce']) {
    if (rm === 'reduce' && name !== 'iPhone 13 Pro Max') continue;
    const { context, page, errors } = await openStory(browser, device, '', { reducedMotion: rm });
    const label = `${name}${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    const look = () => page.evaluate(() => {
      const op = id => +getComputedStyle(document.querySelector(`[data-id="${id}"]`)).opacity, col = document.querySelector('.si-col').getBoundingClientRect();
      const p = Intro.panorama, cam = p.camera, s = p.scale, k = STORY_SCRIPT.stops[0].keep;
      const ring = { top: (k[1] - cam.y) * s + col.height / 2, bottom: (k[1] + k[3] - cam.y) * s + col.height / 2, left: (k[0] - cam.x) * s + col.width / 2, right: (k[0] + k[2] - cam.x) * s + col.width / 2 };
      return { closed: op('opening-seal'), broken: op('opening-seal-broken'), broken2: op('opening-way-broken'), cam: { ...cam }, title: siTitle.textContent, ring, titleTop: siTitle.getBoundingClientRect().top - col.top,
        markBottom: document.querySelector('.si-mark').getBoundingClientRect().bottom - col.top, width: col.width,
        loaded: ['opening-seal', 'opening-way', 'opening-seal-broken', 'opening-way-broken'].every(id => p.planes().find(x => x.id === id).loaded), mags: p.planes().filter(x => /^opening-/.test(x.id) && x.magnification).map(x => x.magnification) };
    });
    const a = await look();
    check(a.title === 'The Seal' && a.closed === 1 && a.broken === 0 && a.loaded, `${label}: the first stop: the seal whole, both pictures decoded (${a.closed}/${a.broken}/${a.loaded})`);
    // (on a screen too short for the whole ring between the wordmark and the words, as 320 x 568, its foot stays clear of
    // the words and its top goes a little under the wordmark)
    const roomy = a.ring.bottom - a.ring.top <= a.titleTop - a.markBottom - 24;
    check((roomy ? a.ring.top >= a.markBottom - 1 : a.ring.top >= 0) && a.ring.bottom <= a.titleTop + 1 && a.ring.left >= -1 && a.ring.right <= a.width + 1,
      `${label}: the whole ring above the words (${Math.round(a.ring.top)}-${Math.round(a.ring.bottom)} between ${Math.round(a.markBottom)} and ${Math.round(a.titleTop)}, ${Math.round(a.ring.left)}-${Math.round(a.ring.right)} of ${a.width})`);
    check(a.mags.every(v => v > 0 && v <= 1.05), `${label}: the seal's pictures never stretched (${a.mags.map(v => v.toFixed(2))})`);
    // the sky behind the seal: as placed at its stop, drifting at most 7.24 x 5.43 world units anywhere on the way (none
    // with reduced motion)
    const sky = await page.evaluate(() => {
      const p = Intro.panorama, el = document.querySelector('[data-id="opening-sky-a"]'), shift = (e = el) => { const t = getComputedStyle(e).translate.split(' '); return [parseFloat(t[0]) || 0, parseFloat(t[1]) || 0]; };
      const tiles = ['a', 'b', 'c', 'd'].map(k => document.querySelector(`[data-id="opening-sky-${k}"]`));
      let apart = 0; // (the four sky tiles, wherever two show at once, shifted alike: their joins stay closed)
      const home = p.camera, at = shift();
      let most = [0, 0];
      for (let x = p.stop(0).x; x <= p.stop(p.count - 1).x; x += 4) { p.place(p.atX(x)); const shown = tiles.filter(e => e.style.display !== 'none').map(e => shift(e)); for (const s of shown) apart = Math.max(apart, Math.abs(s[0] - shown[0][0]), Math.abs(s[1] - shown[0][1])); const [dx, dy] = shift(tiles.find(e => e.style.display !== 'none')), k = new DOMMatrix(getComputedStyle(el.parentElement).transform).a / p.scale; most = [Math.max(most[0], Math.abs(dx) * k), Math.max(most[1], Math.abs(dy) * k)]; }
      p.place(p.stop(2)); const atMill = shift(tiles[1]); p.place(p.stop(4)); const atRefugees = shift(tiles[3]);
      p.place(home);
      return { at, most, atMill, atRefugees, apart };
    });
    check(sky.at.every(v => Math.abs(v) < 0.01) && (rm === 'reduce' ? sky.most.every(v => v === 0) : sky.most[0] <= 7.25 && sky.most[0] > 2 && sky.most[1] <= 5.44) && sky.atMill.every(v => Math.abs(v) < 0.01) && sky.atRefugees.every(v => Math.abs(v) < 0.01) && sky.apart < 0.01,
      `${label}: the opening's sky sits as placed at the seal, the mill and the refugees, drifting at most 7.24 x 5.43 between (${sky.most.map(v => v.toFixed(2))})`);
    await page.click('#siNext');
    const during = [];
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(120); during.push(await look()); }
    await page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 5000 });
    await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const b = await look();
    check(during.every(d => Math.abs(d.cam.x - a.cam.x) < 0.01 && Math.abs(d.cam.y - a.cam.y) < 0.01 && Math.abs(d.cam.zoom - a.cam.zoom) < 1e-6), `${label}: Continue: the camera stays still`);
    check(b.title === 'The Broken Seal' && b.broken === 1 && b.broken2 === 1 && b.closed === 1, `${label}: the second stop: the broken seal over it, both patches, its words (${b.broken}/${b.broken2})`);
    check(during.every(d => Math.abs(d.broken - d.broken2) < 0.02), `${label}: both patches fade together`);
    if (rm === 'reduce') check(during[0].broken === 1, `${label}: with reduced motion, at once`);
    else check(during.some(d => d.broken > 0.05 && d.broken < 0.95), `${label}: the broken seal fades in (${during.map(d => d.broken.toFixed(2))})`);
    await page.click('#siBack');
    await page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 5000 });
    await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const c = await look();
    check(c.title === 'The Seal' && c.broken === 0 && Math.abs(c.cam.x - a.cam.x) < 0.01, `${label}: back: the seal whole again, the camera where it was`);
    await page.click('#siNext'); await page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 5000 });
    await page.click('#siNext'); await page.waitForFunction(() => !sortiaIntro.classList.contains('moving') && siTitle.textContent === 'The Hollow Host', null, { timeout: 5000 }).catch(() => {});
    const d = await look();
    check(d.title === 'The Hollow Host' && d.cam.x > a.cam.x + 100 && d.broken === 1, `${label}: only after the broken seal does the camera move on to the right (${Math.round(d.cam.x)})`);
    check(errors.length === 0, `${label}: no errors (${errors})`);
    await context.close();
  }

  // Bastion's night scene: original two-strip art and bounded depth motion, absent from the neighbouring scenes.
  for (const [name, device] of SCREENS) for (const rm of ['no-preference', 'reduce']) {
    if (rm === 'reduce' && name !== 'iPhone 13 Pro Max') continue;
    const { context, page, errors } = await openStory(browser, device, '', { reducedMotion: rm });
    const settled = () => page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 8000 });
    await page.evaluate(() => Intro.go(2)); await settled();
    check(await page.evaluate(() => [...document.querySelectorAll('[data-id^="bastion-"]')].every(e => +getComputedStyle(e).opacity === 0)), `${name}: no Bastion at the mill`);
    await page.click('#siNext'); await settled();
    await page.waitForFunction(() => Intro.panorama.planes().filter(p => p.id.startsWith('bastion-')).every(p => p.loaded));
    const before = await page.evaluate(() => {
      const p = Intro.panorama, a = document.querySelector('[data-id="bastion-top"]').getBoundingClientRect();
      const b = document.querySelector('[data-id="bastion-bottom"]').getBoundingClientRect();
      return { title: siTitle.textContent, planes: p.planes().filter(p => p.id.startsWith('bastion-')), left: a.left,
        top: a.top, bandOffset: (b.top - a.top) / p.scale };
    });
    check(before.title === 'Bastion Holds the Crossing' && before.planes.length === 4 && before.planes.every(p => p.loaded && p.magnification <= 1.05), `${name}: Bastion's four original pictures loaded, not stretched`);
    check(Math.abs(before.bandOffset - 316.75) < 0.6, `${name}: Bastion's two strips keep their overlap`);
    const shift = await page.evaluate(() => {
      const p = Intro.panorama; p.look(100, -100);
      const forest = getComputedStyle(document.querySelector('[data-id="bastion-forest"]')).translate.split(' ').map(parseFloat);
      const tree = getComputedStyle(document.querySelector('[data-id="bastion-tree"]')).translate.split(' ').map(parseFloat);
      const r = document.querySelector('[data-id="bastion-top"]').getBoundingClientRect();
      return { forest: forest.map(x => (x || 0) / p.scale), tree: tree.map(x => (x || 0) / p.scale), left: r.left, top: r.top };
    });
    check(Math.abs(shift.left - before.left) < 0.01 && Math.abs(shift.top - before.top) < 0.01, `${name}: depth motion leaves Bastion and the bridge fixed`);
    check(rm === 'reduce' ? [...shift.forest, ...shift.tree].every(x => x === 0) : Math.abs(shift.forest[0] - 7.24) < 0.02 && Math.abs(shift.forest[1] + 5.43) < 0.02 && Math.abs(shift.tree[0] - 2.715) < 0.02,
      `${name}: forest and tree bounded; reduced motion stays still`);
    await page.click('#siNext'); await settled();
    check(await page.evaluate(() => siTitle.textContent === 'The Road to Oakvale' && [...document.querySelectorAll('[data-id^="bastion-"]')].every(e => +getComputedStyle(e).opacity === 0)), `${name}: on to the road, no night pictures left`);
    await page.click('#siBack'); await settled();
    check(await page.evaluate(() => siTitle.textContent === 'Bastion Holds the Crossing'), `${name}: back reaches Bastion again`);
    check(errors.length === 0, `${name}: Bastion has no browser errors (${errors})`);
    await context.close();
  }

  // The Road to Oakvale: the refugees' place as the camera arrives, the refugees walking, no rescue; then The Last
  // Crossing (the camera still): the rescue fading in over it, the wounded man, the guards, the watchman; going back,
  // gone again; at once with reduced motion
  for (const rm of ['no-preference', 'reduce']) {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '', { reducedMotion: rm });
    const label = `The Last Crossing${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    const op = () => page.evaluate(() => ['opening-rescue', 'opening-watchman'].map(id => +getComputedStyle(document.querySelector(`[data-id="${id}"]`)).opacity));
    const settled = () => page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 8000 });
    await page.evaluate(() => Intro.go(3)); await settled(); await page.waitForTimeout(300);
    check((await op()).every(v => v === 0), `${label}: at Bastion, no rescue yet`);
    await page.click('#siNext');
    const during = [];
    for (let i = 0; i < 4; i++) { await page.waitForTimeout(120); during.push({ op: await op(), moving: await page.evaluate(() => sortiaIntro.classList.contains('moving')) }); }
    await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const cam = await page.evaluate(() => ({ ...Intro.panorama.camera }));
    check(during.every(d => d.op.every(v => v === 0)) && (await op()).every(v => v === 0) && await page.evaluate(() => siTitle.textContent) === 'The Road to Oakvale',
      `${label}: The Road to Oakvale: landed at the refugees' place, the refugees walking, no rescue`);
    await page.click('#siNext');
    const fading = [];
    for (let i = 0; i < 5; i++) { await page.waitForTimeout(rm === 'reduce' ? 20 : 150); fading.push({ op: await op(), cam: await page.evaluate(() => ({ ...Intro.panorama.camera })) }); }
    await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const after = await op();
    check(after.every(v => v === 1) && await page.evaluate(() => siTitle.textContent) === 'The Last Crossing', `${label}: The Last Crossing: the rescue shown (${after})`);
    check(fading.every(f => Math.abs(f.cam.x - cam.x) < 0.01), `${label}: the camera holds still while it fades in`);
    if (rm === 'reduce') check(fading[0].op.every(v => v === 1), `${label}: at once`);
    else check(fading.some(f => f.op[0] > 0.05 && f.op[0] < 0.95) && fading.every(f => Math.abs(f.op[0] - f.op[1]) < 0.05), `${label}: both fade in together (${fading.map(f => f.op[0].toFixed(2))})`);
    // The False Signal: the same place; the goblin and the wolf fade in over the rescue (which stays beneath), the camera
    // still; back, only they fade out
    const fs = () => page.evaluate(() => ['opening-false-signal', 'opening-rescue', 'opening-watchman'].map(id => +getComputedStyle(document.querySelector(`[data-id="${id}"]`)).opacity));
    check((await fs())[0] === 0, `${label}: at The Last Crossing, no false signal yet`);
    await page.click('#siNext');
    const fsDuring = [];
    for (let i = 0; i < 5; i++) { await page.waitForTimeout(rm === 'reduce' ? 20 : 150); fsDuring.push({ op: await fs(), cam: await page.evaluate(() => ({ ...Intro.panorama.camera })) }); }
    await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const fsAfter = await fs();
    check(fsAfter.every(v => v === 1) && await page.evaluate(() => siTitle.textContent) === 'The False Signal', `${label}: The False Signal: the goblin and wolf shown, the rescue and watchman beneath (${fsAfter})`);
    check(fsDuring.every(f => Math.abs(f.cam.x - cam.x) < 0.01 && f.op[1] === 1 && f.op[2] === 1), `${label}: the camera still and the rescue fully shown beneath while it fades in`);
    if (rm !== 'reduce') check(fsDuring.some(f => f.op[0] > 0.05 && f.op[0] < 0.95), `${label}: the false signal fades in (${fsDuring.map(f => f.op[0].toFixed(2))})`);
    await page.click('#siBack'); await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const lcAgain = await fs();
    check(lcAgain[0] === 0 && lcAgain[1] === 1 && lcAgain[2] === 1 && await page.evaluate(() => siTitle.textContent) === 'The Last Crossing', `${label}: back to The Last Crossing: only the false signal gone (${lcAgain})`);
    await page.click('#siBack'); await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const camBack = await page.evaluate(() => ({ ...Intro.panorama.camera }));
    check((await op()).every(v => v === 0) && Math.abs(camBack.x - cam.x) < 0.01 && await page.evaluate(() => siTitle.textContent) === 'The Road to Oakvale',
      `${label}: back to The Road to Oakvale: the rescue gone, the camera still`);
    check(errors.length === 0, `${label}: no errors (${errors})`);
    await context.close();
  }

  // the far mountains move apart from the main depth (their own depth, one offset for all four tiles), while the rescue,
  // the watchman and the false signal move exactly with the main depth's tiles: laid over the refugees' place wherever
  // the camera is
  {
    const { context, page } = await openStory(browser, SCREENS[0][1], '');
    const r = await page.evaluate(() => {
      const p = Intro.panorama, el = id => document.querySelector(`[data-id="${id}"]`), depth = id => el(id).closest('.sp-layer').dataset.depth;
      const world = (id, ref) => (el(id).getBoundingClientRect().left - el(ref).getBoundingClientRect().left) / p.scale;
      const back = [...document.querySelectorAll('.sp-background [data-id]')].map(e => e.dataset.id).sort();
      const over = ['opening-rescue', 'opening-watchman', 'opening-false-signal'];
      const xs = [p.stop(2).x, (p.stop(2).x + p.stop(4).x) / 2, p.stop(4).x - 60, p.stop(4).x, p.stop(4).x + 40], rel = [], sky = [];
      for (const x of xs) { p.place(p.atX(x)); if (over.every(id => el(id).style.display !== 'none')) rel.push(over.map(id => world(id, 'opening-refugees'))); sky.push(world('opening-sky-d', 'opening-refugees')); } // (where they're drawn: near the refugees)
      p.place(p.stop(0));
      return { back, depths: over.map(depth), rel, sky };
    });
    check(r.back.join() === 'opening-sky-a,opening-sky-b,opening-sky-c,opening-sky-d', `the far mountains, and only they, are the background depth (${r.back})`);
    check(r.depths.every(d => d === 'main'), `the rescue, the watchman and the false signal are in the main depth (${r.depths})`);
    const want = [1160.66 - 1334.42, 1495.06 - 1334.42, 1160.66 - 1334.42];
    check(r.rel.length >= 3 && r.rel.every(row => row.every((v, i) => Math.abs(v - want[i]) < 0.6)), `they keep their place on the refugees' tile wherever the camera is (${r.rel.map(row => row.map(v => v.toFixed(1)).join('/'))})`);
    const placed = 1334.42 - 1334.42;
    check(Math.abs(r.sky[0] - placed) < 0.6 && Math.abs(r.sky[3] - placed) < 0.6 && Math.abs(r.sky[1] - placed) > 2 && Math.abs(r.sky[1] - placed) <= 7.3,
      `the mountains sit as placed at the mill and the refugees and move apart from the main depth between them (${r.sky.map(v => v.toFixed(2))})`);
    await context.close();
  }

  // to Sister Ama through black: the picture fades out, the camera and the scene change while it's black, her room fades
  // in; the camera never seen gliding across the landscape's end; the same going back; at once with reduced motion; a
  // swipe towards her doesn't move the camera
  for (const rm of ['no-preference', 'reduce']) {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '', { reducedMotion: rm });
    const label = `to Sister Ama${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    const settled = () => page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 8000 });
    await page.evaluate(() => Intro.go(6)); await settled(); await page.waitForTimeout(rm === 'reduce' ? 50 : 1000);
    const [fsX, amaX] = await page.evaluate(() => [Intro.panorama.stop(6).x, Intro.panorama.stop(7).x]);
    // Observe the camera change itself: polling can miss a short black hold on a busy browser.
    await page.evaluate(() => {
      window.cutChanges = []; let x = Intro.panorama.camera.x;
      new MutationObserver(() => {
        const next = Intro.panorama.camera.x;
        if (Math.abs(next - x) < 0.5) return;
        x = next; cutChanges.push({ x, veil: +getComputedStyle(document.querySelector('.si-veil')).opacity });
      }).observe(document.querySelector('.sp-main'), { attributes: true, attributeFilter: ['style'] });
    });
    const watch = async () => {
      const seen = [];
      const deadline = Date.now() + 8000;
      for (let i = 0; Date.now() < deadline; i++) {
        seen.push(await page.evaluate(() => ({ x: Intro.panorama.camera.x, veil: +getComputedStyle(document.querySelector('.si-veil')).opacity, moving: sortiaIntro.classList.contains('moving'), title: siTitle.textContent })));
        if (i > 2 && !seen[i].moving) break;
        await page.waitForTimeout(rm === 'reduce' ? 10 : 40);
      }
      return { seen, changes: await page.evaluate(() => cutChanges.splice(0)) };
    };
    const judge = ({ seen, changes }, a, b, to, what) => {
      const onlyTwo = seen.every(v => Math.abs(v.x - a) < 0.5 || Math.abs(v.x - b) < 0.5), first = seen.findIndex(v => Math.abs(v.x - b) < 0.5), end = seen[seen.length - 1];
      check(onlyTwo, `${label}: ${what}: the camera is never between the two places (${[...new Set(seen.map(v => v.x.toFixed(0)))]})`);
      if (rm === 'reduce') check(seen.every(v => v.veil < 0.01) && first === 0, `${label}: ${what}: at once, no black`);
      else check(changes.some(v => Math.abs(v.x - b) < 0.5 && v.veil >= 0.98) && seen.some(v => v.veil > 0.05 && v.veil < 0.95),
        `${label}: ${what}: fades to black, changes while black, fades in (${seen.map(v => v.veil.toFixed(2)).join(' ')})`);
      check(end.veil < 0.01 && end.title === to && Math.abs(end.x - b) < 0.5, `${label}: ${what}: landed at ${to}, nothing dark left (${end.veil})`);
    };
    await page.click('#siNext'); judge(await watch(), fsX, amaX, 'Sister Ama', 'on');
    await page.waitForTimeout(300);
    await page.click('#siBack'); judge(await watch(), amaX, fsX, 'The False Signal', 'back');
    // a swipe towards her: the camera stays where it is while the finger moves; letting go goes through black
    const drag = await page.evaluate(async () => {
      const box = sortiaIntro, target = box.querySelector('.si-copy'), xs = [];
      const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })] }));
      t('touchstart', 320); for (const x of [300, 260, 200, 140]) { t('touchmove', x); xs.push(Intro.panorama.camera.x); }
      t('touchend', 140);
      return xs;
    });
    check(drag.every(x => Math.abs(x - fsX) < 0.5), `${label}: a swipe towards Sister Ama doesn't move the camera (${drag.map(v => v.toFixed(0))})`);
    judge(await watch(), fsX, amaX, 'Sister Ama', 'by a swipe');
    check(errors.length === 0, `${label}: no errors (${errors})`);
    await context.close();
  }

  // Sister Ama's room (sprites/ui/story/ama): the temple fills the screen at her stop, both pictures sharp (never
  // stretched), no filters, the window's view drifting no more than its 5.43 x 3.62 world units anywhere on the way
  // (none at her stop, none with reduced motion), and no bare spot
  for (const [name, device] of SCREENS) for (const rm of ['no-preference', 'reduce']) {
    if (rm === 'reduce' && name !== 'iPhone 13 Pro Max') continue;
    const { context, page, errors } = await openStory(browser, device, '', { reducedMotion: rm });
    await page.click('#siSkip');
    await page.waitForFunction(() => Intro.panorama.needed(Intro.panorama.count - 1).every(id => Intro.panorama.planes().find(p => p.id === id).loaded), null, { timeout: 20000 });
    await page.waitForFunction(() => !sortiaIntro.classList.contains('moving') && siTitle.textContent === 'Sister Ama', null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const p = Intro.panorama, win = document.querySelector('[data-id="ama-window-view"]'), tem = document.querySelector('[data-id="ama-temple"]');
      const tb = tem.getBoundingClientRect(), col = document.querySelector('.si-col').getBoundingClientRect(), shift = el => { const t = getComputedStyle(el).translate.split(' '); return [parseFloat(t[0]) || 0, parseFloat(t[1]) || 0]; };
      const atStop = shift(win), mags = p.planes().filter(x => /^ama-/.test(x.id)).map(x => x.magnification);
      let most = [0, 0];
      for (let x = p.stop(0).x; x <= p.stop(p.count - 1).x; x += 4) { p.place(p.atX(x)); const [dx, dy] = shift(win), k = new DOMMatrix(getComputedStyle(win.parentElement).transform).a / p.scale; most = [Math.max(most[0], Math.abs(dx) * k), Math.max(most[1], Math.abs(dy) * k)]; } // (the drift is in the depth's own px: the depth's scale turns it to world units)
      p.place(p.stop(p.count - 1));
      return { fills: tb.left <= col.left + 0.5 && tb.right >= col.right - 0.5 && tb.top <= col.top + 0.5 && tb.bottom >= col.bottom - 0.5, atStop, most, mags, gaps: p.gaps().length,
        filters: [win, tem, tem.parentElement].map(el => getComputedStyle(el).filter).filter(f => f !== 'none').length };
    });
    const label = `${name}${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    check(r.fills, `${label}: Ama's room fills the screen at her stop`);
    check(r.mags.length === 2 && r.mags.every(v => v > 0 && v <= 1.05), `${label}: Ama's two pictures never stretched (${r.mags.map(v => v && v.toFixed(2))})`);
    check(r.atStop.every(v => Math.abs(v) < 0.01), `${label}: the window's view sits as placed at her stop (${r.atStop})`);
    check(rm === 'reduce' ? r.most.every(v => v === 0) : r.most[0] <= 5.44 && r.most[0] > 0.5 && r.most[1] <= 3.63, `${label}: the window's view drifts at most 5.43 x 3.62 world units on the whole way (${r.most.map(v => v.toFixed(2))})`);
    check(r.gaps === 0 && r.filters === 0, `${label}: no bare spot, no filters`);
    check(errors.length === 0, `${label}: no errors (${errors})`);
    await context.close();
  }

  // at Sister Ama's first words the story is still there to go back to (the back arrow, a swipe); once you go on, not
  {
    const { context, page } = await openStory(browser, SCREENS[0][1], '');
    const settled = () => page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 8000 });
    await page.click('#siSkip'); await settled();
    check(await page.evaluate(() => siTitle.textContent === 'Sister Ama' && !siBack.hidden && !siBack.disabled), 'Sister Ama\'s first words: the back arrow is there');
    await page.click('#siBack'); await settled();
    check(await page.evaluate(() => siTitle.textContent) === 'The False Signal', 'back from Sister Ama: the last card');
    await page.click('#siNext'); await settled();
    await page.evaluate(async () => {
      const box = sortiaIntro, target = box.querySelector('.si-copy');
      const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })] }));
      t('touchstart', 100); t('touchmove', 120); t('touchmove', 200); t('touchmove', 260); t('touchend', 260);
    });
    await page.waitForTimeout(150); await settled();
    check(await page.evaluate(() => siTitle.textContent) === 'The False Signal', 'a swipe back from Sister Ama: the last card');
    await page.click('#siNext'); await settled();
    await page.click('#siNext'); await settled();
    check(await page.evaluate(() => siTitle.textContent === 'Sister Ama' && siBack.hidden), 'once on past her first words: no way back');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(300);
    check(await page.evaluate(() => /Run to the gate|goblin was holding/.test(siCopy.textContent)), 'and the arrow key doesn\'t take you back either');
    await context.close();
  }

  // the story still ends in Choose Your Path
  {
    const { context, page } = await openStory(browser, SCREENS[0][1], '&pickpath&mobile');
    await page.click('#siSkip'); await page.waitForTimeout(900);
    for (let i = 0; i < 3; i++) { await page.click('#siNext'); await page.waitForTimeout(400); }
    await page.waitForSelector('#pathPick:not([hidden])', { timeout: 30000 }).catch(() => {});
    check(await page.evaluate(() => !pathPick.hidden), 'after Sister Ama: Choose Your Path');
    await context.close();
  }

  await browser.close();
  console.log(failed ? `${failed} failed, ${passed} passed` : `all ${passed} passed`);
  process.exit(failed ? 1 : 0);
})();
