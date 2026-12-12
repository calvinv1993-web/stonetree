# S-190 The Queue's Now line fits on a small phone, also when its time has a date

Helper 2, 10 Dec. ai-duo branch `queue-now-line-with-date`, commit `85bf6f7`.

- `before-<width>-<scheme>.png`: main as it is, a story started on another day (8 Dec). At 320 px the time part runs out
  of its line.
- `after-<width>-<scheme>.png`: the fix. At 320 px "working on it" ends the second line and "since 8 Dec, 06:23" is a
  third line, whole and inside; at 390 and 430 px "since 8 Dec, 06:22" moves to the second line; at 1280 px one line.
- Times without a date are unchanged (tests/queue-now-time.test.cjs passes as before).
