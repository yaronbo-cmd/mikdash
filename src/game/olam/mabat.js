/* ── mabat (ירון 23.12.2026 19:04 UTC: "הבנה מתוך העולם… להבין מה אני עושה במרחב ואיך זה מקדם את הבנייה"; Gemini: Pan & Return,
 * as Zelda's and Portal's) ── olam/mabat.js — before the first visit of each kind of work in a page: about 2.8 s from high and wide,
 * the whole site with the work's place marked by a gold column of light and a ring on the ground (where in the building it is), then
 * the camera comes down to the hands and the work begins. A tap skips it. ?tnufa=0 (or #tnufa=0) = off.
 *   mabatOn() · beacon(THREE, scene, x, y, z) → { frame(dt), dispose() }
 */
export const mabatOn = () => { try { return !/[?&#]tnufa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } };

export function beacon(THREE, scene, x, y, z) {
  const g = new THREE.Group(); g.name = 'mabat-beacon'; g.position.set(x, y, z);
  const mCol = new THREE.MeshBasicMaterial({ color: 0xFFD86A, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const mRing = new THREE.MeshBasicMaterial({ color: 0xFFE9A8, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 60, 20, 1, true), mCol); col.position.y = 30; g.add(col);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5, 6.4, 40), mRing); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.3; ring.renderOrder = 999; g.add(ring);
  scene.add(g);
  let t = 0;
  return {
    frame(dt) { t += dt; const k = 0.5 + 0.5 * Math.sin(t * 4); mCol.opacity = 0.22 + 0.2 * k; ring.scale.setScalar(1 + 0.25 * k); },
    dispose() { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); mCol.dispose(); mRing.dispose(); },
  };
}
