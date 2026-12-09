#!/bin/sh
# מריץ את כל הפותרים והבדיקות של עוטף ירושלים; נכשל אם אחד מהם נכשל (כל קובץ מכיל assert על התוצאות שבנספח).
cd "$(dirname "$0")" || exit 1
for f in a1 a2 a3 b1 b2 b3 g1 g2 g3 d1 d3 h1 h2 h3 v1 v2 v3 z1 z2 z3 check_b3 check_d2 check_z3 check_v3 check_v3_rescue pcg_vectors map; do
  python3 "$f.py" > /dev/null || { echo "FAIL $f"; exit 1; }
done
node pcg32.mjs > /dev/null || { echo "FAIL pcg32.mjs"; exit 1; }
echo "OK: 27 קבצים (d2.py רץ בנפרד: כ־3 דקות)"
