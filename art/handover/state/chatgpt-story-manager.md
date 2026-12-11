# ChatGPT Story Manager state

Status: direct event-driven PR #15 intake enabled for all verified Claude- or ChatGPT-addressed Atelier Story Requests. Prior PR #16 watcher verification is preserved below. Ask the Story Manager is unchanged until the separate verified cutover.

## Direct PR #15 intake cutover (11 December 2026)

- Role documentation: `afff954bd5da5185a621163317a8548542ea3fb2` on `art/chatgpt`. Dot is the sole author of Atelier Story Requests on PR #15, including requests to Claude. Claude keeps its existing dispatcher, status and release-routing duties.
- Direct PR #15 comment trigger configured and verified saved at 2026-12-11T15:56:42.448790+00:00. A direct PR #15 webhook was observed for Dot's own manual story comment 7626398530 at 2026-12-11T15:58:34.738Z and deliberately ignored; that proves trigger delivery but is not a new Claude-addressed request or an end-to-end pass. The previous PR #16 test is historical evidence only.
- Manual carry-over from Claude intake: 7612637540, 7614617448 and 7616741661. Use the original PR #15 request ID as the primary key. Do not retry an uncertain post without reconciliation.
- Phase one passed: independent Claude-addressed PR #15 request 7626820053 produced one live Draft (Calvin confirmed) and native queue match. Phase two is now eligible for preparation. The deployed parser only recognises the Claude Story Manager response signature; Ask remains with Claude until the app has a verified Dot response path.

## Processed requests

