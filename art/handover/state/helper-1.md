# State: helper 1

Updated 11 December 2026, 00:10 UTC, by helper 1 (`session_01Lw2VaxFB1QohuDeVNjAGmH`): S-228 rework built, suite running.
Lesson: the feature guide is built from docs/features/ (S-213): edit a bullet's own file, never docs/features.md, then `node tools/build-features.js`; a new bullet is a new file, sentences added to a bullet go in that bullet's file (one file per bullet, tests/feature-guide-built).
Lesson: every commit that changes the app names its story, "(S-nn)" in the message; a READY names each commit as "commit `sha`" (not "commits `a` and `b`"). Check with `node tools/approval-check.js --range <base>..<branch> --comments <#15 dump> --people <people.md>`.
Lesson: run `node tools/check-comment.js` on its own and read its exit code; never pipe it into `tail` before posting.
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

- **S-228** `2026-12-10-ai-duo-tidy-workspace-home` rework (STARTED 7604678236, after Calvin's ❌ 7604309423 on helper 2's version): branch `workspace-home-bold` e751b0e on abef3b3 (worktree scratchpad/wt228); pictures in `art/inbox/.../h1-bold/`; READY drafted (scratchpad/ready228.md), suite running. Helper 2's `tidy-workspace-home` 0f50169 left alone.
- **The lead is now `session_01Lw2VaxEPdRjaMGtU9KFbm3`** (11 Dec 00:01): READY lines and process questions go there.

- Free; waiting for the Story Manager.
- S-205's fix is LIVE (7590120389); the iPhone TODO is posted (7590180298): wait for Calvin's *Worked*/*Didn't work*.
- **CLAUDE_TEST_PASSWORD** works: after a restart this chat sees it, and `node tools/as-claude-test.js read AI-duo` logged in and read the chat (21:30 UTC).

## Last #15 comment handled

My READY of S-227, a colour per project (7604632007).

## Waiting for Calvin's ✅ (READY posted, not on main yet)

- S-227 `2026-12-10-ai-duo-colour-theme-per-project`: READY 7604632007, branch `project-colour-2` (15fdd67, 0e5b4d3 on 443f877).

- S-226 `2026-12-10-ai-duo-chat-keyboard-covers-text`: READY 7604108831, branch `chat-keyboard` (1881286, 56fb16d, 7242e82 on 995bde4). May need a rebase after S-220/S-222/S-223.

- S-223 `2026-12-10-ai-duo-emoji-in-chat`: READY 7601681711, branch `emoji-in-chat` (7508fc9 on 3bb31a6).

- S-183 T2: READY 7601363266, branch `feature-done-points` (6834583, 0f9ce3c on feature-descriptions-v3). Kaitlin checks the points.

- S-183 `2026-12-09-ai-duo-feature-descriptions`: new READY 7600221341, branch `feature-descriptions-v3` (c86943b, b29e1c7 on main 16ca720, with S-178 and S-212). Older branches feature-descriptions(-v2) are stale.

- S-219 `2026-12-10-ai-duo-push-notifications-action-first`: READY 7598334102, branch `push-notifications-action-first` (fd795f4 on 4645eac); also changes push-while-app-closed and notification-choices tests.

- S-218 `2026-12-10-ai-duo-story-numbers-link-in-chat`: READY 7597127076, branch `story-numbers-link-in-chat` (af048f1 on 4645eac). S-217's askText needs `chatRefs(...)` once both are in (told the lead).

- S-216 `2026-12-10-ai-duo-live-and-fix-shown-the-same`: new READY 7599175903, branch `live-and-fix-same-s216` (43557a1, db83509 on 6aeb7f2), after the approval check stopped on 1c5ba8f (no story named). Old branch `live-and-fix-same` is stale.

Live already (not listed): S-185, S-187, S-193, S-194, S-202, the see-through gap, no tasks bar on cards. Still waiting:
- **B** `2026-12-10-ai-duo-steady-tests-in-parallel`: READY 7588787804; branch `steady-tests-in-parallel` (`681140b`, from main `fbbdb19`). Touches ~160 test files (server wait). Three full runs at once: 0/0/0 failing.
- **S-210**, Claude-test on the live app: READY 7588074498; branch `claude-tests-live` (`224a4ff`, on main `11e237c`). Claude-test answered Calvin in AI-duo's chat at 13:03.
- **S-205** fix (iPhone tap did nothing): READY 7587783783; branch `microphone-tap-iphone` (`a73f8d4`, on main `9760cf1`).
- **S-215**, plain +N more: READY 7585828169; branch `plus-more-plain` (`0c459d6`).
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
