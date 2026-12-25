/* ── build 158 ── h158/world158.js — what wave 2 leaves in the world, on top of wave 1's (world157.js, unchanged): the תפוח the child
 * heaped on the altar's middle, the second pyre's flame at the SW corner, the parts in a row on the kevesh's west, and the chambers'
 * DELIVERIES seen where they go: the checked wood stacked by the kevesh (for station 7), the checked lamb in its pen, the vessels at the
 * stations. Also עוזר ההר's short clips for the new stations (≤ 3 s each, SEEN in the world: rule 67 r1 of build 157). */
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-10 ──
import * as NISH from '../olam/tnu-nish.js';
import { share } from '../olam/tnu-ezrach.js';
import { BOOK } from '../world/grid.js';
import { helperKohen, initWorld } from '../h157/world157.js';

const S2 = BOOK.sB2, FL = S2.floor, TOP = S2.top;
export const W8 = { g: null, key: '' };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
function group(X) { const g0 = initWorld(X); if (W8.g && W8.g.parent === g0) return W8.g; const T = X.THREE; W8.g = new T.Group(); W8.g.name = 'h158-world'; g0.add(W8.g); W8.key = ''; return W8.g; }
export function sync8(X, M) {
  const g = group(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null, res = (s && s.res) || {}, link = (s && s.link) || {}, helped = (s && s.helped) || [];
  const did = (k) => !!res[k] || helped.includes(k);
  const key = JSON.stringify([did('tapuach'), did('maaracha2'), did('evarim'), link.etzim || 0, link.tlaim || 0, link.kelim || 0, link.tapuach || 0]);
  if (key === W8.key) return; W8.key = key;
  while (g.children.length) g.remove(g.children[0]);
  if (TNUOT) { NISH.w8(T, g, { did, link, S2, TOP, FL }); return; }
  if (did('tapuach')) { const h = Math.max(1.2, Math.min(3.2, (link.tapuach || 2) * 0.9)); const c = new T.Mesh(new T.ConeGeometry(2.2, h, 12), mat(T, '#CFC8BC')); c.position.set(S2.tapuach.x, TOP + h / 2, S2.tapuach.z); g.add(c); }
  if (did('maaracha2')) { const P = S2.maaracha2; for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 2.4, 7), mat(T, '#A7A39C', { emissive: '#FF4A00', emissiveIntensity: 0.4 })); l.rotation.x = Math.PI / 2; l.position.set(P.x - 0.8 + i * 0.8, TOP + 0.3, P.z); g.add(l); } const f = new T.Mesh(new T.ConeGeometry(0.6, 1.4, 8), new T.MeshBasicMaterial({ color: '#FFB050', transparent: true, opacity: 0.8 })); f.position.set(P.x, TOP + 1.1, P.z); f.name = 'h158-flame2'; g.add(f); }
  if (did('evarim')) { const E = S2.evarim; for (let i = 0; i < 9; i++) { const z = E.zTop + (E.zFoot - E.zTop) * (0.52 + i * 0.05); const y = FL + (TOP - FL) * (E.zFoot - z) / (E.zFoot - E.zTop); const b = new T.Mesh(new T.BoxGeometry(0.9, 0.45, 0.7), mat(T, '#E8E0CC')); b.position.set(E.west, y + 0.3, z); g.add(b); } }
  if (link.etzim) { for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 2.6, 7), mat(T, ['#A7A39C', '#6B4A2E', '#8A6A3A'][i % 3])); l.rotation.z = Math.PI / 2; l.position.set(-24, FL + 0.25 + Math.floor(i / 3) * 0.45, 44 + (i % 3) * 0.5); g.add(l); } }
  if (link.tlaim) { const T2 = S2.tlaim; const pen = new T.Mesh(new T.BoxGeometry(3, 0.8, 3), mat(T, '#7A5A3A', { transparent: true, opacity: 0.6 })); pen.position.set(T2.x + 6, FL + 0.4, T2.z); g.add(pen); const l = new T.Mesh(new T.SphereGeometry(0.7, 9, 7), mat(T, '#EEE8DA')); l.scale.set(1.3, 0.85, 0.85); l.position.set(T2.x + 6, FL + 1, T2.z); g.add(l); }
  if (link.kelim) { for (const [x, z] of [[-30, -30], [-36, 26], [-40, 44], [-50, 6]]) { const v = new T.Mesh(new T.CylinderGeometry(0.25, 0.18, 0.6, 10), mat(T, '#D8B84A', { metalness: 0.7 })); v.position.set(x, FL + 0.3, z); g.add(v); } }
}
export function frame8() { const g = W8.g; if (!g) return; if (TNUOT) NISH.tick(g); const f = g.getObjectByName('h158-flame2'); if (f) { const t = performance.now() / 1000; f.scale.set(1, 1 + 0.18 * Math.sin(t * 13), 1); } }
export function clear8() { if (W8.g) { while (W8.g.children.length) W8.g.remove(W8.g.children[0]); W8.key = ''; } }
/** עוזר ההר's clip for a new station: SEEN, fast (≈ 2.6 s) */
export async function helperLive8(X, M, h, wait) {
  const g0 = group(X), T = X.THREE, g = new T.Group(); g.name = 'h158-helper'; g0.add(g);
  const k = helperKohen(T); g.add(k);
  const N = 22, SECS = 2.6, step = SECS * 1000 / N;
  const walk = async (path, each) => { for (let i = 0; i <= N; i++) { const u = i / N, n = path.length - 1, f = Math.min(n - 1e-6, u * n), j = Math.floor(f), t = f - j, a = path[j], b = path[j + 1]; k.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); k.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2; if (each) each(u, i); await wait(step); } };
  try {
    if (h === 'payis') {
      const P = S2.payis; X.shot(P.cam.eye, P.cam.aim, 0.6);
      const ring = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, q = helperKohen(T); q.position.set(P.x + Math.cos(a) * 4, FL, P.z + Math.sin(a) * 4); q.children.forEach((c) => { if (c.isPointLight) c.intensity = 4; }); g.add(q); ring.push(q); }
      k.position.set(P.x, FL, P.z);
      for (let i = 0; i < 10; i++) { ring[i].position.y = FL + 0.6; try { X.play('xpTick', { n: i }); } catch (e) { /* */ } await wait(120); ring[i].position.y = FL; }
      try { X.sparks(ring[3].position.x, FL + 3, ring[3].position.z, 18); X.play('pop'); } catch (e) { /* */ }
      await wait(900);
    } else if (h === 'tapuach') {
      const P = S2.tapuach; X.shot(P.cam.eye, P.cam.aim, 0.6);
      const c = TNUOT ? NISH.ashHeap(T, 2.7, 2, 5) : new T.Mesh(new T.ConeGeometry(2.2, 2, 12), mat(T, '#CFC8BC')); c.position.set(P.x, TOP, P.z); c.scale.setScalar(0.01); g.add(c);
      await walk([[P.x + 5, TOP, P.z + 4], [P.x + 2, TOP, P.z + 2], [P.x - 2, TOP, P.z + 3], [P.x - 3, TOP, P.z - 2]], (u, i) => { c.scale.setScalar(Math.max(0.01, u)); c.position.y = TNUOT ? TOP : TOP + u; if (i % 3 === 0) try { X.dust(P.x, TOP + 0.6, P.z, 3, 1); } catch (e) { /* */ } });
    } else if (h === 'maaracha2') {
      const P = S2.maaracha2; X.shot(P.cam.eye, P.cam.aim, 0.6); k.position.set(P.x + 2, TOP, P.z + 2);
      for (let i = 0; i < 3; i++) { const l = TNUOT ? NISH.logOf(T, 2.4, 0.25, 'teena', 0, i) : new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 2.4, 7), mat(T, '#A7A39C')); if (TNUOT) l.rotation.y = Math.PI / 2; else l.rotation.x = Math.PI / 2; l.position.set(P.x - 0.8 + i * 0.8, TOP + 0.3, P.z); g.add(l); try { X.play('thud'); } catch (e) { /* */ } await wait(450); }
      try { X.sparks(P.x, TOP + 1, P.z, 24); X.play('light'); } catch (e) { /* */ } await wait(900);
    } else if (h === 'barkai') {
      const B = S2.barkai; X.shot([B.eye[0] - 30, B.eye[1] + 14, B.eye[2] + 30], [B.eye[0] + 60, B.eye[1] - 10, B.eye[2]], 0.6); k.position.set(B.eye[0], B.eye[1] - 3, B.eye[2]);
      await wait(1200); try { X.sparks(B.eye[0], B.eye[1], B.eye[2], 26); X.play('fanfare'); X.line('עוזר ההר: "ברקאי!"', 1400); } catch (e) { /* */ } await wait(1200);
    } else if (h === 'evarim') {
      const E = S2.evarim; X.shot(E.cam.eye, E.cam.aim, 0.6);
      await walk([[E.x0 + 4, FL, E.zFoot + 6], [E.x0 + 4, FL + 4, 30], [E.west, FL + 3, 30]], (u, i) => { if (i % 4 === 3) { const z = E.zTop + (E.zFoot - E.zTop) * (0.52 + (i / 4) * 0.08), y = FL + (TOP - FL) * (E.zFoot - z) / (E.zFoot - E.zTop); const b = TNUOT ? share(i % 6) : new T.Mesh(new T.BoxGeometry(0.9, 0.45, 0.7), mat(T, '#E8E0CC')); b.position.set(E.west, y + 0.3, z); g.add(b); try { X.play('thud'); } catch (e) { /* */ } } });
    } else await wait(SECS * 1000);
  } finally { g0.remove(g); }
}
