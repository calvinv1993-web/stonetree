# A fresh review of the board, the list and a story (S-133)

Reviewed by helper 1 on 9 December 2026, on `main` at `c3212ef`, which is what's live. That includes today's S-107,
S-110 to S-113, S-115, S-116, S-120 to S-124, S-127 to S-130. I ran it with pretend data, as in S-109: I don't sign in to the live site or
change anything there. Helper 2 reviews the footer, the menu and the phone side (S-134). Nothing is fixed here.

## In short

The board, the list, the filters, search and the queue work at every size, with no page errors. Every control is at
least 44 px to tap on a phone (S-113 holds). One thing is really broken: **a decision nobody answered disappears** as
soon as Claude says anything else about that story, so you can't answer it any more. The rest is about how a story's
page and the queue sit on a narrow phone.

| Kind | How many |
|---|---|
| **Broken** (you can't do what you came for) | 1 |
| **Wrong** (it says or does the wrong thing) | 4 |
| **Untidy** (it works, but spacing, placement or wording is off) | 5 |
| **Too small to tap** (measured, under 44 px on a phone) | 0 |

**The five that matter most**

1. **B1 · An unanswered decision disappears** after a later note from Claude: the story says *Claude is reviewing*, and the answer buttons are gone (breaks S-112 and S-122).
2. **W2 · Writing a message at 320 px**: *Who is it for?* is squeezed into a 37 px column over 8 lines, and *Answer on S-1* breaks onto 3 lines (S-121).
3. **W3 · The Queue's *Now* line loses its time**: *working on it since 11:16* is cut at every phone width (S-116).
4. **W1 · Who wrote a draft**: the approval card says *A draft by Claude*, the conversation says *You · Wrote this story*.
5. **W4 · A story's Details** at 430 px: *Move to the backlog* runs out of its button. A story alone in its lane still gets a *Move up* arrow and a three-line *1 of 1 in In progress* (S-115).

## How it was done

- I went through the list (top, middle, end, one project), the board (top, the cards, the last column, a column's
  label pressed), *Filter*, *Find a story* (with results and with none) and the Queue (Claude's and ChatGPT's). I also
  opened stories: one that waits for a decision, one with an answer started, the conversation, one being worked on, a
  draft, its *Details*, writing a message, and writing with the keyboard open. And the empty list and board of a new
  workspace.
- Each at **320, 390 and 430 px and 1280 px, light and dark**: 23 screens × 8 = 184 screenshots in `shots/`. The pretend
  data had 28 stories (long titles among them, 26 in Draft), a long comment, a story started by *Claude (helper 1)*,
  a waiting story request and an empty new workspace. For the keyboard, the screen was 300 px shorter.
- **Measured** by a script (`audit.cjs`, results in `measured.json`): controls under 44 px on a phone, anything wider
  than the screen or past its edge, controls overlapping, text cut off and uneven gaps. `measure2.cjs` measured what I
  saw by eye: the write box, the Queue's *Now* line, the Details buttons, and the filter's pickers. Then **I looked at
  every screen myself**.
- **Checked against today's stories**: each finding that breaks what a story promised names it.
- The marked pictures (`marked/`) are made by `marked.cjs`. It draws red boxes, numbered, around the real elements.

## Broken

**B1 · An unanswered decision disappears after a later note** (breaks S-112 and S-122)
- **Where:** a story waiting for your decision (*Zuster ama*), after Claude posts any other comment about it.
- **What's wrong:** Claude's *DECISION* (A · Warm lantern, B · Blue lantern, "Calvin, which one goes in the game?") is
  still unanswered. But after a plain note from Claude a day later ("a note about the sheet. It asks nothing."), the
  story no longer waits for you. It says *Claude is reviewing* and *Stuck? No word from Claude for 25 hours*, the answer
  buttons are gone, and the list and the board stop counting it as yours. I checked it without the browser too: the same
  story is *wacht-op-jou* with the decision waiting, and *bij-claude* with nothing waiting once the note is added.
- **Should be:** S-112 says a question, to-do or READY "that nobody has answered yet means it waits for you, also when
  something else was said after it". S-122 says only command words move a story. The note has no command word, so the
  decision should stay open, with its answer buttons, until someone answers it.
- Pictures: [the story's top](marked/b1-decision-gone-top.png) (1 the status, 2 *Stuck?*), [the conversation](marked/b1-decision-gone-talk.png) (1 the decision, 2 the note after it).

## Wrong

**W1 · Who wrote a draft is said two ways**
- **Where:** a draft's page (*A sign for the tavern*), 390 px, and every size.
- **What's wrong:** the approval card says *A draft by Claude* and *Claude wrote this story for you*. The conversation
  under it says *You · Wrote this story: its text is above*. One of the two is wrong.
- **Should be:** the same writer in both places.
- Picture: [draft](marked/w1-draft-who.png) (1 the card, 2 the conversation).

**W2 · Writing a message at 320 px** (S-121)
- **Where:** the message box under a story, at 320 px. 390 px is better but still tight.
- **What's wrong:** S-121 keeps the line *Who is it for? Tap a name, or type @.* always next to the send button. At 320
  px that line gets a 37 px wide column and wraps over **8 lines**, one or two words each. The button, *Answer on S-1*,
  wraps onto **3 lines** and is 111 × 68 px. At 390 px the line is 63 px wide and 4 lines; at 430 px it's 103 px and 3
  lines.
- **Should be:** on a phone, the line on its own row under the names, or above the button, in one or two lines, and
  the button's words on one line.
- Picture: [320 px](marked/w2-write-box-320.png) (1 the line, 2 the button).

**W3 · The Queue's *Now* line loses its time** (S-116)
- **Where:** the Queue, the story being worked on now, on every phone.
- **What's wrong:** *S-1 · Claude (helper 1) · working on it since 11:16* is cut with *…*. Hidden: 109 px at 320, 51 px
  at 390, 11 px at 430. So *since when* is what you lose, and that's the part that tells you if it's moving.
- **Should be:** the time always in view: two lines, or a shorter line (*Helper 1 · since 11:16*).
- Pictures: [390 px](marked/w3-queue-now-390.png), [320 px dark](marked/w3-queue-now-320.png).

**W4 · A story's Details, not quite tidy** (S-115)
- **Where:** *Details* on a story's page, at 430 and 320 px.
- **What's wrong:**
  1. At 430 px the three buttons go two to a row at 164 px each, and *Move to the backlog* is wider than its button: its
     words touch the edge. S-115 promised their words on one line.
  2. A story that's alone in its lane (*1 of 1*) still shows the up and down arrows, and *Move up* can be tapped.
  3. *1 of 1 in In progress: picked up first* takes three lines at 320 px, and reads *in In progress*.
  4. *linked by you* sits alone on its own line under the Project picker, indented.
- **Should be:** buttons wide enough for their words (or one to a row at 430 px), no arrows when there's nothing to
  move past, a shorter line (*Only story in In progress*), and *linked by you* next to the picker's label.
- Pictures: [430 px](marked/w4-details-430.png) (1 the button, 2 the arrow, 3 the line, 4 *linked by you*), [320 px](marked/w4-details-320.png).

## Untidy

**U1 · The filter's pickers don't line up**
- **Where:** *Filter*, every size.
- **What's wrong:** *Priority*, *Assigned to* and *Written by* each start their picker right after their own label, so
  the three pickers start at 87, 117 and 107 px.
- **Should be:** the three pickers in one column, as *Project* and *Feature* are in a story's Details since S-115.
- Picture: [390 px](marked/u1-filter-pickers.png).

**U2 · The chain line at 320 px loses its number**
- **Where:** the yellow line on top of the list and the board, at 320 px.
- **What's wrong:** *1 story without word · 2 waiting for you over…*: the *4 h* is cut.
- **Should be:** the numbers kept; cut words before numbers (*2 waiting over 4 h*).
- Picture: [320 px](marked/u2-chain-line-320.png).

**U3 · No story found, but *Other messages* under it**
- **Where:** *Find a story* with no result.
- **What's wrong:** under *No story matches "zzzz nothing".* sits *Other messages (1)*, as if the search found that.
- **Should be:** nothing under an empty search. S-125, waiting for approval, removes this section anyway.
- Picture: [390 px](marked/u3-search-none.png).

**U4 · *Answer on S-1* when nobody asked anything**
- **Where:** the message box under a story that someone is working on (*Goblin*, Claude working on it).
- **What's wrong:** the button says *Answer on S-1*, though nothing was asked: you'd be starting a message, not
  answering. S-121's own words call it *Send*.
- **Should be:** *Send* (or *Send on S-1*), and *Answer* only when there's a question to answer.
- Picture: [390 px](marked/u4-answer-word.png) (1 the button, 2 the story's line: someone is working on it).

**U5 · A long column on a phone shows a card and a half**
- **Where:** the board at 320 px, a column with many stories (*Draft 26*).
- **What's wrong:** the column is about 310 px high and scrolls inside itself, so you see one card and half of the next.
  The page scrolls too, so you scroll inside a scroll. Only the half card shows there's more.
- **Should be:** the column as long as its cards on a phone (the page scrolls), or a clear *24 more* at its foot.
- Picture: [320 px](marked/u5-board-column-phone.png).

## Proposed follow-up stories (one line each, for Calvin to choose from)

1. **An unanswered decision stays open** until someone answers it, whatever is said after it (B1).
2. **The message box fits a small phone**: *Who is it for?* on its own row, and the button on one line, saying *Send* unless there's a question to answer (W2, U4).
3. **The Queue's Now line keeps its time** in view at every phone width (W3).
4. **A draft says who wrote it the same way** on its card and in the conversation (W1).
5. **Details, the last bits**: buttons as wide as their words at 430 px, no arrows for a story alone in its lane, shorter lane line, *linked by you* by its label (W4).
6. **Small tidy-ups**: the filter's pickers in one column, and the chain line keeps its numbers at 320 px (U1, U2).
7. **Long board columns on a phone**: show more cards, or say how many more (U5).
