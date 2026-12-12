# Working on EMVORI: The Age of Legends

The game is EMVORI: The Age of Legends. It was called Tilequest, then Lickii Adventures, then SORTIA: The Broken Seal; the first name stays in what it stores and sends (`tilequest.*` browser storage, the `tilequest-map-*` map format, the `X-Tilequest` header, the package name), so saves, settings and maps keep working. Everything a player sees says EMVORI (its logo, the wordmark with "The Age of Legends" under it, is `sprites/ui/loading/logo.png`, from the masters in `art/inbox/2026-12-06-emvori-logo/v2/` on `art/chatgpt`; the old brand kit's notes and the vocation screen's reference are in `docs/sortia/`).

This is a guide for AI agents (and developers) who continue the project: how the code works, the rules that keep it working, and how to check a change. `README.md` is the player-facing reference (features, controls, rules of play). `HANDOVER.md` covers setup.

## Atelier story workflow

For Story Requests or dispatch on the `art/chatgpt` branch, read [Atelier story intake and dispatch](art/handover/story-intake.md) first, including when resuming a session. This scoped note governs who writes and who hands out stories; it does not change the game or release rules below.

## What it is

- A 2D tile RPG in the style of Tibia: floors, a starter island, vocations, parties, guilds, PvP with skulls, houses, a forge and a main story.
- Plain HTML5 canvas and JavaScript. There's no build step, no framework and no runtime dependencies. Node is only needed for the server and the tests.
- It's played two ways:
  - **Alone**, by opening `index.html` in a browser. The save lives in `localStorage`.
  - **Together**, through `server/server.js`: one shared world on a LAN that browsers and phones connect to.
- Everything in it is original: names, art (all sprites are drawn in code), dialogue and story. Homages to Tibia are fine, but don't copy its names, quotes or art.

## Commands

