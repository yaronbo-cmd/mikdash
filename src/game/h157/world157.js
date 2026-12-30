/* ── build 157 ── h157/world157.js — what the shift leaves in the world (§1.1 "links between the stations are physical"): the ash the
 * child set east of the kevesh, the pyre he built on the altar's east (the card's parts burn on it), the altar's fire, the moon's night.
 * Drawn from the shift's save (M.link(), M.shift().res) on every sync; a new shift starts clean. Not an act: its own group in the props. */
import { machta29 } from '../olam/kelim-olam.js';   // ── kelim29 ── (the silver pan we own)
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-10 ──
import * as NISH from '../olam/tnu-nish.js';
import { OLD } from '../olam/kiyor12.js';   // ── maavar ──
import { panMesh } from '../olam/tnu-props.js';
import { BOOK } from '../world/grid.js';
import { ownPyre } from '../olam/tnu-beit.js';
import { ambientDmut } from '../dmuyot/index.js';   // ── m168d ──
import { dmutOn, GOVA } from '../dmuyot/gova.js';   // ── m168d ──
import { SB, TOP, FL } from './kit157.js';
import { MAR } from './m-maaracha.js';

export const W7 = { g: null, X: null, key: '' };
const U = 0.55, P = SB.maaracha;
const BARK = { teena: '#9A9690', egoz: '#6B4A2E', shemen: '#8A6A3A' };
export function initWorld(X) {
  if (W7.g && W7.g.parent) return W7.g;
  const T = X.THREE, g = new T.Group(); g.name = 'h157-world';
  try { X.props.root.add(g); } catch (e) { X.scene.add(g); }
  W7.g = g; W7.X = X; W7.key = '';
  return g;
}
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
/** redraw from the shift (only when it changed) */
export function sync(X, M) {
  const g = initWorld(X), T = X.THREE;
  const s = M && M.shift ? M.shift() : null;
  const link = (s && s.link) || {}, res = (s && s.res) || {};
  const key = JSON.stringify([!!res.deshen, !!res.maaracha, link.pyre || null, (s && s.helped) || []]);
  if (key === W7.key) return; W7.key = key;
  while (g.children.length) g.remove(g.children[0]);
  const helped = (s && s.helped) || [];
  if (TNUOT && OLD) try { const K = BOOK.s12 && BOOK.s12.kiyor; if (K) { let y = X.ground(K.x, K.z); if (!Number.isFinite(y) || y > K.y0) y = FL; NISH.kan(T, g, K.x, K.z, y, K.y0, K.r0, BOOK.s12.pit && BOOK.s12.pit.box); /* ── maavar ── the good laver brings its own stone: h135/world.js */ } } catch (e) { /* */ }
  // the ash east of the kevesh (the child's, or the helper's)
  const ash7 = !!res.deshen || helped.includes('deshen');
  if (!TNUOT && ash7) { const a = new T.Mesh(new T.ConeGeometry(0.8, 0.5, 9), mat(T, '#CFC8BC')); a.position.set(SB.deshen.place.x, FL + 0.25, SB.deshen.place.z); g.add(a); }
  // the pyre (the child's layout; the helper's: the gold template)
  const pyre = link.pyre || ((res.maaracha || helped.includes('maaracha')) ? [[0.5, 2.1, 3.7, 5.3, 6.9].map((x) => ({ x, w: 'teena' })), [2.1, 3.7, 5.3].map((x) => ({ x, w: 'egoz' }))] : null);
  ownPyre(X, !!pyre);   // ── tzevet-5 ── (his own pyre in the model's place)
  if (TNUOT) NISH.w7(T, g, { ash: ash7, pyre, D: SB.deshen, P, TOP, FL, U, MAR });
  if (pyre) {
    if (!TNUOT) for (const [L, row] of pyre.entries()) for (const q of row) {
      const m = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, MAR.LEN * U, 7), mat(T, BARK[q.w] || '#8A6A3A', { emissive: '#FF4A00', emissiveIntensity: 0.35 }));
      if (L === 0) { m.rotation.z = Math.PI / 2; m.position.set(P.x, TOP + 0.26, P.z + (q.x - MAR.BED / 2) * U); } else { m.rotation.x = Math.PI / 2; m.position.set(P.x - (q.x - MAR.BED / 2) * U, TOP + 0.74, P.z); }
      g.add(m);
    }
    const f = new T.PointLight('#FF8A3A', 120, 26, 1.6); f.position.set(P.x, TOP + 3, P.z); g.add(f);
    if (TNUOT) return;
    const flame = new T.Mesh(new T.ConeGeometry(1.2, 2.6, 8), new T.MeshBasicMaterial({ color: '#FFB050', transparent: true, opacity: 0.8 })); flame.position.set(P.x, TOP + 1.9, P.z); flame.name = 'h157-flame'; g.add(flame);
  }
}
export function frameWorld(dt) { const g = W7.g; if (!g) return; if (TNUOT) NISH.tick(g); const f = g.getObjectByName('h157-flame'); if (f) { const t = performance.now() / 1000; f.scale.set(1, 1 + 0.15 * Math.sin(t * 11) + 0.08 * Math.sin(t * 23), 1); } void dt; }
export function clearWorld() { if (W7.g) { while (W7.g.children.length) W7.g.remove(W7.g.children[0]); W7.key = ''; } }
/* ── rule 67 r1 (Gemini 7.6, ChatGPT 8.4): the mountain's helper is SEEN doing the work, in fast motion, in the world — not a caption.
 *  deshen: a kohen with the pan walks from the heap over the altar's top, down the kevesh to the place east of it, and the ash heap
 *  grows there under him; maaracha: the logs land one by one on the altar's east, the lower row then the bridges, and the flame rises. */
