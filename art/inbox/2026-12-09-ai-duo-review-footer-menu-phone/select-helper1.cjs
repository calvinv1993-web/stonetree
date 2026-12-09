// S-134: which buttons in the bars, the menu and the bell let a long press select their words (user-select not none)
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], PORT = 4239, BASE = `http://localhost:${PORT}`;
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'sel-'));
  const s = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: 'pw', APP_SECRET: '' }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1800));
  const r1 = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'pw' }) }); const cookie = r1.headers.get('set-cookie').split(';')[0];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
  const p = await ctx.newPage(); await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a');
  const look = (where) => p.evaluate((where) => [...document.querySelectorAll(where)].filter((x) => x.offsetParent && x.textContent.trim()).map((x) => [x.textContent.trim().replace(/\s+/g, ' ').slice(0, 24), getComputedStyle(x).webkitUserSelect || getComputedStyle(x).userSelect]), where);
  const out = { top: await look('header button'), footer: await look('footer button') };
  await p.click('#more'); await p.waitForTimeout(200); out.menu = await look('#menu button'); await p.click('#more');
  await p.click('#bell'); await p.waitForTimeout(300); out.bell = await look('#bellPanel button');
  for (const [k, v] of Object.entries(out)) { const sel = v.filter((x) => x[1] !== 'none'); console.log(k, `${sel.length} of ${v.length} selectable:`, sel.slice(0, 6).map((x) => x[0]).join(' | ')); }
  await b.close(); s.kill();
})();
