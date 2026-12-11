# ChatGPT Story Manager state

Status: event-driven PR #16 watcher enabled; first independent GitHub webhook, PR #15 post and parser match verified on 2026-12-11. First unattended run verified end to end; Calvin confirmed visibility in Atelier. The 2026-12-11 backlog through the recorded checkpoint was reconciled and posted by the Dot's GitHub connection. Ask Story Manager integration (answering questions), execution and Claude configuration are unchanged.

## Processed requests

| Original PR #15 request | PR #16 mirror | PR #15 outcome | Check |
| --- | --- | --- | --- |
| 7613806335 | 7613816079 | [7616869238](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7616869238) | Existing app-review draft linked in place; GitHub edit and Atelier parser replay verified on 2026-12-11. Calvin confirmed the live result: request no longer in queue; the existing story stays in Draft. Not reposted. |
| 7617281604 | 7617311554 | [7622739181](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7622739181) | 2026-12-11-ai-duo-swipe-blur-transition; exact PR post verified at 2026-12-11T13:57:45.013Z. |
| 7617371685 | 7617389527 | [7622750068](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7622750068) | 2026-12-11-ai-duo-story-status-placeholder; exact PR post verified at 2026-12-11T13:58:10.246Z. |
| 7623801932 | 7623842544 | [7623906913](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7623906913) | 2026-12-11-ai-duo-agent-roles-and-models; exact PR post verified at 2026-12-11T14:39:13.780Z; parser linked the request and placed the story in AI-duo → Automated → Ready. Calvin confirmed the live result at 2026-12-11T14:40:33Z. |

## Awaiting live board confirmation

| Original PR #15 request | PR #16 mirror | PR #15 outcome | Check |
| --- | --- | --- | --- |
| 7624160264 | 7624178362 | [7624226333](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7624226333) | 2026-12-11-ai-duo-plugin-shortlist; exact PR post verified at 2026-12-11T14:50:21.061Z; parser linked the request and placed it in AI-duo → Automated → Ready. Live board check pending; do not repost. |

## Reconciled follow-ups

| Original PR #15 request | PR #16 mirror | Existing PR #15 story | Check |
| --- | --- | --- | --- |
| 7624198856 | 7624219089 | [7624226333](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7624226333) | Scope added in place: AI-duo integrations, design, game design and prompt quality. Exact edit verified 2026-12-11T14:52:33.684Z; parser preserved the existing Ready card and first request match. Calvin asked to remove only this duplicate from the queue. Its original content and ID were kept, and its request header was closed on PR #15 at 2026-12-11T15:14:15Z. Verified against the deployed parser: only this request leaves Story Requests, no story change. Do not repost. |

## First independent event

- GitHub `issue_comment.created`, PR #16 comment 7623842544; delivery `436ead2e-f570-11f1-8e8c-c3d01c3dc9af` received 2026-12-11T14:36:35.602Z; resulting PR #15 comment 7623906913 created 2026-12-11T14:38:51Z. No Work or Codex task was started.

## In-flight claim

- None.

## Pending

- Confirm `2026-12-11-ai-duo-plugin-shortlist` is visible in AI-duo → Automated → Ready in live Atelier before marking it processed.
- Treat a request as processed only when its story is confirmed visible in the correct live Atelier lane. Reconcile already-posted stories awaiting board confirmation without reposting.
- Confirmed duplicate Story Requests from Calvin may be closed automatically under the PR #16 watcher after their full scope is covered by one verified existing story in the correct Atelier lane. Retain the newer request verbatim on PR #15 with its closed header and canonical link; no deletions or PR #16 writes.
- For ambiguous overlaps, leave the original in Story Requests and ask with a standalone Atelier TODO on PR #15. Record the TODO, candidate and original request IDs; use one correlated explicit answer before acting. Do not move a card or repeat the question while waiting.

Last verified inbox checkpoint: PR #16 comment 7624219089. This is a read checkpoint, not a claim that every earlier request is already complete.
