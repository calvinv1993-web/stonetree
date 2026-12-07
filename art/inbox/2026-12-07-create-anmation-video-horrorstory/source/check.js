// Checks the sound against the story's criteria ("the sound effects are perfect", made checkable):
//  1. every effect starts with what you see: its sound within 0.1 s of its cue, and a picture event at that same cue
//  2. loudness about −14 LUFS (YouTube), true peak at most −1 dBTP: nothing clips
//  3. the music never covers an effect: at every effect the effect is at least 6 dB louder than the music
// Run: PREVIEW=1 node check.js build build/preview.mp4
'use strict';
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const T = require('./timeline.js');
const [dir, video] = process.argv.slice(2);
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const read = (f) => { const b = fs.readFileSync(path.join(dir, f)); const n = (b.length - 44) / 4, o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = (b.readInt16LE(44 + i * 4) + b.readInt16LE(46 + i * 4)) / 65534; return o; };
const SR = 48000, sfx = read('sfx.wav'), music = read('music.wav');
const cues = JSON.parse(fs.readFileSync(path.join(dir, 'cues.json'), 'utf8'));
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, t1 * SR); i++) { s += a[i] * a[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const db = (x) => 20 * Math.log10(x + 1e-12);

for (const c of cues) {
  const s = T.scenes.find((x) => x.id === c.scene);
  const local = c.t - s.start;
  // 1a. the sound: the first sample above −30 dB of its own peak, around the cue
  // (measured on the effect's own track, written by audio.js, so an earlier effect still ringing can't hide its start)
  const own = read(c.file);
  let peak = 0; for (let i = Math.round((c.t) * SR); i < (c.t + Math.min(1.5, c.dur)) * SR; i++) peak = Math.max(peak, Math.abs(own[i]));
  let on = null; for (let i = Math.round((c.t - 0.3) * SR); i < (c.t + 0.5) * SR; i++) if (Math.abs(own[i]) > peak * 0.0316) { on = i / SR; break; }
  const off = on === null ? Infinity : on - c.t;
  check(Math.abs(off) <= 0.1, `${c.scene} · ${c.sfx}: sound starts ${(off * 1000).toFixed(0)} ms from its cue`);
  // 1b. the picture: a sound word, the flash of lightning, the door opening, the wave rising or hitting, at that cue
  const visual = c.word ? `the word ${c.word}` : c.sfx === 'thunder' ? 'the lightning' : s.open === local ? 'the door opening'
    : s.crash === local ? 'the wave hitting' : s.crash - 3 === local ? 'the wave rising' : null;
  check(!!visual, `${c.scene} · ${c.sfx}: seen at the same moment (${visual || 'nothing'})`);
  // 3. above the music
  const w = Math.min(1, c.dur);
  const gap = db(rms(own, c.t, c.t + w)) - db(rms(music, c.t, c.t + w));
  check(gap >= 6, `${c.scene} · ${c.sfx}: ${gap.toFixed(1)} dB above the music`);
}
// 2. the finished file's loudness and peaks
const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString();
const tail = e.slice(e.lastIndexOf('Summary:'));
const I = Number(tail.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP = Number(tail.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]);
check(Math.abs(I + 14) <= 1, `loudness ${I} LUFS (YouTube: −14)`);
check(TP <= -1, `true peak ${TP} dBTP: no clipping`);
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', video]).stdout.toString();
const p = JSON.parse(probe), v = p.streams.find((x) => x.codec_type === 'video');
check(v.width === 1920 && v.height === 1080 && v.r_frame_rate === '30/1' && Math.abs(p.format.duration - T.total) < 0.1,
  `${v.width}×${v.height}, ${v.r_frame_rate} fps, ${Number(p.format.duration).toFixed(2)} s`);
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
