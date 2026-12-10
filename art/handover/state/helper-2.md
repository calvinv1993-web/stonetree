# State: AI-duo helper 2

What helper 2 is on, kept by helper 2 and updated after every READY. The role is in `art/handover/helper.md`, the chats'
session ids in `art/handover/chats.md`.

## Where things stand (10 December, 02:30)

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

## Don't forget

- Merge the latest `origin/main` into the branch and run the full suite before every READY; main moves fast while the
  lead releases: post once one run after a merge is green (the lead runs the suite on its own merge anyway).
- Check a READY with main's newest `tools/check-comment.js` (S-156 checks picture names).
- Kill any mock server a cut-off test or script left running (`ps aux | grep "server.js --mock"`): it holds the port and
  the next run talks to it.
- Headless Chromium says `Notification.permission` is "denied" even after granting it: a test stubs it to "granted".
