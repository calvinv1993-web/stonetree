// The opening (EMVORI, The Age of Legends: js/story-intro.js on js/story-panorama.js) in a real browser: its eight scenes
// after ChatGPT's art (STORY_SCENES in js/story-scenes.js), each far, mid and near at the artist's paces every frame, as
// painted with the view in the middle, near composed apart for a phone held upright, and the flight to Kelvressa from
// straight above (the hawk whole in view); no bare spot anywhere on five screens; the picture half the screen, the words
// in the other half, a line at a time, in English; 120 s in all; one journey to the right, each scene come into past
// something close by whose opaque core covers the whole picture at the change (or a cross-fade), back through black;
// Continue, back, the arrow keys, a swipe and Skip intro; reduced motion; played by itself on to Choose Your Path; none
// of the old panorama's files fetched. (The golden dragon, the fire and the burning city, the opening
// before it, are kept in STORY_SCENES for the editor; their checks went with them out of the opening: see git history.)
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
  ['16:9', { viewport: { width: 1920, height: 1080 } }],
];
// what the old panorama was made of: none of it may be asked for any more
const OLD = /story-(manifest|script|demo|emvori)\.js|sprites\/ui\/(proef|intro\/(layers|mist|snow)|story\/(opening|ama|demo|0[1-5]_|emvori\/(?!legends\/)))/;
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

  const TITLES = ['The Eternal Flame', 'Creation', 'The Golden Age', 'Stolen Power', 'The Awakening', 'The Age of Legends', 'Your Journey on Kelvressa',
    'Your Journey on Kelvressa'];
  const PLAN = [10, 21.25, 15.25, 19.25, 21.25, 13.25, 12.75, 8.75]; // (s: each with the way into it, half a wipe; 120 in all)
  // how each scene is come into: past what (and whether it hides the change), or a cross-fade
  const ENTER = ['', 'gold cover', 'mist', 'pillar cover', 'fade', 'trunk cover', 'cloud cover', 'sail cover'];
  // (the opening's pictures by scene, and their layers)
  const SCENE_FILES = [['01-eternal-flame'], ['02-creation'], ['03-golden-age'], ['04-stolen-power'], ['05-awakening'], ['06-age-of-legends'],
    ['08-flight-kelvressa', ['far', 'mid', 'near']], ['07-your-journey-kelvressa']];

  // the opening's data: eight scenes, the whole screen, each come into as planned, their pictures and nothing else
  {
    const { context, page, errors, asked } = await openStory(browser, SCREENS[0][1], '');
    const data = await page.evaluate(() => ({ stops: STORY_INTRO.script.stops.map(s => [s.title, !!s.cut, !!s.full, s.canvas || '']), planes: Intro.panorama.planes().map(p => p.src),
      enter: STORY_INTRO.script.stops.map(s => (!s.enter ? '' : s.enter.fade ? 'fade' : s.enter.wipe.split('/').pop().replace('.webp', '') + (s.enter.cover ? ' cover' : ''))),
      wipes: STORY_INTRO.script.stops.filter(s => s.enter && s.enter.wipe).map(s => s.enter.core[1] - s.enter.core[0]),
      dots: siDots.children.length, old: ['STORY_MANIFEST', 'STORY_SCRIPT', 'STORY_DEMO', 'STORY_EMVORI', 'emvoriPreview'].filter(k => k in window), form: !!document.getElementById('siForm'),
      fx: document.querySelectorAll('.si-fx').length, title: siTitle.textContent }));
    check(JSON.stringify(data.stops) === JSON.stringify(TITLES.map(t => [t, true, true, ''])), `eight scenes, the whole screen (${JSON.stringify(data.stops)})`);
    check(data.enter.join() === ENTER.join(), `each scene come into as planned: ${data.enter.join(', ')}`);
    check(data.wipes.every(w => w >= 950), `every hiding core at least 950 px wide (${data.wipes.join(' ')})`);
    const files = SCENE_FILES.flatMap(([k, layers = ['far', 'mid', 'near', 'near-mobile']]) => layers.map(l => `ui/story/emvori/legends/${k}/${l}.webp`));
    check(data.planes.join() === files.join(), `its pictures, and only those (${data.planes.length})`);
    check(data.dots === 8 && data.title === TITLES[0], 'it starts at the Eternal Flame, a dot for each scene');
    check(!data.old.length && !data.form && !data.fx, `no old story left in the page (${data.old}, name form ${data.form}, weather ${data.fx})`);
    check(!asked.some(u => OLD.test(u)), `no old panorama file fetched (${asked.filter(u => OLD.test(u)).slice(0, 3)})`);
    // 120 s: each scene as long as the plan gives it, with the way into it (half a wipe: the scene starts at the change;
    // the first with the wordmark's moment, 5.4 s, before its words)
    const lengths = await page.evaluate(() => STORY_INTRO.script.stops.map(storySceneLength));
    const total = lengths.reduce((a, b) => a + b, 0) + 5400 + 7 * 750;
    check(lengths.every((l, i) => Math.abs(l + (i ? 750 : 5400) - PLAN[i] * 1000) < 600) && Math.abs(total - 120000) < 3000, `120 s in all, each scene as planned (${lengths.map(l => (l / 1000).toFixed(1)).join(' ')}; ${(total / 1000).toFixed(1)} s)`);
    // the words: the canon's approved English, a line at a time (each in place of the one before), each given time to be read
    const said = await page.evaluate(() => STORY_INTRO.script.stops.map(s => s.beats.filter(b => b.text).map(b => [b.text, !!b.clear])));
    check(said.every(st => st.every(([, c], i) => c === (i > 0))), 'the words a line at a time: each in place of the one before');
    const all = said.flat().map(([t]) => t.trim()).join(' ');
    check(/^Before the first kingdoms, the Eternal Flame burned\. .* Welcome to Emvori\. The Age of Legends\.$/.test(all) && said.flat().length === 19,
      `the canon's English, first to last, 19 lines (${said.flat().length})`);
    const shown = await page.evaluate(() => STORY_INTRO.script.stops.flatMap(st => { let t = 0; const out = []; st.beats.forEach((b, i) => { t += b.wait || 0;
      if (!b.text) return; let next = st.beats.slice(i + 1).findIndex(x => x.text); const end = next < 0 ? storySceneLength(st) : st.beats.slice(i + 1, i + 2 + next).reduce((n, x) => n + (x.wait || 0), t);
      out.push([b.text.trim(), (end - t) / 1000]); }); return out; }));
    check(shown.every(([t, s]) => s >= 3.2 && t.split(' ').length / s * 60 <= 200), `every line on screen 3.2 s or more, at most 200 words a minute (${shown.map(([, s]) => s.toFixed(1)).join(' ')})`);
    check(!errors.length, `no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // every screen: no bare spot anywhere the camera can be; every scene the whole screen, near or near-mobile as the screen is
  for (const [name, device] of SCREENS) {
    const { context, page, errors } = await openStory(browser, device, '');
    const gaps = await page.evaluate(() => Intro.panorama.gaps());
    check(!gaps.length, `${name}: no bare spot anywhere the camera can be (${gaps.slice(0, 3).map(g => `x ${g.cam.x.toFixed(0)}: ${(g.bare * 100).toFixed(0)}%`).join(', ')})`);
    const sides = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && sortiaIntro.scrollWidth <= sortiaIntro.clientWidth);
    check(sides, `${name}: nothing sideways past the screen`);
    // (near-mobile where the picture's box is taller than wide: a phone's top half, a computer's left half)
    const tall = await page.evaluate(() => { const r = document.querySelector('.si-world').getBoundingClientRect(); return r.height > r.width; }), seen = [];
    // (at each change behind something close by: how far its opaque core reaches past the picture's edges, px)
    await page.evaluate(() => { window.covers = []; new MutationObserver(() => {
      const st = STORY_INTRO.script.stops[Intro.step], e = document.querySelector('.si-wipe');
      if (!st.enter || !st.enter.cover) return;
      if (!e) { covers.push([Intro.step, -99]); return; }
      const w = document.querySelector('.si-world').getBoundingClientRect(), r = e.getBoundingClientRect(), k = r.width / st.enter.size[0];
      covers.push([Intro.step, Math.min(w.left - (r.left + st.enter.core[0] * k), r.left + st.enter.core[1] * k - w.right, w.top - r.top, r.bottom - w.bottom)]);
    }).observe(siTitle, { childList: true, characterData: true, subtree: true }); });
    for (let i = 0; i < 8; i++) {
      await page.evaluate(n => Intro.go(n, true), i); await settled(page);
      seen.push(await page.evaluate(() => { const w = document.querySelector('.si-world').getBoundingClientRect(), t = siTitle.getBoundingClientRect(), m = document.querySelector('.si-mark').getBoundingClientRect();
        const on = Intro.panorama.planes().filter(p => { const e = document.querySelector(`[data-id="${p.id}"]`); return e && e.style.display !== 'none'; }).map(p => p.id.replace(/^emvori-\w+-/, ''));
        // (half the screen the picture: upright the top half, the title under it; wide the left half, the title beside it)
        const half = innerWidth / innerHeight <= 1.25 ? Math.round(w.width) === innerWidth && Math.abs(w.bottom - innerHeight / 2) < 2 && w.top <= m.top && t.top >= w.bottom
          : Math.abs(w.width - innerWidth / 2) < 2 && Math.round(w.height) === innerHeight && t.left >= w.right;
        return { on: on.join(' '), full: half }; }));
    }
    const want = `far mid ${tall ? 'near-mobile' : 'near'}`;
    check(seen.every((v, i) => v.on === (i === 6 ? 'far hawk clouds' : want)), `${name}: every scene its far, mid and ${tall ? 'near-mobile (its picture taller than wide)' : 'near'}, the flight its sea, hawk and clouds, nothing else (${[...new Set(seen.map(v => v.on))].join(' | ')})`);
    const cover = await page.evaluate(() => covers);
    check(cover.length === 5 && cover.every(([, m]) => m >= 2), `${name}: at every change behind something close by, its opaque core covers the whole picture (${cover.map(([i, m]) => `${i}: ${m.toFixed(0)} px`).join(', ')})`);
    // the flight: the hawk whole in view, from where the camera sets off to where it ends
    const hawk = await page.evaluate(async () => { const p = Intro.panorama, c = p.stop(6), out = [];
      for (const at of [c, c.looks.way]) { p.halt(); p.place(at);
        const w = document.querySelector('.si-world').getBoundingClientRect(), h = document.querySelector('[data-id="emvori-flight-hawk"]').getBoundingClientRect(), k = h.width / 2400;
        out.push(Math.min(h.left + 817 * k - w.left, w.right - h.left - 1265 * k, h.top + 170 * k - w.top, w.bottom - h.top - 669 * k)); }
      return out; });
    check(hawk.every(m => m > 0), `${name}: the flight's hawk whole in view all the way (${hawk.map(m => m.toFixed(0)).join(', ')} px to spare)`);
    check(seen.every(v => v.full), `${name}: every scene's picture half the screen (upright the top half, wide the left), its title and words the other half`);
    // every line of every scene in its place: the title and the line whole on the screen, beside or under the picture
    // (never over it), the way on under them, nothing cut off
    const placed = await page.evaluate(() => { const bad = [];
      STORY_INTRO.script.stops.forEach((st, i) => { st.beats.filter(x => x.text).forEach(x => {
        siTitle.textContent = st.title; siCopy.textContent = x.text.trim();
        const w = document.querySelector('.si-world').getBoundingClientRect(), t = siTitle.getBoundingClientRect(), c = siCopy.getBoundingClientRect(),
          f = siFoot.getBoundingClientRect(), upright = innerWidth / innerHeight <= 1.25;
        const inside = r => r.left >= -0.5 && r.right <= innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5;
        const clear = upright ? t.top >= w.bottom - 1 : t.left >= w.right - 1 && c.left >= w.right - 1;
        if (!(inside(t) && inside(c) && inside(f) && clear && c.bottom <= f.top + 0.5 && t.bottom <= c.top + 0.5)) bad.push(`${i + 1}: ${x.text.trim().slice(0, 30)}`);
      }); });
      return bad; });
    check(!placed.length, `${name}: every line of every scene whole, beside or under the picture, the way on under it (${placed.slice(0, 3).join(' | ')})`);
    // room for the camera's way on every screen (a screen as wide as the picture comes closer), at least 150 px
    const ways = await page.evaluate(() => STORY_INTRO.script.stops.map((st, i) => { const c = Intro.panorama.stop(i); return Math.abs(c.looks.way.x - c.x) * Intro.panorama.scale * c.zoom; }));
    check(ways.every(w => w >= 150), `${name}: every scene's camera travels at least 150 px (${ways.map(w => w.toFixed(0)).join(' ')})`);
    check(!errors.length, `${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // the parallax: far, mid and near each where the artist's paces put them, every frame of the camera's travel (as
  // painted with the view in the middle, each moving its factor of the camera's way from there), near ahead of mid
  // ahead of far; on a phone and a wide screen; with reduced motion as painted, still
  for (const [name, device, extra] of [['iPhone', SCREENS[0][1], {}], ['desktop', SCREENS[3][1], {}], ['reduced motion', SCREENS[0][1], { reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await openStory(browser, device, extra.reducedMotion ? '' : '&autoplay', extra);
    const label = `parallax, ${name}`, still = !!extra.reducedMotion;
    await page.evaluate(still => { window.rec = []; const defs = STORY_INTRO.manifest.layers.main.planes.filter(p => /emvori-flame/.test(p.id));
      const f = () => { const s = Intro.panorama.scale, w = document.querySelector('.si-world').getBoundingClientRect(), hw = w.width / 2 / s, cam = Intro.panorama.camera;
        if (siTitle.textContent === 'The Eternal Flame' && !sortiaIntro.classList.contains('si-cut') && !sortiaIntro.classList.contains('si-waking'))
          rec.push({ x: cam.x, off: defs.map(d => { const e = document.querySelector(`[data-id="${d.id}"]`);
            if (!e || e.style.display === 'none') return null;
            const want = d.x + (still ? 0 : StoryPanorama.depthShift(d.depth, cam, hw)) - (cam.x - hw); // (world units from the view's left edge)
            return Math.abs((e.getBoundingClientRect().left - w.left) / s - want) * s; }),
            left: defs.map(d => { const e = document.querySelector(`[data-id="${d.id}"]`); return e && e.style.display !== 'none' ? e.getBoundingClientRect().left : null; }) });
        window.recReq = requestAnimationFrame(f); }; f(); }, still);
    await page.waitForTimeout(still ? 1500 : 7000);
    const r = await page.evaluate(() => { cancelAnimationFrame(recReq); return rec; });
    const worst = Math.max(...r.flatMap(v => v.off.filter(o => o !== null)));
    check(r.length > (still ? 1 : 100) && worst < 1.5, `${label}: far, mid and near at their paces, every frame (${r.length} frames, at most ${worst.toFixed(2)} px off)`);
    const moved = r[0].left.map((l, k) => (l === null ? null : Math.abs(r[r.length - 1].left[k] - l)));
    if (still) check(moved.every(m => m === null || m < 0.5), `${label}: still, as painted`);
    else check(moved[0] < moved[1] && moved[1] < Math.max(moved[2] || 0, moved[3] || 0) && moved[1] > 1.5, `${label}: near ahead of mid ahead of far (${moved.map(m => m === null ? '-' : m.toFixed(1)).join(' ')} px)`);
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // seen moving at once: within 3 s of a scene coming in, its mid and near have visibly moved, on a phone and at 16:9
  for (const [name, device] of [['iPhone', SCREENS[0][1]], ['16:9', SCREENS[4][1]]]) {
    const { context, page, errors } = await openStory(browser, device, '&autoplay');
    await page.evaluate(() => Intro.go(1, true));
    await page.waitForFunction(() => siTitle.textContent === 'Creation' && !sortiaIntro.classList.contains('moving'), null, { timeout: 15000 });
    const at = () => page.evaluate(() => ['far', 'mid', 'near', 'near-mobile'].map(l => { const e = document.querySelector('[data-id="emvori-creation-' + l + '"]');
      return e && e.style.display !== 'none' ? e.getBoundingClientRect().left : null; }));
    const a = await at(); await page.waitForTimeout(3000); const b = await at();
    const width = await page.evaluate(() => document.querySelector('.si-world').getBoundingClientRect().width);
    const moved = a.map((v, i) => (v === null || b[i] === null ? 0 : Math.abs(b[i] - v) / width * 100)); // (% of the picture's width)
    check(moved[1] >= 1 && Math.max(moved[2], moved[3]) >= 2.5, `seen moving at once, ${name}: in 3 s far, mid and near ${moved.map(m => m.toFixed(1)).join(' ')} % of the picture's width`);
    check(!errors.length, `seen moving at once, ${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // stop 1 to stop 2 past golden light: no black, the camera and the scene change only while its opaque core covers the
  // whole picture; back through black: the picture fades out, changes only while it's black, the next fades in; at once
  // with reduced motion; the words a line at a time
  for (const rm of ['no-preference', 'reduce']) {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '', { reducedMotion: rm });
    const label = `stop 1 to stop 2${rm === 'reduce' ? ' (reduced motion)' : ''}`;
    await page.evaluate(() => Intro.go(0)); await settled(page);
    const b = await page.evaluate(() => Intro.panorama.stop(1).x);
    await page.evaluate(() => {
      window.cutChanges = []; let x = Intro.panorama.camera.x;
      // (a jump of the camera to another scene: its slow drift may go on while the picture fades out)
      new MutationObserver(() => { const next = Intro.panorama.camera.x, jump = Math.abs(next - x) > 50; x = next; if (!jump) return;
        const w = document.querySelector('.si-world').getBoundingClientRect(), e = document.querySelector('.si-wipe'), en = STORY_INTRO.script.stops[1].enter;
        const r = e && e.getBoundingClientRect(), k = r && r.width / en.size[0];
        cutChanges.push({ x, veil: +getComputedStyle(document.querySelector('.si-veil')).opacity,
          covered: !!r && r.left + en.core[0] * k <= w.left && r.left + en.core[1] * k >= w.right && r.top <= w.top && r.bottom >= w.bottom }); })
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
    const judge = ({ seen, changes }, to, x, what, wipe) => {
      const end = seen[seen.length - 1];
      if (rm === 'reduce') check(seen.every(v => v.veil < 0.01), `${label}: ${what}: at once, no black`);
      else if (wipe) check(changes.length > 0 && changes.every(v => v.covered && v.veil < 0.01) && seen.every(v => v.veil < 0.01),
        `${label}: ${what}: no black, the camera changes only while the golden light covers the whole picture (${changes.map(v => v.covered).join(' ')})`);
      else check(changes.length > 0 && changes.every(v => v.veil >= 0.98) && seen.some(v => v.veil > 0.05 && v.veil < 0.95),
        `${label}: ${what}: fades to black, the camera changes only while black (${changes.map(v => v.veil.toFixed(2)).join(' ')}), fades in`);
      check(end.veil < 0.01 && end.title === to && (x === null || Math.abs(end.x - x) < 0.5), `${label}: ${what}: landed at ${to}, nothing dark left`);
    };
    await page.click('#siNext'); judge(await watch(), TITLES[1], rm === 'reduce' ? null : b, 'on', true);
    await page.waitForFunction(() => siCopy.textContent.trim(), null, { timeout: 4000 }).catch(() => {});
    const copy = await page.evaluate(() => siCopy.textContent.trim());
    if (rm === 'reduce') check(copy === 'When their work was done, they fell into a deep sleep.', `${label}: all at once: the scene's last line only (${copy})`);
    else check(copy === 'From it came the primordial beings.', `${label}: its first line (${copy})`);
    await page.click('#siBack'); const back = await watch(); judge(back, TITLES[0], null, 'back');
    check(!errors.length, `${label}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // the controls: the arrow keys and a swipe go on and back, Skip intro goes straight on to the path
  {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '&pickpath');
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(t => siTitle.textContent === t && Intro.step === 1, TITLES[1]), 'the right arrow key: on to the second scene');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(t => siTitle.textContent === t && Intro.step === 0 && siBack.disabled, TITLES[0]), 'the left arrow key: back to the first (back off at the first scene)');
    const swipe = dx => page.evaluate(dx => { const box = sortiaIntro, target = box.querySelector('.si-copy');
      const t = (type, x) => box.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target, clientX: x, clientY: 300 })] }));
      t('touchstart', 300); t('touchmove', 300 + dx / 2); t('touchend', 300 + dx); }, dx);
    await swipe(-120); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(t => siTitle.textContent === t, TITLES[1]), 'a swipe to the left: on to the second scene');
    await swipe(120); await page.waitForTimeout(100); await settled(page);
    check(await page.evaluate(t => siTitle.textContent === t, TITLES[0]), 'a swipe to the right: back to the first');
    await page.click('#siSkip');
    await page.waitForSelector('#pathPick:not([hidden])', { timeout: 15000 }).catch(() => {});
    check(await page.evaluate(() => !pathPick.hidden), 'Skip intro: straight on to Choose Your Path');
    check(!errors.length, `controls: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // reduced motion: each scene a still picture that waits for Continue, then the path
  {
    const { context, page, errors } = await openStory(browser, SCREENS[0][1], '&autoplay&pickpath', { reducedMotion: 'reduce' });
    await page.waitForTimeout(3000);
    check(await page.evaluate(t => siTitle.textContent === t, TITLES[0]), 'reduced motion: the first scene waits for Continue');
    for (let i = 0; i < 8; i++) { await page.click('#siNext'); await page.waitForTimeout(150); }
    await page.waitForSelector('#pathPick:not([hidden])', { timeout: 15000 }).catch(() => {});
    check(await page.evaluate(() => !pathPick.hidden && !document.querySelector('.si-wipe, .si-ghost')), 'reduced motion: Continue through the eight (nothing passing by), then Choose Your Path');
    check(!errors.length, `reduced motion: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  // played by itself, as a player sees it: from the gate the first scene, then by itself past the golden light to the
  // second after its 10 s; and from the last scene on to Choose Your Path after its 8 s; on an iPhone and on a computer;
  // not one old panorama file fetched
  for (const [name, device] of [['iPhone', SCREENS[0][1]], ['desktop', SCREENS[3][1]]]) {
    const { context, page, errors, asked } = await openStory(browser, device, '&autoplay&pickpath');
    const until = async (fn, arg, ms) => { const t0 = Date.now(); await page.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).catch(() => {}); return Date.now() - t0; };
    const landed = t => !sortiaIntro.classList.contains('moving') && !sortiaIntro.classList.contains('si-cut') && siTitle.textContent === t;
    await until(landed, TITLES[0], 15000);
    const a = await until(t => siTitle.textContent === t, TITLES[1], 30000);
    check(await page.evaluate(t => siTitle.textContent === t, TITLES[1]) && a > 8000 && a < 13000, `played by itself, ${name}: the first scene, then by itself to the second (${(a / 1000).toFixed(1)} s)`);
    await page.evaluate(() => Intro.go(7, true));
    await until(landed, TITLES[7], 15000);
    const b = await until(() => !pathPick.hidden, null, 40000);
    check(await page.evaluate(() => !pathPick.hidden) && b > 6000 && b < 12000, `played by itself, ${name}: the last scene, then Choose Your Path (${(b / 1000).toFixed(1)} s)`);
    check(!asked.some(u => OLD.test(u)), `played by itself, ${name}: no old panorama file fetched (${asked.filter(u => OLD.test(u)).slice(0, 3)})`);
    check(!errors.length, `played by itself, ${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }

  await browser.close();
  console.log(failed ? `${failed} failed, ${passed} passed` : `all ${passed} passed`);
  process.exit(failed ? 1 : 0);
})();
