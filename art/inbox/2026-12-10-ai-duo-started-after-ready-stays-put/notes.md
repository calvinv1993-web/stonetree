# S-206 A stray STARTED after a story is built no longer pulls it back to In progress

Helper 2, 10 Dec. ai-duo branch `started-after-ready-stays-put` (builds on S-204). Five stories with a READY:
S-202's case (another chat's STARTED, then the ✅), a STARTED after the ✅, a STARTED while the READY waits, a STARTED
after a decline, and one after a remark.

- `before-list-*`: main: the first two show as being worked on.
- `after-list-*`: those two are Done; only the declined and the remarked one are being worked on.
