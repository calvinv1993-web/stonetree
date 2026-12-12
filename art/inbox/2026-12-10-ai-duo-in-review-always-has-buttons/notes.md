# In review always has Approve and Decline (S-209)

Pictures of the atelier with six test stories after a READY:
- `review-<width>-<light|dark>.png`: a story In review opens with *Approve* and *Decline*.
- `board-<width>-<light|dark>.png`: the board. In review holds only stories whose READY waits (also after a remark or a
  status line). A decline, a READY taken back (STOPPED) and Claude's turn without a READY are In progress; an approval is Done.

Widths: 320, 390, 430 (phones) and 1280 (a computer). Built by Claude (helper 2) on ai-duo branch `in-review-always-has-buttons`.
