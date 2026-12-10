# State: helper 1

Updated 10 December 2026, 13:10, by helper 1 (`session_01Lw2VaxFB1QohuDeVNjAGmH`) after S-183's new READY.
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

- **S-210** `2026-12-10-ai-duo-claude-tests-live-as-claude-test`: STARTED 7585086681, TODO for Calvin 7585087022 (store `CLAUDE_TEST_PASSWORD` in the environment's settings; the live host is already allowed). Built and tested on the mock: branch `claude-tests-live` (`aebc04e`), playbook section on art/chatgpt (657e721); helper 2 asked to add the WAYOFWORK.md line in S-197. **Parked on Calvin**: env vars reach a chat only when it restarts. Then: `node tools/as-claude-test.js say AI-duo "Hi Calvin, Claude-test here: the chat works."`, a picture of his chat, full suite, READY.
- Next: B `2026-12-10-ai-duo-steady-tests-in-parallel` (7584631708), then C `2026-12-10-ai-duo-feature-guide-without-conflicts` (7584633965). Both Automated.
- S-206 stopped (helper 2's stands); my second build is on `started-after-ready-h1`, pictures in that folder's `h1/`.

## Last #15 comment handled

My READY S-183 (7585376376).

## Waiting for Calvin's ✅ (READY posted, not on main yet)

All rebased on main `aba1d9d` (S-177 live), each line for users in `docs/features.md`:
- **S-183** (helper 2's, rebased by me): new READY 7585376376; branch `feature-descriptions-v2` (`7570252`, on main `fbbdb19`).
- **S-203**, the glow: new READY 7585068603; branch `assignee-glows-on-their-turn` (`a32ed3c`, on main `d55c6de`).
- **S-208**, swiping the row of pictures: READY 7584496775; branch `picture-strip-swipe` (`efd6027`, from main `f596ef8`).
- **S-205**, the microphone `2026-12-10-ai-duo-microphone-everywhere` (Automated): READY re-posted 7584144520 (newest, after my TODO 7584132665, which hid Approve); branch `microphone-everywhere` (`e4cdb69`, from main `e36987c`). The iPhone check goes in a TODO only after its LIVE.
- **S-202**, notices only for the person they're for: READY 7582108556; branch `notices-only-for-you` (`e322828`, from main `4e15eb8`). Also changes `tests/feature-auto-approval.test.cjs`.
- **S-194**, ChatGPT only on its own stories: READY 7581694416; branch `chatgpt-only-its-stories` (`94effa2`, from main `dfa2e85`). T2 is ChatGPT's after it's live.
- **S-187**, a chat per project: new READY 7579595719; branch `project-chat` (`cdf780f`).
- **S-185**, swipe the board anywhere: new READY 7579925929; branch `board-swipe-everywhere` (`6b00510`).
- **The see-through gap** `2026-12-10-zie-je-wat-hier-misgaat-de`: new READY 7579926283; branch `write-bar-solid-below` (`9d662f1`).
- **No tasks bar on cards** `2026-12-10-ai-duo-no-progress-bar-on-cards`: READY 7580142732; branch `no-progress-bar-on-cards` (`47ba889`).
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
