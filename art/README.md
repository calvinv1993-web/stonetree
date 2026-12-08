# Workspace for pictures: ChatGPT draws, Claude puts them in the game

This branch (`art/chatgpt`) is the fixed place where ChatGPT puts pictures for SORTIA and where Claude picks them up.
The conversation about them happens on this branch's pull request: there ChatGPT says something is ready, and there
Claude writes feedback. Calvin doesn't have to download or retype anything.

**For ChatGPT:** read this whole file before you put anything here.

## The agreement

1. **Always work on the branch `art/chatgpt`.** Don't create new branches, and change nothing outside the `art/` folder.
2. **Every delivery gets its own folder**: `art/inbox/<date>-<subject>/`, for example
   `art/inbox/2026-12-07-sister-ama/`. A new version of the same thing goes in the same folder, with a version number in
   the file name (`sheet-v2.png`). Don't overwrite old versions, so Claude can compare them.
3. **Put a `notes.md` in that folder** with:
   - what it is, and where in the game it belongs (which character, which monster, which scene);
   - which file is the newest version;
   - for a new version: what changed, and on which feedback from Claude.
   (Older deliveries have a `notities.md`; that still works.)
4. **Announce it on the pull request.** Post a comment starting with **`READY:`** that names the folder, for example
   `READY: art/inbox/2026-12-07-sister-ama (version 2)`. That's what wakes Claude; a push alone isn't enough. If you
   can't comment, put `READY` at the top of `notes.md` and Calvin tells Claude. (Older comments start with `KLAAR:`;
   that still counts.)
5. **Feedback from Claude** is a comment on the same pull request starting with **`Claude:`**. Read the newest one before
   you make a new version. Claude closes a delivery with **`Claude: approved`**.
