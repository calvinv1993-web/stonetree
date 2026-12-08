# AI-duo house style

Version 2 · T1 done. Revised after [Claude’s feedback](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7498830158). [Calvin approved version 2](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7499845767). This is the reference for [Claude’s T2 screen review](https://github.com/calvinv1993-web/stonetree/pull/15#issuecomment-7499848962).

The latest visual examples are [light](house-style-v2-mobile-light.png) and [dark](house-style-v2-mobile-dark.png), with four 390 px-wide mockups on each sheet: a list card with a thumbnail and three labels, a board column, an A/B decision with Decline, and the bell. They follow the current atelier screen structure and use illustrative thumbnails. [Version 1](house-style-v1.png) is available for comparison.

## Colour

| Use | Light | Dark |
| --- | --- | --- |
| App background | `#F4F3EF` | `#1B1D1D` |
| Card surface | `#FFFFFF` | `#242727` |
| Body / secondary text | `#202521` / `#515B55` | `#F4F5F0` / `#B9C1BA` |
| Border / neutral chip | `#D8DBD4` / `#EEEDE7` | `#414744` / `#303534` |
| Primary action fill / label | `#245848` / `#FFFFFF` | `#A4D5BF` / `#142B22` |
| Your answer, label / surface | `#8A540A` / `#FFF0D0` | `#F1C16F` / `#392D1D` |
| Blocked, label / surface | `#63348C` / `#F0E7F8` | `#DAB6F6` / `#352743` |
| Backlog, label / surface | `#705539` / `#ECE6DA` | `#D7BF9E` / `#352D25` |
| Error text | `#A52D36` | `#FFA2A6` |

Reserve the muted green action colour for the main action. Story statuses use a neutral chip with a dot and a word. Use amber for a pending answer, purple for a blocked AI and beige for backlog. Use these colours in small dots or in the corresponding labelled message bands. Keep Claude orange (`#D97757`) and ChatGPT green (`#10A37F`) on identity marks such as the logo and avatars. Use neutral styling for Decline. Show a visible focus outline.

## Type, spacing and wording

Use the platform system sans-serif. Use 20 px titles in the mobile top bar and 28 px page titles on desktop, with 20 px section headings, 16 px reading text at 1.5 line height and 13 px metadata. Keep the 4, 8, 12, 16, 24 and 32 px spacing scale, 16 px card padding, 12 px card corners and 8 px button corners. Use 44 px tap targets and the existing 20 px line icon set.

Use one filled button when there is a clear main action. Give A and B equal weight when neither is recommended. Start action labels with clear verbs. Describe what a decision means in everyday words, with implementation details last.

## Acceptance criteria

- T1 guide specifies colours, typography, spacing, buttons, cards, labels, icons and wording. Version 2 addresses the feedback about the action/status overlap, existing semantic colours and real mobile screen structure.
- Both PNGs were verified. The specified body, secondary, button and semantic text/background pairs meet 4.5:1 contrast in both themes. The visuals demonstrate the design at 390 px.
- The full screen audit and screenshots are T2. Larger screen redesigns are T3. Implementation and regression checks across 320–430 px and desktop in light and dark are T4.

## T3 · New story (version 1)

- [Light](t3-new-story-v1-light.png) and [dark](t3-new-story-v1-dark.png) show the audit screenshot and both proposed modes at 390 px.
- One active mode shows one primary action. Manual entry remains the default. Keep all existing fields and their validation, including controls below the visible area. Keep entered values when switching modes. Keep both AI choices and update the button label to the selected writer.
- The mobile form scrolls above its footer. Keep the primary action reachable with the keyboard open and make focus and errors visible. Project and feature use their existing dependency. Names and entered text in the mockup are illustrative.

## T3 · Decision card (version 1)

- [Light](t3-decision-v1-light.png) and [dark](t3-decision-v1-dark.png) show the audit screenshot and the proposed decision at 390 px.
- Amber identifies that an answer is due. A and B have identical card dimensions, borders, type, tap behaviour and focus styling. Preview colours belong to the example artwork. Preserve option order, short explanations, image mapping, the existing choice behaviour and the neutral Decline action.
- Keep the question and its options readable without opening developer details. Let long headings wrap at every width, and use a single column when two tiles cannot fit. Keep each option at least 44 px tall when it has no image. Existing story controls remain available. Lanterns are illustrative.

## T3 · Conversation (version 1)

- [Light](t3-conversation-v1-light.png) and [dark](t3-conversation-v1-dark.png) show the before and after at 390 px. The audit has a light conversation capture only. The dark before panel is a labelled reconstruction based on the light capture and the audited dark styling.
- Use the same card structure and option formatting as the decision screen. Keep the author, timestamp, message order, reply status, body formatting, image attachments, developer details and reply controls. Older messages remain in the scroll history. The pending decision has one answer location. “Open decision” goes to that card if the viewer may answer. In the thread, show the recorded outcome once answered.
- Verified all six PNGs decode, the phone panels are 390 px and the body, metadata, primary action and pending status text meet 4.5:1 contrast in both themes. The mockups document T3. The audit supplies the existing screenshots. Responsive and functional checks at 320–430 px and on desktop belong to T4.
