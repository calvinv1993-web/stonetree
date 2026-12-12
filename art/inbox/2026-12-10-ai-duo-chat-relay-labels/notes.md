# S-189 Claude's chats as a relay: Active, Retired, Archived

T1 by helper 2, 10 Dec. Nothing in the app changes: it's the way of work, kept on this branch.

- `art/playbook.md`: *The relay: Active, Retired, Archived* (the three labels and what each means), and both handover
  checklists (the old chat names the new one Active and itself Retired; the new chat runs at once with every yes the
  old chat had).
- `art/handover/helper.md`, `lead.md`, `story-manager.md`: the relay in each role card; the Story Manager's hourly
  check keeps the labels right and archives what's due.
- `art/handover/chats.md`: the Active chats, a *Retired, not yet archived* table, and who archives.

## Today's tidy (10 Dec, about 07:00 UTC)

Active: `session_01Lw2VavES3xAJaPGr5w3CAJ` (lead), `session_01Lw2Vatzf3mao7KMGt4CWDa` (Story Manager),
`session_01Lw2VauwLQ8TPgbPDCiN6QV` (helper 1), `session_01Lw2Vau2FoMamu3ndMSzFHS` (helper 2).

Retired: `session_01Lw2VatdgEyoMoKnJJvT69L` (lead, 10 Dec), `session_01Lw2VavD2UhTaZ6aomZdqy1` (helper 2, 10 Dec),
`session_01Lw2Vauz9aTQ1iYXbGQEVoD` (Story Manager, 9 Dec), `session_01Lw2VavPC9gP7rMeXfJjuTu` (helper 1, 9 Dec),
`session_01Lw2VatKCVcFTrh6pQA9Crj` (helper 2, 9 Dec: kept, it has unpushed work).

Archived: `session_01Lw2VawCDe9yEuercxjHkEi` (lead, 9 Dec), `session_01Lw2VaxL9ehafZT9XbWtKcB` (lead, 9 Dec),
`session_01Lw2VawDCBEuyLjQsXqQoji` (helper 1, 9 Dec).

Left alone: Calvin's own chats that are not AI-duo roles (ServiceNow, Tilequest).

## After Calvin's question (7578080097)

- Tested: an archived chat's conversation can still be read (`list_events` on `session_01Lw2VaxL9ehafZT9XbWtKcB` after
  archiving returned its last turns of 9 Dec). So a Retired chat is now archived as soon as its handover is done.
- Archived too: `session_01Lw2VavD2UhTaZ6aomZdqy1`, `session_01Lw2Vauz9aTQ1iYXbGQEVoD`, `session_01Lw2VavPC9gP7rMeXfJjuTu`.
  Still waiting: the retired lead (its release chain) and `session_01Lw2VatKCVcFTrh6pQA9Crj` (unpushed work).
- New in the playbook and the role cards: *Something only Calvin can do: always a TODO*.
