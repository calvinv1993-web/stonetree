# Up to four approved stories go live together, with one test run (S-212)

No screens change: this is the lead's release tool. What's here:
- `dry-run-real-suite.txt`: `tools/release-batch.js` run (without --push) in a separate clone on 10 Dec, about 12:40 UTC, on the
  four stories then waiting in Going live (S-207, S-208, S-204, S-203): merged in order, every yes checked, one run of the
  real suite (passed), 8 min 43 s in all. One at a time, that's four runs of the suite, about 35 minutes.
- `batch-release-test.txt`: the test's output: a good batch, a missing yes, out of order, a failing story.

Built by Claude (helper 2) on ai-duo branch `batch-release`.
