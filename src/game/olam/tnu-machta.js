/* ── tzevet-10 (24.12.2026) ── olam/tnu-machta.js — THE COAL PANS as they were (Tamid 5:5: "נטל את מחתת הכסף ועלה לראש המזבח ופינה את הגחלים
 * הילך והילך וחתה, ירד ועירן לתוך של זהב"). It was a silver disc and a gold disc hanging in the air over the court's floor, and no coal.
 * Now: the second pyre on the altar's top, its dull outer coals and the glowing ones inside; he pushes them aside with the long silver
 * pan, scoops, and is seen again at the ramp's foot, where he tips it into the gold pan in his brother's hands. ?or=0 = as before.
 *   machta10(A, {pyre, pour, FL}) → { frame(dt, D, tilt), aside(n), scoop(), spots } */
import { OR } from './tnu-or.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { coalLook } from './tnu-props.js';
import { lump } from './tnu-even.js';
const rnd = (i) => { const v = Math.sin(i * 77.7 + 5.3) * 43758.5453; return v - Math.floor(v); }, ease = (u) => u * u * (3 - 2 * u), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function machta10(A, o) {
  if (!OR) return null;
  const T = A.T, G = new T.Group(), TOP = 25, P = o.pyre, Q = o.pour, FL = o.FL; A.G.add(G);
  const hot = coalLook(new T.MeshStandardMaterial({ color: '#2A1A14', roughness: 1, emissive: '#FF5A14', emissiveIntensity: 2.2 })), dull = new T.MeshStandardMaterial({ color: '#4A4441', roughness: 1, emissive: '#5A1406', emissiveIntensity: 0.35 }), char = new T.MeshStandardMaterial({ color: '#2B211C', roughness: 1 }), geo = [lump(0.17, 2, 1.8, 1), lump(0.13, 2, 1.8, 2), lump(0.2, 2, 1.8, 4)];
  hot.userData.or = dull.userData.or = false;
  const coal = (m, x, y, z, i, p = G) => { const q = new T.Mesh(geo[i % 3], m); q.position.set(x, y, z); q.rotation.set(rnd(i) * 6, rnd(i + 9) * 6, 0); q.castShadow = true; p.add(q); return q; };
  // the pyre: four charred logs, the glowing coals in the middle, the dull ones over and round them in two halves
  for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.15, 0.17, 2.9, 10), char); l.rotation.z = Math.PI / 2; l.rotation.y = i % 2 ? 0.08 : -0.06; l.position.set(P.x, TOP + 0.16, P.z - 1.05 + i * 0.7); l.castShadow = true; G.add(l); }
  for (let i = 0; i < 60; i++) { const a = rnd(i) * 6.283, d = Math.sqrt(rnd(i + 100)) * 0.95; coal(hot, P.x + Math.cos(a) * d, TOP + 0.2 + 0.42 * (1 - d) * rnd(i + 50), P.z + Math.sin(a) * d, i); }
  const half = [-1, 1].map((s, j) => { const g = new T.Group(); G.add(g); for (let i = 0; i < 34; i++) { const a = (rnd(i + j * 60 + 300) - 0.5) * Math.PI, d = 0.25 + 1.05 * Math.sqrt(rnd(i + j * 60 + 400)); coal(dull, P.x + s * Math.cos(a) * d, TOP + 0.22 + 0.5 * Math.max(0, 1.15 - d), P.z + Math.sin(a) * d, i + j, g); } g.userData = { s, u: 0, on: false }; return g; });
  const light = new T.PointLight('#FF7A30', 6, 9, 1.6); light.position.set(P.x, TOP + 1.1, P.z + 0.4); G.add(light);
  // the two pans: turned by a yoke (yaw) and tipped by an inner one; the pan's mouth is at +x
  const pan = (col, h) => { const y = new T.Group(), t = new T.Group(), k = kliMesh('43-machta-v3', { h, metal: 0.55, onReady: (g) => g.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.map = null; q.material.color.set(col); q.material.roughness = 0.34; q.material.needsUpdate = true; q.castShadow = true; } }) }); k.position.y = -h / 2; t.add(k); y.add(t); G.add(y); const heap = new T.Group(); t.add(heap); return { y, t, heap, L: h * 2.6 }; };
  const sil = pan('#D3D7DC', 0.38), gold = pan('#E3B34A', 0.36);
  for (const [p, n] of [[sil, 16], [gold, 14]]) for (let i = 0; i < n; i++) { const c = coal(hot, 0, 0, 0, i, p.heap); c.position.set(0.12 + 0.72 * rnd(i + 3), -0.1 + 0.16 * rnd(i + 8), (rnd(i + 21) - 0.5) * 0.44); c.scale.setScalar(0.62); c.visible = false; }
  const fly = Array.from({ length: 16 }, (_, i) => { const c = coal(hot, 0, -99, 0, i); c.scale.setScalar(0.6); c.userData.t = -1; return c; }), down = [];
  const V = (g, x, y, z) => { g.updateWorldMatrix(true, false); return new T.Vector3(x, y, z).applyMatrix4(g.matrixWorld); };
  // his own hands: on the handle's end and its middle
  const grip = (k, p) => { k.userData.own7 = true; k.userData.dmutAct = 'idle'; const R = new T.Vector3(), L = new T.Vector3(); k.userData.dmutReach = () => { R.copy(V(p.t, -p.L * 0.44, 0.02, 0)); L.copy(V(p.t, -p.L * 0.2, 0.02, 0)); return { R, L }; }; };
  let at = 'top', jam = 0, push = 0, sc = -1, wait = 0, acc = 0, nf = 0;
  const S = { x: 0 };
  return {
    G, grip, sil, gold,
    aside(n) { const g = half[(n - 1) % 2]; g.userData.on = true; push = 1; S.x = g.userData.s; },
    scoop() { sc = 0; },
    /** the pan sticks in the dull coals (a scoop before they were cleared) */
    stick() { jam = 1; },
    /** where he stands and the camera's place now */
    get at() { return at; },
    frame(dt, D, tilt, k, g) {
      jam = Math.max(0, jam - dt * 1.6); push = Math.max(0, push - dt * 1.1);
      /* what fell on the floor is swept with the coals of the board */
      if (down.length && D.phase !== 'pour' && D.coals && D.coals.length) { const keep = Math.ceil(down.length * D.coals.filter((q) => !q.in).length / D.coals.length); down.forEach((c, i) => { if (i < keep || !c.visible) return; c.userData.off = (c.userData.off || 0) + dt; c.position.x -= dt * 5; c.rotation.z += dt * 9; if (c.userData.off > 0.9) c.visible = false; }); } for (const h of half) if (h.userData.on && h.userData.u < 1) { h.userData.u = Math.min(1, h.userData.u + dt * 1.6); const e = ease(h.userData.u); h.position.set(h.userData.s * 0.95 * e, -0.16 * e, 0); }
      if (sc >= 0 && sc < 1) sc = Math.min(1, sc + dt * 0.95);
      if (at === 'top') {
        k.position.set(P.x + 3.15, TOP, P.z + 0.2); k.rotation.y = -Math.PI / 2; g.visible = false; gold.y.visible = false;
        const sway = Math.sin(push * Math.PI) * 0.75 * S.x, s = sc < 0 ? 0 : sc < 0.45 ? ease(sc / 0.45) : 1, up = sc < 0.45 ? 0 : ease((sc - 0.45) / 0.55);
        sil.y.position.set(P.x + 1.95 - 0.72 * s + 0.5 * up + sway * 0.7 - 0.5 * Math.sin(jam * Math.PI) + 0.05 * Math.sin(jam * 40) * jam, TOP + 0.98 - 0.22 * s + 0.85 * up, P.z + 0.2); sil.y.rotation.y = Math.PI + 0.12 * Math.sin(A.t * 0.9); sil.t.rotation.z = -0.62 + 0.24 * s + 0.36 * up;
        sil.heap.children.forEach((c) => { c.visible = sc > 0.4; }); if (sc >= 1) { wait += dt; if (wait > 0.5) { at = 'foot'; return 'foot'; } }
        return null;
      }
      k.position.set(Q.x, FL, Q.z - 2.35); k.rotation.y = 0; g.visible = true; gold.y.visible = true;
      g.position.set(Q.x - 2.6 + D.aim * 0.5, FL, Q.z); g.rotation.y = Math.PI / 2;
      sil.y.position.set(Q.x, FL + 2.32, Q.z - 1.0); sil.y.rotation.y = -Math.PI / 2; sil.t.rotation.z = 0.06 - 0.95 * tilt;
      gold.y.position.set(Q.x - 0.62 + D.aim * 0.5, FL + 1.32, Q.z); gold.y.rotation.y = 0; gold.t.rotation.z = 0.05;
      const left = Math.ceil(cl(D.silver / 4) * 16), got = Math.ceil(cl(D.gold / 3) * 14); sil.heap.children.forEach((c, i) => { c.visible = i < left; }); gold.heap.children.forEach((c, i) => { c.visible = i < got; });
      if (D.phase === 'pour' && tilt > 0.05 && D.silver > 0) { acc += dt * (4 + 10 * tilt); while (acc > 1) { acc -= 1; const c = fly[nf++ % fly.length], m = V(sil.t, sil.L * 0.48, -0.08, (rnd(nf) - 0.5) * 0.2); c.position.copy(m); c.position.x = Q.x + D.drift * 0.5 + (rnd(nf + 4) - 0.5) * 0.16; c.userData.t = 0; c.userData.in = Math.abs(D.drift - D.aim) < 0.36; } }
      for (const c of fly) if (c.userData.t >= 0) { c.userData.t += dt; c.position.y -= dt * (0.6 + 9 * c.userData.t); c.rotation.x += dt * 6; const floor = c.userData.in ? FL + 1.24 : FL + 0.09; if (c.position.y < floor) { if (!c.userData.in && down.length < 14) { const d = coal(hot, c.position.x + (rnd(nf) - 0.5) * 0.7, FL + 0.08, c.position.z + (rnd(nf + 2) - 0.3) * 0.9, nf); d.scale.setScalar(0.6); down.push(d); } c.position.y = -99; c.userData.t = -1; } }
      light.position.set(Q.x, FL + 2.6, Q.z + 0.6); light.intensity = 5;
      return null;
    },
  };
}

