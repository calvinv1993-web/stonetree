# EMVORI — continuous panorama, stops 01–03

Open `index.html` in a browser after checking out this branch. Use play, drag the picture or scrub the timeline. The downloadable preview was unpacked into local assets for this handoff. No external files are needed.

## Stop 02 → 03

The story moves from Tyvu’s homecoming into Drie geschenken. It keeps the opening’s distant scenery, valley, character designs and colors. The second rock crossing runs from 34.426 to 40.426 seconds. The foreground switches once, at 37.426 seconds, when the viewport is covered. The new transparent foreground places Narevima and Tyvu with the unnamed hawk on the left, Dazek and Borzun in the middle, and Esku and Kesru on the right. The Dutch narration stays in a fixed reading area.

`Sequence_Manifest.json` records the timing, layer factors, asset paths and narration. The HTML has the same data embedded so it can also run from a local file. Its timeline controls are for review.

## Integration and verification

Read the repository `AGENTS.md` and `docs/emvori/APPROVED_VISUAL_AND_NARRATIVE_DIRECTION.md`. Use the 01–02 implementation as the integration base when available. Scope the change to 02 → 03 and preserve the existing intro navigation and reduced-motion behavior.

The preview’s JavaScript geometry passed at six picture sizes. It checked nondecreasing camera travel, background bounds, full rock cover at both swaps, a single active character layer, narration timing and reduced motion. Browser rendering and physical iPhone/PWA testing remain open. No game code is included in this handoff commit.
