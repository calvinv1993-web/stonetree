# EMVORI — Stop 02, Tyvu's homecoming

Open index.html to review the three-plane camera movement. Play, drag the picture or move the timeline. Depth toggles the comparison. The words stay below the illustration on portrait phones and beside it on wide displays.

## Source and production

The source is the approved scene 02 in EMVORI_Complete_Animatic_Review.zip, not the later alternative homecoming composition. Approved_Storyboard_Reference.jpg preserves that exact embedded reference. Narevima sits at left listening to Tyvu at right.

The approved storyboard source is 1022 x 508. Image generation supplied a transparent foreground extraction, a reconstructed green-valley layer and a complete distant-blue-mountain backing plate, each 1780 x 883. This is a derived decomposition, with generative reconstruction of areas hidden by the characters. It is not a pixel-identical decomposition or a native 4K master. Faces, poses and landscape alignment need visual approval in the composite.

The three layers all map to a single 1780 x 883 world rectangle, independent of screen dimensions. The camera's horizontal left edge runs from 180 to 260. For each layer use x = start + (camera - start) * factor. The far layer uses 0.20, valley 0.55 and foreground 1.00. Clamp camera endpoints to the maximum possible left edge when the viewport is wide. The characters and supporting rock always move together.

The two official text fragments and 13.426-second reference timing come from the approved complete animatic. This scene does not resolve or modify story decisions elsewhere in that package. Reduced motion shows both fragments and disables automatic camera movement and differential depth.

## Review status

This package is an isolated review preview. Actual iPhone/PWA frame pacing and memory have not been measured. Browser validation results are in QA_Report.json. The HTML controls serve the review.
