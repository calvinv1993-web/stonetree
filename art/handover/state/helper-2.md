# State: AI-duo helper 2

What helper 2 is on, kept by helper 2 and updated after every READY. The role is in `art/handover/helper.md`, the chats'
session ids in `art/handover/chats.md`.

## Where things stand (12 December, 17:15)

- New lead: session_01Lw2VaxEPdRjaMGtU9KFbm3 (READYs and process questions go there).
- **S-222** READY 7606196587 `profile-photo-in-chat` `bfe1be7` on main 46961f7, suite green (Kaitlin ✅'d the earlier
  version 7603327610). Worktree: scratchpad wt222.
- **S-230** READY 7612039496 `ask-story-manager-under-requests` `c4f50a3` on main 48f04c5 (Calvin's). With Calvin's own
  asks: the entry below the queue, Open the board a plain tile.
- **S-245** `2026-12-11-robi-dedicated-github-workspace` (automated): STARTED 7656113663, QUESTION 7656113809 (where:
  A public stonetree folder / B private repo, needs app change / C leave). Nothing changed. Waits for Calvin or
  Dirtyharry91; free for another story meanwhile.
- **S-228** handed to helper 1 (the SM's call); helper 1 posts from `workspace-home-bold`. My second version is pushed
  as `tidy-workspace-home` `0f50169`, unposted. Don't post on S-228.
- **S-220** READY 7603834816 `6566505` (Kaitlin). **S-221**: S-91's feature TODO 7602767352 waits for a person.
- Live: S-209, S-212, S-213, S-214, S-217, S-204 fix.

## Earlier: where things stood (10 December, 22:45)

Waiting for a ✅ (each READY is on main as it was then):
- **S-213** READY 7602481690 `02fcba2` (main 04b2770). The lead releases it by merging main INTO the branch with its
  hook (`git -c core.hooksPath=/tmp/h merge origin/main`), then fast-forwarding main: agreed and scripted.
- **S-217** READY 7602195196 `53ba8ef` (Calvin). **S-220** READY 7601336333 `857e681` (Kaitlin).
- **S-222** READY 7601909389 `2837123` (Kaitlin); S-220 and S-222 both change renderChat (keep both).
- **S-221** T2 READY 7602775652: 75 of 76 moved (6 FEATURE comments 7602639020…7602647051); S-91 has a hand-set feature: TODO 7602767352 for a person. Story guide d043952f.
- Worktrees in the scratchpad: wtC (S-213), wt217, wt220, wt204, wt212.

- **S-221** `2026-12-10-ai-duo-sort-automated-stories` (Kaitlin's): T1 READY 7600614402 (the list, no code). Waiting for
  her yes; then T2: FEATURE lines for the 76 finished stories, check counts, update the story guide. The list and
  counts: scratchpad sort.py / sort-list.md (rebuild from art/projects.md if the scratchpad is gone).

- **S-220** `2026-12-10-ai-duo-tag-people-in-chat` (Kaitlin's): READY 7598477825, branch `tag-people-in-chat` `9d540f3`.
- **S-213** on main 4645eac: READY 7598776447, `137af93` (its own hook merged main's guide into the files).
- **S-217** READY 7591894121 `84ea519`; **S-204 fix** READY 7596712940 on `right-actions-live-closes-2` `8ee1534`.

- **S-217** `2026-12-10-ai-duo-ask-the-story-manager`: READY 7591894121, branch `ask-the-story-manager` `84ea519`
  (main 4abe3e5 merged). Round trip with the SM: 7590350563 → 7590838340. SM role card updated (5b4040f1).
- **S-204 fix**: newest READY 7596712940 on NEW branch `right-actions-live-closes-2` `8ee1534` (first lines reworded, no other S-numbers; force-push to the old branch was refused). Before: READY 7591659529, `8e28390` (S-209 test's before count 3 → 4, S-7). 7591643366 named
  288342d by mistake (test change uncommitted).
- **S-212** READY 7589275048 `1bf5f27`; **S-213** READY 7588610221 `83e0095`: both in the lead's chain.

- **S-204 fix** (urgent, Calvin: "fix this. For every other same cases."): READY 7588358158, branch
  `right-actions-live-closes` `cc4423e` (newest READY 7588917292: also compare-status reads chat names, guard of 212
  stories, S-100's whole chain). A READY from before RULES_FROM is closed by any word of Calvin's, as then.
  compare-status vs 823a173: no story changes; tests/live-closes-ready.test.cjs guards all 119 statuses.
- **S-213** new READY 7588610221 (`83e0095`), answering the lead's two questions (ff/rebase/squash, no-driver conflict).
- **S-213** `2026-12-10-ai-duo-feature-guide-without-conflicts` (Automated, lead reviews): READY (7588021589), branch
  `feature-guide-without-conflicts` `d7d7459`. docs/features/ (111 files) → tools/build-features.js; post-merge hook
  rebuilds; older branches merged bullet by bullet.
- **S-212** newest READY 7589275048, `1bf5f27` (main 6aeb7f2 with S-214 live merged in; needs a new ✅). S-214 is LIVE. **S-214** new READY (7587789229), `e589526`.
- Two full suites at once in this container clash (shared test ports): run them one at a time.
- Worktrees in my scratchpad: wt212 (batch-release), wtC (feature-guide-without-conflicts).
- **S-214** `2026-12-10-ai-duo-lead-picks-up-approvals` (Automated, the lead reviews): READY (7586986836), branch
  `lead-picks-up-approvals` `0ff8992`. tools/watch-approvals.js + lib approvedNotLive. Told the SM I'm free.
- **S-212** `2026-12-10-ai-duo-batch-release` (Automated, the lead reviews): READY (7586701824), branch `batch-release`
  `c1a97b7`. tools/release-batch.js + release-order --check-range accepts an in-order batch. Real trial: 4 stories,
  8 min 43 s.
- **S-209** `2026-12-10-ai-duo-in-review-always-has-buttons` (High): READY (7585859242), branch
  `in-review-always-has-buttons` `4d63645`, builds on S-206 and S-197. Claude's turn is In progress now; a STOPPED drops a
  READY; `tools/in-review-check.js` + #15 fixture (3 without buttons before, 0 after); rules in WAYOFWORK.md and the
  agreement. Asked the lead for a playbook pointer at LIVE. Told the SM I'm free.
- **S-206**: newest READY 7585272854 (`3cb54d9`, on S-204's `a0f8d7b`).
- **S-206** `2026-12-10-ai-duo-started-after-ready-stays-put`: READY (7584700333), branch `started-after-ready-stays-put`
  `59600ad`, builds on S-204. stories-hang test changed by design.
- Calvin's rules (playbook): nothing after a READY except a new READY; a TODO or QUESTION only before the READY.
- **S-207** `2026-12-10-ai-duo-pull-to-refresh-only-on-purpose`: READY (7584233133), branch `pull-to-refresh-on-purpose` `1067bf4`.
- **S-204** `2026-12-10-ai-duo-right-actions-always-show`: READY (7583065185), branch `right-actions-always-show` `c4a858e`.
  Status now from lib openAsks (every open ask; READY first). The lead takes the playbook's stop-gap rule out at LIVE.
- **S-200** refit (faces vertical, overlapping): READY 7582140754, reposted 7582652926 (Calvin asked), `572d29f`.
- **S-202**: helper 1's (READY 7582108556, Calvin ✅). My duplicate branch `notices-only-for-you` stays local, unpushed
  (helper 1's branch has that name). My overwrite of its art folder was reverted (4426141).
- **LIMIT-NEAR** posted (7582681649): the account's 7-day limit warns, resets 2026-12-12T17:00Z; shared by all chats.
- **S-197** `2026-12-10-ai-duo-way-of-work-document`: READY (7583294467), branch `way-of-work` `ccc708d`. The lead adds the
  playbook's pointer line at LIVE.
- Story Manager is now `session_01Lw2VawstbJpyzb9GBA2eDL`. My line is empty: told it `free`.
- **S-195** `2026-12-10-ai-duo-board-lane-ends`: READY (7581912235), branch `board-lane-ends` `87c2d8e`.
- **S-192** refit on dfa2e85: READY (7581577920), branch `own-name-photo` `1685457`; needs Calvin's ✅ again.
- Helper 1 is now `session_01Lw2VaxFB1QohuDeVNjAGmH`.
- **S-201** `2026-12-10-zie-de-to-do-ik-kan-hier` (High): READY 7581351838 (first 7581143923), branch `todo-full-view`
  `d52fc67`. Calvin asked whether notices only reach him: no (7581346932): to-dos, waiting, stuck, unapproved and auto
  go to everyone who may approve in the project; the Story Manager writes the fix story.
- **S-200** `2026-12-10-ai-duo-several-people-assigned`: READY (7581368150), branch `several-people-assigned` `d469319`.
- **After S-177 (README + docs/features.md, live aba1d9d):** a change rewrites its bullet in docs/features.md in place;
  the README isn't touched. Refits done, each main merged in, suite green, new READY: S-190 `d596c09` (7579724649),
  S-184 `1d528f6` (7579901633), S-178 `eb035e7` (7580073865, both CSS end blocks kept).
- **S-191** `2026-12-10-ai-duo-expected-live-time`: READY (7580256098), branch `expected-live-time` `0d7a1ac`. ETA is a
  command word (a report); the playbook's Going live has the ETA paragraph (3e7e30e; the lead may change the 10 min).
- **S-190** `2026-12-10-ai-duo-queue-now-line-with-date`: READY (7578655244), branch `queue-now-line-with-date` `85bf6f7`.
  A dated time breaks once before "since" (class q-dated); undated unchanged. New tests/queue-now-date.test.cjs. Suite
  exit 0, 152 files, 9250 checks. Calvin's 7578472078: the other half of his request is the Story Manager's (told it).
- **S-189** `2026-12-10-ai-duo-chat-relay-labels` (urgent, Calvin's): READY (7578023938), T1 no code, art/chatgpt `c8406e6`.
  T2 is Calvin's TODO (7578026305: the environment's Repositories list). Playbook wording sent to the lead to check. On ✅:
  NO-DEPLOY (the lead). Newest READY 7578107364 (after Calvin's 7578080097: archive at handover, TODO rule; 3cbd670,
  lead OK). **On ✅: archive the old lead `session_01Lw2VatdgEyoMoKnJJvT69L`** (chain done, nothing unpushed).
  `session_01Lw2VatKCVcFTrh6pQA9Crj` stays Retired (unpushed work on `windows-alike`), not archived.
- **Handover** (S-162's trial for helper 2): done. The new chat `session_01Lw2Vau2FoMamu3ndMSzFHS` took over at 06:50
  from `session_01Lw2VavD2UhTaZ6aomZdqy1` (ai-duo with push after Calvin's yes in the new chat; cloned, npm install, hooks). Nothing in progress: S-183, S-184 and S-188 are READY.
  The lead wants a message from the new helper 2: "knew / had to ask" (what it knew from these notes, what it had to ask).
- **Open READYs:** S-188 (7569895506, Calvin), S-184 (7570681648, Calvin), S-183 T1 (7570396660, Kaitlin), S-178
  (7569279877, Kaitlin), S-179 (7569021334, Kaitlin), S-164 (7567923252), S-173 (7566332357), S-158 (7561656431),
  S-117/S-118 (7551096964, 7551097281), S-131 (7548989796). Check which went live (art/projects.md, #15) before acting.
- **Known on main since midnight UTC 10 Dec:** tests/status-log.test.cjs fails (a third day, 10 December); the lead knows.
  tests/queue-now-time.test.cjs too, fixed on S-183's branch `feature-descriptions`.
- **S-184** `2026-12-09-ai-duo-backlog-off-the-board`: READY (7570681648), branch `backlog-off-the-board` `ca21f52`. The board
  skips the Backlog column; the fold's code and CSS are gone; backlog.test updated.
- **S-183** `2026-12-09-ai-duo-feature-descriptions` (Kaitlin's) T1: READY (7570396660), branch `feature-descriptions` `ef32ba7`.
  The six descriptions are in the READY; FEATURE_DESCS in server.js fills them once on going live. If Kaitlin changes a
  word, change FEATURE_DESCS. Offered: the description under each name on the home too. T2 (definitions of done) once
  S-178 is live. Also fixed the queue's Now line after midnight (S-146 test). status-log.test fails on main since midnight
  (not mine; told the lead).
- **S-188** `2026-12-09-ai-duo-picture-preview-swipe`: READY (7569895506), branch `picture-preview-swipe` `d228d24`. The preview
  keeps its touches (preventDefault/stopPropagation on #viewerBox); with Calvin's 7569393323, a swipe on the story's big
  picture (#stageImg) goes to the next/previous one. Not reproduced in Chromium: asked Calvin to try it on his phone.
- **S-179** `2026-12-09-ai-duo-card-shows-last-update` (Kaitlin's): declined (7568627711: decisions off the board cards too),
  fixed and READY again (7569021334), branch `card-shows-last-update` `186dbcd`. Offered: off the list's cards too, if she wants.
- **S-178** `2026-12-09-ai-duo-feature-definition-of-done` (Kaitlin chose B, a sheet of its own): READY (7569279877), branch
  `feature-definition-of-done` `ec54ff7`. New server data settings.atelierDone; route POST /api/atelier/feature-done.
- **S-164** `2026-12-09-ai-duo-microphone-everywhere`: declined (7566992769, no microphone in search bars), fixed and READY
  again (7567923252), branch `microphone-everywhere` `f1eee26`. Offered to take it out of short name fields too, if Calvin wants.
- **S-173** `2026-12-09-ai-duo-android-keyboard-write-bar` (Kaitlin's): READY (7566332357), branch `android-keyboard-write-bar`
  `18511e1`. Cause: overlays-content on Android shrinks nothing; now reads navigator.virtualKeyboard. Not tried on a real phone.
- **S-167** `2026-12-09-ai-duo-push-while-app-closed` (High, Kaitlin's): live (main 4feb7fd); READY was 7562393138, branch `push-while-app-closed`
  `0d0c7cb`. Web Push from the server (lib/push.js, data/push.json). Not tried on a real phone: if Kaitlin or Calvin
  reports one doesn't arrive, it's helper 2's to fix (ask which phone, and whether *Send a test* came).
- **S-158** `2026-12-09-ai-duo-icons-come-alive`: READY (7561656431), branch `icons-come-alive` `95f3849`. Its five extra
  icons stay ideas until Calvin says yes (the Story Manager asks him).
- **S-155** is live (7561634734); its playbook line is in.
- **S-131** keyboard over the page: READY (7548989796), branch `keyboard-over-page` `1d1531a`; check if live.
- **Next in my line**: empty (helper 1 built S-163 and S-171, S-169 too). Free, told the new Story Manager.
- **Handover trial** (the lead's and the Story Manager's ask): waiting for Calvin's own yes in my chat. Only at a story's end.
- Calvin said yes, in this chat, to building the Story Manager's hand-outs.

- **S-192** `2026-12-10-ai-duo-tests-steady-under-load` (your name opens your photo): READY (7578995232), branch `own-name-photo`
  `8b7b455`. Suite exit 0, 152 files, 9298 checks.

## Don't forget

- Never post STARTED on a story whose READY is already up (S-202: my STARTED after helper 1's READY). Draft
  `2026-12-10-ai-duo-started-after-ready-stays-put` (7583701600) is mine once Calvin approves it.
- Merge the latest `origin/main` into the branch and run the full suite before every READY; main moves fast while the
  lead releases: post once one run after a merge is green (the lead runs the suite on its own merge anyway).
- Check a READY with main's newest `tools/check-comment.js` (S-156 checks picture names).
- Kill any mock server a cut-off test or script left running (`ps aux | grep "server.js --mock"`): it holds the port and
  the next run talks to it.
- Headless Chromium says `Notification.permission` is "denied" even after granting it: a test stubs it to "granted".
