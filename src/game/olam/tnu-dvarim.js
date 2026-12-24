/* ── tzevet-10 (24.12.2026) ── olam/tnu-dvarim.js — WHAT THE PEOPLE OF THE WORLD WORK WITH. The tables of people.js give every group its things
 * (a pail, a jar, a stack of boards, a sledge with its stone…), and hamon.js laid each one as a plain coloured block "for now": some 230 blocks
 * all over the Mount and the city (two red ones by the Nazirites' pot). Here is one body for each kind, in its own colours, one instanced mesh
 * a kind. Each is built in amot and then fitted to a box of 1, so the caller goes on giving place, turn, width, height and depth as before. */
import * as THREE from 'three';
import { lump, logGeo } from './tnu-even.js';
const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };
const WOOD = '#9A6B3C', WOOD2 = '#7E5530', STONE = '#D2C3A0', CLAY = '#B4663C', BRONZE = '#B4812F', ROPE = '#B99A62', DARK = '#33241A';
/** gathers parts of one thing: position, normal, colour, and a uv laid by the face it looks to */
function bag() {
  const P = [], N = [], C = [], U = [], c = new THREE.Color(), q = new THREE.Color();
  const add = (g, col, j = 0.05) => {
    const G = g.index ? g.toNonIndexed() : g; if (!G.attributes.normal) G.computeVertexNormals(); const p = G.attributes.position, n = G.attributes.normal; c.set(col); const t = 1 + (rnd(P.length * 0.01 + 3) - 0.5) * 2 * j;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = n.getX(i), b = n.getY(i), d = n.getZ(i); P.push(x, y, z); N.push(a, b, d);
      const k = t * (1 + j * 0.8 * Math.sin(x * 5.1 + z * 3.7) * Math.sin(y * 6.3 + x)); q.copy(c).multiplyScalar(k); C.push(q.r, q.g, q.b);
      const A = Math.abs(a), B = Math.abs(b), D = Math.abs(d); if (B >= A && B >= D) U.push(x * 0.5, z * 0.5); else if (A >= D) U.push(z * 0.5, y * 0.5); else U.push(x * 0.5, y * 0.5); }
    return api; };
  const api = { add,
    box: (w, h, d, x, y, z, col, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return add(g.translate(x, y, z), col); },
    /** a hewn thing: a block with softened edges and an uneven face */
    hewn: (w, h, d, x, y, z, col, k = 0.05, ry = 0, s = 0) => { const n = (v) => Math.max(4, Math.min(10, Math.round(v * 4))), g = new THREE.BoxGeometry(w, h, d, n(w), n(h), n(d)), p = g.attributes.position, r = Math.min(w, h, d) * 0.075, v = new THREE.Vector3(), b = new THREE.Vector3();
      const row = (q, S) => { const m = n(S), a = S / 2 - S / m; return Math.abs(Math.abs(q) - a) < 1e-4 ? Math.sign(q) * (S / 2 - r) : q; };   // (the row beside each edge moves out to it, so the face stays flat and only the edge is worn)
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.set(row(v.x, w), row(v.y, h), row(v.z, d)); b.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(b); if (v.length() > r) v.setLength(r); const e = k * (Math.sin(b.x * 4.1 + s + b.y * 2.7) * Math.sin(b.z * 3.9 + s * 2) + 0.6 * Math.sin(b.x * 9 + b.z * 7 + b.y * 8 + s)); v.addScaledVector(v.clone().normalize(), e); v.add(b); p.setXYZ(i, v.x, v.y, v.z); }
      smooth(g); if (ry) g.rotateY(ry); return add(g.translate(x, y, z), col); },
    cyl: (r1, r2, h, x, y, z, col, n = 14, open = false) => add(new THREE.CylinderGeometry(r1, r2, h, n, 1, open).translate(x, y, z), col),
    turn: (pts, x, y, z, col, n = 22) => add(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n).translate(x, y, z), col),
    ring: (R, r, x, y, z, col, upright = false, arc = 6.2832, ry = 0) => { const g = new THREE.TorusGeometry(R, r, 7, 22, arc); if (!upright) g.rotateX(Math.PI / 2); if (ry) g.rotateY(ry); return add(g.translate(x, y, z), col); },
    lump: (r, x, y, z, col, sx = 1, sy = 1, sz = 1, s = 0) => add(lump(r, 2, 1, s).scale(sx, sy, sz).translate(x, y, z), col, 0.08),
    log: (len, r, x, y, z, col, ry = 0, s = 0) => { const q = logGeo(len, r, s, 11, 4); for (const [g, k] of [[q.body, col], ...q.caps.map((e) => [e, '#D0A56C'])]) { if (ry) g.rotateY(ry); add(g.translate(x, y, z), k); } return api; },
    rope: (a, b, r, sag, col = ROPE) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = A.clone().lerp(B, 0.5); m.y -= sag; return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, A.clone().lerp(m, 0.5).setY((A.y + m.y) / 2 - sag * 0.15), m, B.clone().lerp(m, 0.5).setY((B.y + m.y) / 2 - sag * 0.15), B]), 14, r, 6), col); },
    /** the finished body, fitted to the box w×h×d it was made for */
    done: (w, h, d) => { const g = new THREE.BufferGeometry(), p = new Float32Array(P), n = new Float32Array(N); for (let i = 0; i < p.length; i += 3) { p[i] /= w; p[i + 1] = p[i + 1] / h - 0.5; p[i + 2] /= d; const a = n[i] * w, b = n[i + 1] * h, c2 = n[i + 2] * d, l = Math.hypot(a, b, c2) || 1; n[i] = a / l; n[i + 1] = b / l; n[i + 2] = c2 / l; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); return g; } };
  return api;
}
/** the normals of points that lie on one place become one (a box's faces are apart, so its softened edges would show a crease) */
function smooth(g) { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, M = new Map(), key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), e = M.get(k) || [0, 0, 0]; e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); M.set(k, e); }
  for (let i = 0; i < p.count; i++) { const e = M.get(key(i)), l = Math.hypot(...e) || 1; n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } }
