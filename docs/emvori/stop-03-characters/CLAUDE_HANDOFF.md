# EMVORI — Stop 03: The Animal Gifts

Implement only this stop in the existing intro panorama. Preserve the official Dutch narration, approved 12-stop sequence and all unrelated game behavior. Inspect the existing cinematic implementation before editing it. These files supply artwork and camera guidance, not a new game implementation.

## Required files and layer order

All planes share one 5334 × 3200 coordinate space, top-left origin, identical placement and aspect ratio.

1. Background: reuse `EMVORI_Shared_Valley_5334x3200.webp` from the existing shared background package.
2. Middle: use `EMVORI_Stop_03_Animal_Gifts_5334x3200.webp` from THIS package, replacing the previous stop's middle plane. It contains four siblings, three animals and the terrace as one registered plane.
3. Foreground: reuse `EMVORI_Shared_Foreground_5334x3200.webp` from the existing shared foreground package.

Do not duplicate the valley or foliage. Do not display the JPEG preview as a production layer. Do not crop or independently reposition characters within the middle plane, synthesize missing art, animate mouths, deform faces or attempt separate wing animation from this static plane. Keep three depth planes. No text or border is baked into the artwork.

## Exact narration for this stop

Als dank schonk ze me een havik.

Dazek had van haar een leeuw gekregen, Borzun. Esku een raaf, Kesru. Ieder dier droeg iets van haar levenskracht.

The hawk is not named yet. Aevro is named only after the bird freely returns in stop 05. Borzun and Kesru are natural, uncursed animals here; no chains, cages, curse glow or human transformation. Narevima has her original bodice jewel and no added necklace.

## Camera beats within this stop

Use narration cues rather than invented fixed audio durations. Start on Narevima, the hawk and Tyvu (normalized horizontal focal point approximately 0.73). On Borzun's introduction move gently toward Dazek and the lion (approximately 0.28); on Kesru's introduction move toward Esku and the raven (approximately 0.43). Close by returning gently toward the hawk to prepare the next release scene. These are framing suggestions within stop 03, not additional numbered stops. Blend smoothly; do not jump at each proper name. Allow the narration enough breathing room and avoid repetitive camera motion. On wide screens prefer the full family tableau. On portrait screens pan between readable groups rather than fitting all four figures into a tiny full-width view. The included portrait previews demonstrate static framing only.

Use a common cover transform with at least 5% overscan for the 1600 × 960 reference view. Conservative tested relative translations at that reference size are: background ±2 px x / ±1 px y; middle ±5 px x / ±2.5 px y; foreground ±18 px x / ±9 px y. Clamp viewport coverage at every device aspect ratio and scale motion to viewport size. Preserve the existing environment's geometry during transitions; replace the middle plane only when the matching next asset exists. Do not invent stop 04 art.

## Delivery and performance

The WebP is lossless RGBA and pixel-verified against the PNG master. Keep this master unchanged. For mobile, create suitable smaller runtime derivatives from the master and choose an appropriate resolution for the viewport and device pixel ratio. Do not keep three full 5334 × 3200 RGBA textures resident on an iPhone by default: their decoded pixels alone cost about 205 MB. Respect device texture limits, lazy-load adjacent scenes and release obsolete resources. Validate movement on a real device; this package makes no claim of measured in-game frame rate.

## Verification scope

Artwork was inspected at overview and native detail size. Offline stack checks cover 25 conservative motion combinations and three portrait camera framings. This is not a browser integration test or an in-game performance test. After implementation check portrait and landscape, safe areas, smooth motion, transition registration, transparency edges, narration synchronization and absence of regressions. Report changes and remaining issues precisely.
