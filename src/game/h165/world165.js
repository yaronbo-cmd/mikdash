/* ── build 165 ── h165/world165.js — what v7 leaves in the world (spec v7 §7 "מה שנשאר"), over h139's world (world3d.js, kept):
 *  · the quarry's steps: every split in the quarry cuts one step of 10 amot down, northward from the face (BOOK n:quarry:steps);
 *  · the road's conquered sections stay paved (light dressed stone), per road (G.h165.v7.roads);
 *  · the stone records: a sledge with the block waiting at the quarry (n:quarry:wagons) while a record waits there; at each region's
 *    heap bed (sw:pile …) one block per record in the heap, "my stone" with its gold edge.
 * Rebuilt only when what it shows changes (a key of the save's numbers). */
import { BOOK } from '../world/grid.js';
import { shownGround } from '../h139/act3d.js';
import { roadOf } from '../h139/act-hovala.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
const W7 = { g: null, key: '' };
export function sync165(X, M) {
  if (!X || !M || !M.st || !M.st.v7) return;
  const V = M.st.v7, key = JSON.stringify([V.steps, V.roads, V.stones.map((s) => s.at + s.len)]);
  if (key === W7.key && W7.g && W7.g.parent) return;
  W7.key = key;
  const T = X.THREE;
  if (W7.g) { try { W7.g.parent && W7.g.parent.remove(W7.g); W7.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } catch (e) { /* */ } }
  const g = new T.Group(); g.name = 'h165-world'; W7.g = g;
  const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true });
  const box = (w, h, d, c, x, y, z, ry = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  const gy = (x, z) => shownGround(X, x, z);
  // the quarry's steps
  const Q = BOOK.s01.site.v7.steps;
  for (let i = 0; i < Math.min(Q.n, V.steps | 0); i++) { const z = Q.z0 - i * Q.d - Q.d / 2, y = gy(Q.x, z) - 0.6 * (i + 1); box(14, 0.5, Q.d - 0.4, '#C9BC9C', Q.x, y, z); }
  // the paved sections
  for (const [id, secs] of Object.entries(V.roads || {})) {
    if (!secs || !secs.length) continue;
    let road; try { road = roadOf(id, { L: (Math.max(...secs) + 2) * 10, bends: [] }); } catch (e) { continue; }
    for (const i of secs) { const a = road[Math.min(road.length - 1, i * 10)], b = road[Math.min(road.length - 1, i * 10 + 9)]; if (!a || !b) continue; const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z) || 1; box(5.4, 0.14, L, '#E2D6BC', mx, gy(mx, mz) + 0.08, mz, Math.atan2(b.x - a.x, b.z - a.z)); }
  }
  // the records: the waiting sledge, the heaps
  const wq = ST('n:quarry:wagons'); const waiting = V.stones.filter((s) => s.at === 'quarry');
  waiting.slice(0, 3).forEach((s, i) => { const x = wq.x - i * 5, z = wq.z; box(3.6, 0.3, 2.6, '#7A5A3A', x, gy(x, z) + 0.2, z); box(s.len === 3 ? 3.2 : 2.2, 1.5, 2, s.q === 'jag' ? '#CDBB94' : '#DDD0B2', x, gy(x, z) + 1.1, z); });
  for (const r of ['sw', 's', 'e']) {
    const p = ST(r + ':pile'); if (!p) continue; const heap = V.stones.filter((s) => s.at === 'pile:' + r);
    heap.slice(0, 6).forEach((s, i) => { const x = p.x + (i % 3) * 4 - 4, z = p.z + Math.floor(i / 3) * 3, y = gy(x, z); const b = box(s.len === 3 ? 3.2 : 2.2, 1.4, 2, i === 0 ? '#EADFC4' : '#DDD0B2', x, y + 0.7, z); if (i === 0) { const e = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: '#D8A82A' })); b.add(e); } });
  }
  try { (X.props && X.props.root ? X.props.root : X.scene).add(g); } catch (e) { /* */ }
}

/** "יומן הבנייה" (spec v7 §7; rule 67, Gemini): when a region closes, ~4 seconds of the region's build in fast motion seen from above —
 *  every built piece near the region (h139's site group: the courses, the fill, the safe lines; and v7's heap stones) grows back from
 *  nothing, lowest first, so the wall is seen rising course by course and the valley filling. Only scales the meshes that exist now;
 *  if the world is rebuilt meanwhile the new meshes simply stand full. */
export function journal165(X, r, secs = 4) {
  const R = BOOK.s01.site.regions[r]; if (!R || !X) return false;
  const groups = []; try { if (window.__H139_SH && window.__H139_SH.g) groups.push(window.__H139_SH.g); } catch (e) { /* */ } if (W7.g) groups.push(W7.g);
  const T = X.THREE, v = new T.Vector3(), list = [];
  for (const g of groups) g.traverse((o) => { if (!o.isMesh || o.name === 'h139-road' || o.name === 'h139-board') return; o.getWorldPosition(v); if (Math.hypot(v.x - R.x, v.z - R.z) > 95) return; list.push({ o, y: v.y, s: o.scale.y }); });
  if (!list.length) return false;
  list.sort((a, b) => a.y - b.y); const n = list.length;
  list.forEach((q, i) => { q.d = (secs - 0.7) * (i / n); q.o.scale.y = 0.001; });
  const t0 = performance.now();
  const step = () => { const t = (performance.now() - t0) / 1000; let open = false;
    for (const q of list) { const k = Math.max(0, Math.min(1, (t - q.d) / 0.5)); q.o.scale.y = Math.max(0.001, q.s * k * k * (3 - 2 * k)); if (k < 1) open = true; }
    if (open && t < secs + 2) requestAnimationFrame(step); else for (const q of list) q.o.scale.y = q.s; };
  requestAnimationFrame(step);
  return true;
}
