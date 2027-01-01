// ── yaron 25.12 ── The ground under a point, quickly. The world asks for it hundreds of times a second (every walker, porter and prop),
// and a ray through a mesh tests all its triangles: the hill alone cost about 12 ms a question, seconds of every minute on a phone.
// Here each big still mesh keeps its triangles in a grid of cells seen from above, so a question tests only the few in its own cell.
// The answer is the ray's own: the highest upward surface (either side, where the material is double). ?ritzpa=0 = the rays as before.
import * as THREE from 'three';

export const RITZPA = (() => { try { return !/[?&#]ritzpa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const CELL = 4, MIN = 60, WIDE = 900, STALE = 2500;   // amot of a cell; triangles under which a ray is as quick; cells of a triangle kept aside; ms between two makings of one grid
const GRIDS = new WeakMap();   // mesh → grid
const sideOf = (m) => (m && m.side != null ? m.side : THREE.FrontSide);

function make(mesh) {
  const G = mesh.geometry, P = G.attributes.position, I = G.index, n = I ? I.count : P.count, r0 = G.drawRange.start, r1 = Math.min(n, r0 + G.drawRange.count);
  const W = new Float32Array(P.count * 3), v = new THREE.Vector3(); mesh.updateWorldMatrix(true, false);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mesh.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
  const T = [], cells = new Map(), wide = [], flip = mesh.matrixWorld.determinant() < 0;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  const mats = Array.isArray(mesh.material), groups = mats ? G.groups : [{ start: r0, count: r1 - r0, materialIndex: 0 }];
  for (const g of groups) {
    const mat = mats ? mesh.material[g.materialIndex] : mesh.material; if (!mat) continue; const sd = sideOf(mat);
    for (let i = Math.max(g.start, r0), e = Math.min(r1, g.start + g.count); i + 2 < e; i += 3) {
      const a = (I ? I.getX(i) : i) * 3, b = (I ? I.getX(i + 1) : i + 1) * 3, c = (I ? I.getX(i + 2) : i + 2) * 3;
      const ny = (W[b + 2] - W[a + 2]) * (W[c] - W[a]) - (W[b] - W[a]) * (W[c + 2] - W[a + 2]);   // (the face's upward part)
      if (!(Math.abs(ny) > 1e-9)) continue; const up = ny > 0 !== flip; if ((sd === THREE.FrontSide && !up) || (sd === THREE.BackSide && up)) continue;
      const k = T.length / 3; T.push(a, b, c);
      const u0 = Math.min(W[a], W[b], W[c]), u1 = Math.max(W[a], W[b], W[c]), w0 = Math.min(W[a + 2], W[b + 2], W[c + 2]), w1 = Math.max(W[a + 2], W[b + 2], W[c + 2]);
      x0 = Math.min(x0, u0); x1 = Math.max(x1, u1); z0 = Math.min(z0, w0); z1 = Math.max(z1, w1);
      const cx0 = Math.floor(u0 / CELL), cx1 = Math.floor(u1 / CELL), cz0 = Math.floor(w0 / CELL), cz1 = Math.floor(w1 / CELL);
      if ((cx1 - cx0 + 1) * (cz1 - cz0 + 1) > WIDE) { wide.push(k); continue; }
      for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) { const key = cx * 100003 + cz; let L = cells.get(key); if (!L) cells.set(key, (L = [])); L.push(k); }
    }
  }
  return { W, T, cells, wide, x0, x1, z0, z1, geo: G, pv: P.version, iv: I ? I.version : 0, r0, r1, mx: mesh.matrixWorld.elements.slice(), at: Date.now() };
}
function fresh(g, mesh) {
  const G = mesh.geometry, P = G.attributes.position, I = G.index, n = I ? I.count : P.count, E = mesh.matrixWorld.elements;
  if (g.geo !== G || g.pv !== P.version || g.iv !== (I ? I.version : 0) || g.r0 !== G.drawRange.start || g.r1 !== Math.min(n, G.drawRange.start + G.drawRange.count)) return false;
  for (let i = 0; i < 16; i++) if (E[i] !== g.mx[i]) return false; return true;
}
/** the top of the mesh under (x, z), −Infinity where it has nothing there, or null: ask with a ray (a small or special mesh) */
export function topOf(mesh, x, z) {
  const G = mesh.geometry, P = G.attributes.position; if (!P || mesh.raycast !== THREE.Mesh.prototype.raycast || G.morphAttributes.position) return null;
  if ((G.index ? G.index.count : P.count) / 3 < MIN) return null;
  let g = GRIDS.get(mesh); if (!g || (!fresh(g, mesh) && Date.now() - g.at > STALE)) { g = make(mesh); GRIDS.set(mesh, g); }
  if (x < g.x0 || x > g.x1 || z < g.z0 || z > g.z1) return -Infinity;
  const { W, T } = g; let top = -Infinity;
  const test = (L) => { for (let q = 0; q < L.length; q++) { const k = L[q] * 3, a = T[k], b = T[k + 1], c = T[k + 2], ax = W[a] - x, az = W[a + 2] - z, bx = W[b] - x, bz = W[b + 2] - z, cx = W[c] - x, cz = W[c + 2] - z; const u = bx * cz - cx * bz, v = cx * az - ax * cz, w = ax * bz - bx * az; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const d = u + v + w; if (!d) continue; const y = (W[a + 1] * u + W[b + 1] * v + W[c + 1] * w) / d; if (y > top) top = y; } };
  const L = g.cells.get(Math.floor(x / CELL) * 100003 + Math.floor(z / CELL)); if (L) test(L); if (g.wide.length) test(g.wide);
  return top;
}
