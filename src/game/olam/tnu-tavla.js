/* ── tzevet-10 (24.12.2026) ── olam/tnu-tavla.js — "a place there was, an amah by an amah, and a slab of marble, and a ring set in it, and a
 * chain on which the keys hung" (Middot 1:9). The slab turns up on its far edge; the pit is dark, the keys lie in it on their chain.
 * (It was a wide block with a plank standing on it, and it rose straight up into the air.) */
import { kliMesh } from '../dmuyot/kelim.js';
export function tavla(T, marble, bronze) {
  const g = new T.Group(), iron = new T.MeshStandardMaterial({ color: '#4A4238', roughness: 0.55, metalness: 0.7 }), stone = new T.MeshStandardMaterial({ color: '#B6AA92', roughness: 0.95 });
  const add = (geo, m, x, y, z, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  for (const [x, z, w, d] of [[0, -0.6, 1.4, 0.16], [0, 0.6, 1.4, 0.16], [-0.62, 0, 0.16, 1.1], [0.62, 0, 0.16, 1.1]]) add(new T.BoxGeometry(w, 0.1, d), stone, x, -0.03, z);   // the rim it sits in, level with the floor (it stood on the floor like a tray)
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 6, 32, 32, 44); r.addColorStop(0, '#0B0908'); r.addColorStop(0.7, '#1C1712'); r.addColorStop(1, '#4A4034'); q.fillStyle = r; q.fillRect(0, 0, 64, 64);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const pit = add(new T.PlaneGeometry(1.1, 1.06), new T.MeshStandardMaterial({ map: tx, roughness: 1 }), 0, 0.012, 0); pit.rotation.x = -Math.PI / 2; pit.castShadow = false;
  const lid = new T.Group(); lid.position.set(-0.53, -0.065, 0); g.add(lid); add(new T.BoxGeometry(1.06, 0.1, 1.04), marble, 0.53, 0.05, 0, lid);
  const boss = add(new T.CylinderGeometry(0.1, 0.12, 0.05, 20), bronze, 0.66, 0.12, 0, lid); void boss; const ring = add(new T.TorusGeometry(0.17, 0.03, 12, 36), bronze, 0.66, 0.15, 0, lid); ring.rotation.x = Math.PI / 2; ring.rotation.y = 0.12;
  const keys = new T.Group(); keys.position.set(0.05, 0.05, 0); g.add(keys);
  for (let i = 0; i < 5; i++) { const k = kliMesh('45-mafteach-v3', { h: 0.11 }), a = -0.7 + i * 0.35, h = new T.Group(); k.position.y = 0.01; h.add(k); h.rotation.y = a + 0.9; h.position.set(-0.05 + 0.04 * i, 0.02 * i, 0.05); keys.add(h); }
  for (let i = 0; i < 9; i++) { const l = add(new T.TorusGeometry(0.05, 0.014, 8, 16), iron, -0.42 + i * 0.075, 0.05 + 0.03 * Math.sin(i), -0.2 + 0.12 * Math.sin(i * 0.7), keys); l.rotation.set(i % 2 ? Math.PI / 2 : 0.3, i * 0.4, 0); l.scale.x = 1.4; }
  return { g, lid, ring, keys, set(k) { lid.rotation.z = 1.75 * Math.max(0, Math.min(1, k)); ring.rotation.y = 0.12 + 1.2 * Math.min(1, k * 3); ring.position.y = 0.15 + 0.13 * Math.min(1, k * 3); keys.visible = keys.userData.taken ? false : k > 0.04; } };
}
