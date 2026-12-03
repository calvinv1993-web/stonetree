# EMVORI — Stop 06: Three different bonds

Implement this ONE panorama stop after stop05. Read the existing cinematic implementation first. Keep the approved twelve-stop structure, Dutch intro, character identities, source geography and unrelated gameplay unchanged. These are production artwork and reference motion/camera data; no game code is included or modified.

## Required production assets

All environment planes share the established 5334 × 3200 source coordinate system.

1. Reuse the existing `EMVORI_Shared_Valley_5334x3200.webp` background.
2. Use `EMVORI_Stop_06_Three_Bonds_5334x3200.webp` as the middle plane. It contains Dazek's command gesture, Borzun, Esku supporting the closed cage with Kesru inside, and the unchanged Tyvu/Narevima side. There is NO fixed hawk on Tyvu's arm.
3. Reuse `EMVORI_Shared_Foreground_5334x3200.webp`.
4. Aevro is the small independent entity `bird/EMVORI_Hawk_Glide_1536x1024.webp`, visible only during the third clause. It is not a fourth full-size scenery plane. Native pivot, placement samples and mask are in `Three_Bonds_Sequence.json`.

Maintain the same common evening treatment already established in stop05. Source images are intentionally UNGRADED. Use the supplied `Evening_Grade.json` OR the reused 17³ .cube LUT once on the complete panorama RGB before UI/captions. Do not apply it twice or replay the daylight-to-evening transition. The .cube retains its original stop05 name because the same transform is reused. The JSON uses normalized encoded sRGB and the documented feature order; it is not linear-light RGB. Preserve alpha and the original source masters. Do not grade UI text.

## Exact official narration

Dazek verlangde gehoorzaamheid van Borzun. Esku hield Kesru gevangen om diens vermogens te onderzoeken. Ik liet Aevro gaan waar hij wilde.

Use the three clauses as sequential focus cues. Do not add a spoken command, research dialogue, new powers or narration to explain the images. These are patterns of relationship illustrated within the existing shared environment; the tableau does not establish a newly dated family meeting, a new location or Narevima's approval of captivity.

## Three focus moments

- Dazek/Borzun: the burgundy-cloaked eldest brother gives a calm downward command; Borzun watches attentively. Show the hand and lion together. No collar, chain, violence, fear performance, glow or corrupted features.
- Esku/Kesru: the blue-robed brother studies the ordinary raven inside a CLOSED iron cage. The latch, front/rear bars, wooden perch, solid bottom and supporting palm must remain readable. Esku is quietly analytical, not grinning or theatrically evil. Do not open the door or let the raven fly out.
- Tyvu/Aevro: move to the open sky above the youngest brother and allow the hawk to glide freely. The hand remains empty. No lure, leash, command or magical release. This is a brief illustration of freedom, not a replay of the entire release/return sequence or a new narrated historical event.

Borzun, Kesru and Aevro are natural and uncursed at this stage. No purple corruption, human transformation, curse mechanics or future monstrous forms belong here. The difference is authority, captivity and a freely maintained bond.

## Camera and animation

`Three_Bonds_Sequence.json` contains the wide and portrait reference source rectangles, clause order and 41 optional free-flight placements. Follow the relationship being named, moving attention left to right with restrained transitions. Do not show three simultaneous tiny infographic panels, labels, borders or character-name cards. On a wide screen the shared tableau can establish context; on mobile use the sequential reference crops so the hand/lion, closed cage/raven and free sky are legible.

The review proof uses direct reference cuts and arbitrary timing; it is not the final camera animation. Match movement to the actual voice track. The middle layer should be in place before the cage enters the viewer's focus; do not make a cage materialize around the bird as a magical effect. Preserve the existing world registration when changing from stop05. Do not anatomically morph faces or the hand to simulate missing motion frames.

The free hawk is a single painted glide pose. Translate and shrink it using the provided sampled path; do not invent a two-frame flap cycle or warp its feathers. Its measured path stays clear of all character/cage silhouettes. If using the complete reference path, the existing right-hand ridge mask clips only the distant bird near the end. Use the mask's [4500,0] origin and the same background transform. White mask values block bird alpha; never draw the utility mask visibly. Keep the path in source coordinates, not arbitrary screen percentages.

Clamp parallax and zoom to the source/image bounds. The bird crop uses the full source height in portrait; vertical movement must be clamped or verified so the high-flying bird is not cut off. Scale desktop motion amplitudes for mobile. Keep all people, cage, raven and lion registered on the same middle-plane transform. Reuse the background/foreground across stops; do not regenerate landmarks or introduce a temple layout or new pillar to hide a transition. The next stop's art is not supplied here.

## Validation and performance

The 5334 × 3200 middle master uses two native 1024 × 1536 generated edits, registered only within the documented action regions. Original source pixels elsewhere remain identical. No enlarged low-resolution composition supplies final detail. Review images show the intended common evening grade; the clean production source is ungraded.

Artwork was inspected at overview, native hand/cage/face detail and portrait framing. Offline checks cover all 41 free-flight positions for no character/cage overlap and no visible-bird clipping in the reference wide/portrait crops; final ridge occlusion was checked. Lossless RGBA exports and ZIP integrity/size are verified separately. No game integration, narration synchronization or real-device FPS benchmark is claimed.

Use suitable mobile derivatives, respect texture limits and release unused scene resources. Avoid retaining several full 5334 × 3200 RGBA textures unnecessarily or processing native ImageData per animation frame for color grading. After implementation check iPhone portrait/landscape, consistent grade before UI, three narration cues, closed cage, no duplicated raven/hawk, contact and clipping, source edges, memory and regressions. Report changed cinematic files, actual checks and remaining limitations.
