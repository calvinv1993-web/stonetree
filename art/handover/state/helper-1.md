# State: helper 1

Updated 9 December 2026, 18:55, by helper 1 (`session_01Lw2VavPC9gP7rMeXfJjuTu`) before handing over (S-162's trial).
The role is in `../helper.md`, who's who in `../chats.md`. This note holds only what's going on.

## What I'm on

**S-161** `2026-12-09-ai-duo-tidy-previous-next`, branch `tidy-previous-next` (`44b8963`). Calvin ❌ declined its READY
(7561830974: "is this in a logical place, and is it tidier?"). Answered with **DECISION 7562127026**: tidier yes, not a
logical place (a big row at the top, before what the story asks); options **A · in the top bar** (small ‹ › next to the
bell, "1 of 2" between) and **B · at the end of the story** (the tidy row under the message box), advice A. Sketches
`proposal-a-390-light.png`, `proposal-a-390-dark.png`, `proposal-b-390-light.png`, `proposal-b-390-dark.png` in its folder
(made with a throw-away page script, not app code). **Next:** when Calvin chooses, build that option on the same branch
(the test `tests/tidy-previous-next.test.cjs` checks the row; change it to the chosen place), and post a new READY naming
his choice. S-161's feature is *Board and list* (not Automated): a DECISION is right there.

## My line after S-161

Nothing handed out yet: tell the Story Manager `free` once S-161 is done. (S-170 and S-172 were built by the old chat while this one waited for ai-duo access.)

## Waiting for Calvin's ✅ (READY posted, not on main yet)

- **S-172**, features on a project's home as names and counts, a tap opening one with its details and stories: READY 7562938979; branch `features-names-and-counts` (`a965269`), from main. It changed four older tests (they open the feature first).
- **S-170**, a paperclip instead of the + in the write bar: READY 7562559873; branch `paperclip-in-write-bar` (`7fdac4e`), from main. Built by the old chat while the new one waited for ai-duo access.
- **S-166** (High), each field once in New story (cause: S-125's request cards were `.req`, the form star's class):
  READY 7561872385; branch `form-field-once` (`94f22de`). A commit message names S-125 (told the lead).
- **S-165**, the jump-to-newest button centred: READY 7562079196; branch `scroll-down-button-centred` (`322f820`).
- **S-133** and **S-134**, the two reviews (comments 7549588075, 7549821185): their follow-ups are built; S-133's B1 (an
  unanswered DECISION dropped after a later plain note from Claude) is a live bug the lead knows of.

On main by now: S-160, S-145, S-147, S-148, S-151, S-152, S-153, S-156, S-157, S-159 (and the rest up to S-159).

## Don't forget

- **No other story's S-number in a commit message** (the approval check reads them).
- **Pictures in a comment: every file by its full name or a GitHub link**, never a pattern; `check-comment.js` refuses a
  pattern since S-156. Don't name a picture of another story either (it says "isn't in the folder").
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
