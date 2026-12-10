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

Stories: 208

Features:

- **Way of work** · S-15, S-17, S-20, S-26, S-38, S-43, S-47, S-69, S-71, S-72, S-75, S-94, S-97, S-100, S-162, S-175, S-177, S-189, S-194, S-197, S-198, S-210
- **Projects and features** · S-14, S-16, S-18, S-36, S-37, S-49, S-64, S-74, S-87, S-89, S-172, S-178, S-183
- **Accounts and people** · S-30, S-31, S-34, S-39, S-42, S-45, S-58, S-60, S-73, S-171, S-192
- **App and menu** · S-4, S-23, S-24, S-28, S-33, S-35, S-52, S-53, S-56, S-59, S-65, S-82, S-83, S-95, S-128, S-140, S-158, S-163, S-167, S-168, S-170, S-173, S-182, S-202, S-207
- **Answering** · S-9, S-10, S-12, S-19, S-21, S-27, S-46, S-50, S-51, S-55, S-57, S-61, S-124, S-137, S-160, S-164, S-204, S-209
- **Board and list** · S-8, S-11, S-13, S-22, S-25, S-29, S-40, S-41, S-44, S-48, S-54, S-62, S-63, S-66, S-67, S-68, S-70, S-88, S-90, S-92, S-93, S-96, S-98, S-125, S-130, S-138, S-139, S-141, S-159, S-161, S-169, S-179, S-180, S-184, S-185, S-190, S-191, S-193, S-195, S-206, S-208, S-215
- **Automated**: Stories that do not need member approval · S-76, S-77, S-78, S-79, S-80, S-81, S-84, S-85, S-86, S-91, S-99, S-101, S-102, S-103, S-104, S-105, S-106, S-107, S-108, S-109, S-110, S-111, S-112, S-113, S-114, S-115, S-116, S-117, S-118, S-119, S-120, S-121, S-122, S-123, S-126, S-127, S-129, S-131, S-132, S-133, S-134, S-135, S-136, S-142, S-143, S-144, S-145, S-146, S-147, S-148, S-149, S-150, S-151, S-152, S-153, S-154, S-155, S-156, S-157, S-165, S-166, S-174, S-176, S-181, S-186, S-187, S-188, S-196, S-199, S-200, S-201, S-203, S-205, S-211, S-212, S-213, S-214 · *Approval: automatic*

## Queues

For Claude, ChatGPT and the others: what each picks up next, in this order: automated stories first (a feature with
*Approval: automatic*), then further along first (In review, then
In progress, then Ready: finishing comes first), then the order in its lane on the board. Pick up the first one in yours
that doesn't wait for a person; one marked *waits* is skipped until it's answered, then it's first again.

- **Claude:** `2026-12-10-ai-duo-steady-tests-in-parallel` (now) · 1. `2026-12-06-intro-continuous-topdown` (waits) · 2. `2026-12-09-ai-duo-guide-for-beginners` · 3. `2026-12-09-ai-duo-feature-definition-of-done` (waits) · 4. `2026-12-09-ai-duo-feature-descriptions` (waits)
- **ChatGPT:** nothing

## Going live

Approved stories not live yet, in the order they go live. One at a time: merged on top of the one before, the full test suite after each. Check with `node tools/release-order.js --check S-nn` before merging.

1. S-209 `2026-12-10-ai-duo-in-review-always-has-buttons` · branch `in-review-always-has-buttons` · commit `4d63645` · builds on S-206, S-197, S-204 · touches README.md, WAYOFWORK.md, docs/features.md, lib/agreement.js, lib/atelier.js, public/atelier.js, server.js, tests/docs-clean.test.cjs, tests/fixtures/pr15-comments-2026-12-10.json.gz, tests/in-review-always-has-buttons.test.cjs, tests/lane-order.test.cjs, tests/right-actions-always-show.test.cjs, tests/started-after-ready-stays-put.test.cjs, tests/stories-hang.test.cjs, tools/in-review-check.js
2. S-198 `2026-12-10-ai-duo-bottlenecks-study`
3. S-214 `2026-12-10-ai-duo-lead-picks-up-approvals` · branch `lead-picks-up-approvals` · commit `e589526` · after S-209 · touches .gitignore, WAYOFWORK.md, docs/features.md, lib/agreement.js, lib/atelier.js, tests/lead-picks-up-approvals.test.cjs, tools/watch-approvals.js
4. S-212 `2026-12-10-ai-duo-batch-release` · branch `batch-release` · commit `23a5964` · after S-209, S-214 · touches WAYOFWORK.md, docs/features.md, lib/agreement.js, tests/batch-release.test.cjs, tools/release-batch.js, tools/release-order.js
5. S-215 `2026-12-10-ai-duo-plus-more-plain-in-column-head` · branch `plus-more-plain` · commit `0c459d6` · after S-209, S-212, S-214 · touches docs/features.md, public/atelier.css, tests/long-columns-phone.test.cjs
6. S-205 `2026-12-10-ai-duo-microphone-everywhere` · branch `microphone-tap-iphone` · commit `a73f8d4` · after S-209 · touches public/atelier.js, tests/microphone-tap.test.cjs
7. S-213 `2026-12-10-ai-duo-feature-guide-without-conflicts` · branch `feature-guide-without-conflicts` · commit `d7d7459` · after S-209, S-212, S-214, S-215 · touches .gitattributes, README.md, WAYOFWORK.md, docs/features.md, tests/feature-guide-built.test.cjs, tools/build-features.js, tools/hooks/post-checkout, tools/hooks/post-merge
8. S-210 `2026-12-10-ai-duo-claude-tests-live-as-claude-test` · branch `claude-tests-live` · commit `224a4ff` · after S-209, S-212, S-213, S-214, S-215 · touches WAYOFWORK.md, docs/features.md, tests/as-claude-test.test.cjs, tools/as-claude-test.js
