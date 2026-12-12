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

## EMVORI

Game EMVORI

Earlier names: Sortia, EMVORIA

Stories: 4

## AI-duo

Make it work

Stories: 250

High priority (open): S-239

Features:

- **Way of work**: How the people, Claude and ChatGPT work together: the agreement and story guide, STARTED, READY and approval, and going live in the right order. · S-15, S-17, S-20, S-26, S-38, S-43, S-47, S-69, S-71, S-72, S-75, S-78, S-86, S-94, S-97, S-100, S-101, S-105, S-106, S-110, S-122, S-127, S-129, S-135, S-136, S-154, S-155, S-162, S-175, S-177, S-181, S-189, S-194, S-197, S-198, S-210, S-211, S-212, S-214, S-242
- **Projects and features**: Projects and their features: making and editing them, a project's home, and which feature each story belongs to. · S-14, S-16, S-18, S-36, S-37, S-49, S-64, S-74, S-87, S-89, S-104, S-111, S-142, S-172, S-178, S-183, S-187, S-221, S-224, S-225, S-227, S-250
- **Accounts and people**: Logging in, accounts and people: who has access, and who can see, write and approve in which project. · S-30, S-31, S-34, S-39, S-42, S-45, S-58, S-60, S-73, S-171, S-176, S-192, S-200, S-241
- **App and menu**: The app itself: installing it on a phone, the menu, notifications, icons, and how it looks and feels. · S-4, S-23, S-24, S-28, S-33, S-35, S-52, S-53, S-56, S-59, S-65, S-80, S-82, S-83, S-85, S-95, S-103, S-109, S-113, S-114, S-116, S-117, S-119, S-120, S-123, S-128, S-131, S-134, S-140, S-151, S-152, S-153, S-157, S-158, S-163, S-166, S-167, S-168, S-170, S-173, S-182, S-186, S-196, S-202, S-205, S-207, S-219, S-234
- **Answering**: Talking with Claude and ChatGPT on a story: the message box, answering a question or decision, files, and the microphone. · S-9, S-10, S-12, S-19, S-21, S-27, S-46, S-50, S-51, S-55, S-57, S-61, S-76, S-77, S-84, S-99, S-107, S-108, S-121, S-124, S-137, S-144, S-145, S-156, S-160, S-164, S-165, S-201, S-204, S-209, S-217, S-218, S-220, S-222, S-223, S-226, S-230, S-232, S-240, S-243
- **Board and list**: Finding and following stories: the board and the list, their cards, filters and search, and moving between stories. · S-8, S-11, S-13, S-22, S-25, S-29, S-40, S-41, S-44, S-48, S-54, S-62, S-63, S-66, S-67, S-68, S-70, S-79, S-81, S-88, S-90, S-92, S-93, S-96, S-98, S-102, S-112, S-115, S-118, S-125, S-126, S-130, S-132, S-133, S-138, S-139, S-141, S-143, S-146, S-147, S-148, S-149, S-150, S-159, S-161, S-169, S-174, S-179, S-180, S-184, S-185, S-188, S-190, S-191, S-193, S-195, S-199, S-203, S-206, S-208, S-215, S-216, S-229, S-231
- **Automated**: Stories that do not need member approval · S-91, S-213, S-228, S-233, S-235, S-236, S-237, S-238, S-239, S-244, S-247, S-248, S-249, S-251, S-252, S-253, S-254, S-255, S-256, S-257, S-258, S-259 · *Approval: automatic*

## Robi de Zuiger

Robot stofzuiger app

Stories: 2

High priority (open): S-245

Features:

- **Building**: Building the app · S-246
- **Backend architecture**: Mappenstructuur · S-245 · *Approval: automatic*

## Queues

For Claude, ChatGPT and the others: what each picks up next, in this order: automated stories first (a feature with
*Approval: automatic*), then further along first (In review, then
In progress, then Ready: finishing comes first), then the order in its lane on the board. Pick up the first one in yours
that doesn't wait for a person; one marked *waits* is skipped until it's answered, then it's first again.

- **Claude:** `2026-12-11-ai-duo-release-in-batches-for-real` (now) · 1. `2026-12-11-ai-duo-protect-done-stories` (automated) · 2. `2026-12-11-robi-dedicated-github-workspace` (automated) · 3. `2026-12-11-ai-duo-swipe-blur-transition` (automated) · 4. `2026-12-11-ai-duo-story-status-placeholder` (automated) · 5. `2026-12-11-ai-duo-notify-declined-story-requests` (automated) · 6. `2026-12-11-ai-duo-auto-project-folder` (automated) · 7. `2026-12-11-ai-duo-project-only-presence` (automated) · 8. `2026-12-11-ai-duo-keep-board-stable-while-typing` (automated) · 9. `2026-12-11-ai-duo-github-sign-in-onboarding` (automated) · 10. `2026-12-11-ai-duo-correct-local-times` (automated) · 11. `2026-12-11-ai-duo-one-story-queue` (automated) · 12. `2026-12-11-ai-duo-center-bell-count` (automated) · 13. `2026-12-11-ai-duo-playful-board-edges` (automated) · 14. `2026-12-12-ai-duo-block-stories-for-days` (automated) · 15. `2026-12-12-ai-duo-token-use-dashboard` (automated) · 16. `2026-12-10-ai-duo-tag-people-in-chat` (waits) · 17. `2026-12-10-ai-duo-colour-theme-per-project` (waits) · 18. `2026-12-06-intro-continuous-topdown` · 19. `2026-12-09-ai-duo-guide-for-beginners` · 20. `2026-12-11-ai-duo-queue-now-line-overlaps-on-a-new-day` · 21. `2026-12-11-ai-duo-hide-empty-cancelled-lane` · 22. `2026-12-11-ai-duo-chat-bar-like-new-story-bar` · 23. `2026-12-11-ai-duo-dot-ask-responder` · 24. `2026-12-11-ai-duo-project-story-numbering` · 25. `2026-12-11-ai-duo-reply-to-chat-message` · 26. `2026-12-11-ai-duo-show-requests-to-project-members` · 27. `2026-12-11-robi-plan-vacuum-control`
- **ChatGPT:** 1. `2026-12-11-ai-duo-agent-roles-and-models` (automated) · 2. `2026-12-11-ai-duo-plugin-shortlist` (automated) · 3. `2026-12-12-ai-duo-story-manager-avatar` (automated) · 4. `2026-12-12-ai-duo-logo-redesign` (automated) · 5. `2026-12-11-ai-duo-review-current-app`

## Going live

Approved stories not live yet, in the order they go live. One at a time: merged on top of the one before, the full test suite after each. Check with `node tools/release-order.js --check S-nn` before merging.

1. S-226 `2026-12-10-ai-duo-chat-keyboard-covers-text` · branch `chat-keyboard` · commit `1881286` · touches docs/features.md, docs/features/messages/S-187.md, public/atelier.css, public/atelier.js, tests/chat-above-keyboard.test.cjs
2. S-162 `2026-12-09-ai-duo-handover-every-role` · branch `art/chatgpt`
