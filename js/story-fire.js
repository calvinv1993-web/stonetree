// EMVORI stop 2, De eerste vuurstoot: the owner's renderer (docs/emvori/stop-02-fire/stop02.js), drawing the scene on a
// canvas of its own over the story's picture: the smoky sky, the fire flowing right to left behind the broken roof edge
// and the embers outside it, the attic, dust, slates and the embers inside, the front beam, and the reflected light. As
// delivered, with three changes for the game: the pictures by their own versions (options.url); the fire and the embers
// going on after the scene's 3.8 s for as long as it's shown (age not held at the scene's end: their frames loop, the
// camera and the slates stay where the scene ends); and the camera's step back no further than keeps the fire in view
// on a narrow screen (KEEP_IN_VIEW).
(function () {
  'use strict';

  const WIDTH = 2172;
  const HEIGHT = 724;
  const DURATION = 3.8;
  const IMPACT = 0.94;
  const FIRE_RIGHT = 2330;
  const FIRE_TOP = 153;
  const FIRE_WIDTH = 905;
  const FIRE_HEIGHT = 294;
  const FIRE_FPS = 24;
  const FIRE_LOOP = 72;
  const FRAMES_PER_SHEET = 24;
  const FIRE_FRAME_WIDTH = 448;
  const FIRE_FRAME_HEIGHT = 154;
  const KEEP_IN_VIEW = 2060; // (the game: how far right the view keeps reaching once the fire is there)
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (start, end, value) => {
    const t = clamp((value - start) / (end - start), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function noise(seed) {
    const random = Math.sin(seed * 78.233 + 4.129) * 43758.5453;
    return random - Math.floor(random);
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Cannot load ' + url));
      image.src = url;
    });
  }

  function slateTexture(index) {
    const tile = document.createElement('canvas');
    tile.width = 100;
    tile.height = 65;
    const c = tile.getContext('2d');
    const tip = 56 + noise(index * 3) * 27;
    const slope = 7 + noise(index + 591) * 11;
    const outline = new Path2D();
    outline.moveTo(6, 51);
    outline.lineTo(24, 21 + slope);
    outline.lineTo(tip, 6);
    outline.lineTo(93, 30);
    outline.lineTo(64, 54);
    outline.lineTo(38, 60);
    outline.closePath();

    const color = c.createLinearGradient(22, 14, 54, 57);
    color.addColorStop(0, '#586265');
    color.addColorStop(0.55, '#263d46');
    color.addColorStop(1, '#132630');
    c.fillStyle = color;
    c.fill(outline);
    c.save();
    c.clip(outline);
    for (let k = 0; k < 82; k++) {
      const x = noise(index * 131 + k * 3) * 100;
      const y = noise(index * 134 + k * 7) * 65;
      c.strokeStyle = k % 5 ? '#80939329' : '#09192163';
      c.lineWidth = 0.6 + noise(k + index) * 0.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 2 + noise(k * 13 + index) * 12, y - 2);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = '#122129';
    c.lineWidth = 1.5;
    c.stroke(outline);
    c.strokeStyle = '#9b7250';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(24, 21 + slope);
    c.lineTo(tip, 6);
    c.lineTo(93, 30);
    c.stroke();
    return tile;
  }

  function createDebris() {
    const sources = [
      { x: 1905, y: 354, size: 96, vx: -255, vy: -115, spin: -4.5, delay: 0.06 },
      { x: 1780, y: 302, size: 69, vx: -209, vy: -48, spin: 3.65, delay: 0.11 },
      { x: 2005, y: 374, size: 70, vx: -337, vy: -84, spin: 5.2, delay: 0.13 }
    ];
    for (let i = 0; i < 13; i++) {
      sources.push({ x: mix(1690, 2145, noise(i + 8)), y: mix(255, 397, noise(i + 19)),
        size: mix(9, 41, noise(i + 22)), vx: mix(-370, -120, noise(i + 27)),
        vy: mix(-135, 35, noise(i + 43)), spin: mix(-9, 9, noise(i + 67)),
        delay: mix(0.03, 0.31, noise(i + 710)) });
    }
    return sources.map((shard, index) => ({ ...shard, image: slateTexture(index), phase: noise(index + 520) * 5 }));
  }

  function drawFire(c, sheets, age, farShift) {
    if (age <= 0) return;
    const advance = ease(0, 0.37, age);
    const frame = Math.floor(age * FIRE_FPS) % FIRE_LOOP;
    const local = frame % FRAMES_PER_SHEET;
    const image = sheets[Math.floor(frame / FRAMES_PER_SHEET)];
    const width = FIRE_WIDTH * advance;
    c.save();
    c.globalAlpha = ease(0, 0.12, age);
    c.drawImage(image, (local % 4) * FIRE_FRAME_WIDTH, Math.floor(local / 4) * FIRE_FRAME_HEIGHT,
      FIRE_FRAME_WIDTH, FIRE_FRAME_HEIGHT, FIRE_RIGHT - width + farShift, FIRE_TOP, width, FIRE_HEIGHT);
    c.restore();
  }

  function drawEmbers(c, age, cameraX, foreground) {
    if (age <= 0) return;
    const rate = 43;
    const latest = Math.floor(age * rate);
    const earliest = Math.max(0, latest - 84);
    c.save();
    for (let id = earliest; id <= latest; id++) {
      const inFront = noise(id * 19 + 21) > 0.72;
      if (inFront !== foreground) continue;
      const born = (id + noise(id + 18) * 0.8) / rate;
      const dt = age - born;
      const life = mix(0.39, 1.65, noise(id * 8 + 4));
      if (dt <= 0 || dt >= life) continue;
      const drag = mix(0.95, 2.4, noise(id * 7 + 10));
      const velocity = mix(230, 590, noise(id * 9 + 12));
      const slow = Math.exp(-dt * drag);
      const drift = velocity * (1 - slow) / drag;
      const phase = noise(id * 3 + 73) * 6.28;
      const wave = Math.sin(dt * 7 + phase) - Math.sin(phase);
      const emitX = mix(inFront ? 1770 : 1920, inFront ? 2100 : 2270, noise(id * 2 + 5));
      const emitY = mix(238, 354, noise(id * 4 + 8));
      const x = emitX - drift + wave * 12 - (inFront ? cameraX : cameraX * 0.9);
      const lift = mix(24, 123, noise(id * 13 + 19));
      const y = emitY - lift * dt + wave * (8 + dt * 13);
      const alpha = ease(0, 0.04, dt) * (1 - ease(life * 0.52, life, dt));
      const twinkle = 0.65 + 0.35 * Math.sin(phase + dt * mix(11, 33, noise(id + 193))) ** 2;
      const radius = mix(0.65, 2.05, noise(id * 5 + 44));
      const intensity = alpha * twinkle * (inFront ? 0.82 : 0.63);
      c.globalAlpha = intensity;
      c.fillStyle = dt < life * 0.40 ? '#ffcc84' : '#f07731';
      c.beginPath();
      c.ellipse(x, y, radius + velocity * slow * 0.003, radius, -0.07, 0, Math.PI * 2);
      c.fill();
      if (radius > 1.55 && dt < 0.38) {
        c.globalAlpha = intensity * 0.26;
        c.fillStyle = '#e86d2b';
        c.beginPath();
        c.ellipse(x, y, radius * 2.8, radius * 2.1, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  function drawDust(c, age, offset) {
    if (age <= 0.03 || age >= 2.7) return;
    c.save();
    for (let i = 0; i < 9; i++) {
      const t = age - i * 0.047;
      if (t <= 0) continue;
      const x = 1865 + noise(i + 256) * 250 - t * (105 + 91 * noise(i + 33)) - offset;
      const y = 332 + noise(i + 444) * 65 - t * (9 + noise(i + 53) * 37);
      const r = 17 + 35 * t + noise(i + 77) * 12;
      const alpha = (1 - ease(0.4, 2.4, t)) * ease(0.02, 0.18, t) * 0.15;
      const cloud = c.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, 'rgba(126,107,94,' + alpha.toFixed(5) + ')');
      cloud.addColorStop(1, 'rgba(56,53,54,0)');
      c.fillStyle = cloud;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.restore();
  }

  function drawDebris(c, debris, age, offset) {
    if (age <= 0) return;
    for (const shard of debris) {
      const t = age - shard.delay;
      if (t <= 0) continue;
      const x = shard.x + shard.vx * t - offset;
      const y = shard.y + shard.vy * t + 350 * t * t;
      if (y > HEIGHT + shard.size) continue;
      const face = Math.cos(shard.phase + t * 9);
      const height = shard.size * 0.62;
      c.save();
      c.translate(x, y);
      c.rotate(shard.phase * 0.25 + shard.spin * t);
      c.scale(1, Math.max(0.17, Math.abs(face)));
      c.globalAlpha = ease(0, 0.055, t);
      c.drawImage(shard.image, -shard.size / 2, -height / 2, shard.size, height);
      c.restore();
    }
  }

  async function mount(canvas, options = {}) {
    const base = options.assetBase || './assets/';
    const assetNames = ['far.png', 'mid.png', 'near.png', 'fire-flow-0.webp', 'fire-flow-1.webp', 'fire-flow-2.webp'];
    const url = options.url || (name => new URL(base + name, document.baseURI).href); // (the game: each picture by its own version)
    const [far, mid, near, ...fire] = await Promise.all(assetNames.map(name => loadImage(url(name))));
    const debris = createDebris();
    const c = canvas.getContext('2d', { alpha: false });
    let viewWidth = WIDTH;
    let scale = 1;
    let xInset = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      scale = canvas.height / HEIGHT;
      viewWidth = Math.min(WIDTH, canvas.width / scale);
      xInset = Math.max(0, (canvas.width - viewWidth * scale) / 2);
    }

    function cameraLimit() { return Math.max(0, WIDTH - viewWidth); }
    function previewCamera(seconds) {
      // (the game: in its step back the camera keeps the fire's heart in view, up to x 2060 of the scene, as a narrow
      // screen would otherwise lose it; a wide one steps back as the preview does)
      const max = cameraLimit(), back = Math.max(max * (1 - 0.26 * ease(1.8, 3.8, seconds)), Math.min(max, KEEP_IN_VIEW - viewWidth));
      return ease(0, 1.45, seconds) * back;
    }

    function renderAt(seconds, cameraX = previewCamera(seconds)) {
      const t = clamp(seconds, 0, DURATION);
      const max = cameraLimit();
      const x = clamp(cameraX, 0, max);
      const age = Math.max(0, seconds) - IMPACT; // (the fire and embers go on past the scene's end, until the story moves on)
      const farShift = -0.9 * x;

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#111c23';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.save();
      c.setTransform(scale, 0, 0, scale, xInset, 0);
      c.beginPath();
      c.rect(0, 0, viewWidth, HEIGHT);
      c.clip();
      c.imageSmoothingQuality = 'high';
      c.drawImage(far, -200 + farShift, 0);
      drawFire(c, fire, age, farShift);
      drawEmbers(c, age, x, false);
      c.drawImage(mid, -x, 0);
      drawDust(c, age, x);
      drawDebris(c, debris, age, x);
      drawEmbers(c, age, x, true);
      c.drawImage(near, -1.1 * x, 0);

      if (age > 0) {
        const kick = ease(0, 0.17, age) * (0.50 + 0.32 * (1 - ease(0.35, 1.6, age)) + 0.12 * Math.sin(age * 19));
        if (kick > 0) {
          const light = c.createRadialGradient(1990 - x, 314, 35, 1980 - x, 331, 660);
          light.addColorStop(0, 'rgba(248,117,43,' + (0.16 * kick).toFixed(5) + ')');
          light.addColorStop(0.35, 'rgba(198,107,53,' + (0.09 * kick).toFixed(5) + ')');
          light.addColorStop(1, 'rgba(146,68,31,0)');
          c.globalCompositeOperation = 'screen';
          c.fillStyle = light;
          c.fillRect(0, 0, viewWidth, HEIGHT);
        }
      }
      c.restore();
      return { t, cameraX: x };
    }

    resize();
    renderAt(0);
    return { resize, renderAt, cameraLimit, duration: DURATION, impactTime: IMPACT };
  }

  window.EmvoriStop02 = { mount, pictures: 'ui/story/emvori/stop02/', still: 1.43 }; // (where the game keeps its pictures)
})();
