# State: helper 1

Updated 10 December 2026, 07:00, by helper 1 (`session_01Lw2VauwLQ8TPgbPDCiN6QV`) (context past half, handover planned).
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

Nothing: free, at a clean point (nothing half-built, nothing unpushed). **Hand over when Calvin is active** (the lead:
tell him in chat first, so he can say yes to add_repo in the new chat), or at about 75% of the context; it's not needed
for S-162 any more (the Story Manager's correction). Meanwhile only small stories.

## My line after S-161

Nothing handed out yet: tell the Story Manager `free` once S-161 is done. (S-170 and S-172 were built by the old chat while this one waited for ai-duo access.)

## Waiting for Calvin's ✅ (READY posted, not on main yet)

- **The see-through gap under the write bar** `2026-12-10-zie-je-wat-hier-misgaat-de` (Automated): READY 7579416569;
  branch `write-bar-solid-below` (`5a43efa`), from main `f108a1f`. If S-177 goes live first, move its README line into
  `docs/features.md` *Typing on a phone* (new READY).
- **S-177**: new READY 7579178959 (rebased on `f108a1f`, `aba1d9d`); goes live first.

- **S-177**, README clean-up (B): **goes first now** (Calvin 7578676551), right after S-188 (the lead lets it finish).
  Local commit `39ff9f8` in the worktree (S-181 folded in) on main `b9bdc0d`; once S-188 is on main: rebase again, fold
  S-188's README line, full suite, fresh pictures, **new READY** (the ✅ goes under the newest). Then S-187 and S-185:
  move their README line into `docs/features.md`, new READY each. Old READY 7571922708.
- **S-187** (Automated), project chat: READY 7571720533; branch `project-chat` (`cd30be4`, main `9f43098` merged in).

- **S-185**, swipe the board anywhere (cause: `.col ul` overscroll-behavior contain on both axes; now y only): READY
  7569764137; branch `board-swipe-everywhere` (`cb1c6ad`), from main `b13d4c7`.
- **S-186** (Automated), no scroll bars: READY 7569505261; branch `hide-scroll-bars` (`c63c43a`), from main `ac9352b`.
- **S-182**, the bell shows a story gone live, in Calvin's words ("S-12 is live, CHECK IT OUT!", no buttons, swipe left;
  a computer drags it left or opens it): new READY 7569503948 after his remark 7569167363; branch `bell-shows-live`
  (`6d41957`). A worktree of it is at /home/user/ai-duo-182 (gone with the container).

- **S-180**, no chain line on the board (the list and the menu keep the chain): READY 7568468679; branch
  `no-chain-line-on-board` (`ca2b2d9`), from main `b8e517f`. Built while S-177 was parked (the lead's yes).

- **S-171**, profile photo and two initials (server routes `/api/photo`): READY 7565484875; branch `profile-photo` (`1c45dfe`), from main.
- **S-163**, Appearance (Same as this device / Light / Dark) in App settings: READY 7564988769; branch `choose-dark-or-light` (`b412ee9`), from main.
- **S-169**, the status bar under a story's title, neater (from helper 2's line): READY 7564684911; branch `tidy-status-bar` (`0d7554b`), from main.
- **S-175** T1, the LIMIT-NEAR notice (word, atelier, agreement; rules in the playbook and role cards, `ce8f489`): READY 7564418912; branch `ai-near-its-limit` (`0b540b6`), from main. T2 is ChatGPT's.
- **S-174**, the phone board's column in the middle with blurred neighbours, snapping: READY 7563734779; branch `board-columns-centred-peek` (`844a26f`), from main. Headless Chromium can't drive a finger's scroll on the board (also on main): the test scrolls part way and checks the snap.
- **S-172**, features on a project's home as names and counts, a tap opening one with its details and stories: READY 7562938979; branch `features-names-and-counts` (`a965269`), from main. It changed four older tests (they open the feature first).
- **S-170**, a paperclip instead of the + in the write bar: READY 7562559873; branch `paperclip-in-write-bar` (`7fdac4e`), from main. Built by the old chat while the new one waited for ai-duo access.
- **S-166** (High), each field once in New story (cause: S-125's request cards were `.req`, the form star's class):
  READY 7561872385; branch `form-field-once` (`94f22de`). A commit message names S-125 (told the lead).
- **S-165**, the jump-to-newest button centred: READY 7562079196; branch `scroll-down-button-centred` (`322f820`).
- **S-133** and **S-134**, the two reviews (comments 7549588075, 7549821185): their follow-ups are built; S-133's B1 (an
  unanswered DECISION dropped after a later plain note from Claude) is a live bug the lead knows of.

On main by now: S-160, S-145, S-147, S-148, S-151, S-152, S-153, S-156, S-157, S-159 (and the rest up to S-159).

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
