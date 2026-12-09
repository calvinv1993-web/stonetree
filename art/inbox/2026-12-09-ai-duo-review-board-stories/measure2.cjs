const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], PORT = 4234, BASE = `http://localhost:${PORT}`;
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'm2-')), seeded = path.join(data, 'c.json');
  const ago = (m) => new Date(Date.now() - m * 60e3).toISOString();
  fs.writeFileSync(seeded, JSON.stringify([{ who: 'claude', at: ago(12), body: 'Claude (helper 1): STARTED `2026-12-05-goblin` (T1)' }]));
  const s = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: 'pw', APP_SECRET: '', MOCK_COMMENTS: seeded }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1800));
  const r1 = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'pw' }) }); const cookie = r1.headers.get('set-cookie').split(';')[0];
  const b = await chromium.launch();
  for (const w of [320, 390, 430]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true });
    await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
    const p = await ctx.newPage();
    await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a');
    const banner = await p.evaluate(() => { const e = document.querySelector('.chain-line, #chainLine, .health, [class*=banner] span, .attn span'); const all = [...document.querySelectorAll('span,p,b')].find((x) => /waiting for you over/.test(x.textContent) && x.children.length < 3); return all ? { text: all.textContent.trim(), hidden: all.scrollHeight - all.clientHeight, lines: Math.round(all.getBoundingClientRect().height / parseFloat(getComputedStyle(all).lineHeight)) } : null; });
    await p.click('#filterBtn'); await p.waitForTimeout(300);
    const sel = await p.evaluate(() => [...document.querySelectorAll('select')].filter((x) => x.offsetParent && x.closest('#filters, .filter-panel, [id*=ilter]')).map((x) => Math.round(x.getBoundingClientRect().left)));
    await p.evaluate(() => openQueue()); await p.waitForTimeout(300);
    const q = await p.evaluate(() => { const n = document.querySelector('#queueList .q-now'); const t = n && [...n.querySelectorAll('*')].find((x) => x.scrollWidth > x.clientWidth + 1); const c = document.querySelector('#queueDlg form button'); return { cut: t ? `${t.textContent.trim()} (${t.scrollWidth - t.clientWidth} px hidden)` : '', ring: c ? getComputedStyle(c).outlineStyle + ' ' + getComputedStyle(c).outlineWidth + ' / ' + getComputedStyle(c).boxShadow.slice(0, 40) : '', focused: document.activeElement === c }; });
    await p.goto(`${BASE}/#/2026-12-05-goblin`); await p.waitForSelector('#detail:not([hidden])'); await p.waitForTimeout(400);
    const say = await p.evaluate(() => { const btn = [...document.querySelectorAll('#say button')].find((x) => /Answer|Send/.test(x.textContent)); const hint = [...document.querySelectorAll('#say *')].find((x) => /Who is it for/.test(x.textContent) && x.children.length === 0); const lh = (e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || 20)); return { btn: btn && `${btn.textContent.trim()} ${Math.round(btn.getBoundingClientRect().width)}×${Math.round(btn.getBoundingClientRect().height)}, ${lh(btn)} lines`, hint: hint && `${Math.round(hint.getBoundingClientRect().width)} px wide, ${lh(hint)} lines` }; });
    await p.evaluate(() => { const d = document.getElementById('detailsFold'); d.open = true; });
    await p.waitForTimeout(200);
    const det = await p.evaluate(() => { const bs = [...document.querySelectorAll('#detailsFold button')].filter((x) => /backlog|Cancel story|Archive/.test(x.textContent)); const arrows = [...document.querySelectorAll('#detailsFold button')].filter((x) => x.offsetParent && /up|down|higher|lower/i.test(x.getAttribute('aria-label') || '')); const place = [...document.querySelectorAll('#detailsFold *')].find((x) => /^1 of 1 in/.test(x.textContent.trim()) && x.children.length === 0); return { buttons: bs.map((x) => `${x.textContent.trim()}: ${Math.round(x.getBoundingClientRect().width)} px, text ${x.scrollWidth > x.clientWidth ? 'overflows' : 'fits'} (pad ${getComputedStyle(x).paddingLeft})`), arrows: arrows.map((x) => `${x.getAttribute('aria-label')} ${x.disabled ? 'disabled' : 'on'}`), place: place && `${Math.round(place.getBoundingClientRect().height / parseFloat(getComputedStyle(place).lineHeight))} lines` }; });
    console.log(w, JSON.stringify({ banner, sel, q, say, det }));
    await ctx.close();
  }
  await b.close(); s.kill();
})();
