/* ── tzevet-10 (24.12.2026) ── olam/tnu-masa.js — WHAT IS IN THEIR HANDS. The people round a station (people.js CAST_B) held out empty arms where the
 * list says 'carry', and blew nothing where it says 'blow'. Here each gets what his station's work needs, in his arms, and the trumpeters
 * (Bamidbar 10:8 "ובני אהרן הכהנים יתקעו בחצוצרות") lift a silver trumpet to the mouth, sound it and lower it, each in his own time.
 *   burden(kind, i) → Object3D | null (its middle on 0,0,0) · blower(A, g, i) → tick(dt)                                       ?or=0 = empty hands */
import * as THREE from 'three';
import { kliMesh } from '../dmuyot/kelim.js';
import { OR } from './tnu-or.js';
import { share } from './tnu-ezrach.js';
const M = {}; const mat = (k, c, r = 0.85, o = {}) => (M[k] = M[k] || new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o }));
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
let END = null;
function logs(i) {   // two or three split logs across the arms (Tamid 2:3)
  if (!END) { const c = document.createElement('canvas'); c.width = c.height = 48; const q = c.getContext('2d'); q.fillStyle = '#CFA06A'; q.fillRect(0, 0, 48, 48); for (let r = 22; r > 2; r -= 3) { q.strokeStyle = r > 19 ? '#5A3A1E' : 'rgba(132,84,42,.8)'; q.lineWidth = r > 19 ? 4 : 1.3; q.beginPath(); q.arc(24, 24, r, 0, 7); q.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; END = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); }
  const g = new THREE.Group(), b = mat('bark', '#7A5230', 0.95); [[-0.13, 0, 0.16], [0.15, 0.01, 0.15], [0.01, 0.24, 0.14]].slice(0, 2 + (i % 2)).forEach(([z, y, r], k) => { const o = add(g, new THREE.CylinderGeometry(r * 0.92, r, 1.75 + 0.2 * Math.sin(i * 3 + k), 14), [b, END, END], 0.05 * Math.sin(k * 5 + i), y, z); o.rotation.z = Math.PI / 2; o.rotation.y = 0.05 * Math.sin(k * 7 + i); }); return g;
}
const crust = () => mat('crust', '#C08A48', 0.8), gold = () => mat('gold', '#D8A93C', 0.36, { metalness: 0.55 });
function tray(i, loaves) {   // loaves on a flat gold tray
  const g = new THREE.Group(); add(g, new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.62, 0.05], [0.66, 0.11], [0.6, 0.09], [0.48, 0.04], [0, 0.03]].map((p) => new THREE.Vector2(...p)), 30), gold());
  for (let k = 0; k < loaves; k++) { const a = k * 2.4 + i, r = loaves === 2 ? 0.27 : 0.17 * Math.sqrt(k), o = add(g, new THREE.SphereGeometry(loaves === 2 ? 0.26 : 0.17, 18, 12).scale(1, 0.5, loaves === 2 ? 1.5 : 1), crust(), loaves === 2 ? (k ? r : -r) : Math.cos(a) * r, 0.1 + (loaves === 2 ? 0.04 : 0.05 * (k % 2)), loaves === 2 ? 0 : Math.sin(a) * r); o.rotation.y = a; } return g;
}
function basket(i) {   // the first fruits: grapes, figs, pomegranates, a sheaf's ears over them (Bikurim 3:3)
  const g = new THREE.Group(); const b = mat('wicker', '#B48748', 0.95); add(g, new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.44, 0.3], [0.47, 0.42], [0.42, 0.42], [0.38, 0.28], [0, 0.06]].map((p) => new THREE.Vector2(...p)), 24), b); for (let k = 0; k < 5; k++) add(g, new THREE.TorusGeometry(0.32 + 0.035 * k, 0.022, 6, 26), b, 0, 0.05 + k * 0.09, 0).rotation.x = Math.PI / 2;
  const F = [mat('grape', '#4A2A5E', 0.4), mat('fig', '#6B4A5A', 0.7), mat('rimon', '#B5352E', 0.5), mat('olive', '#6E7A32', 0.6), mat('date', '#7A4A22', 0.5)]; for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 0.075 * Math.sqrt(k), q = (k + i) % 5; add(g, new THREE.SphereGeometry([0.07, 0.1, 0.13, 0.065, 0.06][q], 12, 9), F[q], Math.cos(a) * r, 0.44 + 0.13 * (1 - r / 0.4), Math.sin(a) * r); }
  for (let k = 0; k < 4; k++) { const l = add(g, new THREE.SphereGeometry(0.14, 10, 6).scale(1, 0.12, 0.6), mat('leaf', '#5E7A38', 0.8), Math.cos(k * 1.6 + i) * 0.42, 0.43, Math.sin(k * 1.6 + i) * 0.42); l.rotation.y = -k * 1.6 - i; } return g;
}
const vessel = (id, h, metal) => { const g = new THREE.Group(), v = kliMesh(id, { h, metal }); v.position.y = -h * 0.42; g.add(v); return g; };
const plank = () => { const g = new THREE.Group(); add(g, new THREE.BoxGeometry(3.2, 0.2, 0.3), mat('plank', '#A5733F', 0.88)); return g; };
export function burden(k, i) {
  if (!OR) return null;
  switch (k) {
    case 'maaracha': case 'maaracha2': case 'etzim': return logs(i);
    case 'evarim': case 'haalaa': case 'musafs': case 'musafrc': return share((i * 3 + 1) % 8);
    case 'mincha': return i % 2 ? share(6) : vessel('52-kad-shemen-v3', 0.85, 0);
    case 'todah': return tray(i, 7); case 'panim': return tray(i, 5); case 'shtei': return tray(i, 2);
    case 'kelim': return i % 2 ? vessel('49-kuz-v3', 0.7, 0.6) : vessel('42-mizrak-v3', 0.52, 0.6);
    case 'sefalim': return vessel('50-tzlochit-v3', 0.95, 0.6);
    case 'bikurim': return basket(i); case 'hakhel': return plank(); default: return null;
  }
}
export function blower(A, g, i) {
  if (!OR) return null;
  const L = 1.75, t = new THREE.Group(), v = kliMesh('58-chatzotzra-v3', { h: L * 1.4 / 8.51 }); v.position.set(L / 2, -L * 0.082, 0); v.rotation.y = Math.PI; t.add(v); g.add(t); g.userData.own7 = true; g.userData.dmutAct = 'idle';   // (0,0,0 = its mouthpiece; the bell away along +x)
  const R = new THREE.Vector3(), Q = new THREE.Vector3(), P = 9 + (i * 1.7) % 3.4; let k = 0;
  g.userData.dmutReach = () => { t.updateWorldMatrix(true, false); return { R: R.set(0.34, -0.05, 0.03).applyMatrix4(t.matrixWorld), L: Q.set(0.78, -0.05, -0.03).applyMatrix4(t.matrixWorld) }; };
  return (dt) => { const u = (A.t + i * 2.9) % P, want = u < 4.6 ? 1 : 0; k += (want - k) * Math.min(1, dt * 4.5); t.position.set(0.02 * (1 - k), 2.35 + 0.63 * k, 0.5 - 0.14 * k); t.rotation.set(0, -Math.PI / 2, -0.75 + 0.93 * k + 0.012 * Math.sin(A.t * 31) * k); };
}
