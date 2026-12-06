# The opening · continuous panorama and Kelvressa flight · v1

The approved proposal from [Calvin](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7466793870) is tracked in the [continuous intro story](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7466811591). This folder is the T1 source art for the existing illustrated *EMVORI — The Age of Legends* introduction. Use these flight files in place of the earlier working checkpoint in the original panorama folder.

## Six transition PNGs

Each PNG is 1500 × 941, RGBA. Core intervals are measured source x coordinates [start, end), inclusive of every y row. High alpha values in the export were normalized to make these regions exactly opaque, with the feathered edges preserved.

| Boundary | Asset | Opaque x interval | Placement |
| --- | --- | --- | --- |
| Eternal Flame → Creation | [gold-v1.png](transition-wipes/gold-v1.png) | 145–1318 | Golden smoke and light cross close, full cover. |
| Creation → Golden Age | [mist-v1.png](transition-wipes/mist-v1.png) | 156–1343 | Waterfall mist. Only the feathered flank enters the frame. Keep the river readable and align its height across the two scenes. |
| Golden Age → Stolen Power | [pillar-v1.png](transition-wipes/pillar-v1.png) | 119–1381 | Full cover behind the near stone pillar. |
| Stolen Power → Awakening | [existing fractured slate near layer](../2026-12-06-intro-panorama-for-sortia/05-awakening/near-draft-v1.png) | Partial only | Keep the hall and the central conduit registered. Let slate pass across the lower edge as the rupture appears. This reuses the already illustrated second phase of the same location. |
| Awakening → Age of Legends | [trunk-v1.png](transition-wipes/trunk-v1.png) | 170–1368 | Full cover. The tree leads into the open valley. |
| Age of Legends → Flight | [cloud-v1.png](transition-wipes/cloud-v1.png) | 204–1223 | Full cover under the cloud bank. |
| Flight → Kelvressa | [sail-v1.png](transition-wipes/sail-v1.png) | 89–1390 | Full cover using the same pale linen as the harbor boat seen from above. |

For a hidden switch use a uniform scale of at least `max((viewportHeight + 4) / 941, (viewportWidth + 4) / (opaqueWidth - 4))`, centered vertically and aligned to the measured core midpoint at the switch frame. Clip to the artwork viewport. A local alpha simulation confirmed full cover for all five hidden switches at 320×480, 390×510, 820×600, 1440×900, 1920×1080 and 2560×1080. Game playback and intermediate camera frames are part of T2/T3. Foreground forms move left across the viewport as the camera travels right.

## Flight over Kelvressa · three separate PNGs

All three share a 2400 × 1350 registration canvas, x = 0 and y = 0. The source sea and cloud art were generated at 1672 × 941 and resized to the delivery canvas. The hawk's visible wingspan is ~500 pixels on the shared canvas.

| Layer | Contents and anchors |
| --- | --- |
| [far-v1.png](08-flight-kelvressa/far-v1.png) | Opaque overhead sea and coast. The main pier runs roughly x=840–1700 at y=725. Pale sail center near (1370, 770). The upper-right square bell tower roof relates to the harbor landmark in the ground-level scene. |
| [mid-v1.png](08-flight-kelvressa/mid-v1.png) | Transparent PNG. Hawk faces right, near (1030, 420), high enough to leave the pier and sail unobstructed. |
| [near-v1.png](08-flight-kelvressa/near-v1.png) | Transparent PNG. Wisps at opposite corners, open through the center. This is separate from the dense cloud used to hide entry to the shot. |

Local portrait checks used a 622 × 1350 viewport beginning at x=733, 903 and 1073. The hawk follows the viewport on x and remains whole, the pier is visible throughout and the sail comes into view. The far layer glides underneath and the near clouds cross faster. On wide screens allow more of the open water to show at entry. Start the flight at “Far from the mainland lies the island of Kelvressa.” The sail wipe leads out to the harbor at eye level.

## Acceptance checks

- Six new transition PNGs with real outer alpha are supplied. The river and the two phases of the extraction hall use partial foreground coverage. Every concealed switch has a measured fully opaque core at least 950 px wide.
- The overhead flight is delivered in three layers. The coast enters from the right, with a matching pier and pale sail. The hawk and pier were visible together in the three simulated portrait framings.
- The continuous path, the planned 120 seconds and caption reading times, reduced-motion cuts, editor behavior and on-device verification are T2/T3. The source art does not alter game code or narration.
