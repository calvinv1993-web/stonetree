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

- **S-154** (lead, High, Automated): branch `going-live-list-fix` 0ae96b6, READY 7554859443. Calvin chose "fix the check
  first", so it goes live FIRST. From then on the pre-push hook needs `GOING_LIVE=<projects.md>` as well as
  `APPROVAL_COMMENTS=<dump>`.
- **S-141** (lead, ✅ 7552451092): its release merge, conflicts solved, full run exit 0, is branch `release-141`
  15892a5 (main 0e07e9d + S-141). After S-154: merge `release-141` onto the newest main, full run, push. S-119's
  "page scrolls to the columns on a computer" gave way to S-141 (computer-layout test changed); say so in its LIVE.
  Then tell helper 2: S-150 rebuilds on it.
- **S-140's back-button fix** (✅ 7554038671): branch `back-plain-icon` e5f1c47, from the old helper 1 chat.
- S-144 (lead) `open-decision-stays` 22d103c. Helpers: S-145 → S-151 → S-152 (✅) → S-153 (a chain, that order),
  S-146, S-149, S-147, S-148. Their READY lines name branch and commit.

## A release, how it went today

- Merge conflicts were all "both added a CSS block at the end": keep both. Run a full suite on every merge: it caught two
  real clashes (S-139 vs S-119's `.where` line; S-141 vs S-119's fitBoard).
- One full run at a time: two at once make tests fail at random.
- Every step stops on its exit code; never pipe a check into `tail` without testing its exit (my S-139 slip).

## Don't forget

- No LIVE without Calvin's ✅ under that story's own newest READY. No story rides along inside another's release.
- An S-number in a commit counts only on its first line or as `(S-nn)` (S-129 T2): don't name other stories in passing.
- Don't touch `js/game-tales.js`. Don't open PRs. No model names in commits. Never write a real `@claude` or `@chatgpt`.
- Live data changes through test POSTs are refused: don't retry them.

## Now

- Live today: S-135, S-106 fix, S-138, S-118, S-117, S-143, S-142, S-137, S-114, S-119, S-140, S-139. No-deploy: S-133,
  S-134, S-136.
- Handed over at 15:05 (this chat was past half full). Nothing in progress.
