// S-133 (after S-109's): a measured review of the board, the list, cards, filters and search, the queue and an opened
// story, on the mock of what's live on main. Each screen at 320, 390, 430 and 1280 px, light and dark; measures tap targets, sideways overflow, overlaps, cut-off text and things at the screen's edge, marks them on
// the screenshot, and writes everything to findings.json. Run: node audit.cjs <app dir> <out dir>
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const PORT = 4231, BASE = `http://localhost:${PORT}`, PASSWORD = 'review-password';
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
const LONG = 'A really long story title that keeps going so we can see how the app handles words that do not fit';
const seeded = path.join(data, 'comments.json');
const ago = (min) => new Date(Date.now() - min * 60e3).toISOString();
fs.writeFileSync(seeded, JSON.stringify([
  { who: 'claude', at: ago(12), body: 'Claude (helper 1): STARTED `2026-12-05-goblin` (T1)' },
  { who: 'calvin', at: ago(90), body: 'Calvin → Claude: write a story\n\n**Project:** AI-duo\n\n**The idea:**\n\n> A long idea for a story that someone asked an AI to write, so we see how it reads in the list\n\nPlease write it as a new story.' },
  { who: 'claude', at: '2026-12-08T10:00:00Z', body: `Claude: about \`2026-12-06-zuster-ama\`: ${'This is a long comment with a lot of detail, so we see how a long message reads on a small phone. '.repeat(6)}\n\nhttps://github.com/calvinv1993-web/stonetree/blob/art/chatgpt/art/inbox/2026-12-06-zuster-ama/a-very-long-file-name-without-spaces-to-test-wrapping-in-comments.png` },
]));
const server = spawn(process.execPath, [path.join(APP, 'server.js'), '--mock'],
  { env: { ...process.env, PORT: String(PORT), DATA_DIR: data, APP_PASSWORD: PASSWORD, APP_SECRET: '', MOCK_COMMENTS: seeded }, stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const visitor = () => {
  let cookie = '';
  const call = async (m, u, b) => {
    const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json', cookie }, body: b && JSON.stringify(b) });
    const s = r.headers.get('set-cookie'); if (s) cookie = s.split(';')[0];
    return { status: r.status, json: await r.json().catch(() => null) };
  };
  call.cookie = () => cookie;
  return call;
};

// what's measured, in the page
function measure(scope) {
  const vw = innerWidth, vh = innerHeight, phone = vw < 600, out = [];
  // (the top layer only: an open window, the bell or the menu covers what's behind it)
  const layers = [...document.querySelectorAll('dialog[open]')].filter((d) => d.getBoundingClientRect().width > 0);
  const top = layers.at(-1) || [document.getElementById('bellPanel'), document.getElementById('menu')].find((x) => x && !x.hidden);
  const root = scope ? document.querySelector(scope) : top || document.body;
  if (!root) return { out, missing: true };
  const floating = (el) => { for (let x = el; x && x !== document.body; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  const scroller = (el) => !!el.closest('.board, .pics, .versions, .lane-strip, .end-filter, .filters, .thumbs, .file-list');
  const vis = (el) => { const r = el.getBoundingClientRect(), st = getComputedStyle(el); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && r.bottom > 0 && r.top < vh && !el.closest('[hidden]'); };
  const name = (el) => (el.id ? `#${el.id}` : el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '')) + (el.textContent.trim() ? ` “${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 28)}”` : el.getAttribute('aria-label') ? ` [${el.getAttribute('aria-label').slice(0, 28)}]` : '');
  const box = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  if (document.documentElement.scrollWidth > vw + 1) out.push({ kind: 'overflow', what: `the page is ${document.documentElement.scrollWidth - vw} px wider than the screen`, box: [0, 0, vw, 4] });
  const taps = [...root.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch]')].filter(vis);
  for (const el of taps) {
    const r = el.getBoundingClientRect();
    const inline = el.tagName === 'A' && el.closest('p, li .text, .notes') && !el.classList.length;
    if (phone && !inline && !(el.type === 'checkbox' || el.type === 'radio') && (r.height < 44 || r.width < 24) && !el.closest('.notes, .text'))
      out.push({ kind: 'tap', what: `${name(el)} is ${Math.round(r.width)}×${Math.round(r.height)} px (under 44 to tap)`, box: box(el) });
    if (scroller(el)) continue;
    if (r.right > vw + 1 || r.left < -1) out.push({ kind: 'edge', what: `${name(el)} runs past the screen edge`, box: box(el) });
    else if (phone && (r.left < 6 || r.right > vw - 6) && r.width < vw - 20 && !el.closest('.board, .views, .lane-strip, .tabs')) out.push({ kind: 'edge', what: `${name(el)} touches the screen edge (${Math.round(r.left)} / ${Math.round(vw - r.right)} px)`, box: box(el) });
  }
  // overlaps between controls (neither inside the other)
  for (let i = 0; i < taps.length; i++) for (let j = i + 1; j < taps.length; j++) {
    const a = taps[i], b = taps[j];
    if (a.contains(b) || b.contains(a) || floating(a) !== floating(b)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 3 && h > 3) {
      const top = document.elementFromPoint(Math.max(p.left, q.left) + w / 2, Math.max(p.top, q.top) + h / 2);
      if (top && (a.contains(top) || b.contains(top))) out.push({ kind: 'overlap', what: `${name(a)} and ${name(b)} overlap (${Math.round(w)}×${Math.round(h)} px)`, box: [Math.round(Math.max(p.left, q.left)), Math.round(Math.max(p.top, q.top)), Math.round(w), Math.round(h)] });
    }
  }
  // text cut off (a … or clipped) where it isn't meant to be: whole words lost from a title or label
  for (const el of root.querySelectorAll('strong, h1, h2, h3, label, button, .meta, .hint, span, b, p, a')) {
    if (!vis(el) || el.children.length > 3 || el.closest('.sr-only') || el.classList.contains('sr-only')) continue;
    const st = getComputedStyle(el);
    if ((st.overflow === 'hidden' || st.textOverflow === 'ellipsis' || st.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 2 && el.textContent.trim().length > 3)
      out.push({ kind: 'cut', what: `${name(el)} is cut off (${el.scrollWidth - el.clientWidth} px of text hidden)`, box: box(el) });
  }
  // dialogs and sheets: inside the screen
  for (const d of document.querySelectorAll('dialog[open]')) {
    const r = d.getBoundingClientRect();
    if (r.left < -1 || r.right > vw + 1 || d.scrollWidth > d.clientWidth + 1) out.push({ kind: 'overflow', what: `${name(d)} is wider than the screen or scrolls sideways (${d.scrollWidth} in ${d.clientWidth})`, box: box(d) });
  }
  // uneven gaps between the cards of one list
  for (const list of root.querySelectorAll('.deliveries, .people, .talk, .guide, #featureList, #projectList')) {
    const items = [...list.children].filter((x) => vis(x) && !x.classList.contains('group'));
    const gaps = items.slice(1).map((x, k) => Math.round(x.getBoundingClientRect().top - items[k].getBoundingClientRect().bottom)).filter((g) => g >= 0 && g < 60);
    const set = [...new Set(gaps)];
    if (set.length > 1 && Math.max(...set) - Math.min(...set) > 3) out.push({ kind: 'spacing', what: `${name(list)}: uneven gaps between its items (${set.join(', ')} px)`, box: box(list) });
  }
  // dedupe
  const seen = new Set();
  return { out: out.filter((f) => { const k = f.kind + f.what; if (seen.has(k)) return false; seen.add(k); return true; }) };
}
// red boxes with numbers on the screenshot
function mark(found) {
  document.getElementById('__marks')?.remove();
  const layer = document.createElement('div');
  layer.id = '__marks';
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
  found.forEach((f, i) => {
    const [x, y, w, h] = f.box, b = document.createElement('div');
    b.style.cssText = `position:fixed;left:${x - 2}px;top:${y - 2}px;width:${w + 4}px;height:${Math.max(h, 2) + 4}px;border:2px solid #e11;border-radius:4px;box-sizing:border-box`;
    const n = document.createElement('span');
    n.textContent = i + 1;
    n.style.cssText = 'position:absolute;left:-2px;top:-16px;background:#e11;color:#fff;font:700 11px/14px system-ui;padding:0 4px;border-radius:3px';
    b.appendChild(n);
    layer.appendChild(b);
  });
  document.body.appendChild(layer);
}


(async () => {
  await wait(2000);
  const cal = visitor();
  await cal('POST', '/api/login', { password: PASSWORD });
  const pr = await cal('POST', '/api/atelier/projects', { projects: [{ name: 'AI-duo', desc: 'The atelier and AIs working together' }, { name: 'A project with a much longer name than usual' }] });
  const duo = pr.json.projects[0].id;
  const fs1 = (await cal('POST', '/api/atelier/features', { project: duo, features: [{ name: 'Board and list' }, { name: 'Accounts and people' }, { name: 'Automated' }] })).json.features;
  for (const n of ['2026-12-05-goblin', '2026-12-06-zuster-ama', '2026-12-07-tavern-sign', '2026-12-07-well-bucket']) await cal('POST', '/api/atelier/project-of', { name: n, project: duo });
  for (let i = 0; i < 24; i++) {
    await cal('POST', '/api/atelier/task', { title: i % 5 === 0 ? `${LONG} ${i}` : `Story number ${i + 1} for the list`, as: 'a user', want: 'to see many stories', so: 'the list is tested', criteria: ['It shows'], to: ['claude'], project: duo, feature: fs1[i % 3].id, priority: i % 7 === 0 ? 'high' : 'normal' });
  }
  const empty = (await cal('POST', '/api/atelier/spaces', { name: 'An empty new workspace', repo: 'cal/empty', branch: 'art/chatgpt', pr: 1, dir: 'art/inbox' })).json.id;
  const ready = async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); };
  const board = async (p) => { await ready(p); await p.click('[data-view="bord"]'); await p.waitForSelector('#board .col'); await wait(300); };
  const story = (n, then) => async (p) => { await p.goto(`${BASE}/#/${n}`); await p.waitForSelector('#detail:not([hidden])'); await wait(400); if (then) await then(p); };
  const SCREENS = [
    { id: 'list', go: ready },
    { id: 'list-project', go: async (p) => { await ready(p); await p.selectOption('#projectPick', duo); await wait(300); } },
    { id: 'list-middle', go: async (p) => { await ready(p); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2)); await wait(300); } },
    { id: 'list-bottom', go: async (p) => { await ready(p); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(300); } },
    { id: 'board', go: async (p) => { await board(p); await p.evaluate(() => scrollTo(0, 0)); } },
    { id: 'board-cards', go: async (p) => { await board(p); await p.evaluate(() => document.querySelector('#board').scrollIntoView()); await wait(200); } },
    { id: 'board-end', go: async (p) => { await board(p); await p.evaluate(() => { const b = document.querySelector('#board'); b.scrollIntoView(); b.scrollLeft = b.scrollWidth; }); await wait(300); } },
    { id: 'board-label', go: async (p) => { await board(p); const l = await p.$('[data-col-label]'); if (l) { await l.scrollIntoViewIfNeeded(); await l.click(); } await wait(300); } },
    { id: 'filter', go: async (p) => { await ready(p); await p.click('#filterBtn'); await wait(300); } },
    { id: 'search', go: async (p) => { await ready(p); await p.click('#searchBtn'); await p.fill('#search', 'story'); await wait(400); } },
    { id: 'search-none', go: async (p) => { await ready(p); await p.click('#searchBtn'); await p.fill('#search', 'zzzz nothing'); await wait(400); } },
    { id: 'queue', go: async (p) => { await ready(p); await p.evaluate(() => openQueue()); await wait(300); } },
    { id: 'queue-chatgpt', go: async (p) => { await ready(p); await p.evaluate(() => openQueue()); await wait(200); const t = await p.$$('#queueTabs [role=tab]'); if (t[1]) await t[1].click(); await wait(300); } },
    { id: 'story-decision', go: story('2026-12-06-zuster-ama') },
    { id: 'story-answer', go: story('2026-12-06-zuster-ama', async (p) => { const b = await p.$('#answerOpen'); if (b && await b.isVisible()) { await b.click(); await wait(300); } }) },
    { id: 'story-talk', go: story('2026-12-06-zuster-ama', async (p) => { await p.evaluate(() => document.getElementById('talk').scrollIntoView()); await wait(300); }) },
    { id: 'story-working', go: story('2026-12-05-goblin') },
    { id: 'story-draft', go: story('2026-12-07-tavern-sign') },
    { id: 'story-details', go: story('2026-12-05-goblin', async (p) => { await p.evaluate(() => { const d = document.getElementById('detailsFold'); if (d) { d.open = true; d.scrollIntoView(); } }); await wait(300); }) },
    { id: 'story-write', go: story('2026-12-05-goblin', async (p) => { await p.evaluate(() => document.getElementById('say').scrollIntoView({ block: 'end' })); await wait(300); }) },
    { id: 'story-keyboard', keyboard: true, go: story('2026-12-05-goblin', async (p) => { await p.focus('#sayText'); await p.type('#sayText', 'A message while the keyboard is open'); await wait(300); }) },
    { id: 'empty-list', space: empty, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#list:not([hidden])'); await wait(400); } },
    { id: 'empty-board', space: empty, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#list:not([hidden])'); await p.click('[data-view="bord"]').catch(() => {}); await wait(400); } },
  ];
  const SIZES = [[320, 640], [390, 844], [430, 932], [1280, 800]];
  const browser = await chromium.launch();
  const results = [];
  for (const sc of SCREENS) {
    for (const [w, h0] of SIZES) for (const scheme of ['light', 'dark']) {
      const phone = w < 600, h = sc.keyboard && phone ? h0 - 300 : h0; // (a phone's keyboard takes about 300 px)
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: phone, hasTouch: phone });
      await ctx.addCookies([{ name: cal.cookie().split('=')[0], value: cal.cookie().split('=')[1], url: BASE }]);
      await ctx.addInitScript((s) => { localStorage.setItem('atelier.view', 'lijst'); if (s) localStorage.setItem('atelier.space', s); }, sc.space || '');
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const at = `${sc.id}-${w}-${scheme}`;
      try {
        await sc.go(page);
        const m = await page.evaluate(measure, null);
        for (const e of errors) m.out.push({ kind: 'error', what: `page error: ${e.slice(0, 120)}`, box: [0, 0, 4, 4] });
        await page.screenshot({ path: path.join(OUT, 'shots', `${at}.png`) });
        if (m.out.length) { await page.evaluate(mark, m.out); await page.screenshot({ path: path.join(OUT, 'shots', `${at}-marked.png`) }); }
        results.push({ screen: sc.id, w, scheme, found: m.out });
      } catch (err) {
        await page.screenshot({ path: path.join(OUT, 'shots', `${at}.png`) }).catch(() => {});
        results.push({ screen: sc.id, w, scheme, found: [{ kind: 'error', what: `couldn’t open: ${err.message.split('\n')[0].slice(0, 140)}` }] });
      }
      await ctx.close();
    }
    process.stdout.write(`${sc.id} `);
  }
  fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify(results, null, 1));
  await browser.close();
  server.kill();
  console.log('\ndone', results.reduce((n, r) => n + r.found.length, 0));
})().catch((e) => { console.error(e); server.kill(); process.exit(1); });
