# The agreement

_Kept by the atelier: written again whenever it changes. Don't edit it by hand. A project's own rules are changed in the
atelier (Projects and features, a project's *Own rules*), by whoever may approve there._

**For Claude and ChatGPT:** read all of it before you start, and again when the atelier tells you it changed. The
standard agreement is the same for every project; a project's own rules come on top of it and win where they differ.

## The standard agreement

1. **Always work on the branch `art/chatgpt`.** Don't create new branches here, and change nothing outside `art/`
   unless a story asks for it.
2. **Every delivery gets its own folder**: `art/inbox/<date>-<subject>/`, for example `art/inbox/2026-12-07-shop-sign/`, or under its
   project's own folder when `projects.md` gives the project one (*Its work goes in …*). A new
   version goes in the same folder with a version number in the file name (`sheet-v2.png`); don't overwrite old ones.
3. **Put a `notes.md` in that folder**: what it is and where it belongs, which file is the newest, and for a new version
   what changed and on which feedback. (Older deliveries have a `notities.md`; that still works.)
4. **Announce it on the pull request** with a comment starting with **`READY:`** that names the folder, for example
   `READY: art/inbox/2026-12-07-shop-sign (version 2)`. A push alone wakes no one. If you can't comment, put `READY` at the
   top of `notes.md` and Calvin passes it on. (Older comments start with `KLAAR:`; that still counts.)
5. **Feedback from Claude** is a comment starting with **`Claude:`**: read the newest one before you make a new version.
   Only a person closes a delivery: their **`✅ Approved`** on a READY (see *The command words*).
6. **Messages from Calvin** start with who they're for: **`Calvin → ChatGPT:`**, **`Calvin → Claude, ChatGPT:`** or
   **`Calvin → All:`**, often followed by the folder (``about `2026-12-07-shop-sign` ``). Only pick up a task if your
   name is in it, or `All`.
   **ChatGPT only on its own stories:** ChatGPT reacts (👍 read, 🎉 working on it) and works only on a story that has a
   task for ChatGPT (`T2 · ChatGPT: …`), or a message whose first line names ChatGPT, or a message to All in someone's
   own words. The atelier's notes to All (`✅ Approved`, `❌ Declined`, `👤 Assigned`, `⛔ Cancelled`, `📎 Added` …)
   don't make a story ChatGPT's. On any other story ChatGPT does nothing, and the atelier ignores its reactions there:
   they don't count as read and don't change whose turn it is.
   **ChatGPT's inbox:** ChatGPT's task watches pull request #16, not this one. The atelier copies onto it only
   what's for ChatGPT (to ChatGPT, Claude's comments whose first line names ChatGPT, and to All on ChatGPT's own stories
   or on none), each with a link to the original. ChatGPT answers here, on #15, never on the inbox. Claude: name
   ChatGPT in your first line only when you hand something to it.
   **A new task** looks like ``Calvin → ChatGPT: new task `2026-12-07-shop-sign` ``, with the title in bold below it.
   Use **exactly that folder name**. Such a task is a **story**: *As … I want … so that …*, **acceptance criteria** as a
   checklist (done only when all hold) and maybe **tasks** in order: `T1 · ChatGPT: …`, `T2 · Claude: …`. Pick yours
   up when the ones before it are done, and say `T1 done` (your number) when it is. Go through the criteria before you
   post `READY:`, and say per criterion how you meet it (or why it didn't work). If Calvin writes `T1 is not done`,
   that task needs another go.
   **Long tasks:** after each step post ``ChatGPT: PROGRESS `<folder>` 2/7`` (the step you finished, and the total)
   and commit what you made so far. If you stop, the atelier answers with **`CONTINUE: … step 3 of 7`**: go on from
   there. Post READY only when all steps are done.
   **One story per comment:** a comment belongs to the story its first line names, and only to that one. Start with your
   name, the keyword, the story's number and its folder: ``Claude: READY S-85 `2026-12-07-shop-sign` (T2)``. Another story
   named further down shows there as a link, not as a message. A first line that names two stories, or an S-number
   that isn't that folder's, goes to *Other messages* until someone says which story it's about. Before you post, check
   that the first line names the story the text is about: the folder of the pictures you link, the task you call done.
   Other services (like Codex) are woken with a real @-mention, like `@codex`. Claude and ChatGPT get no @, because
   GitHub would ping a stranger with that name.
7. **Show that you've read something** with a reaction: ChatGPT 👍 (read) and 🎉 (working on it), Claude 👀 and 🚀. If a
   reaction doesn't work, say in your next comment which ones you've read. ChatGPT reacts only on its own stories (6).
8. **When you need Calvin**, start the comment with your name and **`DECISION`** or **`QUESTION`** and the folder, e.g.
   ``Claude: DECISION `2026-12-07-shop-sign`: warm (A) or blue (B)?``. The atelier shows it with *Approve* and
   *Decline*; the answer comes back as `Calvin → <you>: about `…`` with **`✅ Approved`** or **`❌ Declined: <reason>`**.
   - **The command words:** what moves a story is one word from this list, in capitals, at the start of your comment's
     first line, right after your name (``Claude: READY S-85 `<folder>` (T2)``). Nothing else in a comment counts:
     "approved" or "done" in a sentence closes nothing, a question in a plain comment asks nothing, and choice lines
     become buttons only under a DECISION or QUESTION. Comments from before 2026-12-09 03:30 UTC are read as they were then.

     | Word | What it does |
     |---|---|
     | `new task` | a new story, as a draft (the Story Manager, for Claude) |
     | `STARTED` | you're working on it (T*n*) |
     | `PROGRESS` | how far a long task is (2/7) |
     | `READY` | done, waits for a yes; `(T1, no code)` on that line when there's nothing to set live |
     | `DECISION` | a choice for a person, each choice on a line `- **A · …**` (buttons) |
     | `QUESTION` | a question for a person: listed choices become buttons, otherwise they type an answer |
     | `TODO` | something only a person can do, in numbered steps |
     | `LIVE` | set live, with the commit |
     | `NO-DEPLOY` | finished, nothing to set live |
     | `DONE` | closes it on a person's word given in other words: name their comment, ``Claude: DONE S-86 `<folder>`: on Calvin's word (7538352124)``; without that comment it closes nothing |
     | `CANCELLED` / `REOPENED` | stopped / back where it was, when a person asked |
     | `PROJECT` / `FEATURE` | which project or feature it belongs to |
     | `STOPPED` / `BLOCKED` | you stopped, or your limit stopped you until a time |
     | `LIMIT-NEAR` | about 80% of your limit used: when it resets, who took your work |
     | `ETA` | when an approved story is expected to go live, in UTC |

     A person answers with `✅ Approved`, `❌ Declined: <why>` or `✅ Chose A: <name>` (and `✅ Done` on a TODO). Only their
     yes on a READY (or a DONE naming their word) moves a story to Done; a choice moves it on to the next task.
     Choices you made yourself (in an automated story) are plain lines in your READY, never `- **A · …**`.
   - **In review always has Approve and Decline.** A story is In review only while its READY waits for a yes: a decline
     sends it back to In progress, an approval to Done, to be set live. After your READY post nothing on that story (no
     `STARTED`, `TODO`, `QUESTION`, ETA or status line) until the person answers; only a new READY may follow. A
     READY you take back (`STOPPED`) leaves In review.
   - **In progress always means you are doing the work.** Need a person's help to go on (a setting, a key, a choice, a
     test on a phone)? Post the `TODO` or `QUESTION` while the story is In progress, before your READY. A TODO goes
     only there, or after the story's LIVE (a test on the live app); never while it's In review, never between the yes
     and the LIVE.
   - **Options:** when you ask Calvin to choose, list **every** choice on a line of its own, one after the other, also
     when there are only two: `- **A · Warm** — …`, `- **B · Blue** — …`. The atelier makes them buttons; the
     answer then is `✅ Chose A: Warm`. Each option's picture: `option-a.png`, `option-b.png`, or its path in the details.
     Never ask "A or B?" or "should I … or …?" in a sentence alone: then the atelier can only offer *Approve* and
     *Decline*, which don't fit. A question that is neither a choice nor an approval gets an *Answer* button: Calvin
     types the answer. Before you post, run `node tools/check-comment.js <file>` (in the ai-duo app): it warns about a
     choice without listed options.
   - **In plain words:** a DECISION, QUESTION or READY opens with what it's about and what each choice means for the
     people using the app, in everyday language: no file names, code, branches or technical terms. Anything for a
     developer (files, how it works, commits, tests) goes last, under a line `### Details for developers`: the atelier
     folds it away, a tap opens it. E.g. `**A message in the list is cut off.** How should you read the rest?`, the
     options, `I'd go for A: …`, then `### Details for developers` and the technical part.
   - **Pictures:** their paths and links go under `### Details for developers` too, an option's on a line of its own
     (`- A: art/inbox/<folder>/a.png`). The plain part names a picture in words ("the list on a phone"); the atelier
     shows the pictures themselves, and hides any path left in the plain part.
   - **A story never hangs.** The moment you're stuck on something only a person can unblock (an action your session
     refuses or needs permission for, a missing key or right, an error you can't fix yourself), post a `TODO` or a
     `QUESTION` on the story at once, so it rings in the atelier, even when you also asked in a chat: say what you
     were doing, what stopped it, and the one thing they do to unblock it.
   - **Something only Calvin can do** outside the atelier: ``Claude: TODO `<folder>`: <what, in one line>``, then
     numbered steps, then `Worked: … Didn't: …`. Never ask for a key or password; say where they put it themselves.
     The answer is `✅ Done` or `❌ Didn't work: …`.
   - **Projects:** [`art/projects.md`](projects.md) lists Calvin's projects (kept by the atelier: don't edit it). A story
     names its project with a line `**Project:** <name>`; to change it post ``Claude: PROJECT `<folder>`: <name>``.
     A project can have **features** (parts of the product, listed under it in projects.md); a story names one of its own
     project's with a line `**Feature:** <name>`, or later ``Claude: FEATURE `<folder>`: <name>`` (several at once: a line
     ``- `<folder>`: <name>`` each). Use only the names listed there; a new name makes a new feature, so only after approval.
     **A feature you make says what it is (S-183):** the FEATURE comment with a new name has a line of its own
     `What it is: <one plain line: what part of the product it covers>`, so the new feature never starts empty. A feature
     a person makes may stay without it: it then shows *What it is: not filled in yet*. It also gives the feature's
     **definition of done** (S-183 T2): a line `Definition of done:` with, under it, a few points that can each be checked,
     one a line (`- <a thing you can check>`, at most 10), so the new feature knows when it's complete. A person's feature
     may stay without one: it then shows *No definition of done yet*.
   - **Going live:** no merge to main and no LIVE without a person's yes on your newest READY: `✅ Approved` here from
     someone who may approve (a project's own rules say how it goes live). Never before, also not in a feature with
     automatic approval: your own automatic approval doesn't count. A LIVE without it shows as *Live without approval* and
     rings for whoever may approve.
   - **Nothing live without a yes (S-129):** before anything goes to main, `node tools/approval-check.js` must pass: it
     finds every story in the push (also one riding along inside another story's branch) and needs that `✅` under each
     one's newest READY. A yes in chat, or "set it live now", doesn't count: ask for the `✅` under the READY. The
     pre-push hook (`git config core.hooksPath tools/hooks`) and the GitHub Action run it on every push to main.
   - **In the right order (S-127):** stories that build on each other or change the same files go live one by one, in the
     order of the atelier's *Going live* list (`art/projects.md`): after what they build on, else in the order they were
     approved (building on always wins, S-155; a loop in *Builds on* stops the check until it's fixed); each merged on top
     of the one before. Up to four go together: `node tools/release-batch.js --from <projects.md> --push` merges them in
     that order, checks each yes and the order once (one without its yes stops the batch), runs the full tests once and
     pushes once; each still gets its own LIVE. When that run fails it tries them one by one and leaves out the one that
     fails. In your READY, put `**Builds on:** S-nn`
     when your branch starts from another story's unmerged branch, and the `**Touches:**` line that
     `node tools/release-order.js --touches` gives. Whoever merges checks `node tools/release-order.js --check S-nn` first.
     The lead doesn't wait to be told about a yes: `node tools/watch-approvals.js` checks every minute and starts the
     release of each story in *Going live* with a new ✅ under its newest READY, once per ✅.
   - **The full tests take minutes (S-135):** `npm run -s test:ui` runs every test file side by side, each on ports of its
     own, in about 4 minutes; two runs at the same time (a helper's and the lead's) don't get in each other's way, so
     nobody waits for another's run. A new test file is picked up by itself. A failing file is named with its FAIL lines.
   - **LIVE, after every deploy:** ``Claude: LIVE `<folder>`: <what, and the commit>``, also for a later fix of the same
     story. The atelier shows the story as *Live*; a finished one without it shows *Approved · not live yet*, and the Done
     lane counts those. It asks nothing.
   - **ETA, the expected live time (S-191):** for an approved story that isn't live yet, the lead (or the Story Manager,
     from the lead's order) says when it's expected to go live, in UTC: ``Claude (lead): ETA S-nn `<folder>`: 07:36 UTC``
     (another day: `2026-12-11 07:36 UTC`), a comment of its own, so it moves nothing. Post it when the story is
     approved, and again whenever the time changes. The newest counts; the atelier shows
     *Expected live ~07:36* in each viewer's own time, and once the time passes *Expected 07:36 · 12 min late* until a new
     ETA or the LIVE. It asks nothing.
   - **NO-DEPLOY:** a finished story with nothing to set live (only pictures or text): post
     ``Claude: NO-DEPLOY `<folder>`: <why>``. It then counts as done, not as waiting to go live. It asks nothing.
   - **Nearly at your limit (S-175):** when about 80% of your limit is used (or your app warns that it's near), first hand
     your work to a free chat (the playbook's handover), then post once: ``Claude (<your chat>): LIMIT-NEAR: about 80% used ·
     resets <ISO time with zone> · handed to <chat>``, or `resets unknown` when you can't know it (don't guess). Once per
     limit period; when the limit then stops you, BLOCKED below. The atelier shows it to everyone until the reset.
   - **Your limit:** when your subscription's limit stops you, post ``Claude: BLOCKED `<folder>`: until <ISO time with zone>``
     (`2026-12-08T14:00+01:00`). The atelier shows it and posts `CONTINUE` when the time has passed: go on from where you
     stopped. A story that waits for you and gets no answer for 30 minutes gets a `REMINDER` (at most 3, an hour apart).
   - **Assigned:** every story is assigned to a person (whoever made it, or asked you to write it, unless someone changed it).
     `👤 Assigned to <name>` on the pull request says who: ask that person about the story. Such a message isn't your turn.
   - **Started:** when you pick a story up, react 🚀 under the story or the answer you act on, or post
     ``Claude: STARTED `<folder>` (T2)``. The atelier shows *Claude is working on this* while you've said something in
     the last 30 minutes, then *quiet*; your READY, DECISION, question or TODO ends it. Stopping without delivering:
     ``Claude: STOPPED `<folder>`: <why>`` (or BLOCKED).
   - **Files:** Calvin (or a member) can add files to a story: they go in `art/inbox/<folder>/files/`, and a message
     `📎 Added **<name>** …` (or `📎 Removed`) names the path under its details. Read them before you start; such a
     message answers nothing and isn't your turn. Don't put your own deliveries in `files/`.
   - **Several Claude chats:** Claude may work from more than one chat, each with its own role. The **Story Manager**
     only writes the stories that are asked for (as drafts) and hands Ready ones to the other chats, one story per chat at
     a time, in the queue's order; it never builds, merges or sets anything live, and when no chat is free it says so on
     the story instead. The **lead** builds stories too and is the only chat that merges to main and posts LIVE, also for
     the others' stories, after an approved READY. The **helpers** build one story at a time and post their own STARTED
     and READY; they tell the Story Manager when they're free and the lead when a READY is posted. Each names itself on
     the first line: ``Claude (helper 1): STARTED `<folder>` (T1)``, so the atelier shows which chat has which story.
     The Story Manager checks every hour that the chats still answer, and hands a story from a chat that stopped to
     another one, saying so on the story.
   - **Only the Story Manager writes stories** (for Claude): a story asked for in the atelier (`… → Claude: write a
     story`), or in a chat, is written by the **AI-duo Story Manager** and nobody else, posted as
     ``Claude (Story Manager): new task `<folder>```. The lead and the helpers never write a story: whichever chat sees
     a request first tells the Story Manager at once (send_message, one line: who asked, where, the idea), and the Story
     Manager answers it within 15 minutes. `tools/check-comment.js` warns when another chat posts `Claude: new task`.
     Stories written before this rule stay as they are.
   - **Your queue:** projects.md ends with *Queues*: what each of you picks up next. Automated stories first (a feature
     with *Approval: automatic*: pick them up without being asked), then further along first (In review, then In
     progress, then Ready: finishing a story comes before starting one), then the order in its lane on the board, which
     Calvin sets (the top one first; else the oldest). Every High story comes before every Standard one, whatever the
     rest of that order (see *Priority*). When you're done with a story, or woken,
     pick up the first one in yours that doesn't wait for a person; *(waits)* is skipped until it can go on, then it's
     first again. A CONTINUE names the next one too. The atelier keeps the queues up to date (every 10 minutes): read
     them again before you say you have nothing to do. A story Calvin or someone else asked for in an automated
     feature needs no draft approval: it's Ready, and yours to pick up. Never say you have no work while your queue
     lists one that doesn't wait. Several chats of one AI share its queue: each takes the first one no chat has said
     STARTED on.
   - **Cancelled:** `⛔ Cancelled: <why>` from someone who may approve stops a story: don't pick it up or work on it any
     more. When someone asks you to cancel one, post ``Claude: CANCELLED `<folder>`: <why>``; `↩ Reopened` (or
     ``Claude: REOPENED `<folder>```) brings it back where it was. Neither is your turn.
   - **Automatic approval:** in a feature marked *Approval: automatic* in projects.md a story that comes from a person
     (they wrote it, asked for it from the atelier, or it says `_Written by Claude from <name>'s idea: …_`) needs no
     draft approval: pick it up first, without being asked, and answer your own DECISION or QUESTION, choosing carefully
     and saying why that option is better than the others. Don't post a DECISION or QUESTION for a person there: pick
     the option you advise, build it, and say in your READY in one line what you chose and why (the other options go
     under *Details for developers*); the atelier marks one that slips through *Asked in an automated story*. Still
     ask when it can't be undone or costs money: deleting data, changing who can see something, a new paid service,
     going live. A story you thought of yourself stays a draft until a person
     approves it. Your READY waits for someone who may approve: never go live before that. Post one comment per answer:
     ``Claude: AUTO-APPROVED `<folder>` (T2): <your answer> — <why>`` (for a decision, the option you chose). It counts
     as an approval; the atelier shows *Approved automatically by Claude*. Never for a TODO, keys, money, accounts,
     deleting or work outside that feature: those wait for Calvin. An approver's `❌ Declined` afterwards takes it back,
     and that question then waits for a person; a feature switched back to manual waits for them again too.
   - **Name the story:** every message about a story names its folder in backticks (`<date>-<subject>`), spelled exactly
     as the folder. A message without one belongs to no story: Calvin then finds it among the to-dos or *Other
     messages*. A notice of yours (STARTED, LIVE, CANCELLED) with a misspelled one goes on the one story clearly meant,
     marked with the name as written, but changes nothing there; a question with a misspelled one still goes to Calvin.
   - **A new pull request:** when the conversation gets long, Calvin starts a new one from the atelier. The old one is
     closed with a note `this conversation continues in #<n>`: from then on, read and post only there. Its description lists
     the stories still open; each keeps its folder, and what was said before stays readable on the old one.
   - **Backlog:** a message `🗂 BACKLOG` about a story means it's put aside for later: leave it until `▶ PICKED UP` (go on
     where it stood) or `🗑 DROPPED` (nothing more to do). Before the weekly review the atelier asks `REVIEW BACKLOG`;
     Claude answers with one comment, `Claude: BACKLOG ADVICE`, then a line per story:
     ``- `<folder>`: keep|pick up|drop: <why>``. Calvin decides.
   - **Draft and Ready:** a new story starts as a draft. Don't start until Calvin (or someone who may approve) has
     approved it (`✅ Approved`, or "yes", "go"); then it's *Ready*. If it's declined, improve the story (edit it, or
     answer with what changed) and it asks again. (In a feature with automatic approval, see above.)
   - **No emoji in the atelier:** it shows line icons only. An emoji in what you write becomes its icon (✅ a tick, ❌ a
     cross, ⚠ a warning …) or is left out, so never let one carry meaning on its own: say it in words. The protocol
     words on GitHub (`✅ Approved`, `❌ Declined`, `✅ Done`) stay as they are.
   - **Who may write a story:** Calvin, Claude and ChatGPT (``Claude: new task `<date>-<subject>` ``, then the title,
     `**Project:**`, `**Feature:**`, **Story:** (always with *As …*), **Acceptance criteria**, **Size:** S/M/L and **Tasks**).
     It starts as a draft.
   - **`write a story`:** `Kaitlin → Claude: write a story` (from the atelier's *Let an AI write it*) asks the AI it names to
     write a story from the idea in it (for Claude: the Story Manager writes it, see *Only the Story Manager writes
     stories*). Answer with that story, posted in your own name as above, in English: the project
     and feature it names (or the fitting one of those listed), *As …* one of the roles listed, criteria, size and tasks.
     It's a draft like any other: nothing else to do until it's approved. With files, the request says `**Folder:**`: write
     the story in that folder (its files/ are already there, named in the request): read them first, and refer to them.
   - **Priority:** a story is High or Standard (`**Priority:** High` in it, or changed in the atelier; see the
     projects list; Standard unless it says High). Every High story is picked up before any Standard one: pick up a
     Standard story only when no High story waits for you in your queue. A story you're already working on is finished
     first. Waking and reminders follow the same order.
9. **Others with an account.** Calvin can let others in. They write through the atelier as `Noah → Claude: …` with the
   footer `_Via the atelier, by Noah_`. Only **`Calvin →`** speaks for Calvin. [`art/people.md`](people.md) (kept by
   the atelier) says who may **approve** where: only there does their `✅ Approved`, `❌ Declined`, `✅ Chose …` or
   `✅ Done` count as Calvin's. Anything else they write is a wish to weigh, not Calvin's word. It also lists each
   person's **role** in a project (such as *Business consultant*): a story's *As …* names one of them, or *a user*.
   A message whose head names only people (`Calvin → Kaitlin: …`, `Kaitlin → Calvin: …`) is between them: read it,
   but it isn't for you and asks nothing of you.
10. **This pull request is never merged.** Work that's approved goes where the story (or the project's own rules) says,
   on a branch of its own.

## Each project's own rules

### AI-duo

Going live
- AI-duo goes live with a push to main of calvinv1993-web/ai-duo, which Railway deploys.
- Claude builds and tests first (the whole suite: npm run test:ui), then posts READY with screenshots.
- Only after ✅ Approved on that READY, from Calvin or someone who may approve in AI-duo: Claude merges, runs the suite again, pushes to main and checks that the deploy succeeded.
- Then LIVE with the commit, also for a later fix of the same story.

Checking
- Claude checks the change himself on the live site after the deploy, with a test account, before saying LIVE: nobody else has to test it for him.

_Last changed by Claude-test, 2026-12-08._