/* ── bamai-2 ── ONE PAN IN HIS HANDS for the lifting of the ash (Tamid 1:4: the silver pan): the same model and the same grip, for an
 * act that moves the pan itself. pan1(A, k) → { y (place, yaw), t (tip: rotation.z the mouth down, rotation.x to a side), heap, L, on(bool) } */
export function pan1(A, k) {
  if (!OR) return null;
  const T = A.T, h = 0.38, y = new T.Group(), t = new T.Group(), heap = new T.Group(), p = { y, t, heap, L: h * 2.6 };
  const hot = coalLook(new T.MeshStandardMaterial({ color: '#2A1A14', roughness: 1, emissive: '#FF5A14', emissiveIntensity: 1.6 })), geo = [lump(0.17, 2, 1.8, 1), lump(0.13, 2, 1.8, 2)]; hot.userData.or = false;
  const m = kliMesh('43-machta-v3', { h, metal: 0.55, onReady: (g) => { g.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.map = null; q.material.color.set('#D3D7DC'); q.material.roughness = 0.34; q.material.needsUpdate = true; q.castShadow = true; } }); } });
  m.position.y = -h / 2; t.add(m); t.add(heap); y.add(t); y.rotation.order = 'YXZ'; A.G.add(y);
  for (let i = 0; i < 16; i++) { const c = new T.Mesh(geo[i % 2], hot); c.position.set(0.12 + 0.72 * rnd(i + 3), -0.1 + 0.16 * rnd(i + 8), (rnd(i + 21) - 0.5) * 0.44); c.scale.setScalar(0.62); heap.add(c); }
  heap.visible = false;
  const R = new T.Vector3(), L = new T.Vector3(); k.userData.own7 = true; k.userData.dmutAct = 'idle';
  k.userData.dmutReach = () => { if (!y.visible) return null; t.updateWorldMatrix(true, false); R.set(-p.L * 0.44, 0.02, 0).applyMatrix4(t.matrixWorld); L.set(-p.L * 0.2, 0.02, 0).applyMatrix4(t.matrixWorld); return { R, L }; };
  return p;
}