export function helperKohen(T) {
  // ── m168o ── (ירון 16.12: "להעיף לגמרי מהקוד"): the old cylinder body is deleted; a Meshy kohen (each one another face, in turn)
  // stands in the group; this helper faces +x (callers turn it by atan2(dx, dz) − π/2), so the Meshy one (facing +z) is turned a quarter
  const g = new T.Group();
  const light = new T.PointLight('#FFB35C', 30, 14, 1.6); light.position.y = 2.6; g.add(light);
  try { const F = ambientDmut(g, HELPER_IDS[(HN++) % HELPER_IDS.length], GOVA.kit); F.root.rotation.y = Math.PI / 2; g.userData.dmut = F.id; } catch (e) { /* */ }
  // ── /m168d ──
  return g;
}
const HELPER_IDS = ['kohen-shura', 'naar-zakan-kehuna', 'naar-kehuna'];   // ── m168d ──
let HN = 0;
const lerpPath = (pts, u) => { const n = pts.length - 1, f = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(f), t = f - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export async function helperLive(X, M, h, wait) {
  const g0 = initWorld(X), T = X.THREE, g = new T.Group(); g.name = 'h157-helper'; g0.add(g);
  const k = helperKohen(T); g.add(k);
  const SECS = 1.4, N = 18;   // (rule 67 r2, Gemini: Pikmin / Cult of the Lamb — a quick clear result, ~1.4 s, not every log in its own beat)
  try {
    if (h === 'deshen') {
      const D = SB.deshen, path = [[D.heap.x, TOP, D.heap.z], [D.heap.x - 2, TOP, 10], [D.heap.x - 2, FL, 40], [D.place.x, FL, D.place.z]];
      const pan = TNUOT ? new T.Group().add(machta29(1.6, true) || panMesh(T, 0.4, 0.2, '#B9BEC6', 0.7), NISH.coals(T, 0.7, 2, 18)) : new T.Mesh(new T.BoxGeometry(0.7, 0.12, 0.5), mat(T, '#B88A4A', { metalness: 0.6, emissive: '#FF6A20', emissiveIntensity: 0.25 })); pan.position.set(0.7, 1.4, 0); k.add(pan);
      const ash = TNUOT ? NISH.ashHeap(T, 0.95, 0.42, 3) : new T.Mesh(new T.ConeGeometry(0.8, 0.5, 9), mat(T, '#CFC8BC')); ash.position.set(D.place.x, FL + (TNUOT ? 0 : 0.25), D.place.z); ash.scale.setScalar(0.01); g.add(ash);
      X.shot(D.down.eye, D.down.aim, 0.6);
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = lerpPath(path, Math.min(1, u * 1.15)); k.position.set(p[0], p[1], p[2]);
        const q = lerpPath(path, Math.min(1, u * 1.15 + 0.03)); k.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]) - Math.PI / 2;
        if (u > 0.85) { const s = Math.min(1, (u - 0.85) / 0.15); ash.scale.setScalar(Math.max(0.01, s)); if (i % 2 === 0) { try { X.dust(D.place.x, FL + 0.5, D.place.z, 4, 0.8); } catch (e) { /* */ } } }
        await wait(SECS * 1000 / N);
      }
      try { X.play('thud'); } catch (e) { /* */ }
    } else {
      const P = SB.maaracha, logs = [];
      X.shot(P.cam.eye, P.cam.aim, 0.6);
      k.position.set(P.x + 3, TOP, P.z + 3); k.rotation.y = Math.PI;
      const lay = [...[0.5, 2.1, 3.7, 5.3, 6.9].map((x) => [0, x]), ...[2.1, 3.7, 5.3].map((x) => [1, x])];
      for (let i = 0; i < lay.length; i++) {
        const [L, x] = lay[i];
        const m = TNUOT ? NISH.logOf(T, MAR.LEN * U, 0.24, L ? 'egoz' : 'teena', 0, i) : new T.Mesh(new T.CylinderGeometry(0.24, 0.24, MAR.LEN * U, 7), mat(T, L ? '#6B4A2E' : '#9A9690', { emissive: '#FF4A00', emissiveIntensity: 0.05 }));
        if (TNUOT) { m.rotation.y = L ? Math.PI / 2 : 0; if (L) m.position.set(P.x - (x - MAR.BED / 2) * U, TOP + 0.7, P.z); else m.position.set(P.x, TOP + 0.24, P.z + (x - MAR.BED / 2) * U); } else if (L === 0) { m.rotation.z = Math.PI / 2; m.position.set(P.x, TOP + 0.26, P.z + (x - MAR.BED / 2) * U); } else { m.rotation.x = Math.PI / 2; m.position.set(P.x - (x - MAR.BED / 2) * U, TOP + 0.74, P.z); }
        g.add(m); logs.push(m); k.position.z = P.z + (x - MAR.BED / 2) * U + 1.4;
        try { X.play('thud'); X.dust(m.position.x, m.position.y, m.position.z, 4, 0.6); } catch (e) { /* */ }
        await wait(SECS * 1000 / (lay.length + 3));
      }
      for (const m of logs) (m.userData.bark || m.material).emissiveIntensity = TNUOT ? 0.12 : 0.35;
      try { X.play('light'); X.sparks(P.x, TOP + 1.5, P.z, 24); } catch (e) { /* */ }
      await wait(SECS * 1000 / (lay.length + 3) * 2);
    }
  } finally { g0.remove(g); }
}
