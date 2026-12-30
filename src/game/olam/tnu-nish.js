/* ── tzevet-10 (24.12.2026) ── olam/tnu-nish.js — WHAT A STATION LEAVES BEHIND IT IN THE WORLD, real things in their real places
 * (world157 … world161 left cones for ash and fire, boxes for limbs and loaves, balls for sheep, vessels hanging in the air).
 * Each function fills the wave's group g from the same save; ?tnuot=0 = the old bodies. */
import { mound, flameMesh, lumps, coalLook, panMesh, bowlMesh, tableMesh, charred } from './tnu-props.js';
import { share } from './tnu-ezrach.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { machta29 } from './kelim-olam.js';   // ── kelim29 ──
import { ambientDmut } from '../dmuyot/index.js';

const WOOD = { teena: '#8F887C', egoz: '#6B4A2E', shemen: '#7E6A44' };
const put = (g, o, x, y, z, ry = 0) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; g.add(o); return o; };
/** a log lying along x, its cut ends lighter; hot = how far the fire has taken it */
export function logOf(T, l, r, wood = 'egoz', hot = 0, s = 1) {
  const q = new T.CylinderGeometry(r, r * 0.9, l, 12, 5), P = q.attributes.position; q.rotateZ(Math.PI / 2);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = 1 + 0.07 * Math.sin(x * 3.1 + s * 1.7) + 0.05 * Math.sin(Math.atan2(P.getZ(i), P.getY(i)) * 5 + x + s); P.setXYZ(i, x, P.getY(i) * k + 0.05 * r * Math.sin(x * 1.3 + s), P.getZ(i) * k); }
  q.computeVertexNormals(); const c = new T.Color(WOOD[wood] || wood).lerp(new T.Color('#1E1612'), hot * 0.75);
  const bark = new T.MeshStandardMaterial({ color: c, roughness: 0.95, emissive: '#FF3A00', emissiveIntensity: hot * 0.16 }), end = new T.MeshStandardMaterial({ color: c.clone().lerp(new T.Color('#D9B27A'), 0.55 * (1 - hot)), roughness: 0.9 });
  const m = new T.Mesh(q, [bark, end, end]); m.castShadow = m.receiveShadow = true; m.userData.bark = bark; return m;
}
export const ashHeap = (T, r, h, s = 1) => mound(T, r, h, '#8B9298', s, 0.2);
const hotMat = (T, i = 0.75) => coalLook(new T.MeshStandardMaterial({ color: '#1C1210', roughness: 1, flatShading: true, emissive: '#FF3C08', emissiveIntensity: i }));
export const coals = (T, w, s = 1, n = 30) => new T.Mesh(lumps(T, w, s, n), hotMat(T));
/** a fire of several tongues that do not move together; name = the wave's own flame name, so that its frame() finds it */
export function fire(T, w, h, n = 7, s = 1) {
  const g = new T.Group(); for (let i = 0; i < n; i++) { const a = i * 2.4 + s, d = w * 0.5 * Math.sqrt(i / n), k = 1 - 0.55 * (i / n), f = flameMesh(T, 0.2 * w * (0.6 + 0.4 * k), h * k); f.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); f.userData.ph = i * 1.9; f.userData.k0 = 1; g.add(f); }
  g.name = 'nish-fire'; return g;
}
export function tick(g) { if (!g) return; const t = performance.now() / 1000; for (const o of g.children) if (o.name === 'nish-fire') for (const f of o.children) { const p = f.userData.ph; f.scale.set(1 + 0.08 * Math.sin(t * 7 + p), 1 + 0.2 * Math.sin(t * 9.3 + p * 2) + 0.1 * Math.sin(t * 21 + p), 1); f.rotation.z = 0.08 * Math.sin(t * 5.1 + p); } }
export const loaf = (T, r, s = 1) => { const m = mound(T, r, r * 0.42, '#C8964E', s, 0.1); m.castShadow = true; return m; };
const vessel = (id, h, o = {}) => kliMesh(id, { h, ...o });

