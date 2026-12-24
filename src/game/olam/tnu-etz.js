/* ── tzevet-10 (24.12.2026) ── olam/tnu-etz.js — TREES THAT ARE TREES FROM AFAR (objects 61, 65, 93 of the list: 2,300 green glass balls, 230 cones
 * without a trunk, bushes of one sharp lump). The same places, sizes and colours, the same one draw call each; only the body changes: a crown of
 * leafy sprays set round the trunk, lit as one round crown, open between its boughs. ?or=0 = as before (tnu-or.js). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const seq = (s) => { let r = s; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
/** a spray of leaves as a mask: twigs from the middle, narrow leaves along them */
function mask(seed, long, n) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = seq(seed); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.strokeStyle = g.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 50, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, L = (long ? 13 : 9) + r() * 7, w = (long ? 2.6 : 4) + r() * 1.8, b = long ? -1.57 + (r() - 0.5) * 0.9 : a + (r() - 0.5) * 1.6;
    g.save(); g.translate(x, y); g.rotate(b); g.beginPath(); g.ellipse(0, 0, L, w, 0, 0, 7); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
/** cards set round a middle: L = [x, y, z, size, tallness]; the light falls on them as on one round body */
function cards(L, r, cy, flat) {
  const G = [], v = new THREE.Vector3();
  for (const [x, y, z, s, t] of L) {
    const g = new THREE.PlaneGeometry(s, s * t), n = flat ? 0 : (r() - 0.5) * 1.5; g.rotateX(n); g.rotateY(Math.atan2(x, z) + (r() - 0.5) * 1.3); g.translate(x, y, z);
    const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { v.set(P.getX(i), (P.getY(i) - cy) * 0.9 + 0.25, P.getZ(i)); const d = v.length(); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); const k = Math.min(1.12, 0.5 + 0.42 * d + 0.24 * v.y) * (0.92 + r() * 0.14); C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.push(g);
  }
  return mergeGeometries(G);
}
/** an olive's crown in the place of the ball of radius 1 */
export function crownGeo() { const r = seq(77), L = []; for (let i = 0; i < 15; i++) { const y = 1 - 2 * (i + 0.5) / 15, q = Math.sqrt(1 - y * y), a = i * 2.4; L.push([Math.cos(a) * q * 0.62, y * 0.58, Math.sin(a) * q * 0.62, 1.02 + r() * 0.35, 0.85]); } L.push([0.05, 0.1, 0, 1.3, 0.9], [0, 0, 0.05, 1.3, 0.9]); return cards(L, r, 0); }
/** a low bush in the place of the lump of radius 1 */
export function bushGeo() { const r = seq(31), L = []; for (let i = 0; i < 7; i++) { const a = i * 2.4; L.push([Math.cos(a) * 0.5, -0.1 + (i % 3) * 0.28, Math.sin(a) * 0.5, 1.1 + r() * 0.3, 0.9]); } return cards(L, r, -0.3); }
/** a cypress, 1.7 at its widest, 1 to 13 high */
export function cypressGeo() { const r = seq(53), L = []; for (let k = 0; k < 8; k++) { const t = k / 7, y = 2.6 + t * 9.4, w = 1.35 * Math.sin(Math.PI * Math.min(1, 0.22 + 0.8 * (1 - t) * 0.92)) + 0.25; for (let i = 0; i < 3; i++) { const a = i * 2.094 + k * 0.9; L.push([Math.cos(a) * w * 0.42, y + (i - 1) * 0.35, Math.sin(a) * w * 0.42, w * 1.75, 1.5]); } } return cards(L, r, 6.5, true); }
export function trunkGeo() { const g = new THREE.CylinderGeometry(0.28, 0.66, 3.4, 7, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 1.7; P.setXYZ(i, P.getX(i) * (1 + 0.18 * Math.sin(i * 2.1)) + 0.22 * Math.sin(y * 2.2), P.getY(i), P.getZ(i) * (1 + 0.18 * Math.cos(i * 1.7)) + 0.16 * Math.cos(y * 2.6)); } g.translate(0, 1.7, 0); g.computeVertexNormals(); return g; }
export function leafMat(kind) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, side: THREE.DoubleSide, alphaMap: mask(kind === 'cypress' ? 5 : 9, kind === 'cypress', kind === 'cypress' ? 130 : 105), alphaTest: 0.42, vertexColors: true }); m.userData.or = false;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; m.customProgramCacheKey = () => 'etz10'; return m;
}
