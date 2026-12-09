# Projects

_Kept by the atelier: updated by itself whenever Calvin adds, renames, describes or removes a project. Don’t edit it by hand._

For Claude and ChatGPT: when a story belongs to a project, use one of these names, exactly as written, in its
`**Project:** <name>` line or a PROJECT comment. Link only to a project listed here; don’t make up a new one unless
Calvin asks. An earlier name of a renamed project still works, but use the current one.

A project can have features: parts of the product, such as "Board". A story belongs to at most one feature of its
own project: name it with a line `**Feature:** <name>`, exactly as written under that project, or post
``Claude: FEATURE `<folder>`: <name>`` (a line ``- `<folder>`: <name>`` each for several). Don’t make one up: a
new name in a FEATURE comment makes that feature, so only after Calvin or an approver said yes to it.

A story has a priority: High or Standard (Standard unless said otherwise). Every High story is picked up before any
Standard one: pick up a Standard story only when no High story waits for you in your queue (finish the one you’re
working on first). Each project lists its open High ones under "High priority".

In a feature marked *Approval: automatic* a story that comes from a person (they wrote it, asked for it, or it says
"_Written by Claude from <name>'s idea_") needs no draft approval: Claude and ChatGPT pick it up first and answer their
own DECISION or QUESTION, choosing carefully and saying why that option is better. A story an AI thought of itself
stays a draft for a person; the READY waits for someone who may approve, and nothing goes live before that. Say so in
one comment per answer:
``Claude: AUTO-APPROVED `<folder>` (T2): <your answer> — <why>`` (for a decision, the option you chose). It never
answers a TODO, nor anything about keys, money, accounts or deleting, nor work outside that feature: those wait for
Calvin or an approver. An approver can still decline afterwards; that question then waits for a person. Automated
stories come first in your queue: once approved, pick them up without being asked.

## EMVORIA

Game EMVORIA

Earlier names: Sortia

Stories: 4

## AI-duo

Make it work

Stories: 147

Features:

- **Way of work** · S-15, S-17, S-20, S-26, S-38, S-43, S-47, S-69, S-71, S-72, S-75, S-94, S-97, S-100
- **Projects and features** · S-14, S-16, S-18, S-36, S-37, S-49, S-64, S-74, S-87, S-89
- **Accounts and people** · S-30, S-31, S-34, S-39, S-42, S-45, S-58, S-60, S-73
- **App and menu** · S-4, S-23, S-24, S-28, S-33, S-35, S-52, S-53, S-56, S-59, S-65, S-82, S-83, S-95, S-128, S-140
- **Answering** · S-9, S-10, S-12, S-19, S-21, S-27, S-46, S-50, S-51, S-55, S-57, S-61, S-124, S-137
- **Board and list** · S-8, S-11, S-13, S-22, S-25, S-29, S-40, S-41, S-44, S-48, S-54, S-62, S-63, S-66, S-67, S-68, S-70, S-88, S-90, S-92, S-93, S-96, S-98, S-125, S-130, S-138, S-139, S-141
- **Automated**: Stories that do not need member approval · S-76, S-77, S-78, S-79, S-80, S-81, S-84, S-85, S-86, S-91, S-99, S-101, S-102, S-103, S-104, S-105, S-106, S-107, S-108, S-109, S-110, S-111, S-112, S-113, S-114, S-115, S-116, S-117, S-118, S-119, S-120, S-121, S-122, S-123, S-126, S-127, S-129, S-131, S-132, S-133, S-134, S-135, S-136, S-142, S-143, S-144, S-145, S-146, S-147, S-148, S-149, S-150, S-151, S-152, S-153, S-154 · *Approval: automatic*

## Queues

For Claude, ChatGPT and the others: what each picks up next, in this order: automated stories first (a feature with
*Approval: automatic*), then further along first (In review, then
In progress, then Ready: finishing comes first), then the order in its lane on the board. Pick up the first one in yours
that doesn't wait for a person; one marked *waits* is skipped until it's answered, then it's first again.

- **Claude:** `2026-12-09-ai-duo-long-columns-phone` (now) · 1. `2026-12-09-ai-duo-queue-now-keeps-time` (automated) (waits) · 2. `2026-12-09-ai-duo-filter-and-chain-tidy` (automated) (waits) · 3. `2026-12-09-ai-duo-tab-name-and-settings-tidy` (automated) (waits) · 4. `2026-12-09-ai-duo-draft-author-same` (automated) (waits) · 5. `2026-12-06-intro-continuous-topdown` (waits)
- **ChatGPT:** nothing

## Going live

Approved stories not live yet, in the order they go live. One at a time: merged on top of the one before, the full test suite after each. Check with `node tools/release-order.js --check S-nn` before merging.

1. S-141 `2026-12-09-ai-duo-board-scrolls-in-columns` · branch `board-scrolls-in-columns` · builds on S-139
2. S-152 `2026-12-09-ai-duo-closed-bar-one-line` · commit `8f411ba` · after S-145, S-151 · builds on S-151, S-145 · touches README.md, public/atelier.css, public/atelier.js, tests/closed-bar-one-line.test.cjs, tests/message-box-small-phone.test.cjs, tests/right-story.test.cjs
3. S-148 `2026-12-09-ai-duo-details-last-bits` · commit `25a4765` · after S-152 · touches README.md, public/atelier.css, public/atelier.js, tests/details-last-bits.test.cjs, tests/lane-order.test.cjs, tests/tidy-details.test.cjs
4. S-145 `2026-12-09-ai-duo-message-box-small-phone` · commit `5ebb72b` · after S-148 · touches README.md, public/atelier.css, public/atelier.js, tests/message-box-small-phone.test.cjs, tests/right-story.test.cjs
5. S-144 `2026-12-09-ai-duo-open-decision-stays` · branch `open-decision-stays` · after S-145, S-148, S-152 · touches README.md, lib/atelier.js, tests/open-decision-stays.test.cjs
6. S-154 `2026-12-09-ai-duo-going-live-list-always-right` · branch `going-live-list-fix` · after S-144, S-145, S-148, S-152 · touches README.md, lib/atelier.js, public/atelier.js, server.js, tests/going-live-list-fix.test.cjs, tools/hooks/pre-push, tools/release-order.js
7. S-151 `2026-12-09-ai-duo-writer-switch-44` · commit `7d13704` · after S-144, S-145, S-148, S-154 · builds on S-145 · touches README.md, public/atelier.css, public/atelier.js, tests/message-box-small-phone.test.cjs, tests/right-story.test.cjs
