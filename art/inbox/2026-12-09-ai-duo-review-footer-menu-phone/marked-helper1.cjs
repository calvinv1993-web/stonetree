// S-134: each finding's picture, with its spot marked in red around the real element (numbered), on the mock of main.
// node marked.cjs <app dir> <out dir>
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], OUT = process.argv[3], PORT = 4238, BASE = `http://localhost:${PORT}`;
fs.mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const LONG = 'A long idea typed in the write bar, so we see how it grows over several lines like in the Claude app, and whether the buttons stay where they are and nothing is pushed off the screen while you write';
function draw(boxes) {
  document.getElementById('__m')?.remove();
  const l = document.createElement('div'); l.id = '__m'; l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
  boxes.forEach(([x, y, w, h], i) => {
    const b = document.createElement('div');
    b.style.cssText = `position:fixed;left:${x - 4}px;top:${y - 4}px;width:${w + 8}px;height:${h + 8}px;border:3px solid #e11;border-radius:8px;box-sizing:border-box`;
    const n = document.createElement('span'); n.textContent = i + 1;
    n.style.cssText = `position:absolute;left:-3px;${y < 24 ? 'bottom:-19px' : 'top:-19px'};background:#e11;color:#fff;font:700 12px/16px system-ui;padding:0 5px;border-radius:4px`;
    b.appendChild(n); l.appendChild(b);
  });
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).appendChild(l);
}
const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'mk34-'));
  const s = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: 'pw', APP_SECRET: '' }, stdio: 'ignore' });
  await wait(1800);
  const r1 = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'pw' }) });
  const cookie = r1.headers.get('set-cookie').split(';')[0];
  const b = await chromium.launch();
  const shot = async (id, w, h, scheme, signedIn, go, find) => {
    const phone = w < 600;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: phone, hasTouch: phone, deviceScaleFactor: 2 });
    if (signedIn) await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
    await ctx.addInitScript(() => localStorage.setItem('atelier.view', 'lijst'));
    const p = await ctx.newPage();
    await go(p);
    await wait(300);
    const boxes = (await p.evaluate(find)).filter(Boolean);
    await p.evaluate(draw, boxes);
    await p.screenshot({ path: path.join(OUT, `${id}.png`) });
    console.log(id, boxes.length);
    await ctx.close();
  };
  const R = `(${rect})`;
  const F = (body) => new Function(`const rect = ${R}; ${body}`);
  const list = async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); };
  const write = async (p) => { await list(p); await p.click('#fIdea'); await p.fill('#fIdea', LONG); await p.dispatchEvent('#fIdea', 'input'); };

  // W1: fields under 16 px (an iPhone zooms in when you tap one)
  await shot('w1-zoom-login', 390, 844, 'light', false, async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#login:not([hidden])'); },
    F("return [...document.querySelectorAll('#login input')].filter((x) => x.offsetParent).map(rect);"));
  await shot('w1-zoom-new-story', 390, 844, 'light', true, async (p) => { await list(p); await p.click('#openTask'); await p.waitForSelector('#newTask[open]'); },
    F("return [...document.querySelectorAll('#newTask input, #newTask textarea, #newTask select')].filter((x) => x.offsetParent && parseFloat(getComputedStyle(x).fontSize) < 16 && x.getBoundingClientRect().top < innerHeight).map(rect);"));
  // W2: the closed write bar at 320 px
  await shot('w2-closed-bar-320', 320, 640, 'light', true, list, F("return [rect(document.getElementById('fIdea'))];"));
  // W3: the writer switch: 20 px high; behind the top bar with the keyboard open
  await shot('w3-writer-switch-390', 390, 844, 'light', true, write, F("return [rect(document.getElementById('fWriter'))];"));
  await shot('w3-writer-keyboard-320', 320, 340, 'light', true, write,
    F("const wr = document.getElementById('fWriter').getBoundingClientRect(); const top = document.querySelector('header'); const t = top.getBoundingClientRect(); return [[wr.left, Math.max(wr.top, 2), wr.width, Math.min(wr.height, t.bottom - 4)], rect(document.getElementById('fIdea'))];"));
  // W4: the menu hides its last items, with no sign of more
  await shot('w4-menu-320', 320, 640, 'light', true, async (p) => { await list(p); await p.click('#more'); },
    F("const lo = document.getElementById('logout').getBoundingClientRect(); return [[lo.left, lo.top - 44, lo.width, 40], rect(document.getElementById('logout'))];"));
  await shot('w4-menu-1280', 1280, 800, 'light', true, async (p) => { await list(p); await p.click('#more'); },
    F("const lo = document.getElementById('logout').getBoundingClientRect(); return [[lo.left, lo.top - 44, lo.width, 40], rect(document.getElementById('logout'))];"));
  // U1: a tab's name, held, sits over the write bar
  await shot('u1-tab-name', 390, 844, 'light', true, async (p) => { await list(p); const bt = await p.$('#tabs [data-tab="queue"]'); const r = await bt.boundingBox(); await p.evaluate(({ x, y }) => { document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerType: 'touch' })); }, { x: r.x + r.width / 2, y: r.y + r.height / 2 }); await wait(700); },
    F("return [rect(document.getElementById('tabTip')), rect(document.getElementById('fMic'))];"));
  // U2: a picker's words cut in Claude and ChatGPT settings at 320 px
  await shot('u2-settings-picker-320', 320, 640, 'dark', true, async (p) => { await list(p); await p.click('#more'); await p.click('#openPeople'); await wait(300); await p.evaluate(() => [...document.querySelectorAll('dialog[open] select')].find((x) => /GitHub app/.test(x.selectedOptions[0]?.textContent || ''))?.scrollIntoView({ block: 'center' })); },
    F("return [rect([...document.querySelectorAll('dialog[open] select')].find((x) => /GitHub app/.test(x.selectedOptions[0]?.textContent || '')))];"));
  await b.close(); s.kill();
})().catch((e) => { console.error(e); process.exit(1); });
