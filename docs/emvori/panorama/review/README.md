# Preview: EMVORI as one panorama

Pictures of the route as the real game shows it, made with Playwright in headless Chromium.

- `route-iphone-390x844.jpg`: 16 moments along the route on an iPhone-sized screen (390×844, touch). Each one is a stop or a second page. Stop 6 is shown twice, with Dazek and Borzun and then with Esku and Kesru.
- `route-desktop-1440x900.jpg`: the same moments on a computer (1440×900), showing the middle of the screen.
- `walk-iphone-390x844.mp4`: the whole way through on a phone, Continue after Continue, as far as Sister Ama. Mp4 files are gitignored, so this one is made locally:
  `node tests/story-panorama.test.js` checks the same route, and the picture comes from playing `index.html?story&emvori` yourself.

Play it yourself: open `index.html?story&emvori` and make a new character (or run `node server/dev.js 8090 --test` and open `http://localhost:8090/?story&emvori`).

Not checked here: a real iPhone, or the game installed as a home-screen app. Every picture here comes from a headless browser.
