# EMVORI — Stop 01 layer handoff

Status: a working three-layer trial set for visual integration. Native images are 1620 × 971 pixels. They are below the earlier target of at least approximately 2240 pixels in height. Do not describe this set as final high-resolution production art or upscale it and call it native detail. The author approved the more realistic composition as the visual direction; the separate layers and final implementation remain reviewable production work.

## Files and order

| Depth | File | Alpha | Content |
| --- | --- | --- | --- |
| Back | layers/Stop_01_Background_v1.png | Opaque RGB | Reconstructed valley, river, mountains and settlement |
| Middle | layers/Stop_01_Midground_v1.png | Genuine RGBA | Four gods and stone terrace; contact shadows remain on the terrace |
| Front | layers/Stop_01_Foreground_v1.png | Genuine RGBA | Upper-left foliage and sparse lower-corner flowers and rocks |

Use the full, shared 1620 × 971 canvas for all three layers. Do not trim transparency, independently center the figures or use different fit rules. Place each layer in the same scene coordinate space. Preserve natural alpha edge pixels; no chroma-key, checkerboard removal, white matte or black backdrop is required.

The layers are generated reconstructions of the approved scene, not pixel-exact masks of that composite. The delivered render demonstrates their actual combined appearance. Keep incidental valley geography as scenic staging, not newly approved canonical map details.

## Composition and camera

Left to right: Dazek (burgundy), Esku (blue), Narevima (cream/sage), Tyvu (feathers and antler circlet). This is the peaceful opening, before the animal gifts. No animal or purple curse belongs here. The sister is uncorrupted; retain the green jewel in her bodice and no additional necklace.

For portrait full-height presentation, reveal the figures sequentially as their names are spoken; a narrow cover crop does not show all four at once. Three representative camera centers are x=0.26 for Dazek, x=0.38 for Esku and x=0.50 for Narevima, normalized in the shared scene. The supplied 390 × 844 renders demonstrate these compositions. They are camera proposals, not a fully voice-synchronized implementation. Tyvu's first-person introduction belongs to stop 02.

render-core.js is a small standalone reference renderer only. It scales all layers uniformly with 5% overscan and uses small relative offsets to demonstrate layer registration. It is not game-engine code, has not been merged into the game, and does not specify the final panorama camera or loading strategy. Retain the game's canonical renderer and integrate only through its established modular path.

## Narration — unchanged official stop 01

Lang geleden kende Emvori vrede.

Mijn broers, mijn zuster en ik hadden die wereld samen geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.

Do not rewrite or abbreviate narration. Captions are an application layer, never painted into imagery.

## Verification and limits

- Foreground and middle PNGs have real alpha; center foreground is transparent. Source dimensions and hashes are in Layer_Manifest.json.
- qa/Wide.png renders the actual stack. qa/Mobile_Dazek.png, qa/Mobile_Esku.png and qa/Mobile_Narevima.png render the same stack at three portrait camera positions and modest differing offsets. These were visually inspected.
- Foliage does not cover the named figures' faces in these checked positions. No obvious edge halos or scenic holes were seen there.
- This does not certify every intermediate offset, device pixel ratio, game UI overlay, GPU texture format or browser. Additional motion and on-device checks belong to integration.
- The middle layer is largely alpha 253 rather than mathematically 255 inside the subjects; the supplied composite uses the native alpha unchanged. The light transparency was not hidden or silently normalized. Assess against the production background before any final alpha correction.
- Resolution remains below the earlier height target. Layer separation and sampled alignment are established; native production resolution is still outstanding.

Next step: review the assembled stop 01 before starting stop 02. Do not implement the other eleven stops from placeholders or change game code without the user's instruction to the implementing developer.
