# EMVORI — Stop 05: Aevro returns

Implement only stop05 and its necessary transition from the completed stop04. Read the existing cinematic implementation first. Preserve the official twelve-stop intro, Dutch narration, established character identities and unrelated game behavior. This package supplies high-resolution art, a shared evening grade and placement/sequence references; it does not modify the game code.

## Production assets

All environment planes retain the same 5334 × 3200 world coordinates.

- Background: reuse `EMVORI_Shared_Valley_5334x3200.webp`.
- Middle: use `EMVORI_Stop_05_Return_Base_5334x3200.webp`. This complete full-resolution middle plane has the old fixed hawk removed; the original faces, body placement, architecture and other artwork are retained outside one native-resolution removal window.
- Foreground: reuse `EMVORI_Shared_Foreground_5334x3200.webp`.
- Moving/perched hawk: use the separate RGBA WebPs under `bird/`, with the native size, pivot, placement and phase cues in `Return_Sequence.json`. The old glide asset is reused by an ordinary horizontal sprite transform for the return direction; do not mirror the characters or environment.

Keep three environment depth planes. The bird is a small separately drawn entity, not a fourth full-size scenery plane. The utility ridge mask is not visible artwork. Never use JPEGs, GIFs, the lighting reference or source crop as production planes.

## Evening is a required shared grade

The production source textures are deliberately UNGRADED so their original high-resolution detail and material identity remain reusable. Showing them without the provided grade will incorrectly look like daylight. `Evening_Grade.json` defines an exact small RGB transform calibrated from the generated early-evening lighting reference. `EMVORI_Stop05_Evening.cube` is its 17³ LUT alternative. Use ONE approach, not both.

Apply the grade once to the complete panorama RGB (all three planes plus bird), before captions/UI. Input is normalized sRGB-encoded RGB, NOT linear-light RGB. Feature order is r, g, b, r², g², b², r*g, r*b, g*b, 1. Multiply the ten features by the JSON's 10 × 3 coefficient rows, then clamp RGB to [0,1]. Preserve alpha. The .cube uses red-fastest ordering. Do not apply a second CSS blue tint or additional day/night filter. Match the included graded previews: quiet cool twilight with readable skin and pale fabric, no new moon, stars, lamps, glow or orange wash.

Use a suitable GPU/LUT or precomputed derivative workflow. Do not process full-resolution ImageData in the animation loop, retain duplicate native-size textures unnecessarily or recolor the UI. Choose mobile texture resolutions from the masters and respect device limits. This package includes no FPS benchmark.

## Exact official narration

Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.

‘Heeft hij al een naam?’ vroeg ze.

Ik schudde mijn hoofd. De havik keek even naar me op.

‘Aevro,’ zei ik.

Mijn zuster glimlachte.

This is the FIRST naming of the hawk. Do not put “Aevro” in earlier captions or reveal his name during the approach. Tyvu chooses the name himself. The bird returns freely; there is no whistle, bait, tether, command, magic or forced recall. The sister is alive, and all animals are natural and uncursed here.

## Sequence

1. After stop04's bird has disappeared, establish the passage to evening with a restrained matched time dissolve at “Die avond”. Preserve world registration. Do not invent a new night landscape or abruptly move landmarks.
2. The same bird emerges from the existing ridge at the right and returns leftward. Reuse the ridge utility mask only for the initial distant bird, with the background transform. `Return_Sequence.json` supplies 61 placement samples and source pivots. These p values are normalized progress, not seconds.
3. As the bird approaches, move from the small mirrored glide pose to the compact touchdown pose. The full production archive retains a broad landing study, excluded from the compact runtime package because its wings are too wide beside the faces at full size. The compact portrait pose is designed for the final descent and keeps the faces clear.
4. On “Hij landde op mijn arm” complete contact at the fixed foot anchor [3845,1420], with portrait sprite width 532 in original world pixels. The three portrait poses share pivot [425,992] in their native 1024 × 1536 coordinates. Preserve aspect ratio. Do not center the sprite by its bounding box or let it float above the leather bracer.
5. On “begon zijn veren glad te strijken” use the preening pose. Keep its feet anchored to the bracer. Allow this ordinary, calm behavior to establish that the bird chose to return.
6. During the question, keep Tyvu, Narevima and the perched bird together. On “De havik keek even naar me op” use the head-up-right pose. Tyvu says “Aevro”; the narration supplies his voice. Do not invent lip animation, magical naming effects or captions inside the illustration.
7. Finish with Narevima's smile and a brief quiet hold. The optional smile focus crop is provided; use it gently if the narration gives enough room, rather than adding another abrupt cut. Do not reveal the later betrayal or curse here.

The sprites are painted key poses, not a complete wing, head or body animation rig. Preserve the anatomy and use restrained editorial transitions. Do not cycle the poses as a flap loop, show two birds during a dissolve, stretch the feathers, synthesize a head shake or claim a continuous landing rig exists. Report missing animation if that higher level of motion is required.

## Camera and rendering

Opening return framing matches the previous environment. After landing, smoothly push toward the two-person naming crop. Reference source rectangles in Return_Sequence.json are:

- Wide open: [0,0,5334,3200]. Wide naming: [2600,300,5300,1920].
- Portrait open: [2780,0,5180,3200]. Portrait naming: [2850,300,4650,2700].
- Optional final smile focus: [2600,700,3600,1300] for a wide crop centered on Narevima.

Do not treat the review proof's direct crop switch as the final camera animation. Interpolate center and zoom gently after contact so attention moves from the bird's choice to the siblings' relationship. Keep the two faces, bodice jewel and bracer readable on mobile; do not attempt to show all four siblings throughout the close moment. The source still contains the other family members in the wider environment; this introduces no new event for them.

Opening portrait framing uses the full source height to keep the distant high-flying bird visible. Clamp vertical parallax there, or provide verified viewport coverage before increasing it. Adapt horizontal motion and overscan to the actual viewport rather than blindly copying desktop pixel amplitudes. Keep the perched bird on the same transform as the middle plane. The distant bird uses the background transform until it clears the ridge; transition depth smoothly during approach. The ridge mask uses the background transform and clips only bird alpha.

## Validation and limitations

The artwork has been inspected in the evening composition and at native face/hand/bird detail. Offline checks cover all 61 return positions, the visible bird within wide/portrait source crops, absence of bird pixels in the recorded face regions and settled-foot alignment between poses. Source regions outside the documented removal window are pixel-identical to the prior middle master. Lossless RGBA exports are round-trip verified. These are asset-space checks, not browser integration, audio synchronization, motion polish or real-device performance tests.

After implementation verify iPhone portrait/landscape, frame edges, natural transitions, no duplicate hawk, feet touching the bracer, head-up timing before the name, quiet final smile, UI unaffected by grading, memory and regressions. Report precisely what changed, what was tested and what remains incomplete. Stop06 is not included.
