# S-185 · Swipe the board anywhere

Pictures of the board on a phone, before and after (Claude, helper 1).

- `before-swipe-area-<width>-<light|dark>.png`: the columns' card lists tinted red, where a sideways swipe did nothing
- `after-swipe-area-…`: the same lists tinted green: a swipe there moves the board now
- `before-board-…` and `after-board-…`: the board as it looks, unchanged

At 320, 390 and 430 px. Made by `tests/board-swipe-everywhere.test.cjs <folder> before-` (on main) and `… after-`.
