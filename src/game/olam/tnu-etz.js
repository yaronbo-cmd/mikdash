/* ── tzevet-10 (24.12.2026) ── olam/tnu-etz.js — TREES THAT ARE TREES FROM AFAR (objects 61, 65, 93 of the list: 2,300 green glass balls, 230 cones
 * without a trunk, bushes of one sharp lump). The same places, sizes and colours, the same one draw call each; only the body changes: a crown of
 * leafy sprays set round the trunk, lit as one round crown, open between its boughs. ?or=0 = as before (tnu-or.js). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const seq = (s) => { let r = s; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
/** a spray of leaves as a mask: twigs from the middle, narrow leaves along them */
function mask(seed, long, n, f = 1, tone = false) {   // (tone: the same leaves, each in its own shade, a dark edge between them)
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = seq(seed); g.fillStyle = tone ? '#a8a8a8' : '#000'; g.fillRect(0, 0, 128, 128); g.strokeStyle = g.fillStyle = '#fff'; if (tone) { g.strokeStyle = 'rgba(30,30,20,.4)'; g.lineWidth = 1.2; }
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 50, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, L = (long ? 13 : 9) + r() * 7, w = (long ? 2.6 : 4) + r() * 1.8, b = long ? -1.57 + (r() - 0.5) * 0.9 : a + (r() - 0.5) * 1.6;
    g.save(); g.translate(x, y); g.rotate(b); g.beginPath(); g.ellipse(0, 0, L * f, w * f, 0, 0, 7); if (tone) { const q = 205 + ((i * 53) % 51); g.fillStyle = `rgb(${q},${q},${Math.round(q * 0.94)})`; } g.fill(); if (tone) g.stroke(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (tone) t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** cards set round a middle: L = [x, y, z, size, tallness]; the light falls on them as on one round body */
function cards(L, r, cy, flat) {
  const G = [], v = new THREE.Vector3();
  for (const [x, y, z, s, t] of L) {
    const g = new THREE.PlaneGeometry(s, s * t), n = flat ? 0 : (r() - 0.5) * 1.5; g.rotateX(n); g.rotateY(Math.atan2(x, z) + (r() - 0.5) * 1.3); g.translate(x, y, z);
    const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { v.set(P.getX(i), (P.getY(i) - cy) * 0.9 + 0.25, P.getZ(i)); const d = v.length(); v.normalize(); N.setXYZ(i, v.x, Math.max(-0.1, v.y * 0.8 + 0.25), v.z); const k = Math.min(1.12, 0.5 + 0.42 * d + 0.24 * v.y) * (0.92 + r() * 0.14); C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.push(g);
  }
  return mergeGeometries(G);
}
/** an olive's crown in the place of the ball of radius 1 */
export function crownGeo() { const r = seq(77), L = []; for (let i = 0; i < 15; i++) { const y = 1 - 2 * (i + 0.5) / 15, q = Math.sqrt(1 - y * y), a = i * 2.4; L.push([Math.cos(a) * q * 0.62, y * 0.58, Math.sin(a) * q * 0.62, 1.02 + r() * 0.35, 0.85]); } L.push([0.05, 0.1, 0, 1.3, 0.9], [0, 0, 0.05, 1.3, 0.9]); return cards(L, r, 0); }
/** a low bush in the place of the lump of radius 1 */
export function bushGeo() {   // (seen from above it was a ring of four big paper leaves: now a dome of small twigs, closed on top)
  const r = seq(31), G = [], v = new THREE.Vector3(), e = new THREE.Euler(), m = new THREE.Matrix4();
  const put = (x, y, z, s, tilt, yaw) => { const g = new THREE.PlaneGeometry(s, s); e.set(tilt, yaw, 0, 'YXZ'); m.makeRotationFromEuler(e); g.applyMatrix4(m); g.translate(x, y, z); const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(12); for (let i = 0; i < 4; i++) { v.set(P.getX(i), P.getY(i) + 0.55, P.getZ(i)); const d = v.length(); v.normalize(); N.setXYZ(i, v.x, Math.max(-0.1, v.y * 0.8 + 0.25), v.z); const k = Math.min(1.15, 0.38 + 0.4 * d + 0.3 * v.y) * (0.88 + r() * 0.24); C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = k; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.push(g); };
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + r() * 0.5; put(Math.cos(a) * 0.52, 0.02 + r() * 0.16, Math.sin(a) * 0.52, 1.05 + r() * 0.3, -0.5 - r() * 0.35, Math.atan2(Math.cos(a), Math.sin(a))); }
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; put(Math.cos(a) * 0.27, 0.42 + r() * 0.14, Math.sin(a) * 0.27, 0.95 + r() * 0.25, -1.05 - r() * 0.3, Math.atan2(Math.cos(a), Math.sin(a))); }
  put(0, 0.2, 0, 1.3, 0, 0.3); put(0, 0.2, 0, 1.3, 0, 1.87); return mergeGeometries(G);
}
/** a cypress, 1.7 at its widest, 1 to 13 high */
export function cypressGeo() { const r = seq(53), L = []; for (let k = 0; k < 8; k++) { const t = k / 7, y = 2.6 + t * 9.4, w = 1.35 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.8 * (1 - t) * 0.92)) + 0.25; for (let i = 0; i < 3; i++) { const a = i * 2.094 + k * 0.9; L.push([Math.cos(a) * w * 0.42, y + (i - 1) * 0.35, Math.sin(a) * w * 0.42, w * 1.75, 1.5]); } } return cards(L, r, 6.5, true); }
export function trunkGeo() { const g = new THREE.CylinderGeometry(0.28, 0.66, 3.4, 7, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 1.7; P.setXYZ(i, P.getX(i) * (1 + 0.18 * Math.sin(i * 2.1)) + 0.22 * Math.sin(y * 2.2), P.getY(i), P.getZ(i) * (1 + 0.18 * Math.cos(i * 1.7)) + 0.16 * Math.cos(y * 2.6)); } g.translate(0, 1.7, 0); g.computeVertexNormals(); return g; }
export function leafMat(kind) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide, map: kind === 'bush' ? mask(21, false, 210, 0.52, true) : (kind === 'cypress' ? mask(5, true, 190, 0.72, true) : mask(9, false, 200, 0.6, true)), alphaMap: kind === 'bush' ? mask(21, false, 210, 0.52) : (kind === 'cypress' ? mask(5, true, 190, 0.72) : mask(9, false, 200, 0.6)), alphaTest: 0.42, vertexColors: true }); m.userData.or = false; m.color.setScalar(1.75);   // (the shaded leaves and the gaps between them take that much off the tree's colour)
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; m.customProgramCacheKey = () => 'etz10'; return m;
}
/* ── the great lamps of the women's court (object 38: a yellow pipe with four cones): a turned golden pillar — foot, drum, knops, calyx — its four arms
 * bowed like boughs, open bowls at their heads. y runs from 0 to h (the bowls' rim). [Sukkah 5:2; the pillar's turning: המחשה] */
