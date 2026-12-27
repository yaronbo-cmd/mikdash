/* ── knisa (27.12.2026) ── olam/tnu-chazit.js — THE FOUR COLUMNS OF THE HOUSE'S FRONT (ירון 27.12: "לא משנים את מה שהורדוס בנה... להחזיר למקור,
 * עם העמודים בכניסה"). Two on each side of the Ulam's opening, as the front is drawn on the tetradrachm of the Bar Kokhba revolt; the Mishnah gives
 * the wall (Middot 4:6–7) and the opening with its five beams (3:7) and says nothing of columns, so their order, size and carving: המחשה.
 * The wall is white marble (Bava Batra 4a); the heads of the columns, the carved band they carry and the crest of the roof are of gold, as in the
 * model of the House he sent (ירון 27.12: "כן בהחלט זהב כמו בתמונה"): המחשה. ?chazit=lavan = all of it in white marble. They stood in temple.js from the start and went dark with the set 'ulam' when stage 13
 * began to draw its own front; now they belong to the House's crown ('kodesh:chazit'). ?amudim=0 = without them. */
import * as THREE from 'three';
export const AMUDIM = (() => { try { return !/[?&#]amudim=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
export const ZAHAV = AMUDIM && (() => { try { return !/[?&#]chazit=lavan\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
export const AMUD_Z = [-38, -19.5, 19.5, 38], AMUD_X = -75.4;
const FOOT = 22, TOP = 94.5, R0 = 2.55, R1 = 2.2, CAP = 6.4;

/** one column's pieces, its axis at the origin and its foot at 0; the wall takes the back of it: [the base and the shaft, the head] */
function parts() {
  const H = TOP - FOOT, out = [], lathe = (P, n = 40) => new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n), arc = (cx, cy, r, a0, a1, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  // the foot: a square slab, two rolls with a hollow between them
  out.push(new THREE.BoxGeometry(7, 1.1, 7).translate(0, 0.55, 0));
  out.push(lathe([[3.0, 1.1], ...arc(2.95, 1.55, 0.45, -Math.PI / 2, Math.PI / 2), [2.85, 2.05], [2.68, 2.35], [2.8, 2.62], ...arc(2.72, 2.92, 0.28, -Math.PI / 2, Math.PI / 2), [R0 + 0.12, 3.3], [R0, 3.6]]));
  // the shaft: twenty-four flutes, a little swelling
  const y0 = 3.6, y1 = H - CAP, N = 24, K = 6, ys = [0, 0.012, 0.03, 0.2, 0.4, 0.6, 0.8, 0.97, 0.988, 1], pos = [], ix = [], w = N * K + 1;
  for (const t of ys) { const R = R0 + (R1 - R0) * Math.pow(t, 1.5), d = t <= 0.012 || t >= 0.988 ? 0 : 0.2; for (let i = 0; i < w; i++) { const f = (i % K) / K, r = R - d * (f === 0 ? 0 : Math.sqrt(Math.max(0, 1 - Math.pow(2 * f - 1, 2)))), a = i / (N * K) * Math.PI * 2; pos.push(r * Math.sin(a), y0 + (y1 - y0) * t, r * Math.cos(a)); } }
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + w; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const sh = new THREE.BufferGeometry(); sh.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sh.setIndex(ix); sh.computeVertexNormals(); out.push(sh);
  // the head: a ring, a bell in two rows of leaves, scrolls at the corners, a slab
  const low = out.splice(0);
  out.push(lathe([[R1, y1 - 0.1], ...arc(R1, y1 + 0.2, 0.26, -Math.PI / 2, Math.PI / 2), [R1, y1 + 0.5], [R1 + 0.05, y1 + 3], [R1 + 0.35, y1 + 4.6], [R1 + 0.95, y1 + 5.3]]));
  const leaf = (h, wd, curl, r) => { const P = [], I = [], U = 6, V = 9; for (let v = 0; v <= V; v++) { const t = v / V, ww = wd * (0.72 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (t > 0.86 ? 1 - (t - 0.86) * 4 : 1) * (1 + 0.09 * (v % 2 ? 1 : -1)), up = t < 0.8 ? h * t / 0.8 : h - (t - 0.8) * h * 0.75, o = 0.14 + curl * Math.pow(t, 3);
    for (let u = 0; u <= U; u++) { const s = u / U * 2 - 1; P.push(s * ww, up, r + o + 0.16 * (1 - Math.abs(s)) - 0.12 * s * s); } } for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const a = v * (U + 1) + u, b = a + U + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  for (let k = 0; k < 8; k++) { out.push(leaf(2.3, 0.82, 0.85, R1).rotateY(k * Math.PI / 4).translate(0, y1 + 0.45, 0)); out.push(leaf(3.9, 0.78, 1.0, R1 + 0.02).rotateY((k + 0.5) * Math.PI / 4).translate(0, y1 + 0.45, 0)); }
  for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2, s = new THREE.TorusGeometry(0.42, 0.2, 8, 18).translate(0, y1 + 4.75, R1 + 1.25); s.rotateY(a); out.push(s); const c = new THREE.CapsuleGeometry(0.2, 2.0, 4, 8).rotateX(0.55).translate(0, y1 + 3.5, R1 + 0.62); c.rotateY(a); out.push(c); }
  out.push(new THREE.BoxGeometry(6.7, 0.55, 6.7).translate(0, y1 + 5.55, 0), new THREE.BoxGeometry(7.2, 0.55, 7.2).translate(0, y1 + 6.1, 0));
  return [low, out];
}

/** the carving of the band: a running scroll with a boss in its eye, and a leaf between one turn and the next */
function carving(z, up) {
  const o = [new THREE.TorusGeometry(1.25, 0.24, 6, 20, Math.PI * 1.6).rotateZ(up ? -0.6 : Math.PI - 0.6), new THREE.SphereGeometry(0.55, 10, 8), new THREE.CapsuleGeometry(0.26, 1.5, 3, 7).rotateZ(up ? 0.7 : -0.7).translate(1.75, up ? 0.95 : -0.95, 0), new THREE.SphereGeometry(0.36, 8, 6).translate(1.75, up ? -1.25 : 1.25, 0)];
  return o.map((g) => g.rotateY(Math.PI / 2).translate(0, 0, z));
}

/** into the model: the columns and the beam they carry (its three bands, the frieze, the teeth and the lip) */
export function buildChazit(B, box) {
  const Z = ZAHAV ? 'gold' : 'wmarble';
  for (const z of AMUD_Z) parts().forEach((L, k) => { for (const g of L) B.geo(k ? Z : 'wmarble', g.translate(AMUD_X, FOOT, z), -999); });
  const x = -76, bx = (d, y0, y1, e = 0, m = 'wmarble') => box(m, x, y0, -44 - e, x + d, y1, 44 + e, -999);
  bx(3.9, 94.5, 95.5); bx(4.1, 95.5, 96.7); bx(4.35, 96.7, 98.1); bx(4.7, 98.1, 98.5, 0.3); bx(3.9, 98.5, 103.2, 0, Z); bx(4.6, 103.2, 103.6, 0.4);
  for (let i = 0, z = -41.6; z <= 42; z += 3.5, i++) for (const g of carving(-z, i % 2)) B.geo(Z, g.translate(x + 3.95, 100.85, 0), -999);
  for (let z = -43.4; z <= 43.5; z += 1.4) box('wmarble', x + 3.9, 103.6, z - 0.42, x + 5.1, 104.4, z + 0.42, -999);
  bx(4.1, 103.6, 104.4); bx(6.0, 104.4, 105.2, 1.6); bx(6.5, 105.2, 105.8, 2.1);
  // the lip along the wall's head, under the parapet, all the front's width and a little round its corners: a shadow line a child sees from below
  const tp = (d, y0, y1) => box('wmarble', -80, y0, -50 - d, x + d, y1, 50 + d, -999);
  tp(0.7, 106.4, 107.4); tp(1.3, 107.4, 108.0); for (let z = -50; z <= 50.1; z += 2) box('wmarble', x, 108, z - 0.6, x + 2.3, 109.2, z + 0.6, -999);
  tp(1.4, 108, 109.2); tp(3.0, 109.2, 110.3); tp(3.5, 110.3, 111.1);
}
