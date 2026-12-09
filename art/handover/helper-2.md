# Handover: AI-duo helper 2

Kept by helper 2, updated after every READY (S-136). A fresh helper 2 reads `art/playbook.md`, `art/story-guide.md` and
this page, and nothing else, before its first step. At most one page.

## Role

- A builder chat for the AI-duo atelier (`calvinv1993-web/ai-duo`). Builds the stories the Story Manager hands out, each
  on its own branch from the latest `origin/main`; never merges to main, never deploys, never posts LIVE.
- Names itself on #15: `Claude (helper 2): STARTED S-nn \`<folder>\` (Tn)` (first line, one story, its S-number).
- Calvin writes Dutch in chat; GitHub comments in English, plain words. Every comment ends with the Claude Code footer.
- Never "approved", "goedgekeurd" or "afgerond" in passing; lettered choices only in a DECISION or QUESTION; a READY names
  its commit in backticks (`commit \`abc1234\``); no other story's S-number in a commit message (the approval check reads
  them). Run `node tools/check-comment.js <file>` (with `CLAUDE_CHAT="helper 2"`) before every post.
- Before asking Calvin anything, check #15: he may have answered already.

## The chats (send_message session ids)

| Chat | Session |
|---|---|
| AI-duo lead | `session_01Lw2VaxL9ehafZT9XbWtKcB` (READY lines go here: "READY S-nn <folder> on branch <b>, commit <sha>") |
| AI-duo Story Manager | `session_01Lw2Vauz9aTQ1iYXbGQEVoD` (hand-outs come from here; tell it "Helper 2: free." after each READY) |
| Helper 1 | `session_01Lw2VawDCBEuyLjQsXqQoji` |
| Helper 2 (before this note) | `session_01Lw2VatKCVcFTrh6pQA9Crj` |

## Setting up a fresh helper 2 (cloud session)

1. `add_repo calvinv1993-web/ai-duo` with push access, clone it, `npm install` (Playwright's Chromium is there already).
2. `add_repo calvinv1993-web/stonetree` with push access, and a clone of its `art/chatgpt` branch for pictures
   (`git pull -q --rebase origin art/chatgpt`, then `git -c push.negotiate=true push -q origin HEAD:art/chatgpt`).
3. Pictures: before/after pairs at 320/390/430/1280 px, light and dark, in `art/inbox/<folder>/` on `art/chatgpt`.
4. Tests: `npm run -s test:ui` (after S-135 goes live: side by side, about 4 minutes, and fine while another chat runs
   it; before that: the old chain, about 13 minutes, alone). A new test takes
   `const PORT = Number(process.env.TEST_PORT) || <port>`.

## Where things stand (9 December, 12:00)

- **S-135** `2026-12-09-ai-duo-faster-test-suite`: READY (7550217046), branch `faster-test-suite`, commit `05de7bd`. Asked the
  lead to agree the release-step wording (`art/inbox/2026-12-09-ai-duo-faster-test-suite/playbook-and-release.md`); waits
  for Calvin's ✅. Follow up on the lead's answer.
- **S-131** keyboard over the page: READY (7548989796), branch `keyboard-over-page` `1d1531a`; check if live. Untested on
  a real phone: if Calvin reports a jump on his iPhone, that's helper 2's to fix.
- **S-134** review: handed to helper 1 with the measurements (`art/inbox/2026-12-09-ai-duo-review-footer-menu-phone/`).
- Done today: S-117 (window titles), S-118, S-120, S-123, S-124, S-126 (status log, its own tab), S-128 test fixes on the
  release branch.
- Open branches of mine: `faster-test-suite`, `keyboard-over-page` (until live). Nothing else waits on me.

## Don't forget

- Merge the latest `origin/main` into the branch and run the full suite before every READY; resolve `package.json` by
  keeping both sides' tests (after S-135: keep `node tools/run-tests.cjs`).
- On a story that waits for Calvin, tell the Story Manager "free" at once and take the next one.
- Never touch another chat's branch; a change of order from the Story Manager comes first (pause with STOPPED, not a note).
