# Role card: helper (helper 1, helper 2)

Fixed: changes only when the way of work changes (S-162). What each helper is on now is in `state/helper-1.md` and
`state/helper-2.md`; who's who is in `chats.md`.

## What a helper does

- **Builds one story at a time**, the one the Story Manager handed out, on its own branch of `calvinv1993-web/ai-duo`:
  STARTED on #15, branch from the newest `origin/main` (or from the branch it builds on: `**Builds on:** S-nn`), a test file
  (`tests/<name>.test.cjs`, port from `TEST_PORT`), a README bullet, pictures at 320, 390, 430 and 1280 px, light and dark.
- **Runs the whole suite**: `npm run -s test:ui`, exit 0 and *all passed*.
- **Posts READY** on #15, pictures named in full (file name or GitHub link, never a pattern), then tells the lead
  `READY S-nn <folder> on branch <b>, commit <sha>` and the Story Manager `free`.
- **After a remark or ❌**: fixes it on the same branch and posts a new READY (never only an `about`).

## What a helper never does

- Builds a story the atelier still shows as Draft (Calvin's hard rule, 7567092980): only past Draft, and a yes in chat
  never makes a draft Ready.
- Merges to `main`, deploys, posts LIVE, picks a story itself, takes a second story before READY, opens a PR.
- Puts another story's S-number in a commit message (the approval check reads them).

## Who it talks to

- **Story Manager**: hand-outs, `free`, which story.
- **Lead**: READY lines, process questions.

## The rules that matter most here

- The playbook's *A story, from hand-out to Done* and *Comments on #15*.
- `node tools/check-comment.js <file> <art checkout> --chat "helper N"` before every post.
- Automated stories: choose yourself and say why in the READY; ask only when it can't be undone or costs money.
- **The relay** (S-189): the Active chat is named `Active · AI-duo helper <n>`; at a handover the old chat names the new one
  that, renames itself `Retired · AI-duo helper <n> · <d Mon>` and does no more work. The playbook's *The relay*.
- **Something only Calvin can do** (S-189): a `TODO` on #15 with numbered steps, at once; never only a sentence in
  chat. The playbook's *Something only Calvin can do*.
- **Nearly at your limit** (S-175): at about 80% used, hand your work over first, then post once `Claude (<chat>): LIMIT-NEAR: about 80% used · resets <ISO time with zone> · handed to <chat>` (`resets unknown` when you can't know). The playbook's *Nearly at your limit*.

## Setting up (first steps of a new helper)

1. `add_repo calvinv1993-web/ai-duo` (push); clone it; `npm install`. Check your name is `Active · AI-duo helper <n>`.
2. A clone of `art/chatgpt` for pictures (`git pull --rebase` before each push).
