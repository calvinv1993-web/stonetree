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

Stories: 170

Features:

- **Way of work** · S-15, S-17, S-20, S-26, S-38, S-43, S-47, S-69, S-71, S-72, S-75, S-94, S-97, S-100, S-162, S-175, S-177
- **Projects and features** · S-14, S-16, S-18, S-36, S-37, S-49, S-64, S-74, S-87, S-89, S-172
- **Accounts and people** · S-30, S-31, S-34, S-39, S-42, S-45, S-58, S-60, S-73, S-171
- **App and menu** · S-4, S-23, S-24, S-28, S-33, S-35, S-52, S-53, S-56, S-59, S-65, S-82, S-83, S-95, S-128, S-140, S-158, S-163, S-167, S-168, S-170, S-173
- **Answering** · S-9, S-10, S-12, S-19, S-21, S-27, S-46, S-50, S-51, S-55, S-57, S-61, S-124, S-137, S-160, S-164
- **Board and list** · S-8, S-11, S-13, S-22, S-25, S-29, S-40, S-41, S-44, S-48, S-54, S-62, S-63, S-66, S-67, S-68, S-70, S-88, S-90, S-92, S-93, S-96, S-98, S-125, S-130, S-138, S-139, S-141, S-159, S-161, S-169
- **Automated**: Stories that do not need member approval · S-76, S-77, S-78, S-79, S-80, S-81, S-84, S-85, S-86, S-91, S-99, S-101, S-102, S-103, S-104, S-105, S-106, S-107, S-108, S-109, S-110, S-111, S-112, S-113, S-114, S-115, S-116, S-117, S-118, S-119, S-120, S-121, S-122, S-123, S-126, S-127, S-129, S-131, S-132, S-133, S-134, S-135, S-136, S-142, S-143, S-144, S-145, S-146, S-147, S-148, S-149, S-150, S-151, S-152, S-153, S-154, S-155, S-156, S-157, S-165, S-166, S-174, S-176 · *Approval: automatic*

## Queues

For Claude, ChatGPT and the others: what each picks up next, in this order: automated stories first (a feature with
*Approval: automatic*), then further along first (In review, then
In progress, then Ready: finishing comes first), then the order in its lane on the board. Pick up the first one in yours
that doesn't wait for a person; one marked *waits* is skipped until it's answered, then it's first again.

- **Claude:** `2026-12-09-ai-duo-handover-every-role` (now) · 1. `2026-12-09-ai-duo-microphone-everywhere` (waits) · 2. `2026-12-09-ai-duo-android-keyboard-write-bar` (waits) · 3. `2026-12-06-intro-continuous-topdown` · 4. `2026-12-09-ai-duo-guide-for-beginners`
- **ChatGPT:** nothing

## Going live

Approved stories not live yet, in the order they go live. One at a time: merged on top of the one before, the full test suite after each. Check with `node tools/release-order.js --check S-nn` before merging.

1. S-166 `2026-12-09-wat-is-hier-nou-voor-iets` · commit `60ca39d` · touches README.md, public/atelier.css, public/atelier.js, tests/form-field-once.test.cjs, tests/story-request-queue.test.cjs
2. S-165 `2026-12-09-ai-duo-scroll-down-button-centred` · commit `322f820` · after S-166 · touches README.md, public/atelier.css, public/atelier.js, tests/scroll-down-button-centred.test.cjs
3. S-167 `2026-12-09-ai-duo-push-while-app-closed` · branch `push-while-app-closed` · commit `0d0c7cb` · after S-165, S-166 · touches README.md, lib/auth.js, lib/push.js, public/atelier.html, public/atelier.js, public/sw.js, server.js, tests/push-while-app-closed.test.cjs
4. S-170 `2026-12-09-ai-duo-paperclip-in-write-bar` · commit `7fdac4e` · after S-165, S-166, S-167 · touches README.md, public/atelier.html, tests/paperclip-in-write-bar.test.cjs
5. S-172 `2026-12-09-ai-duo-features-names-and-counts` · commit `a965269` · after S-165, S-166, S-167, S-170 · touches README.md, public/atelier.css, public/atelier.html, public/atelier.js, tests/feature-auto-approval.test.cjs, tests/feature-new-auto.test.cjs, tests/features-names-and-counts.test.cjs, tests/project-home.test.cjs, tests/projects-fit-phone.test.cjs
6. S-161 `2026-12-09-ai-duo-tidy-previous-next` · commit `0897ffd` · after S-165, S-166, S-167, S-170, S-172 · touches README.md, public/atelier.css, public/atelier.html, public/atelier.js, tests/next-in-lane.test.cjs, tests/tap-targets.test.cjs, tests/tidy-previous-next.test.cjs
7. S-175 `2026-12-09-ai-duo-ai-near-its-limit` · commit `0b540b6` · after S-161, S-165, S-166, S-167, S-170, S-172 · touches README.md, lib/agreement.js, lib/atelier.js, public/atelier.css, public/atelier.js, tests/ai-near-its-limit.test.cjs, tests/command-words.test.cjs
8. S-174 `2026-12-09-ai-duo-board-columns-centred-peek` · commit `844a26f` · after S-161, S-165, S-166, S-167, S-170, S-172, S-175 · touches README.md, public/atelier.css, public/atelier.js, tests/board-columns-centred-peek.test.cjs
9. S-169 `2026-12-09-ai-duo-tidy-status-bar` · commit `0d7554b` · after S-161, S-165, S-166, S-167, S-170, S-172, S-174, S-175 · touches README.md, public/atelier.css, public/atelier.js, tests/tidy-status-bar.test.cjs
10. S-176 `2026-12-09-ai-duo-one-approvers-list` · branch `one-approvers-list` · commit `339e8b2` · after S-161, S-165, S-166, S-167, S-169, S-170, S-172, S-174, S-175 · touches README.md, lib/atelier.js, tests/fixtures/people.md, tests/going-live-list-fix.test.cjs, tests/live-approval.test.cjs, tests/nothing-live-without-yes.test.cjs, tests/one-approvers-list.test.cjs, tools/approval-check.js, tools/approval.config.json, tools/approvers.js, tools/check-approved.js, tools/hooks/pre-push
11. S-163 `2026-12-09-ai-duo-choose-dark-or-light` · commit `b412ee9` · after S-161, S-165, S-166, S-167, S-169, S-170, S-172, S-174, S-175, S-176 · touches README.md, public/atelier.css, public/atelier.html, public/atelier.js, tests/choose-dark-or-light.test.cjs
12. S-171 `2026-12-09-ai-duo-profile-photo` · commit `1c45dfe` · after S-161, S-163, S-165, S-166, S-167, S-169, S-170, S-172, S-174, S-175, S-176 · touches README.md, public/atelier.css, public/atelier.html, public/atelier.js, server.js, tests/profile-photo.test.cjs, tests/story-owner.test.cjs, tests/who-is-online.test.cjs