const lathe10 = (P, n = 20) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n);
export function lampPillar(h, r = 0.62) {
  const P = [[0, 0], [2.3, 0], [2.35, 0.35], [2.05, 0.55], [1.95, 1.0], [1.45, 1.35], [1.3, 2.1], [1.62, 2.45], [1.62, 2.75], [1.05, 3.1], [0.95, 3.6]], n = 5, y0 = 4.2, y1 = h - 3.4;
  for (let k = 0; k <= n; k++) { const y = y0 + (y1 - y0) * k / n, q = r * (1.12 - 0.3 * k / n); P.push([q, y - 0.75], [q * 1.55, y - 0.5], [q * 1.28, y - 0.32], [q * 2.05, y], [q * 1.28, y + 0.32], [q * 1.55, y + 0.5], [q * 0.98, y + 0.8]); if (k < n) P.push([q * 0.86, y + (y1 - y0) / n * 0.5]); }
  P.push([0.55, h - 2.5], [0.7, h - 2.2], [1.15, h - 1.5], [1.35, h - 1.1], [1.2, h - 1.05], [0.5, h - 1.5], [0, h - 1.5]); return lathe10(P, 22);
}
export function lampArm(dx, dz, h) { const L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, c = new THREE.CatmullRomCurve3([[0.3, -4.2], [L * 0.45, -3.9], [L * 0.86, -2.7], [L, -0.75]].map(([d, y]) => new THREE.Vector3(ux * d, h + y, uz * d))); return new THREE.TubeGeometry(c, 14, 0.2, 8); }
export const lampBowl = () => lathe10([[0, -0.75], [0.3, -0.72], [0.34, -0.62], [0.66, -0.46], [0.92, -0.16], [1.0, 0], [0.92, 0], [0.8, -0.18], [0.5, -0.38], [0, -0.42]], 20);
