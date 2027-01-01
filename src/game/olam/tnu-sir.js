/* ── tzevet-10 (24.12.2026) ── olam/tnu-sir.js — vessels of the builders (objects 83, 90): a heap of whole field stones, a tub of wet lime
 * with its paddle, a thick pot of pitch over its embers (they were three cones like party hats), and the links of a chain. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lump } from './tnu-even.js';
const rnd = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
const M = {}; const mat = (k, c, o) => M[k] || (M[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o }));
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
/** a pot of thick iron: its fill shining, a drip over the lip, a ring at each side; r = its belly */
export function pot(r, fill, rough = 0.18) {
  const g = new THREE.Group(), pts = [[0, 0], [0.55, 0.03], [0.86, 0.25], [1, 0.62], [0.93, 1.0], [0.8, 1.16], [0.92, 1.24], [0.95, 1.32], [0.8, 1.32], [0.74, 1.18], [0.74, 1.04]].map(([a, b]) => new THREE.Vector2(a * r, b * r));
  add(g, new THREE.LatheGeometry(pts, 28), mat('iron', '#35302C', { roughness: 0.62, metalness: 0.35, side: THREE.DoubleSide }));
  const f = mat('fill' + fill, fill, { roughness: rough }), top = new THREE.CircleGeometry(0.8 * r, 28); top.rotateX(-Math.PI / 2); add(g, top, f, 0, 1.12 * r, 0);
  for (const [a, l] of [[0.6, 0.5], [0.95, 0.28], [3.6, 0.36]]) { const d = add(g, new THREE.CapsuleGeometry(0.055 * r, l * r, 3, 8), f, Math.cos(a) * 0.95 * r, (1.27 - l / 2) * r, Math.sin(a) * 0.95 * r); d.scale.set(1, 1, 1.3); }
  for (const s of [-1, 1]) { const h = add(g, new THREE.TorusGeometry(0.2 * r, 0.05 * r, 7, 16), M.iron, s * 1.06 * r, 0.92 * r, 0); h.rotation.y = 0.3 * s; }
  return g;
}
export function tub(r, fill = '#EEEAE0') {
  const g = new THREE.Group(), w = mat('stave', '#8E6A42'), n = 16, h = 0.85 * r; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = add(g, new THREE.BoxGeometry(0.4 * r, h, 0.09 * r), w, Math.cos(a) * r, h / 2, Math.sin(a) * r); q.rotation.y = Math.PI / 2 - a; q.scale.y = 0.96 + 0.07 * rnd(i); }
  for (const y of [0.22, 0.68]) { const b = add(g, new THREE.TorusGeometry(1.05 * r, 0.03 * r, 6, 32), mat('band', '#6A4C2C'), 0, y * r, 0); b.rotation.x = Math.PI / 2; }
  const S = new THREE.CircleGeometry(0.98 * r, 36, 0); const top = new THREE.RingGeometry(0.001, 0.98 * r, 32, 6); top.rotateX(-Math.PI / 2); S.dispose(); const P = top.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.05 * r * Math.sin(P.getX(i) / r * 5 + P.getZ(i) / r * 3) * Math.cos(P.getZ(i) / r * 4)); top.computeVertexNormals(); add(g, top, mat('lime', fill, { roughness: 0.35 }), 0, 0.7 * r, 0);
  const pd = add(g, new THREE.CylinderGeometry(0.05 * r, 0.06 * r, 2.1 * r, 8), w, 0.3 * r, 1.45 * r, 0.1 * r); pd.rotation.z = -0.42; return g;
}
export function heap(n, r, m, seed = 0) {
  const g = new THREE.Group(), G = [1, 2, 3].map((k) => lump(1, 2, 1.1, k + seed));
  for (let i = 0; i < n; i++) { const u = i / n, lay = u < 0.58 ? 0 : u < 0.88 ? 1 : 2, a = rnd(i + seed) * 6.283, d = Math.sqrt(rnd(i + 40 + seed)) * r * [1, 0.62, 0.25][lay], s = r * (0.2 + 0.1 * rnd(i + 80)); const q = add(g, G[i % 3], m, Math.cos(a) * d, s * 0.72 + lay * r * 0.3, Math.sin(a) * d); q.scale.set(s * 1.15, s * 0.8, s); q.rotation.set(rnd(i + 1), rnd(i + 2) * 6, 0); }
  return g;
}
/** the three heaps by the altar: whole field stones, lime, pitch (Middot 3:4: the stones of Beit Kerem; Zevachim 54a) */
export function sirim(X, D, at, F, Mt) {
  at.forEach(([x, z], i) => {
    const g = i === 0 ? heap(24, 1.5, Mt.y10field, 4) : i === 1 ? tub(1.15) : new THREE.Group(); g.position.set(x, F, z); g.name = 'h133-mat'; D.add(g); if (i !== 2) return;
    const p = pot(0.78, '#1B1613'); p.position.y = 0.42; g.add(p); const e = new THREE.MeshStandardMaterial({ color: '#2A1712', emissive: '#FF5312', emissiveIntensity: 1.1, roughness: 1 }), c = heap(16, 0.8, e, 9); c.scale.y = 0.6; g.add(c);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; add(g, lump(0.34, 2, 1, k), Mt.y10field, Math.cos(a) * 0.72, 0.24, Math.sin(a) * 0.72); }
  });
}
/** a link: long, of a round bar */
export function link(r = 0.1, t = 0.03, k = 1.5) { const g = new THREE.TorusGeometry(r, t, 8, 20); g.scale(1, k, 1); return g; }
/** one turn of a chain round a drum (its axis z): link after link, every other one on its side */
export function coil(R, r = 0.05) {
  const n = 2 * Math.round(Math.PI * R / (r * 2.15)), L = new THREE.TorusGeometry(r, r * 0.3, 5, 10), P = []; L.scale(1, 1.5, 1);
  for (let i = 0; i < n; i++) { const g = L.clone(); if (i % 2) g.rotateY(Math.PI / 2); g.translate(R, 0, 0); g.rotateZ(i / n * 6.28318); P.push(g); } const m = mergeGeometries(P); P.forEach((g) => g.dispose()); L.dispose(); return m;
}
