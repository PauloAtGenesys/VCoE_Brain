#!/bin/bash
# usage: sq.sh <name> "<SQL>"
D=C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/qa-s1
echo "$2" > $D/tmp/$1.sql
cd ~/.claude/tools/browser && node sqlrun.js 424 $D/tmp/$1.sql --out C:/Users/presende/Developer/VCoE_Brain/projects/ibd/evidence/private/import-takers/s1 --name sql-$1 2>&1 | tail -3
cat C:/Users/presende/Developer/VCoE_Brain/projects/ibd/evidence/private/import-takers/s1/sql-$1.csv
