// p168 facegrid: lab still (NOT a game shot) — each figure's face from the front in its bind space (height 1), with a grid every 0.01
// (bold every 0.05), to place the blink's eye ellipsoids by hand: node tools/p168/facegrid.cjs out.png Y0 Y1 a.glb b.glb …
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [out, Y0, Y1, ...files] = process.argv.slice(2); const root = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/abs/') ? u.slice(4) : path.join(root, u);
  if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(`<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><script type="module">
import * as THREE from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const files=${JSON.stringify(files.map((f) => '/abs' + path.resolve(f)))}; const y0=${+Y0}, y1=${+Y1}, S=500;
const rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); rd.setSize(S*files.length,S); rd.setScissorTest(true); document.body.appendChild(rd.domElement);
const L=new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
for(let i=0;i<files.length;i++){ const g=await L.loadAsync(files[i]); const s=new THREE.Scene(); s.background=new THREE.Color(0x888888);
 s.add(new THREE.AmbientLight(0xffffff,2.5)); g.scene.traverse((n)=>{ if(n.isSkinnedMesh){ const m=n.material.clone(); m.skinning=false; s.add(new THREE.Mesh(n.geometry,m)); } }); const h=(y1-y0)/2, cy=(y0+y1)/2;
 const cam=new THREE.OrthographicCamera(-h,h,h,-h,0.01,10); cam.position.set(0,cy,3); cam.lookAt(0,cy,0);
 const pts=[]; for(let v=Math.ceil(y0*100)/100; v<=y1; v+=0.01){ pts.push(-h,v,1, h,v,1);} for(let v=-Math.floor(h*100)/100; v<=h; v+=0.01){ pts.push(v,y0,1, v,y1,1);} 
 const gm=new THREE.BufferGeometry(); gm.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); s.add(new THREE.LineSegments(gm,new THREE.LineBasicMaterial({color:0x00ffff,transparent:true,opacity:0.25})));
 const p2=[]; for(let v=Math.ceil(y0*20)/20; v<=y1; v+=0.05){ p2.push(-h,v,1, h,v,1);} for(let v=-Math.floor(h*20)/20; v<=h+1e-6; v+=0.05){ p2.push(v,y0,1, v,y1,1);} 
 const g2=new THREE.BufferGeometry(); g2.setAttribute('position',new THREE.Float32BufferAttribute(p2,3)); s.add(new THREE.LineSegments(g2,new THREE.LineBasicMaterial({color:0xff0000})));
 rd.setViewport(i*S,0,S,S); rd.setScissor(i*S,0,S,S); rd.render(s,cam);}
window.DONE=1;</script>`); }
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 500 * files.length, height: 500 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  await p.waitForFunction(() => window.DONE, null, { timeout: 240000 }); await (await p.$('canvas')).screenshot({ path: out }); await b.close(); srv.close(); });
