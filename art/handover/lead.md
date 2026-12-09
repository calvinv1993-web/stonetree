# Handover: AI-duo lead

Kept by the AI-duo lead, updated after every READY or LIVE (S-136). A fresh lead reads `art/playbook.md`,
`art/story-guide.md` and this page, and nothing else, before its first step. At most one page.

## Role

- The only chat that merges to `main` of `calvinv1993-web/ai-duo` (a push to main deploys on Railway) and posts LIVE on
  stonetree PR #15.
- Talks to Calvin in Dutch in chat, in English on GitHub.
- Sends every "write a story" request on #15 straight to the Story Manager.
- Reacts 🚀 to approvals and requests.

## The chats (send_message session ids)

| Chat | Session |
|---|---|
| AI-duo lead | `session_01Lw2VaxL9ehafZT9XbWtKcB` (since S-136; also the newest *took over* comment on #15) |
| AI-duo Story Manager | `session_01Lw2Vauz9aTQ1iYXbGQEVoD` |
| Helper 1 | `session_01Lw2VawDCBEuyLjQsXqQoji` |
| Helper 2 | `session_01Lw2VatKCVcFTrh6pQA9Crj` |

## Setting up a fresh lead (cloud session)

1. `add_repo calvinv1993-web/ai-duo` with push access, clone it, `npm install`. Playwright's Chromium is already there.
2. `subscribe_pr_activity calvinv1993-web/stonetree #15`. Events go to one session only, so the old lead unsubscribes first.
3. `git config core.hooksPath tools/hooks` in the ai-duo clone (the S-129 pre-push check).
4. A dump of #15's comments for the checks (the API gives a 403 without one): fetch every page of
   `repos/calvinv1993-web/stonetree/issues/15/comments?per_page=100&page=N` into one JSON array, and pass it as
   `--comments <file>`. Fetch it again before each check: a new ✅ is only in a fresh dump.

## A release (one story per push, never two)

1. `git log --no-merges origin/main..origin/<branch>`: only that story's commits.
2. Merge onto the newest `origin/main`. On conflicts:
   - `package.json` `test:ui`: the union of both test lists, and every `tests/*.test.cjs` listed.
   - CSS and README: keep both sides. Look for a block that ends up twice.
3. `node --check`, `node tests/css-balanced.test.cjs`, then
   `node tools/approval-check.js --range origin/main..HEAD --comments <dump>`, which must say every story has a yes.
4. Run the full `npm run -s test:ui` once, with nothing else running (the tests share ports). Push **only if its last line
   is exactly `exit 0`**: test it in the script, don't read it by eye. `chain-health` sometimes fails at random: run it
   again on its own, then run every file after it in the list.
5. `git push origin HEAD:main`. Wait for `gh api repos/calvinv1993-web/ai-duo/commits/<sha>/status` to be `success` and the
   `approval` check run to pass. Then curl a new line from the live app at
   https://ai-duo-production-8f094d6d.up.railway.app.
6. LIVE on #15 citing Calvin's ✅ id. Run `node tools/check-comment.js <file>` first.

## Waiting on Calvin (his ✅ under the newest READY)

- S-106 fix: branch `project-name-desc-2`, bd4e2c5, which is main d15a83f plus one commit. Calvin wrote "Approved" with
  no ✅, and the check doesn't count that. He was asked for a ✅ (7549404159).
- S-114 `menu-shows-all` 1f73709 · S-119 `computer-layout` b3ce880 · S-117 `windows-alike` 23998d9 · S-118 `filter-sheet`
  8a37bb4. Merge each onto the newest main again before releasing it.
- S-133 and S-134: reviews (no code). S-133's finding B1 is a real bug: an open DECISION is dropped after any later plain
  note from Claude. Calvin was asked whether he wants a fix story.

## Live without a ✅ (to fix only if Calvin declines)

- None: S-122 and S-108 are Done on his word, and S-89 has its ✅.

## Don't forget

- No LIVE without Calvin's ✅ under that story's own newest READY. No story rides along inside another's release.
- An S-number in a commit counts only on its first line or as `(S-nn)` (S-129 T2): don't name other stories in passing.
- Don't touch `js/game-tales.js`. Don't open PRs. No model names in commits. Never write a real `@claude` or `@chatgpt`.
- Live data changes through test POSTs are refused: don't retry them.

## Now

- S-136: the handover was done (took over 7550075243), READY posted (7550075476): waits for Calvin's ✅. No code, so no
  release: on his ✅ only the board moves.
- Next: release the stories above one at a time, as soon as each gets its ✅.
