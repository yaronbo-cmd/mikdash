/* ── tnufa (23.12) ── the builders' machines and stores at fixed world addresses (ירון: "תמיד תשווה לגרסה הישנה והשוקקת"; Gemini on
 * build 68 for stages 3–5: "a treadwheel crane over the wall with its rope down, beams and planks and stone carts by the work" — today
 * the material appeared inside the act out of nothing). Static low-poly pieces, shown with the stage's crews (hamon.js), none moves but
 * the crane's wheel. BOOK.hamonProps: [stages, kind, x, z, yaw]; kinds: crane · beams · cart. ?tnufa=0 = none. */
import * as THREE from 'three';
import { MNOF, menof7 } from './menof7.js';   // ── tzevet-10 ── (the crane that works)
import { limeKiln } from './tnu-melacha.js';
export { MNOF };

const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true });
const WOOD = M('#8A6440'), WOOD2 = M('#6E4E30'), STONE = M('#CDBB92'), ROPE = M('#C9A86A');
function bar(G, a, b, r, m) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  const o = new THREE.Mesh(new THREE.BoxGeometry(r * 2, L, r * 2), m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; G.add(o); return o;
}
function crane(G) {
  // local: the wheel at the foot (x 0), the A-frame legs, the boom leaning toward +z with the rope down to a block
  bar(G, [-3, 0, -2], [0, 24, 6], 0.35, WOOD); bar(G, [3, 0, -2], [0, 24, 6], 0.35, WOOD); bar(G, [0, 0, -8], [0, 24, 6], 0.3, WOOD2);
  bar(G, [0, 24, 6], [0, 27, 14], 0.3, WOOD);
  bar(G, [0, 27, 14], [0, 4, 14], 0.07, ROPE); bar(G, [0, 27, 14], [0, 3, -4], 0.07, ROPE);
  const st = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 2.4), STONE); st.position.set(0, 2.8, 14); st.castShadow = true; G.add(st);
  const W = new THREE.Group(); W.position.set(0, 5.3, -4); G.add(W);
  for (const s of [-1.2, 1.2]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(5, 0.22, 6, 20), WOOD2); rim.rotation.y = Math.PI / 2; rim.position.x = s; W.add(rim); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const sp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 10, 0.2), WOOD); sp.rotation.x = a; W.add(sp); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const tr = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 0.5), WOOD); tr.position.set(0, Math.cos(a) * 5, Math.sin(a) * 5); tr.rotation.x = a; W.add(tr); }
  bar(G, [-1.6, 0, -4], [-1.6, 5.3, -4], 0.25, WOOD); bar(G, [1.6, 0, -4], [1.6, 5.3, -4], 0.25, WOOD);
  return W;
}
function beams(G) { for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), j = i % 4; bar(G, [-6, 0.35 + r * 0.7, (j - 1.5) * 0.8], [6, 0.35 + r * 0.7, (j - 1.5) * 0.8], 0.33, i % 2 ? WOOD : WOOD2); } }
function cart(G) {
  const bed = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 7), WOOD2); bed.position.y = 1.6; G.add(bed);
  for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 12), WOOD); w.rotation.z = Math.PI / 2; w.position.set(x, 1.3, z); G.add(w); }
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, 2), STONE); s.position.set(0, 2.6, (i - 1) * 2.2); s.castShadow = true; G.add(s); }
  bar(G, [0, 1.6, 3.5], [0, 1.2, 8], 0.15, WOOD);
}
/** one piece alone (an act's own scene): its group, and the crane's wheel to turn */
export function propMesh(kind) { const G = new THREE.Group(); let wheel = null; if (kind === 'crane') wheel = crane(G); else if (kind === 'beams') beams(G); else if (kind === 'cart') cart(G); return { G, wheel }; }
export function createProps(scene, ground, list, camera = null) {
  const items = [];
  for (const [st, kind, x, z, yaw] of list || []) {
    const G = new THREE.Group(); let wheel = null, m7 = null, kl = null;
    if (kind === 'crane' && MNOF) m7 = menof7(G, x, z);   // ── tzevet-10 ──
    else if (kind === 'crane') wheel = crane(G); else if (kind === 'beams') beams(G); else if (kind === 'cart') cart(G); else if (kind === 'kiln') kl = limeKiln(THREE, G); else continue;
    G.rotation.y = yaw || 0; G.visible = false; G.userData = { st, x, z }; scene.add(G); items.push({ G, st, x, z, wheel, m7, kl, ok: false });
  }
  return {
    sync(want, stg) { for (const I of items) { const on = want && I.st.includes(stg); if (on && !I.ok) { try { const y = ground(I.x, I.z); if (Number.isFinite(y)) { I.G.position.set(I.x, y, I.z); I.ok = true; } } catch (e) { /* */ } } I.G.visible = on && I.ok; } },
    update(dt) { for (const I of items) if (I.G.visible) { if (I.kl) I.kl(I.t = (I.t || 0) + dt); else if (I.m7) I.m7.tick(dt, camera); else if (I.wheel) I.wheel.rotation.x += dt * 0.5; } },
    items,
  };
}
