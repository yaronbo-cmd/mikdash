import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const HE = { 'Walking':'הליכה','Running':'ריצה','Heavy Hammer Swing':'מכת פטיש','Male Bend Over Pick Up':'הרמה מהרצפה','Carry Heavy Object Walk':'נשיאת משא','Push and Walk Forward':'דחיפה','Pull Radish':'משיכה','Climb Stairs':'עלייה במדרגות','Victory Cheer':'שמחה','Back Carry Shoulder':'נשיאה על הגב','Rope Pull Standing':'משיכת חבל','Walk Up Stairs':'עלייה במדרגות' };
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9dcc3);
scene.add(new THREE.HemisphereLight(0xfff6e5, 0x8a7a60, 2.2));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 6, 4); scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: 0xd8c7a3 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.05, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
let mixer, actions = {}, cur, model, H = 1.7;
const bar = document.getElementById('bar');
function setView(back) {
  const d = H * 2.6; const s = back ? -1 : 1;
  camera.position.set(0.6 * s, H * 0.7, d * s); controls.target.set(0, H * 0.5, 0); controls.update();
}
const _bin=Uint8Array.from(atob(window.MODEL_B64),c=>c.charCodeAt(0)).buffer;
new GLTFLoader().parse(_bin, '', g => {
  model = g.scene; scene.add(model);
  const box = new THREE.Box3().setFromObject(model); H = box.max.y - box.min.y;
  model.position.y -= box.min.y;
  mixer = new THREE.AnimationMixer(model);
  g.animations.forEach(c => {
    actions[c.name] = mixer.clipAction(c);
    const b = document.createElement('button');
    b.textContent = HE[c.name.replace(/_/g,' ')] || c.name; b.onclick = () => play(c.name, b); bar.appendChild(b);
  });
  setView(false);
  const first = g.animations.find(c => c.name === 'Walking') || g.animations[0];
  if (first) play(first.name, bar.children[g.animations.indexOf(first)]);
  document.getElementById('load').remove();
}, e => { document.getElementById('load').textContent = 'שגיאה: ' + e; });
function play(n, b) {
  if (cur) cur.fadeOut(0.25);
  cur = actions[n]; cur.reset().fadeIn(0.25).play();
  [...bar.children].forEach(x => x.classList.toggle('on', x === b));
}
document.getElementById('front').onclick = () => setView(false);
document.getElementById('back').onclick = () => setView(true);
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => { const dt = clock.getDelta(); mixer && mixer.update(dt); controls.update(); renderer.render(scene, camera); });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