| Original PR #15 request | PR #16 mirror | PR #15 outcome | Check |
| --- | --- | --- | --- |
| 7624160264 | 7624178362 | [7624226333](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7624226333) | 2026-12-11-ai-duo-plugin-shortlist; exact PR post verified at 2026-12-11T14:50:21.061Z; parser linked the request and placed it in AI-duo → Automated → Ready. Live Atelier-generated project data confirmed AI-duo → Automated → Ready at 2026-12-11T18:26:51.678Z. Do not repost. |
| 7630187451 | Direct PR #15 | [7630229158](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7630229158) | 2026-12-11-ai-duo-keep-board-stable-while-typing; exact published English story and same-run native request link verified 2026-12-11T18:13:17.621Z. Verified requester Calvin; parser assigns the single card to AI-duo → Automated → Ready. Original source was not edited and leaves the queue. New board-composer regression after S-141 and S-157; distinct from the pending chat keyboard fix S-226. Live Atelier-generated project data confirmed AI-duo → Automated → Ready at 2026-12-11T18:26:51.678Z. Do not repost. |
| 7630129218 | Direct PR #15 | [7630170070](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7630170070) | 2026-12-11-ai-duo-project-only-presence; exact published English story and same-run native request link verified 2026-12-11T18:11:21.636Z. Verified requester Calvin; parser assigns the single card to AI-duo → Automated → Ready. Original source was not edited and leaves the queue. New project-specific scope follows the existing live presence feature (PR #15 comment 7498299859) without reopening it. Live Atelier-generated project data confirmed AI-duo → Automated → Ready at 2026-12-11T18:26:51.678Z. Do not repost. |
| 7630065655 | Direct PR #15 | [7630101333](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7630101333) | 2026-12-11-ai-duo-auto-project-folder; exact published English story and same-run native request link verified 2026-12-11T18:09:07.604Z. Verified requester Calvin; parser assigns the single card to AI-duo → Automated → Ready. Original source was not edited and leaves the queue. Separate from S-245 (one existing project); builds on S-73 and S-74 without reopening them. Live Atelier-generated project data confirmed AI-duo → Automated → Ready at 2026-12-11T18:26:51.678Z. Do not repost. |
| 7629616637 | Direct PR #15 | [7629651068](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7629651068) | 2026-12-11-robi-plan-vacuum-control; exact published English story and same-run native request link verified 2026-12-11T17:55:46.947Z. Verified member/requester Dirtyharry91; parser assigns the single card to Robi de Zuiger → Building → Draft. The MVP plan is separate from the work-folder story S-245. Retained original idea and signature and changed only the request's authoring recipient; original leaves the queue. Live Atelier-generated project data shows S-246 in Robi de Zuiger → Building → Ready, after approval by authorised requester Dirtyharry91 on PR #15 comment 7629749557; confirmed 2026-12-11T17:58:59.820Z. No execution started by Dot. Do not repost. |
| 7629346489 | Direct PR #15 | [7629390006](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7629390006) | 2026-12-11-robi-dedicated-github-workspace; exact published English story and same-run native request link verified 2026-12-11T17:47:25.428Z. Verified member/requester Dirtyharry91; parser assigns the single card to Robi de Zuiger → Draft (project has no features). Retained original idea and signature and changed only the request's authoring recipient; original leaves the queue. Latest Atelier-generated project data on 2026-12-11 shows the operator has since placed this same story as open High-priority S-245 under Backend architecture (automatic) in the live Ready queue. Do not repost. |
| 7628572402 | Direct PR #15 | [7628620399](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7628620399) | 2026-12-11-ai-duo-notify-declined-story-requests; exact comment and same-run native request link verified 2026-12-11T17:18:28.017Z. Calvin is the requester; parser assigns the single card to AI-duo → Automated → Ready. Original request left the queue. Live Atelier-generated project data confirmed S-244 in Automated and in Claude's Ready queue at 2026-12-11T17:47:25.428Z. Do not repost. |
| 7613806335 | 7613816079 | [7616869238](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7616869238) | Existing app-review draft linked in place; GitHub edit and Atelier parser replay verified on 2026-12-11. Calvin confirmed the live result: request no longer in queue; the existing story stays in Draft. Not reposted. |
| 7617281604 | 7617311554 | [7622739181](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7622739181) | 2026-12-11-ai-duo-swipe-blur-transition; exact PR post verified at 2026-12-11T13:57:45.013Z. |
| 7617371685 | 7617389527 | [7622750068](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7622750068) | 2026-12-11-ai-duo-story-status-placeholder; exact PR post verified at 2026-12-11T13:58:10.246Z. |
| 7623801932 | 7623842544 | [7623906913](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7623906913) | 2026-12-11-ai-duo-agent-roles-and-models; exact PR post verified at 2026-12-11T14:39:13.780Z; parser linked the request and placed the story in AI-duo → Automated → Ready. Calvin confirmed the live result at 2026-12-11T14:40:33Z. |
| 7612637540 | Direct PR #15 | [7626398530](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7626398530) | 2026-12-11-ai-duo-protect-done-stories; Calvin saw the card in Atelier and requested correction. Native request link and requester Calvin verified; recipient metadata corrected, original text and signature retained. The request left the queue in replay. Existing card, lane and execution tasks unchanged. Corrected 2026-12-11T16:11:56Z. |
| 7614617448 | Direct PR #15 | [7626401670](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7626401670) | 2026-12-11-ai-duo-reply-to-chat-message; Calvin saw the card in Atelier and requested correction. Native request link and requester Kaitlin verified; recipient metadata corrected, original text and signature retained. The request left the queue in replay. Existing card, lane and execution tasks unchanged. Corrected 2026-12-11T16:12:05Z. |
| 7616741661 | Direct PR #15 | [7626404919](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7626404919) | 2026-12-11-ai-duo-show-requests-to-project-members; Calvin saw the card in Atelier and requested correction. Native request link and requester Kaitlin verified; recipient metadata corrected, original text and signature retained. The request left the queue in replay. Existing card, lane and execution tasks unchanged. Corrected 2026-12-11T16:12:14Z. |
| 7626820053 | Direct PR #15 | [7626855613](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7626855613) | 2026-12-11-ai-duo-verify-claude-intake; first authentic Claude-addressed event at 2026-12-11T16:14:09.701Z, post at 2026-12-11T16:15:27Z. Calvin confirmed the correct live Draft on 2026-12-11T16:17:14Z. Native source match verified at 2026-12-11T16:18:03.863Z: requester Calvin, queue entry gone, exact existing card and Draft lane unchanged, no duplicates. |

