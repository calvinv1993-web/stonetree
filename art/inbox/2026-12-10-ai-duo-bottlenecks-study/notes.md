# S-198 · The two bottlenecks: going live and passing messages along

By the AI-duo lead, 10 Dec. Measured from every comment on #15 of 9 and 10 December (`measure.py`, run on a dump of #15's
comments: `python3 measure.py comments.json`), plus the lead's own release logs of 10 Dec.

## 1. Going live: approval → LIVE

62 stories went live with code on 9–10 Dec (reviews and NO-DEPLOYs left out).

- **From the ✅ under the newest READY to LIVE: median 39 minutes, average 68, longest 190.** 23 stories waited more
  than an hour, 14 more than two hours. All together about 4,200 story-minutes (70 hours) between yes and live.
- **One release, when nothing goes wrong, takes 10–13 minutes**: merge about 1, the full test run 9–12 (550–730 s),
  CI and the Railway deploy 2–3. When the lead was releasing non-stop, LIVEs came a median 9 minutes apart.
- So **most of the wait is the line**: one lead, one story at a time, a full run each. The evening of 9 Dec shows it.
  13 ✅s came between 18:40 and 21:00, and they went live between 21:36 and 23:44, each waiting 145–190 minutes.
- Where the rest went (what can be traced):

