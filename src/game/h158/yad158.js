/* ── bamai-3 (25.12.2026) ── h158/yad158.js — hands for the burnt offering's owner, the wood chamber and the first light (report 33 §C1–C2).
 *   olahOwner    the owner holds his lamb while it is looked over, then leans both hands on its head (they were two rings in the air)
 *   etzimMan     the kohen has the next log in his two hands and turns it before his eyes; he carries it where the finger goes
 *   barkaiMen    two men stand and look east; at the lamb one kneels with his hands on it, then holds the golden cup to its mouth
 *                (Tamid 3:4); the two trumpets stand by the memune
 * Each maker gives a function called once a frame; off with ?gova=0. */
import { kohenMesh } from '../h157/kit157.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { blower } from '../olam/tnu-masa.js';
import { go, at, hands } from '../h159/yad159.js';

const FL = 16;
export function olahOwner(A, k, C, L) {   // L: the lamb's place at the gate; it looks west, its head at x − 1.1
  const H = hands(A.T, k); let p = [0, 0];
  k.position.set(L.x + 0.15, FL, L.z - 1.15); k.rotation.y = 0;
  return (dt) => {
    if (C.phase === 'inspect') { const on = go(k, L.x + 0.15, L.z - 1.15, 0, dt, 'idle', 3); H.on = on; H.palm = true; H.R.set(L.x - 0.45, FL + 1.68, L.z - 0.12); H.L.set(L.x + 0.55, FL + 1.68, L.z - 0.12); return; }
    if (C.phase === 'semicha') {
      const on = go(k, L.x - 0.75, L.z - 1.15, -0.25, dt, 'idle', 3); p = ['L', 'R'].map((q, i) => p[i] + ((C.lock[q] ? 1 : 0) - p[i]) * Math.min(1, dt * 9)); H.on = on; H.palm = true;
      H.R.set(L.x - 1.24, FL + 1.95 - 0.2 * p[0], L.z - 0.06); H.L.set(L.x - 0.94, FL + 1.95 - 0.2 * p[1], L.z - 0.04); return;
    }
    H.on = false;
  };
}

/** o: { D, FL, bench, held(), drag(), meshes } */
export function etzimMan(A, o) {
  const k = kohenMesh(A), H = hands(A.T, k), v = new A.T.Vector3(); let t = 0; k.position.set(o.bench.x, o.FL, o.bench.z - 0.8); k.rotation.y = 0.35;
  return (dt) => {
    t += dt; const id = o.held() || (o.D.next() || {}).id, m = id && o.meshes[id], d = o.drag(); let x = o.bench.x, z = o.bench.z - 0.8;
    if (d && o.held()) { const p = A.onPlane(d.x, d.y, { x: 0, y: o.FL + 1.6, z: 0 }); if (p) { x = p.x; z = p.z - 0.85; } }
    const there = go(k, x, z, 0.35, dt, 'idle', 7); H.on = !!m && !o.D.done; if (!H.on) return;
    at(k, v, 0.8, 0, there ? 2.15 + 0.05 * Math.sin(t * 1.4) : 1.75); m.visible = true; m.position.copy(v); m.rotation.set(there ? Math.sin(t * 0.9) * 1.5 : 0, k.rotation.y, Math.PI / 2, 'YXZ');
    at(k, H.R, 0.76, 0.42, v.y - o.FL - 0.1); at(k, H.L, 0.76, -0.42, v.y - o.FL - 0.1);
  };
}

/** o: { D, eye, floor(x, z) → y | null, lambs, cur(), SH } */
export function barkaiMen(A, o) {
  const T = A.T, { D } = o, look = [], v = new T.Vector3();
  for (const [x, z, f, id] of [[7.5, -4.6, 0.12, 'kohen-shura'], [8.6, 3.9, -0.28, 'naar-kehuna']]) { const y = o.floor(o.eye[0] + x, o.eye[2] + z); if (y == null || o.eye[1] - y > 6) continue; const k = kohenMesh(A, { id }); k.position.set(o.eye[0] + x, y, o.eye[2] + z); k.rotation.y = Math.PI / 2 + f; k.userData.own7 = true; look.push(k); }
  const m = kohenMesh(A), H = hands(T, m), cup = kliMesh('51-sefel-v3', { h: 0.42, metal: 1 }); cup.visible = false; A.G.add(cup); m.visible = false;
  const horns = [-1, 1].map((s, i) => { const g = kohenMesh(A); g.position.set(o.SH.x - 3 + s * 2.1, FL, o.SH.z + 3.4); g.visible = false; const tick = blower(A, g, i); return { g, tick }; });
  let was = '';
  return (dt) => {
    const ph = D.phase; look.forEach((k, i) => { k.visible = ph === 'barkai'; k.userData.dmutAct = i === 0 && D.dawn > 0.6 ? 'signal' : 'idle'; });
    for (const h of horns) { h.g.visible = ph === 'blast'; if (h.g.visible && h.tick) h.tick(dt); }
    m.visible = ph === 'lamb' || ph === 'cup'; cup.visible = ph === 'cup'; if (!m.visible) return;
    const l = o.lambs[D.picked != null ? D.picked : o.cur()], x = l.position.x, z = l.position.z; if (was !== ph) { if (!was || was === 'barkai') m.position.set(x, FL, z - 1.4); was = ph; }
    if (ph === 'lamb') { H.on = go(m, x, z - 1.4, 0, dt, 'kneel', 3); H.palm = true; H.L.set(x + 0.5, FL + 1.6, z - 0.12); H.R.set(x - 0.35, FL + 1.66, z - 0.12); return; }
    const on = go(m, x - 1.35, z + 1.55, Math.PI / 2, dt, 'kneel', 3); H.palm = false; at(m, v, on ? 1.12 : 0.8, 0, on ? 1.02 + 0.03 * Math.sin(A.t * 2.2) : 1.7); cup.position.copy(v); cup.rotation.set(0, 0, on ? -0.22 : 0);
    H.on = true; at(m, H.R, on ? 1.08 : 0.76, 0.2, v.y - FL + 0.2); at(m, H.L, on ? 1.08 : 0.76, -0.2, v.y - FL + 0.2);
  };
}
