// Joins picture and sound. The mix is compressed a little, raised to YouTube's loudness (−14 LUFS) and held under a
// ceiling by a limiter (true peak at most −1.5 dBTP); the gain is measured and corrected until it's right.
// Run: node mux.js build out.mp4
'use strict';
const { spawnSync, execFileSync } = require('child_process');
const path = require('path');
const [dir, out] = process.argv.slice(2);
const mix = path.join(dir, 'mix.wav');
const COMP = 'acompressor=threshold=-30dB:ratio=4:attack=4:release=350:makeup=4';
const chain = (gain) => `${COMP},volume=${gain.toFixed(2)}dB,alimiter=limit=0.6:attack=1:release=60:level=disabled`;
const measure = (af) => {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', mix, '-af', `${af},ebur128=peak=true`, '-f', 'null', '-']).stderr.toString();
  const tail = e.slice(e.lastIndexOf('Summary:'));
  return { I: Number(tail.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: Number(tail.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) };
};
let gain = 0, m;
for (let k = 0; k < 5; k++) { m = measure(chain(gain)); if (Math.abs(m.I + 14) < 0.2) break; gain += -14 - m.I; }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'picture.mp4'), '-i', mix,
  '-af', chain(gain), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
console.log(`${m.I} LUFS, true peak ${m.TP} dBTP (gain ${gain.toFixed(1)} dB) → ${out}`);
