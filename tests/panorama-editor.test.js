// The panorama editor (panorama.html, js/panorama-editor.js) in a real browser, on a phone and a computer: the golden
// dragon's three layers shown by the game's own panorama with their pictures, the check content with it, a layer
// chosen and its depth changed (the plane moves), undone and done again, kept over a reload, a picture added as a new
// layer, an exported scene in the format tests/install-scene.js takes, and back to the version in the game.
// Run: node tests/panorama-editor.test.js [screenshot-folder]   (needs Playwright, as the other browser tests)
'use strict';
const fs = require('fs');
const path = require('path');
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright');
const { serve } = require(path.join(__dirname, 'serve.js'));
const SHOTS = process.argv[2];
let passed = 0, failed = 0;
const check = (ok, what) => { if (ok) passed++; else { failed++; console.log('FAIL', what); } };
const SCREENS = [
  ['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['desktop', { viewport: { width: 1400, height: 900 } }],
];
const slide = (page, id, value) => page.evaluate(([id, v]) => {
  const el = document.getElementById(id);
  el.value = String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}, [id, value]);
const planeLeft = (page, id) => page.evaluate(id => {
  const el = document.querySelector(`#peWorld [data-id="${id}"]`);
  return el ? el.getBoundingClientRect().left : null;
}, id);

(async () => {
  const URL = await serve();
  const browser = await pw.chromium.launch();
  for (const [name, device] of SCREENS) {
    const context = await browser.newContext(device);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' || /Story panorama/.test(m.text())) errors.push(m.text()); });
    await page.goto(`${URL}/panorama.html`);
    await page.waitForFunction(() => document.querySelectorAll('#peWorld .sp-plane img[src]').length === 3, null, { timeout: 15000 });
    await page.waitForFunction(() => [...document.querySelectorAll('#peWorld .sp-plane img')].every(i => i.complete && i.naturalWidth), null, { timeout: 15000 });
    check(await page.locator('#peLayers li').count() === 3, `${name}: three layers listed`);
    await page.waitForFunction(() => document.getElementById('peCheck').innerText.trim(), null, { timeout: 5000 });
    const said = await page.locator('#peCheck').innerText();
    check(!(await page.locator('#peCheck .pe-check-line.bad').count()), `${name}: the dragon passes the check, at most a warning (${said})`);
    const fit = await page.evaluate(() => { const s = document.getElementById('peStage').getBoundingClientRect(); return [s.width, s.height, innerWidth]; });
    check(fit[0] <= fit[2] && Math.abs(fit[0] / fit[1] - 1.5) < 0.02, `${name}: the stage fits the screen at 1.5:1 (${fit.map(Math.round)})`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `panorama-editor-${name}.png`), fullPage: true });

    // the far layer chosen and made to run ahead: away from the start, it moves
    await page.locator('#peLayers li', { hasText: 'far' }).click();
    check(await page.locator('#peLayerBox').isVisible(), `${name}: a chosen layer's settings show`);
    await page.evaluate(() => PanoramaEditor.seek(6000));
    const before = await planeLeft(page, 'pe-far');
    await slide(page, 'peFactor', 1.6);
    const after = await planeLeft(page, 'pe-far');
    check((await page.evaluate(() => PanoramaEditor.scene.layers.find(l => l.id === 'far').factor)) === 1.6, `${name}: the depth slider sets the factor`);
    check(before !== null && after !== null && Math.abs(after - before) > 5, `${name}: the plane moves with its depth (${before} -> ${after})`);
    await page.waitForTimeout(500); // (the check runs a moment after a change)
    check(await page.locator('#peCheck .pe-check-line.bad').count() > 0, `${name}: a back layer that runs too far ahead shows its edge in the check`);
    await page.click('#peUndo');
    check(await page.evaluate(() => PanoramaEditor.scene.layers.find(l => l.id === 'far').factor) === 0.9, `${name}: undo brings the depth back`);
    await page.click('#peRedo');
    check(await page.evaluate(() => PanoramaEditor.scene.layers.find(l => l.id === 'far').factor) === 1.6, `${name}: redo does it again`);

    // kept over a reload (the browser's own storage)
    await page.waitForTimeout(600);
    await page.reload();
    await page.waitForFunction(() => typeof PanoramaEditor !== 'undefined' && PanoramaEditor.scene, null, { timeout: 15000 });
    await page.waitForTimeout(500);
    check(await page.evaluate(() => PanoramaEditor.scene.layers.find(l => l.id === 'far').factor) === 1.6, `${name}: the change is kept over a reload`);

    // a picture added: a new layer in front, with its picture shown
    await page.setInputFiles('#peAddFile', path.join(__dirname, '..', 'sprites', 'ui', 'story', 'emvori', 'dragon', 'near.png'));
    await page.waitForFunction(() => PanoramaEditor.scene.layers.length === 4, null, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#peWorld .sp-plane').length === 4, null, { timeout: 10000 });
    const added = await page.evaluate(() => PanoramaEditor.scene.layers[3]);
    check(added.src.startsWith('local:') && added.cover !== true, `${name}: an added picture is a local layer, seen through where it is (${JSON.stringify(added)})`);

    // exported: the scene, its new picture inside
    const out = await page.evaluate(() => PanoramaEditor.exported(true));
    check(out.format === 'sortia-scene-1' && out.key === 'dragon' && out.scene.layers.length === 4, `${name}: the export holds the scene`);
    const local = out.scene.layers[3].src.slice('local:'.length);
    check(/^data:image\/png;base64,/.test((out.pictures || {})[local] || ''), `${name}: the export holds the added picture`);
    if (name === 'phone' && SHOTS) fs.writeFileSync(path.join(SHOTS, 'scene-dragon.json'), JSON.stringify(out));

    // the words: a line added at 2 s, shown under the film shot from then on
    await page.evaluate(() => PanoramaEditor.seek(2000));
    await page.evaluate(() => { PanoramaEditor.scene.text = []; }); // (the scene's own words left out of this)
    await page.click('#peAddLine');
    await page.locator('#peLines textarea').last().fill('De nacht viel over de stad.');
    await page.locator('#peLines textarea').last().blur();
    const line = await page.evaluate(() => PanoramaEditor.scene.text);
    check(line && line.length === 1 && line[0].at === 2000 && line[0].text === 'De nacht viel over de stad.', `${name}: a line of words at 2 s (${JSON.stringify(line)})`);
    const wordsAt = async ms => { await page.evaluate(ms => PanoramaEditor.seek(ms), ms); return page.locator('#peWordsOut .pe-w-text').innerText(); };
    check((await wordsAt(1000)) === '' && (await wordsAt(2500)) === 'De nacht viel over de stad.', `${name}: the line shows from its time on, under the picture`);
    // the whole screen: the screens' sizes follow, the words go over the picture's foot
    await page.locator('#peSceneBox summary').click();
    await page.selectOption('#peFormat', 'full');
    check(await page.evaluate(() => PanoramaEditor.scene.format) === 'full', `${name}: the format set to the whole screen`);
    check(/390 × 844/.test(await page.locator('#peDevice').innerText()), `${name}: a phone's whole screen is shown`);
    await page.evaluate(() => PanoramaEditor.seek(2500));
    check(await page.locator('#peWordsIn').isVisible() && !(await page.locator('#peWordsOut').isVisible())
      && (await page.locator('#peWordsIn .pe-w-text').innerText()) === 'De nacht viel over de stad.', `${name}: the words over the picture`);
    const fullFit = await page.evaluate(() => { const r = document.getElementById('peStage').getBoundingClientRect(); return r.width / r.height; });
    check(Math.abs(fullFit - 390 / 844) < 0.02, `${name}: the preview is a phone's shape (${fullFit.toFixed(3)})`);
    const told = await page.evaluate(() => storyScene(PanoramaEditor.scene, 0, {}).stop);
    check(told.full === true && !told.stage && told.beats.map(b => b.text).join('') === ' De nacht viel over de stad.'.trim(), `${name}: the game is given the whole screen and the line (${JSON.stringify(told.beats)})`);
    await page.waitForTimeout(500); // (the check runs a moment after a change)
    const checked = await page.locator('#peCheck').innerText();
    check(/844/.test(checked) && !/260/.test(checked), `${name}: the check looks at the whole screens (${checked.slice(0, 200)})`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `panorama-editor-${name}-full.png`), fullPage: true });

    // the opening: all its scenes listed in order; the fire opened from it, drawn by its own renderer, its layers not
    // offered; moved first, and the order sent with an export
    const OPENING = 'The Eternal Flame|Creation|The Golden Age|Stolen Power|The Awakening|The Age of Legends|Your Journey on Kelvressa|Your Journey on Kelvressa';
    const rows = (await page.locator('#peOpening .pe-op-name').allInnerTexts()).join('|');
    check(rows === `${OPENING}|De gouden draak|De eerste vuurstoot|Boven de brandende stad`, `${name}: the opening's eight scenes in order, the three left out after them (${rows})`);
    // how the opening comes into a scene: chosen here, exported with it (Creation: past the golden light)
    await page.locator('#peOpening .pe-op-name', { hasText: 'Creation' }).click();
    await page.waitForFunction(() => PanoramaEditor.key === 'creation' && PanoramaEditor.scene.title === 'Creation' && peEnter.value, null, { timeout: 10000 });
    const entered = await page.evaluate(() => [peEnter.value, [...peEnter.options].map(o => o.textContent).join('|')]);
    check(/wipes\/gold\.webp$/.test(entered[0]) && /Door zwart.*Overvloeien.*Langs gouden licht \(dekt het hele beeld\)/.test(entered[1]), `${name}: Creation is come into past the golden light, and the ways to choose from (${entered[0]}: ${entered[1]})`);
    await page.evaluate(() => { peEnter.value = 'fade'; peEnter.dispatchEvent(new Event('change')); });
    const faded = await page.evaluate(async () => (await PanoramaEditor.exported(false)).scene.enter);
    check(JSON.stringify(faded) === '{"fade":true}', `${name}: a cross-fade chosen and exported (${JSON.stringify(faded)})`);
    await page.evaluate(v => { peEnter.value = v; peEnter.dispatchEvent(new Event('change')); }, entered[0]);
    check(await page.evaluate(async () => (await PanoramaEditor.exported(false)).scene.enter.core.join()) === '145,1318', `${name}: and back past the golden light, its core kept`);
    await page.locator('#peOpening .pe-op-name', { hasText: 'vuurstoot' }).click();
    await page.waitForFunction(() => PanoramaEditor.key === 'fire', null, { timeout: 10000 });
    await page.waitForFunction(() => { const c = document.querySelector('#peWorld canvas.si-canvas'); return c && c.width > 0; }, null, { timeout: 15000 });
    check(await page.locator('#peLayersBox').isHidden() && await page.locator('#peDrawnNote').isVisible(), `${name}: a drawn scene shows no layers, says why`);
    await page.locator('#peOpening .pe-op', { hasText: 'Creation' }).getByRole('button', { name: 'Eerder' }).click();
    await page.waitForTimeout(200);
    const out2 = await page.evaluate(() => PanoramaEditor.exported(false));
    check(JSON.stringify(out2.opening.slice(0, 3)) === JSON.stringify(['creation', 'flame', 'golden']) && out2.opening.length === 8 && out2.scene.canvas === 'EmvoriStop02', `${name}: the order changed and exported (${JSON.stringify(out2.opening)})`);
    const told2 = await page.evaluate(() => storyOpening(['fire', 'dragon', 'city'], { idPrefix: 'x', stage: 1.5 }).script.stops.map(s => s.title).join('|'));
    check(told2 === 'De eerste vuurstoot|De gouden draak|Boven de brandende stad', `${name}: the game tells the scenes in that order (${told2})`);
    await page.locator('#peOpening .pe-op', { hasText: 'Creation' }).getByRole('button', { name: 'Later' }).click();
    await page.locator('#peOpening .pe-op-name', { hasText: 'De gouden draak' }).click();
    await page.waitForFunction(() => PanoramaEditor.key === 'dragon', null, { timeout: 10000 });

    // back to the version in the game
    await page.click('#peMenu');
    await page.click('[data-do="reset"]');
    check(await page.locator('#peAsk').isVisible(), `${name}: it asks first, in the page`);
    await page.click('#peAskYes');
    await page.waitForFunction(() => PanoramaEditor.scene.layers.length === 3, null, { timeout: 10000 });
    check(await page.evaluate(() => JSON.stringify(PanoramaEditor.scene) === JSON.stringify(STORY_SCENES.dragon)), `${name}: back to the game's version`);
    check(await page.locator('#peSend').isHidden(), `${name}: Naar Claude sturen only on claude.ai`);
    check(!errors.length, `${name}: no errors (${errors.join(' | ')})`);
    await context.close();
  }
  await browser.close();
  console.log(failed ? `${failed} failed, ${passed} passed` : `all ${passed} passed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
