#!/bin/bash
# Merge branch $2 for story $1 onto origin/main, run the full suite, then ship it (ship.sh). Stops on any conflict.
set -u; S=$HOME/lead-scratch; ID=$1; BR=$2
cd /home/user/ai-duo || exit 9
git fetch -q --depth=300 origin main $BR && git checkout -q -B rel origin/main && git merge -q --no-edit origin/$BR >/dev/null 2>&1
U=$(git diff --name-only --diff-filter=U); [ -z "$U" ] || { echo "CONFLICT: $U"; exit 2; }
if git log -1 --format=%P | grep -q ' '; then git commit -q --amend -m "Merge $ID on top of main ($ID)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Lw2VaxEPdRjaMGtU9KFbm3"; fi
echo "merged $(git log -1 --format='%h %p') from $(git rev-parse --short origin/main)"
TEST_JOBS=4 npm run -s test:ui > $S/run-$ID.log 2>&1; R=$?; tail -2 $S/run-$ID.log | head -1; echo "suite exit $R"; [ $R = 0 ] || exit 6
bash $S/ship.sh $ID
