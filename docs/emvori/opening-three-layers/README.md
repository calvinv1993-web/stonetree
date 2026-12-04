# EMVORI - Opening with three depth planes v1

Review the camera-sweep MP4 or open EMVORI_Opening_Three_Layers.html. The self-contained HTML works offline. Press Play, drag the picture or scrub the timeline. Depth on/off switches between the actual three-plane movement and a flat comparison. Reduced-motion mode disables automatic camera travel.

This is the completed first layered opening benchmark, presented for visual review. It replaces the flat family-and-landscape movement in the earlier timing animatic for this one scene. No game code or live game was changed. No animals, curse imagery or additional mythology were added to the peaceful opening.

## Layers and registration

All planes share a 4096x2048 world rectangle and a reference camera x=220. Camera x runs from 220 to 620 with a smooth 36-second lateral inspection move. This diagnostic timing does not replace the approved whole-intro pacing. Foreground-left is camera x. Mid-left is 220+(camera-220)*0.55; far-left is 220+(camera-220)*0.20. Apply viewport-bound clamping as in index.html. All planes use uniform scale. No figure moves independently from its rock, feet or contact shadows.

- D / far.webp: opaque sky and distant blue mountains; native generated 1774x887. Fully reconstructed below the visible skyline; no duplicate valley landmarks behind the moving middle plane.
- M / mid.webp: real-alpha green valley, central ridge, settlements, connected bridges, river and waterfalls; native 1774x887. All contact-connected terrain stays on this plane.
- F / foreground.webp: family and the entire supporting terrace as one real-alpha plane; 4096x2048. Visible RGB is taken unchanged from the original high-resolution opening artwork. The generated alpha extraction is registered to that original using 2167 feature-match inliers; the thin original gold circlet receives bounded matte recovery so its branches remain connected.

The family faces, costume construction and bodice jewel were not regenerated for the delivered foreground RGB. Transparent RGB is cleared for efficient encoding. The alpha mask's original extraction resolution is 1774x887; scaling that matte does not create new painted detail. The background layers remain at their native generated dimensions; they are not falsely labelled native 4K masters. Different depth planes intentionally have different pixel budgets. Assess the background resolution on intended displays before treating this as the final resolution target for every scene.

The two transparent layers use lossless WebP. The far-distance runtime image uses high-quality WebP; its original PNG master is preserved separately. PNG masters, extraction reference and the clean valley plate are in the source archive. Generative image edits supplied reconstruction/extraction; mathematical registration, alpha cleanup and document/code assembly were mechanical follow-up work. Exact prompts are included.

## Reading

The three text fragments reproduce the official opening exactly. Text remains below the art on portrait phones and beside it on wide displays. The preview uses review controls and does not implement a game-entry action or the next scene.

## Included in the Claude package

index.html plus assets is the implementation reference. The standalone HTML is supplied separately to avoid storing the same image data twice in the package. Layer_Manifest.json records native dimensions, factors and registration. The MP4 demonstrates the same full opening. CLAUDE_PROMPT.txt scopes integration to this opening and preserves unrelated game systems.

## Review limits

Browser layout, layer displacement, image bounds, reduced motion and dragging were verified. Actual iPhone/PWA performance has not been measured. There is no independent animal/character animation, live water or mist effect in this scene. The artwork contains no new named location or definitive world-map claim. Remaining scenes should only be produced after this benchmark's visual review.
