#!/bin/bash
set -u; S=${LEAD_SCRATCH:-$HOME/lead-scratch}; ID=$1
cd /home/user/ai-duo || exit 9
for f in server.js lib/atelier.js public/atelier.js; do node --check $f || exit 4; done
node tests/css-balanced.test.cjs >/dev/null || { echo CSS-FAIL; exit 4; }
python3 $S/dump.py $S/comments-fresh.json >/dev/null
APPROVAL_PEOPLE=$S/people.md node tools/approval-check.js --range origin/main..HEAD --comments $S/comments-fresh.json | tail -2; [ ${PIPESTATUS[0]} = 0 ] || exit 5
npm run -s test:ui > $S/run-$ID.log 2>&1; R=$?; tail -2 $S/run-$ID.log | head -1; echo "suite exit $R"; [ $R = 0 ] || exit 6
APPROVAL_COMMENTS=$S/comments-fresh.json APPROVAL_PEOPLE=$S/people.md GOING_LIVE=$S/projects.md git -c push.negotiate=true push -q origin HEAD:main 2>&1 | tail -1; [ ${PIPESTATUS[0]} = 0 ] || { echo PUSH-FAIL; exit 7; }
H=$(git rev-parse --short HEAD); echo "pushed $H"
for i in $(seq 1 40); do s=$(gh api repos/calvinv1993-web/ai-duo/commits/$H/status --jq .state); c=$(gh api repos/calvinv1993-web/ai-duo/commits/$H/check-runs --jq '[.check_runs[]|.name+":"+(.conclusion//.status)]|join(",")'); [[ "$c" == *approval:success* && "$s" == success ]] && { echo "CI+deploy $s $c"; exit 0; }; [[ "$c" == *failure* || "$s" == failure ]] && { echo "FAIL $s $c"; exit 8; }; sleep 20; done; echo TIMEOUT; exit 8
