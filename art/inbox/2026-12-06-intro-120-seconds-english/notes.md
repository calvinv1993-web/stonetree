# EMVORI intro · 120-second English cut

**T1 · Text and timing handoff · v1**

Use [Master_Bible_v1.md](Master_Bible_v1.md) for all seven English titles and the timed caption text. This file is a snapshot of the [canonical bible](../2026-12-06-intro-panorama-for-sortia/Master_Bible_v1.md) updated with the same English section. The Dutch source stays in both files for traceability. The separately displayed lines follow the canon's sequence: creation and growth, the creators' sleep, the rise and overreach of kingdoms, the awakening that returns magic to the world, and the player's free start on Kelvressa.

## Timing budget for T2

| # | Scene | Starts | Total including entry | Camera duration (ms) |
| --- | --- | ---: | ---: | ---: |
| 1 | The Eternal Flame | 0:00 | 10 s | 4000 |
| 2 | Creation | 0:10 | 25 s | 22900 |
| 3 | The Golden Age | 0:35 | 16 s | 13900 |
| 4 | Stolen Power | 0:51 | 20 s | 17900 |
| 5 | The Awakening | 1:11 | 22 s | 19900 |
| 6 | The Age of Legends | 1:33 | 14 s | 11900 |
| 7 | Your Journey on Kelvressa | 1:47 | 13 s | 10900 |

Total **120 seconds**. The first 10-second slot includes the current 5.4-second wordmark lead-in. Creation gives up two seconds from the strict half-duration so the opening caption has more time. The remaining allocations account for the existing 1.5-second scene entry fades. The initial text and the camera begin on independent cues. The camera durations account for the current 250 ms camera start and 350 ms tail. Confirm the full runtime in the shipped player.

## Acceptance checks

| Criterion | T1 evidence and T2 verification |
| --- | --- |
| 120 seconds (±3) | Seven nominal slots total 120 s. Each slot is within two seconds of half of the 240-second plan, including the first slot's lead-in. T2 measures the standalone intro. |
| Visible three-layer movement | Use the existing three planes and framing endpoints when shortening the glides. T2 measures the initial movement in every scene and checks frame coverage. |
| English canon text | All seven titles and 19 English captions are supplied in the bible. The Dutch source remains available. T2 checks any remaining intro buttons and labels in the playing UI. |
| Readable captions | 172 words across 19 captions, maximum 101 characters per caption. Scheduled holds are at least 3.20 s and the fastest planned caption is 174 words per minute. T2 verifies the actual display time including fades. |
| Text placement | Keep the current half-picture layout, with text below the picture on phones and beside it on landscape layouts. Let all captions wrap without truncation. T2 checks small phone, iPhone, tablet, laptop and 16:9. |

Art and runtime implementation are handled separately from this T1 text delivery.
