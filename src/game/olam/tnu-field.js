/* ── bamai-2 (24.12.2026) ── olam/tnu-field.js — WHAT LIES BESIDE THE TRENCHES. The spoil heaps, the baskets of earth, the water jars, the
 * wagons' wheels and the oxen were all one lump, stretched (report 22, G16: "beige surfboards"). Each is now its own thing, instanced:
 * a heap of dug earth spilling at its foot with stones on it, a woven basket heaped with earth, a clay jar, a spoked wheel; the oxen are
 * the game's own ox. stages.js putF() asks here first; whatever is not one of these stays the rough stone it was. ?gova=0 = as before. */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { soilTex, weaveTex } from './tnu-props.js';
import { kliMesh } from '../dmuyot/kelim.js'; import { GOVA1 } from '../dmuyot/gova.js';
import { omed } from '../dmuyot/chamorim.js';   // ── bodkim ──

const BASKET = new Set(['#8A6A3E', '#7E6038']), JAR = new Set(['#A0673E', '#A8674A']), WHEEL = '#4E3A26', OX = new Set(['#8C6A4A', '#A07E5A']);
const rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
function paint(g, c, T) { const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; }

/** a heap: 1 high at its crown, 1.25 wide at the foot, its foot spilling out in tongues */
function heapGeo(T, seed) {
  const A = 44, R = 13, P = [], U = [], I = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) {
    const a = (i % A) / A * Math.PI * 2, u = j / R, w = 1.08 + 0.13 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 7 + seed * 2.3) + 0.05 * Math.sin(a * 13 + seed), r = u * w, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = Math.pow(1 - u, 1.25) * (1 + 0.25 * u) + (1 - u) * u * 0.5 * (0.34 * Math.sin(x * 7 + seed) * Math.cos(z * 6 - seed) + 0.2 * Math.sin(x * 15 - z * 13 + seed));
    P.push(x + 0.09 * Math.sin(seed) * (1 - u), j === R ? -0.35 : 0.95 * h - 0.03, z); U.push(x * 0.9 + seed, z * 0.9);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const parts = [paint(g, '#ffffff', T)];   // (and the stones that rolled down it)
  for (let i = 0; i < 9; i++) { const a = rnd(i + seed) * 6.283, r = 0.35 + 0.75 * rnd(i + seed + 40), s = 0.035 + 0.05 * rnd(i + seed + 80), q = new T.IcosahedronGeometry(s, 1); q.scale(1.2, 1, 0.9); q.rotateY(i); q.translate(Math.cos(a) * r, 0.95 * Math.pow(Math.max(0, 1 - r / 1.08), 1.25) + s * 0.5, Math.sin(a) * r); parts.push(paint(q, '#F4EEE2', T)); }
  return mergeGeometries(parts);
}
/** a woven basket, its rim at 0.55, earth heaped in it (its foot at −0.6: putF gives the middle) */
function basketGeo(T) {
  const L = new T.LatheGeometry([[0, -0.6], [0.7, -0.6], [0.84, -0.25], [0.95, 0.15], [1, 0.52], [0.93, 0.52], [0.88, 0.3]].map((p) => new T.Vector2(...p)), 20); { const u = L.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 2); }
  const r = new T.TorusGeometry(0.98, 0.07, 6, 24); r.rotateX(Math.PI / 2); r.translate(0, 0.53, 0);
  const d = new T.SphereGeometry(0.9, 18, 6, 0, 6.2832, 0, 1.45); d.scale(1, 0.42, 1); d.translate(0, 0.36, 0);
  const e = [-1, 1].map((s) => { const q = new T.TorusGeometry(0.28, 0.05, 6, 12, Math.PI); q.rotateY(Math.PI / 2); q.translate(s * 0.98, 0.55, 0); return paint(q, '#8A6134', T); });
  return mergeGeometries([paint(L, '#ffffff', T), paint(r, '#B08A58', T), paint(d, '#9C8260', T), ...e]);
}
function jarGeo(T) {
  const L = new T.LatheGeometry([[0, -1], [0.34, -1], [0.5, -0.9], [0.86, -0.35], [0.98, 0.1], [0.85, 0.5], [0.5, 0.74], [0.4, 0.82], [0.42, 0.94], [0.52, 1], [0.44, 1.01], [0.34, 0.9], [0.34, 0.7]].map((p) => new T.Vector2(...p)), 22);
  const h = [-1, 1].map((s) => { const q = new T.TorusGeometry(0.24, 0.055, 6, 12, Math.PI * 1.1); q.rotateZ(-Math.PI / 2 - 0.3); if (s < 0) q.rotateY(Math.PI); q.translate(s * 0.56, 0.68, 0); return paint(q, '#ffffff', T); });
  return mergeGeometries([paint(L, '#ffffff', T), ...h]);
}
/** a spoked wheel, its axle along x, radius 1 (the instance's x scale is its thickness) */
function wheelGeo(T) {
  const p = [], add = (g) => p.push(paint(g, '#ffffff', T));
  { const q = new T.CylinderGeometry(1, 1, 0.55, 28, 1, true), i = new T.CylinderGeometry(0.84, 0.84, 0.55, 28, 1, true); i.scale(-1, 1, 1); for (const g of [q, i]) { g.rotateZ(Math.PI / 2); add(g); } for (const s of [-1, 1]) { const r = new T.RingGeometry(0.84, 1, 28); r.rotateY(s * Math.PI / 2); r.translate(s * 0.275, 0, 0); add(r); } }
  { const q = new T.CylinderGeometry(0.17, 0.17, 1.1, 12); q.rotateZ(Math.PI / 2); add(q); }
  for (let i = 0; i < 4; i++) { const q = new T.BoxGeometry(0.3, 1.74, 0.1); q.rotateX(i * Math.PI / 4); add(q); }
  return mergeGeometries(p);
}
export function fieldKit(T, scene, cap = 700) {
  const soil = soilTex(T), M = (o) => new T.MeshStandardMaterial({ roughness: 1, vertexColors: true, ...o });
  const mk = (g, m, n) => { const I = new T.InstancedMesh(g, m, n); I.count = 0; I.castShadow = I.receiveShadow = true; I.frustumCulled = false; scene.add(I); return I; };
  const mh = M({ map: soil, side: T.DoubleSide }), wk = weaveTex(T, 'wicker');
  const heaps = [0, 2.1, 4.7].map((s) => mk(heapGeo(T, s), mh, cap)), bask = mk(basketGeo(T), M({ map: wk, side: T.DoubleSide }), 260), jars = mk(jarGeo(T), M({ roughness: 0.85, side: T.DoubleSide }), 80), wheels = mk(wheelGeo(T), M({ side: T.DoubleSide }), 48);
  const all = [...heaps, bask, jars, wheels], oxen = []; let ox = 0, k = 0;
  const m = new T.Matrix4(), v = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), c = new T.Color(), Y = new T.Vector3(0, 1, 0);
  const put = (I, x, y, z, sx, sy, sz, yaw, hex, li = 1) => { if (I.count >= I.instanceMatrix.count) return true; m.compose(v.set(x, y, z), q.setFromAxisAngle(Y, yaw), s.set(sx, sy, sz)); I.setMatrixAt(I.count, m); I.setColorAt(I.count, c.set(hex).multiplyScalar(li)); I.count++; return true; };
  return {
    all,
    begin() { for (const I of all) I.count = 0; ox = 0; k = 0; },
    /** true = drawn here */
    put(x, y, z, sx, sy, sz, yaw, hex) {
      if (BASKET.has(hex)) return put(bask, x, y, z, sx, sx * 0.82, sx, yaw, '#D9B27C');
      if (JAR.has(hex)) return put(jars, x, y, z, sy * 0.72, sy, sy * 0.72, yaw + k++, hex, 1.25);
      if (hex === WHEEL) return put(wheels, x, y, z, 0.5, sy * 0.5, sz * 0.5, yaw, '#8A6440');
      if (OX.has(hex)) {
        const g = oxen[ox] || (oxen[ox] = omed('shor-masa', GOVA1 ? 3.33 : 2.9)); if (!g.parent) scene.add(g); ox++; g.visible = true; g.position.set(x, y - 1.2, z); g.rotation.y = yaw + 0.04 * Math.sin(ox * 5); return true;
      }
      if (Math.min(sx, sz) > 1.5 && sy < 0.62 * Math.min(sx, sz) && sy > 0.45) return put(heaps[k++ % 3], x, y, z, sx * 0.8, sy * 0.8, sz * 0.8, yaw + k * 1.7, hex);
      return false;
    },
    end() { for (let i = ox; i < oxen.length; i++) oxen[i].visible = false; for (const I of all) { I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true; } },
  };
}
