# Preview: EMVORI as one panorama, in three depths

Pictures of the route as the real game shows it, made with Playwright in headless Chromium on an iPhone 13 (390×844, touch).

- `route-iphone-390x844.jpg`: 16 moments of the intro playing by itself, from the first words to Choose Your Path: the seven parts while the camera travels, Sister Ama, the vocation choice.
- `walk-iphone-390x844.mp4`: the whole intro playing by itself, from the first sentence to Choose Your Path (80 s: 50.7 s of story to Sister Ama, then her words and the name). Mp4 files are gitignored, so this one is made locally.

Measured (the story playing by itself): Sister Ama 56.9 s after the story starts, the first words 6.2 s in.
`node tests/story-panorama.test.js` checks the route, its timing and the depths (no gap, no seam in sight); `python3 tests/emvori-depth.py --check` checks the depths every 12 units along the whole way.

Play it yourself: open `index.html?story&emvori` and make a new character (or run `node server/dev.js 8090 --test` and open `http://localhost:8090/?story&emvori`).

Not checked here: a real iPhone, or the game installed as a home-screen app. Every picture here comes from a headless browser.
