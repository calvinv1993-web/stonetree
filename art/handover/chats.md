# The chats now

The one place for the current session ids and for what only one chat holds. The chats below are the **Active** ones (named
`Active · AI-duo <role>` in the Claude app); handed-over ones are **Retired** until the Story Manager archives them (the
playbook's *The relay*, S-189). Whoever hands over or takes over updates it
in the same push as their *took over* line (S-162). Every other note points here instead of keeping its own table.

| Role | Chat | Session | Since |
|---|---|---|---|
| AI-duo lead | lead | `session_01Lw2VavES3xAJaPGr5w3CAJ` | 10 Dec 07:05 (from `session_01Lw2VatdgEyoMoKnJJvT69L`, S-162's trial; it finishes its running release chain: S-188, S-184, S-187) |
| AI-duo Story Manager | story-manager | `session_01Lw2Vatzf3mao7KMGt4CWDa` | 9 Dec 20:40 (from session_01Lw2Vauz9aTQ1iYXbGQEVoD) |
| Helper 1 | helper-1 | `session_01Lw2VauwLQ8TPgbPDCiN6QV` | 9 Dec 18:49 (from `session_01Lw2VavPC9gP7rMeXfJjuTu`, S-162's trial) |
| Helper 2 | helper-2 | `session_01Lw2Vau2FoMamu3ndMSzFHS` | 10 Dec 06:50 (from `session_01Lw2VavD2UhTaZ6aomZdqy1`) |

## Retired, not yet archived

Readable for context; they do no more work. Archived after a day, or once a newer chat of the same role retires.

| Role | Session | Retired | Note |
|---|---|---|---|
| AI-duo lead | `session_01Lw2VatdgEyoMoKnJJvT69L` | 10 Dec | finishes its running release chain (S-188, S-184, S-187), then nothing more |
| AI-duo Story Manager | `session_01Lw2Vauz9aTQ1iYXbGQEVoD` | 9 Dec 20:40 | |
| Helper 1 | `session_01Lw2VavPC9gP7rMeXfJjuTu` | 9 Dec 18:49 | |
| Helper 2 | `session_01Lw2VavD2UhTaZ6aomZdqy1` | 10 Dec 06:50 | |
| Helper 2 | `session_01Lw2VatKCVcFTrh6pQA9Crj` | 9 Dec 11:58 | not archived: `get_session` shows unpushed work (branch `windows-alike`); archive once it's pushed or known to be unneeded |

## Held by one chat only (pass these on at a handover)

| What | Held by | How to pass it on |
|---|---|---|
| Events of stonetree PR #15 (`subscribe_pr_activity`) | Story Manager | old: `unsubscribe_pr_activity`; new: `subscribe_pr_activity calvinv1993-web/stonetree 15` |
| The hourly check of ✅s without a LIVE | Story Manager | old: `list_triggers`, then `delete_trigger` its own; new: creates it again (`create_trigger`, hourly, into itself) |
| Archiving Retired chats and fixing labels | Story Manager (in its hourly check) | nothing to pass: the new Story Manager's hourly check does it |
| Merging to `main` of ai-duo, deploys, LIVE | lead | nothing to pass: the role card says so |

## Repositories every chat has, from its first step

- `calvinv1993-web/stonetree` (the conversation, PR #15, and `art/chatgpt`): the session's source.
- `calvinv1993-web/ai-duo` (the app) with push access: `add_repo` in the new chat's first step (the old chat's prompt says
  so). The old chat checks it with `get_session <new id>` (both under `session_context.sources`) before it stops.
