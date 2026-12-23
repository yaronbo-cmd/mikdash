/* ── havana (ירון 23.12.2026: "הבנה מתוך העולם… איך זה מקדם את הבנייה"; Gemini: a gold shadow of the goal) ── olam/ghost.js — a faint
 * gold shadow of WHAT IS BEING BUILT, standing in its place in the world while a work runs: the child sees the whole thing his work is
 * a part of. withGhost(ACT, build) → the same act registry entry; build(X) → an Object3D (the shadow), added when the act is made and
 * taken away when it ends. ?tnufa=0 (or #tnufa=0) = no shadow.
 *   goldMat(THREE) · ghostBox(THREE, mat, x0, z0, x1, z1, y0, y1) · withGhost(ACT, build)
 */
import { TNU_CUT } from './tnu-skip.js';

export function goldMat(THREE, op = 0.16) {
  return { fill: new THREE.MeshBasicMaterial({ color: 0xFFD86A, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }),
    edge: new THREE.LineBasicMaterial({ color: 0xFFE9A8, transparent: true, opacity: 0.85, depthWrite: false }) };
}
export function ghostBox(THREE, mat, x0, z0, x1, z1, y0, y1) {
  const g = new THREE.Group(), geo = new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0));
  if (mat.fill.opacity > 0) { const m = new THREE.Mesh(geo, mat.fill); m.renderOrder = 5; g.add(m); }
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat.edge); e.renderOrder = 6; g.add(e);
  g.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}
export function withGhost(ACT, build) {
  if (!TNU_CUT) return ACT;
  return {
    ...ACT,
    make(m, X) {
      const a = ACT.make(m, X); if (!a) return a;
      let G = null; try { G = build(X, m); if (G) { G.name = 'havana-ghost'; X.scene.add(G); } } catch (e) { console.warn('[havana] ghost', e && e.message); G = null; }
      const off = () => { if (!G) return; try { X.scene.remove(G); G.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } catch (e) { /* */ } G = null; };
      const end0 = a.end, cancel0 = a.cancel;
      a.end = function (res) { off(); return end0 ? end0.call(this, res) : undefined; };
      a.cancel = function () { off(); return cancel0 ? cancel0.apply(this, arguments) : undefined; };
      return a;
    },
  };
}
/** a gold fence round a rectangle: four thin walls (a ring the eye reads from far, where a line is one pixel) */
export function ghostFence(THREE, mat, x0, z0, x1, z1, y0, y1, th = 0.5) {
  const g = new THREE.Group();
  g.add(ghostBox(THREE, mat, x0, z0 - th / 2, x1, z0 + th / 2, y0, y1), ghostBox(THREE, mat, x0, z1 - th / 2, x1, z1 + th / 2, y0, y1));
  g.add(ghostBox(THREE, mat, x0 - th / 2, z0, x0 + th / 2, z1, y0, y1), ghostBox(THREE, mat, x1 - th / 2, z0, x1 + th / 2, z1, y0, y1));
  return g;
}
