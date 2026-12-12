# SORTIA intro panorama

## Canon reference

[Master_Bible_v1.md](Master_Bible_v1.md) contains the approved EMVORI — The Age of Legends canon v1.0, including the Dutch intro and the game concept. It is the source for T1.

Added the original document at Calvin’s request in [PR #15, comment 7462335980](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7462335980).

## T1 source art · delivery v1

The Eternal Flame has a v3 landscape proof in [01-eternal-flame/](01-eternal-flame/). This follows the earlier v2 working canvas and uses the approved pre-creation setting. These are the v3 source files selected for this delivery.

| PNG | Dimensions | Registration | Contents |
| --- | --- | --- | --- |
| plate-draft-v3.png | 1672 × 941 | x = 0, y = 0 | Visual reference |
| far-draft-v3.png | 1672 × 941 | x = 0, y = 0 | Opaque void and distant stars |
| mid-draft-v3.png | 1672 × 941 | x = 0, y = 0 | Eternal Flame with transparent surroundings |
| near-draft-v3.png | 1672 × 941 | x = 0, y = 0 | Transparent veil with smoke at the lower corners |
| near-mobile-draft-v3.png | 1672 × 941 | x = 0, y = 0 | Separate foreground composition for the 434 × 941 mobile review camera |

The 1272 × 941 review camera starts at x = 200 on the shared canvas. A local composite stayed opaque throughout test positions −100, 0 and +100 using provisional speeds 0.25 / 0.65 / 1.50. The desktop foreground disappeared in the 434 × 941 portrait preview. The mobile foreground variant places visible smoke at the lower edges of that frame. Use a start x of 619 and a preview range of ±24 px. The flame reads at −24, 0 and +24 px and the composite stays opaque. This is a local crop test at draft resolution. The delivery provides 1672 × 941 source frames. On-device rendering and any required higher-resolution source extensions are tracked during integration review.

The Creation scene has a [reference plate](02-creation/plate-draft-v1.png) at 1672 × 941. Its white-gold river carries the visual transition from the Eternal Flame. The artwork suggests an obscured presence without establishing an approved primordial design. The three separate draft planes and portrait foreground variant are in [02-creation/](02-creation/). All four PNGs use 1672 × 941 px with origin x = 0, y = 0. Use the same camera starts and parallax speeds as for the Eternal Flame.

| Layer | Contents |
| --- | --- |
| far-draft-v1.png | Opaque distant mountains, gold-lit sky and haze extending behind the valley |
| mid-draft-v1.png | River, waterfall and valley with continuous terrain behind the near rocks and transparent sky |
| near-draft-v1.png | Transparent plane with foreground slate for wide framing |
| near-mobile-draft-v1.png | Mobile composition of the foreground slate |

Composites stayed opaque with the wide camera at −125, 0 and +125 px and the portrait camera at −24, 0 and +24 px. The mobile foreground enters the lower edges while leaving the river legible. These are draft-resolution art checks. The layered art uses 1672 × 941 source frames.

### Scene 3 · Golden Age · draft v1

The [scene 3 art](03-golden-age/) follows the river from Creation into an inhabited stone kingdom. The bridge and river remain readable together in the portrait camera. The five PNGs share a 1672 × 941 px canvas, x = 0 and y = 0. The plate is the visual reference. Far contains the opaque mountain and sky backdrop. Mid contains the whole town, bridge and river with sky alpha and painted riverbanks behind the corners. Near contains only slate and leaves. Use the mobile near variant instead of wide near for the portrait camera.

Checked the plate against the stacked planes at rest. The wide composite stayed opaque and the near plane remained visible at −125, 0 and +125 px. The portrait composite passed at −24, 0 and +24 px with the separate near variant. These are draft-resolution still checks.

### Scene 4 · Stolen Power · draft v1

The [scene 4 art](04-stolen-power/) echoes the bridge of the Golden Age with a masonry arch over the royal extraction apparatus. The PNGs share a 1672 × 941 px canvas, x = 0 and y = 0. The plate shows the intended dress. Far contains an opaque natural cavern. Mid carries the complete arch, workers and conduits with continuous flooring under the near props. Near contains only corner timbers and stone. The near-mobile variant places a few pieces of site equipment low in the mobile frame.

The draft composite was checked at rest and at both wide (±125 px) and portrait (±24 px) motion endpoints. The duplicate arch was removed from far and the repeated supports were removed from mid before verification.

### Scene 5 · Awakening · draft v1

The [scene 5 art](05-awakening/) uses the same installation, now with the central conduit ruptured and the powerhouse opening onto daylight. The reference plate plus layers use 1672 × 941 px with origin x = 0, y = 0. Far contains an opaque unlit cave and the distant daylight opening. Mid contains the broken architecture, retreating workers, bright branching energy and continuous floor. Near is fractured slate, with a dedicated low foreground composition for portrait.

The bright branches were removed from far to keep one contour when moving. Wide checks at −125, 0 and +125 px and portrait checks at −24, 0 and +24 px retained the rupture and kept the composite opaque. The right-hand opening is a secondary detail on the wide view.

### Scene 6 · Age of Legends · draft v1

The [scene 6 art](06-age-of-legends/) opens on travelers taking an ordinary road into the valley, with a surviving kingdom visible beyond. The five PNGs share a 1672 × 941 px canvas, x = 0 and y = 0. Far is opaque sky and distant snow peaks. Mid carries the travelers, tree, occupied valley and terrain across the whole bottom. Near contains only close slate and grass, with a dedicated low foreground composition for portrait.

Removed an extra distant mountain outline and repeated near rock shapes from the middle plane. The three travelers were kept clear at the center and both motion endpoints in portrait (±24 px) and wide (±125 px). Both composites remained opaque.

### Scene 7 · Your Journey on Kelvressa · v1

The [scene 7 art](07-your-journey-kelvressa/) follows an ordinary traveler to the beginner island’s harbor. The five PNGs share a 1672 × 941 px canvas, x = 0 and y = 0. Far is opaque sky and distant sea. Mid carries the harbor, masts, character, path and continuous ground beneath the foreground. Near contains only slate and coastal grass, with a portrait variant. The character and harbor read in all six sampled wide and portrait positions.

## T1 acceptance check

| Criterion | Source delivery |
| --- | --- |
| Panorama | Seven linked scenes covering the approved story in order. Match the white-gold flame to the river, carry the river into the Golden Age, echo the bridge arch in the vaulted extraction hall, keep the same hall through the rupture, then move out to the open road and use a similar path composition for the approach to Kelvressa. |
| Three parallax layers | Use far, mid and either near or near-mobile. All seven scenes have matched source canvases. Far is opaque and the other planes have alpha. The continuity comparison and 42 local composites covered the center and both ends of each wide and portrait sweep. |
| 240 seconds | The timing table below totals 240 seconds. It supplies the planned scene boundaries for T2. |
| Bible | [Master_Bible_v1.md](Master_Bible_v1.md) is the original approved canon. The Dutch narration stays in separate UI. |

Use the v3 files in scene 1 and the v1 files in scenes 2–7. Files retain their draft filenames to preserve traceability. The 1272 × 941 and 434 × 941 local previews establish framing and layer behavior at source resolution. They are simulations, not a game or physical-iPhone test. The delivered PNGs are 1672 × 941 source frames; no higher-resolution output is implied.

### Proposed 240-second timing

| # | Scene | Begins | Duration |
| --- | --- | --- | --- |
| 1 | Eternal Flame | 0:00 | 16 s |
| 2 | Creation | 0:16 | 54 s |
| 3 | Golden Age | 1:10 | 32 s |
| 4 | Stolen Power | 1:42 | 41 s |
| 5 | Awakening | 2:23 | 43 s |
| 6 | Age of Legends | 3:06 | 28 s |
| 7 | Your Journey on Kelvressa | 3:34 | 26 s |

Use the approved Dutch narration in the canon reference as separate text. Timing is a first allocation for review.

## Continuous panorama revision · working checkpoint

Calvin approved the continuous rightward camera and Kelvressa flight proposal in [PR #15, comment 7466793870](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7466793870).

Step 1 of 2. [Kelvressa flight](08-flight-kelvressa/) is an aerial view of the existing harbor, with the pier, cream sail, slate roofs and square tower carried over from scene 7. The reference scene still follows at ground level. Three separate PNGs share a 2400 × 1350 canvas and origin (0, 0). The background and cloud art were generated at 1672 × 941 and resized for registration. The bird is aligned on a transparent full-size plane.

| File | Contents |
| --- | --- |
| far-v1.png | Opaque open sea, island coastline, buildings and pier, with the boat and its cream sail |
| mid-v1.png | Transparent plane carrying a right-facing hawk, visible center around (1030, 574) and about 500 px wingtip-to-wingtip |
| near-v1.png | Transparent foreground clouds with a clear center |

Portrait review used a 622 × 1350 crop and three simulated camera positions from x = 733 to x = 1073. The background stayed opaque, the bird stayed in frame by following the camera and foreground cloud pixels were visible. For a wide preview start further left, advancing toward the harbor while keeping the hawk slightly left of center. This is a local layer check. The completed T1 art and transition mapping are in [the continuous intro delivery](../2026-12-06-intro-continuous-topdown/).
