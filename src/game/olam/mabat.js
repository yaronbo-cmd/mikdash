/* ── mabat (ירון 23.12.2026 19:04 UTC: "הבנה מתוך העולם… להבין מה אני עושה במרחב ואיך זה מקדם את הבנייה"; Gemini: Pan & Return,
 * as Zelda's and Portal's) ── olam/mabat.js — before the first visit of each kind of work in a page: about 2.8 s from high and wide,
 * the whole site with the work's place marked by a gold column of light and a ring on the ground (where in the building it is), then
 * the camera comes down to the hands and the work begins. A tap skips it. ?tnufa=0 (or #tnufa=0) = off.
 *   mabatOn() · beacon(THREE, scene, x, y, z) → { frame(dt), dispose() }
 */
export const mabatOn = () => { try { return !/[?&#]tnufa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } };

import { OR } from './tnu-or.js';
/* ── tzevet-10 ── (object 41: a flat yellow strip sixty amot high): a shaft of soft light that thins out upward and at its sides, a ring with
 * a soft edge on the ground, and on the ring a surveyor's tall pole with a red pennant that flutters */
function softBeacon(T, scene, x, y, z) {
  const g = new T.Group(); g.name = 'mabat-beacon'; g.position.set(x, y, z);
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; im.data[k] = 255; im.data[k + 1] = 226; im.data[k + 2] = 150; im.data[k + 3] = Math.round(255 * f((i + 0.5) / w, 1 - (j + 0.5) / h)); } q.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const t1 = cv(64, 128, (u, v) => Math.pow(Math.max(0, 1 - (2 * u - 1) ** 2), 1.8) * Math.pow(1 - v, 1.3) * Math.min(1, v * 14)), t2 = cv(256, 256, (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return 0.95 * Math.exp(-(((r - 0.8) / 0.055) ** 2)) + 0.22 * Math.max(0, 0.8 - r) * (r < 0.8 ? 1 : 0); });
  const mCol = new T.MeshBasicMaterial({ map: t1, transparent: true, opacity: 0.6, depthWrite: false, fog: false }), mRing = new T.MeshBasicMaterial({ map: t2, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false });
  const col = new T.Mesh(new T.PlaneGeometry(8.5, 60), mCol); col.position.y = 30; col.onBeforeRender = (r, s, cam) => { col.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z); col.updateMatrixWorld(); }; g.add(col);
  const ring = new T.Mesh(new T.PlaneGeometry(16, 16), mRing); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.3; ring.renderOrder = 999; g.add(ring);
  const wood = new T.MeshStandardMaterial({ color: '#8A5E34', roughness: 0.8 }), red = new T.MeshStandardMaterial({ color: '#B8342A', roughness: 0.85, side: T.DoubleSide }), pole = new T.Mesh(new T.CylinderGeometry(0.1, 0.17, 13, 10), wood); pole.position.set(5.6, 6.5, 0); pole.castShadow = true; g.add(pole);
  const fg = new T.PlaneGeometry(4.2, 2.2, 14, 2); { const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + 2.1) / 4.2; P.setXYZ(i, u * 4.2, P.getY(i) * (1 - 0.92 * u), 0); } } const flag = new T.Mesh(fg, red), F0 = fg.attributes.position.array.slice(); flag.position.set(5.65, 11.7, 0); flag.castShadow = true; g.add(flag);
  scene.add(g); let t = 0;
  return {
    frame(dt) { t += dt; const k = 0.5 + 0.5 * Math.sin(t * 3.2), A = fg.attributes.position; mCol.opacity = 0.72 + 0.26 * k; ring.scale.setScalar(1 + 0.12 * k); for (let i = 0; i < A.count; i++) { const u = F0[i * 3] / 4.2; A.setZ(i, u * 0.42 * Math.sin(t * 7 - u * 7)); A.setY(i, F0[i * 3 + 1] - 0.25 * u * u + 0.06 * u * Math.sin(t * 5 - u * 4)); } A.needsUpdate = true; fg.computeVertexNormals(); },
    dispose() { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of [mCol, mRing, wood, red]) m.dispose(); t1.dispose(); t2.dispose(); },
  };
}
export function beacon(THREE, scene, x, y, z) {
  if (OR) return softBeacon(THREE, scene, x, y, z);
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
