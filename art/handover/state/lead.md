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

- Main f108a1f after S-188 (LIVE 7579039268, 07:50 UTC 10 Dec). S-162 LIVE 7578021492, S-189 NO-DEPLOY 7578137150.
- **S-177 first** (Calvin 7578676551): helper 1 rebases on f108a1f, new READY; on Calvin's ✅ release it past the order
  check on his word, and say so in the LIVE.
- Then S-190 (✅ 7578875873). S-184, S-187, S-178, S-185 (✅'d) each refit their README bullet after S-177 and post a new
  READY (S-184/S-178 helper 2, S-187/S-185 helper 1). S-192 READY 7578995232 waits for a ✅.
- The suite runs with `TEST_JOBS=4`: at 6 jobs comment-cache's timing and accounts flake under load.

## Last #15 comment handled

- 7579039268 (S-188 LIVE).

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
