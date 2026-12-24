/* ── tzevet-5 (24.12.2026) ── olam/tnu-petach.js — THE OPENING OF EVERY SHIFT IS SEEN (list 05, rule R29).
 * Before: the camera looked from outside at a closed wall, and the memune, the wicket and the kohanim stood behind it. Now the eye is in
 * the court, before Beit HaMoked's small gate to it (Middot 1:7: "ואחד פתוח לעזרה … פשפש קטן היה לו"). Four young kohanim sit round the
 * fire (Tamid 1:1); the memune knocks with his own hand; the child taps the wicket, it swings on its hinge, the fire's light falls
 * out, they rise, come out one by one and part in two companies, a torch in each (Tamid 1:3). ?pB=0 = as before.
 *   open7(X, root, w, FL, helperKohen) → { knock(), out() → Promise, stop() } or null */
import * as THREE from 'three';
import { PB } from './tnu-pb.js';

const FIRE = [-160, -70.5], SEAT = [0.25, 0.8, 2.1, 2.75], HINGE = [-158.05, -58.4];
const turn = (g, x, z, k = 1) => { const y = Math.atan2(x - g.position.x, z - g.position.z) - Math.PI / 2; let e = y - g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y += e * k; };
export function open7(X, root, w, FL, helperKohen) {
  if (!PB) return null;
  const T = THREE, wood = new T.MeshStandardMaterial({ color: '#8A5A30', roughness: 0.8 }), dark = new T.MeshStandardMaterial({ color: '#5E3A1E', roughness: 0.85 }), iron = new T.MeshStandardMaterial({ color: '#4A4540', roughness: 0.5, metalness: 0.7 });
  const box = (m, x0, y0, z0, x1, y1, z1, g) => { const o = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // the gate's own leaves, shut, with the small wicket in the eastern one
  const zf = HINGE[1], leaf = (g, x0, x1, y0, y1, ox) => { const n = Math.max(2, Math.round((x1 - x0) / 0.5)), s = (x1 - x0) / n; for (let i = 0; i < n; i++) box(i % 2 ? wood : dark, x0 + i * s - ox + 0.012, y0, -0.1, x0 + (i + 1) * s - ox - 0.012, y1, 0.1, g); for (const y of [y0 + 0.5, y1 - 0.5]) box(iron, x0 - ox, y - 0.09, 0.1, x1 - ox, y + 0.09, 0.15, g); };
  const fix = new T.Group(); fix.position.set(0, FL, zf); root.add(fix); leaf(fix, -162, -159.95, 0, 7.6, 0); leaf(fix, -159.95, -158, 4.75, 7.6, 0);
  const wk = new T.Group(); wk.position.set(HINGE[0], FL, zf); root.add(wk); leaf(wk, -159.92, -158.08, 0.05, 4.7, HINGE[0]);
  const ring = new T.Mesh(new T.TorusGeometry(0.17, 0.035, 8, 18), iron); ring.position.set(-1.55, 2.2, 0.17); wk.add(ring);
  const glow = new T.PointLight('#FF9A40', 60, 26, 1.5); glow.position.set(FIRE[0], FL + 3.2, FIRE[1] + 3); root.add(glow);
  const mem = helperKohen(T), men = SEAT.map((a, i) => { const g = helperKohen(T); g.position.set(FIRE[0] + Math.cos(a * 1) * 3.6, FL, FIRE[1] + Math.sin(a) * 3.6 - 0.2); turn(g, FIRE[0], FIRE[1]); g.userData.dmutAct = 'sit'; if (i % 2) for (const c of g.children.slice()) if (c.isPointLight) g.remove(c); root.add(g); return g; });
  mem.position.set(w.x + 0.5, FL, w.z + 1.75); turn(mem, w.x, w.z - 1); root.add(mem);
  for (const c of mem.children) if (c.isPointLight) c.intensity = 4;   // (a step from the planks: 30 burned them white)
  // his fist on the planks: two knocks, a rest
  const R = new T.Vector3(); let t = 0, knocking = false, opened = 0, going = null, live = true, prev = performance.now(), hit = 0;
  mem.userData.dmutReach = () => { if (!knocking) return null; const c = t % 1.9, u = c < 0.9 ? Math.abs(Math.sin(c / 0.45 * Math.PI)) : 0.8; R.set(mem.position.x - 0.35, FL + 2.75, w.z + 0.3 + 0.55 * u); return { R, L: null }; };
  const torch = (g) => { const s = new T.Group(); const st = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 1.5, 8), dark); st.position.y = 0.2; const f = new T.Mesh(new T.ConeGeometry(0.16, 0.5, 8), new T.MeshBasicMaterial({ color: '#FFB040' })); f.position.y = 1.2; s.add(st, f); root.add(s); const q = new T.Vector3(); g.userData.dmutReach = () => { const y = g.rotation.y + Math.PI / 2; q.set(g.position.x + Math.sin(y) * 0.6 - Math.cos(y) * 0.35, FL + 2.5, g.position.z + Math.cos(y) * 0.6 + Math.sin(y) * 0.35); s.position.copy(q); f.scale.y = 1 + 0.25 * Math.sin(t * 13 + g.id); return { R: q, L: null }; }; s.position.set(0, -50, 0); };
  const tick = (now) => {
    if (!live) return; requestAnimationFrame(tick); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; t += dt;
    glow.intensity = 60 + 14 * Math.sin(t * 7) + 8 * Math.sin(t * 17);
    if (knocking) { const k = Math.floor((t % 1.9) / 0.45) + 10 * Math.floor(t / 1.9); if (t % 1.9 < 0.9 && k !== hit) { hit = k; try { X.play('thud'); } catch (e) { /* */ } } }
    if (going != null) {
      going += dt; opened = Math.min(1, opened + dt * 1.1); wk.rotation.y = 1.75 * opened * (2 - opened);   // (it swings in, toward the hall)
      if (going > 0.3) { const tx = w.x + 3.4, tz = w.z + 2.6, dx = tx - mem.position.x, dz = tz - mem.position.z, d = Math.hypot(dx, dz); if (d > 0.1) { turn(mem, tx, tz, 0.2); mem.position.x += dx / d * Math.min(d, 2.4 * dt); mem.position.z += dz / d * Math.min(d, 2.4 * dt); mem.userData.dmutAct = null; } else { turn(mem, w.x, w.z, 0.12); mem.userData.dmutAct = 'signal'; } }
      men.forEach((g, i) => {
        const s = going - 0.9 - i * 1.05; if (s < 0) { if (going > 0.4 + i * 0.3) { g.userData.dmutAct = null; turn(g, w.x, w.z, 0.08); } return; }
        const P = g.userData.path || (g.userData.path = [[w.x - 0.1, -61.5], [w.x - 0.1, -56.6], i % 2 ? [-171 + i, -50 + i * 0.6] : [-147 - i, -49 + i * 0.8]]), q = P[0]; if (!q) return;
        const dx = q[0] - g.position.x, dz = q[1] - g.position.z, d = Math.hypot(dx, dz), v = 3.1 + 0.25 * (i % 3); if (d < 0.25) { P.shift(); return; }
        turn(g, q[0], q[1], 0.18); g.position.x += dx / d * Math.min(d, v * dt); g.position.z += dz / d * Math.min(d, v * dt); g.userData.dmutAct = null;
      });
    }
  };
  requestAnimationFrame(tick); torch(men[0]); torch(men[1]);
  return { knock() { knocking = true; }, stop() { live = false; }, out() { knocking = false; going = 0; return new Promise((r) => setTimeout(r, 7200)); } };
}
