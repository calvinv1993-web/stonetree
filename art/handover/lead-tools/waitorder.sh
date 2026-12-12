#!/bin/bash
# Wait until S-183 may go by the order check (S-213 out of the way), then run the chain.
S=$HOME/lead-scratch
for i in $(seq 1 180); do
  (cd /home/user/stonetree && git fetch -q origin art/chatgpt && git show origin/art/chatgpt:art/projects.md > $S/projects.md)
  (cd /home/user/ai-duo && node tools/release-order.js --from $S/projects.md --check S-183 >/dev/null 2>&1) && { echo "S-183 may go $(date -u +%H:%M)"; exec bash $S/chain.sh; }
  sleep 60
done; echo TIMEOUT
