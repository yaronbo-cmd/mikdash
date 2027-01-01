/* ── tzevet-10 (24.12.2026) ── olam/tnu-lishkot.js — small standing things of the courts, into the House's own batch (no new draw calls):
 *  · the salt chamber: heaps of coarse grey-white salt with grains strewn round them (they were three paper cones; object 104)
 *  · the Parva chamber: hides stretched with cords on wooden frames, their edges uneven, salt under them (object 107; Middot 5:3)
 *  · the thirteen shofar chests for gifts in the women's court (object 100; Shekalim 6:5: "שלשה עשר שופרות … היו במקדש"): wide below, a bent
 *    narrow mouth above, a small plate before each. That they stand along the north wall is an illustration. */
import * as THREE from 'three';
const rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
export function salt(B, x0, z0, F) {
  for (let k = 0; k < 3; k++) {
    const R = 1.15 + 0.25 * rnd(k), H = 0.95 + 0.3 * rnd(k + 9), x = x0 + 2 + k * 2.6, z = z0 + 2.2 + (k % 2) * 1.2;
    const g = new THREE.LatheGeometry([[1, 0], [0.86, 0.12], [0.64, 0.36], [0.4, 0.66], [0.2, 0.9], [0.07, 0.99], [0, 1]].map(([a, b]) => new THREE.Vector2(a * R, b * H)), 40), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i), n = 1 + 0.07 * Math.sin(a * 3 + k) + 0.04 * Math.sin(a * 11 + y * 9) + 0.025 * Math.sin(a * 23 - y * 17); P.setXYZ(i, P.getX(i) * n, y * (1 + 0.04 * Math.sin(a * 5)), P.getZ(i) * n); }
    g.computeVertexNormals(); g.translate(x, F, z); B.geo('salt10', g);
    for (let i = 0; i < 26; i++) { const a = rnd(i + k * 40) * 6.283, d = R * (0.95 + rnd(i + k * 40 + 5) ** 2 * 0.9), w = 0.03 + 0.07 * rnd(i + 77); B.geo('salt10', new THREE.BoxGeometry(w, w * 0.8, w).rotateY(a * 3).translate(x + Math.cos(a) * d, F + w * 0.3, z + Math.sin(a) * d), -999); }
  }
}
export function hides(B, box, x0, z0, F) {
  for (let k = 0; k < 3; k++) {
    const x = x0 + 1.8 + k * 2.6, zc = z0 + 3.6, post = (z) => B.geo('cedar', new THREE.CylinderGeometry(0.07, 0.09, 3.7, 8).translate(x, F + 1.85, z));
    post(zc - 2.1); post(zc + 2.1); for (const y of [0.45, 3.55]) B.geo('cedar', new THREE.CylinderGeometry(0.055, 0.055, 4.5, 8).rotateX(Math.PI / 2).translate(x, F + y, zc), -999);
    // the hide: neck up, four legs drawn to the corners, a belly that gives a little
    const S = [[-0.35, 1.3], [0.35, 1.3], [0.55, 1.05], [1.55, 1.2], [1.6, 0.85], [1.05, 0.45], [1.0, -0.4], [1.6, -0.95], [1.5, -1.25], [0.75, -0.95], [0.12, -1.2], [0, -1.45], [-0.12, -1.2], [-0.75, -0.95], [-1.5, -1.25], [-1.6, -0.95], [-1.0, -0.4], [-1.05, 0.45], [-1.6, 0.85], [-1.55, 1.2], [-0.55, 1.05]];
    const C = new THREE.CatmullRomCurve3(S.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'catmullrom', 0.5).getPoints(84), n = C.length - 1, pos = [], idx = [];
    for (const q of [0, 0.35, 0.7, 1]) for (let i = 0; i <= n; i++) pos.push(0.14 * (1 - q * q) + 0.02 * Math.sin(i * 0.7) * q, C[i].y * q, C[i].x * q);
    for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const two = idx.concat(idx.map((_, i) => idx[i - (i % 3) + 2 - (i % 3)])), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(two);
    const h = g.toNonIndexed(); h.computeVertexNormals(); h.translate(x, F + 2.05, zc); B.geo(k % 2 ? 'hide10b' : 'hide10', h, -999);
    for (const [a, b, c, d] of [[1.58, 1.05, 2.1, 1.5], [-1.58, 1.05, -2.1, 1.5], [1.56, -1.1, 2.1, -1.6], [-1.56, -1.1, -2.1, -1.6], [0, 1.3, 0, 1.5], [0, -1.4, 0, -1.6], [1.0, 0, 2.1, 0], [-1.0, 0, -2.1, 0]]) { const L = Math.hypot(c - a, d - b), q = new THREE.CylinderGeometry(0.018, 0.018, L, 5); q.rotateX(Math.atan2(c - a, d - b)); q.translate(x, F + 2.05 + (b + d) / 2, zc + (a + c) / 2); B.geo('cedar', q, -999); }
    for (let i = 0; i < 16; i++) { const w = 0.03 + 0.05 * rnd(i + k * 20); B.geo('salt10', new THREE.BoxGeometry(w, w * 0.7, w).rotateY(i).translate(x + (rnd(i + 3) - 0.5) * 0.9, F + w * 0.3, zc + (rnd(i + k * 8) - 0.5) * 3.4), -999); }
  }
}
/** a horn that stands: r(t) its half-width along the bent spine */
function horn() {
  const C = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.55, 0], [0.02, 1.1, 0], [0.14, 1.6, 0], [0.42, 1.95, 0], [0.8, 2.1, 0]].map((p) => new THREE.Vector3(...p))), n = 22, m = 20, pos = [], idx = [], uv = [], p = new THREE.Vector3(), t = new THREE.Vector3();
  const R = (u) => (u > 0.97 ? 0.165 : u > 0.93 ? 0.15 : 0.12 + 0.4 * Math.pow(1 - u, 1.35) + (u < 0.04 ? 0.05 : 0));
  for (let i = 0; i <= n; i++) { const u = i / n; C.getPoint(u, p); C.getTangent(u, t); const nx = -t.y, ny = t.x; for (let j = 0; j <= m; j++) { const a = j / m * 6.2832, r = R(u); pos.push(p.x + nx * Math.cos(a) * r, p.y + ny * Math.cos(a) * r, Math.sin(a) * r); uv.push(j / m, u * 2); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** thirteen, their mouths to the court; at = [x, z, turn][] */
export function shofarot(B, box, at, F) {
  for (const [x, z, a] of at) {
    box('ash', x - 0.62, F, z - 0.62, x + 0.62, F + 0.5, z + 0.62, F);
    B.geo('bronze', horn().rotateY(a).translate(x - Math.cos(a) * 0.12, F + 0.5, z + Math.sin(a) * 0.12)); { const e = 0.9, mx = x + Math.cos(a) * (0.8 - 0.12) , mz = z - Math.sin(a) * (0.8 - 0.12); void e; B.geo('dark', new THREE.SphereGeometry(0.12, 12, 8).scale(0.25, 1, 1).rotateY(a).translate(mx, F + 2.6, mz), -999); }
    B.geo('wmarble', new THREE.BoxGeometry(0.62, 0.26, 0.05).rotateY(a + Math.PI / 2).translate(x + Math.cos(a) * 0.65, F + 0.27, z - Math.sin(a) * 0.65), -999);
  }
}
