# State: AI-duo helper 2

What helper 2 is on, kept by helper 2 and updated after every READY. The role is in `art/handover/helper.md`, the chats'
session ids in `art/handover/chats.md`.

## Where things stand (9 December, 21:00)

- **S-164** `2026-12-09-ai-duo-microphone-everywhere`: READY (7566093257), branch `microphone-everywhere` `3a0b5d2`.
- **S-173** `2026-12-09-ai-duo-android-keyboard-write-bar` (Kaitlin's): READY (7566332357), branch `android-keyboard-write-bar`
  `18511e1`. Cause: overlays-content on Android shrinks nothing; now reads navigator.virtualKeyboard. Not tried on a real phone.
- **S-167** `2026-12-09-ai-duo-push-while-app-closed` (High, Kaitlin's): READY (7562393138), branch `push-while-app-closed`
  `0d0c7cb`. Web Push from the server (lib/push.js, data/push.json). Not tried on a real phone: if Kaitlin or Calvin
  reports one doesn't arrive, it's helper 2's to fix (ask which phone, and whether *Send a test* came).
- **S-158** `2026-12-09-ai-duo-icons-come-alive`: READY (7561656431), branch `icons-come-alive` `95f3849`. Its five extra
  icons stay ideas until Calvin says yes (the Story Manager asks him).
- **S-155** is live (7561634734); its playbook line is in.
- **S-131** keyboard over the page: READY (7548989796), branch `keyboard-over-page` `1d1531a`; check if live.
- **Next in my line**: S-163 choose dark or light (7560621192) → S-171 profile photo (7561396254). S-169 went to helper 1.
- **Handover trial** (the lead's ask): asked Calvin in my chat; no answer yet. Only at a story's end, after his yes.
- Calvin said yes, in this chat, to building the Story Manager's hand-outs.

## Don't forget

- Merge the latest `origin/main` into the branch and run the full suite before every READY; main moves fast while the
  lead releases: post once one run after a merge is green (the lead runs the suite on its own merge anyway).
- Check a READY with main's newest `tools/check-comment.js` (S-156 checks picture names).
- Kill any mock server a cut-off test or script left running (`ps aux | grep "server.js --mock"`): it holds the port and
  the next run talks to it.
- Headless Chromium says `Notification.permission` is "denied" even after granting it: a test stubs it to "granted".
