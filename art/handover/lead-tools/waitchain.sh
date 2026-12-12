#!/bin/bash
# Wait until the S-204 fix has its yes under its newest READY, then run the chain.
S=$HOME/lead-scratch
for i in $(seq 1 240); do
  python3 $S/dump.py $S/w.json >/dev/null 2>&1 && (cd /home/user/stonetree && git fetch -q origin art/chatgpt && git show origin/art/chatgpt:art/people.md > $S/people.md) && \
  (cd /home/user/ai-duo && git fetch -q --depth=300 origin main right-actions-live-closes-2 && APPROVAL_PEOPLE=$S/people.md node tools/approval-check.js --range origin/main..origin/right-actions-live-closes-2 --comments $S/w.json >/dev/null 2>&1) && { echo "S-204 approved $(date -u +%H:%M)"; exec bash $S/chain.sh; }
  sleep 60
done; echo TIMEOUT
