// p168 glbshot: lab stills of packed GLB props (NOT game shots): node tools/p168/glbshot.cjs out.png a.glb b.glb ...
// each file in its own cell, framed to its bounding box, three-quarter view, neutral light; for checking a pack's look only
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [out, ...files] = process.argv.slice(2); const root = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/abs/') ? u.slice(4) : path.join(root, u);
  if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(`<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><script type="module">
import * as THREE from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const files=${JSON.stringify(files.map((f) => '/abs' + path.resolve(f)))}; const C=Math.min(4,files.length), R=Math.ceil(files.length/C), W=420,H=360;
const rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); rd.setSize(W*C,H*R); rd.setScissorTest(true); document.body.appendChild(rd.domElement);
const L=new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
for(let i=0;i<files.length;i++){ const g=await L.loadAsync(files[i]); const s=new THREE.Scene(); s.background=new THREE.Color(0xcfc6b4);
 s.add(new THREE.HemisphereLight(0xffffff,0x887766,1.6)); const d=new THREE.DirectionalLight(0xffffff,2.2); d.position.set(3,5,4); s.add(d); s.add(g.scene);
 const b=new THREE.Box3().setFromObject(g.scene), c=b.getCenter(new THREE.Vector3()), z=b.getSize(new THREE.Vector3()).length();
 const cam=new THREE.PerspectiveCamera(35,W/H,z/100,z*10); cam.position.set(c.x+z*0.85,c.y+z*0.45,c.z+z*0.95); cam.lookAt(c);
 const x=(i%C)*W, y=(R-1-Math.floor(i/C))*H; rd.setViewport(x,y,W,H); rd.setScissor(x,y,W,H); rd.render(s,cam);}
window.DONE=1;</script>`); }
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1700, height: 1500 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  await p.waitForFunction(() => window.DONE, null, { timeout: 240000 }); await (await p.$('canvas')).screenshot({ path: out }); await b.close(); srv.close(); });
