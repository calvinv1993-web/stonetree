// The opening (EMVORI, js/story-intro.js on js/story-panorama.js) in a real browser: the golden dragon's three planes
// where the package puts them every frame of the camera's travel and no bare spot anywhere on four screens; stop 1
// through black to stop 2; the fire drawn on its canvas, burning on after its impact until the story moves on; stop 3,
// the burning city; every stop's 3:1 picture whole, the same size, under the wordmark, played to its end and again; Continue,
// back, the arrow keys, a swipe and Skip intro; reduced motion; played by itself from the gate on to Choose Your Path; and
// none of the old panorama's files fetched.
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
// what the old panorama was made of: none of it may be asked for any more
const OLD = /story-(manifest|script|demo|emvori)\.js|sprites\/ui\/(proef|intro\/(layers|mist|snow)|story\/(opening|ama|demo|0[1-5]_|emvori\/(?!dragon\/|stop02\/|stop03\/)))/;
async function openStory(browser, device, query, extra = {}) {
  const context = await browser.newContext({ ...device, ...extra });
  const page = await context.newPage();
  const errors = [], asked = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Story panorama|EmvoriStop02/.test(m.text())) errors.push(m.text()); });
  page.on('request', r => asked.push(r.url()));
  await page.goto(`${URL}/index.html?story${query}`);
  await page.waitForSelector('#sgAuth:not([hidden])', { timeout: 30000 });
  await page.waitForTimeout(300);
  await page.fill('#sgName', 'Pano tester'); await page.fill('#sgPass', 'secret12'); await page.fill('#sgPass2', 'secret12'); await page.click('#sgGo');
  await page.waitForSelector('#sgChars:not([hidden])'); await page.click('#sgNewGo');
  await page.waitForSelector('#sortiaIntro:not([hidden])', { timeout: 30000 });
  await page.waitForFunction(() => Intro.panorama.needed(0).every(id => Intro.panorama.planes().find(p => p.id === id).loaded), null, { timeout: 15000 });
  return { context, page, errors, asked };
}
const settled = page => page.waitForFunction(() => !sortiaIntro.classList.contains('moving'), null, { timeout: 8000 }).catch(() => {});
let URL;
(async () => {
  URL = await serve();
  const browser = await pw.chromium.launch();

  // the opening's data: three stops, the dragon, the fire and the city, all through black, nothing else
  {
    const { context, page, errors, asked } = await openStory(browser, SCREENS[0][1], '');
    const data = await page.evaluate(() => ({ stops: STORY_INTRO.script.stops.map(s => [s.title, !!s.cut, s.canvas || '']), planes: Intro.panorama.planes().map(p => p.src),
      dots: siDots.children.length, old: ['STORY_MANIFEST', 'STORY_SCRIPT', 'STORY_DEMO', 'STORY_EMVORI', 'emvoriPreview'].filter(k => k in window), form: !!document.getElementById('siForm'),
      fx: document.querySelectorAll('.si-fx').length, title: siTitle.textContent }));
    check(JSON.stringify(data.stops) === JSON.stringify([['De gouden draak', true, ''], ['De eerste vuurstoot', true, 'EmvoriStop02'], ['Boven de brandende stad', true, 'EmvoriStop03']]),
      `three stops: the golden dragon, the first fire, above the burning city (${JSON.stringify(data.stops)})`);
    check(data.planes.join() === 'ui/story/emvori/dragon/far.png,ui/story/emvori/dragon/mid.png,ui/story/emvori/dragon/near.png,ui/story/emvori/stop02/reference.png,ui/story/emvori/stop03/reference.png', `its pictures, and only those (${data.planes})`);
    check(data.dots === 3 && data.title === 'De gouden draak', 'it starts at the golden dragon, a dot for each stop');
    check(!data.old.length && !data.form && !data.fx, `no old story left in the page (${data.old}, name form ${data.form}, weather ${data.fx})`);
    check(!asked.some(u => OLD.test(u)), `no old panorama file fetched (${asked.filter(u => OLD.test(u)).slice(0, 3)})`);
    check(!errors.length, `no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // every screen: no bare spot anywhere the camera can be, at either stop
  for (const [name, device] of SCREENS) {
    const { context, page, errors } = await openStory(browser, device, '');
    const gaps = await page.evaluate(() => Intro.panorama.gaps());
    check(!gaps.length, `${name}: no bare spot anywhere the camera can be (${gaps.slice(0, 3).map(g => `x ${g.cam.x.toFixed(0)}: ${(g.bare * 100).toFixed(0)}%`).join(', ')})`);
    const sides = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && sortiaIntro.scrollWidth <= sortiaIntro.clientWidth);
    check(sides, `${name}: nothing sideways past the screen`);
    // every stop on the same stage: its whole 3:1 picture, the same size, the wordmark above and its title under it
    const boxes = [];
    for (const i of [0, 1, 2]) {
      await page.evaluate(n => Intro.go(n, true), i); await settled(page);
      boxes.push(await page.evaluate(() => { const w = document.querySelector('.si-world').getBoundingClientRect(), m = document.querySelector('.si-mark').getBoundingClientRect(),
        t = siTitle.getBoundingClientRect(); return [Math.round(w.width), Math.round(w.height), m.bottom <= w.top + 0.5 && t.top >= w.bottom - 0.5]; }));
    }
    check(boxes.every(b => b[0] === boxes[0][0] && b[1] === boxes[0][1] && b[2] && Math.abs(b[0] / b[1] - 3) < 0.02),
      `${name}: every stop's picture whole, 3:1 and the same size, between the wordmark and its title (${boxes.map(b => b.join(' ')).join(' | ')})`);
    check(!errors.length, `${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // the golden dragon (docs/emvori/dragon): far, mid and near each where the package puts them, x = start - camera * factor
  // with the camera at the view's left edge, every frame of its travel from the scene's left end to its right, on a phone
  // and a wide screen; with reduced motion as painted (the reference)
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, '', extra);
    const label = `golden dragon, ${name}`, still = !!extra.reducedMotion;
    // (from the start of its travel: the camera put back at the scene's left end and its beats told again)
    if (!still) await page.evaluate(() => { Intro.go(1); }), await settled(page);
    await page.evaluate(still => { window.dragonRec = []; const defs = STORY_INTRO.manifest.layers.main.planes.filter(p => /emvori-dragon/.test(p.id));
      const o = defs.find(d => /-mid$/.test(d.id)).x; // (the scene's left edge)
      const f = () => { const s = Intro.panorama.scale, w = document.querySelector('.si-world').getBoundingClientRect(), hw = w.width / 2 / s, x = Intro.panorama.camera.x;
        if (siTitle.textContent === 'De gouden draak' && !sortiaIntro.classList.contains('si-cut') && !sortiaIntro.classList.contains('si-waking'))
          dragonRec.push({ x, l: x - hw - o, r: x + hw - o, off: defs.map(d => { const e = document.querySelector(`[data-id="${d.id}"]`), k = d.depth ? d.depth.factor : 1;
            const want = d.x + (still ? 0 : (x - hw - o) * (1 - k)) - (x - hw); // (where it should be, world units from the view's left edge)
            return e && e.style.display !== 'none' ? Math.abs((e.getBoundingClientRect().left - w.left) / s - want) * s : null; }) });
        window.dragonReq = requestAnimationFrame(f); }; f(); }, still);
    if (!still) await page.evaluate(() => Intro.go(0));
    if (still) await page.waitForTimeout(1500);
    else await page.waitForFunction(() => Math.abs(Intro.panorama.camera.x - Intro.panorama.stop(0).looks.way.x) < 0.5, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(200);
    const rec = await page.evaluate(() => { cancelAnimationFrame(dragonReq); return dragonRec; });
    const worst = Math.max(...rec.flatMap(r => r.off.filter(v => v !== null)));
    check(rec.length > (still ? 1 : 100) && worst < 1.5, `${label}: far, mid and near where the package puts them, every frame (${rec.length} frames, at most ${worst.toFixed(2)} px off)`);
    if (still) check(rec.every(r => Math.abs(r.l) < 0.5), `${label}: still, at the scene's left end (as painted: the reference)`);
    else check(Math.abs(rec[0].l) < 0.5 && Math.abs(rec[rec.length - 1].r - 2172) < 0.5 && rec.every((r, i) => !i || r.x >= rec[i - 1].x - 1e-6),
      `${label}: from the scene's left end to its right end, only rightward (${rec[0].l.toFixed(1)} to ${rec[rec.length - 1].r.toFixed(1)})`);
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // stop 1 to stop 2 through black: the picture fades out, the camera and the scene change only while it's black, the fire
  // fades in; back the same way; at once with reduced motion
  for (const rm of ['no-preference', 'reduce']) {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '', { reducedMotion: rm });
    const label = `stop 1 to stop 2${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    await page.evaluate(() => Intro.go(0)); await settled(page);
    const [a, b] = await page.evaluate(() => [Intro.panorama.camera.x, Intro.panorama.stop(1).x]);
    await page.evaluate(() => {
      window.cutChanges = []; let x = Intro.panorama.camera.x;
      new MutationObserver(() => { const next = Intro.panorama.camera.x; if (Math.abs(next - x) < 0.5) return; x = next; cutChanges.push({ x, veil: +getComputedStyle(document.querySelector('.si-veil')).opacity }); })
        .observe(document.querySelector('.sp-main'), { attributes: true, attributeFilter: ['style'] });
    });
    const watch = async () => {
      const seen = [], deadline = Date.now() + 8000;
      for (let i = 0; Date.now() < deadline; i++) {
        seen.push(await page.evaluate(() => ({ veil: +getComputedStyle(document.querySelector('.si-veil')).opacity, moving: sortiaIntro.classList.contains('moving'), title: siTitle.textContent, x: Intro.panorama.camera.x })));
        if (i > 2 && !seen[i].moving) break;
        await page.waitForTimeout(rm === 'reduce' ? 10 : 40);
      }
      return { seen, changes: await page.evaluate(() => cutChanges.splice(0)) };
    };
    const judge = ({ seen, changes }, to, x, what) => {
      const end = seen[seen.length - 1];
      if (rm === 'reduce') check(seen.every(v => v.veil < 0.01), `${label}: ${what}: at once, no black`);
      else check(changes.length > 0 && changes.every(v => v.veil >= 0.98) && seen.some(v => v.veil > 0.05 && v.veil < 0.95),
        `${label}: ${what}: fades to black, the camera changes only while black (${changes.map(v => v.veil.toFixed(2)).join(' ')}), fades in`);
      check(end.veil < 0.01 && end.title === to && Math.abs(end.x - x) < 0.5, `${label}: ${what}: landed at ${to}, nothing dark left`);
    };
    await page.click('#siNext'); judge(await watch(), 'De eerste vuurstoot', b, 'on');
    await page.waitForTimeout(300);
    check(await page.evaluate(() => { const c = document.querySelector('.si-canvas'); return !!c && !c.hidden; }), `${label}: the fire's canvas shown`);
    await page.click('#siBack'); const back = await watch(); judge(back, 'De gouden draak', back.seen[back.seen.length - 1].x, 'back');
    check(await page.evaluate(() => document.querySelector('.si-canvas').hidden), `${label}: back at the dragon, the fire's canvas put away`);
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // stop 2, the first fire (docs/emvori/stop-02-fire, js/story-fire.js): drawn on its canvas from the moment its scene
  // comes in; after the impact the fire stays in the broken roof, its flames and embers moving, every frame until the
  // story moves on (playing by itself, on to stop 3), on a phone and a wide screen; with reduced motion one
  // still moment, fire in it
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, extra.reducedMotion ? '' : '&autoplay', extra);
    const label = `first fire, ${name}`, still = !!extra.reducedMotion;
    const fire = await page.evaluate(still => new Promise(done => { const out = [], t0 = performance.now(); Intro.go(1, true);
      const tick = () => { const c = document.querySelector('.si-canvas'), on = !!c && !c.hidden && c.width > 1;
        let lit = 0, sig = 0;
        if (on) { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(Math.round(c.width * 0.3), 0, Math.round(c.width * 0.7), Math.round(c.height * 0.6)).data;
          for (let i = 0; i < d.length; i += 4 * 5) { if (d[i] > 225 && d[i + 1] > 100 && d[i + 2] < 120) lit++; sig = (sig * 31 + d[i] + 3 * d[i + 1]) % 1e9; } }
        const leaving = sortiaIntro.hidden || sortiaIntro.classList.contains('si-leaving') || siTitle.textContent === 'Boven de brandende stad';
        out.push({ t: performance.now() - t0, title: siTitle.textContent, on, lit, sig, leaving, cut: sortiaIntro.classList.contains('si-cut'), veil: +getComputedStyle(document.querySelector('.si-veil')).opacity });
        if (leaving || performance.now() - t0 > 20000) return done(out);
        if (still && performance.now() - t0 > 3000) siNext.click(); // (reduced motion doesn't play by itself)
        setTimeout(tick, 100); }; tick(); }), still);
    const shown = fire.filter(r => !r.leaving && r.title === 'De eerste vuurstoot' && !r.cut && r.veil < 0.01), first = shown.length ? shown[0].t : 0;
    const after = shown.filter(r => r.t > first + 1500);
    check(shown.length > 5 && after.every(r => r.on) && shown.some(r => r.on && r.t < first + 1500), `${label}: drawn on its canvas from its first moments for as long as it's shown (${shown.length} samples)`);
    check(after.length > 3 && after.every(r => r.lit > 20), `${label}: after the impact the fire stays in view until the story moves on (${after.map(r => r.lit).join(' ')})`);
    if (!still) check(after.every((r, i) => !i || r.sig !== after[i - 1].sig), `${label}: its flames and embers moving every moment`);
    else check(after.every(r => r.sig === after[0].sig), `${label}: one still moment`);
    check(fire[fire.length - 1].leaving, `${label}: then the story goes on${still ? ' (Continue)' : ' by itself'}`);
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // stop 3, above the burning city (docs/emvori/stop-03-city, js/story-city.js): from the fire through black (the scene
  // starting in the black), its 6.4 s played from its start to its end and then on to Choose Your Path; the approved 3:1
  // picture whole on the screen, under the wordmark (so the whole dragon is in view: the renderer keeps him within x 64
  // to 971, y 16 to 467 of its 1440 x 480 all through the shot); the city moving under him; played again from its start
  // after going back and on; with reduced motion one still moment (3.2 s)
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['320 px', SCREENS[1][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, extra.reducedMotion ? '&pickpath' : '&autoplay&pickpath', extra);
    const label = `burning city, ${name}`, still = !!extra.reducedMotion;
    // (the renderer's own time, every frame it draws)
    await page.evaluate(() => { window.cityT = []; const m = EmvoriStop03.mount; EmvoriStop03.mount = (el, o) => m(el, o).then(sc => { const r = sc.renderAt;
      sc.renderAt = s => { cityT.push({ s, at: performance.now(), veil: +getComputedStyle(document.querySelector('.si-veil')).opacity, title: siTitle.textContent }); return r(s); }; return sc; }); });
    const geo = () => page.evaluate(() => { const cs = [...document.querySelectorAll('.si-canvas')].filter(c => !c.hidden), c = cs[cs.length - 1];
      if (!c) return null;
      const r = c.getBoundingClientRect(), mark = document.querySelector('.si-mark').getBoundingClientRect(), title = siTitle.getBoundingClientRect(), dpr = c.width / r.width;
      const g = c.getContext('2d', { willReadFrequently: true }), row = y => { const d = g.getImageData(0, Math.round(y * dpr), c.width, 1).data; let v = 0; for (let i = 0; i < d.length; i += 4) v += Math.abs(d[i] - 0x11) + Math.abs(d[i + 1] - 0x1a) + Math.abs(d[i + 2] - 0x22); return v / (d.length / 4); };
      let sig = 0; const d = g.getImageData(0, Math.round(r.height / 2 * dpr), c.width, 1).data; for (let i = 0; i < d.length; i += 16) sig = (sig * 31 + d[i]) % 1e9;
      return { box: [r.left, r.top, r.width, r.height], vw: innerWidth, vh: innerHeight, markBottom: mark.bottom, titleTop: title.top,
        first: row(2), last: row(r.height - 2), sig }; });
    await page.evaluate(() => Intro.go(1, true));
    if (still) { await settled(page); await page.click('#siNext'); } // (reduced motion doesn't play by itself)
    await page.waitForFunction(() => siTitle.textContent === 'Boven de brandende stad' && !sortiaIntro.classList.contains('moving'), null, { timeout: 30000 }).catch(() => {});
    if (still) await page.waitForTimeout(800);
    const g1 = await geo(); await page.waitForTimeout(still ? 1000 : 1500); const g2 = await geo();
    check(!!g1 && Math.abs(g1.box[2] / g1.box[3] - 3) < 0.02 && g1.box[0] >= -0.5 && g1.box[0] + g1.box[2] <= g1.vw + 0.5 && g1.box[1] >= 0 && g1.box[1] + g1.box[3] <= g1.vh + 0.5,
      `${label}: the whole 3:1 picture on the screen (${g1 && `${g1.box[2].toFixed(0)} x ${g1.box[3].toFixed(0)} at ${g1.box[1].toFixed(0)}`})`);
    check(!!g1 && g1.markBottom <= g1.box[1] && g1.titleTop >= g1.box[1] + g1.box[3] - 0.5 && g1.first > 25 && g1.last > 25,
      `${label}: under the wordmark, its title under it, the scene from its top to its foot (rows ${g1 && g1.first.toFixed(0)} ${g1 && g1.last.toFixed(0)})`);
    check(still ? g1.sig === g2.sig : g1.sig !== g2.sig, `${label}: ${still ? 'one still moment' : 'the city moving under the dragon'}`);
    if (!still) {
      await page.waitForFunction(() => sortiaIntro.hidden || sortiaIntro.classList.contains('si-leaving'), null, { timeout: 15000 }).catch(() => {});
      const t = await page.evaluate(() => { const all = cityT.filter(f => f.title === 'Boven de brandende stad'), first = all[0]; return { first: first && first.s, veil: first && first.veil, last: all[all.length - 1].s, n: all.length }; });
      check(t.first < 0.1 && t.veil > 0.9, `${label}: from the fire through black, the scene starting from its start in the black (${t.first && t.first.toFixed(2)} s, veil ${t.veil})`);
      check(t.last > 6.2 && t.last < 6.9 && t.n > 100, `${label}: its 6.4 s played to the end, then the story goes on (${t.last.toFixed(2)} s, ${t.n} frames)`);
      await page.waitForSelector('#pathPick:not([hidden])', { timeout: 15000 }).catch(() => {});
      check(await page.evaluate(() => !pathPick.hidden && !document.querySelector('.si-canvas:not([hidden])')), `${label}: on to Choose Your Path, the canvases put away`);
    } else {
      check(await page.evaluate(() => cityT.length > 0 && cityT.every(f => f.s === 3.2)), `${label}: the preview's still moment, 3.2 s`);
      await page.click('#siNext');
      await page.waitForSelector('#pathPick:not([hidden])', { timeout: 15000 }).catch(() => {});
      check(await page.evaluate(() => !pathPick.hidden), `${label}: Continue: on to Choose Your Path`);
    }
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }
  // played again: back to the fire and on again, the city from its start; and the whole opening again for a second
  // character, the city in it again from its start
  {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '');
    await page.evaluate(() => { window.cityT = []; const m = EmvoriStop03.mount; EmvoriStop03.mount = (el, o) => m(el, o).then(sc => { const r = sc.renderAt; sc.renderAt = s => { cityT.push(s); return r(s); }; return sc; }); });
    const at3 = async () => { await page.waitForFunction(() => siTitle.textContent === 'Boven de brandende stad' && !sortiaIntro.classList.contains('moving'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(2500); };
    await page.evaluate(() => Intro.go(2)); await at3();
    const a = await page.evaluate(() => cityT.splice(0));
    await page.click('#siBack'); await page.waitForFunction(() => siTitle.textContent === 'De eerste vuurstoot' && !sortiaIntro.classList.contains('moving'), null, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => cityT.splice(0));
    check(await page.evaluate(() => document.querySelectorAll('.si-canvas:not([hidden])').length === 1), 'played again: back at the fire, only its canvas shown');
    await page.click('#siNext'); await at3();
    const b = await page.evaluate(() => cityT.splice(0));
    check(a.length > 20 && b.length > 20 && b[0] < 0.1 && b[b.length - 1] > 2 && a[a.length - 1] > 2, `played again: back and on, the city again from its start (${b[0] && b[0].toFixed(2)} to ${b[b.length - 1] && b[b.length - 1].toFixed(2)} s)`);
    check(b.every((s, i) => !i || s >= b[i - 1]), 'played again: its time only forward');
    check(!errors.length, `played again: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // the controls: the arrow keys and a swipe go on and back, Skip intro goes straight on to the path
  {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '&pickpath');
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(() => siTitle.textContent === 'De eerste vuurstoot' && Intro.step === 1), 'the right arrow key: on to the fire');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(() => siTitle.textContent === 'De gouden draak' && Intro.step === 0 && siBack.disabled), 'the left arrow key: back to the dragon (back off at the first stop)');
    const swipe = dx => page.evaluate(dx => { const box = sortiaIntro, target = box.querySelector('.si-copy');
      const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })] }));
      t('touchstart', 300); t('touchmove', 300 + dx / 2); t('touchend', 300 + dx); }, dx);
    await swipe(-120); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(() => siTitle.textContent === 'De eerste vuurstoot'), 'a swipe to the left: on to the fire');
    await swipe(120); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(() => siTitle.textContent === 'De gouden draak'), 'a swipe to the right: back to the dragon');
    await page.click('#siSkip');
    await page.waitForSelector('#pathPick:not([hidden])', { timeout: 15000 }).catch(() => {});
    check(await page.evaluate(() => !pathPick.hidden), 'Skip intro: straight on to Choose Your Path');
    check(!errors.length, `controls: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // played by itself, as a player sees it (the opening's wordmark, the dragon's travel, through black to the fire, the
  // fire burning on), from the gate to Choose Your Path, on an iPhone and on a computer; not one old panorama file fetched
  for (const [name, device] of [['iPhone', SCREENS[0][1]], ['desktop', SCREENS[3][1]]]) {
    const { context, page, errors, asked } = await openStory(browser, device, '&autoplay&pickpath');
    const t0 = Date.now(), titles = new Set();
    while (Date.now() - t0 < 40000) {
      const s = await page.evaluate(() => ({ title: siTitle.textContent, path: !pathPick.hidden }));
      titles.add(s.title);
      if (s.path) break;
      await page.waitForTimeout(250);
    }
    const ms = Date.now() - t0;
    check(titles.has('De gouden draak') && titles.has('De eerste vuurstoot') && titles.has('Boven de brandende stad') && await page.evaluate(() => !pathPick.hidden),
      `played by itself, ${name}: the dragon, the fire, the burning city, then Choose Your Path (${(ms / 1000).toFixed(1)} s)`);
    check(ms > 20000 && ms < 42000, `played by itself, ${name}: about 30 s from the gate to the path (${(ms / 1000).toFixed(1)} s)`);
    check(!asked.some(u => OLD.test(u)), `played by itself, ${name}: no old panorama file fetched (${asked.filter(u => OLD.test(u)).slice(0, 3)})`);
    check(asked.some(u => /emvori\/stop02\/fire-flow-0\.webp/.test(u)) && asked.some(u => /emvori\/dragon\/near\.png/.test(u)) && asked.some(u => /emvori\/stop03\/dragon-flight-3\.webp/.test(u)), `played by itself, ${name}: the dragon's and the fire's pictures fetched`);
    check(!errors.length, `played by itself, ${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  await browser.close();
  console.log(failed ? `${failed} failed, ${passed} passed` : `all ${passed} passed`);
  process.exit(failed ? 1 : 0);
})();
