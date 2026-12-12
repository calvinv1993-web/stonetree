#!/bin/bash
# Release the approved chain, one story per push, in order. Stops at the first thing that isn't right.
S=${LEAD_SCRATCH:-$HOME/lead-scratch}
set -u
refresh() { (cd /home/user/stonetree && git fetch -q origin art/chatgpt && git show origin/art/chatgpt:art/projects.md > $S/projects.md && git show origin/art/chatgpt:art/people.md > $S/people.md); }
while read ID BR FOLDER; do
  echo "===== $ID $BR $(date -u +%H:%M)"
  ok=
  for i in $(seq 1 40); do
    refresh
    (cd /home/user/ai-duo && git fetch -q --depth=300 origin main $BR && node tools/release-order.js --from $S/projects.md --check $ID >/dev/null 2>&1) && { ok=1; break; }
    sleep 20
  done
  [ -n "$ok" ] || { echo "ORDER-NO $ID after waiting"; (cd /home/user/ai-duo && node tools/release-order.js --from $S/projects.md --check $ID | tail -1); exit 1; }
  cd /home/user/ai-duo
  git checkout -q -B rel origin/main && git merge -q --no-edit origin/$BR >/dev/null 2>&1
  U=$(git diff --name-only --diff-filter=U)
  if [ -n "$U" ]; then
    for f in $U; do case "$f" in public/atelier.css|README.md) ;; *) echo "CONFLICT outside CSS/README: $f"; exit 2;; esac; done
    python3 $S/keepboth2.py $U && git add $U
    # a merge finished by hand skips the post-merge hook: build the feature guide here (S-213)
    node tools/build-features.js >/dev/null && git add docs/features.md
    MSG="Merge $ID on top of main: both sides kept in $(echo $U | tr ' ' ',') ($ID)"
  else MSG="Merge $ID on top of main ($ID)"; fi
  TRAIL="Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Lw2VaxEPdRjaMGtU9KFbm3"
  if [ -n "$U" ]; then git commit -q -m "$MSG

$TRAIL" || { echo COMMIT-FAIL; exit 3; }
  else git commit -q --amend -m "$MSG

$TRAIL" || { echo COMMIT-FAIL; exit 3; }; fi
  [ -n "$U" ] && ! git log -1 --format=%P | grep -q ' ' && echo "WARN not a merge commit"
  FROM=$(git rev-parse --short origin/main)
  bash $S/test.sh $ID > $S/out-$ID.log 2>&1; R=$?; cat $S/out-$ID.log
  [ $R = 0 ] || { echo "STOP $ID exit $R"; exit $R; }
  TO=$(git rev-parse --short HEAD); FILES=$(grep -o '^[0-9]* files' $S/out-$ID.log | cut -d' ' -f1); CHECKS=$(grep -o '[0-9]* checks' $S/out-$ID.log | cut -d' ' -f1)
  EXTRA=", no conflicts"; [ -n "$U" ] && EXTRA=". Conflicts where both added to the end of $(echo $U | sed 's/ / and /'): both kept"
  python3 $S/dump.py $S/comments-fresh.json >/dev/null
  (cd $S && python3 live2.py $ID $FOLDER $FROM $TO "merge of branch \`$BR\`" $FILES $CHECKS "$EXTRA") || { echo LIVE-TEXT-FAIL; exit 4; }
  node tools/check-comment.js $S/live-$ID.md >/dev/null || { echo CHECK-COMMENT-FAIL; exit 5; }
  echo "LIVE $ID $(gh api repos/calvinv1993-web/stonetree/issues/15/comments -F body=@$S/live-$ID.md --jq .id)"
done < $S/chain.txt
echo "CHAIN DONE"
