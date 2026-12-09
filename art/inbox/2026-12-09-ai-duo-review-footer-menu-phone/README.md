# A fresh review of the footer, the menu and the phone (S-134)

Reviewed by helper 1 on 9 December 2026, taken over from helper 2, who paused it for S-135. Their first measurements
came in while I was working (`NOTES-helper2.md`, `audit.cjs`, `measured.json` and `marked/menu-*`, `write-*`,
`invite-*`). They agree with mine, and one finding here is theirs (W5). My own run is in the `*-helper1` files. It ran on `main` at `3f2b202`, which is what's live, with pretend data, as in
S-109 and S-133: I don't sign in to the live site or change anything there. S-133 covers the board, the list and a
story. Nothing is fixed here.

**Not live yet, so not reviewed here:**
- the story-request queue in the footer (S-125);
- the menu's *more below* fade (S-114);
- helper 2's *keyboard over the page, no zooming* (S-131).

All three wait for approval. Where one of them fixes a finding, the finding says so.

## In short

The top bar, the footer, the menu, the bell, logging in, projects and people all open at every size, with no page
errors. Pinch-zooming works (the page doesn't block it), and holding a tab shows its name without opening it. What
needs work is **typing on a phone**:
- almost every field makes an iPhone **zoom in** when you tap it;
- at 320 px the closed write bar can't fit its own words;
- the *Claude writes it* switch is small, and with the keyboard open at 320 px it slides behind the top bar.

The menu also still hides its last items without a sign that there's more, and a long press selects the words of
menu and bell items.

| Kind | How many |
|---|---|
| **Broken** (you can't do what you came for) | 0 |
| **Wrong** (it says or does the wrong thing) | 5 |
| **Untidy** (it works, but spacing, placement or wording is off) | 2 |
| **Too small to tap** (measured, under 44 px on a phone) | 1 control (the writer switch, in W3) |

**The five that matter most**

1. **W1 · Tapping a field zooms the page on an iPhone**: 36 fields on 14 screens use 14 px text. An iPhone zooms in on any field under 16 px, among them logging in, joining, New story, Projects and Workspaces.
2. **W3 · *Claude writes it* is 20 px high**, and with the keyboard open at 320 px it's behind the top bar, so you can't switch who writes it (S-113, S-124).
3. **W2 · The closed write bar at 320 px**: *Write a new story* wraps onto 3 lines inside a 44 px bar and is cut (S-124 says one line).
4. **W4 · The menu hides its last items**: at 320 px *Projects*, *Auto-continue ChatGPT*, *Notifications*, *Your keys* and *App settings* are below *Conversation on GitHub*. On a computer, *Your keys* and *App settings* are below. Nothing shows there's more (S-114, waiting for approval, adds that).
5. **W5 · A long press selects a button's words** in the menu and the bell, with the phone's *Copy* bubble, instead of behaving like a button (found by helper 2; S-131 fixes it).

## How it was done

- I went through: logging in (also with the keyboard open), an invitation link, the top bar (on the list, scrolled,
  on a story), the write bar (closed, typing, a long idea, a long idea with the keyboard open), holding a tab, *Other
  messages*, New story and the bell. Then the menu (top and end) and each of its windows: *Workspaces*, *Projects*,
  *Features*, a project's *Rules*, *People* (the list, changing someone, inviting), *Chain*, *Queue*, *Going live*,
  *Claude and ChatGPT settings*, *Your keys*, *Notifications*, *Conversation on GitHub* and *App settings*.
- Each at **320, 390 and 430 px and 1280 px, light and dark**: 30 screens × 8 = 240 screenshots in `shots/`. For the
  keyboard, the screen was 300 px shorter, as an open keyboard leaves it.
- **Measured** by a script (`audit-helper1.cjs`, results in `measured-helper1.json`): controls under 44 px on a phone, anything wider
  than the screen or past its edge, overlaps, cut-off text and uneven gaps. On each phone screen it also listed every
  field under 16 px and whether the page can be zoomed (`phone.json`). `measure2-helper1.cjs` measured the write bar, the writer
  switch and the text in windows. Then **I looked at every screen myself**.
- **Checked against today's stories**: each finding that breaks one names it.
- My marked pictures (`marked/w*`, `marked/u*`) come from `marked-helper1.cjs`, which draws numbered red boxes around the real elements.
- **Measured but not a finding:** the menu's items "overlap" *Log out* in `measured-helper1.json` (and helper 2's
  `measured.json`). That's only the list
  scrolling under it, and it's the same hidden-items problem as W4. *Make the invitation link* "overlaps" a field by 13 × 10
  px, which I can't see in the pictures.
  Helper 2 also noted that a long idea's write box covers the *To do for you* card's buttons. It's a box over the
  page, as S-124 intends, so I count it as meant.

## Wrong

**W1 · Tapping a field zooms the page on an iPhone**
- **Where:** every phone width; 36 fields on 14 screens. Among them: *Log in* (name, password), the invitation (name,
  password twice), *New story* (title, feature, *As*, *I want*, *so that*, files), a story's *Project* and *Feature*
  pickers, *Projects*, *Features*, *Rules*, *Workspaces*, *People*, *Claude and ChatGPT settings*, *Conversation on
  GitHub* and *App settings*. The full list is in `phone.json`.
- **What's wrong:** their text is 14 px (13 px in Features). Safari on an iPhone zooms the page in whenever you tap a
  field with text under 16 px, and doesn't zoom back out when you leave it. So logging in or writing a story leaves the
  page zoomed, and you have to pinch it back.
- **Should be:** 16 px text in every field on a phone, as the write bar already has (it doesn't zoom). It can stay 14 px
  on a computer. S-131 (helper 2, waiting for approval) does this.
- Pictures: [Log in](marked/w1-zoom-login.png) (1 name, 2 password), [New story](marked/w1-zoom-new-story.png).

**W2 · The closed write bar at 320 px** (S-124)
- **Where:** the footer's *Write a new story*, closed, at 320 px.
- **What's wrong:** S-124 says it's "one line and round until you tap it". At 320 px it has 134 px for its words, so
  *Write a new story* wraps onto **3 lines** inside the 44 px bar, and you see *Write a new* with the top of *story*
  cut under it. At 390 and 430 px it fits.
- **Should be:** one line: a shorter placeholder at 320 px (*New story*), or the words on one line with *…*.
- Picture: [320 px](marked/w2-closed-bar-320.png).

**W3 · The *Claude writes it* switch: small, and hidden with the keyboard open** (S-113, S-124)
- **Where:** the line above the write bar while you type (*Claude writes it*; tap *Claude* to switch to ChatGPT).
- **What's wrong:**
  1. *Claude* is the button, and it's **44 × 20 px** at every width: the only control under 44 px high that I measured
     in this part (S-113).
  2. With a long idea and the keyboard open at 320 px, the write bar grows to half the screen (as S-124 says). That
     pushes the *Claude writes it* line up to y 22, **behind the top bar**, which ends at 56. You can't see who writes
     it, and a tap there hits the top bar.
- **Should be:** a switch 44 px high, and the line staying in view, with the box growing less when there's no room.
- Pictures: [390 px](marked/w3-writer-switch-390.png), [320 px with the keyboard open](marked/w3-writer-keyboard-320.png) (1 where the line went, behind the top bar; 2 the box).

**W4 · The menu hides its last items** (S-109's W2, still there; S-114 fixes it and waits for approval)
- **Where:** the menu (⋯), at 320 px and on a computer 800 px high.
- **What's wrong:** *Log out* stays at the bottom, and the rest scrolls above it. At 320 px the list seems to end at
  *Conversation on GitHub*, which is half cut. *Projects*, *Auto-continue ChatGPT*, *Notifications*, *Your keys* and
  *App settings* are below it. On a computer, *Calvin · Owner* is the last you see, and *Your keys* and *App settings*
  are hidden. Nothing shows the list goes on.
- **Should be:** a sign that there's more (S-114's fade), or the whole menu when it fits.
- Pictures: [320 px](marked/w4-menu-320.png) (1 the half-cut item, 2 *Log out*), [computer](marked/w4-menu-1280.png).

**W5 · A long press selects a button's words** (found by helper 2, checked again here; S-131 fixes it)
- **Where:** the menu (all 14 items), the bell (*Mark all as read* and every notification) and the bell's count in the
  top bar, on a phone. The footer's buttons are icons only, and the tabs already don't select.
- **What's wrong:** holding one of them a little long selects its words, with the phone's blue handles and *Copy*
  bubble, instead of behaving like a button. Measured with `select-helper1.cjs`: their text can be selected.
- **Should be:** buttons whose words can't be selected, as in an app.
- Picture: helper 2's [menu](marked/menu-390-light-marked.png) shows the menu's items; the setting itself isn't visible
  in a picture.

## Untidy

**U1 · A held tab's name covers the microphone**
- **Where:** holding a tab in the footer on a phone (*Queue*, for one).
- **What's wrong:** its name shows as a small dark label 8 px above the tab. That's on the write bar, over the
  microphone.
- **Should be:** above the write bar, or in the gap between the bar and the tabs.
- Picture: [390 px](marked/u1-tab-name.png) (1 the name, 2 the microphone under it).

**U2 · A picker's words cut in Claude and ChatGPT settings**
- **Where:** *Claude and ChatGPT settings*, *Add*, *How it gets a message*, at 320 px.
- **What's wrong:** the picker reads *GitHub app, woken with* and stops: the rest (*@ on GitHub*) doesn't fit.
- **Should be:** a shorter choice (*GitHub app (@name)*), or the picker on its own full-width line.
- Picture: [320 px dark](marked/u2-settings-picker-320.png).

## What works (checked)

- Logging in and the invitation link fit at every size, and the keyboard doesn't cover the fields.
- Pinch-zoom isn't blocked.
- Holding a tab shows its name and doesn't open it; letting go hides the name.
- The bell, *Workspaces*, *Projects*, *People*, *Chain*, *Queue*, *Going live*, *Your keys*, *Notifications*,
  *Conversation on GitHub* and *App settings* all fit the screen. None scrolls sideways, and every button in them is at
  least 44 px on a phone.
- The write bar grows with a long idea, up to half the screen and no further, as S-124 says.

## Proposed follow-up stories (one line each, for Calvin to choose from)

1. **Approve S-131** (helper 2's *keyboard over the page, no zooming*), which makes every field 16 px on a phone and stops a long press selecting words (W1, W5); or, if not, those two on their own.
2. **The writer switch, easy to tap and always in view**: 44 px high, and still visible with the keyboard open at 320 px (W3).
3. **The closed write bar on one line at 320 px**: a shorter placeholder there (W2).
4. **Approve S-114** (*the menu shows all*), which already fixes W4; or, if not, a sign of more in the menu.
5. **Small tidy-ups**: a held tab's name above the write bar, and a shorter *How it gets a message* choice (U1, U2).
