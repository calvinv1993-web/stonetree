# EMVORI — Shared high-resolution foreground

## New asset

`EMVORI_Shared_Foreground_5334x3200.webp`

5334 × 3200 pixels, genuine RGBA transparency, lossless WebP. The decoded RGBA pixels were verified identical to the assembled PNG master. Five newly generated native detail windows cover the occupied foliage regions; the empty canvas was not filled or enlarged from low-resolution artwork.

Use this **one shared foreground** for intro stops **01 and 02**. It replaces the earlier lower-resolution `Terrace_Foreground.png` / `Stop_01_Foreground_v1.png` asset. Keep the existing shared valley and scene-specific middle planes.

## Layer stack and registration

| Depth | File | Source package |
| --- | --- | --- |
| Background | `EMVORI_Shared_Valley_5334x3200.webp` | Earlier compact background delivery |
| Stop 01 middle | `EMVORI_Stop_01_Family_Terrace_5334x3200.webp` | Earlier stop 01 character delivery |
| Stop 02 middle | Existing homecoming character/terrace layer | Retain until its high-resolution replacement arrives |
| Foreground | `EMVORI_Shared_Foreground_5334x3200.webp` | This package; shared by both stops |

- Keep **three depth planes per stop**, not four. The middle plane changes between stops; the background and foreground are reused.
- Preserve the full canvas and transparent margins. Do not trim the foreground to its alpha bounds or center individual plant clusters.
- Use one common neutral canvas transform for the three planes. Preserve aspect ratio.
- Add restrained, bounded depth offsets with overscan. Keep background and foreground transforms continuous during the stop 01 → 02 transition.
- Foreground motion should be stronger than middle-plane motion, while keeping faces unobscured. Recalculate limits for each viewport; the sample offsets below are verification examples, not universal constants.
- Preserve alpha when loading and converting assets. Never bake a black, white or checkerboard background into the image.
- Keep the story text, timing and controls separate from the artwork.

## Composition

Upper-left branches and two lower-corner plant/rock groups frame the existing terrace. The middle stays visually clear. Natural green leaves, restrained wildflowers and weathered rock support the peaceful opening. The nearest left flower sprig retains deliberate optical softness; this is a depth cue.

The foreground does not add characters, animals, buildings, symbols or story events. Small material and plant details are visual reconstruction, not new named botanical or geographical canon.

## Verification supplied

- `Stop_01_Three_Layers_Preview.jpg`: neutral three-plane composite; viewing reference only, never use as a flattened replacement asset.
- `Mobile_Brothers.jpg` and `Mobile_Narevima_Tyvu.jpg`: 390 × 520 focus examples. Pan between focal subjects rather than forcing every character into a portrait frame simultaneously.
- `Stack_Verification.json`: 25 offline offset combinations checked at 1600 × 960 with 5% overscan, plus two mobile focus views. No uncovered canvas edges at those settings.

The stop 02 compatibility preview was inspected using its existing lower-resolution middle plane. It does not constitute a new high-resolution stop 02 character delivery. No browser, in-game integration or performance test is claimed by this asset package.

Retain the lossless source. Derive device delivery formats only as separate files after checking actual camera framing and memory use.