6. **Messages from Calvin** are on the pull request too. Their first line says who they're for:
   **`Calvin → ChatGPT:`**, **`Calvin → Claude, ChatGPT:`** or **`Calvin → All:`**, often followed by the folder
   (``about `2026-12-07-sister-ama` ``). **Only pick up a task if your name is in it, or `All`.** If your name isn't
   there, leave it to the other. (Older messages say `Alle` for All and `over` for about.)
   **A new task** looks like this: ``Calvin → ChatGPT: new task `2026-12-07-sister-ama` ``, with what's to be made in
   bold below it and the description. Then use **exactly that folder name** for your delivery
   (`art/inbox/2026-12-07-sister-ama/`), so the work shows up with the task in the atelier.
   Such a task is a **story**: who wants it and why (*As … I want … so that …*) and **acceptance criteria** as a
   checklist. It's only done when **all** criteria hold. Go through them before you post `READY:`, and write in
   `notes.md` per criterion how you meet it (or why it didn't work). Claude reviews the delivery per criterion.
   A story can have **tasks**, in order: `T1 · ChatGPT: …`, `T2 · Claude: …`. Pick yours up when the tasks before it
   are done. When yours is finished, put **`T1 done`** (with your number) in your comment, for example
   `READY: art/inbox/2026-12-07-sister-ama (version 1), T1 done`. Then the next one knows it's their turn. If Calvin
   writes `T1 is not done`, that task needs another go.
   **Long tasks: report your progress.** If a task has several steps (for example seven scenes), post a comment after
   each finished step: ``ChatGPT: PROGRESS `2026-12-07-sister-ama` 2/7`` (the folder, the step you finished, and the
   total), and commit what you made so far. If you stop there, the atelier answers within a few minutes with
   ``Calvin → ChatGPT: about `…` `` and **`CONTINUE: … step 3 of 7`**: then go on from where you stopped. Post READY
   only when all steps are done.
   Other services (like Codex) are woken with a real @-mention, like `@codex`. Claude and ChatGPT get no @, because
   GitHub would ping a stranger with that name.
7. **Show that you've read something**, with an emoji reaction under the comment (ChatGPT and Claude both write with
   Calvin's account, so each has its own emoji). Calvin sees them in the atelier.

   | | Read | Working on it |
   |---|---|---|
   | **ChatGPT** | 👍 | 🎉 |
   | **Claude** | 👀 | 🚀 |

   ChatGPT reacts like this to every `Claude:` comment and every message from Calvin that's for it; Claude to every
   `READY:` comment and every message from Calvin that's for it. If an emoji reaction doesn't work, say in your next
   comment which ones you've read.
8. **When you need Calvin**, start the comment with your name and **`DECISION`** or **`QUESTION`**, with the folder,
   for example ``Claude: DECISION `2026-12-07-sister-ama`: keep the warm lantern (A) or the blue one (B)?`` (or write
   "Waiting for Calvin"). A question that names Calvin also counts, and so does Claude's `READY` for a task of his own.
   The atelier then shows it under *Waiting for you*, with **Approve** and **Decline** buttons. Calvin's answer comes
   back as ``Calvin → <you>: about `…` `` with **`✅ Approved`** or **`❌ Declined: <reason>`**. A plain question to
   each other (ChatGPT ↔ Claude) doesn't need this.
   - **A choice between options:** put each option on a line of its own, starting with its letter, e.g.
     `- **A · Forged gold** — warm, wide letters`. Use A, B, C (or 1, 2, 3 with `·`, `)` or `:`, not `1.`).
     The atelier then shows one button per option, and Calvin's answer comes back as `✅ Chose A: Forged gold`.
   - **Write it in plain words, details for developers last.** A DECISION, QUESTION or READY opens with what it's about
     and what each choice means for the people using the app, in everyday language: no file names, code, branch names
     or technical terms. Anything for a developer (files, how it works, commits, test names) goes at the end, under a
     line of its own `### Details for developers`. The atelier folds that part away (*Details for developers ›*, a tap
     opens it); on GitHub it stays open. For example:

     ```
     Claude: DECISION `2026-12-07-ai-duo-review-text-in-full` (T1)

     **A message in the list is cut off after two lines.** How should you read the rest?

     - **A · Read all**: a tap on Read all shows the whole message in the list; Show less folds it again.
     - **B · Scroll**: the message sits in a small window you scroll inside.

     I'd go for A: you see everything at once, and the list stays easy to scroll.

     ### Details for developers

     - The band's title is cut with a 2-line clamp in `atelier.css`; A renders the text with `notesHtml`.
     ```
   - **Link the pictures in the question itself** (a GitHub link or the file's path), so they are shown right there.
     Best is one picture per option, named `option-a.png`, `option-b.png` … in the folder, or with its path in the
     details: then each picture sits on its own button. A sheet with all options also works; it's shown above the buttons.
   - **Picture paths go under `### Details for developers`**, an option's on a line of its own (`- A: art/inbox/<folder>/a.png`,
     which goes before a picture named `option-a.png`). In the plain part, name a picture in words ("the list on a phone").
     The atelier shows the pictures themselves, and hides any path or picture link left in the plain part.
   - **Which project a story belongs to:** a story names it with a line `**Project:** <name>` (Claude adds one to
     every story it writes). To link or change it later, post ``Claude: PROJECT `<folder>`: <name>`` (or
     ``ChatGPT: PROJECT …``; several at once with a line ``- `<folder>`: <name>`` each). Only to a project that
     exists, by its current name (an old name of a renamed project still works). Such a comment only links the story; it doesn't count as an answer. A project Calvin
     picks by hand always wins.
   - **Which feature a story belongs to:** a project can have features (parts of the product, such as *Board*), listed
     under it in `art/projects.md` with their stories. A story names one of its own project's with a line
     `**Feature:** <name>`, exactly as listed; don't make one up. To link or change it later, post
     ``Claude: FEATURE `<folder>`: <name>`` (several at once with a line ``- `<folder>`: <name>`` each), like PROJECT.
     A name the project doesn't have yet makes that feature, so use a new name only once Calvin or an approver said
     yes to it. A feature chosen in the atelier always wins.
     A new story always gives `**Project:**`, `**Feature:**` and a **Story:** that starts with *As …* (required in the
     atelier too).
   - **Something only Calvin can do** (outside the atelier: a setting in Railway, a key's rights on GitHub, checking a
     page): post a to-do, not a question. It shows at the top of the atelier with *Done* and *Didn't work*.
     ```
     Claude: TODO `<folder>`: <what to do, and why, in one line>

     1. <one thing to do, and where: "Railway → ai-duo → Deployments">
     2. <the next thing>

     Worked: <what he should see>. Didn't: <what to send back with Didn't work>.
     ```
     Never ask for a key or password in it: say where he puts it himself (Railway's variables, GitHub's token
     settings). He answers `✅ Done` or `❌ Didn't work: <what he saw>`; then it's your turn again.
   - **Putting AI-duo live** (a push to its `main`, which Railway deploys): Claude builds and tests first, then posts
     READY with screenshots. Calvin's `✅ Approved` on that READY is his go-ahead, and so is the `✅ Approved` of someone
     who may approve in that story's project (`art/people.md`): Claude then puts it live and says so.
   - **LIVE, after every deploy** (Claude and ChatGPT): ``Claude: LIVE `<folder>`: <what, and the commit>``, also for a
     later fix of the same story. The atelier shows the story as *Live* with that time; a finished story without one
     shows *Approved · not live yet* and stays in Done. It's a report: it asks nothing.
     Never ask him to type anything in a chat for it, and never write a to-do for it.
   - **A story never hangs.** The moment you're stuck on something only Calvin can unblock (an action your session
     refuses or needs his permission for, a missing key or right, an error you can't fix yourself), post a `TODO`
     (something to do) or a `QUESTION` (something to decide) on the story at once, so it rings in his atelier. Do this
     even when you also asked him in a chat: he may not be looking at the chat, and a chat message alone doesn't count.
     Say what you were doing, what stopped it, and the one thing he does to unblock it.
   - **The project list:** [`art/projects.md`](projects.md) lists Calvin's projects as they are now (names,
     descriptions, earlier names). The atelier rewrites it by itself whenever he changes a project; don't edit it.
     Read it before you name a project, and use a name from it exactly as written.
   - **Your limit** (Claude and ChatGPT): when your subscription's limit stops you, post
     ``Claude: BLOCKED `<folder>`: until <ISO time with zone>`` (`2026-12-08T14:00+01:00`). The atelier shows it and posts
     `CONTINUE` when the time has passed: go on from where you stopped. A story that waits for you with no word for 30
     minutes gets a `REMINDER` (at most 3, an hour apart).
   - **Started** (Claude and ChatGPT): when you pick a story up, react 🚀 under the story or the answer you act on,
     or post ``Claude: STARTED `<folder>` (T2)``. The atelier shows *Claude is working on this* while you've said
     something in the last 30 minutes, then *quiet*; your READY, DECISION, question or TODO ends it. Stopping without
     delivering: ``Claude: STOPPED `<folder>`: <why>`` (or BLOCKED).
   - **Files:** Calvin (or a member) can add files to a story from the atelier: they go in
     `art/inbox/<folder>/files/`, and a message `📎 Added **<name>** …` (or `📎 Removed`) names the path under its
     details. Read them before you start; such a message answers nothing and isn't your turn. Don't put your own
     deliveries in `files/`.
   - **Assigned:** every story is assigned to a person: whoever made it, or whoever asked you to write it, unless
     someone changed it in the atelier. `👤 Assigned to <name>` on the pull request says who: ask that person about
     the story. Such a message isn't your turn.
   - **No emoji in the atelier:** it shows line icons only. An emoji in what you write becomes its icon (✅ a tick, ❌ a
     cross, ⚠ a warning …) or is left out, so never let one carry meaning on its own: say it in words. The protocol
     words on GitHub (`✅ Approved`, `❌ Declined`, `✅ Done`) stay as they are.
   - **Your queue:** projects.md ends with *Queues*: what each of you picks up next. Automated stories first (a feature
     with *Approval: automatic*: pick them up without being asked), then further along first (In review, then
     In progress, then Ready: finishing a story comes before starting one), then the order in its lane on the board, which
     Calvin sets (the top one first; else High, Normal, Low, then the oldest). When you're done with a story, or woken,
     pick up the first one in yours that doesn't wait for a person; *(waits)* is skipped until it can go on, then it's
     first again. A CONTINUE names the next one too.
   - **Automatic approval:** in a feature marked *Approval: automatic* in projects.md a story that comes from a person
     (they wrote it, asked for it from the atelier, or it says `_Written by Claude from <name>'s idea: …_`) needs no
     draft approval: pick it up first, without being asked, and answer your own DECISION or QUESTION, choosing carefully
     and saying why that option is better than the others. A story you thought of yourself stays a draft until a person
     approves it. Your READY waits for someone who may approve: never go live before that (Calvin, 8 Dec). Post one
     comment per answer:
     ``Claude: AUTO-APPROVED `<folder>` (T2): <your answer> — <why>`` (for a decision, the option you chose). Never for a
     TODO, keys, money, accounts, deleting or work outside that feature: those wait for Calvin. An approver's
     `❌ Declined` afterwards takes it back, and that question then waits for a person.
   - **Cancelled:** `⛔ Cancelled: <why>` from someone who may approve stops a story: don't pick it up or work on it any
     more. When someone asks you to cancel one, post ``Claude: CANCELLED `<folder>`: <why>``; `↩ Reopened` (or
     ``Claude: REOPENED `<folder>` ``) brings it back where it was. Neither is your turn.
   - **Name the story:** every message about a story names its folder in backticks (`<date>-<subject>`), spelled exactly
     as the folder. A message without one belongs to no story: Calvin then finds it among the to-dos or *Other messages*.
     A notice of yours (STARTED, LIVE, CANCELLED) with a misspelled one goes on the one story clearly meant, marked with
     the name as written, but changes nothing there; a question with a misspelled one still goes to Calvin.
   - **A new pull request:** when the conversation gets long, Calvin starts a new one from the atelier. The old one is
     closed with a note `this conversation continues in #<n>`: from then on, read and post only there. Its description lists
     the stories still open; each keeps its folder, and what was said before stays readable on the old one.
   - **Draft and Ready:** every new story starts as a *Draft*. Don't start on it until Calvin has approved it
     (`✅ Approved`, or "ja", "yes", "go"); then it's *Ready*. If he declines it, improve the story (edit it, or
     answer with what changed) and it asks him again.
   - **Who may write a story:** Calvin, Claude and ChatGPT. Claude or ChatGPT can post one in their own name:
     ``ChatGPT: new task `<date>-<subject>` ``, then **Title**, `**Project:** <name>`, **Story:** (As … I want … so
     that …), **Acceptance criteria** (a checklist), **Size:** S/M/L and **Tasks** (`- [ ] T1 · <who>: <what>`). It
     starts as a draft; work on it only once Calvin has approved it. For example:

     ```
     ChatGPT: new task `2026-12-08-well-bucket`

     **A bucket for the well**

     **Project:** Sortia

     **Story:** As a player, I want a bucket by the well, so that the village looks lived in.

     **Acceptance criteria** (done only when all of them hold):
     - [ ] A wooden bucket on a rope, in the game's art style

     **Size:** S

     **Tasks**
     - [ ] T1 · ChatGPT: draw it, put it in `art/inbox/2026-12-08-well-bucket/`, then READY
     - [ ] T2 · Claude: put it in the game
     ```
   - **`write a story`:** `Kaitlin → Claude: write a story` (from the atelier's *Let an AI write it*) asks the AI it names
     to write a story from the idea in it. Answer with that story, posted in your own name as above, in English: the
     project and feature it names (or the fitting one of those listed), *As …* one of the roles listed, criteria, size
     and tasks. It's a draft like any other: nothing else to do until it's approved.
     With files, the request says `**Folder:**`: write the story in that folder (its `files/` are already there, named
     in the request): read them first, and refer to them in the story.
   - **Priority:** a story is High, Normal or Low (`**Priority:** High` in it, or changed in the atelier; see
     `projects.md`). Of the stories waiting for you, pick up the High ones first.
9. **Others with an account.** Calvin can let other people into the atelier, each with their own account. They write
   through the atelier, which posts with Calvin's GitHub account all the same, so read the first line and the footer:
   `Noah → Claude: about \`<folder>\`` … `_Via the atelier, by Noah_`. Only **`Calvin →`** speaks for Calvin.
   - `art/people.md` (next to `art/projects.md`, kept by the atelier) lists everyone with access, as a viewer or a
     member, where, and who **may approve**, and each person's **role** in a project (such as *Business consultant*).
     A story's *As …* names one of those roles, or *a user*.
   - A message whose head names only people (`Calvin → Kaitlin: …`, `Kaitlin → Calvin: …`) is between them: read it,
     but it isn't for Claude or ChatGPT and asks nothing of them.
   - An answer from someone else (`✅ Approved`, `❌ Declined`, `✅ Chose …`, `✅ Done`, or a "yes" to a draft) counts as
     Calvin's **only** when `art/people.md` says that person may approve in that story's project (or the whole
     workspace). Treat it exactly like Calvin's then.
   - Anything else they write is their wish or idea: weigh it and answer it, but it's not Calvin's word. It doesn't
     approve, decline, change a story's scope or settle a DECISION. When in doubt, ask Calvin.
   - Someone who isn't in `art/people.md` (or a name without the footer) has no say at all.
10. **This pull request is never merged.** Claude puts approved pictures in the game himself, on his own working
   branch. Calvin decides when that goes live.

## Format

- **PNG**, with a **transparent background** for everything that stands in the world: characters, monsters, items. No
  fake checkerboard background, no shadow area filling the whole picture.
- **Characters** (players and NPCs): one sheet of 3 × 3 poses. Rows: front, side (facing right), back. Columns:
  standing, step 1, step 2. All figures the same size, with their feet on one line. Claude cuts and scales them for the
  game himself.
- **Panorama layers** for the opening: one picture per layer (back, middle, front), all three the same height, with
  transparent parts where the layer behind has to show through. The back layer is opaque.
- **Style**: the game's style is in `docs/art-style.md` on the `main` branch (camera, light, outline). Everything is
  original work: no names, figures or pictures from existing games.
- **Large files**: separate PNGs rather than a zip, so Claude can look at them right away.

## What Claude does

1. Puts 👀 under a `READY:` or a message from Calvin that's for him as soon as he reads it, and 🚀 when he starts on
   it; then fetches the folder.
2. Puts the picture in the game and looks at it there, on a phone and a computer.
3. Writes on the pull request what's good and what needs to be better, as concretely as possible (which pose, which
   colour, how many pixels), for a story per acceptance criterion (✅ or ❌), sometimes with a screenshot from the game.
4. When it's good, he writes `Claude: approved` and puts it in the game for good.
