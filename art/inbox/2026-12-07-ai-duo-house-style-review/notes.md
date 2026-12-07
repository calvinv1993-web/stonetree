# AI-duo house style

Version 1 · T1 proposal for the AI-duo atelier. The newest visual is [house-style-v1.png](house-style-v1.png). It shows the same review card, primary and secondary buttons, and status chip in light and dark. The illustration uses a local sans-serif for the mockup. Use the platform system sans-serif in the app.

## Colour

| Use | Light | Dark |
| --- | --- | --- |
| App background | `#F4F3EF` | `#17201B` |
| Card surface | `#FFFFFF` | `#222C26` |
| Body text | `#202720` | `#F1F5EF` |
| Secondary text | `#4D5B53` | `#B3C2B9` |
| Borders and separators | `#DFE4DD` | `#3B4D43` |
| Primary button fill / label | `#245848` / `#FFFFFF` | `#A4D5BF` / `#142B22` |
| Ready chip fill / label | `#E0EEE6` / `#245848` | `#2B493C` / `#CAEBDC` |

Reserve amber for attention and red for errors or destructive actions. Pair status colour with a readable label and give keyboard focus a visible outline.

## Type and spacing

System sans-serif. Page titles 28 px, section headings 20 px, reading text 16 px at 1.5 line height, and metadata 13 px. Use 4, 8, 12, 16, 24 and 32 px spacing. Use 16 px card padding, 12 px card corners and 8 px button corners. Aim for 44 px tap targets and use the same 20 px line icon set across the app.

Use one filled button for the main action. Keep secondary actions quiet and labelled with a clear verb. Explain decisions in plain words and place implementation details under **Details for developers**.

## Acceptance criteria

- The guide covers colour, type, spacing, buttons, cards, chips, icons and wording. Approval is pending before implementation.
- Claude’s screen audit and screenshots are T2. Larger screen redesigns are T3. The application changes and regression checks are T4.
- Keep existing actions reachable. Check the finished screens at 320–430 px and on desktop, in light and dark. The T1 visual is a component example.
