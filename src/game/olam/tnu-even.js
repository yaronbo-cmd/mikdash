/* ── tzevet-10 (24.12.2026) ── olam/tnu-even.js — a stone or a heap of earth that is a lump, not a die of twenty faces (objects 17, 18):
 * a sphere pushed in and out by a few slow waves, smooth, one shape for every instance (each is turned and coloured by its caller). */
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OR } from './tnu-or.js';
/** r = its middling radius, d = detail (2: 180 faces, 3: 320), k = how uneven, flat = the old body behind ?or=0 */
export function lump(r, d = 2, k = 1, seed = 0) {
  if (!OR) return new THREE.IcosahedronGeometry(r, 0);
  const g = new THREE.IcosahedronGeometry(1, d), P = g.attributes.position, v = new THREE.Vector3(), s = seed;
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const { x, y, z } = v; v.multiplyScalar(r * (1 + k * (0.075 * Math.sin(x * 3.6 + y * 2.3 + s) + 0.07 * Math.sin(z * 4.4 - x * 1.9 + 1 + s * 2) + 0.045 * Math.sin(y * 6.3 + z * 4.9 + 2 + s) + 0.022 * Math.sin(x * 12 + z * 9) * Math.sin(y * 10)))); P.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = mergeVertices(g, 1e-4), Q = m.attributes.position, uv = new Float32Array(Q.count * 2);
  for (let i = 0; i < Q.count; i++) { uv[i * 2] = Math.atan2(Q.getZ(i), Q.getX(i)) / 6.283; uv[i * 2 + 1] = Q.getY(i) / r * 0.5 + 0.5; } m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.computeVertexNormals(); return m;
}
/** a felled log lying along x, middle at 0: rough bark in long ridges, a little crooked, a stub of a branch at times; caps = its sawn ends, apart (they are pale with rings pressed in) */
export function logGeo(len, r, seed = 0, n = 15, m = 7) {
  const g = new THREE.CylinderGeometry(r, r * 1.07, len, n, m, true), P = g.attributes.position, R = (i) => { const v = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return v - Math.floor(v); }, w = r * 0.22;
  const at = (x, y, z) => { const a = Math.atan2(z, x), k = 1 + 0.055 * Math.sin(a * 5 + seed + y * 0.7) + 0.05 * Math.sin(a * 7 - y * 0.9 + seed * 2) + 0.035 * Math.sin(y * 3.1 + a * 2), bx = w * Math.sin(y / len * 3.1 + R(1) * 6), bz = w * Math.sin(y / len * 4.2 + R(2) * 6); return [x * k + bx, y, z * k + bz]; };
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...at(P.getX(i), P.getY(i), P.getZ(i))); g.rotateZ(Math.PI / 2); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= m; j++) { const a = j * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }   // (no seam along the bark)
  const caps = []; for (const s of [-1, 1]) { const q = [], U = [], K = [], y = s * len / 2; q.push(...at(0, y, 0)); U.push(0.5, 0.5); const rr = s > 0 ? r : r * 1.07, ks = [0.25, 0.5, 0.74, 0.92, 1]; ks.forEach((k, a) => { for (let i = 0; i < n; i++) { const t = i / n * 6.2832, v = at(Math.sin(t) * rr, y, Math.cos(t) * rr), c = at(0, y, 0); q.push(c[0] + (v[0] - c[0]) * k, y + s * (a % 2 ? 0 : 0.012 * (k < 1 ? 1 : 0)), c[2] + (v[2] - c[2]) * k); U.push(0.5 + Math.sin(t) * k / 2, 0.5 + Math.cos(t) * k / 2); } }); for (let i = 0; i < n; i++) { const b = (i + 1) % n; K.push(...(s > 0 ? [0, 1 + i, 1 + b] : [0, 1 + b, 1 + i])); for (let a = 0; a < ks.length - 1; a++) { const o = 1 + a * n, p = o + n; K.push(...(s > 0 ? [o + i, p + i, o + b, o + b, p + i, p + b] : [o + i, o + b, p + i, o + b, p + b, p + i])); } }
    const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); c.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); c.setIndex(K); c.rotateZ(Math.PI / 2); c.computeVertexNormals(); c.userData.uv10 = true; caps.push(c); }
  return { body: g, caps };
}
let ENDM = null; const BARKM = {};
/** a whole log as one mesh along x: bark by its colour, ringed sawn ends */
export function logMesh10(len, r, color, seed = 0) {
  const q = logGeo(len, r, seed, 16, 6), g = mergeGeometries([q.body, ...q.caps], true), E = ENDS[color] || (ENDS[color] = Object.assign(endMat().clone(), { color: new THREE.Color('#ffffff').lerp(new THREE.Color(color), 0.25) }));
  const m = new THREE.Mesh(g, [BARKM[color] || (BARKM[color] = new THREE.MeshStandardMaterial({ color, map: barkTex(), roughness: 0.96 })), E, E]); m.castShadow = m.receiveShadow = true; return m;
}
const ENDS = {}; let BT = null;
/** long broken ridges along the log (u runs round it, v along it) */
export function barkTex() {
  if (BT) return BT; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = (i) => { const v = Math.sin(i * 37.7 + 1.9) * 43758.5; return v - Math.floor(v); }; g.fillStyle = '#DCDCDC'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const x = R(i) * S, y = R(i + 0.3) * S, l = 14 + 46 * R(i + 0.6), w = 2 + 5 * R(i + 0.8); for (const [dx, col] of [[0, `rgba(40,34,30,${0.3 + 0.35 * R(i + 5)})`], [-w * 0.8, `rgba(255,255,255,${0.2 + 0.25 * R(i + 6)})`]]) { g.strokeStyle = col; g.lineWidth = dx ? w * 0.6 : w * 0.7; for (const oy of [0, -S]) { g.beginPath(); g.moveTo(x + dx, y + oy); g.quadraticCurveTo(x + dx + 5 * (R(i + 2) - 0.5), y + l / 2 + oy, x + dx + 4 * (R(i + 3) - 0.5), y + l + oy); g.stroke(); } } }
  BT = new THREE.CanvasTexture(c); BT.wrapS = BT.wrapT = THREE.RepeatWrapping; BT.repeat.set(2, 1); BT.colorSpace = THREE.SRGBColorSpace; BT.anisotropy = 4; return BT;
}
/** the sawn end of a beam, w × d, facing up at 0: rings round a heart off the middle, cracks from the heart, the saw's faint marks */
export function woodEnd(w, d = w) { const q = new THREE.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); const m = new THREE.Mesh(q, endMat()); m.receiveShadow = true; return m; }
export function endMat() {
  if (!ENDM) {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); }, X = S * 0.42, Y = S * 0.56;
    g.fillStyle = '#B98552'; g.fillRect(0, 0, S, S); for (let k = 54; k > 0; k--) { const r = k * 8.4 + 3 * R(k); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, q = r * (1 + 0.035 * Math.sin(a * 3 + k * 0.04) + 0.02 * Math.sin(a * 7 + k * 0.1)); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.fillStyle = ['#C08C58', '#B57F4C', '#C79563', '#AD7846'][Math.floor(R(k + 7) * 4)]; g.fill(); g.strokeStyle = `rgba(96,56,24,${0.3 + 0.35 * R(k + 3)})`; g.lineWidth = 1 + 1.8 * R(k + 5); g.stroke(); }
    for (let i = 0; i < 9; i++) { let a = i * 0.7 + R(i), x = X, y = Y; const n = 6 + 16 * R(i + 2) | 0; g.lineWidth = 2.6 - 1.4 * R(i + 4); g.strokeStyle = 'rgba(52,28,10,.7)'; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < n; j++) { x += Math.cos(a) * 14; y += Math.sin(a) * 14; a += (R(i * 9 + j) - 0.5) * 0.24; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? 'rgba(255,226,180,.12)' : 'rgba(70,40,14,.1)'; g.lineWidth = 1 + 2 * R(i); const y = R(i + 0.5) * S; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + 26 * (R(i + 3) - 0.5)); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ENDM = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); ENDM.userData.or = false;
  }
  return ENDM;
}
