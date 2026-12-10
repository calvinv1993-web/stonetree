# The chats now

The one place for the current session ids and for what only one chat holds. The chats below are the **Active** ones (named
`Active · AI-duo <role>` in the Claude app); handed-over ones are **Retired** until the Story Manager archives them (the
playbook's *The relay*, S-189). Whoever hands over or takes over updates it
in the same push as their *took over* line (S-162). Every other note points here instead of keeping its own table.

| Role | Chat | Session | Since |
|---|---|---|---|
| AI-duo lead | lead | `session_01Lw2VavES3xAJaPGr5w3CAJ` | 10 Dec 07:05 (from `session_01Lw2VatdgEyoMoKnJJvT69L`, S-162's trial; archived 10 Dec 07:04) |
| AI-duo Story Manager | story-manager | `session_01Lw2VawstbJpyzb9GBA2eDL` | 10 Dec 10:27 (from session_01Lw2Vatzf3mao7KMGt4CWDa) |
| Helper 1 | helper-1 | `session_01Lw2VaxFB1QohuDeVNjAGmH` | 10 Dec 09:10 (from `session_01Lw2VauwLQ8TPgbPDCiN6QV`, context 73%) |
| Helper 2 | helper-2 | `session_01Lw2Vau2FoMamu3ndMSzFHS` | 10 Dec 06:50 (from `session_01Lw2VavD2UhTaZ6aomZdqy1`) |

## Retired, not yet archived

They do no more work and are archived as soon as the handover is done; only these wait (an archived chat stays readable).

| Role | Session | Retired | Why it waits |
|---|---|---|---|
| Helper 1 | `session_01Lw2VauwLQ8TPgbPDCiN6QV` | 10 Dec 09:15 | nothing unpushed; can be archived |
| Story Manager | `session_01Lw2Vatzf3mao7KMGt4CWDa` | 10 Dec 10:27 | its hourly check `trig_01VCxZZrDzEWcMN4JxLPubDL` is paused, not deleted (the delete was refused): the new one deletes it; then archive |
| Helper 2 | `session_01Lw2VatKCVcFTrh6pQA9Crj` | 9 Dec 11:58 | `get_session` shows unpushed work (branch `windows-alike`); archived once it's pushed or known to be unneeded |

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
