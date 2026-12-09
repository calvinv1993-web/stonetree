// S-133: each finding's picture, with its spot marked in red around the real element (numbered), on the mock of main.
// node marked.cjs <app dir> <out dir>
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], OUT = process.argv[3], PORT = 4235, BASE = `http://localhost:${PORT}`;
fs.mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ago = (m) => new Date(Date.now() - m * 60e3).toISOString();
// boxes around what the finders return: [[x, y, w, h], …] in the page's pixels
function draw(boxes) {
  document.getElementById('__m')?.remove();
  const l = document.createElement('div'); l.id = '__m'; l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
  boxes.forEach(([x, y, w, h], i) => {
    const b = document.createElement('div');
    b.style.cssText = `position:fixed;left:${x - 4}px;top:${y - 4}px;width:${w + 8}px;height:${h + 8}px;border:3px solid #e11;border-radius:8px;box-sizing:border-box`;
    const n = document.createElement('span'); n.textContent = i + 1;
    n.style.cssText = 'position:absolute;left:-3px;top:-19px;background:#e11;color:#fff;font:700 12px/16px system-ui;padding:0 5px;border-radius:4px';
    b.appendChild(n); l.appendChild(b);
  });
  document.body.appendChild(l);
}
const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-')), seeded = path.join(data, 'c.json');
  fs.writeFileSync(seeded, JSON.stringify([
    { who: 'claude', at: ago(12), body: 'Claude (helper 1): STARTED `2026-12-05-goblin` (T1)' },
    { who: 'claude', at: '2026-12-08T10:00:00Z', body: 'Claude: about `2026-12-06-zuster-ama`: a note about the sheet. It asks nothing.' },
  ]));
  const s = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'], { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: 'pw', APP_SECRET: '', MOCK_COMMENTS: seeded }, stdio: 'ignore' });
  await wait(1800);
  const r1 = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'pw' }) });
  const cookie = r1.headers.get('set-cookie').split(';')[0];
  const call = (m, u, b) => fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json', cookie }, body: b && JSON.stringify(b) }).then((r) => r.json());
  const duo = (await call('POST', '/api/atelier/projects', { projects: [{ name: 'AI-duo' }] })).projects[0].id;
  for (const n of ['2026-12-05-goblin', '2026-12-06-zuster-ama', '2026-12-07-tavern-sign', '2026-12-07-well-bucket']) await call('POST', '/api/atelier/project-of', { name: n, project: duo });
  for (let i = 0; i < 24; i++) await call('POST', '/api/atelier/task', { title: `Story number ${i + 1} for the list`, as: 'a user', want: 'to see many stories', so: 'the list is tested', criteria: ['It shows'], to: ['claude'], project: duo });
  const b = await chromium.launch();
  const shot = async (id, w, scheme, go, find) => {
    const phone = w < 600, h = phone ? ({ 320: 640, 390: 844, 430: 932 })[w] : 800;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: phone, hasTouch: phone, deviceScaleFactor: 2 });
    await ctx.addCookies([{ name: cookie.split('=')[0], value: cookie.split('=')[1], url: BASE }]);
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
  const list = async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); };
  const story = (n, then) => async (p) => { await p.goto(`${BASE}/#/${n}`); await p.waitForSelector('#detail:not([hidden])'); await wait(400); if (then) await p.evaluate(then); await wait(300); };
  const R = `(${rect})`;
  const F = (body) => new Function(`const rect = ${R}; ${body}`);

  // B1: the decision nobody answered is gone after a later note: the story says Claude is reviewing, no answer buttons
  await shot('b1-decision-gone-top', 390, 'light', story('2026-12-06-zuster-ama'),
    F("return [rect(document.querySelector('#dStatus')), rect(document.querySelector('.stuck, #stuckBox, [class*=stuck]'))];"));
  await shot('b1-decision-gone-talk', 390, 'light', story('2026-12-06-zuster-ama', () => { const m = [...document.querySelectorAll('#talk .msg')].find((x) => /DECISION/.test(x.textContent)); m.scrollIntoView({ block: 'start' }); scrollBy(0, -70); }),
    F("const m = [...document.querySelectorAll('#talk .msg')]; const d = m.find((x) => /DECISION/.test(x.textContent)), n = m.find((x) => /asks nothing/.test(x.textContent)); return [rect(d), rect(n)];"));
  // W1: who wrote the draft: Claude on the card, you in the conversation
  await shot('w1-draft-who', 390, 'light', story('2026-12-07-tavern-sign'),
    F("const a = [...document.querySelectorAll('#detail *')].find((x) => /^A draft by/.test(x.textContent.trim()) && x.children.length < 2); const y = [...document.querySelectorAll('#talk .msg')].find((x) => /Wrote this story/.test(x.textContent)); y?.scrollIntoView({ block: 'center' }); return [rect(a), rect(y?.querySelector('.who') || y)];"));
  // W2: the write box at 320 px
  await shot('w2-write-box-320', 320, 'light', story('2026-12-05-goblin', () => document.getElementById('say').scrollIntoView({ block: 'center' })),
    F("const h = [...document.querySelectorAll('#say *')].find((x) => /Who is it for/.test(x.textContent) && x.children.length === 0); const bt = [...document.querySelectorAll('#say button')].find((x) => /Answer|Send/.test(x.textContent)); return [rect(h), rect(bt)];"));
  // W3: the queue's Now line loses its time
  for (const [w, sc] of [[390, 'light'], [320, 'dark']]) await shot(`w3-queue-now-${w}`, w, sc, async (p) => { await list(p); await p.evaluate(() => openQueue()); },
    F("const n = document.querySelector('#queueList .q-now'); const t = n && [...n.querySelectorAll('*')].find((x) => x.scrollWidth > x.clientWidth + 1); return [rect(t || n)];"));
  // W4 + W5 + U5 + U6: Details
  for (const w of [430, 320]) await shot(`w4-details-${w}`, w, 'light', story('2026-12-05-goblin', () => { const d = document.getElementById('detailsFold'); d.open = true; d.scrollIntoView({ block: 'start' }); scrollBy(0, -70); }),
    F("const d = document.getElementById('detailsFold'); const bs = [...d.querySelectorAll('button')].filter((x) => /backlog/.test(x.textContent)); const up = [...d.querySelectorAll('button')].find((x) => /Move up/.test(x.getAttribute('aria-label') || '')); const pl = [...d.querySelectorAll('*')].find((x) => /^1 of 1 in/.test(x.textContent.trim()) && x.children.length === 0); const lk = [...d.querySelectorAll('*')].find((x) => /^linked by/.test(x.textContent.trim()) && x.children.length === 0); return [rect(bs[0]), rect(up), rect(pl), rect(lk)];"));
  // W6: the board on a computer: Other messages under the write bar
  await shot('w6-board-other-messages', 1280, 'light', async (p) => { await list(p); await p.click('[data-view="bord"]'); await p.waitForSelector('#board .col'); await p.evaluate(() => scrollTo(0, 0)); },
    F("return [rect(document.getElementById('generalBox'))];"));
  // U1: the filter's pickers not lined up
  await shot('u1-filter-pickers', 390, 'light', async (p) => { await list(p); await p.click('#filterBtn'); },
    F("return [...document.querySelectorAll('select')].filter((x) => x.offsetParent && x.id !== 'projectPick').map(rect);"));
  // U2: the Close button ringed when the queue opens by touch
  await shot('u2-queue-close-ring', 390, 'light', async (p) => { await list(p); await p.tap('#tabs [data-tab="queue"]').catch(async () => p.evaluate(() => openQueue())); },
    F("return [rect(document.querySelector('#queueDlg .sheet-head button'))];"));
  // U3: the chain line at 320 px loses its number of hours
  await shot('u3-chain-line-320', 320, 'light', list,
    F("const e = [...document.querySelectorAll('#list button, #list a, #list div')].find((x) => /waiting for you over/.test(x.textContent) && x.getBoundingClientRect().height < 80); return [rect(e)];"));
  // U4: no result, but Other messages under it
  await shot('u4-search-none', 390, 'light', async (p) => { await list(p); await p.click('#searchBtn'); await p.fill('#search', 'zzzz nothing'); await wait(400); },
    F("return [rect(document.getElementById('empty')), rect(document.getElementById('generalBox'))];"));
  // U7: "Answer on S-1" when nobody asked anything
  await shot('u7-answer-word', 390, 'light', story('2026-12-05-goblin', () => document.getElementById('say').scrollIntoView({ block: 'center' })),
    F("const bt = [...document.querySelectorAll('#say button')].find((x) => /Answer|Send/.test(x.textContent)); return [rect(bt), rect(document.getElementById('dStatus'))];"));
  // U8: a long column on a phone: a card and a half, and nothing says how many more
  await shot('u8-board-column-phone', 320, 'light', async (p) => { await list(p); await p.click('[data-view="bord"]'); await p.waitForSelector('#board .col'); await p.evaluate(() => document.querySelector('#board').scrollIntoView({ block: 'start' })); },
    F("const c = document.querySelector('#board .col'); return [rect(c.querySelector('ul') || c)];"));
  // U9: the empty column, with and without its dashed box
  for (const sc of ['light', 'dark']) await shot(`u9-empty-column-${sc}`, 390, sc, async (p) => { await list(p); await p.click('[data-view="bord"]'); await p.waitForSelector('#board .col'); await p.evaluate(() => { const e = [...document.querySelectorAll('#board .col')].find((c) => /Empty/.test(c.textContent)); e.scrollIntoView({ inline: 'start', block: 'center' }); }); },
    F("const e = [...document.querySelectorAll('#board .col *')].find((x) => x.textContent.trim() === 'Empty' && x.children.length === 0); return [rect(e)];"));
  await b.close(); s.kill();
})().catch((e) => { console.error(e); process.exit(1); });
