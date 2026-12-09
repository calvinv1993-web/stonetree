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
| Helper 1 | `session_01Lw2VavPC9gP7rMeXfJjuTu` (since S-136) |
| Helper 2 | `session_01Lw2VavD2UhTaZ6aomZdqy1` (since S-136) |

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
   - `package.json` `test:ui`: it stays `node tools/run-tests.cjs` (S-135: the runner finds the test files itself). A
     branch from before S-135 that still appends to the old list: keep the runner's line, and give its new test file
     `const PORT = Number(process.env.TEST_PORT) || <port>` (`node tests/test-ports.test.cjs` checks).
   - CSS and README: keep both sides. Look for a block that ends up twice.
3. `node --check`, `node tests/css-balanced.test.cjs`, then
   `node tools/approval-check.js --range origin/main..HEAD --comments <dump>`, which must say every story has a yes.
4. Run the full `npm run -s test:ui` once (about 4 minutes; it may run while a helper runs it too). Push **only if
   its exit code is 0**: test it in the script, don't read it by eye. A failing file is named in the run's last
   lines; run it again on its own with `node tools/run-tests.cjs <name>` (e.g. `chain-health`) if it may have
   failed at random, then the whole run once more.
5. `APPROVAL_COMMENTS=<dump> git push origin HEAD:main` (the pre-push hook gets a 403 without the dump). Wait for `gh api repos/calvinv1993-web/ai-duo/commits/<sha>/status` to be `success` and the
   `approval` check run to pass. Then curl a new line from the live app at
   https://ai-duo-production-8f094d6d.up.railway.app.
6. LIVE on #15 citing Calvin's ✅ id. Run `node tools/check-comment.js <file>` first.

## Waiting on Calvin (his ✅ under the newest READY)

- S-142 (lead, Automated): branch `feature-in-write-bar`. He wrote "Dit kan cleaner" (7551178030); made calmer, new READY due.
- S-139 (lead): branch `tidier-cards`, on S-138's branch. READY due after its full run.
- S-137 `attach-with-message` 70916f3 · S-114 `menu-shows-all` c7e1b2a · S-119 `computer-layout` 2de8e79 (helper 1, fresh READYs).
- S-133 and S-134: reviews (no code). S-133's finding B1 (an open DECISION dropped after a later plain note) waits for
  Calvin's word on a fix story.
- A fix approved after a story's first LIVE (S-106) isn't in the Going live list: check the order by hand (approval
  times, files touched).

## Live without a ✅ (to fix only if Calvin declines)

- None: S-122 and S-108 are Done on his word, and S-89 has its ✅.

## Don't forget

- No LIVE without Calvin's ✅ under that story's own newest READY. No story rides along inside another's release.
- An S-number in a commit counts only on its first line or as `(S-nn)` (S-129 T2): don't name other stories in passing.
- Don't touch `js/game-tales.js`. Don't open PRs. No model names in commits. Never write a real `@claude` or `@chatgpt`.
- Live data changes through test POSTs are refused: don't retry them.

## Now

- Live today: S-135 05de7bd, S-106 fix 4455cba, S-138 2c5efd3, S-118 1cf8184, S-117 ae777e3.
- Worktrees: ai-duo-rel (releases), ai-duo-139, ai-duo-142. Run one full suite at a time: two at once make chain-health
  fail at random.
