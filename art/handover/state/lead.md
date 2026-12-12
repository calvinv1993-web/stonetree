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

- Main 64ed6d2 after S-230 (LIVE 7612831184, 11 Dec 07:06; S-222 LIVE 7612590473 before it). S-162 closed NO-DEPLOY
  (7656091317) after Calvin's ✅. Limits stopped every chat from 11 Dec ~07:00 to 12 Dec 17:00.
- **In use since 12 Dec 17:10 UTC**: the approvals watcher (S-214) runs in the background with `--run "bash
  ~/lead-scratch/batch.sh"` and `--state ~/lead-scratch/watch.json`; every release goes as a batch (S-212) through
  `batch.sh`. After a restart of this machine: start the watcher again first (the role card's *Setting up*, step 3) and
  tell the Story Manager. Until the first batch has run, the Story Manager also forwards ✅s.
- Building: `2026-12-11-ai-duo-release-in-batches-for-real` (STARTED 7612598407, CONTINUE 7656058869). READY after the
  first real batch, with its timings against one by one (about 15 min a story: S-228 12 min, S-222 and S-230 15 min
  each after a failed first run).
- Waiting: S-226 (helper 1 rebases `chat-keyboard` to `chat-keyboard-2`, then a new READY and ✅; its old ✅ is marked
  handled in watch.json so it doesn't start a batch that can't merge).
- Rules learned: a merge finished by hand skips the post-merge hook, so build the feature guide (`chain.sh` does now);
  a state note never says "try it": a live rule is a duty from the hour it's live (Calvin, 11 Dec).

## Last #15 comment handled

- 7656091317 (S-162 NO-DEPLOY).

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
