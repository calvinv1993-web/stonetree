// S-134: measures what was seen by eye: the closed write bar at 320 px, the writer switch, the grown bar against half
// the screen, the writer line with the keyboard open, and the text size in Going live against other windows.
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], PORT = 4237, BASE = `http://localhost:${PORT}`;
const LONG = 'A long idea typed in the write bar, so we see how it grows over several lines like in the Claude app, and whether the buttons stay where they are and nothing is pushed off the screen while you write';
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'm34-'));
  const s = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: 'pw', APP_SECRET: '' }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1800));
  const r1 = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'pw' }) }); const cookie = r1.headers.get('set-cookie').split(';')[0];
  const b = await chromium.launch();
  for (const [w, h] of [[320, 640], [390, 844], [430, 932], [320, 340], [390, 544]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
    const p = await ctx.newPage();
    await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.waitForTimeout(300);
    const closed = await p.evaluate(() => { const t = document.getElementById('fIdea'), cs = getComputedStyle(t); return { h: Math.round(t.getBoundingClientRect().height), w: Math.round(t.getBoundingClientRect().width), lines: Math.round(t.scrollHeight / parseFloat(cs.lineHeight)), clipped: t.scrollHeight > t.clientHeight + 1 }; });
    await p.click('#fIdea'); await p.fill('#fIdea', LONG); await p.dispatchEvent('#fIdea', 'input'); await p.waitForTimeout(300);
    const open = await p.evaluate(() => { const t = document.getElementById('fIdea'), wr = document.getElementById('fWriter'), top = document.querySelector('header, .topbar, #top'); const bar = t.closest('.f-bar, .fbar, .write, div'); const r = t.getBoundingClientRect(), wrr = wr.getBoundingClientRect(), hb = top ? top.getBoundingClientRect().bottom : 0; return { box: Math.round(r.height), boxTop: Math.round(r.top), half: Math.round(innerHeight / 2), writer: `${Math.round(wrr.width)}×${Math.round(wrr.height)}`, writerTop: Math.round(wrr.top), headerBottom: Math.round(hb), writerHidden: wrr.top < hb, hit: document.elementFromPoint(wrr.left + wrr.width / 2, wrr.top + wrr.height / 2) === wr }; });
    console.log(`${w}×${h}`, JSON.stringify({ closed, open }));
    await ctx.close();
  }
  // text size in windows
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
  const p = await ctx.newPage(); await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a');
  const sizes = {};
  for (const [name, open, dlg] of [['Going live', () => openGoingLive(), 'goLiveDlg'], ['Queue', () => openQueue(), 'queueDlg'], ['Chain', () => openLimits(), 'limitsDlg']]) {
    await p.evaluate(open); await p.waitForTimeout(300);
    sizes[name] = await p.evaluate(() => { const d = [...document.querySelectorAll('dialog[open]')].at(-1); const ps = [...d.querySelectorAll('p, li')].filter((x) => x.offsetParent && x.textContent.trim().length > 20); return [...new Set(ps.map((x) => getComputedStyle(x).fontSize))].join(', '); });
    await p.evaluate(() => [...document.querySelectorAll('dialog[open]')].forEach((d) => d.close()));
  }
  console.log('window text', JSON.stringify(sizes));
  await b.close(); s.kill();
})();
