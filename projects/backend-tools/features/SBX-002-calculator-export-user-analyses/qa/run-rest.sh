#!/bin/sh
cd "$(dirname "$0")"
for s in q3-export-empty q5-anon q4-extra q9-recheck-p11 q6-layout; do node $s.js > ../evidence/qa/$s.log 2>&1; done
echo finished > ../evidence/qa/run-rest.done