| What | Command |
|---|---|
| Play alone | open `index.html` |
| Server | `node server/server.js [port=8080] [--test]` |
| Dev server: restarts on changes, pages reload themselves | `node server/dev.js 8090 --test` |
| Unit tests (about 10 seconds: the world is built once and copied for each test) | `node tests/unit.test.js` |
| Tests kept for later (the old world's rules and content, which wait for the mainland or a test area; they fail for now) | `node tests/later.test.js` |
| The whole starter story, from a new character to the oracle, in seven scenarios (straight, guide skipped, saved and loaded after every step, dying after every step, everything tried too early, the guide started again half way, two friends on one server) | `node tests/story.test.js [scenario]`; part of `npm test` |
| Playthrough: a bot plays Oakvale from level 1 to 10 on the real world, careful or lazy | `node tests/playthrough.js [seed] [hours] [lazy]` |
| Soak test: random play on the real logic | `node tests/sim.test.js [minutes=30] [runs=4] [seed=1]`; `npm test` runs unit + sim |
| Online test (spawns its own server) | `node tests/online.test.js` |
| Browser soak test | `node tests/browser.test.js [seconds] [seed]` |
| Screenshot of the real page | `node tests/screenshot.js out.png [x y z] [--hour 22] [--mobile] [--view] [--eval "js"]` |
| Balance along the Oakvale route: fights with the real combat code | `node tests/balance.js [name]` |
| The Hawk's balance: their fights along the Oakvale route with the skill tree (or `--plain`), in attacks a monster takes (aim: 4 to 6), time, health and potions | `node tests/hawk-balance.js [name] [--plain]` |
| Performance test: a fixed route measured as the game runs (work per frame, fps, stalls, memory, ground chunks), in headless Chromium as an iPhone; also in the game itself (Menu, Game: Performance test), for a real phone. See `docs/perf/README.md`, results per phase in `docs/perf/results.md` | `node tests/bench.js <out.json> [--runs 3] [--cpu 4]`, then `node tests/bench-compare.js <baseline runs...> -- <new runs...>` |
| Pace: how long the Oakvale route takes to level 10, played with the real combat code (aim: about 150 minutes) | `node tests/pace.js [seed]` |
| World validator: size, coast, floor changes, reachability | `node tests/world.test.js [--verbose]` |
| Editor in a real browser, desktop and phone | `node tests/editor.test.js [screenshot-folder]` |
| Top-down picture of one floor | `node tests/world-map.js out.png [z] [--grid]` |
| Each picture's own version, after adding or changing pictures in `sprites/` (the unit tests fail until it's run) | `node tests/sprite-versions.js` |
| Put a character sheet made outside the game (ChatGPT) in `sprites/`: cleaned of stray specks, Sister Ama's height and feet line (size: 1 a grown-up, about 0.75 a child or a goblin, more for a tall hat: Hobb 1.12), a repeated step mirrored; colours and edges as painted | `python3 tests/install-sheet.py <picture.png> sprites/npc-<id>.png [size]`; the player: `python3 tests/install-sheet.py <sheet.png> sprites/player-sheet.png --mask <its parts map.png> sprites/player-mask.png` (a map of the same size painted over it: red hair, blue shirt, green trousers, yellow boots) |
| A strike's pictures (the player's sweeping blow with a weapon, wind-up, middle, follow-through: a ChatGPT sheet) into `sprites/`, with cells twice as wide for the weapon, and a parts map worked out from its colours | `python3 tests/install-attack-sheet.py <picture.png> sprites/player-attack-spear.png`, then `python3 tests/attack-mask.py sprites/player-attack-spear.png sprites/player-attack-spear-mask.png` |
| Complete a player sheet's parts map after installing it (the shirt's embroidery to the shirt, the leather to Secondary, stray red dropped), so every outfit colour has something to colour | `python3 tests/mask-parts.py sprites/player-sheet.png sprites/player-mask.png` (and the female sheet and mask) |
| Bake the ground's borders ahead of time (after changing how they're drawn, the ground textures, or the world's grounds) | `node tests/bake-ground.js` |
| Phone action buttons: their gestures, and their mana, cooldowns and pictures | `node tests/mobile-slots.test.cjs`, `node tests/action-slots.test.cjs` |
| The phone's smart button: what a press does, in the real world | `node tests/smart-button.test.js` |
| The phone's interface on three iPhone sizes: every control in reach, each gesture doing one thing (needs Playwright) | `node tests/mobile-ui.test.js [screenshot-folder]` |
| The phone's interface driving the game: walking, floors, talk, loot, spells, potions, the drawer, map, chat, turning (needs Playwright) | `node tests/mobile-regression.test.js` |
| A new character's welcome, start to finish, on 320/375/390/430 px, a tablet and a computer: the gate (loading, Create account), the opening's three stops (the golden dragon, the fire, the burning city), the path, then the game and its outfit window (nothing twice) and a reload (needs Playwright) | `node tests/onboarding.test.js [screenshot-folder]` |
| The opening (EMVORI) in a real browser: the golden dragon's three planes, the fire and the burning city on four screens (no bare spot anywhere the camera goes), stop 1 through black to stop 2, the fire burning on after its impact, Continue, back, swipe and Skip, reduced motion, played by itself on to the path, no old panorama picture fetched (needs Playwright) | `node tests/story-panorama.test.js` |
| The panorama editor: the opening's scenes and their order; a scene's layers (depth, place, size, pictures), camera, format and words changed and played at a phone's or a computer's size (the fire and the city by their own renderers), checked for bare spots and edges, exported (open `panorama.html`, offline or on the server); the export put in the game | `node tests/install-scene.js scene-<key>.json [more.json ...] [--dry]`; the editor in a browser: `node tests/panorama-editor.test.js [screenshot-folder]` |
| Stylesheets: pictures and computed styles of ~60 interface states (desktop, phones, editors), to compare before and after a CSS change | `node tests/ui-snapshots.js <folder> [--compare <reference folder>]` |
| Syntax check | `node --check js/<file>.js` |

- **Node 22 or newer**: the online test uses the built-in `WebSocket`.
- **It runs on Windows, macOS and Linux**, and so must every change:
  - build paths with `path.join`, and file URLs with `url.pathToFileURL`
  - no shell-specific commands in the scripts
  - stop the server through its `'stop'` IPC message, not a signal: on Windows a kill can't be caught, so the server couldn't save first. `dev.js` and the online test already do this.
  - the project's owner plays on Windows
- **Browser tests and screenshots** need `npm install` and `npx playwright install chromium`, or point `PLAYWRIGHT_CORE` at an existing playwright-core. They serve the pages over a tiny local http server (`tests/serve.js`): over `file://` the custom PNG sprites make canvases unreadable.
- **`--test` mode**: new characters start at level 20 in Valoria with gear, unless they pick "Start fresh on Brightwater Isle" at login.

## How the code is put together

