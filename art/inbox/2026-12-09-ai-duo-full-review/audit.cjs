// S-109: a measured review of the whole atelier on the mock. Every screen and window at 320, 390, 430 and 1280 px, light
// and dark; measures tap targets, sideways overflow, overlaps, cut-off text and things at the screen's edge, marks them on
// the screenshot, and writes everything to findings.json. Run: node audit.cjs <app dir> <out dir>
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const PORT = 4230, BASE = `http://localhost:${PORT}`, PASSWORD = 'review-password';
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
const LONG = 'A really long story title that keeps going so we can see how the app handles words that do not fit';
const seeded = path.join(data, 'comments.json');
fs.writeFileSync(seeded, JSON.stringify([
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
  // many stories, some with long titles
  for (let i = 0; i < 24; i++) {
    await cal('POST', '/api/atelier/task', { title: i % 5 === 0 ? `${LONG} ${i}` : `Story number ${i + 1} for the list`, as: 'a user', want: 'to see many stories', so: 'the list is tested', criteria: ['It shows'], to: ['claude'], project: duo, feature: fs1[i % 3].id, priority: i % 7 === 0 ? 'high' : 'normal' });
  }
  const inv = await cal('POST', '/api/atelier/invite', { label: 'Kaitlin', all: false, projects: [duo], role: 'member', approve: true });
  const kai = visitor(); await kai('POST', '/api/join/' + inv.json.link.split('/join/')[1], { name: 'Kaitlin', password: 'kaitlins-password-1' });
  const lInv = await cal('POST', '/api/atelier/invite', { label: 'Lisa', all: true, projects: [], role: 'viewer' });
  const lisa = visitor(); await lisa('POST', '/api/join/' + lInv.json.link.split('/join/')[1], { name: 'Lisa', password: 'lisas-password-12' });
  const pending = (await cal('POST', '/api/atelier/invite', { label: 'Noah with a long name', all: true, projects: [], role: 'member' })).json.link;
  const kid = (await cal('GET', '/api/atelier/members')).json.members.find((m) => m.name === 'Kaitlin').id;
  await cal('POST', '/api/atelier/roles', { person: kid, roles: { [duo]: 'Business consultant' } });
  await cal('POST', '/api/atelier/project-rules', { project: duo, text: 'Work goes live after a person approves it.\nScreenshots at 390 px.' });
  // an empty new workspace (the starter pack)
  const empty = (await cal('POST', '/api/atelier/spaces', { name: 'An empty new workspace', repo: 'cal/empty', branch: 'art/chatgpt', pr: 1, dir: 'art/inbox' })).json.id;

  const SCREENS = [
    { id: 'login', who: null, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#login:not([hidden])'); } },
    { id: 'join', who: null, go: async (p) => { await p.goto(pending); await p.waitForSelector('#join:not([hidden])'); } },
    { id: 'list', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); } },
    { id: 'list-project', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.selectOption('#projectPick', duo); await wait(300); } },
    { id: 'list-bottom', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(300); } },
    { id: 'board', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('[data-view="bord"]'); await p.waitForSelector('#board .col'); await p.evaluate(() => document.querySelector('.toolbar').scrollIntoView()); await wait(300); } },
    { id: 'filter', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.selectOption('#projectPick', duo); await p.click('#filterBtn'); await wait(300); } },
    { id: 'search', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#searchBtn'); await p.fill('#search', 'story'); await wait(300); } },
    { id: 'story-decision', go: async (p) => { await p.goto(`${BASE}/#/2026-12-06-zuster-ama`); await p.waitForSelector('#detail:not([hidden])'); await wait(400); } },
    { id: 'story-talk', go: async (p) => { await p.goto(`${BASE}/#/2026-12-06-zuster-ama`); await p.waitForSelector('#detail:not([hidden])'); await p.evaluate(() => document.getElementById('talk').scrollIntoView()); await wait(400); } },
    { id: 'story-draft', go: async (p) => { await p.goto(`${BASE}/#/2026-12-07-tavern-sign`); await p.waitForSelector('#detail:not([hidden])'); await wait(400); } },
    { id: 'story-details', go: async (p) => { await p.goto(`${BASE}/#/2026-12-05-goblin`); await p.waitForSelector('#detail:not([hidden])'); await p.evaluate(() => { const d = document.getElementById('detailsFold'); if (d) { d.open = true; d.scrollIntoView(); } }); await wait(400); } },
    { id: 'story-write', go: async (p) => { await p.goto(`${BASE}/#/2026-12-05-goblin`); await p.waitForSelector('#detail:not([hidden])'); await p.evaluate(() => document.getElementById('say').scrollIntoView({ block: 'end' })); await wait(400); } },
    { id: 'new-story', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#openTask'); await p.waitForSelector('#newTask[open]'); await p.click('#tMode [data-mode="self"]').catch(() => {}); await wait(300); } },
    { id: 'new-story-ai', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#openTask'); await p.waitForSelector('#newTask[open]'); await p.click('#tMode [data-mode="ai"]').catch(() => {}); await wait(300); } },
    { id: 'bell', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#bell'); await wait(400); } },
    { id: 'menu', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await wait(300); } },
    { id: 'projects', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate(() => openProjects()); await wait(300); } },
    { id: 'features', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate((d) => openFeatures(d), duo); await wait(300); } },
    { id: 'rules', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate((d) => openRules(d), duo); await wait(300); } },
    { id: 'people', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openMembers'); await p.waitForSelector('#membersDlg[open]'); await wait(300); } },
    { id: 'people-edit', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openMembers'); await p.waitForSelector('#membersDlg[open]'); await p.click('#memberList button[data-edit]:not([data-edit="*owner"])'); await wait(300); } },
    { id: 'invite', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openMembers'); await p.waitForSelector('#membersDlg[open]'); await p.click('#openInvite'); await wait(300); } },
    { id: 'ai-settings', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openPeople'); await wait(300); } },
    { id: 'keys', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openKeys'); await p.waitForSelector('#keysDlg[open]'); await wait(300); } },
    { id: 'workspaces', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openSpaces'); await wait(300); } },
    { id: 'queue', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate(() => openQueue()); await wait(300); } },
    { id: 'chain', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate(() => openLimits()); await wait(300); } },
    { id: 'pull', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.evaluate(() => openPull()); await wait(300); } },
    { id: 'notify', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openNotify'); await wait(300); } },
    { id: 'admin', go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await p.click('#more'); await p.click('#openAdmin'); await wait(500); } },
    { id: 'viewer', go: async (p) => { await p.goto(`${BASE}/#/2026-12-06-zuster-ama`); await p.waitForSelector('#detail:not([hidden])'); await p.click('#stageImg'); await wait(400); } },
    { id: 'starter-pack', space: empty, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#list:not([hidden])'); await wait(300); } },
    { id: 'starter-story', space: empty, go: async (p) => { await p.goto(`${BASE}/#/setup/claude`); await p.waitForSelector('#starter:not([hidden])'); await wait(400); } },
    { id: 'viewer-account', who: lisa, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); await wait(300); } },
    { id: 'viewer-story', who: lisa, go: async (p) => { await p.goto(`${BASE}/#/2026-12-06-zuster-ama`); await p.waitForSelector('#detail:not([hidden])'); await wait(400); } },
  ];
  const SIZES = [[320, 640], [390, 844], [430, 932], [1280, 800]];
  const browser = await chromium.launch();
  const results = [];
  for (const sc of SCREENS) {
    for (const [w, h] of SIZES) for (const scheme of ['light', 'dark']) {
      const phone = w < 600;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: phone, hasTouch: phone });
      const who = sc.who === undefined ? cal : sc.who;
      if (who) await ctx.addCookies([{ name: who.cookie().split('=')[0], value: who.cookie().split('=')[1], url: BASE }]);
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
