# Atelier story intake and dispatch

Calvin's role split, effective 11 December 2026 on this workspace. Fetch the current `art/chatgpt` branch and read this note when resuming an existing session, before acting on queued requests. It supersedes earlier instructions about **who writes Story Requests** in generated agreements and old handovers. All other approval, release, access and working rules stay in force.

| Role | Responsibility |
| --- | --- |
| **ChatGPT Dot, Story Manager** | Sole writer for authorised Story Requests made through Atelier on stonetree PR #15. This includes requests whose first line addresses either Claude or ChatGPT. Reads the request and its attachments, reconciles existing work and the handover, then writes or amends one story and verifies its board lane. Never starts or hands out work. |
| **Claude, dispatch and follow-up** | The existing Claude Story Manager session keeps its PR #15 subscription and follow-up checks. It assigns Ready stories to free builders, one per chat, and routes approvals and feedback to the lead or builder. It does not write or rewrite stories from this intake, even when the request names Claude. |
| **Lead and helpers** | Keep their existing building, review and release roles. No assignments, approvals, permissions or deployment rules change. |

- A request's addressee is not the builder assignment. The Dot names the appropriate executor in each ordered task; writing a task never starts it. Claude only hands out existing Ready work.
- The Dot watches PR #15 directly through its own event-driven GitHub connection. PR #16 is still a read-only legacy mirror; do not use it as the sole intake or change who receives it. This change does not alter Claude's subscription or sessions.
- Deduplicate by the original PR #15 comment ID, the historical mirror ID if one exists, and the actual scope. Reconcile any previously drafted story or in-flight claim before writing. If an overlap is ambiguous, ask through one standalone Atelier TODO and wait for an explicit answer.
- Write as `ChatGPT: new task`, never as Claude. Preserve the request's own words and link. A request still addressed to Claude will not auto-match a ChatGPT-authored card. Only after the correct story is confirmed visible in the correct Atelier lane, close just the source queue entry in place, retaining its original wording, ID and link to that card. Do not delete the source or create an extra card to clear the queue. Do not rewrite another member's request to dismiss a duplicate without the required authorisation.
- The author does not use ChatGPT Work or Codex, execute or delegate work, approve, merge, or deploy. Do not hand-edit generated `art/agreement.md`, `art/projects.md` or `art/people.md`.

**Later phase:** Ask the Story Manager status questions still stay on the existing Claude path. Moving that feature to Dot is a separate step, only after an authentic Claude-addressed Story Request has been processed end to end under this split with no duplicate card. Then verify reply attribution, requester-only visibility, notifications and what the app actually displays before switching; never impersonate Claude to make a reply parse.
