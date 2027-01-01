#!/bin/bash
# needs: pip install nanoemoji fonttools brotli
set -e; cd "$(dirname "$0")"; rm -rf /tmp/simanim; mkdir /tmp/simanim
nanoemoji --build_dir /tmp/simanim --color_format glyf_colr_0 --family Simanim --output_file simanim.ttf svg/*.svg
python3 -I - <<'P'
from fontTools.ttLib import TTFont
f=TTFont('/tmp/simanim/simanim.ttf'); f.flavor='woff2'; f.save('/tmp/simanim/simanim.woff2')
P
(echo "/* made by tools/simanim/build.sh: our own small signs as a colour font. Do not edit by hand. */"
 echo "export const RANGE = '$(cat range.txt)';"
 echo "export const WOFF2 = '$(base64 -w0 /tmp/simanim/simanim.woff2)';") > ../../src/game/olam/simanim-font.js
ls -l /tmp/simanim/simanim.woff2