const JAR = [[0.02, 0], [0.13, 0.01], [0.2, 0.14], [0.31, 0.4], [0.37, 0.66], [0.33, 0.86], [0.2, 0.99], [0.15, 1.05], [0.15, 1.14], [0.2, 1.2], [0.17, 1.2], [0.12, 1.12]];
const basket = (b, r, h, x, z, col, fill, s) => { for (let k = 0; k < 6; k++) { const t = k / 5; b.ring(r * (0.76 + 0.22 * Math.sin(t * 1.5)), h / 9, x, h * (0.08 + 0.84 * t), z, k % 2 ? col : '#9C7238'); } b.cyl(r * 0.94, r * 0.74, h * 0.92, x, h * 0.48, z, '#8A6330', 16, true); if (fill) { b.cyl(r * 0.86, r * 0.86, 0.02, x, h * 0.7, z, fill); for (let k = 0; k < 9; k++) { const a = k * 2.4 + s, q = r * 0.62 * Math.sqrt((k + 0.4) / 9); b.lump(r * 0.25, x + Math.cos(a) * q, h * 0.8 + (k < 3 ? h * 0.12 : 0), z + Math.sin(a) * q, fill, 1, 0.9, 1, k); } } return b; };
const legs = (b, w, d, h, t, col) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(t, h, t, x * (w / 2 - t), h / 2, z * (d / 2 - t), col); return b; };
const sledge = (b, L, W) => { for (const z of [-1, 1]) { b.box(L, 0.2, 0.2, 0, 0.13, z * (W / 2 - 0.2), WOOD2); b.box(0.42, 0.18, 0.2, L / 2 + 0.02, 0.26, z * (W / 2 - 0.2), WOOD2, 0, 0.6); } for (const x of [-0.36, 0, 0.36]) b.box(0.22, 0.13, W - 0.1, x * L, 0.29, 0, WOOD); return b; };
const MAKE = {
  block: () => [1.3, 0.55, 0.9, bag().hewn(1.22, 0.5, 0.84, 0, 0.26, 0, STONE, 0.022, 0, 1).lump(0.07, 0.62, 0.05, 0.4, STONE).lump(0.05, -0.55, 0.04, 0.44, STONE)],
  mason: () => [1.9, 0.95, 1.2, bag().hewn(1.78, 0.84, 1.1, 0, 0.44, 0, STONE, 0.045, 0, 2).lump(0.1, 0.86, 0.06, 0.5, STONE, 1, 0.7, 1, 1).lump(0.07, -0.8, 0.04, 0.55, STONE, 1, 0.7, 1, 2).lump(0.06, 0.2, 0.04, 0.6, STONE, 1, 0.7, 1, 3)],
  dug: () => { const b = bag().lump(0.62, 0, 0.1, 0, '#A98658', 1.1, 0.52, 1.05, 4); for (let k = 0; k < 9; k++) { const a = k * 2.4; b.lump(0.08 + 0.05 * rnd(k), Math.cos(a) * (0.35 + 0.3 * rnd(k + 9)), 0.3 - 0.026 * k, Math.sin(a) * (0.35 + 0.3 * rnd(k + 5)), k % 3 ? '#97764B' : STONE, 1, 0.8, 1, k); } return [1.4, 0.45, 1.4, b]; },
  slab: () => [1.6, 0.3, 1.4, bag().box(0.16, 0.09, 1.2, -0.5, 0.045, 0, WOOD2).box(0.16, 0.09, 1.2, 0.5, 0.045, 0, WOOD2).hewn(1.58, 0.2, 1.36, 0, 0.2, 0, '#E3DCC8', 0.004, 0, 3)],
  board: () => { const b = bag(); for (let k = 0; k < 6; k++) { const r = Math.floor(k / 2); b.box(2.36 - 0.12 * rnd(k), 0.1, 0.27, 0.05 * (rnd(k + 4) - 0.5), 0.07 + r * 0.125, (k % 2 ? 0.145 : -0.145), k % 3 ? WOOD : '#B07F49', 0.03 * (rnd(k + 7) - 0.5)); } return [2.4, 0.4, 0.6, b]; },
  pail: () => { const b = bag(); b.turn([[0, 0.02], [0.24, 0.02], [0.31, 0.5], [0.27, 0.5], [0.23, 0.1]], 0, 0, 0, WOOD, 16).cyl(0.255, 0.25, 0.01, 0, 0.42, 0, '#B9AF9A').ring(0.262, 0.022, 0, 0.13, 0, '#5B4030').ring(0.302, 0.022, 0, 0.4, 0, '#5B4030').ring(0.28, 0.018, 0, 0.44, 0, ROPE, true, 3.1416); for (let k = 0; k < 12; k++) { const a = k * 0.5236; b.box(0.012, 0.46, 0.02, Math.cos(a) * 0.283, 0.27, Math.sin(a) * 0.283, WOOD2, -a); } return [0.7, 0.7, 0.7, b]; },
  jar: () => [0.8, 1.2, 0.8, bag().turn(JAR, 0, 0, 0, CLAY).cyl(0.13, 0.13, 0.01, 0, 1.1, 0, DARK).ring(0.13, 0.03, 0.2, 0.92, 0, CLAY, true).ring(0.13, 0.03, -0.2, 0.92, 0, CLAY, true)],
  pot: () => [1, 1, 1, bag().turn([[0, 0.02], [0.24, 0.03], [0.42, 0.2], [0.47, 0.42], [0.4, 0.62], [0.33, 0.68], [0.37, 0.76], [0.33, 0.76], [0.29, 0.68]], 0, 0, 0, '#A65C36').cyl(0.31, 0.31, 0.01, 0, 0.64, 0, '#7A3B1C').ring(0.12, 0.032, 0.42, 0.6, 0, '#94502F', true).ring(0.12, 0.032, -0.42, 0.6, 0, '#94502F', true)],
  basin: () => [1.9, 0.9, 1.9, bag().turn([[0, 0.02], [0.4, 0.02], [0.36, 0.1], [0.6, 0.28], [0.84, 0.6], [0.9, 0.86], [0.94, 0.88], [0.9, 0.9], [0.8, 0.6], [0.5, 0.3], [0, 0.22]], 0, 0, 0, BRONZE, 28).cyl(0.82, 0.82, 0.01, 0, 0.66, 0, '#5E8C9C')],
  bowls: () => { const b = bag(); [[-0.72, 0.1], [0, -0.22], [0.7, 0.14]].forEach(([x, z], i) => { for (let k = 0; k < 2 + (i % 2); k++) b.turn([[0, 0.02], [0.14, 0.01], [0.27, 0.12], [0.33, 0.24], [0.3, 0.24], [0.22, 0.12], [0, 0.07]], x, k * 0.09, z, i === 1 ? '#CDA24A' : '#CBCDD0'); }); return [2.2, 0.5, 1.3, b]; },
  metal: () => { const b = bag(), one = (x, y, z, r) => { const g = new THREE.CylinderGeometry(0.13, 0.19, 0.62, 4, 1); g.rotateY(Math.PI / 4); g.rotateZ(Math.PI / 2); g.scale(1, 0.62, 1); if (r) g.rotateY(r); const f = g.toNonIndexed(); f.computeVertexNormals(); b.add(f.translate(x, y, z), BRONZE, 0.1); }; for (const x of [-0.28, 0.0, 0.28]) one(x, 0.09, 0, 1.5708); one(0, 0.255, -0.15, 0); one(0, 0.255, 0.15, 0.06); one(-0.04, 0.41, 0, 1.5); return [1.1, 0.5, 0.8, b]; },
  baskets: () => [0.9, 0.5, 0.9, basket(bag(), 0.42, 0.42, 0, 0, '#C09552', '#B4532E', 1)],
  sack: () => [0.9, 1, 0.9, bag().lump(0.42, 0, 0.36, 0, '#B99F70', 1, 0.92, 0.92, 2).turn([[0.2, 0], [0.1, 0.1], [0.18, 0.24], [0.02, 0.22]], 0, 0.7, 0, '#AE9465', 12).ring(0.11, 0.025, 0, 0.8, 0, ROPE)],
  sledstone: () => { const b = sledge(bag(), 2.9, 1.6).hewn(2.3, 1.02, 1.3, -0.05, 0.88, 0, STONE, 0.045, 0, 5); for (const x of [-0.6, 0.55]) { b.box(0.07, 0.05, 1.42, x, 1.42, 0, ROPE); for (const z of [-0.69, 0.69]) b.box(0.07, 1.1, 0.05, x, 0.88, z, ROPE); } return [3, 1.5, 1.7, b]; },
  sledbeam: () => { const b = sledge(bag(), 4.4, 1.6).hewn(4.95, 0.62, 0.66, 0, 0.67, -0.36, WOOD, 0.012, 0, 1).hewn(4.8, 0.6, 0.62, 0.05, 0.67, 0.34, '#A87643', 0.012, 0.02, 2); for (const x of [-1.4, 1.3]) b.box(0.08, 0.06, 1.46, x, 1.0, 0, ROPE); return [5, 1.5, 1.7, b]; },
  beam: () => { const b = bag(); for (const x of [-2.9, 0, 2.9]) b.box(0.3, 0.2, 1, x, 0.1, 0, WOOD2); return [8.4, 1, 1, b.hewn(8.36, 0.76, 0.8, 0, 0.59, 0, WOOD, 0.012, 0, 4)]; },
  beamonblocks: () => [9, 1.1, 0.9, bag().hewn(0.8, 0.42, 0.86, -3.1, 0.21, 0, STONE, 0.03, 0, 1).hewn(0.8, 0.42, 0.86, 3.1, 0.21, 0, STONE, 0.03, 0, 2).hewn(8.96, 0.66, 0.68, 0, 0.75, 0, '#A2703E', 0.012, 0, 3)],
  trestle: () => { const b = bag(); for (const x of [-2.6, 2.6]) { for (const z of [-1, 1]) for (const e of [-1, 1]) { const g = new THREE.BoxGeometry(0.13, 1.12, 0.13); g.rotateX(z * -0.3); g.rotateZ(e * 0.12); b.add(g.translate(x + e * 0.2, 0.53, z * 0.27), WOOD2); } b.box(0.62, 0.14, 0.34, x, 1.03, 0, WOOD); } return [7.4, 1.4, 1, b.hewn(7.36, 0.28, 0.52, 0, 1.24, 0, '#B07F49', 0.006, 0, 2)]; },
  trough: () => { const b = bag(); for (const z of [-1, 1]) b.box(2.14, 0.5, 0.1, 0, 0.33, z * 0.52, WOOD); for (const x of [-1, 1]) { b.box(0.1, 0.48, 0.98, x * 0.98, 0.33, 0, WOOD2); b.box(0.24, 0.12, 1.16, x * 0.7, 0.06, 0, WOOD2); } return [2.2, 0.6, 1.2, b.box(1.9, 0.06, 0.96, 0, 0.14, 0, WOOD2).box(1.88, 0.03, 0.96, 0, 0.46, 0, '#CFC7B4').lump(0.3, 0.35, 0.44, 0.05, '#C6BDA8', 1.4, 0.3, 1, 3)]; },
  frame: () => { const b = bag(); for (const z of [-1, 1]) b.box(2.58, 0.2, 0.2, 0, 0.12, z * 0.63, WOOD); for (const x of [-1.18, -0.4, 0.4, 1.18]) b.box(0.18, 0.18, 1.3, x, 0.13, 0, WOOD2); return [2.6, 0.25, 1.5, b]; },
  cloth: () => { const b = bag(); for (let k = 0; k < 4; k++) b.hewn(1.24 - 0.05 * k, 0.075, 1.02 - 0.04 * k, 0.02 * (rnd(k) - 0.5), 0.045 + k * 0.068, 0, k % 2 ? '#E2DAC6' : '#EFE8D8', 0.008, 0.04 * (rnd(k + 5) - 0.5), k); return [1.3, 0.3, 1.1, b]; },
  plan: () => { const b = bag().box(1.34, 0.012, 1.02, 0, 0.012, 0, '#E9DDBF'); for (const [w, d, x, z] of [[0.9, 0.018, 0, -0.32], [0.9, 0.018, 0, 0.32], [0.018, 0.66, -0.45, 0], [0.018, 0.66, 0.45, 0], [0.018, 0.4, 0.1, 0], [0.34, 0.018, -0.27, 0.1]]) b.box(w, 0.006, d, x, 0.021, z, '#6B4A2C'); for (const [x, z] of [[-0.6, -0.44], [0.6, -0.42], [-0.58, 0.43], [0.6, 0.44]]) b.lump(0.06, x, 0.04, z, STONE, 1, 0.7, 1, x * 9); return [1.4, 0.05, 1.1, b]; },
  sandheap: () => [1.7, 0.6, 1.7, bag().add(new THREE.LatheGeometry([[0.84, 0], [0.62, 0.13], [0.36, 0.34], [0.14, 0.5], [0, 0.55]].map(([a, h]) => new THREE.Vector2(a, h)), 26), '#D9BE86').lump(0.2, 0.5, 0.05, 0.42, '#D3B67C', 1.3, 0.5, 1, 2)],
  stoneheap: () => { const b = bag(); for (let k = 0; k < 17; k++) { const a = k * 2.4, q = 0.6 * Math.sqrt((k + 0.3) / 17), h = 0.52 * (1 - q / 0.72); b.lump(0.17 + 0.07 * rnd(k), Math.cos(a) * q * 1.05, 0.1 + h * 0.75, Math.sin(a) * q * 0.9, k % 3 ? STONE : '#BDAE8C', 1.15, 0.85, 1, k); } return [1.5, 0.7, 1.3, b]; },
  logs: () => { const b = bag(); [[-0.26, 0.13], [0, 0.13], [0.26, 0.13], [-0.13, 0.35], [0.13, 0.35]].forEach(([z, y], i) => b.log(1.5 + 0.1 * rnd(i), 0.125, 0, y, z, '#6B4A30', 0.05 * (rnd(i + 3) - 0.5), i)); return [1.6, 0.5, 0.8, b]; },
  tiles: () => { const b = bag(); for (let k = 0; k < 7; k++) b.box(0.52, 0.06, 0.86, -0.29 + 0.03 * (rnd(k) - 0.5), 0.04 + k * 0.066, 0, k % 2 ? '#B0573A' : '#BE6A48', 0.05 * (rnd(k + 2) - 0.5)); for (let k = 0; k < 5; k++) b.box(0.52, 0.06, 0.86, 0.3 + 0.03 * (rnd(k + 9) - 0.5), 0.04 + k * 0.066, 0, k % 2 ? '#BE6A48' : '#AE5838', 0.06 * (rnd(k + 6) - 0.5)); return [1.2, 0.5, 1, b]; },
  cord: () => [8, 0.05, 0.05, bag().add(new THREE.CylinderGeometry(0.024, 0.024, 8, 6).rotateZ(Math.PI / 2).translate(0, 0.025, 0), ROPE)],
  scaletable: () => { const b = legs(bag(), 1.3, 0.9, 0.7, 0.1, WOOD2).box(1.3, 0.08, 0.9, 0, 0.74, 0, WOOD).cyl(0.03, 0.09, 0.42, 0, 0.98, 0, BRONZE, 10).box(0.86, 0.035, 0.035, 0, 1.17, 0, BRONZE); for (const x of [-0.4, 0.4]) { for (let k = 0; k < 3; k++) { const a = k * 2.094; b.rope([x, 1.16, 0], [x + Math.cos(a) * 0.13, 0.9, Math.sin(a) * 0.13], 0.006, 0); } b.turn([[0, 0.86], [0.1, 0.87], [0.15, 0.91], [0.14, 0.91], [0, 0.875]], x, 0, 0, BRONZE, 16); } return [1.3, 1.2, 0.9, b]; },
  plantable: () => { const b = legs(bag(), 1.7, 1.2, 1.08, 0.13, WOOD2).box(1.7, 0.1, 1.2, 0, 1.12, 0, WOOD).box(1.3, 0.012, 0.9, 0, 1.18, 0, '#E9DDBF'); for (const [w, d, x, z] of [[0.9, 0.02, 0, -0.28], [0.9, 0.02, 0, 0.28], [0.02, 0.58, -0.45, 0], [0.02, 0.58, 0.45, 0], [0.02, 0.36, 0.1, 0]]) b.box(w, 0.006, d, x, 1.189, z, '#6B4A2C'); return [1.7, 1.2, 1.2, b]; },
  lavermodel: () => { const b = bag().turn([[0, 0], [0.62, 0], [0.62, 0.12], [0.4, 0.22], [0.26, 0.5], [0.24, 0.8], [0.36, 0.95], [0.72, 1.2], [0.84, 1.6], [0.82, 1.95], [0.86, 2.05], [0.78, 2.05], [0.7, 1.5], [0, 1.3]], 0, 0, 0, BRONZE, 28).cyl(0.76, 0.76, 0.01, 0, 1.85, 0, '#5E8C9C'); for (let k = 0; k < 12; k++) { const a = k * 0.5236; b.cyl(0.035, 0.045, 0.16, Math.cos(a) * 0.82, 1.42, Math.sin(a) * 0.82, '#C99A3E', 8); } return [1.7, 2.2, 1.7, b]; },
};
MAKE.limepit = () => { const b = bag(); for (let k = 0; k < 19; k++) { const a = k * 6.2832 / 19; b.lump(0.33 + 0.07 * rnd(k), Math.cos(a) * 2.05, 0.17, Math.sin(a) * 2.05, k % 3 ? STONE : '#BDAE8C', 1.05, 0.78, 1, k); } b.cyl(1.95, 1.95, 0.24, 0, 0.13, 0, '#F1EDE2', 30); for (let k = 0; k < 7; k++) b.lump(0.24 + 0.16 * rnd(k + 3), 1.3 * Math.cos(k * 2.4) * rnd(k + 6), 0.23, 1.3 * Math.sin(k * 2.4) * rnd(k + 2), '#FBF8F0', 1.5, 0.3, 1.2, k); return [4.8, 0.5, 4.8, b]; };
MAKE.stone = MAKE.mason;
let TEX = null;
/** a neutral grain: fine specks and short fibres, so no face is one flat colour */
function grain() { if (TEX) return TEX; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#F2F2F2'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { const v = rnd(i + 0.3); g.fillStyle = v > 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(70,60,50,.12)'; const l = 1 + 7 * rnd(i + 0.7) ** 3; g.fillRect(rnd(i) * 256, rnd(i + 0.5) * 256, l * 1.6, 1 + rnd(i + 0.9)); }
  TEX = new THREE.CanvasTexture(c); TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.colorSpace = THREE.SRGBColorSpace; TEX.anisotropy = 4; return TEX; }