### One game logic, three hosts

The **logic files** have no DOM code:
`defs, items, creatures, npcs, data, map, world-kestrel, default-map, game-core, game-combat, game-npc, game-social, game-forge, game-guide, game-paths, game-tales, game-gates, game-siege, game-update`.

The same files run in three places:
- **Browser**: `index.html` loads them as plain `<script>` tags, which share one global scope. After them come the browser-only files: `sprites, render, sound, fx, story-panorama, story-scenes, story-intro, story-fire, game-ui, net, game, touch`.
- **Server**: `server/server.js` loads them into one `vm` sandbox and calls `updateWorld()` every 50 ms.
- **Tests**: `tests/harness.js` loads them into a `vm` sandbox, with `Math.random` seeded.

> **The list of logic files is kept in four places.** Change all four together, in load order (definitions before anything that uses them at top level):
> `index.html` script tags · the load loop in `server/server.js` · the `LOGIC` regex in `server/dev.js` · `LOGIC_FILES` in `tests/harness.js`.

### The acting player

- All logic is written from the point of view of the global `player`.
  - Offline, that is you.
  - On the server, `asPlayer(p, fn)` (in `game-core.js`) swaps `player` for the duration of `fn`.
- `log()`, `logDialog()`, `playerEvent()` and `uiDirty()` all go to the current `player`.
- To affect others, loop over them: `for (const p of players) asPlayer(p, () => ...)`. `startRaid` and `taleTell` do this.
- Things others should see or hear go through **effects**, which are broadcast to nearby viewers: `addSound`, `addBurst`, `addSparkle`, `addSpeech`.

### Actions: the only way in

- `Actions` in `game-update.js` holds every player input, each taking plain-data arguments: ids, coordinates, item refs such as `{ root: 'bag', path: [...] }`.
- Online, `net.js` replaces each Action with a stub that sends `{ t: 'act', a: name, args }`. The server runs it as that player if `name` is in `Object.keys(G.Actions)`.
  - So a new Action works online automatically.
  - Never pass objects or creatures to an Action; pass ids.
- The UI (`game-ui.js`, `game.js`, `touch.js`) changes game state only through `Actions`. It may *read* state and call pure helpers, such as `guideTarget`, `partyView` and `itemInfo`.

### What a browser gets online (`server/server.js`)

Twenty times a second, `snapshot()` sends each connection:
- **`you`**:
  - the fields in `ALWAYS`, on every tick
  - the fields in `SOMETIMES` (equipment, quests and so on), when `p.dirty` (set by `uiDirty()`) or on every 20th tick
  - a few views computed per player (`partyView`, `guildInfo` and so on)
- **What's nearby**: other players (their own field list: add to it if others must see something new), monsters, walking NPCs, piles, fields and new effects
- **Changes**: changed tiles, queued log lines (`outbox`) and `events`

The client copies every key of `you` onto its local `player` (`net.js` `apply`).

> **A new player field the browser must see:**
> 1. a default in `newPlayer` (`game-core.js`)
> 2. `SAVED_FIELDS` if it should persist (think of old saves in `applySave`)
> 3. `ALWAYS` (small) or `SOMETIMES` (big) in `server/server.js`

Some details of the online client:
- **The map**: the browser builds its own copy of the world from `default-map.js`. `mapSignature()` must match the server's, or the page reloads to get the same version. Runtime tile changes come in the snapshots.
- **Updates**: when files in `js/`, `css/` or `sprites/` change, the server tells pages to reload, and they log straight back in with a token.
- **Pictures are fetched by their own version** (`sprites/versions.js`, made by `tests/sprite-versions.js`: `x.png?h=<fingerprint>`), not the page's, so an update fetches only the pictures that changed. The server sends every file with an ETag, so a phone asks "still this one?" instead of fetching it again.

### Saving

- **A character**: `serializePlayer` / `applySave` over `SAVED_FIELDS`.
  - Offline it goes to `localStorage` (`tilequest.save.v3`).
  - Online it goes to `server/players.json`, which also holds the account: name and password hash.
  - `applySave` teleports a character home if their saved tile is no longer walkable, for example after the world changed.
- **Server files** (all gitignored):
  - `players.json`: characters (each names its account: `owner`)
  - `accounts.json`: accounts (a name, a password hash, a login token, their characters)
  - `world.json`: monsters, corpses and dropped things, kept over a restart of under 10 minutes
  - `guilds.json`
  - `town.json`: what the whole world remembers (`townRecord`: the first to slay the Brood Queen)
  - `map.json`: a map published from the editor, played instead of the built-in world

