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
| Helper 2 (now) | `session_01Lw2VavD2UhTaZ6aomZdqy1` (took over from `session_01Lw2VatKCVcFTrh6pQA9Crj`) |

## Setting up a fresh helper 2 (cloud session)

1. `add_repo calvinv1993-web/ai-duo` with push access, clone it, `npm install` (Playwright's Chromium is there already).
2. `add_repo calvinv1993-web/stonetree` with push access, and a clone of its `art/chatgpt` branch for pictures
   (`git pull -q --rebase origin art/chatgpt`, then `git -c push.negotiate=true push -q origin HEAD:art/chatgpt`).
3. Pictures: before/after pairs at 320/390/430/1280 px, light and dark, in `art/inbox/<folder>/` on `art/chatgpt`.
4. Tests: `npm run -s test:ui` (side by side, about 6 minutes, fine while another chat runs it). A new test takes
   `const PORT = Number(process.env.TEST_PORT) || <port>`.

## Where things stand (9 December, 14:50)

- **S-146** `2026-12-09-ai-duo-queue-now-keeps-time`: READY (7554168626), branch `queue-now-keeps-time` `646c7e7`.
- **S-149** `2026-12-09-ai-duo-filter-and-chain-tidy`: READY (7554407859), branch `filter-and-chain-tidy` `b28de9b`; its U1
  (filter pickers) is S-118's.
- **S-150** `2026-12-09-ai-duo-long-columns-phone`: STARTED (7554421305), built on branch `long-columns-phone` `d373475`
  (on S-141's branch + main). Waits for S-141 on main: the lead solves S-141's clash with main (computer-layout,
  board-scrolls at 320) in its release and tells me; then rebuild S-150 on main, full suite, READY.
- **S-117** (7551096964, `windows-alike` `e626bf0`) and **S-118** (7551097281, `filter-sheet` `101ed29`): fresh READYs,
  wait for Calvin's ✅.
- **S-131** keyboard over the page: READY (7548989796), branch `keyboard-over-page` `1d1531a`; check if live.
- S-144 was handed to me and cancelled before I started (the lead finished it).
- Calvin said yes, in this chat, to building the Story Manager's hand-outs.

## Don't forget

- Merge the latest `origin/main` into the branch and run the full suite before every READY; resolve `package.json` by
  keeping main's `node tools/run-tests.cjs` line; an older test file then gets `Number(process.env.TEST_PORT) || <port>`.
- On a story that waits for Calvin, tell the Story Manager "free" at once and take the next one.
- Never touch another chat's branch; a change of order from the Story Manager comes first (pause with STOPPED, not a note).
