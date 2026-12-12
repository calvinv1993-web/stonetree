#!/bin/bash
# Release S-213 the way its builder said: merge main INTO the S-213 branch with S-213's own hook, then fast-forward.
set -u; S=$HOME/lead-scratch; B=feature-guide-without-conflicts
cd /home/user/ai-duo || exit 9
git fetch -q --depth=300 origin main $B && git checkout -q -B rel origin/$B || exit 2
mkdir -p /tmp/h && for f in post-merge post-checkout; do git show origin/$B:tools/hooks/$f > /tmp/h/$f && chmod +x /tmp/h/$f; done
git config merge.features-guide.driver true
git -c core.hooksPath=/tmp/h merge --no-edit -m "Merge main into S-213 (S-213)" origin/main || { echo MERGE-FAIL; exit 2; }
node tools/build-features.js --check || { echo GUIDE-NOT-CURRENT; exit 3; }
git diff --stat origin/main -- docs/features.md
git merge-base --is-ancestor origin/main HEAD || { echo NOT-FF; exit 4; }
npm run -s test:ui > $S/run-S-213.log 2>&1; R=$?; tail -2 $S/run-S-213.log | head -1; echo "suite exit $R"; [ $R = 0 ] || exit 6
bash $S/ship.sh S-213
