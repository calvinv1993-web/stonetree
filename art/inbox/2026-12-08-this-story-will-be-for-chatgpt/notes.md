# AI-duo mobile board redesigns — latest delivery

[Version 2 — interaction flows and scores](notes-v2.md) is the current delivery. Version 1 is retained below for comparison.

---

# AI-duo mobile board redesigns

Version 1 · T1 · Mobile board in dark mode. The supplied `files/IMG_0798.png` and `files/IMG_0799.png` show the same Draft lane at two scroll positions. The ten PNGs show the four source stories and the New story action together.

**Recommendation: 02, Approval inbox.** The lane opens with “Your approval” and the count. The approval state precedes each title, and the full-width cards keep long titles readable. Compared with 01, its next closest option, the approval cue is always in the same position, where a reader starts scanning. 01 is the simpler change and is a good fallback if the existing board navigation must carry through with minimal adjustments.

## Scores

Scores are design judgments, from 1 to 10 per dimension, equally weighted. Build effort reflects the estimated amount of layout and navigation change. One-hand fit considers thumb reach, text wrapping and the amount of horizontal space at 320–430 CSS pixels. The layouts were checked for width at 320, 390 and 430. Touch behavior and effort remain to be verified in the app if one design is selected.

| Picture | Design | Readability | Action visibility | Calm | One-hand fit | Build ease | Total / 50 | Rationale |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [redesign-01.png](redesign-01.png) | Lane tabs | 9 | 8 | 9 | 9 | 9 | 44 | Full-width cards and two visible lane tabs keep navigation familiar. Approval sits among the secondary details. |
| [redesign-02.png](redesign-02.png) | Approval inbox | 9 | 10 | 9 | 9 | 8 | 45 | The heading and first line of each card identify the required action immediately. Full-width cards support long titles. |
| [redesign-03.png](redesign-03.png) | Numbered list | 8 | 7 | 9 | 9 | 8 | A slim numbered rail and dividers separate stories with little chrome. The rail reduces available title width. |
| [redesign-04.png](redesign-04.png) | Lane preview | 8 | 7 | 7 | 7 | 9 | A visible slice of Ready makes the next lane discoverable. That strip competes with the current lane for width. |
| [redesign-05.png](redesign-05.png) | Approval banner | 9 | 9 | 8 | 8 | 8 | An approval count anchors the lane, and a vertical marker repeats on each card. The lane switch remains high on the screen. |
| [redesign-06.png](redesign-06.png) | Numbered card stack | 8 | 8 | 8 | 8 | 8 | Each story has a clear place in the lane. The separate order rail makes longer title and status lines tighter. |
| [redesign-07.png](redesign-07.png) | Lane picker | 8 | 7 | 8 | 8 | 8 | A picker scales to more lanes, with a bottom-right New story control. Changing lanes through a picker takes an additional tap. |
| [redesign-08.png](redesign-08.png) | Feature groups | 8 | 8 | 8 | 8 | 7 | Feature headings help people scan by area. The grouped view changes reading order and adds vertical space. |
| [redesign-09.png](redesign-09.png) | Bottom toolbar | 8 | 7 | 9 | 10 | 7 | Filter, search, sort and view switching are within thumb reach. The two bottom rows reduce content height. |
| [redesign-10.png](redesign-10.png) | Two-column cards | 7 | 8 | 7 | 7 | 7 | Two columns show all four stories high on a 390 pt screen. Titles wrap more and narrower phones need a single column. |

## Acceptance checks

- **Ten comparable pictures.** The deliverables are dark-mode RGB-source PNGs at 1284 × 2778. All use the same four stories, Draft count, Ready lane reference and New story entry point. The mockups are static.
- **Design variety.** The sets show full-width tabs, an approval inbox, a list, a lane preview, an approval banner, an order rail, a lane picker, feature groups, bottom navigation and a two-column grid.
- **Card content.** Each includes the order number, story title, S-number, date, author, task count, current actor where present, feature, and approval state. Story S-75 carries both the current actor and the separate ChatGPT activity notice. The decorative C avatar is omitted across the set to save space since the name Claude is shown in text. Design 08 groups the cards by feature and preserves each original order number.
- **Ratings and recommendation.** All five dimensions, totals and reasons are above, along with the comparison between 02 and 01.
- **GitHub handoff.** The ten numbered PNGs live beside these notes, with links and scores in the READY comment. The selected design would be built in a separate story.
