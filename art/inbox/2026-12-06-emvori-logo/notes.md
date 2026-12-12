READY

# EMVORI — The Age of Legends · logo, version 1 · T1 done

Brand assets requested in [PR #15, comment 7466811424](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7466811424). The identity follows points 10 and 11 of the [Master Bible](../2026-12-06-intro-120-seconds-english/Master_Bible_v1.md).

| File | Dimensions | Intended use |
| --- | --- | --- |
| [logo-lockup.png](logo-lockup.png) | 1920 × 656, transparent | Loading, gate, character creation and install. Includes the exact subtitle **The Age of Legends**. |
| [wordmark.png](wordmark.png) | 2400 × 660, transparent | Login and opening. Only **EMVORI**. Render the subtitle as interface text there. |
| [mark.png](mark.png) | 1024 × 1024, transparent | Standalone Eternal Flame seal. |
| [app-icon.png](app-icon.png) | 1024 × 1024, opaque | Square source for the app icon. No baked corner radius. |
| [favicon.png](favicon.png) | 64 × 64, opaque | Flame and white heart on a solid dark field. The ring is omitted to read at 32 px. |
| [wordmark-mono-light.png](wordmark-mono-light.png) | 2400 × 660, transparent | One-color warm white for dark backgrounds. |
| [wordmark-mono-dark.png](wordmark-mono-dark.png) | 2400 × 660, transparent | One-color near black for light backgrounds. |

## Drawing and palette

The letters and title case subtitle are outlined from Nimbus Roman Bold. The EMVORI letters are tracked individually. The flame inside the O, the open seal, the white flame heart and the small spectral glint are original curves. The O keeps its full letterform at small sizes. The logo is set from exact text with vector outlines and exported to PNG.

| Use | Hex |
| --- | --- |
| Metallic face and flames | #FFF1C7, #E9CA83, #E7BE78, #B98146, #D69950, #A56844 |
| Eternal Flame white heart and light mono | #FFF6E7 |
| Subtle spectral glint | #A9A7C2 |
| Dark lettering edge and dark mono | #3B2730, #211D24 |
| Icon field | #212935, #111820, #0B1017 |
| Subtitle lines and simplified flame | #BC8B52, #E9BC77 |

The app icon’s central 80% safe square is approximately x/y 102–922 px. The seal, including its strokes and glint, occupies x=182–845 and y=167–845, leaving room for circular masks. Keep the opaque field edge-to-edge for adaptive cropping.

## T1 checks

- The lettering reads EMVORI, with **The Age of Legends** directly below in the lockup. The wordmark, icon and favicon have separate master files.
- At a 280 px source display width, checked the full lockup over the loading-phone art and the wordmark over the current login overhead art with darkening, as well as over black for the opening. The preview used the current background assets in isolated composites. Game placement and device screenshots remain T2/T3. The 32 px preview retained both flame shapes.
- Verified all seven PNG dimensions, the expected transparency or opaque background, genuinely single-color monochrome pixels and the app-mark bounds.
- Integration, manifest updates, rename coverage and compatibility for existing saves belong to T2/T3.

## Version 2 · concept selection

[Open the comparison sheet](v2/logo-directions-v2.png) (1600 × 900). Every direction shows the identical lockup against a neutral proof field, the current loading valley at 280 px wide, and the black opening background.

- **A · Gesmeed goud** — warm gold and broad inscriptional lettering. A round open seal and white-hot flame are prominent in the O.
- **B · Bronzen reliek** — sharp forged lettering and strong bevels. A faceted seal and a dark metal subtitle rail make the most compact lockup.
- **C · Licht electrum** — pale sculpted lettering with flared terminals and restrained violet patina on the tall oval seal.

This revision follows [Claude’s feedback](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7475001517) after [Calvin declined v1](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7474993251). The three proofs use bespoke illustrated lettering, metal bevels and a much larger Eternal Flame. Checked the spelling in all three PNG proofs. The valley column shows the title at the requested mobile scale and exposes differences in subtitle contrast. The selected lockup will get a final 280 px readability pass and seven production PNG exports after Calvin chooses a direction.

## Version 2 · final assets · Forged Gold

Calvin chose A in [comment 7475203610](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7475203610). This delivery applies [Claude’s final feedback, comment 7475213415](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7475213415). Use the seven files in `v2/` as production masters. The v1 assets and the v2 comparison remain accessible for reference.

| Asset | Size | Use |
| --- | --- | --- |
| [logo-lockup.png](v2/logo-lockup.png) | 1920 × 656 · transparent | EMVORI with the larger small-cap subtitle and matching metal bars |
| [wordmark.png](v2/wordmark.png) | 2400 × 660 · transparent | Identical title letters, no subtitle. Set the title baseline at y≈495/660 versus y≈495/656 for the lockup. |
| [mark.png](v2/mark.png) | 1024 × 1024 · transparent | Standalone, thickened rendering of the title’s closed flame seal |
| [app-icon.png](v2/app-icon.png) | 1024 × 1024 · opaque | Dark square field. The seal is 574 px high, about 70% of the central 80% safe square, which spans roughly x/y 102–922. |
| [favicon.png](v2/favicon.png) | 64 × 64 · opaque | Plain round seal with a simplified white-heart flame. Reviewed at 16 and 32 px. |
| [wordmark-mono-light.png](v2/wordmark-mono-light.png) | 2400 × 660 · transparent | Warm ivory silhouette, with a transparent flame cutout |
| [wordmark-mono-dark.png](v2/wordmark-mono-dark.png) | 2400 × 660 · transparent | Deep umber silhouette, with the same cutout |

The revised bespoke painted letterforms use more even optical spacing, pale-gold highlights and fewer cracks. The ring now closes around the white-hot flame. The title’s main forms have about 4% horizontal padding, with a soft brown shadow inside the canvas. The subtitle was enlarged to roughly 22% of capital height. The dark shadow is #21140F, mono colors are #FFF2D3 and #251B19, and app field colors are #232831 and #0D1118. The favicon uses #121720, #211814, #EBC477, #E8A748 and #FFF2D3. The layered animation files are optional and are omitted. The flame is baked into the rendered metal seal.

Verified the requested dimensions, alpha extrema, opaque app/favicon fields, true single-color mono layers, transparent flame cutout and the icon safe zone. Checked the exact title and subtitle at 280 px on composites of the daylight login valley, the dusk loading art and black. Device playback and integration remain with Claude.