### The world

- **The built-in world is being rebuilt** as Oakvale Isle, a hand-designed starter island, phase by phase with the owner's approval. The plan, with every coordinate and what's still open, is in `docs/world-plan.md`.
- **`default-map.js`** draws the world from `ISLE_DESIGN`, plain data at its top: outlines (coast, lakes, forests, mountains, marshes) and lines (rivers, roads, paths).
  - It's deterministic: a fixed hash of the coordinates only roughens edges and scatters trees inside the drawn areas. Nothing is generated at random, and editing one feature never moves another.
  - Its size is `WORLD_SIZE`: 256×256 tiles, 16 floors. `loadStoredMap` only accepts an editor map of that size.
- **Coordinates**: `x, y, z`. `z` goes **up** with altitude, and `map.surfaceZ` is 8: floors 0–7 are underground, 9–15 above ground (mountain tops, upper storeys, roofs).
- **Floor changes** (`changeFloor` in `game-core.js`) move you exactly one floor, at the same x, y, or the first free tile next to it, and never onto another floor change. So every stair, ladder, hole and ramp needs free ground there on the other floor.
  - Mountains are `cliff`s with their top on the floor above, at the same x, y.
  - Paths up are a `ramp` with a `ramp_top` above it, on a south or east edge. Elsewhere the shifted top hides them.
- **`tidyWorld()`** (end of `createDefaultMap`) applies rules over the whole world at once (nothing hangs on a wall behind stairs, no lone grass tile in a trail). Put a rule there, and a check in `world.test.js`, instead of fixing one spot.
- **Check the world** with `node tests/world.test.js`. It runs every floor change through the game's own code, from every side, and checks that everything can be reached and walked back from. Run `node tests/editor.test.js` for the editor.
- **A tile**: `null`, or `{ ground, items: [ids] }`.
  - The ids come from `THINGS` in `defs.js`, whose flags are documented at its top.
  - Per-tile settings live in `map.meta["x,y,z"]`: `to, target, lock, quest, level, text, look, ore`.
- **Map lists**:
  - `map.spawns`, `map.npcs`
  - `map.temples` (home towns)
  - `map.zones` (protection zones; shelters, which monsters keep out of)
  - `map.houses`, `map.labels`
  - `map.isle`: the starter island's bounds
  - `map.start` and `map.mainStart`
- **Saved maps** (editor storage, exports, `server/map.json`) use a compact format, `tilequest-map-4`: a palette of distinct tiles plus run lengths, so the whole world is about 0.5 MB instead of 10. `GameMap.fromJSON` also reads the older `tilequest-map-3` tile lists.
- **Helpers** in `default-map.js`: `put, npc, spawn, sign, meta, building, shop, road, room, tunnel, blob`, and `afterCarving` for things that need the underground carved first. Named places are in `MAP_TOWNS` and `MAP_SIGHTS` at the top.

### Content is plain data

| What | Where |
|---|---|
| Map things | `THINGS` in `defs.js` |
| Items | `ITEMS` in `items.js` |
| Monsters, conditions, fields, vocations, skills, spells, XP curve | `creatures.js` |
| NPCs, quests, raids, lore | `npcs.js` |

- Each file documents its fields at the top. Read that before adding entries.
- The data editor (`data.html`) can override these per browser (see `data.js`). That's for playing around offline; the real content is the files.

### Drawing and feel (browser only)

