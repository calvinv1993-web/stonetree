# State: helper 1

Updated 9 December 2026, 22:15, by helper 1 (`session_01Lw2VauwLQ8TPgbPDCiN6QV`), who took over from
`session_01Lw2VavPC9gP7rMeXfJjuTu` (S-162's trial; that chat stopped after S-171's READY).
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

**STOPPED, waits for the board.** Calvin (7567092980): S-177 is still a Draft on the board, so nobody may build it.
The Story Manager handed it out on his yes in its chat, which isn't a yes on the board. Build nothing more and post
nothing more about it until the Story Manager says the board shows it past Draft. The branch stays as it is.

**When S-177 is past Draft, also:** Calvin's *How it works* (7567397546): the lanes Draft, Ready, In progress, In review
(his "Review"), Done, Cancelled, Backlog, in his meaning, near the top of the README. A cancelled story going to the archive
24 hours later already exists (`autoArchiveAt` in `server.js`, *Archived in 5 hours* on its card).

**S-177** README clean-up `2026-12-09-ai-duo-readme-clean-up`. Calvin chose **B** (7566937113: "maintainable … never
contradictions or doubles"); my answer 7566951839 (taking P1–P5; P6–P8 left to the lead), STARTED T2 7566952178.
Branch `readme-clean-up` (`f8d5d43`, from main `aa0e982`): README 7.7 KB (For AI agents first), `docs/features.md`
(every feature once, 11 subjects), `tests/docs-clean.test.cjs`, `tests/words-and-small-fixes.test.cjs` reads the guide.
**No READY yet, on purpose:** the ten stories on Going live (S-167, S-170, S-172, S-161, S-175, S-174, S-169, S-163,
S-171, S-173) all add README bullets. When they're on main (the lead tells me): rebase onto `origin/main`, move each one's
new README bullet into its subject in the guide (rewrite the bullet in place), run the docs test and the full suite,
then READY with the contradictions resolved (C1–C14) and what was left out as outdated (O1–O4).

## My line after S-161

Nothing handed out yet: tell the Story Manager `free` once S-161 is done. (S-170 and S-172 were built by the old chat while this one waited for ai-duo access.)

## Waiting for Calvin's ✅ (READY posted, not on main yet)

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
