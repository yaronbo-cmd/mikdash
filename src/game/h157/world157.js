/* ── build 157 ── h157/world157.js — what the shift leaves in the world (§1.1 "links between the stations are physical"): the ash the
 * child set east of the kevesh, the pyre he built on the altar's east (the card's parts burn on it), the altar's fire, the moon's night.
 * Drawn from the shift's save (M.link(), M.shift().res) on every sync; a new shift starts clean. Not an act: its own group in the props. */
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
  // the ash east of the kevesh (the child's, or the helper's)
  if (res.deshen || helped.includes('deshen')) { const a = new T.Mesh(new T.ConeGeometry(0.8, 0.5, 9), mat(T, '#CFC8BC')); a.position.set(SB.deshen.place.x, FL + 0.25, SB.deshen.place.z); g.add(a); }
  // the pyre (the child's layout; the helper's: the gold template)
  const pyre = link.pyre || ((res.maaracha || helped.includes('maaracha')) ? [[0.5, 2.1, 3.7, 5.3, 6.9].map((x) => ({ x, w: 'teena' })), [2.1, 3.7, 5.3].map((x) => ({ x, w: 'egoz' }))] : null);
  if (pyre) {
    for (const [L, row] of pyre.entries()) for (const q of row) {
      const m = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, MAR.LEN * U, 7), mat(T, BARK[q.w] || '#8A6A3A', { emissive: '#FF4A00', emissiveIntensity: 0.35 }));
      if (L === 0) { m.rotation.z = Math.PI / 2; m.position.set(P.x, TOP + 0.26, P.z + (q.x - MAR.BED / 2) * U); } else { m.rotation.x = Math.PI / 2; m.position.set(P.x - (q.x - MAR.BED / 2) * U, TOP + 0.74, P.z); }
      g.add(m);
    }
    const f = new T.PointLight('#FF8A3A', 120, 26, 1.6); f.position.set(P.x, TOP + 3, P.z); g.add(f);
    const flame = new T.Mesh(new T.ConeGeometry(1.2, 2.6, 8), new T.MeshBasicMaterial({ color: '#FFB050', transparent: true, opacity: 0.8 })); flame.position.set(P.x, TOP + 1.9, P.z); flame.name = 'h157-flame'; g.add(flame);
  }
}
export function frameWorld(dt) { const g = W7.g; if (!g) return; const f = g.getObjectByName('h157-flame'); if (f) { const t = performance.now() / 1000; f.scale.set(1, 1 + 0.15 * Math.sin(t * 11) + 0.08 * Math.sin(t * 23), 1); } void dt; }
export function clearWorld() { if (W7.g) { while (W7.g.children.length) W7.g.remove(W7.g.children[0]); W7.key = ''; } }
