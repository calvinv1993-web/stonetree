# Stop 04 — Asset review

- Inspected the assembled scene and native Tyvu/hand details. No extra person, hand, bird, jewelry, embedded text or border is present in the new scene region.
- Reused the original background/foreground and unchanged parts of the stop03 master. Verified unchanged pixel regions mechanically.
- Inspected both native 1536 × 1024 hawk sprites: complete feather tips, one head, two wings, natural feet/tail, no cuff or tether, real alpha.
- Checked 61 native flight positions: no intersection with character/terrace silhouettes above the documented alpha threshold, and the final bird is hidden by the existing ridge contour.
- Inspected the ridge trace and wide/portrait flight sequences. Adjusted flight height and camera y so the visible bird stays within the viewport before terrain occlusion.
- Checked 3050 combinations (61 progress samples × 25 motion positions × two viewports): plane coverage and visible-bird framing pass. Also checked 25 neutral environment offsets and three portrait compositions.
- Lossless output round-trip checks and ZIP integrity/size checks are recorded in the manifest.
- Scope: offline asset and geometry review, not an in-game integration, audio timing or FPS test. The two painted bird poses and two painted arm positions do not constitute a complete animation rig.
