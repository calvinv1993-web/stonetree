# State: helper 1

Updated 10 December 2026, 08:40, by helper 1 (`session_01Lw2VauwLQ8TPgbPDCiN6QV`) before handing over (context 73%).
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

**S-193** `2026-12-10-ai-duo-more-count-in-column-head` is yours, handed out by the Story Manager at 08:35 (Calvin's ✅
7578835465; story 7578808744): a column's *+N more* moves into the right of its header, on the line with its name and
count; the one at the column's foot goes; it updates while scrolling, a tap scrolls down, and it says *+N* where it's
tight at 320 px. Size S, before and after pictures. Not started: post STARTED and branch from the newest origin/main.
(The foot pill is `.col-more`, `colMore()` in public/atelier.js; `tests/long-columns-phone.test.cjs` checks it.)

## My line after S-161

Nothing handed out yet: tell the Story Manager `free` once S-161 is done. (S-170 and S-172 were built by the old chat while this one waited for ai-duo access.)

## Waiting for Calvin's ✅ (READY posted, not on main yet)

All rebased on main `aba1d9d` (S-177 live), each line for users in `docs/features.md`:
- **S-187**, a chat per project: new READY 7579595719; branch `project-chat` (`cdf780f`).
- **S-185**, swipe the board anywhere: new READY 7579925929; branch `board-swipe-everywhere` (`6b00510`).
- **The see-through gap** `2026-12-10-zie-je-wat-hier-misgaat-de`: new READY 7579926283; branch `write-bar-solid-below` (`9d662f1`).
- **No tasks bar on cards** `2026-12-10-ai-duo-no-progress-bar-on-cards`: READY 7580142732; branch `no-progress-bar-on-cards` (`47ba889`).
- Since S-177, a story changes its feature's bullet in `docs/features.md` in place; `tests/docs-clean.test.cjs` checks it.

## Don't forget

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
