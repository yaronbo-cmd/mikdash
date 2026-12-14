import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const HE = { 'cattle idle':'עמידה','cattle idle01':'עמידה 2','cattle Fwalk':'הליכה','cattle Frun':'ריצה','cattle alert':'דריכות','fawn idle01':'רחרוח', 'Cow-Idle01':'עמידה','Cow-Idle02':'עמידה 2','Cow-Walk':'הליכה','Cow-Run':'ריצה','Cow-Alert':'דריכות','Fawn-Sniff with Head Down':'רחרוח','Cow Idle01':'עמידה','Cow Idle02':'עמידה 2','Cow Walk':'הליכה','Cow Run':'ריצה','Cow Alert':'דריכות','Fawn Sniff with Head Down':'רחרוח', 'Walking':'הליכה','Running':'ריצה','Heavy Hammer Swing':'מכת פטיש','Male Bend Over Pick Up':'הרמה מהרצפה','Female Bend Over Pick Up Inspect':'הרמה מהרצפה','Push and Walk Forward':'דחיפה','Victory Cheer':'שמחה','Back Carry Shoulder':'נשיאה על הגב','Rope Pull Standing':'משיכת חבל','Walk Up Stairs':'עלייה במדרגות','Rope Pull Lean Back':'משיכת חבל','Kneel Both Knees':'כריעה','Full Prostration':'השתחוויה','Idle':'עמידה' };
const LIST = window.LIST;
try { window.createImageBitmap = undefined; } catch (e) {}
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9dcc3);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.6;
scene.add(new THREE.HemisphereLight(0xfff6e5, 0x8a7a60, 2.2));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 4); scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: 0xd8c7a3 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
let mixer, actions = {}, cur, model, H = 1.7, W = 1, spin = false;
const bar = document.getElementById('bar'), title = document.getElementById('title'), load = document.getElementById('load');
function size(){ const s=document.getElementById('stage'); renderer.setSize(s.clientWidth, s.clientHeight); camera.aspect=s.clientWidth/s.clientHeight; camera.updateProjectionMatrix(); }
function setView(back){ const d=Math.max(H,W)*2.6; const s=back?-1:1; camera.position.set(0.6*s*Math.max(H,W)/1.7, H*0.7, d*s); controls.target.set(0,H*0.5,0); controls.update(); }
function show(k){
  const it = LIST.find(x=>x.k===k); title.textContent = it.he; load.style.display='grid'; load.textContent='טוען…';
  [...document.querySelectorAll('#menu button')].forEach(b=>b.classList.toggle('on', b.dataset.k===k));
  const go = () => {
    const bin = Uint8Array.from(atob(window.__M[k]), c=>c.charCodeAt(0)).buffer;
    new GLTFLoader().parse(bin, '', g => {
      if (model) scene.remove(model); bar.innerHTML=''; actions={}; cur=null;
      model = g.scene; scene.add(model);
      const box = new THREE.Box3().setFromObject(model); H = box.max.y-box.min.y; W = Math.max(box.max.x-box.min.x, box.max.z-box.min.z);
      model.position.y -= box.min.y; model.position.x -= (box.max.x+box.min.x)/2; model.position.z -= (box.max.z+box.min.z)/2;
      mixer = new THREE.AnimationMixer(model);
      g.animations.forEach(c => { actions[c.name]=mixer.clipAction(c); const b=document.createElement('button'); b.textContent=HE[c.name.replace(/_/g,' ')]||c.name; b.onclick=()=>play(c.name,b); bar.appendChild(b); });
      spin = g.animations.length===0;
      setView(false);
      const first = g.animations.find(c=>c.name==='Idle') || g.animations.find(c=>c.name==='cattle_idle') || g.animations.find(c=>c.name==='Walking') || g.animations[0];
      if (first) play(first.name, bar.children[g.animations.indexOf(first)]);
      load.style.display='none';
    }, e => { load.textContent='שגיאה: '+e; });
  };
  if (window.__M && window.__M[k]) go(); else { const s=document.createElement('script'); s.src='m/'+k+'.js'; s.onload=go; s.onerror=()=>load.textContent='שגיאה בטעינה'; document.head.appendChild(s); }
}
function play(n,b){ if(cur) cur.fadeOut(0.25); cur=actions[n]; cur.reset().fadeIn(0.25).play(); [...bar.children].forEach(x=>x.classList.toggle('on',x===b)); }
const menu = document.getElementById('menu');
let lastG='';
LIST.forEach(it => { if(it.g!==lastG){ const h=document.createElement('div'); h.className='grp'; h.textContent=it.g; menu.appendChild(h); lastG=it.g; } const b=document.createElement('button'); b.textContent=it.n+'. '+it.he; b.dataset.k=it.k; b.onclick=()=>{ show(it.k); document.body.classList.remove('menuopen'); }; menu.appendChild(b); });
document.getElementById('front').onclick=()=>setView(false);
document.getElementById('back').onclick=()=>setView(true);
document.getElementById('mbtn').onclick=()=>document.body.classList.toggle('menuopen');
const clock = new THREE.Clock();
renderer.setAnimationLoop(()=>{ const dt=clock.getDelta(); mixer&&mixer.update(dt); if(spin&&model) model.rotation.y+=dt*0.5; controls.update(); renderer.render(scene,camera); });
addEventListener('resize', size); size(); show(LIST[0].k);
