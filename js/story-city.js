// EMVORI stop 3, Boven de brandende stad: the owner's renderer (docs/emvori/stop-03-city/stop03.js), drawing the scene
// on a canvas of its own over the story's picture: the burning city seen from above at an angle, sliding under the
// golden dragon (the camera's 1908 x 636 view of it going from (44, 84) to (226, 16) over 6.4 s), the fires' glow, the
// dragon's shadow gliding over the square, the smoke drifting under his wings, and the dragon himself, his wings beating
// and banking a little, almost in one place. As delivered, with two changes for the game, each marked: the pictures by
// their own versions (options.url); the wings, smoke and flicker going on after 6.4 s for as long as it's shown (the
// camera's way held); and the composition filling a canvas narrower than 3:1 (the story's stage is 1.5:1), its height
// whole, the view going across it from its left (the dragon) to its right (the square and its fires) over the 6.4 s.
// Its still moment (reduced motion) is the preview's: 3.2 s.
(function () {
  'use strict';

  const WIDTH = 1440;
  const HEIGHT = 480;
  const VIEW_WIDTH = 1908;
  const VIEW_HEIGHT = 636;
  const SCALE = WIDTH / VIEW_WIDTH;
  const DURATION = 6.4;
  const TAU = Math.PI * 2;
  const DRAGON_WIDTH = 863;
  const DRAGON_HEIGHT = 448;
  const SMOKE_RECTS = [[63, 41, 618, 615], [765, 42, 642, 605], [1525, 39, 606, 599]];
  const SMOKE_SOURCES = [
    { sprite: 0, x: 300, y: 294, size: 1.30, delay: 1.2 },
    { sprite: 2, x: 1160, y: 564, size: 1.42, delay: 0.3 },
    { sprite: 1, x: 1780, y: 512, size: 1.20, delay: 2.4 },
    { sprite: 0, x: 1625, y: 92, size: 0.94, delay: 2.2 },
    { sprite: 2, x: 1970, y: 166, size: 0.82, delay: 0.4 },
    { sprite: 1, x: 1550, y: 612, size: 1.48, delay: 4.0 }
  ];

  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const ease = (start, end, value) => {
    const t = clamp((value - start) / (end - start), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Kan beeldbestand niet laden: ' + url));
      image.src = url;
    });
  }

  function drawSmoke(c, sprite, cameraX, cameraY, t) {
    SMOKE_SOURCES.forEach((source, index) => {
      const u = (t + source.delay) % 7.1;
      const x = source.x - u * (18 + 4 * (index % 3)) + 14 * Math.sin(u * 0.75 + index);
      const y = source.y - u * (9 + 2 * (index % 3)) + 10 * Math.cos(u * 0.81 + index);
      const shape = TAU * (Math.round((u * 0.71 + index) * 20) % 20) / 20;
      const size = source.size * (0.88 + 0.06 * u);
      const width = 310 * (1 + 0.07 * Math.sin(shape)) * size;
      const height = 142 * (1 + 0.09 * Math.cos(shape)) * size;
      const turn = 10 * Math.sin(u * 0.63 + index) - 5;
      const opacity = (index === 1 || index === 5 ? 0.54 : 0.46)
        * ease(0, 0.95, u) * (1 - ease(5.1, 7.1, u));
      c.save();
      c.globalAlpha = opacity;
      c.translate((x - cameraX * 1.09) * SCALE, (y - cameraY * 1.09) * SCALE);
      c.rotate(-turn * Math.PI / 180);
      c.drawImage(sprite, ...SMOKE_RECTS[source.sprite], -width / 2, -height / 2, width, height);
      c.restore();
    });
  }

  function drawDragon(c, atlases, t, progress) {
    const frame = Math.round((t / 2.95 + 0.04) * 40) % 40;
    const local = frame % 10;
    const turn = -1.85 * Math.sin(t * 0.84) - 0.58 * Math.sin(t * 1.95);
    const x = 52 + 67 * progress + 6 * Math.sin(t * 1.9);
    const y = 26 - 12 * progress + 8 * Math.sin(t * TAU / 2.95);
    c.save();
    c.translate(x + DRAGON_WIDTH / 2, y + DRAGON_HEIGHT / 2);
    c.rotate(-turn * Math.PI / 180);
    c.drawImage(atlases[Math.floor(frame / 10)], (local % 4) * DRAGON_WIDTH,
      Math.floor(local / 4) * DRAGON_HEIGHT, DRAGON_WIDTH, DRAGON_HEIGHT,
      -DRAGON_WIDTH / 2, -DRAGON_HEIGHT / 2, DRAGON_WIDTH, DRAGON_HEIGHT);
    c.restore();
  }

  async function mount(canvas, options = {}) {
    const directory = new URL(options.assetBase || './assets/', document.baseURI);
    if (!directory.pathname.endsWith('/')) directory.pathname += '/';
    const url = options.url || (name => new URL(name, directory).href); // (game: the pictures by their own versions)
    const names = ['far.png', 'mid.png', 'shadow.png', 'fire-glow.webp',
      'dragon-flight-0.webp', 'dragon-flight-1.webp', 'dragon-flight-2.webp', 'dragon-flight-3.webp'];
    const [city, smoke, shadow, glow, ...dragon] = await Promise.all(names.map(name =>
      loadImage(url(name))));
    const c = canvas.getContext('2d', { alpha: false });
    let scale = 1;
    let insetX = 0;
    let insetY = 0;

    function resize() {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      // (game: the composition fills the canvas, its height whole; renderAt moves across what's left over)
      scale = Math.max(canvas.width / WIDTH, canvas.height / HEIGHT);
      insetX = 0;
      insetY = (canvas.height - HEIGHT * scale) / 2;
    }

    function renderAt(seconds) {
      // (game: the camera's way held at the scene's end, the dragon's wings, the smoke and the fire's flicker going on
      // for as long as it's shown)
      const t = Math.max(0, seconds);
      const progress = clamp(t, 0, DURATION) / DURATION;
      const cameraX = 44 + 182 * progress;
      const cameraY = 84 - 68 * progress;
      const across = 0.5 - 0.5 * Math.cos(Math.PI * progress); // (game: from the composition's left to its right, easing in and out)
      insetX = Math.min(0, canvas.width - WIDTH * scale) * across;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = '#111a22';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.save();
      c.setTransform(scale, 0, 0, scale, insetX, insetY);
      c.beginPath();
      c.rect(0, 0, WIDTH, HEIGHT);
      c.clip();
      c.imageSmoothingQuality = 'high';
      c.drawImage(city, cameraX, cameraY, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, WIDTH, HEIGHT);

      c.save();
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = 0.11 + 0.07 * Math.sin(t * 12) + 0.03 * Math.sin(t * 19.7);
      c.drawImage(glow, cameraX / 2, cameraY / 2, VIEW_WIDTH / 2, VIEW_HEIGHT / 2, 0, 0, WIDTH, HEIGHT);
      c.restore();

      c.drawImage(shadow, (1320 + 208 * progress - cameraX) * SCALE,
        (304 - 47 * progress - cameraY) * SCALE);
      drawSmoke(c, smoke, cameraX, cameraY, t);
      drawDragon(c, dragon, t, progress);
      c.restore();
      return { t: clamp(t, 0, DURATION), cameraX, cameraY };
    }

    resize();
    renderAt(0);
    return { resize, renderAt, duration: DURATION };
  }

  window.EmvoriStop03 = { mount, pictures: 'ui/story/emvori/stop03/', still: 3.2 };
})();
