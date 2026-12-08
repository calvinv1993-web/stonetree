# AI-duo board on iPhone — version 2

**Recommendation: 01 · Approval Inbox.** On opening, the first draft to review is already named, the review button sits near the thumb, and the next draft is available immediately after approval. Undo remains next to the confirmation. The other three stories and the quiet handoff stay visible without crowding the next action. **07 · Work Signals** is the runner-up. It surfaces task progress and the quiet handoff more clearly, at the cost of making Calvin pick a row before he starts reviewing. **08 · Review Buttons** is the third option worth testing: per-story Review is easy to discover but adds four competing buttons.

The prior recommendation rated visual cleanup too highly. This round weights how the screen works. The baseline has four six-line draft cards, part of a lane cut off to the right, and five similarly weighted toolbar controls. Its repeated date, writer, current actor and approval label leave the quiet handoff easy to overlook. The four source stories are from [the first screenshot](files/IMG_0798.png) and [the bottom of the lane](files/IMG_0799.png).

| Design | Taps for first draft | Reach | Next step | Low cognitive load | Context | Build effort | Total / 50 | What changes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [01 · Approval Inbox](flow-v2-01.png) | 2 | 9 | 9 | 8 | 7 | 7 | 40 | Opens on the next draft and moves Review to the thumb area. The other drafts are short rows. |
| [02 · Swipe Inbox](flow-v2-02.png) | Swipe + tap, or 2 taps | 7 | 5 | 7 | 5 | 6 | 30 | Replaces cards with an inbox list and reveals a labeled action by swipe. Row tap is the visible fallback. |
| [03 · Daily Snapshot](flow-v2-03.png) | 2 | 6 | 7 | 7 | 8 | 6 | 34 | Puts drafts and the quiet handoff side by side as counts. It takes extra space before the first row. |
| [04 · Review Dock](flow-v2-04.png) | 2; 3 for another draft | 8 | 7 | 6 | 6 | 7 | 34 | Separates selection from the bottom Review action. Reviewing a different story introduces a tap. |
| [05 · One Draft at a Time](flow-v2-05.png) | 2 | 9 | 8 | 7 | 6 | 6 | 36 | Gives the draft a full screen to read and preselects the next item. The overview is secondary while reviewing. |
| [06 · Full-width Board](flow-v2-06.png) | 2 | 5 | 6 | 7 | 6 | 8 | 32 | Keeps lanes as full-width tabs and expands the selected story inline. Approve travels with the row. |
| [07 · Work Signals](flow-v2-07.png) | 2 | 7 | 7 | 7 | 9 | 7 | 37 | Shows task progress in the list and quiet work in a separate section. More useful for checking work after triage. |
| [08 · Review Buttons](flow-v2-08.png) | 2 | 7 | 9 | 6 | 7 | 7 | 36 | Gives each row a labeled Review button. Easy to learn, with less space for titles. |
| [09 · Selected Story](flow-v2-09.png) | 2; 3 for another draft | 8 | 7 | 5 | 7 | 6 | 33 | Keeps the selected story visible in a bottom preview while reading the rest of the queue. Selection adds a step. |
| [10 · Daily Sections](flow-v2-10.png) | 2 | 6 | 7 | 7 | 8 | 7 | 35 | Separates action, stalled work and what moved today. Important actions share the same vertical list. |

Each rating is a design estimate from 1 to 10. **Reach** considers whether both actions sit low enough for one thumb. **Next step** is how quickly you can tell what to tap. **Cognitive load** rewards visible controls and removes repeated metadata. **Context** rewards concise, useful information for approval and checking work. **Build effort** rates how easily the existing atelier could implement it. Tap counts follow the pictured path from opening to approval and exclude authentication.

## What to test before building

- Try 01, 07 and 08 with the same four drafts. Ask a first-time user to find the first approval, identify the quiet handoff and add an idea. Check whether they can name the required action within two seconds, then count taps. Test the iPhone one-handed before choosing.
- In the selected design, give the next item a clear verb for each kind of work: **Review draft → Approve draft**, **Review decision → Choose an option**, or **Review delivery → Approve delivery**. Free-text decisions still require typing. The four source stories are drafts, so the proof shows the draft path.
- The mockup shows Undo as an immediate reversal. Implementation must check that the story can still safely return to Draft before offering or applying Undo. The action result should update the list only after GitHub confirms it, and keep the story visible with a retry if approval fails.
- Render list sections, compact rows and the review sheet with HTML and CSS. Existing approval actions handle state changes. The swipe variant also needs a gesture handler and a normal tap path. No application behavior has been changed.

## Delivery checks

- Ten opening PNGs at 1284 × 2778 and ten companion strips at 1692 × 1228. Each strip uses the same approval as the basis for comparison and shows opening, action, and confirmation with Undo.
- All opening views use the same four source stories. Short display titles keep rows compact. Full title, date, author, feature and next actor remain available in story details. Draft status moves to the heading. The quiet 8 h signal stays visible on opening. Static layouts were checked for horizontal fit at 320, 390 and 430 points. Touch behavior and the two-second target were not tested on a device.
- The use of a reachable add action, attention-focused inbox and clearing a processed item draws on interaction patterns documented by [Things](https://culturedcode.com/things/support/articles/2803582/), [Linear](https://linear.app/docs/inbox) and [GitHub](https://docs.github.com/en/subscriptions-and-notifications/how-tos/viewing-and-triaging-notifications/managing-notifications-from-your-inbox).
