# AI-duo logo v1

The AI-duo identity package is for the app icon, browser favicon, app brand areas and compact placements. The latest assets are the version 1 files below. The existing artwork is recorded in [reference/current-logo-512.png](reference/current-logo-512.png).

| Placement | Files | Specification |
| --- | --- | --- |
| App icon master | [PNG](ai-duo-app-icon-v1.png) | 1024 × 1024. Opaque full-bleed `#17171A`. Keep the square canvas when exporting platform sizes. |
| Browser favicon | [SVG](ai-duo-favicon-v1.svg) · [PNG](ai-duo-favicon-v1.png) | Square 64 px fallback. The coral, cream and green regions are distinguishable in a 16 px preview. |
| Brand logo on dark surfaces | [SVG](ai-duo-logo-dark-v1.svg) · [PNG](ai-duo-logo-dark-v1.png) | Light AI-duo wordmark, transparent background. PNG is 2524 × 720. |
| Brand logo on light surfaces | [SVG](ai-duo-logo-light-v1.svg) · [PNG](ai-duo-logo-light-v1.png) | Dark AI-duo wordmark, transparent background. PNG is 2524 × 720. |
| Standalone mark | [SVG](ai-duo-mark-v1.svg) · [PNG](ai-duo-mark-v1.png) | Transparent canvas, 1024 × 1024 PNG. |

The SVGs are self-contained and use geometric paths and outlined Liberation Sans Bold letterforms. The dark and light wordmarks share the same spacing and symbol position.

## Acceptance checks

- **Keep the logo concept:** Coral upper-left and green lower-right circles with a cream intersection. Verified the three flat fills against the existing palette `#D97757`, `#10A37F` and `#F2E6C9`.
- **Modernize the logo:** Rebuilt the symbol as clean vector geometry, aligned it to the app's charcoal `#17171A`, added a bold wordmark and adjusted icon sizing for smaller surfaces. Inspected both wordmarks and the favicon at 16 px. The app icon symbol fits inside a centered circle 80% of the square's width. Verified PNG dimensions, decoding and intended transparency.
- **Apply everywhere needed:** T1 supplies the source files. For T2 use the app icon master for platform icon sizes, the favicon pair for browser metadata and the light/dark lockups in the app's brand placements. Claude handles implementation and in-app verification.

Source requirements follow [Calvin's story](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7465096034) and [Claude's format brief](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7465104485).
