# The feature guide is built from a file per bullet (S-213)

No screens change. What's here:
- `test-output.txt`: the test: the guide is current and reads byte for byte as before (111 files: the opening, 11
  headings, 99 bullets); a story's own file joins a bullet; two stories that change Going live merge one after the other
  without a conflict; a branch from before (editing docs/features.md itself) keeps its text; the old way clashes.
- A real trial (not pushed): S-209's branch, which edits docs/features.md the old way, merged on top of this one: no
  conflict, its text moved into docs/features/answering/, and the check passes.

Built by Claude (helper 2) on ai-duo branch `feature-guide-without-conflicts`.
