// S-134 (after S-109's): a measured review of the footer, the top bar, the menu and its windows, the bell, logging in,
// projects and people, and the phone, on the mock of what's live on main. Each at 320, 390, 430 and 1280 px, light and dark; measures tap targets, sideways overflow, overlaps, cut-off text and things at the screen's edge, marks them on
// the screenshot, and writes everything to findings.json. Run: node audit.cjs <app dir> <out dir>
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const APP = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const PORT = 4236, BASE = `http://localhost:${PORT}`, PASSWORD = 'review-password';
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
const LONG = 'A really long story title that keeps going so we can see how the app handles words that do not fit';
const seeded = path.join(data, 'comments.json');
const ago = (min) => new Date(Date.now() - min * 60e3).toISOString();
fs.writeFileSync(seeded, JSON.stringify([
  { who: 'claude', at: ago(12), body: 'Claude (helper 1): STARTED `2026-12-05-goblin` (T1)' },
  { who: 'calvin', at: ago(90), body: 'Calvin → Claude: write a story\n\n**Project:** AI-duo\n\n**The idea:**\n\n> A long idea for a story that someone asked an AI to write, so we see how it reads\n\nPlease write it as a new story.' },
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
  const pr = await cal('POST', '/api/atelier/projects', { projects: [{ name: 'AI-duo', desc: 'The atelier and AIs working together' }, { name: 'A project with a much longer name than usual, to see it wrap' }] });
  const duo = pr.json.projects[0].id;
  await cal('POST', '/api/atelier/features', { project: duo, features: [{ name: 'Board and list' }, { name: 'Accounts and people' }, { name: 'Automated' }] });
  for (const n of ['2026-12-05-goblin', '2026-12-06-zuster-ama', '2026-12-07-tavern-sign', '2026-12-07-well-bucket']) await cal('POST', '/api/atelier/project-of', { name: n, project: duo });
  const inv = await cal('POST', '/api/atelier/invite', { label: 'Kaitlin', all: false, projects: [duo], role: 'member', approve: true });
  const kai = visitor(); await kai('POST', '/api/join/' + inv.json.link.split('/join/')[1], { name: 'Kaitlin', password: 'kaitlins-password-1' });
  const pending = (await cal('POST', '/api/atelier/invite', { label: 'Noah with a long name', all: true, projects: [], role: 'member' })).json.link;
  await cal('POST', '/api/atelier/project-rules', { project: duo, text: 'Work goes live after a person approves it.\nScreenshots at 390 px.' });
  const ready = async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#deliveries li a'); };
  const menu = (id, dlg) => async (p) => { await ready(p); await p.click('#more'); await wait(200); await p.click(`#${id}`); if (dlg) await p.waitForSelector(`#${dlg}[open]`).catch(() => {}); await wait(400); };
  const LONG_IDEA = 'A long idea typed in the write bar, so we see how it grows over several lines like in the Claude app, and whether the buttons stay where they are and nothing is pushed off the screen while you write';
  const SCREENS = [
    { id: 'login', who: null, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#login:not([hidden])'); } },
    { id: 'login-keyboard', who: null, keyboard: true, go: async (p) => { await p.goto(BASE + '/'); await p.waitForSelector('#login:not([hidden])'); await p.focus('#login input[type=password], #login input').catch(() => {}); } },
    { id: 'join', who: null, go: async (p) => { await p.goto(pending); await p.waitForSelector('#join:not([hidden])'); } },
    { id: 'top-list', go: ready },
    { id: 'top-scrolled', go: async (p) => { await ready(p); await p.evaluate(() => scrollTo(0, 600)); await wait(300); } },
    { id: 'top-story', go: async (p) => { await p.goto(`${BASE}/#/2026-12-06-zuster-ama`); await p.waitForSelector('#detail:not([hidden])'); await wait(300); } },
    { id: 'footer-typing', go: async (p) => { await ready(p); await p.click('#fIdea'); await p.type('#fIdea', 'A small idea'); await wait(300); } },
    { id: 'footer-long', go: async (p) => { await ready(p); await p.click('#fIdea'); await p.fill('#fIdea', LONG_IDEA); await p.dispatchEvent('#fIdea', 'input'); await wait(300); } },
    { id: 'footer-keyboard', keyboard: true, go: async (p) => { await ready(p); await p.click('#fIdea'); await p.fill('#fIdea', LONG_IDEA); await p.dispatchEvent('#fIdea', 'input'); await wait(300); } },
    { id: 'tab-hold', go: async (p) => { await ready(p); const b = await p.$('#tabs [data-tab="queue"]'); const r = await b.boundingBox(); await p.evaluate(({ x, y }) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerType: 'touch' })); }, { x: r.x + r.width / 2, y: r.y + r.height / 2 }); await wait(700); } },
    { id: 'other-messages', go: async (p) => { await ready(p); await p.evaluate(() => { const b = document.getElementById('generalBox'); if (b) { b.open = true; b.scrollIntoView({ block: 'center' }); } }); await wait(300); } },
    { id: 'new-story', go: async (p) => { await ready(p); await p.click('#openTask'); await p.waitForSelector('#newTask[open]'); await wait(300); } },
    { id: 'bell', go: async (p) => { await ready(p); await p.click('#bell'); await wait(400); } },
    { id: 'menu', go: async (p) => { await ready(p); await p.click('#more'); await wait(300); } },
    { id: 'menu-end', go: async (p) => { await ready(p); await p.click('#more'); await wait(200); await p.evaluate(() => { const m = document.querySelector('#menu .menu-scroll') || document.getElementById('menu'); m.scrollTop = m.scrollHeight; }); await wait(300); } },
    { id: 'workspaces', go: menu('openSpaces') },
    { id: 'projects', go: async (p) => { await ready(p); await p.evaluate(() => openProjects()); await wait(300); } },
    { id: 'features', go: async (p) => { await ready(p); await p.evaluate((d) => openFeatures(d), duo); await wait(300); } },
    { id: 'rules', go: async (p) => { await ready(p); await p.evaluate((d) => openRules(d), duo); await wait(300); } },
    { id: 'people', go: menu('openMembers', 'membersDlg') },
    { id: 'people-edit', go: async (p) => { await menu('openMembers', 'membersDlg')(p); await p.click('#memberList button[data-edit]:not([data-edit="*owner"])').catch(() => {}); await wait(300); } },
    { id: 'invite', go: async (p) => { await menu('openMembers', 'membersDlg')(p); await p.click('#openInvite').catch(() => {}); await wait(300); } },
    { id: 'chain', go: async (p) => { await ready(p); await p.evaluate(() => openLimits()); await wait(300); } },
    { id: 'queue', go: async (p) => { await ready(p); await p.click('#tabs [data-tab="queue"]'); await wait(300); } },
    { id: 'going-live', go: menu('openGoLive') },
    { id: 'ai-settings', go: menu('openPeople') },
    { id: 'keys', go: menu('openKeys', 'keysDlg') },
    { id: 'notify', go: menu('openNotify') },
    { id: 'pull', go: async (p) => { await ready(p); await p.evaluate(() => openPull()); await wait(300); } },
    { id: 'admin', go: menu('openAdmin') },
  ];
  const SIZES = [[320, 640], [390, 844], [430, 932], [1280, 800]];
  const browser = await chromium.launch();
  const results = [], phoneFacts = [];
  for (const sc of SCREENS) {
    for (const [w, h0] of SIZES) for (const scheme of ['light', 'dark']) {
      const phone = w < 600, h = sc.keyboard && phone ? h0 - 300 : h0; // (a phone's keyboard takes about 300 px)
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, isMobile: phone, hasTouch: phone });
      const who = sc.who === undefined ? cal : sc.who;
      if (who) await ctx.addCookies([{ name: who.cookie().split('=')[0], value: who.cookie().split('=')[1], url: BASE }]);
      await ctx.addInitScript(() => localStorage.setItem('atelier.view', 'lijst'));
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const at = `${sc.id}-${w}-${scheme}`;
      try {
        await sc.go(page);
        const m = await page.evaluate(measure, null);
        // (the phone: a field under 16 px makes iOS zoom in when you tap it; the page may not be zoomable)
        if (phone && scheme === 'light') phoneFacts.push({ screen: sc.id, w, ...(await page.evaluate(() => ({
          small: [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea, select')].filter((x) => x.offsetParent && parseFloat(getComputedStyle(x).fontSize) < 16).map((x) => `${x.id || x.name || x.tagName.toLowerCase()} ${getComputedStyle(x).fontSize}`),
          zoomable: !/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?!\d)/.test(document.querySelector('meta[name=viewport]')?.content || ''),
        }))) });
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
  fs.writeFileSync(path.join(OUT, 'phone.json'), JSON.stringify(phoneFacts, null, 1));
  await browser.close();
  server.kill();
  console.log('\ndone', results.reduce((n, r) => n + r.found.length, 0));
})().catch((e) => { console.error(e); server.kill(); process.exit(1); });