| File | What it does |
|---|---|
| `sprites.js` | Procedural sprites, cached. `DRAW` (map things), `ITEM_DRAW` (items), `MONSTER_LOOKS`, the humanoid drawer (players and NPCs, from `look`), `VARIANTS`, `ANIMATED`. Helpers: `rect, ellipse, poly, line, diagonal, shadow, onWall, face`. |
| `render.js` | Fake-3D floors: upper floors are shifted up-left, and roofs hide when you're under them. The ground (textures, shores, borders, rugs) is drawn once per 8x8-tile chunk and kept (`Render.ground`); a chunk is redrawn when a tile in or next to it changes, through `map.dirty` (filled by `map.set`, `setGround` and `mapChanged`). Change a tile's items without one of those and the ground there won't update. Its borders come from `sprites/baked-ground.png` (made by `tests/bake-ground.js`) while a fingerprint of the code and textures that draw them still matches; otherwise they're made as the game goes. |
| `fx.js` | Light, weather, seasons, particles, blood. Cosmetic only: it must never change game state. Weather follows the shared clock, seasons the real date. |
| `game.js` | Input, the frame loop and canvas overlays: names, bars, frames, the guide arrow, banners. |
| `game-ui.js` | DOM panels and windows, the log, minimap and world map. |
| `touch.js` | Phone controls. |
| `story-panorama.js` | The opening's panorama (its layered scenes, such as the golden dragon, are `STORY_SCENES` in `story-scenes.js`, made in the panorama editor `panorama.html`): one world of picture planes, each at its own depth, one camera moving from stop to stop. The opening, EMVORI, is in `story-intro.js` (its three stops: the golden dragon, the fire, the burning city), the fire and the city drawn by `story-fire.js` and `story-city.js` on canvases of their own. `Intro` in `game-ui.js` tells it. See `docs/emvori/README.md` and `docs/story-panorama.md`. |
| `sound.js` | Synthesized sounds and music. Sound names are used by `addSound`. |

- **The stylesheets**: `css/base.css` for every page; the game adds `css/game.css` and then the phone's files in `css/phone/` (`layout.css`, one per phone module, `theme.css` last); the editors add `css/editor.css`; `css/onboarding.css` is the welcome's own look (the story book and the windows a character is made in: tokens and `.ob-*` parts, documented at its top). `css/parchment.css` is the parchment panel (`ParchmentPanel` in `game-ui.js`: torn, aged paper in an antique gold frame round any content): its pictures in `sprites/ui/parchment/` are cut from the originals in `docs/parchment-ui/` by `python3 tests/parchment-kit.py`; every window of the welcome is one (but your name, offline, is a talk with Sister Ama on the story's own parchment picture: `nameSheet` in `game-ui.js`, `.name-sheet` in `css/onboarding.css`), and the welcome's type is Cinzel (titles) and Literata (words), kept in `css/fonts/` (SIL Open Font License). `css/gate.css` is EMVORI's gate (`Gate` in `game-ui.js`: the loading line, Tap to begin, then the account page after `docs/sortia/login/` (its pictures in `sprites/ui/login/`), Create account or Log in, then the character select (`Gate.chooseCharacter`); offline the account is the browser's, `tilequest.account` with its `characters`, each saved at `tilequest.save.v3.c.<name>` (`saveSlot`/`saveKey()` in `game-core.js`), in `game.js` `startOffline`; online `net.js` logs into an account (`{ t: 'login', account, password, create }` or its token), gets `{ t: 'account', characters }`, then sends `play` or `newchar`; the server keeps accounts in `server/accounts.json`, each character in `players.json` naming its `owner`). `css/sortia.css`, last, is EMVORI's vocation screen (choosing your path), after the owner's reference (`docs/sortia/vocation-reference.jpg`), with its pictures in `sprites/ui/sortia/`. Check a CSS change with `tests/ui-snapshots.js`.
- **The art style** (camera, light, outline, shading, ground transitions, what stands upright) is in `docs/art-style.md`. Every new sprite follows it.
- **The phone's interface** (status bar, action bar, smart button, inventory drawer, chat line, their modules and tests) is in `docs/mobile-ui.md`.
- **Every item needs an `ITEM_DRAW` entry, and every thing a `DRAW` entry.** A missing one crashes drawing. The browser soak test draws them all.
- **Custom PNGs** can replace any sprite: see `sprites/custom.js`.

### Time

- `now` is in ms:
  - offline, the animation-frame time
  - online, the server clock, `Date.now() - EPOCH`
- One in-game hour passes per real minute: `worldMinutes()` and `daylight()` in `game-update.js`.

## Rules and gotchas (each of these has bitten before)

**The vm sandboxes**
- Functions the server calls as `W.name` must be **top-level `function` declarations**. Those become properties of the sandbox; top-level `const` and `let` don't.
- For the same reason, tests reach top-level `const`/`let` through the getters on `state` in `tests/harness.js`. Add new ones there.
- **Comparing objects across vm realms**: `assert.deepStrictEqual` fails on objects from the sandbox. Compare `JSON.stringify` instead.
- **No browser APIs in logic files**: no `window`, `document`, `fetch`, `atob`/`btoa` or `performance`. Keep logic deterministic, apart from `Math.random`.

