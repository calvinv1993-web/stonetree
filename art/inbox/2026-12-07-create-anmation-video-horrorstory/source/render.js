// Renders the picture: timeline.js + page.js in headless Chromium, frame by frame, into ffmpeg (video only; audio.js
// makes the sound, mux joins them). Run: PREVIEW=1 node render.js out.mp4 | node render.js --stills dir 1.5,8,17
'use strict';
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const T = require('./timeline.js');
const font = (f) => fs.readFileSync(require.resolve(`@fontsource/${f}`)).toString('base64');
const html = `<!DOCTYPE html><html><head><style>
@font-face { font-family: Bangers; src: url(data:font/woff2;base64,${font('bangers/files/bangers-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: "Comic Neue"; font-weight: 700; src: url(data:font/woff2;base64,${font('comic-neue/files/comic-neue-latin-700-normal.woff2')}) format('woff2'); }
body { margin: 0; background: #000; }</style></head><body><canvas id="c"></canvas>
<script>globalThis.PREVIEW = ${process.env.PREVIEW === '1'};</script>
<script>${fs.readFileSync(path.join(__dirname, 'timeline.js'), 'utf8')}</script>
<script>${fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8')}</script></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent(html);
  await page.evaluate(async () => { await document.fonts.load('130px Bangers'); await document.fonts.load('700 38px "Comic Neue"'); });
  if (errors.length) throw new Error(errors.join('\n'));
  const jpeg = async (i) => Buffer.from((await page.evaluate((i) => grab(i), i)).split(',')[1], 'base64');
  if (process.argv[2] === '--stills') {
    const dir = process.argv[3];
    fs.mkdirSync(dir, { recursive: true });
    for (const s of process.argv[4].split(',')) fs.writeFileSync(path.join(dir, `still-${s}.jpg`), await jpeg(Math.round(Number(s) * T.fps)));
  } else {
    const out = process.argv[2];
    const n = Math.round(T.total * T.fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(T.fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const b = await jpeg(i);
      if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 60 === 0) process.stdout.write(`\r${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log(`\r${n}/${n} frames → ${out}`);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
