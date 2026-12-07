// The sound of The Vanishing at Flannan Isles, made in code from the timeline (timeline.js): the background of each
// scene (storm, wind, sea…), every sound effect at its cue, and a low music bed that ducks under the effects.
// Writes three stems and the mix (48 kHz stereo WAV) and cues.json (when each effect starts), for check.js.
// Run: PREVIEW=1 node audio.js outdir
'use strict';
const fs = require('fs'), path = require('path');
const T = require('./timeline.js');
const SR = 48000, N = Math.ceil(T.total * SR);
const out = process.argv[2] || '.';
fs.mkdirSync(out, { recursive: true });
const stem = () => [new Float32Array(N), new Float32Array(N)];
const amb = stem(), sfx = stem(), music = stem();

// a fixed random
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const white = () => rnd() * 2 - 1;
// simple filters, one state each
const lowpass = (fc) => { let y = 0; const a = 1 - Math.exp(-2 * Math.PI * fc / SR); return (x) => (y += a * (x - y)); };
const highpass = (fc) => { const lp = lowpass(fc); return (x) => x - lp(x); };
function bandpass(f, q) { // a resonant two-pole band-pass; f may change per sample
  let y1 = 0, y2 = 0, x1 = 0, x2 = 0;
  return (x, fc = f) => {
    const w = 2 * Math.PI * fc / SR, al = Math.sin(w) / (2 * q), cs = Math.cos(w), a0 = 1 + al;
    const y = (al * x - al * x2 - (-2 * cs) * y1 - (1 - al) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y; return y;
  };
}
const brown = () => { let b = 0; return () => (b = (b + white() * 0.02) * 0.998); };
// adds a mono sound at time t (s) into a stem, with a pan (-1 left … 1 right)
function put(st, t, samples, gain = 1, pan = 0) {
  const i0 = Math.round(t * SR), l = gain * Math.cos((pan + 1) * Math.PI / 4), r = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < samples.length && i0 + i < N; i++) { if (i0 + i < 0) continue; st[0][i0 + i] += samples[i] * l; st[1][i0 + i] += samples[i] * r; }
}
const len = (s) => new Float32Array(Math.round(s * SR));

// ---------- the effects (each a Float32Array that starts sounding at its first sample) ----------
const FX = {
  thunder() { // a crack, then a long rolling rumble
    const o = len(6), hp = highpass(900), lp = lowpass(180), lp2 = lowpass(70), br = brown();
    for (let i = 0; i < o.length; i++) {
      const t = i / SR;
      const crack = hp(white()) * Math.exp(-t * 9) * (t < 0.004 ? t / 0.004 : 1);
      const roll = (lp(white()) * 2.4 + lp2(br()) * 30) * Math.min(1, t / 0.08) * Math.exp(-t * 0.65) * (0.7 + 0.3 * Math.sin(t * 7 + Math.sin(t * 2.1) * 3));
      o[i] = crack * 0.9 + roll * 0.9;
    }
    return o;
  },
  creak() { // a door on a dry hinge: stick-slip clicks through a wooden resonance, sliding in pitch
    const o = len(2.6), bp1 = bandpass(700, 9), bp2 = bandpass(1500, 7);
    let phase = 0;
    for (let i = 0; i < o.length; i++) {
      const t = i / SR, rate = 38 + 26 * Math.sin(t * 2.3) + 18 * Math.sin(t * 7.1);
      phase += rate / SR;
      let x = 0; if (phase >= 1) { phase -= 1; x = 1; }
      const env = Math.min(1, t / 0.03) * (t > 2.2 ? Math.max(0, (2.6 - t) / 0.4) : 1);
      o[i] = (bp1(x, 600 + 200 * Math.sin(t * 1.7)) * 3 + bp2(x, 1300 + 400 * Math.sin(t * 2.9)) * 2) * env;
    }
    return o;
  },
  rumble() { // the sea drawing back before the wave: a low thud at once, then a deep growing roar
    const o = len(3.2), lp = lowpass(120), lp2 = lowpass(400), br = brown();
    for (let i = 0; i < o.length; i++) { const t = i / SR, env = (0.3 + 0.7 * Math.pow(Math.min(1, t / 2.8), 1.6)) * Math.min(1, t / 0.02); o[i] = (br() * 18 + lp(white()) * 1.5 + lp2(white()) * 0.4 * env) * env; }
    return o;
  },
  bigcrash() { // the wave hits: a slam, a wall of white water, and its tail
    const o = len(4.5), lp = lowpass(2500), lp2 = lowpass(90), br = brown();
    for (let i = 0; i < o.length; i++) {
      const t = i / SR;
      const slam = Math.sin(2 * Math.PI * (55 - 25 * t) * t) * Math.exp(-t * 3.5) * 1.1;
      const water = lp(white()) * Math.exp(-t * 0.9) * (0.9 + 0.1 * Math.sin(t * 40));
      o[i] = (slam + water * 1.2 + lp2(br()) * 20 * Math.exp(-t * 0.8)) * Math.min(1, t / 0.005);
    }
    return o;
  },
};

