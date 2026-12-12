# A review of the whole AI-duo app (S-109)

Reviewed by helper 1 on 9 December 2026, on `main` at `3b57072` (everything merged until then: the calm look, the starter
pack, ChatGPT's inbox, stories that hang, folded requests, automated stories). Nothing is fixed here.

## In short

The app works everywhere I looked: no page errors, no screen that doesn't open. What needs work is mostly **how things
sit on a phone**. One window is really broken there: **Projects**, where a project's buttons run off the screen. A
story that waits for you can also **say three different things at once** (asked you, waiting for Claude, stuck). And **37
controls are smaller than 44 px to tap** on a phone. The rest is tidying: buttons that don't line up, windows that each
do it a little differently, and text that's cut off where it matters.

| Kind | How many |
|---|---|
| **Broken** (you can't do what you came for) | 1 |
| **Wrong** (it says or does the wrong thing) | 8 |
| **Untidy** (it works, but spacing, placement or wording is off) | 16 |
| **Too small to tap** (measured, under 44 px on a phone) | 37 controls, in 1 finding |

**The five that matter most**

1. **B1 · Projects on a phone**: a project's name is squeezed to a word per line, and *Edit* and *Remove* run off the screen.
2. **W1 · A story says three things at once**: *Claude asked you something · waiting for Claude*, *Claude is reviewing*, and *Stuck? No word from Claude* while it's your turn. The chain asks you to chase Claude for it.
3. **U14 · 37 controls too small to tap**, among them *Filter*, the project picker, *Show steps*, the @Claude/@ChatGPT/@All chips and the S-number chip.
4. **W2 · The menu hides two items**: *Your keys* and *App settings* sit under *Log out* on a phone, with nothing to show that the menu scrolls.
5. **U1 · A story's Details**: *Move to the backlog*, *Cancel story* and *Archive* are squeezed into round buttons with their words on three lines.

## How it was done

- Every part of the app, signed in as the owner, as someone who can only look, and logged out: logging in, an invitation,
  the list (all projects, one project, the end of a long list), the board, Filter, Find a story, a story (a decision, a
  draft, its conversation, writing a message, its Details, the picture viewer), New story (yourself and by an AI), the
  bell, the menu, Projects, Features, a project's rules, People (the list, changing someone, inviting), Claude and
  ChatGPT settings, Your keys, Workspaces, the Queue, the chain, Conversation on GitHub, Notifications, App settings,
  and a new workspace with its starter pack.
- Each at **320, 390 and 430 px and 1280 px, light and dark**: 36 screens × 8 = 288 screenshots. The pretend data had 28
  stories (long titles among them), a long comment, a long project name, a pending invitation and an empty new workspace.
- **Measured** on each, by a script: controls under 44 px on a phone, anything wider than the screen or running past
  its edge, controls overlapping, text cut off, and uneven gaps in a list. Then **I looked at every screen myself** for
  spacing and placement that numbers don't catch. Every finding below has a picture with the spot marked in red.
- The 150 screenshots with something measured on them are in `shots/` (marked); the measurements are in
  `measured.json`; the script is `audit.cjs`. With it, the review can be run again after fixes.

---

## Projects and features

**B1 · Broken · Projects window on a phone** ([picture](marked/b1-projects-phone.png))
- *Where:* menu, *Projects*, at 320, 390 and 430 px, light and dark.
- *What's wrong:* each project's name and description are squeezed into a column one word wide; *Features*, *Rules*,
  *Edit* and *Remove* stay on one line and run past the screen's edge. *Remove* can't be reached, and the window scrolls
  sideways.
- *What it should be:* the name and description on full width, the buttons wrapping onto a line of their own under them.
- *Note:* S-73 (no fixed names, READY) already lets these buttons wrap, and S-89 (a project's home, READY) moves
  *Features* out of this window. Check again once those are live.

**U4 · Untidy · Features window** ([picture](marked/u4-features.png))
- *Where:* *Features of …*, on a phone.
- *What's wrong:* *Edit* and *Remove* stand on a line of their own under the approval choice, so each feature takes three
  rows with big gaps. *This project's own rules* is a small link, 20 px high.
- *What it should be:* *Edit* and *Remove* beside the approval choice; the rules link a button of 44 px. S-89 rebuilds
  this on the project's home.

## A story

**W1 · Wrong · A story says three things at once** ([the story](marked/w1-story-status.png), [the chain](marked/w1-chain-status.png))
- *Where:* a story where Claude asked you a decision (S-2 in the pretend data), every size.
- *What's wrong:* its top says *Claude asked you something · waiting for Claude* (both in one line), a loose chip says
  *Claude is reviewing*, and a red card says *Stuck? No word from Claude for 15 hours*, with *Ask Claude what's
  holding it up*. It's your turn, not Claude's. The chain repeats it: *No word from Claude for 16 hours on S-2*.
- *What it should be:* one line that says what's true (*Waiting for your decision*), no stuck card while a story waits
  for you, and no chain line about it.

**U1 · Untidy · A story's Details** ([picture](marked/u1-details-actions.png))
- *Where:* a story, *Details* opened, on a phone.
- *What's wrong:* (1) *Move to the backlog*, *Cancel story* and *Archive* are three tall round buttons with their words
  on three lines; (2) *Feature* is narrower than *Project* above it; (3) the up and down arrows of *Place in its lane*
  don't line up with the text beside them.
- *What it should be:* the three actions as full-width rows (or two to a row), the selects the same width, the arrows
  centred on the line.

**U9 · Untidy · The lane strip on a small phone** ([picture](marked/u9-lane-strip.png))
- *Where:* the top of a story, 320 px.
- *What's wrong:* the last lane shows as *B…*, cut at the screen's edge, with nothing that says it scrolls.
- *What it should be:* the strip fits (smaller type at 320 px), or fades out at the edge.

**U15 · Untidy · *@All* on a line of its own** ([picture](marked/u15-at-all.png))
- *Where:* writing a message, 320 px.
- *What's wrong:* *For:* *@Claude* *@ChatGPT* fills the line, so *@All* wraps alone onto the next.
- *What it should be:* the three on one line (smaller chips at 320 px).

## The list and the board

**W8 · Wrong · The chain line cuts off what matters** ([picture](marked/w8-chain-cut.png))
- *Where:* the line on top of the list, on every phone size.
- *What's wrong:* *1 story without word · 3 waiting f…*: the second half, the part you act on, is cut off.
- *What it should be:* two lines on a phone, or the most important part first.

**W7 · Wrong · Long titles cut mid-word without “…”** ([picture](marked/w7-title-cut.png))
- *Where:* cards on the board (and in the bell), with a long title.
- *What's wrong:* the title stops after three lines mid-word (*…handles wor*), with no *…*.
- *What it should be:* an ellipsis at the end of the last line.

**U8 · Untidy · The owner's face jumps** ([picture](marked/u8-owner-face.png))
- *Where:* cards in the list.
- *What's wrong:* the round face (C) sits straight after the title, so its place changes from card to card.
- *What it should be:* always in the card's top-right corner.

**U10 · Untidy · The board's columns end high** ([picture](marked/u10-board-height.png))
- *Where:* the board on a computer.
- *What's wrong:* the columns stop halfway down, leaving the lower third of the screen for *Other messages* and empty
  space; the cards inside scroll in a small window.
- *What it should be:* the columns as tall as the screen allows; *Other messages* under them or in the menu.

**U11 · Untidy · A card's line wraps around the ›** ([picture](marked/u11-board-meta.png))
- *Where:* board cards on a computer.
- *What's wrong:* *S-12 · AI-duo ›* on one line and *Accounts and people* on the next.
- *What it should be:* project › feature kept together, or the feature alone on the second line.

**U3 · Untidy · The Filter sheet** ([picture](marked/u3-filter-sheet.png))
- *Where:* *Filter*, on a phone.
- *What's wrong:* each choice starts right after its label, so *Feature*, *Priority*, *Assigned to* and *Written by* don't
  line up; the last rows, with *Reset* and *Done*, sit under *+ New story* until you scroll.
- *What it should be:* labels above their choices (or one column width), and the sheet ending above *+ New story*.

**U6 · Untidy · On a computer, the top bar doesn't line up with the page** ([picture](marked/u6-computer-header.png))
- *Where:* every page at 1280 px.
- *What's wrong:* the logo and title sit at the far left of the screen, the page itself starts 100 px further in.
- *What it should be:* the top bar's content inside the same width as the page.

**U7 · Untidy · *+ New story* lies over the cards on a computer** ([picture](marked/u7-new-story-over-cards.png))
- *Where:* the list at 1280 px, scrolled.
- *What's wrong:* the floating button covers the middle card's title.
- *What it should be:* the list ends above it (as on a phone), or the button sits at the side.

## The menu, the bell and windows

**W2 · Wrong · The menu hides *Your keys* and *App settings*** ([picture](marked/w2-menu-hidden.png))
- *Where:* the menu (⋯) at 320–430 px.
- *What's wrong:* *Log out*, pinned at the bottom, covers the last two items; nothing shows that the list scrolls.
- *What it should be:* a fade at the bottom that shows there's more, or *Log out* at the end of the list.

**U2 · Untidy · Close buttons look different from window to window** ([with a ring](marked/u2-close-ring.png), [without](marked/u2-close-plain.png))
- *Where:* *Projects*, *Features*, *Queue*, *The chain* and *Conversation on GitHub* open with a thick black ring around
  ×; *People*, *Your keys*, *Workspaces* and *New story* don't.
- *What it should be:* all the same, without the ring (it's the keyboard focus showing on a tap).

**U5 · Untidy · *Cancel* and *Save* on the left in People** ([picture](marked/u5-people-buttons.png))
- *Where:* People, changing someone.
- *What's wrong:* *Cancel* and *Save* stand on the left; in every other window they're on the right.
- *What it should be:* on the right, like everywhere else.

**U16 · Untidy · Removing Claude or ChatGPT is a red link, asked in a plain browser box** ([picture](marked/u16-remove-claude.png))
- *Where:* *Claude and ChatGPT settings*.
- *What's wrong:* *Remove* next to Claude is one tap and a browser box (*Remove this participant?*) away from switching
  Claude off; every other question in the app looks the same plain way.
- *What it should be:* the app's own sheet, naming what happens (*Claude won't be told about new stories*).

**W6 · Wrong · Notification topics look on while notifications are off** ([picture](marked/w6-notify-switches.png))
- *Where:* menu, *Notifications*, with *Notifications on this device* off.
- *What's wrong:* the five topics below show green, switched on, though nothing will arrive.
- *What it should be:* greyed and plainly off until the main switch is on.

**W4 · Wrong · Your keys: two sentences run together, and a technical word** ([picture](marked/w4-keys-text.png))
- *Where:* menu, *Your keys*, GitHub.
- *What's wrong:* *✓ Uses the key set in Railway To use another, link it here.*: no full stop, and *Railway* (where the app
  runs) means nothing to someone who uses it.
- *What it should be:* *✓ Uses the app's own key. To use another, link it here.*

## Accounts and logging in

**W3 · Wrong · Logged out, the top bar still shows the bell, refresh and the menu** ([login](marked/w3-logged-out-header.png), [invitation](marked/w3-join-header.png))
- *Where:* the login page and an invitation page.
- *What's wrong:* the three buttons are there but do nothing useful before you're in. On the invitation, *To watch and
  work along in SORTIA, you can write.* reads oddly.
- *What it should be:* only the logo and the name; *You can write in SORTIA: stories and messages.*

**W5 · Wrong · Someone who can only look sees the wrong reason** ([picture](marked/w5-viewer-label.png))
- *Where:* the list, as someone who can only look.
- *What's wrong:* *Goblin* says *Waiting for a decision*, but it waits for a to-do.
- *What it should be:* *Waiting for a to-do* (as the owner sees it).

## New story

**U13 · Untidy · The New story form** ([picture](marked/u13-new-story.png))
- *Where:* *+ New story*, on a phone.
- *What's wrong:* (1) *An AI writes it* touches the right edge of its switch; (2) the priority says *Standard* where the
  rest of the app and the README say *Normal*; (3) the examples are our own (*Sister Ama with a lantern*).
- *What it should be:* room on both sides of the switch, one word (*Normal*), neutral examples. (3) is done in S-73.

## The starter pack (a new workspace)

**U12 · Untidy · The workspace's name cut in the top bar** ([picture](shots/starter-pack-320-light-marked.png))
- *Where:* a workspace with a long name, 320 px.
- *What's wrong:* *An empty new…*, cut.
- *What it should be:* wrapping onto two small lines, or the name only in the menu at 320 px.

## Everywhere on a phone

**U14 · Untidy · 37 controls smaller than 44 px to tap** ([the list](shots/list-390-light-marked.png), [a story](shots/story-write-390-light-marked.png), [Filter](shots/filter-390-light-marked.png), [Details](shots/story-details-390-light-marked.png), [set-up](shots/starter-story-390-light-marked.png))
- *Where and how big:* measured on phones (width × height in px):
  - the list and board: *Filter* 63×40, the project picker 81–179×40, the to-do's story link *Goblin* 39×20, *Show steps* 71×20, *Other messages* 258–368×32
  - Filter: the status buttons (*All*, *Your turn*, …) ×42, the four selects ×43
  - a story: the S-number chip 65×25, *Notes from ChatGPT* ×30, *@Claude* / *@ChatGPT* / *@All* ×36, *Ask Claude what's holding it up* ×41, *Change* (assigned to) 55×23
  - New story (an AI writes it): *Add a file* 117×38
  - the bell: *Mark all as read* 120×36
  - Features: *This project's own rules* 145×20, the approval select ×42
  - People: *Cancel* (an invitation) ×36, *Take away their access* ×36, *Remove … account* ×36, *More options* ×33
  - Claude and ChatGPT settings, Workspaces: *Remove* ×36
  - the Queue: *How is the order made?* ×37
  - the starter pack: *Skip the whole set-up* 165×24
- *What it should be:* at least 44 px high on a phone (the app already does this for its main buttons).

---

## Proposed stories

One line each, grouped where they belong together, worst first. For Calvin to choose from.

1. **Projects fits a phone** (B1, U4): names on full width, buttons wrapping; check after S-73 and S-89 are live. *S*
2. **One clear status per story** (W1, W5): the top line, the stuck card, the chain and the list all say the same, and
   nothing calls a story stuck while it waits for you. *M*
3. **Everything tappable is 44 px on a phone** (U14): the 37 controls above. *M*
4. **The menu shows all its items** (W2): a fade or *Log out* at the end. *S*
5. **A story's Details, tidy** (U1, U9, U15): the three actions as rows, equal widths, aligned arrows, the lane strip and
   the For chips fitting at 320 px. *S*
6. **Text cut where it matters** (W7, W8, U12): the chain line on two lines, titles with *…*, the workspace name. *S*
7. **Windows that all work the same** (U2, U5, U16): no focus ring on ×, *Cancel*/*Save* on the right, the app's own
   sheet for questions like *Remove Claude?*. *M*
8. **The Filter sheet, aligned and clear of New story** (U3). *S*
9. **The computer layout** (U6, U7, U10, U11): the top bar lined up with the page, *+ New story* not over cards, taller
   board columns, a card's line kept together. *M*
10. **Words and small fixes** (W3, W4, W6, U8, U13): logged-out top bar, the keys sentence, notification switches,
    the owner's face in the corner, *Normal* not *Standard*, room in the mode switch. *S*
