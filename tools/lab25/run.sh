#!/bin/bash
# The quick lab: figures and models photographed in seconds, without the game. From the repo root:
#   tools/lab25/run.sh '[{"k":"fig","l":["melech","keves"],"a":["idle","graze"],"o":{"eye":[0,3,20],"aim":[0,1.8,0],"fov":26,"gap":2.4,"yaw":0,"n":24},"f":"/tmp/a.jpg"}]'
#   k "fig" = figures by their DMUT id with an act each (n = steps of 0.05 s before the picture); k "g" = GLB files copied into /tmp/lab, h = height
mkdir -p /tmp/lab$LABN; node -e "require('esbuild').build({entryPoints:['tools/lab25/lab.js'],bundle:true,outfile:'/tmp/lab$LABN/lab.js',format:'iife',loader:{'.glb':'dataurl','.jpg':'dataurl','.png':'dataurl','.webp':'dataurl','.mp3':'dataurl'},logLevel:'error'})" || exit 1
echo '<body style="margin:0"><script src="lab.js"></script>' > /tmp/lab$LABN/index.html
curl -s -o /dev/null localhost:${LABP:-8170} || (cd /tmp/lab$LABN && setsid nohup python3 -I -m http.server ${LABP:-8170} >/tmp/lab$LABN.log 2>&1 &) ; sleep 0.5; node tools/lab25/shot.cjs "$1" | grep -v GPU