**Game rules that trip up tests**
- **Tests that give the test character a vocation** usually also set `home: 'main'` and teleport off Brightwater Isle. Vocation holders can't ride back to it (`isleBars` in `game-guide.js`), and their deaths take them to their home temple.
- **Secure mode** is on by default: area spells spare innocent players. PvP tests set `secure: false` and stand outside protection zones. Marble floors (temples, depots) and `map.zones` are protection zones: no attacks inside them or into them.
- **Monsters stay out of shelters** (shops, houses) and temples; `findFreeTile(..., forMonster)` knows this.

**Server and processes**
- **The online test** backs up and restores `server/players.json` and `world.json`. Don't run it while a dev server in the same folder is running: both write those files.
- **Localhost-only endpoints**: publishing a map (`POST`/`DELETE /map`) and `POST /admin/gold?atLeast=N` work only from localhost, with the header `X-Tilequest: editor`.
- **What the HTTP server serves**: top-level `*.html`, `manifest.json`, `sw.js` (the app's service worker, which keeps nothing), and `js/`, `css/` and `sprites/`. Nothing else, so the `server/` folder and anything else in the project folder stay private. A malformed address gets a 400 and doesn't crash the server.
- **The server must survive anything a page sends.** Every message handler is wrapped, and so is each player's snapshot. Login fields are coerced to strings. Actions validate their arguments: ids, integer coordinates, whole counts, and things within reach (`rootContainer` only resolves piles next to you and the depot at a locker); look ids up with `Object.hasOwn` (`SPELLS['constructor']` is truthy). A page may send 30 actions a second (bursts of 60) and 3 lines of chat a second.
- **Saves never take the server down**: written to a temp file, flushed, the one before kept as `<file>.bak` (read when a save can't be), retried on Windows file locks; a failed save is logged and tried again 10 s later.
- **The test account** Lickii (`TEST_ACCOUNT` in `game.js` and in `server.js`, the password kept only as a hash): three level 100 characters, one of each path, made with `makeTestHero` the first time it's used. It replaced the "Other ways to start" choices.
- **One at a time**: one character of an account in the world (`accountBusy`), one from a browser (its `tilequest.device` id, sent with `play`/`newchar`) and at most 4 from one IP address (`deviceOrIpFull`; the server's own computer isn't counted unless `--ip-limit-local`, which the online test uses).
- **Passwords** are scrypt with a salt each (`scrypt$salt$hash`); old SHA-256 ones still log in and are turned then. 8 wrong passwords in 10 minutes make that address wait a minute.
- **Pages that go quiet**: the server pings every 10 s and lets go of a page silent for 30 s; a page that can't keep up gets no new snapshot until it has taken the last ones.
- **Stopping a server you started**: Ctrl+C in its terminal. From a script, find its PID by port and kill that PID: `ss -ltnp | grep :8090` on Linux, `netstat -ano | findstr :8090` then `taskkill /PID <pid>` on Windows. `pkill -f <pattern>` can match your own shell.

## The sealed tale (`js/game-tales.js`): leave it be

Brightwater Isle has a secret quest, a legend that players aren't supposed to be able to look up.
- Its steps and texts are encrypted in the `TALE` table: each step opens only from a fingerprint of the right deed.
- The plaintext and the tool that seals it are deliberately **not in this repository**; the previous owner keeps them.
- Without them, `tests/unit.test.js` only checks that deeds out of turn do nothing.

What to keep as it is:
- **Don't** try to decode or brute-force it, reformat `TALE`, or change `taleHash`, `taleStream`, `TALE_SEEDS` or the signature formats.
- **Keep the hooks**: the `taleDeed(...)` calls in `useTool` (shovel and pick), `say()`, `killMonster` and `blowWhistle`.
- **It depends on the starter island staying as it is**: the hand-placed things in the Brightwater Isle section of `default-map.js`, the island's monsters and items, and the world clock. If you have to move or change those, say so in the commit message: the tale may need resealing by whoever has its plaintext.

## Code style

- **Language**: plain `'use strict'` scripts, no modules. Two-space indent, single quotes, semicolons, lines up to about 150 characters. Small helpers are arrow functions; anything the server calls is a `function` declaration.
- **Comments**:
  - Each file starts with a comment saying what it holds.
  - Data files document every field at the top.
  - Elsewhere, short plain-English comments in the game's own terms, explaining what and why. Match the density of the code around you.
- **Naming** is in the game's terms: `player`, `monsters`, `piles` (corpses and dropped things), `fields`, `effects`, `THINGS`, `ITEMS`, `QUESTS`.
- **In-game text**: plain, friendly English; keywords in `{braces}` are clickable in dialogue; `$name` is the player's name.
- **README.md**: update it with every gameplay change. Short bullets, written for players.
- **Tests**: `test('what it checks, as a sentence', () => { ... })` in `tests/unit.test.js`, using `loadGame()` or `quietGame()` (no monsters), `tick(game, ms)`, `state.Actions`, and `bagRef(state, id)` for item refs.

## How to check a change

1. Run `node --check` on the files you touched, then `node tests/unit.test.js`. It must end with "all N passed".
2. Logic that runs every tick: run a short soak (`node tests/sim.test.js 5 2`), or `npm test`.
3. Anything online (snapshots, new player fields, actions, server code): run `node tests/online.test.js`, with no dev server running in this folder.
4. Anything visible: take a screenshot and look at it, e.g. `node tests/screenshot.js /tmp/shot.png 112 57 4 --view`. Use `--mobile` for the phone layout and `--hour 23` for night.
5. Add a unit test for new rules, and update `README.md`.

## Recipes

| To add | Do this |
|---|---|
| An item | an entry in `ITEMS` (fields at the top of `items.js`); a sprite in `ITEM_DRAW` (`sprites.js`); a way to get it: a loot table in `creatures.js`, a shop in `npcs.js`, a chest or a quest reward |
| A monster | `MONSTERS` in `creatures.js`; a look in `MONSTER_LOOKS` (`sprites.js`); spawns in `default-map.js`: `spawn('type', [[x, y], ...], z)` |
| An NPC | `NPCS` in `npcs.js`: `look`, `greet`, `keywords` (`'a\|b'` matches either word; services are listed at the top), optional `trade`, `chatter`, `wander`; then place it with `npc('id', x, y, z)` in `default-map.js` |
| A quest | `QUESTS` in `npcs.js` (`kill`, `fetch`, or `steps` across NPCs; `level`; `reward`; texts), offered through an NPC keyword `{ quest: ['id', ...] }`. One-time chests are `qchest_*` things with a `chest` setting in `defs.js` |
| A spell | `SPELLS` in `creatures.js` (the kinds are handled in `castSpell` in `game-combat.js`); a path with a skill tree (`TREES`, so far the Hawk) learns its attack spells with points, by tier and rank (docs/skills-plan.md) |
| A map thing | `THINGS` in `defs.js`; `DRAW` in `sprites.js`; placed with `put(x, y, z, 'id')` |
| A player action | a method on `Actions` with plain-data arguments; the UI calls it |
| A player field | `newPlayer`, `SAVED_FIELDS` and `ALWAYS`/`SOMETIMES` (see above) |
| A logic file | the four load lists (see above) |
| A sound | an entry in `SOUNDS` in `sound.js`; play it with `addSound('name', x, y, z)` |

## Where things stand

The game is full-featured and stable. All unit tests pass. The old world's tests (33 of them: combat, PvP, doors, houses, the forge, rides, the mainland's story and more) wait in `tests/later.test.js`: they need places and NPCs the rebuilt world doesn't have yet. Bring them back into `unit.test.js` with a small test area of their own, or once the mainland is back.

**Asked for but not done yet**: Tibia-like levelling to 100 and a review of the equipment.
- The XP curve is cubic (`xpForLevel` in `creatures.js`), like Tibia's; the levels above 20 still need tuning.
- Monsters need a difficulty spread from level 1 to 100+, including new high-level monsters, with demons staying hard.
- Gear needs tiers up to level 100.
- Afterwards, retune `monsterTier` in `game-forge.js` and the story chapters' levels (`seal_1` to `seal_9` in `npcs.js`).

**Ideas the group liked**:
- from successful OT servers: hunting tasks with a task shop, autoloot, party dungeons, daily tasks, scheduled world bosses, automated events, pets, XP stages, a PvP arena
- from Tibia: a VIP list, safe trade, private messages, a market, a bestiary and charms, achievements and highscores

## Git

- Work on `main`, or on branches if you prefer.
- **Commit messages**: a plain-language summary line, then bullets for the details. Run the unit tests before committing.