## Awaiting live board confirmation

| Original PR #15 request | PR #16 mirror | PR #15 outcome | Check |
| --- | --- | --- | --- |

## Reconciled follow-ups

| Original PR #15 request | PR #16 mirror | Existing PR #15 story | Check |
| --- | --- | --- | --- |
| 7624198856 | 7624219089 | [7624226333](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7624226333) | Scope added in place: AI-duo integrations, design, game design and prompt quality. Exact edit verified 2026-12-11T14:52:33.684Z; parser preserved the existing Ready card and first request match. Calvin asked to remove only this duplicate from the queue. Its original content and ID were kept, and its request header was closed on PR #15 at 2026-12-11T15:14:15Z. Verified against the deployed parser: only this request leaves Story Requests, no story change. Do not repost. |
| 7628296116 | Direct PR #15 | [7626401670](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7626401670) | Added Calvin's right-swipe gesture to existing unstarted S-240 (native Kaitlin link preserved). Atelier-generated live queue and approval corroborate Ready; exact parser verified card, Ready lane and Claude task unchanged. Closed only the new overlapping source with its wording preserved on 2026-12-11T17:11:08Z. No duplicate and no task started. |
| 7628411063 | Direct PR #15 | [7616869238](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7616869238) | Calvin chose the existing app review on 2026-12-11T17:20:38Z. Added checking for stale or hard-to-find information and full To-do readability on phone. Previously confirmed existing Draft, original requester, feature and execution task unchanged in parser. Closed only the overlapping source (verbatim retained) and resolved TODO 7628478301; verified at 2026-12-11T17:22:05.840Z. |

## First independent event

- GitHub `issue_comment.created`, PR #16 comment 7623842544; delivery `436ead2e-f570-11f1-8e8c-c3d01c3dc9af` received 2026-12-11T14:36:35.602Z; resulting PR #15 comment 7623906913 created 2026-12-11T14:38:51Z. No Work or Codex task was started.

## In-flight claim

- Original PR #15 request 7630717752 (direct event, no mirror), Calvin → ChatGPT, Robi de Zuiger: claimed 2026-12-11T18:33:25.755Z to ask one TODO about adding the scope to S-245 versus a separate AI-duo story. Reconcile this request and the PR before any retry.

## Pending Atelier TODO decisions

| Original PR #15 request | TODO comment | Reply token | Candidate story | Meaning |
| --- | --- | --- | --- | --- |

## Pending

- Ask the Story Manager implementation Draft: [PR #15 comment 7627033178](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7627033178), `2026-12-11-ai-duo-dot-ask-responder`. Exact post and Draft parsing verified 2026-12-11T16:22:10.007Z. It is not a request queue item. Await Calvin's existing Draft approval and Claude build/release evidence; do not activate the Dot Ask responder before an authenticated live end-to-end check and a single-responder handoff.

- For new Claude-addressed requests with a single Dot story, post and reread the exact card, verify the expected parser lane and native match, then correct only the recipient of the source header within that same run. Retain the original person, contents and signature. Verify requester, unchanged story and queue removal without waiting for a chat confirmation. Keep any linked result awaiting live Atelier board proof separate from processed requests.
- Treat a request as processed only when its story is confirmed visible in the correct live Atelier lane. Reconcile already-posted stories awaiting board confirmation without reposting.
- Confirmed duplicate Story Requests from Calvin may be closed automatically under the PR #15 watcher after their full scope is covered by one verified existing story in the correct Atelier lane. Retain the newer request verbatim on PR #15 with its closed header and canonical link; no deletions or PR #16 writes.
- For ambiguous overlaps, leave the original in Story Requests and ask with a standalone Atelier TODO on PR #15. Record the TODO, candidate and original request IDs; use one correlated explicit answer before acting. Do not move a card or repeat the question while waiting.

Historical PR #16 inbox checkpoint: comment 7624219089. This is a read checkpoint, not a claim that every earlier request is already complete.
