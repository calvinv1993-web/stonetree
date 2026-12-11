# State: AI-duo lead

Kept by the lead, updated after every hand-out, READY or LIVE (S-162). The role card is `../lead.md`; who's who is
`../chats.md`; the release scripts are `../lead-tools/`.

## On now

- **S-162** (handover for every role): STARTED 7561444059; status for Kaitlin 7567435645; Calvin's "Yes" 7567638603.
  The four trials: Story Manager (9 Dec 20:40), helper 1 (20:39), helper 2 (10 Dec 06:41), and this lead's (now). **The new
  lead posts the READY**, with what each new chat knew and had to ask:
  - Story Manager: knew its duties, queue, drafts, backlog, rules, setup and language; stuck on add_repo (Calvin's yes in
    that chat), read "art/chatgpt" as an ai-duo branch, missed a "last #15 comment" line and people.md, check-comment
    written two ways. All fixed in the playbook (e378a7d).
  - Helper 1: knew all setup and rules from the notes; only add_repo (1h45m idle until Calvin came); "art/chatgpt" without
    "stonetree". Fixed (e378a7d).
  - Helper 2: knew everything (role, open READYs, status-log test, tips); only add_repo (expected); check-comment.js
    refused the took-over line without `--comments` (that folder isn't in art/inbox): worth a line in the playbook.
  - Lead (session_01Lw2VavES3xAJaPGr5w3CAJ, 10 Dec): knew its duties, setup, release steps and scripts from the notes; only
    add_repo (the permission check refused it before Calvin was asked; his "Ja" fixed it). Not in the note: the old lead's
    release chain was still running (S-188, S-184, S-187); found in its `list_events`. Fixed in the playbook: the old lead
    names a running chain in its state note and finishes it; the new lead reads `list_events` and starts no release
    before that. Helper 2's check-comment point is in the playbook too.
  - No pictures (no screen changed): the READY names the files on art/chatgpt instead (`art/handover/*.md`, `state/*.md`,
    `chats.md`, `lead-tools/`, the playbook's *Handing over*).

## Next

- Main 46961f7 (test-only fix of tests/live-and-fix.test.cjs, 11 Dec 00:59; CI and deploy green). Nothing approved waits.
- Waiting for a ✅ under their newest READY: S-220 (7603834816), S-222 (7606196587, branch profile-photo-in-chat
  bfe1be7), S-226 (7604108831), S-227 (7604632007), S-228 (7605120801, branch workspace-home-bold e751b0e).
- Draft bug story 7605023416 (queue Now line overlaps when started on an earlier day; queue-now-time fails 00:00-00:45 UTC).
- How to release: copy `lead-tools/*` to ~/lead-scratch; write `chain.txt` (`S-nn <branch> <folder>` per line, in Going
  live order) and run `bash chain.sh` in the background. It waits for the order check, merges, runs the suite, pushes
  (`ship.sh`), posts the LIVE (`live2.py`). A conflict outside CSS/README, a failing suite or a failing approval check
  stops it: abort the merge (`git merge --abort; git checkout -B rel origin/main`) and send it to its builder.
  `waitorder.sh` waits until a story may go by the order check, then runs the chain.
- S-212 (`tools/release-batch.js`) and S-214 (`tools/watch-approvals.js`) are live but not yet used by the lead: try them.
- S-213 is live: docs/features/ files, merged by a driver and hook (`core.hooksPath tools/hooks` in the clone).
- Rules learned today: a READY's commits must each name its story; never name another story in a commit's first line;
  a new READY needs a new ✅; ETA lines only after a ✅; nothing else under a READY that waits.

## Last #15 comment handled

- 7606196587 (S-222 READY). Took over: 7604732276. Since 7604632007: Calvin asked about S-228 (7604663202); helper 1 STARTED S-228
  again after Calvin's ❌ (7604678236), so S-228 is In progress, not waiting for a ✅.

## Don't forget

- Push to main: `APPROVAL_COMMENTS=<dump> APPROVAL_PEOPLE=<people.md> GOING_LIVE=<projects.md> git push origin HEAD:main`.
  Kaitlin's ✅ counts (S-176).
- Tests with a clock: three broke at midnight UTC (fixed 39b3cd1). If one fails on main too, fix the test (test-only
  commit, pushed alone after a green run), never the check.
- Calvin's hard rule: nothing is built while the atelier shows Draft (7567092980).
- Every READY: before and after pictures (Calvin on S-177).
- Helper 1 hands over when Calvin is next active (it was at ~58%).
- Live 9–10 Dec by this lead: S-141 … S-182 (see #15's LIVE lines), the S-176 one first past the order check on Calvin's
  word in chat.