// ---------- the backgrounds ----------
function ambience(kind, a, b) {
  const i0 = Math.round(a * SR), i1 = Math.min(N, Math.round(b * SR)), fade = 0.25 * SR;
  const L = [lowpass(500), lowpass(500)], bp = [bandpass(400, 1.2), bandpass(450, 1.2)], surf = [lowpass(900), lowpass(900)], hp = [highpass(4000), highpass(4000)];
  for (let i = i0; i < i1; i++) {
    const t = i / SR, env = Math.min(1, (i - i0) / fade, (i1 - i) / fade);
    for (let c = 0; c < 2; c++) {
      const gust = 0.5 + 0.5 * Math.sin(t * 0.7 + c) * Math.sin(t * 0.23 + 1.3 * c);
      const wind = bp[c](white(), 300 + 500 * gust) * (0.25 + 0.5 * gust);
      const swell = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 5.5 + c * 0.6);
      const waves = surf[c](white()) * 0.5 * Math.pow(swell, 2) + L[c](white()) * 0.3;
      const rain = hp[c](white()) * 0.09;
      let x = 0;
      if (kind === 'storm') x = wind * 1.0 + waves * 0.9 + rain;
      else if (kind === 'wind') x = wind * 1.1 + waves * 0.25;
      else x = waves;
      amb[c][i] += x * 1.3 * env;
    }
  }
}

// ---------- the music: a low drone in D minor, swelling with the mood ----------
function musicBed() {
  const notes = { 0: [73.42, 110, 146.8], 1: [73.42, 87.31, 110], 2: [73.42, 77.78, 110], 3: [73.42, 77.78, 103.8] };
  const lp = [lowpass(700), lowpass(700)];
  for (let i = 0; i < N; i++) {
    const t = i / SR, s = T.scenes.find((x) => t >= x.start && t < x.start + x.dur) || T.scenes[T.scenes.length - 1];
    const ch = notes[s.mood], swell = 0.6 + 0.4 * Math.sin(t * 0.5);
    for (let c = 0; c < 2; c++) {
      let x = 0;
      ch.forEach((f, k) => { const det = 1 + (c ? 0.003 : -0.003) * (k + 1); x += Math.sin(2 * Math.PI * f * det * t) + 0.35 * Math.sin(4 * Math.PI * f * det * t + k); });
      // a slow, high, uneasy note above it
      x += 0.25 * Math.sin(2 * Math.PI * (s.mood >= 2 ? 311.1 : 293.7) * t) * (0.5 + 0.5 * Math.sin(t * 0.31));
      music[c][i] = lp[c](x) * 0.2 * swell * Math.min(1, t / 1.5, (T.total - t) / 1.5);
    }
  }
}

// ---------- put it together ----------
const cues = [], owns = [];
for (const s of T.scenes) {
  ambience(s.amb, s.start, s.start + s.dur);
  s.cues.forEach((c, k) => {
    const t = s.start + c.t, o = FX[c.sfx]();
    // every effect is brought to the same loudness (RMS of its first second) before its own gain, so a quiet synth can't hide
    let e = 0; const n1 = Math.min(o.length, SR); for (let i = 0; i < n1; i++) e += o[i] * o[i];
    const norm = 0.25 / Math.sqrt(e / n1); for (let i = 0; i < o.length; i++) o[i] *= norm;
    const own = stem(); owns.push(own); // each effect alone, written for check.js
    put(own, t, o, { thunder: 0.8, creak: 0.55, rumble: 0.6, bigcrash: 0.95 }[c.sfx] || 0.7, c.sfx === 'creak' ? 0.25 : 0);
    put(sfx, t, o, { thunder: 0.8, creak: 0.55, rumble: 0.6, bigcrash: 0.95 }[c.sfx] || 0.7, c.sfx === 'creak' ? 0.25 : 0);
    cues.push({ scene: s.id, sfx: c.sfx, t, dur: o.length / SR, word: c.word || '', file: `cue-${cues.length}.wav` });
  });
}
musicBed();
// the music ducks under every effect (10 dB, in 50 ms, back over 600 ms), so it never covers one
const duck = new Float32Array(N).fill(1);
for (const c of cues) {
  const a = Math.round(c.t * SR), b = Math.round((c.t + c.dur) * SR);
  for (let i = Math.max(0, a - 0.05 * SR); i < Math.min(N, b + 0.6 * SR); i++) {
    const g = i < a ? 1 - (1 - 0.32) * (i - (a - 0.05 * SR)) / (0.05 * SR) : i > b ? 0.32 + (1 - 0.32) * (i - b) / (0.6 * SR) : 0.32;
    duck[i] = Math.min(duck[i], g);
  }
}
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) music[c][i] *= duck[i];

function wav(file, st) {
  const b = Buffer.alloc(44 + N * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(st[c][i] * 32767))), 44 + i * 4 + c * 2);
  fs.writeFileSync(path.join(out, file), b);
}
// the mix, kept below full scale here (loudness is set by ffmpeg afterwards)
const mix = stem();
let peak = 0;
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { mix[c][i] = amb[c][i] + sfx[c][i] + music[c][i]; peak = Math.max(peak, Math.abs(mix[c][i])); }
const g = 0.5 / peak;
for (const st of [mix, amb, sfx, music, ...owns]) for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) st[c][i] *= g;
wav('mix.wav', mix); wav('sfx.wav', sfx); wav('music.wav', music); wav('amb.wav', amb); owns.forEach((st, k) => wav(`cue-${k}.wav`, st));
fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(cues, null, 1));
console.log(`${T.total} s, ${cues.length} effects → ${out}`);
