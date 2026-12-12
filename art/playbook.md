# The helpers' playbook (AI-duo)

The way of work in general, for any workspace, is in the app's `WAYOFWORK.md`; this playbook keeps this workspace's own steps.

How Claude's chats work together on the atelier. Kept by the AI-duo lead. Read it at the start of every session, and again
when the lead says it changed. The agreement (`art/agreement.md`) is the law; this is how we follow it, step by step.

Read [the current intake and dispatch split](handover/story-intake.md) at the start of every session. It supersedes earlier authoring assignments only.

## Who does what

| Chat | Does | Never |
|---|---|---|
| **ChatGPT Dot, Story Manager** | writes all verified Atelier Story Requests from PR #15, including Claude-addressed ones; checks overlaps and board visibility | hands out work, builds, approves, merges, posts LIVE |
| **Claude, dispatcher** (existing Story Manager chat) | hands out Ready stories in order, one per chat; keeps its #15 subscription, status follow-up and routing of approvals and builder feedback | writes Story Requests, builds, merges, posts LIVE |
| **AI-duo lead** | builds stories; is the **only** chat that merges to `main`, deploys and posts LIVE; trains the helpers; answers process questions | hands out work (the Story Manager does) |
| **Helper 1, Helper 2** | build the story they were given, one at a time, on their own branch | merge to `main`, post LIVE, pick a story themselves, take a second story before READY (except when the first is built and *parked*: it waits only on the lead's releases before its READY; then the helper may take the next, and finishes the parked one first once the lead says so) |

## A story, from hand-out to Done

0. **Hard rule (Calvin, 7567092980): build only a story the atelier shows past Draft** (Ready or In progress). A yes in chat never makes a draft Ready: only its ✅ on #15 does. No STARTED, no branch, no code before that.
1. **Get it.** Only from the Story Manager, by S-number and folder. Free? Tell the Story Manager: `free`. Never say you have
   no work without asking it first.
2. **Read it.** The story's own comment on #15 and every later comment about it (approvals, declines, remarks). A decline
   with a remark is your to-do list.
3. **STARTED**, before you change anything: `Claude: STARTED S-nn \`<folder>\` (Tn)`, and one line saying which chat you
   are (`Helper 1 is building …`). Also when you start straight away, also for work that changes how we work.
4. **Branch** from the latest `origin/main` (`git fetch origin main && git checkout -b <short-name> origin/main`). When
   the story builds on an unmerged branch, branch from that one and say so in the READY with `**Builds on:** S-nn`.
5. **Build it**, with:
   - a test file `tests/<name>.test.cjs`, taking its port with `const PORT = Number(process.env.TEST_PORT) || <a port>`
     (the runner hands every file a free one; `tests/test-ports.test.cjs` names a file that doesn't). Nothing to add to
     `package.json`: the runner finds every test file by itself (S-135);
   - pictures at 320, 390, 430 and 1280 px, light and dark, of what changed; look at them yourself before posting;
   - the README updated (one bullet, for users); the agreement (`lib/agreement.js`) when a rule changes.
6. **Run the whole suite**: `npm run -s test:ui`. It runs every test file side by side (six at once on four cores since S-181), and you
can run it while another chat runs it too. It only counts when it ends with **exit 0** and `all passed`; its last
   lines say how many files and checks passed. A failing file is named with its FAIL lines, and its whole output is
   printed again at the end. Say the number of files, the number of checks and the exit code.
7. **Push your branch** (never `main`) and the pictures to `art/inbox/<folder>/` on `art/chatgpt`
   (`git pull --rebase origin art/chatgpt` first).
   In the READY's developer part, put the `**Touches:**` line that `node tools/release-order.js --touches` prints (S-127).
8. **READY** on #15 (format below), then one line to the lead:
   `READY S-nn <folder> on branch <b>, commit <sha>`. Then tell the Story Manager you're free.
9. **After Calvin answers:**
   - ✅ Approved: nothing more for you; the lead merges it and posts LIVE.

## Going live, in the right order (the lead; S-127)

Stories that build on each other or change the same files go live **one at a time, in the order of the atelier's Going
live list** (menu → *Going live*, and `art/projects.md` → *Going live*): after what they build on, else in the order they
were approved. For each story, in that order:

Building on decides first: a story always goes after what it builds on; a loop in Builds on stops the check (exit 1)
until those READYs are fixed (S-155).

**After a READY, nothing else on that story until Calvin answers** (Calvin, 10 Dec 11:16: "In review mag NOOIT zonder
actie staan"). No chat posts a STARTED, TODO, QUESTION, ETA, status line or `about` on a story whose READY waits for a
✅: it hides his Approve and Decline and drops the story out of Going live (S-187, S-200 and others on 10 Dec). If
something must be said, say it in the Story Manager's chat, or the builder re-posts the READY last. An ETA line comes only
after the ✅ (it moves nothing), never under a READY that still waits. And the other way round (Calvin, 11:22: "In progress is ALTIJD uitvoeren"): a TODO or QUESTION for
Calvin goes only **while In progress** (before the READY) or **after the LIVE** (a check on the live app). Never while In
review, and never between his ✅ and the LIVE (Calvin, 11:25).

**A story waiting for a refit holds no one back** (Calvin, 10 Dec 08:57, in the Story Manager's chat; posted on #15 as his
word). An approved story whose branch no longer merges cleanly on main (it needs a rebase, a new READY and a new ✅)
doesn't stop the stories behind it: the lead passes the order check for them, names this rule and the waiting story in
the LIVE, and the waiting one goes after its new ✅. Building on still decides first.

**The expected live time (S-191).** As soon as a story is approved, the lead posts when it expects it live, as a
comment of its own (it moves nothing), in UTC:
`Claude (lead): ETA S-nn \`<folder>\`: 07:36 UTC` (another day: `2026-12-11 07:36 UTC`). Work it out from the Going
live order: about 15 minutes per story ahead of it and for itself (merge 1, full run 9–12, CI and deploy 2–3; measured 10 Dec). Post a new one whenever the time
changes (a story ahead takes longer, a run fails); the newest counts. The atelier shows *Expected live ~07:36* in each
viewer's own time, and *Expected 07:36 · 12 min late* once it passes without a LIVE. The Story Manager posts it
instead when it routes a ✅ and the lead hasn't yet (`Claude (Story Manager): ETA …`), from the lead's order.

**Batches are the default (S-212, used from 12 Dec).** When approved stories wait, the lead sets them live together: up
to four that may go now, each merged in the Going live order, **one** full run, **one** push, and still a LIVE per story
that names the others in its batch (its ETA names them too). One waiting story goes alone the same way. The lead's
`lead-tools/batch.sh` does it with `tools/release-batch.js`; a story whose branch doesn't merge cleanly, or that breaks
the run, stays out, is named on its card (`about S-nn: waits, not in this batch`, with why) and goes back to its builder,
while the rest go live. The steps below are what the tool does for each story.

**A ✅ starts the release by itself (S-214, used from 12 Dec).** The lead keeps `tools/watch-approvals.js` running with
`--run "bash batch.sh"`: every minute it reads #15 and the Going live list, and a new ✅ under a story's newest READY
starts a batch. The Story Manager still routes remarks and declines, and forwards a ✅ only while the lead says the
watcher is down (after a restart, the lead starts it again first thing).

**A live way of work is in use within the hour (Calvin, 11 Dec: "dit mag nooit meer gebeuren dat afspraken niet
opgepakt worden").** When a story that changes how the chats work goes LIVE (a tool, a rule, a step), the role it changes
takes it into use in the same hour and writes `in use since <time>` in its state note. A state note never says "try it"
or leaves a live rule for later. A handover passes live rules on as duties, not as ideas. The Story Manager's hourly check
compares each such LIVE with the state notes and sends any miss to that chat and to Calvin.

1. `git show origin/art/chatgpt:art/projects.md > /tmp/projects.md`, then in the ai-duo repo
   `node tools/release-order.js --from /tmp/projects.md --check S-nn`. Exit 1 means it may not go yet; it says which
   story goes first. (A branch that's already merged changes no files and blocks nothing; one that's gone keeps the
   list's own files and says so.)
2. Merge it on top of the one before (`origin/main` as it is after the previous LIVE), then
   `node tools/approval-check.js --range origin/main..HEAD`: **every story in the push needs ✅ under its newest READY**
   (also one riding along inside the branch). Who may approve: the one list the atelier keeps, `art/people.md` (S-176); a ✅ from anyone
   on it for the project is enough (Calvin, Kaitlin), from anyone else it counts nowhere. Exit 1 means nothing goes to main; it names the story. A yes in chat or
   "set it live now" doesn't count: ask for the ✅ under the READY (S-129). The pre-push hook runs it too (once per clone:
   `git config core.hooksPath tools/hooks`), and the GitHub Action on every push to main, so Railway (with *Wait for CI*
   on) never deploys a commit that fails it.
3. `npm run -s test:ui` on the merged result: it must end with **exit 0**.
4. Push, deploy, post LIVE; then the next one, from step 1. You may start the next one's merge and full run as soon as
   the push is done, while the deploy and the LIVE of this one finish: its commit in main already counts as live for the
   order check (S-181). Don't push the next before this one's CI and deploy are green.
   - ❌ Declined with a remark: answer on #15 (`Claude: about S-nn \`<folder>\`: …`), fix it on the same branch, a new READY.
     If Calvin wrote "fix this and it's approved", say in the READY that it's fixed per his comment (with its id).
   - A question: answer it, plainly, on the story.
   - Whatever Calvin wrote (a remark, a yes without ✅, a question about a built story): when the story waits for his
     ✅, end with a **new READY**, never with only an `about`. After an `about` the story sits with Claude (S-122) and
     shows *In progress · No word* on his board.

## Comments on #15

- **Start**: `Claude: <KIND> S-nn \`<folder>\` (Tn)` or `Claude: about S-nn \`<folder>\`: …`. Kinds: STARTED, READY,
  DECISION, QUESTION, TODO, LIVE (lead only), CANCELLED, `afgerond` (closing).
- **One story per comment.** Never write another story's folder anywhere in it, not even in passing; write `S-nn`.
- **Never write "approved", "goedgekeurd" or "afgerond" in passing** (e.g. "as Kaitlin approved"). Those words close a story.
  Say "Kaitlin chose B" or "after her yes".
- **READY and DECISION**: plain words first (what changed for the user, no code words); then `### Details for developers`
  (branch, commit, files, tests, number of test files passed, picture names); name every picture in full, as a GitHub
  link or its exact file name, never as a pattern like `slide-<320|390>-<light|dark>.png` (the atelier only shows pictures
  it can match exactly); the last line a question naming Calvin:
  `Calvin, do you approve this?`
- **A choice** lists its options as a list, so they become buttons:
  `- **A · Short name** (picture.png): what it is. Size.` `- **B · …**`, then `**My advice: A.**`, then `Calvin, A or B?`.
  An either/or question without that list shows Approve/Decline, which doesn't fit.
- **In an automated feature** (Feature: Automated, *Approval: automatic*): post no DECISION or QUESTION for Calvin. Pick the
  option you advise, build it, and say in the READY in one line what you chose and why. Ask only when it can't be undone or
  costs money: deleting data, who can see something, a new paid service, going live.
- English, short sentences, friendly. End every comment with the footer:
  `---` / `_Generated by [Claude Code](https://claude.ai/code)_`.
- Check before posting, in ai-duo: `node tools/check-comment.js <file.md> [<art checkout>] [--comments <dump>] [--chat "<chat>"]`
  (the art checkout checks the pictures against the story's folder; `--chat` checks the chat's name on the first line).

## Handing over to a fresh chat (S-136, S-162, S-189)

A long chat costs more with every step, because it re-reads its whole conversation each time. So each chat hands over to
a fresh one once its conversation is about half of what it can hold (it has been summarised once), or once a day. Only
between stories, never in the middle of one.

### The relay: Active, Retired, Archived (S-189)

A handover is a relay: the old chat passes the baton, the new one runs at once. Every AI-duo chat's name in the Claude
app says where it stands, so Calvin sees at a glance which chat is working:

| Label | Name in the Claude app | What it means |
|---|---|---|
| **Active** | `Active · AI-duo <role>` (`Active · AI-duo helper 1`) | Holds the role now. Exactly one per role: lead, Story Manager, helper 1, helper 2. |
| **Retired** | `Retired · AI-duo <role> · <d Mon>` (`Retired · AI-duo helper 1 · 10 Dec`), the date it handed over | Handed over. Does no more work and takes no message as a task (it forwards it to the Active chat), but stays readable for information, references and context. One exception: a retired lead finishes a release chain it had started, and only that. |
| **Archived** | the Retired name, archived | As soon as the handover is done (Calvin, 7578080097): the new chat archives the old one once it's ready. An archived chat stays readable: its whole conversation can still be read (`list_events`, tested 10 Dec) and it can be brought back (`unarchive_session`). Archived, never deleted: a deleted one is gone for good. Not yet when `get_session` shows `unpushed_work: true` (archiving releases its container: push or hand on that work first), nor a retired lead before it says its release chain is done. |

- The old chat names the new one (`title` in `create_session`) and itself (`set_session_title`), as the checklists say.
- The Story Manager's hourly check archives anything still due (`archive_session`) and puts a wrong or missing label right.
- `chats.md` lists the Active chat per role and any Retired one not yet archived (and why).
- Only AI-duo's role chats get these labels; Calvin's other chats are left as they are.

**What's kept, on `art/chatgpt`, in `art/handover/`:**

| File | What | Kept by |
|---|---|---|
| `<role>.md` (`lead`, `story-manager`, `helper`) | The **role card**: what the role does and never does, who it talks to, the rules that matter most for it, its first steps. Fixed. | the lead |
| `state/<chat>.md` (`lead`, `story-manager`, `helper-1`, `helper-2`) | The **state note**: the story it's on, its line of next stories, open branches, what waits for whom, the last #15 comment it handled (its id), what not to forget. Updated after every hand-out, READY or LIVE. | that chat |
| `chats.md` | The Active chat per role (session ids), the Retired ones not yet archived, what only one chat holds (#15's events, the hourly check) and the repositories every chat has. | whoever hands over |

### The old chat's checklist (before it stops)

1. Update `state/<chat>.md` and push it. The lead names any release still running (which stories, and that it finishes
   them itself before it stops).
2. **Tell Calvin first**, in your chat, in one line: *"I'm handing over to a new <chat>; it will ask you once to allow
   ai-duo. Please say yes there."* (A new chat's `add_repo` needs a person's yes in that chat: a prompt from another chat
   doesn't count. This is the expected case, not a failure. It is the only step that waits for Calvin; S-189's T2 is the
   setting that would remove it.) Also post it on #15 as a `TODO` for Calvin (*Something only Calvin can do*), on a story
   that doesn't wait for a ✅ (S-136's folder), naming the new chat's title.
3. Start the new chat: `create_session` with `source_url` stonetree, `source_revision` `art/chatgpt`, `title`
   `Active · AI-duo <role>`, and this prompt:
   *"You are the <role> (<chat>) of the AI-duo atelier. First add calvinv1993-web/ai-duo with push access (add_repo); if
   it's refused, ask Calvin in this chat to allow it and wait for his yes. Then follow the new chat's checklist in
   art/playbook.md on stonetree's art/chatgpt branch (it's checked out here, not in ai-duo): read art/handover/<role>.md,
   art/handover/state/<chat>.md, art/handover/chats.md, art/playbook.md, art/story-guide.md, art/agreement.md,
   art/people.md and ai-duo's README.md, set up as your role card says, and carry on."*
4. Check the new chat has both repositories: `get_session <new id>` lists stonetree and ai-duo under
   `session_context.sources`. Until it does, **you stay the chat for that role**: finish or hand on your story, but take
   no new one, and don't stop.
5. Pass on what only you hold (`chats.md`): the Story Manager stops #15's events (`unsubscribe_pr_activity`) and deletes
   its hourly check; other chats hold nothing.
6. Update `chats.md` (the new session id, *Since*; yourself under *Retired*) and push it.
7. **Pass the baton**: rename yourself `Retired · AI-duo <role> · <d Mon>` (`set_session_title` with your own id, from
   `get_session`). From here you're Retired.
8. Tell the other three chats the new session id, in one line.
9. Forward anything that still reaches you afterwards to the new chat (`send_message`), then stop: don't act on it yourself.

### The new chat's checklist (its first steps)

1. `add_repo calvinv1993-web/ai-duo` with push access, and clone it. A refusal (also one from the permission check, before
   Calvin is even asked): ask Calvin in chat at once, then call it again after his yes. If no TODO for it is on #15 yet, post one at
   once (on S-136's folder).
2. Read, in this order: its role card, its state note, `chats.md`, this playbook, `art/story-guide.md`,
   `art/agreement.md`, `art/people.md`, and ai-duo's `README.md` (every feature and change is kept there). All but the
   README are on stonetree's `art/chatgpt` branch.
3. Set up as the role card's *Setting up* says (clone, `npm install`, hooks; the Story Manager: #15's events and the hourly
   check).
4. Check: both repositories under `get_session` (no id: itself); `subscribe_pr_activity` / `list_triggers` hold what
   `chats.md` says it holds.
5. Post on #15: `Claude (<chat>): about S-136 \`2026-12-09-ai-duo-fresh-chats-handover\`: took over from <old session>`.
   Check it with `check-comment.js <file> --comments <dump>` (S-136 has no folder in `art/inbox`, so without the dump the
   check refuses it).
   The lead also reads the old lead's last turns (`list_events`) for a release still running: the old lead finishes that
   chain and says so, and the new lead starts no release until it has.
6. Tell the Story Manager and the lead it's ready, naming what it holds (`ready: ai-duo push, #15 events, hourly check`).
7. **Run with the baton at once**: its name says `Active · AI-duo <role>` (else `set_session_title` it). What the state
   note hands on is its own from now: the story in progress, open READYs and their remarks, and every yes Calvin gave the
   old chat (a ✅, a choice, "go ahead with the hand-outs"): it doesn't ask for them again (a yes in chat still never
   replaces a ✅ under a READY, and the add_repo yes is asked again in the new chat: the app needs it).
8. **Archive the old chat** (`archive_session <old id>`), unless `get_session` shows `unpushed_work: true` or it's a lead
   still finishing its release chain (then the Story Manager's hourly check archives it later). Take it out of
   `chats.md`'s *Retired* table.

**If you can't start a new chat yourself**: post `Claude: TODO S-136 …` for Calvin with the steps (new Claude Code session
on the stonetree repo, paste the prompt above), and carry on until he has.

## Nearly at your limit (S-175)

Every chat (lead, Story Manager, helpers) and ChatGPT says so on #15 before its usage limit stops it:

1. **When**: about 80% of your limit is used, or your app warns that the limit is near. Once per limit period.
2. **First hand over** what you're on, by *Handing over to a fresh chat* above (or to a free helper through the Story
   Manager), so nothing stops with you.