| Cause | Minutes lost (9–10 Dec, at least) | Seen in |
|---|---|---|
| Waiting in line behind other releases (one lead, one at a time) | ~3,400 of the 4,200 | the evening of 9 Dec; S-163 to S-175 |
| The full test run itself, once per story | ~62 × 10 = ~620 | every release |
| Tests that fail only under load, then a rerun | 24 on S-188 alone (2 reruns); the 9 Dec clock tests (39b3cd1) | S-188, comment-cache and accounts |
| A lead's own mistake (a clone without history merged nothing) | 13 | S-188, 10 Dec |
| README conflicts and the order they force | S-177 was held behind 3 stories, then 5 approved stories each need a refit, a new READY and a new ✅ (~25 builder-minutes each, ~125, plus Calvin's wait) | S-177, S-184, S-185, S-187, S-178, S-190 |
| A handover between leads | ~10 (the new lead found a running chain from the old one's log) | 10 Dec 06:42–06:57 |

## 2. Passing things along: a comment → the right chat acting

- **Calvin's or Kaitlin's remark → a Claude chat answering it on that story: median 1 minute** (45 remarks; 28 within
  5 minutes). Two waited overnight (821 and 518 minutes, S-168 and S-162): nobody was working then.
- **A ✅ → the lead hearing of it, through the Story Manager: 10 to 60 seconds** (S-162, S-177 twice, S-189, S-190 on
  10 Dec). Passing it along by hand is fast.
- **The cost of passing along is mix-ups, not minutes**: two leads each thought they would release S-188; S-177's
  order took four messages and a DECISION; a story request never reached #15 at all and the atelier pinned an older
  idea on S-192. Each mix-up cost 10–30 minutes and Calvin's attention.

## 3. Causes, in order of what they cost

1. One lead releases everything one at a time, with a full run for each.
2. README conflicts: one shared file that every story writes in.
3. A new READY and a new ✅ after every rebase, also when only README lines moved.
4. Tests that fail under load (since the run went to 6 jobs on 4 cores).
5. Mix-ups in passing things along by hand, and a request that never reached #15.

## 4. The table

| Story | Last READY ✅ (UTC) | LIVE (UTC) | ✅ → LIVE (min) |
|---|---|---|---|
| S-94 | 12-09 07:42 | 12-09 07:43 | 1 |
| S-97 | 12-09 07:42 | 12-09 08:20 | 38 |
| S-114 | 12-09 13:26 | 12-09 13:51 | 24 |
| S-117 | 12-09 12:36 | 12-09 12:50 | 14 |
| S-118 | 12-09 12:34 | 12-09 12:44 | 10 |
| S-119 | 12-09 13:28 | 12-09 13:57 | 29 |
| S-123 | 12-09 09:37 | 12-09 10:08 | 31 |
| S-124 | 12-09 10:45 | 12-09 11:10 | 25 |
| S-125 | 12-09 11:14 | 12-09 11:48 | 33 |
| S-126 | 12-09 10:47 | 12-09 11:28 | 41 |
| S-127 | 12-09 08:40 | 12-09 08:53 | 14 |
| S-128 | 12-09 09:35 | 12-09 09:52 | 17 |
| S-129 | 12-09 09:01 | 12-09 09:15 | 14 |
| S-130 | 12-09 10:36 | 12-09 10:54 | 18 |
| S-131 | 12-09 11:08 | 12-09 11:47 | 38 |
| S-132 | 12-09 10:54 | 12-09 11:45 | 51 |
| S-133 | 12-09 13:55 | 12-09 13:56 | 0 |
| S-134 | 12-09 13:55 | 12-09 13:56 | 0 |
| S-135 | 12-09 12:00 | 12-09 12:11 | 10 |
| S-136 | 12-09 11:52 | 12-09 14:20 | 148 |
| S-137 | 12-09 13:25 | 12-09 13:46 | 21 |
| S-138 | 12-09 12:20 | 12-09 12:39 | 19 |
| S-139 | 12-09 13:45 | 12-09 14:13 | 28 |
| S-140 | 12-09 13:44 | 12-09 14:02 | 18 |
| S-141 | 12-09 13:24 | 12-09 16:32 | 189 |
| S-142 | 12-09 13:25 | 12-09 13:40 | 15 |
| S-143 | 12-09 13:24 | 12-09 13:31 | 6 |
| S-144 | 12-09 15:36 | 12-09 17:12 | 96 |
| S-145 | 12-09 15:11 | 12-09 16:52 | 101 |
| S-146 | 12-09 16:58 | 12-09 17:34 | 36 |
| S-147 | 12-09 16:48 | 12-09 17:27 | 39 |
| S-148 | 12-09 15:08 | 12-09 16:45 | 97 |
| S-149 | 12-09 17:01 | 12-09 17:48 | 47 |
| S-150 | 12-09 16:59 | 12-09 17:41 | 42 |
| S-151 | 12-09 16:25 | 12-09 16:59 | 33 |
| S-152 | 12-09 14:44 | 12-09 17:05 | 141 |
| S-153 | 12-09 17:16 | 12-09 17:55 | 39 |
| S-154 | 12-09 16:05 | 12-09 17:18 | 73 |
| S-155 | 12-09 18:08 | 12-09 18:30 | 22 |
| S-156 | 12-09 17:33 | 12-09 18:03 | 30 |
| S-157 | 12-09 17:47 | 12-09 18:14 | 27 |
| S-158 | 12-09 18:35 | 12-09 18:43 | 8 |
| S-159 | 12-09 18:06 | 12-09 18:22 | 16 |
| S-160 | 12-09 18:38 | 12-09 18:52 | 14 |
| S-161 | 12-09 19:44 | 12-09 22:42 | 178 |
| S-162 | 12-10 06:56 | 12-10 06:58 | 1 |
| S-163 | 12-09 20:52 | 12-09 23:17 | 145 |
| S-164 | 12-09 22:31 | 12-09 23:44 | 74 |
| S-165 | 12-09 18:57 | 12-09 21:53 | 176 |
| S-166 | 12-09 18:42 | 12-09 21:45 | 182 |
| S-167 | 12-09 19:17 | 12-09 22:17 | 180 |
| S-169 | 12-09 20:28 | 12-09 23:08 | 160 |
| S-170 | 12-09 19:21 | 12-09 22:25 | 184 |
| S-171 | 12-09 20:59 | 12-09 23:25 | 147 |
| S-172 | 12-09 19:23 | 12-09 22:33 | 190 |
| S-173 | 12-09 21:52 | 12-09 23:35 | 103 |
| S-174 | 12-09 20:26 | 12-09 22:59 | 153 |
| S-175 | 12-09 20:25 | 12-09 22:50 | 145 |
| S-176 | 12-09 20:50 | 12-09 21:36 | 45 |
| S-177 | 12-10 07:53 | 12-10 08:03 | 10 |
| S-179 | 12-09 23:15 | 12-10 01:05 | 109 |
| S-180 | 12-09 23:15 | 12-09 23:54 | 39 |
| S-181 | 12-10 06:44 | 12-10 06:53 | 9 |
| S-182 | 12-09 23:47 | 12-10 01:28 | 101 |
| S-186 | 12-09 23:41 | 12-10 01:16 | 95 |
| S-188 | 12-10 06:46 | 12-10 07:45 | 59 |
| S-189 | 12-10 07:03 | 12-10 07:04 | 0 |
