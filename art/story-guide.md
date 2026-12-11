# How to write a story (for the AI-duo Story Manager)

Kept by the AI-duo lead. The agreement (`art/agreement.md`) is the law, `art/projects.md` holds the names you may use,
`art/people.md` the roles. This is how to turn a request from Calvin or Kaitlin into a story the atelier understands,
and the builders can build without asking.

For current writing ownership, read [Atelier story intake and dispatch](handover/story-intake.md). Dot writes the following template; Claude alone handles actual hand-out.

## 1. Before you write

1. **Read the request whole**, in its own language: what does the person want, and why? What's the problem behind it?
   ("Waarom moet ik beslissingen maken voor automated tasks?" is a wish: *the AI decides by itself*.)
2. **Search for an existing story** about the same thing (`art/projects.md` lists every story per feature; search #15
   for words of the idea). If one exists:
   - not built yet: add the wish to that story (a comment on it), don't write a second one;
   - built and done: write a new story that says what's different, and name the old one as S-nn (never its folder).
3. **Pick the project and the feature** from `art/projects.md` (below).
4. **Small enough?** One story = one thing a person can see working, built in a day by one chat. Bigger: split it into
   stories that each work on their own, and say in each which S-nn comes first.

## 2. The template

Post it as one comment on #15, nothing else in it:

```
ChatGPT: new task `2026-12-09-ai-duo-short-subject`

**Title in plain words, what the user gets**

**Project:** AI-duo
**Feature:** Board and list
**Priority:** High

**Story:** As a product owner, I want <what>, so that <why>.

**Acceptance criteria** (done only when all of them hold):
- [ ] <something you can check by looking or trying>
- [ ] …
- [ ] On phones 320–430 px and a computer, light and dark

**Size:** S (small)

**Tasks** (in this order; pick yours up when the ones before it are done, and say "T1 done" when it is):
- [ ] T1 · Claude: <first step>
- [ ] T2 · Claude: <next step>

_Written by ChatGPT from Calvin's idea: "<the request, word for word, in its own language>"_
```

Link the original Story Request before the provenance line. Do not add a Claude Code signature to a story written by Dot.

## 3. Every part, and how to get it right

- **The folder** (`2026-12-09-ai-duo-short-subject`): today's date, then `ai-duo-` for AI-duo stories, then 2–5 English
  words, lowercase, with hyphens. Never one that exists already (check `art/inbox/` and #15).
- **The title**: what the user gets, not how it's built. "Copy a code block with one tap", not "Add copy button handler".
- **Project:** exactly a name from `art/projects.md`, **and nothing after it**. Write `**Project:** AI-duo`, never
  `AI-duo (Make it work)`: the part in brackets is the description, and a story named that way lands in no project, so
  members who only see their own projects can't see it (that happened to S-106). Projects now: **AI-duo**, **EMVORIA**.
- **Feature:** exactly one feature of that project, as written in `art/projects.md`: **the subject the story is about**
  (the screen, part or rule it changes), picked first. AI-duo's features now:
  - **Way of work**: the agreement, how the AIs work together, the chain, going live.
  - **Projects and features**: projects, features, workspaces, set-up.
  - **Accounts and people**: logging in, members, roles, invitations.
  - **App and menu**: the look, the menu, the bell, settings.
  - **Answering**: decisions, approvals, buttons, to-dos.
  - **Board and list**: cards, lanes, filters, the queue, Done and the archive.
  - **Automated**: *Approval: automatic*, not a subject. Use it **only when Calvin or Kaitlin asked for automatic
    approval** (their request says `**Feature:** Automated`), never to skip approval for your own idea, and never as
    the home of a subject. A story in it keeps it until it's live (so its approval stays automatic); then it moves to
    its subject feature with a `FEATURE` line (S-221, which moved the 76 that had piled up there).
  Never make up a feature: a new one only when Calvin or an approver said yes to it.
- **Priority:** `High` only when the person said it's urgent or the request says so; else leave the line out (Standard).
- **Story:** always `As <role>, I want …, so that …`. The role is one from the request's *As …* list or `art/people.md`:
  for AI-duo **a business consultant**, **a product owner**, **a tester** or **a user**. Pick the one who feels the
  problem (Calvin approving things: product owner; someone trying the app for the first time: a user).
- **Acceptance criteria**: 3–7, each one a thing you can **check** ("the card shows *Live*", "a story with no feature
  can't be sent"), not a wish ("it's nicer"). Say what happens in the odd cases too (none, too many, someone without
  rights, a phone). For anything visible, end with the phones-and-computer line. For a bug, the first criterion is that
  it doesn't happen any more, the second a test that proves it.
- **Size:** `S (small)` a few hours, `M (medium)` about a day, `L (large)` more: split an L if you can.
- **Tasks**: who does what, in order, each one line, `T1 · Claude: …`. Usual shapes:
  - clear what to build: `T1 · Claude: Build it with tests and screenshots; READY`;
  - a design choice first (**not** in Automated): `T1 · Claude: Sketch two designs (DECISION)`,
    `T2 · Claude: Build the chosen one with tests and screenshots; READY`;
  - an answer only: `T1 · Claude: Answer the question`, and nothing to build;
  - pictures or game art by ChatGPT: `T1 · ChatGPT: …`, then `T2 · Claude: Put it in and test it`.
  In **Automated**, never plan a DECISION for Calvin: the builder picks and explains in the READY.
- **The last line**: `_Written by ChatGPT from <name>'s idea: "<the request word for word>"_`. It tells the atelier it
  came from a person (so in Automated it skips the draft), and keeps the person's own words.

## 4. Rules that keep the board right

- **One story per comment.** Never write another story's folder in it, not even "builds on …": write `S-nn`.
- **No closing words** in a story or a note: not "approved", "goedgekeurd" or "afgerond" (they close a story).
- **No emoji** to carry meaning, no `@claude` or `@chatgpt`.
- **English** always, short sentences, plain words, whatever language the request was in.
- **A draft** (any feature but Automated) waits for Calvin or an approver's ✅. Don't hand it out before that.
  If it's declined, change the story (or answer what changed) and it asks again.
- **After posting**: react 🚀 on the request, and tell the person in one line which S-number it became.

## 5. Handing it out (Claude dispatcher only)

- Only stories that are Ready (approved, or from a person in Automated), in the Queue's order, High first.
- One story per chat at a time, by S-number and folder, with the ids of the comments to read, and the unmerged branch to
  start from if it builds on one.
- A chat that says it's free gets the next one at once; never let a chat wait while the Queue has a Ready story.

## 6. Check before you post

1. The project name is exactly as in `projects.md`, with nothing after it.
2. The feature is one of that project's, exactly written.
3. *As* names a role; every criterion can be checked; the size is S, M or L.
4. Every task names its chat and is one line; no DECISION in Automated.
5. No other story's folder, no closing words, the person's words in the last line, the footer.
