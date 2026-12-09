// Marks a finding's spot on a screenshot: red boxes, numbered. node marks.cjs <shots dir> <out dir>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const SHOTS = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
// id: [source, scale, [[x, y, w, h], …]] (x, y, w, h in the page's own pixels)
const F = {
  'b1-projects-phone': ['projects-390-light.png', 1, [[40, 150, 330, 225], [40, 382, 330, 215]]],
  'w1-story-status': ['story-decision-390-light.png', 1, [[12, 180, 366, 50], [12, 248, 140, 26], [12, 282, 366, 60]]],
  'w1-chain-status': ['chain-390-light.png', 1, [[22, 166, 348, 110]]],
  'w2-menu-hidden': ['menu-390-light.png', 1, [[88, 730, 292, 104]]],
  'w3-logged-out-header': ['login-390-light.png', 1, [[240, 6, 144, 44]]],
  'w3-join-header': ['join-390-light.png', 1, [[240, 6, 144, 44], [31, 125, 320, 22]]],
  'w4-keys-text': ['keys-320-dark.png', 1, [[46, 358, 232, 42]]],
  'w5-viewer-label': ['viewer-account-390-light.png', 1, [[25, 416, 150, 26]]],
  'w6-notify-switches': ['notify-390-light.png', 1, [[300, 242, 52, 22], [300, 336, 52, 300]]],
  'w7-title-cut': ['board-1280-light.png', 1, [[58, 222, 142, 96]]],
  'w8-chain-cut': ['list-390-light.png', 1, [[12, 76, 320, 44]]],
  'u1-details-actions': ['story-details-390-dark.png', 1, [[44, 666, 302, 98], [44, 418, 262, 50], [248, 616, 98, 42]]],
  'u2-close-ring': ['projects-390-light.png', 1, [[302, 36, 52, 52]]],
  'u2-close-plain': ['people-edit-390-light.png', 1, [[310, 44, 36, 36]]],
  'u3-filter-sheet': ['filter-390-light.png', 1, [[30, 645, 275, 30], [30, 700, 205, 30], [30, 755, 215, 30], [44, 778, 302, 56]]],
  'u4-features': ['features-390-light.png', 1, [[52, 305, 140, 52], [40, 168, 150, 22]]],
  'u5-people-buttons': ['people-edit-390-light.png', 1, [[50, 766, 178, 50]]],
  'u6-computer-header': ['list-1280-light.png', 1, [[8, 4, 300, 52], [100, 72, 6, 440]]],
  'u7-new-story-over-cards': ['list-1280-light.png', 1, [[488, 732, 304, 58]]],
  'u8-owner-face': ['list-390-light.png', 1, [[234, 460, 44, 34], [234, 582, 44, 34], [286, 704, 44, 34]]],
  'u9-lane-strip': ['story-draft-320-light.png', 1, [[256, 140, 64, 30]]],
  'u10-board-height': ['board-1280-light.png', 1, [[12, 340, 1256, 320]]],
  'u11-board-meta': ['board-1280-light.png', 1, [[30, 456, 200, 40]]],
  'u13-new-story': ['new-story-390-light.png', 1, [[196, 86, 156, 46], [198, 460, 152, 46], [40, 218, 312, 48]]],
  'u15-at-all': ['long-comment-320-light.png', 2, [[30, 485, 60, 40]]],
  'u16-remove-claude': ['ai-settings-390-light.png', 1, [[258, 212, 78, 36], [258, 286, 78, 36]]],
};
(async () => {
  const b = await chromium.launch();
  for (const [id, [src, scale, boxes]] of Object.entries(F)) {
    const file = path.join(SHOTS, src);
    const { width, height } = await (async () => { const p = await b.newPage(); await p.goto('file://' + file); const r = await p.evaluate(() => [document.images[0].naturalWidth, document.images[0].naturalHeight]); await p.close(); return { width: r[0], height: r[1] }; })();
    const p = await b.newPage({ viewport: { width: Math.round(width / scale), height: Math.round(height / scale) }, deviceScaleFactor: scale });
    const html = `<body style="margin:0"><img src="file://${file}" style="width:${width / scale}px;display:block">${boxes.map(([x, y, w, h], i) =>
      `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:3px solid #e11;border-radius:6px;box-sizing:border-box"><span style="position:absolute;left:-3px;top:-18px;background:#e11;color:#fff;font:700 12px/16px system-ui;padding:0 5px;border-radius:4px">${i + 1}</span></div>`).join('')}</body>`;
    fs.writeFileSync(path.join(OUT, `${id}.html`), html);
    await p.goto('file://' + path.join(OUT, `${id}.html`));
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(OUT, `${id}.png`) });
    fs.rmSync(path.join(OUT, `${id}.html`));
    await p.close();
  }
  await b.close();
  console.log(Object.keys(F).length, 'marked');
})();
