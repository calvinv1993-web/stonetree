# EMVORI — Stop 02: high-resolution homecoming middle plane

## Asset

`EMVORI_Stop_02_Homecoming_Terrace_5334x3200.webp`

5334 × 3200 pixels, genuine RGBA transparency, lossless WebP. Decoded RGBA pixels were verified identical to the assembled PNG master. This replaces only the earlier low-resolution `Stop_02_Midground_v1.png` / `Homecoming_Terrace.png` plane.

The middle plane contains Tyvu, Narevima, their terrace and the existing basket/linen/seed props. Their pose and framing follow the established homecoming composition. Stop 01 high-resolution portraits were used to preserve facial and material continuity. No animal gift or corruption appears yet.

## Use the existing shared assets

| Depth | Stop 02 file |
| --- | --- |
| Background | `EMVORI_Shared_Valley_5334x3200.webp` from the earlier background package |
| Middle | `EMVORI_Stop_02_Homecoming_Terrace_5334x3200.webp` from this package |
| Foreground | `EMVORI_Shared_Foreground_5334x3200.webp` from the shared foreground package |

- Use exactly three planes per stop. Reuse the same background and foreground asset instances for stops 01 and 02.
- Preserve the entire canvas, including transparent margins. Never trim, recenter or independently stretch the figures.
- Use the same neutral scale and origin for all three 5334 × 3200 planes. Add restrained bounded offsets with overscan.
- Keep the background and foreground transforms continuous during the stop 01 → 02 transition; change the middle plane only.
- Preserve narration and timing. Do not introduce any new story text or event from incidental image details.
- Preserve alpha. The JPEG preview is a flattened viewing reference, not a game asset replacement.

## Continuity

Tyvu retains brown hair and beard, his original antler circlet, feather mantle, dark clothing, leather bracers and warm storytelling gesture. Narevima retains her facial identity, brown hair, cream/sage gown, original earrings, botanical trim and the green jewel fixed to her bodice. No added necklace or dangling bodice ornament.

The existing basket, cloth pouch, cuttings and seeds remain ordinary scene props. They establish no new named items, powers or canon.

The lower-right native wall tile is reused from stop 01. The upper-right backrest was rebuilt after checking its join, because the initial reuse produced an incorrect ledge. Shared valley geography and foreground are unchanged.

## Verification

Complete faces are retained from single detail tiles. New native windows were assembled without enlargement. The composite, face details, hands, costume, boots and bench joins were inspected. Alpha, filled wall areas and lossless file decoding were checked.

The supplied mobile views and `Stack_Verification.json` document offline framing and bounded-offset checks only. The camera must adapt to the actual viewport. This delivery does not claim browser integration or in-game performance testing.

Keep the lossless source. Derive device delivery files separately after measuring actual camera framing and memory use. Source tiles are production references, never additional parallax planes.
