// p168 axes: lab still (NOT a game shot) of a GLB seen along its own axes — columns: from +x (z right, y up), from +y (x right, z down), from +z (x right, y up)
// red line = +x, green = +y, blue = +z, from the bbox centre: node tools/p168/axes.cjs out.png a.glb …
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [out, ...files] = process.argv.slice(2); const root = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/abs/') ? u.slice(4) : path.join(root, u);
  if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(`<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><script type="module">
import * as THREE from 'three'; import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'; import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const files=${JSON.stringify(files.map((f) => '/abs' + path.resolve(f)))}; const S=260;
const rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); rd.setSize(S*3,S*files.length); rd.setScissorTest(true); document.body.appendChild(rd.domElement);
const L=new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const info=[];
for(let i=0;i<files.length;i++){ const g=await L.loadAsync(files[i]); const s=new THREE.Scene(); s.background=new THREE.Color(0xcfc6b4); s.add(new THREE.AmbientLight(0xffffff,2.5)); s.add(g.scene);
 const b=new THREE.Box3().setFromObject(g.scene), c=b.getCenter(new THREE.Vector3()), z=b.getSize(new THREE.Vector3()); const R=Math.max(z.x,z.y,z.z)*0.6; info.push([files[i].split('/').pop(), [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>+v.toFixed(3))]);
 for(const [k,col] of [[0,0xff0000],[1,0x00aa00],[2,0x0000ff]]){ const e=new THREE.Vector3(); e.setComponent(k,R); const gm=new THREE.BufferGeometry().setFromPoints([c.clone(),c.clone().add(e)]); const l=new THREE.Line(gm,new THREE.LineBasicMaterial({color:col,depthTest:false})); l.renderOrder=9; s.add(l);}
 const views=[[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)],[new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1)],[new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0)]];
 views.forEach(([d,up],j)=>{ const cam=new THREE.OrthographicCamera(-R,R,R,-R,0.001,100); cam.up.copy(up); cam.position.copy(c).addScaledVector(d,R*5); cam.lookAt(c); rd.setViewport(j*S,(files.length-1-i)*S,S,S); rd.setScissor(j*S,(files.length-1-i)*S,S,S); rd.render(s,cam); }); }
window.INFO=info; window.DONE=1;</script>`); }
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 780, height: 260 * files.length } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  await p.waitForFunction(() => window.DONE, null, { timeout: 240000 }); console.log(JSON.stringify(await p.evaluate(() => window.INFO))); await (await p.$('canvas')).screenshot({ path: out }); await b.close(); srv.close(); });