export const isKind = (k) => !!MAKE[k];
/** body of one kind fitted to 1×1×1 (its foot at −0.5) */
export function kindGeo(k) { const [w, h, d, b] = MAKE[k](); return b.done(w, h, d); }
export function kindSize(k) { const [w, h, d] = MAKE[k](); return [w, h, d]; }
/** the store: add(kind) gives a free place in that kind's mesh, set(k, i, matrix) puts it there */
export function dvarim(scene, max = 260) {
  const M = {}, Z = new THREE.Matrix4().makeScale(1e-4, 1e-4, 1e-4), mat = (k) => new THREE.MeshStandardMaterial({ vertexColors: true, map: grain(), roughness: /basin|metal|bowls|lavermodel/.test(k) ? 0.38 : 0.92, metalness: /basin|metal|bowls|lavermodel/.test(k) ? 0.35 : 0 }), c = new THREE.Color();
  return {
    add(k) { let m = M[k]; if (!m) { m = M[k] = new THREE.InstancedMesh(kindGeo(k), mat(k), max); m.count = 0; m.name = 'davar-' + k; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
      const i = m.count; if (i >= max) return null; m.count = i + 1; m.setMatrixAt(i, Z); m.setColorAt(i, c.setScalar(0.92 + 0.14 * rnd(i * 3 + 1))); m.instanceMatrix.needsUpdate = true; return { m, i }; },
    set(e, mtx) { e.m.setMatrixAt(e.i, mtx); e.m.instanceMatrix.needsUpdate = true; },
  };
}