/** the laver's base (Ex 30:18 "וכנו נחושת"): it stands on it between the washings and is not a bucket on ropes; y0 the pavement, y1 its bottom */
export function kan(T, g, x, z, y0, y1, r, pit, stone) {
  if (pit) { const w = pit[2] - pit[0] + 0.7, d = pit[3] - pit[1] + 0.1, n = Math.max(3, Math.round(d / 0.62)); for (let i = 0; i < n; i++) { const q = logOf(T, w, 0.17, 'egoz', 0, i + 3); q.scale.set(1, 0.7, 1.7); put(g, q, (pit[0] + pit[2]) / 2, y0 + 0.43, pit[1] + d * (i + 0.5) / n); } y0 += 0.53; }   // (by day the pit it sinks into at night lies under planks)
  const h = y1 - y0; if (!(h > 0.15)) return; if (stone) { put(g, stone(h), x, y0, z); return; }   // ── maavar ── (the good laver has its own copper foot: under it the film's round stone)
  const m = new T.MeshStandardMaterial({ color: '#9A5A2E', metalness: 0.55, roughness: 0.42 });
  const P = [[1.18, 0], [1.2, 0.1], [1.05, 0.16], [0.78, 0.3], [0.62, 0.5], [0.66, 0.66], [0.9, 0.84], [1.06, 0.93], [1.08, 1], [0, 1]].map(([a, b]) => new T.Vector2(a * r, b * h)); const b = new T.Mesh(new T.LatheGeometry(P, 40), m); b.castShadow = b.receiveShadow = true; put(g, b, x, y0, z);
  for (const k of [0.13, 0.52]) { const q = new T.Mesh(new T.TorusGeometry((k < 0.2 ? 1.1 : 0.65) * r, 0.05, 8, 40), m); q.rotation.x = Math.PI / 2; q.position.set(x, y0 + k * h, z); g.add(q); }
}
export function w7(T, g, { ash, pyre, D, P, TOP, FL, U, MAR }) {
  if (ash) put(g, ashHeap(T, 0.95, 0.42, 3), D.place.x, FL, D.place.z);
  if (!pyre) return;
  let n = 0; for (const [L, row] of pyre.entries()) for (const q of row) { const m = logOf(T, MAR.LEN * U, 0.24, q.w, 0.7, ++n); if (L === 0) put(g, m, P.x, TOP + 0.24, P.z + (q.x - MAR.BED / 2) * U, 0.03 * Math.sin(n * 5)); else put(g, m, P.x - (q.x - MAR.BED / 2) * U, TOP + 0.7, P.z, Math.PI / 2 + 0.04 * Math.sin(n * 7)); }
  put(g, coals(T, 3, 4, 46), P.x, TOP + 0.02, P.z); put(g, fire(T, 2.6, 2.3, 9, 1), P.x, TOP + 0.75, P.z);
}
export function w8(T, g, { did, link, S2, TOP, FL }) {
  if (did('tapuach')) put(g, ashHeap(T, 2.7, Math.max(1.2, Math.min(3.2, (link.tapuach || 2) * 0.9)), 5), S2.tapuach.x, TOP, S2.tapuach.z);
  if (did('maaracha2')) { const P = S2.maaracha2; for (let i = 0; i < 3; i++) put(g, logOf(T, 2.4, 0.25, 'teena', 0.6, i + 2), P.x - 0.8 + i * 0.8, TOP + 0.25, P.z, Math.PI / 2 + 0.06 * (i - 1)); put(g, coals(T, 1.7, 8, 24), P.x, TOP + 0.02, P.z); put(g, fire(T, 1.3, 1.3, 6, 2), P.x, TOP + 0.4, P.z); }
  if (did('evarim')) { const E = S2.evarim; for (let i = 0; i < 9; i++) { const z = E.zTop + (E.zFoot - E.zTop) * (0.52 + i * 0.05), y = FL + (TOP - FL) * (E.zFoot - z) / (E.zFoot - E.zTop), m = share(i % 6); m.scale.setScalar(0.95); put(g, m, E.west, y + 0.2, z, i * 1.3); } }
  if (link.etzim) for (let i = 0; i < 9; i++) put(g, logOf(T, 2.6, 0.22, ['teena', 'egoz', 'shemen'][i % 3], 0, i), -24, FL + 0.22 + Math.floor(i / 3) * 0.4, 44 + (i % 3) * 0.46 + (Math.floor(i / 3) % 2) * 0.12, 0.03 * Math.sin(i * 4));
  if (link.tlaim) { const L = S2.tlaim; pen(T, g, L.x + 6, FL, L.z, 3); sheep(T, g, L.x + 6, FL, L.z, 0.7); }
  if (link.kelim) { const K = S2.kelim; put(g, tableMesh(T, 3.4, 1.2, 1.1, true), K.x + 6, FL, K.z); for (let i = 0; i < 4; i++) put(g, vessel(['42-mizrak-v3', '52-kad-shemen-v3'][i % 2], 0.6, { metal: 1 }), K.x + 4.9 + i * 0.75, FL + 1.1, K.z, i); }   // (the four stood inside the altar and its ramp)
}
/** a hurdle pen, s wide */
function pen(T, g, x, y, z, s) { const p = new T.Group(); for (let k = 0; k < 4; k++) { const e = new T.Group(); for (const h of [0.4, 0.8]) put(e, logOf(T, s, 0.05, 'shemen', 0, k + h), 0, h, s / 2); for (const u of [-0.5, 0, 0.5]) { const q = logOf(T, 1.05, 0.07, 'egoz', 0, u + k); q.rotation.z = Math.PI / 2; put(e, q, u * s, 0.52, s / 2); } e.rotation.y = k * Math.PI / 2; p.add(e); } put(g, p, x, y, z); }
export function sheep(T, g, x, y, z, ry) { const q = new T.Group(); put(g, q, x, y, z, ry); try { ambientDmut(q, 'keves', 1.72); } catch (e) { q.add(kliMesh('keves', { h: 1.72 })); } return q; }
export function w9(T, g, { did, link, st, S3, TOP, FL }) {
  if (did('chavitin')) { const C = S3.chavitin; for (let t = 0; t < 2; t++) { const x = C.x + 3 + t * 1.8; put(g, tableMesh(T, 1.7, 1.2, 1, false), x, FL, C.z); for (let i = 0; i < 6; i++) put(g, loaf(T, 0.21, i), x - 0.5 + (i % 3) * 0.48, FL + 1, C.z - 0.24 + Math.floor(i / 3) * 0.48); } }
  if (did('haalaa')) { const P = S3.haalaa.pyre; put(g, coals(T, 4.6, 6, 60), P.x, TOP + 0.4, P.z); for (let i = 0; i < 5; i++) { const m = share(i); m.scale.setScalar(1.15); put(g, m, P.x - 2 + i, TOP + 1, P.z + (i % 2 ? 0.7 : -0.5), i * 1.4); } put(g, fire(T, 3.6, 2.8, 11, 3), P.x, TOP + 0.6, P.z); }
  if (did('nisuch')) { const c = S3.nisuch.cups; const w = new T.Mesh(new T.CircleGeometry(0.33, 28).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#4A0C20', roughness: 0.12 })); put(g, w, c.x, TOP + 0.57, c.z); }
  if (link.nesachim) for (let i = 0; i < 3; i++) put(g, i === 0 ? vessel('42-mizrak-v3', 0.5, {}) : vessel('52-kad-shemen-v3', 0.95, {}), -24 + i * 0.95, FL, 16, i);
  { const A = S3.avtinas, n = Math.min(12, st.stock | 0); if (n) { const b = bowlMesh(T, 0.62, 0.6, '#8A5A3A', 0); put(g, b, A.door.x + 2, FL, A.door.z + 1); put(g, mound(T, 0.5, 0.1 + 0.02 * n, '#8A5A2A', 4, 0.2), A.door.x + 2, FL + 0.18 + 0.025 * n, A.door.z + 1); } }
  if (link.caravan) for (let i = 0; i < 12; i++) put(g, logOf(T, 2.6, 0.22, ['teena', 'egoz', 'shemen'][i % 3], 0, i + 9), -27, FL + 0.22 + Math.floor(i / 4) * 0.4, 44 + (i % 4) * 0.46, 0.03 * Math.sin(i * 3));
}
export function w10(T, g, { did, st, S4, HF, FL }) {   // (the menorah's flames are the House's own: tnu-beit sets the lamps)
  if (did('machta')) { const P = S4.machta.pour; put(g, machta29(1.8) || panMesh(T, 0.48, 0.24, '#C9A23A', 0.75), P.x, FL, P.z); put(g, coals(T, 0.85, 3, 22), P.x, FL + 0.06, P.z); }   // ── kelim29 ── (the gold pan we own)
  // (the shewbread is the House's own, on its table)
  const n = Math.min(10, Object.keys(st.shelf || {}).length), B = S4.benachiya.door; for (let i = 0; i < n; i++) put(g, vessel('52-kad-shemen-v3', 0.62, {}), B.x - 1.2 + (i % 5) * 0.62, FL, B.z + 0.7 + Math.floor(i / 5) * 0.7, i);
}
export function w11(T, g, { did, st, KE, G, ground }) {
  if (did('tzvira')) put(g, coals(T, 0.75, 5, 30), KE.x, KE.y + 0.02, KE.z);
  const n = Math.min(12, st.flock | 0); for (let i = 0; i < n; i++) { const x = G.x + (i % 4) * 2.3 + 0.5 * Math.sin(i * 5), z = G.z + 2 + Math.floor(i / 4) * 2.4 + 0.5 * Math.cos(i * 3); sheep(T, g, x, ground(x, z), z, i * 1.9); }
}
void charred;
