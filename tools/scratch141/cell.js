import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import URL0 from '/home/user/mikdash/assets/kohen.glb';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(1200, 300); document.body.appendChild(r.domElement);
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
L.load(URL0, (g) => {
  const tex = g.scene.getObjectByProperty('isMesh', true).material.map; const img = tex.image;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#222');
  scene.add(new THREE.HemisphereLight('#fff', '#888', 2.5));
  const cam = new THREE.PerspectiveCamera(30, 4, 0.1, 100); cam.position.set(0, 1.6, 9); cam.lookAt(0, 1.4, 0);
  const cell = +(location.hash.slice(1) || 0);
  for (let k = 0; k < 8; k++) {
    const idx = cell * 8 + k; if (idx >= 32) break;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const cx = (idx % 8) * 32, cy = Math.floor(idx / 8) * 32; x.fillStyle = '#ff00ff'; x.fillRect(cx, cy, 32, 32);
    const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = tex.colorSpace;
    const m = SU.clone(g.scene); m.traverse((n) => { if (n.isMesh) { n.material = n.material.clone(); n.material.map = t; } });
    m.position.x = (k - 3.5) * 1.5; m.rotation.y = 0.0; scene.add(m);
  }
  r.render(scene, cam); window.done = 1;
});
