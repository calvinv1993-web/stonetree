# S-134: what helper 2 measured before handing over

Run on `main` at `c3212ef` (live: the glass footer, the growing write bar, the microphone fix, the column headers; not
live yet: the status log as a tab, the keyboard over the page / no zooming, the story-request queue), on the mock with
made-up data, 35 screens × 320/390/430/1280 px × light/dark = 280 screenshots. The script is `audit.cjs` (S-109's, with
the footer's states, a pretend keyboard and two phone checks added: a text box under 16 px, and a button in the bars
whose text a long press selects). Run it from a checkout so Playwright is found: copy it into `tests/` and
`node tests/audit.cjs <checkout> <out dir>`. All measurements are in `measured.json`; a few marked pictures in `marked/`.

Not yet looked at by eye; what the numbers say so far:
- **Menu items overlap Log out** at the menu's bottom (Projects, Conversation on GitHub, Your keys, App settings under
  *Log out*), at 320, 390, 430 and 1280 px: `marked/menu-*`.
- **The long write box covers the To do card's Done / Didn't work** (and *Claude writes it* touches them): `marked/write-long-*`.
  Probably expected for a box over the page, but worth a look.
- **Claude / ChatGPT above the write bar is 44×20 px to tap** (`#fWriter`, the name that switches who writes it).
- **The invitation's input and Make the invitation link overlap at 320 px** (13×13 px).
- **Text boxes under 16 px (an iPhone zooms in)**: login, invitation, Projects, Workspaces, Rules, Claude and ChatGPT
  settings, People, New story, the features' Manual/Automatic picker (13 px). S-131 makes every one 16 px on a phone
  once it's live: check again then.
- **A long press selects the text** of every button in the top bar, the footer, the menu and the bell. S-131 fixes this
  once it's live: check again then.
