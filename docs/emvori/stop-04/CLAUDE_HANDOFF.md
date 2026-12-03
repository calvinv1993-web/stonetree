# EMVORI — Stop 04: Release

Implement this stop in the existing intro panorama. Read the existing cinematic implementation first. Keep the approved Dutch narration and 12-stop sequence unchanged; preserve all unrelated game behavior. This package contains production artwork, reference motion and utility data. It does not contain changes to the game code.

## Files and depth planes

All environment planes use one 5334 × 3200 coordinate space with a top-left origin.

1. Reuse the existing `EMVORI_Shared_Valley_5334x3200.webp` background.
2. Replace the middle plane with `EMVORI_Stop_04_Release_Terrace_5334x3200.webp` at the release cue. This plane contains NO hawk. It preserves the completed stop03 artwork outside the changed upper-right gesture region.
3. Reuse the existing `EMVORI_Shared_Foreground_5334x3200.webp` foreground.

The hawk is a separate moving entity within this scene, not another full-canvas scenery plane. Use the transparent takeoff/glide WebP sprites in `export/flight/`. Their native size is 1536 × 1024. Do not display both poses simultaneously as two birds. Do not use any JPEG/GIF review image as a production layer. Do not regenerate the valley, move its landmarks, invent scenery beyond the master or resize any plane independently.

`Ridge_Occlusion_Mask_701x500.png` is a small grayscale technical mask, not a visible illustration or decorative overlay. Its origin is [4500, 0] in background coordinates. White (255) means mountain blocks the bird; black means sky. Apply it only to the distant bird's alpha, using exactly the background transform. A polyline is also supplied in `Flight_Path.json` for clipping implementations. Do not draw the black-and-white mask over the scene.

## Exact official narration

‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.

‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’

Ik hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.

The hawk is not named yet. Its name is given in stop05 after its voluntary return. Narevima is alive and uncorrupted; the animals are natural and uncursed. No magical effect or extra canon is needed.

## Sequence and transition

During the question and Narevima's answer, retain stop03's existing perched-hawk image and frame Narevima with Tyvu. Do not show the release before the spoken release cue. On “Ik hief mijn arm” move into the new raised-arm pose. On “De havik vloog” let the separate takeoff bird leave the hand; it then becomes the smaller gliding bird over the valley. Time the mountain occlusion to “verdween achter de bergen”. Use the actual narration timing; the supplied p values are normalized progress, not seconds.

No intermediate arm-raising animation frames have been supplied. Use a restrained editorial transition between the two painted poses, ideally coordinated with the existing camera movement. Do not morph anatomy, stretch limbs, fake a wing flap by scaling feathers or imply this two-pose proof is a finished flight rig. If a convincing continuous arm lift or fully animated wing cycle is required, report the missing animation assets rather than inventing them. Do not prematurely reveal the return or the name.

## Flight placement

Use `Flight_Path.json`: complete canvas dimensions, body pivot for each pose, keyframes, 61 sampled positions, sprite width and ridge mask details are included. Pivots are expressed in the native 1536 × 1024 sprite coordinates; they are not top-left positions. Compute sprite top-left from body position minus the scaled pivot. Preserve aspect ratio. The takeoff pose switches once to the glide pose at p=0.42, when the bird is smaller; do not loop two unrelated poses as a flap cycle or show a doubled silhouette. The path climbs clear of Tyvu's antlers, then recedes rightward toward the existing ridge. Ridge clipping begins after p=0.62, when the bird is distant. It is fully hidden at the end; never leave it hovering against the mountain face.

The review GIF uses an arbitrary short loop for checking placement only. Its timing, palette and repeated reset are not final cinematic behavior. Do not loop the release in the actual intro.

## Camera and parallax

Use common transforms for all planes and clamp every frame to avoid uncovered viewport edges. The checked reference configurations are in `Flight_Viewport_Verification.json`:

- Wide viewport: 1600 × 960; scaled plane canvas 1680 × 1008. Camera x=-40. Camera y=-24 + 14 × min(p/0.65, 1).
- Portrait viewport: 390 × 520; scaled plane canvas 910 × 546. Camera x=clamp(195 - (0.73 + 0.045 × min(p/0.65,1)) × 910, -515, -5). Camera y=-13 + 9 × min(p/0.65,1).
- At the wide reference size, conservative horizontal parallax amplitudes are background 2 px, middle 5 px, foreground 18 px; vertical amplitudes are half these values. Scale these motion amplitudes to viewport width; the portrait reference uses 390/1600. Do not blindly apply desktop pixel offsets to mobile.
- The bird begins with the middle-plane parallax factor 5. Between p=0.42 and 0.62, interpolate it to background factor 2: factor=5 - 3 × clamp((p-0.42)/0.20,0,1). Its factor matches the background before ridge occlusion starts. This keeps the mask registered to the distant bird.

The slight upward camera adjustment is deliberate: it prevents wing tips being cut by overscan and portrait framing. Treat these numbers as verified reference configurations, then adapt and test the actual device layout. Keep the initial framing near the end of stop03; avoid sudden rescaling, camera jumps or unnecessary full-screen scene cuts. Reserve the existing edge vegetation for the later time transition; stop05 evening art is not included here.

## Performance and delivery checks

The main WebP and both bird WebPs are lossless and verified pixel-for-pixel against PNG. Preserve full-resolution masters. Create suitable runtime derivatives from them for mobile rather than keeping all three 5334 × 3200 RGBA textures resident by default (about 205 MB of decoded pixels before other resources). Respect device texture limits, load only required scene resources and release obsolete textures. Reuse shared planes across stops.

Offline verification checks native artwork, 61 flight positions, character overlap, terrain occlusion, 25 environment offsets, three neutral portrait framings and 3050 wide/portrait viewport combinations. This is not a browser integration test, audio synchronization check or real-device performance benchmark. After integration verify iPhone portrait/landscape, safe areas, smooth transitions, bird clipping, narration cues, memory and regressions. Report the changed cinematic files and remaining issues. Do not publish or alter unrelated gameplay.