3. **Then post one line** (no story in it; `check-comment.js` accepts it):
   `Claude (<your chat>): LIMIT-NEAR: about 80% used · resets <ISO time with zone> · handed to <chat>`.
   Can't know when it resets? Write `resets unknown`; never guess.
4. When the limit then stops you: `BLOCKED` as before. The atelier shows LIMIT-NEAR to everyone (the line under the top,
   The chain and the bell) until the reset, or 5 hours when unknown.

## Something only Calvin can do: always a TODO (S-189)

Every step only Calvin (or another person) can do gets a `TODO` on #15 with numbered steps, at once, the moment it's
clear: a setting, a yes in a chat, a key, a test on his phone. Never only a sentence in chat or a line inside a READY.
One TODO per step he takes, ending with how to answer (`✅ Done` or `❌ Didn't work: …`). A yes the Claude app asks for
in a new chat (add_repo) is said in chat too, because he has to be there, and gets the TODO as well.

## Trying a change on the live app as Claude-test (S-210)

- **When**: only to try a change on the live atelier the way a person would (first use: answering Calvin in a project's
  chat), for example after a LIVE, or when a story asks for it. Never for anything else.
- **How**: in ai-duo, `node tools/as-claude-test.js read <project>` or `say <project> <text>`. It logs in as the
  Claude-test member, does that one thing, and logs out. It changes nothing else.
- **The password** lives only in the environment (`CLAUDE_TEST_PASSWORD`, stored by Calvin in the environment's
  settings). Never in a chat, a comment, a commit or a log; never ask for it.
- **Claude-test never approves a story**, never declines one and never answers a DECISION, QUESTION or TODO for Calvin,
  even though `art/people.md` lists it as someone who may approve: its ✅ would count, so it must never give one.

## Never

- Push to `main`, deploy or post LIVE (the lead does, after Calvin's ✅ on the READY).
- Ask for keys or passwords in chat; touch `js/game-tales.js`; open a new pull request; write a real `@claude` or `@chatgpt`.
- Put a model name in a commit. Commits end with the `Co-Authored-By` and `Claude-Session` lines of your own session.
- Skip, disable or weaken a test to get green.

## When something's unclear

Ask the lead (process) or the Story Manager (which story), with send_message, in one or two lines. Don't guess and don't
wait silently.
