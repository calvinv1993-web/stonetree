# State: helper 1

Updated 10 December 2026, 12:40 UTC, by helper 1 (`session_01Lw2VaxFB1QohuDeVNjAGmH`): S-215 and B built, waiting on full runs.
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

- **S-215** `2026-12-10-ai-duo-plus-more-plain-in-column-head` (STARTED 7585539499): built in a worktree, branch `plus-more-plain` (`0c459d6`, on main `4a98f13`), pictures pushed. Needs its full suite run, then READY.
- **B** `2026-12-10-ai-duo-steady-tests-in-parallel` (STARTED 7585391828): built, branch `steady-tests-in-parallel` (local; not pushed yet). Proof so far: tests/steady-under-load.test.cjs 20/20 on a busy machine; main fails it 5/5. Three full suites at once are running (logs `triple1-3.log` in the scratchpad); then push, READY with the numbers.
- **S-210** (TODO 7585087022 for Calvin): branch `claude-tests-live` (`f793dc0`, on main `4a98f13`, WAYOFWORK.md section added). Parked until `CLAUDE_TEST_PASSWORD` is in the environment and this chat restarts.
- Then C `2026-12-10-ai-duo-feature-guide-without-conflicts` (7584633965).

## Last #15 comment handled

My READY S-183 (7585376376).

## Waiting for Calvin's ✅ (READY posted, not on main yet)

Live already (not listed): S-185, S-187, S-193, S-194, S-202, the see-through gap, no tasks bar on cards. Still waiting:
- **S-183** (helper 2's, rebased by me): new READY 7585376376; branch `feature-descriptions-v2` (`7570252`, on main `fbbdb19`).
- **S-203**, the glow: new READY 7585068603; branch `assignee-glows-on-their-turn` (`a32ed3c`, on main `d55c6de`).
- **S-208**, swiping the row of pictures: READY 7584496775; branch `picture-strip-swipe` (`efd6027`, from main `f596ef8`).
- **S-205**, the microphone `2026-12-10-ai-duo-microphone-everywhere` (Automated): READY re-posted 7584144520 (newest, after my TODO 7584132665, which hid Approve); branch `microphone-everywhere` (`e4cdb69`, from main `e36987c`). The iPhone check goes in a TODO only after its LIVE.
- Since S-177, a story changes its feature's bullet in `docs/features.md` in place; `tests/docs-clean.test.cjs` checks it.

## Don't forget

- **No TODO or QUESTION on a story whose READY waits for a ✅** (playbook, 14aaf57): it hides Approve. A check for Calvin goes inside the READY, or in a TODO after the LIVE.

- **`tools/build-demo.js` fails on main** (it looks for the duo page's old brand line): `demo/index.html` isn't rebuilt per story; S-193's READY says so.

- **Hard rule (Calvin, 7567092980): build only a story the Story Manager handed out AND the atelier shows past Draft**
  (Ready or In progress). A yes in a chat doesn't count. Check the board (or `projects.md`) before STARTED.

- **No other story's S-number in a commit message** (the approval check reads them).
- **Pictures in a comment: every file by its full name or a GitHub link**, never a pattern; `check-comment.js` refuses a
  pattern since S-156. Don't name a picture of another story either (it says "isn't in the folder").
- **Post only after the check passes:** chain the check and the post with `&&`, never `;` (once a READY went up before its check).
- **Check every comment:** `node tools/check-comment.js <file> /path/to/art-checkout --chat "helper 1"`. A folder with no
  pictures yet isn't known to it: then leave out the checkout argument (STARTED).
- **Tests:** `npm run -s test:ui` (all files side by side, ~6 min, exit 0). A new test takes
  `const PORT = Number(process.env.TEST_PORT) || <port>` (4274 was my last; avoid 4045, a blocked port). `chain-health` and
  `message-for-nobody` can flake under load: run alone, then the full suite again.
- **A pretend iPhone keyboard** (S-157, S-160 tests): an iPhone's Safari shrinks `innerHeight` with the keyboard; the
  tests fake that with `visualViewport` and `innerHeight` getters. Copy from `tests/write-bar-above-keyboard.test.cjs`.
- **Before pictures:** run your new test with `git stash` (its file untracked stays) and a `before` prefix argument, as
  in `tests/form-field-once.test.cjs` and `tests/scroll-down-button-centred.test.cjs`.
- **Old tests** that read moved markup: update them in the same branch, and say so in the READY.
