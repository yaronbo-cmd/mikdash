/* ── tzevet-10 (24.12.2026) ── olam/tnu-dir.js — the pens' things (objects 108, 109): a trough hewn hollow with water in it, a heap of hay
 * with straws standing out of it, a cage woven of withies with a domed top. parts of [geometry, colour, options] for pens.js. */
import * as THREE from 'three';
import { lump } from './tnu-even.js';
const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
const bx = (x0, y0, z0, x1, y1, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
export function trough(len, w = 1.4, h = 0.85) {
  const L = len / 2, W = w / 2, t = 0.19, S = '#C2B393', out = [];
  const wall = (g, c = S) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x * (1 - 0.03 * (1 - y / h)), y + 0.02 * Math.sin(x * 3.1 + z), z * (1 - 0.12 * (1 - y / h))); } g.computeVertexNormals(); out.push([g, c, { rough: 0.95 }]); };
  wall(new THREE.BoxGeometry(len, h, t, 14, 2, 1).translate(0, h / 2, -W + t / 2)); wall(new THREE.BoxGeometry(len, h, t, 14, 2, 1).translate(0, h / 2, W - t / 2)); wall(bx(-L, 0, -W + t, -L + t * 1.3, h, W - t)); wall(bx(L - t * 1.3, 0, -W + t, L, h, W - t)); out.push([bx(-L + 0.2, 0.02, -W + 0.18, L - 0.2, 0.12, W - 0.18), '#9C8E74', { rough: 1 }]);
  out.push([bx(-L + t, h - 0.24, -W + t, L - t, h - 0.2, W - t), '#4E7C92', { rough: 0.06, metal: 0.15 }]); return out;
}
export function hay(R, seed) {
  const g = lump(R, 3, 1.1, seed).scale(1.35, 0.55, 1.1), out = [[g.toNonIndexed(), '#CDA64E', { rough: 1, fn: (x, y, z, c) => { c.offsetHSL(0, 0, 0.05 * Math.sin(x * 23 + z * 17) * Math.sin(y * 29)); } }]];
  for (let i = 0; i < 46; i++) { const a = rnd(i + seed * 9) * 6.283, k = Math.sqrt(rnd(i + 200 + seed)) * 1.08, y = R * 0.55 * Math.sqrt(Math.max(0, 1 - k * k)) + 0.02, L = 0.35 + 0.5 * rnd(i + 31), s = new THREE.BoxGeometry(L, 0.022, 0.022); s.rotateZ((rnd(i + 5) - 0.5) * 1.3 * (k > 1 ? 0.1 : 1)); s.rotateY(rnd(i + 6) * 6.283); s.translate(Math.cos(a) * k * R * 1.35, y, Math.sin(a) * k * R * 1.1); out.push([s, ['#E3C26E', '#D9B45C', '#B98F3E'][i % 3], { rough: 1 }]); }
  return out;
}
export function cage(r = 0.55, h = 0.62) {
  const out = [[new THREE.CylinderGeometry(r, r * 0.96, 0.07, 18).translate(0, 0.035, 0), '#A87E45', { rough: 0.95 }]], W = '#B98F52', w = 0.016;
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI, C = new THREE.CatmullRomCurve3([[-r, 0.04], [-r * 1.05, h * 0.5], [-r * 0.82, h * 0.98], [0, h * 1.28], [r * 0.82, h * 0.98], [r * 1.05, h * 0.5], [r, 0.04]].map(([x, y]) => new THREE.Vector3(x * Math.cos(a), y, x * Math.sin(a)))); out.push([new THREE.TubeGeometry(C, 16, w, 4), k % 2 ? W : '#A87E45', { rough: 0.95 }]); }
  for (const [y, q] of [[0.14, 1.03], [0.3, 1.06], [0.46, 1.03], [0.6, 0.84]]) out.push([new THREE.TorusGeometry(r * q, w * 1.2, 4, 22).rotateX(Math.PI / 2).translate(0, y * h / 0.62, 0), '#C49A5C', { rough: 0.95 }]);
  out.push([new THREE.TorusGeometry(0.09, 0.02, 5, 12).translate(0, h * 1.28 + 0.08, 0), '#8C6A43', {}]); return out;
}
