# The lead's release scripts (S-162, S-181)

Used on 9–10 Dec for 20+ releases. Copy them to a scratch folder (`LEAD_SCRATCH`, default `~/lead-scratch`) and run from
there; the ai-duo clone is `/home/user/ai-duo`, the stonetree clone `/home/user/stonetree`.

- `dump.py <out.json>`: every comment of #15 into one JSON array (the checks' `--comments`).
- `chain.sh`: releases the stories in `chain.txt` (lines: `S-nn <branch> <folder>`), one push each, in order: waits until
  the order check says yes, merges onto origin/main (a conflict only in `public/atelier.css` or `README.md` keeps both
  sides via `keepboth2.py`; any other conflict stops), runs `test.sh`, then posts the LIVE written by `live2.py`. Stops at
  the first thing that isn't right. You can append lines to `chain.txt` while it runs.
- `test.sh S-nn`: node checks, css-balanced, the approval check (with `APPROVAL_PEOPLE`), the full suite, the push with
  `APPROVAL_COMMENTS`, `APPROVAL_PEOPLE` and `GOING_LIVE`, then waits for CI and the deploy.
- Run long ones in the background, and never switch branches in the ai-duo clone while a suite runs there.
