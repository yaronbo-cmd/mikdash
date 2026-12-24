/* ── bamai-3 (25.12.2026) ── h164/yad164.js — hands for the first fruits (report 33 §C6).
 *   bikurimMen   on the road: the ox goes first, the flute beside it, he after them with the basket on his shoulder, two more behind; at the
 *                altar: his two hands on the basket's lips, the kohen's hands under it, and the four move together out, back, up and down
 *                (Bikkurim 3:3, 3:6). They were a drawn basket and three pictures of an ox, a flute and a hand.
 * Off with ?gova=0. */
import { FL, kohenMesh } from './kit164.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { ambientDmut } from '../dmuyot/index.js';
import { go, at, hands } from '../h159/yad159.js';

const gy = (A, x, z) => { try { const y = A.ground(x, z); if (Number.isFinite(y)) return y; } catch (e) { /* */ } return 6; };
/** the basket, full: barley and wheat below, olives and dates, pomegranates, figs on top, grapes round the lip */
function basket(T, gold, h = 0.62) {
  const g = new T.Group(), b = kliMesh('48-teni-v3', { h, metal: gold ? 1 : 0 }), M = (c, r = 0.55) => new T.MeshStandardMaterial({ color: c, roughness: r }), top = h * 0.92, R = h * 0.62; g.add(b);
  const put = (n, r0, y, rad, m, sq = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rad * 9, e = r0 * Math.sqrt((i + 0.5) / n), q = new T.Mesh(new T.SphereGeometry(rad, 10, 8), m); q.position.set(Math.cos(a) * e, y + 0.05 * (1 - e / r0), Math.sin(a) * e); q.scale.y = sq; q.castShadow = true; g.add(q); } };
  put(9, R * 0.95, top - 0.04, 0.1, M('#A32A22', 0.45)); put(12, R * 0.75, top + 0.1, 0.08, M('#4A2A4E', 0.6), 1.15); for (let j = 0; j < 7; j++) { const a = j * 0.9; for (let i = 0; i < 7; i++) { const q = new T.Mesh(new T.SphereGeometry(0.042, 8, 6), M('#3E2348', 0.35)); q.position.set(Math.cos(a) * (R * 1.12) + 0.05 * Math.sin(i * 2.3), top - 0.02 - 0.055 * i, Math.sin(a) * (R * 1.12) + 0.05 * Math.cos(i * 2.9)); g.add(q); } }
  return g;
}
export const NACHCAM = (P) => ({ eye: [P.x + 5.6, FL + 3.9, P.z + 9.6], aim: [P.x + 0.2, FL + 2.0, P.z + 1.4] });
export function bikurimMen(A, S, D0, P) {
  const T = A.T, k = kohenMesh(A, { robe: '#8A6A4A', id: 'ole-regel' }), H = hands(T, k), c = S.k9, C = hands(T, c), pals = [[5.2, -1.4, 'ole-regel-zaken'], [7.8, 0.9, 'olat-regel']].map(([dx, z, id], i) => { const m = kohenMesh(A, { robe: '#6A8A5A', id }), Hm = hands(T, m), b = basket(T, false, 0.5); A.G.add(b); return { m, Hm, b, dx, z, i }; });
  const flt = kohenMesh(A, { robe: '#8A6AA0', id: 'ole-regel-kehe' }), Hf = hands(T, flt), reed = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 1.0, 10), new T.MeshStandardMaterial({ color: '#C9A868', roughness: 0.7 })); A.G.add(reed);
  const ox = new T.Group(); A.G.add(ox); try { ambientDmut(ox, 'shor-masa', 3.4); } catch (e) { /* */ } ox.userData.own7 = true;
  let b = null, kind = null, t = 0, w = new T.Vector3(), o = new T.Vector3(), camT = 0; const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), cam = NACHCAM(P); let shot = false;
  return (dt, D, X) => {
    t += dt; if (kind !== D.basket) { kind = D.basket; if (b) A.G.remove(b); b = basket(T, D.basket === 'zahav', 0.62); A.G.add(b); }
    const road = D.phase === 'carry', near = D.phase === 'read' || D.phase === 'wave' || D.done || D.phase === 'end'; for (const q of pals) { q.m.visible = q.b.visible = road; } flt.visible = reed.visible = ox.visible = road; k.visible = b.visible = road || near;
    if (road) {
      const x = 62 - 36 * D.walked; go(k, x, 0, -Math.PI / 2, dt, 'idle', 5); k.position.y = gy(A, k.position.x, 0); at(k, w, 0.12, 0.42, 3.05); b.position.copy(w); b.rotation.set(0.5 * D.lean, 0, 0); at(k, H.R, 0.3, 0.62, 3.1); at(k, H.L, 0.32, 0.2, 3.3); H.on = true;
      for (const q of pals) { go(q.m, x + q.dx, q.z, -Math.PI / 2, dt, 'idle', 5); q.m.position.y = gy(A, q.m.position.x, q.z); const s = q.i ? 1 : -1; at(q.m, q.b.position, 0.1, 0.4 * s, 2.95); at(q.m, q.Hm.R, 0.3, s > 0 ? 0.6 : 0.1, 3.05); at(q.m, q.Hm.L, 0.3, s > 0 ? 0.15 : -0.6, 3.05); q.Hm.on = true; }
      go(ox, x - 7.4, 1.5, -Math.PI / 2, dt, 'idle', 5); ox.position.y = gy(A, ox.position.x, 1.5); go(flt, x - 3.6, -1.9, -Math.PI / 2, dt, 'idle', 5); flt.position.y = gy(A, flt.position.x, -1.9);
      at(flt, w, 0.34, 0, 2.86); at(flt, o, 1.05, 0.04, 2.35 + 0.04 * Math.sin(t * 3)); reed.position.lerpVectors(w, o, 0.5); reed.quaternion.setFromUnitVectors(up, v.subVectors(o, w).normalize()); Hf.R.lerpVectors(w, o, 0.72); Hf.L.lerpVectors(w, o, 0.42); Hf.on = true;
      camT -= dt; if (camT <= 0) { camT = 0.25; const y = k.position.y; try { X.track([x - 8.6, y + 4.4, 10.2], [x - 1.6, y + 1.9, 0], 2.2, 0.6); } catch (e) { /* */ } } return;
    }
    if (!near) return; if (!shot && D.lv >= 2) { shot = true; try { X.shot(cam.eye, cam.aim, 0.1); } catch (e) { /* */ } }
    k.position.y = c.position.y = FL; go(k, P.x + 1.35, P.z + 1.9, -Math.PI / 2, dt, 'idle', 30); go(c, P.x - 1.05, P.z + 1.9, Math.PI / 2, dt, 'idle', 30);
    if (D.phase === 'read') { at(k, w, 0.12, 0.42, 3.05); b.position.copy(w); at(k, H.R, 0.3, 0.62, 3.1); at(k, H.L, 0.32, 0.2, 3.3); C.on = false; c.userData.dmutAct = 'talk'; return; }   /* (the basket is still on his shoulder while he reads: 3:6) */
    c.userData.dmutAct = 'idle'; const f = A.has('wave'), d = D.phase === 'wave' ? D.kohenDir() : null, s = Math.sin(t * 2.2), h = f ? Math.max(-1, Math.min(1, (f.x - f.x0) / 110)) : 0, j = f ? Math.max(-1, Math.min(1, (f.y0 - f.y) / 110)) : 0, set = D.done && D.phase !== 'wave';
    o.set((f ? 0.5 * h : d === 'out' ? -0.18 * (0.5 + 0.5 * s) : d === 'in' ? 0.18 * (0.5 + 0.5 * s) : 0), (f ? 0.6 * j : d === 'up' ? 0.2 * (0.5 + 0.5 * s) : d === 'down' ? -0.18 * (0.5 + 0.5 * s) : 0), 0); w.set(P.x + 0.15 + o.x, FL + 1.62 + o.y, P.z + 1.9); b.rotation.set(0, 0, 0); if (set) w.set(P.x + 0.1, FL + 0.05, P.z + 0.7);
    b.position.x += (w.x - b.position.x) * Math.min(1, dt * 9); b.position.y += (w.y - b.position.y) * Math.min(1, dt * 9); b.position.z += (w.z - b.position.z) * Math.min(1, dt * 9); const p = b.position; H.on = C.on = !set; H.R.set(p.x + 0.22, p.y + 0.6, p.z - 0.4); H.L.set(p.x + 0.22, p.y + 0.6, p.z + 0.4); C.R.set(p.x - 0.12, p.y + 0.02, p.z + 0.26); C.L.set(p.x - 0.12, p.y + 0.02, p.z - 0.26); C.palm = true;
  };
}

/* ── Hakhel: the five stand on the platform in their own clothes; the scroll goes from two hands to two hands, and the king reads it to the
 *   nation from the platform's edge (Sotah 7:8). They were five pictures and a paper strip on the glass ── */
const WHO5 = { chazan: 'levi-shoer', rosh: 'ole-regel-zaken', segan: 'kohen-memune', kg: 'kohen-gadol-zahav', king: 'menahel-avoda' };
export const HAKCAM = (B, y) => ({ eye: [B.x + 11.2, y + 6.1, B.z + 4.6], aim: [B.x + 0.7, y + 3.9, B.z] });
export function hakhelMen(A, S, D0, B, floor) {
  const T = A.T, Y = floor + 2.14, X0 = B.x + 0.7, M = D0.stand.map((who, i) => { const k = kohenMesh(A, { id: WHO5[who], robe: who === 'segan' || who === 'kg' ? undefined : '#6A4A8A' }), z = B.z - (i - 2) * 1.22; k.position.set(X0, Y, z); k.rotation.y = Math.PI / 2; return { who, k, z, H: hands(T, k), u: 0 }; });
  const roll = kliMesh('41-megila-v4', { len: 1.05 }); A.G.add(roll); const gold = new T.MeshStandardMaterial({ color: '#E6B94A', metalness: 1, roughness: 0.25 }), crown = new T.Group(); crown.add(new T.Mesh(new T.CylinderGeometry(0.33, 0.31, 0.16, 28, 1, true), gold)); gold.side = T.DoubleSide; for (let i = 0; i < 8; i++) { const c = new T.Mesh(new T.ConeGeometry(0.06, 0.2, 6), gold), a = i * Math.PI / 4; c.position.set(Math.cos(a) * 0.33, 0.17, Math.sin(a) * 0.33); crown.add(c); } A.G.add(crown);
  let hx = null, t = 0, set = false; const p = new T.Vector3(), w = new T.Vector3(); const show = (on) => { for (const m of M) m.k.visible = on; roll.visible = crown.visible = on; }; show(false);
  S.fig9 = (i) => A.scr(M[i].k.position.x, Y + 2.0, M[i].k.position.z);
  return (dt, D, X) => {
    t += dt; const on = D.phase === 'handoff' || D.phase === 'read' || (D.done && set); show(on); if (!on) return; if (!set) { set = true; const c = HAKCAM(B, floor); try { X.shot(c.eye, c.aim, 1.2); } catch (e) { /* */ } }
    const read = D.phase === 'read' || D.done, hi = M.findIndex((m) => m.who === D.holder()), f = A.has('scroll'), h = M[Math.max(0, hi)]; let to = h.z, near = null;
    if (f && !read) { const a = S.fig9(0), b = S.fig9(4), u = Math.max(0, Math.min(1, (f.x - a.x) / ((b.x - a.x) || 1))); to = M[0].z + (M[4].z - M[0].z) * u; let d = 1; for (const m of M) if (m !== h && Math.abs(m.z - to) < d) { d = Math.abs(m.z - to); near = m; } }
    if (hx == null) hx = to; hx += (to - hx) * Math.min(1, dt * (f ? 12 : 5)); const king = M.find((m) => m.who === 'king');
    for (const m of M) {
      const mine = m === h, get = m === near, x = read ? (m === king ? X0 + 1.75 : X0 - 0.7) : X0 + (mine ? 0.12 : 0), z = read && m === king ? B.z : m.z, yaw = read ? Math.PI / 2 : mine || get ? Math.atan2(1.1, (get ? h.z : near ? near.z : m.z) - m.z) : Math.atan2(1.6, (h.z - m.z) * 0.6); go(m.k, x, z, yaw, dt, 'idle', 2.2); m.k.position.y = Y;
      m.H.on = mine || get || !read; if (!mine && !get) { at(m.k, m.H.R, 0.42, 0.06, 1.98); at(m.k, m.H.L, 0.42, -0.06, 1.9); m.H.on = !read; }   /* (whose turn has not come keeps his hands folded) */
      if (read && m !== king) m.k.userData.dmutAct = D.read > 5 && m.who !== 'chazan' ? 'bless' : 'idle';
    }
    if (read) { at(king.k, p, 0.72, 0, 2.1 + 0.02 * Math.sin(t * 1.4)); king.H.on = true; } else p.set(X0 + 0.78, Y + 2.0 + 0.02 * Math.sin(t * 1.6), hx); roll.position.set(p.x, p.y - 0.1, p.z); roll.rotation.y = Math.PI / 2; const z = p.z;
    const give = near ? 0.24 : 0.34; if (!read && near) { const s = Math.sign(near.z - h.z) || 1; h.H.R.set(p.x - 0.05, p.y - 0.12, z - s * give); h.H.L.set(p.x - 0.05, p.y - 0.12, z - s * 0.05); near.H.R.set(p.x - 0.05, p.y - 0.12, z + s * give); near.H.L.set(p.x - 0.05, p.y - 0.12, z + s * 0.08); } else { const q = read ? king : h; q.H.R.set(p.x - 0.06, p.y - 0.1, z + 0.36); q.H.L.set(p.x - 0.06, p.y - 0.1, z - 0.36); }
    at(king.k, w, 0.04, 0, 3.5); crown.position.copy(w);
  };
}

/* ── the chamber of the shekels: he comes in with his hands open before him and his sleeves shaken, so that all see they are empty
   (Shekalim 3:2); then he bends to the great box and lifts from it to the small one, both hands ── */
export function kupotMan(A, S, KU, Y) {
  const T = A.T, k = S.k, H = hands(T, k), x = KU.lishka.x + 2.4, z = KU.lishka.z + 2.6, big = kliMesh('48-teni-v3', { h: 1.15 }), small = kliMesh('48-teni-v3', { h: 0.75 }), silver = new T.MeshStandardMaterial({ color: '#D5DAE2', roughness: 0.35, metalness: 0.7 }), heap = [];
  for (const [g, dx, r, n] of [[big, -1.15, 0.5, 26], [small, 1.15, 0.32, 14]]) { g.position.set(x + dx, Y, z + 0.95); A.G.add(g); const q = new T.Group(); for (let i = 0; i < n; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.025, 12), silver), a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n); c.position.set(Math.cos(a) * d, 0.1 * (1 - d / r), Math.sin(a) * d); c.rotation.set(0.4 * Math.sin(i * 3), 0, 0.4 * Math.cos(i * 5)); q.add(c); } q.position.set(x + dx, Y + (dx < 0 ? 1.0 : 0.62), z + 0.95); A.G.add(q); heap.push(q); }
  const hand = new T.Group(); for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.025, 12), silver); c.position.set(0.13 * Math.cos(i * 2.4), 0.03 * (i % 3), 0.13 * Math.sin(i * 2.4)); hand.add(c); } A.G.add(hand); k.position.set(x, Y, z); k.rotation.y = 0; let t = 0;
  return (dt, D) => {
    t += dt; go(k, x, z, 0, dt); k.position.y = Y; const fill = D.phase === 'fill' || D.phase === 'pick', dip = A.has('scoop'); H.palm = true; hand.visible = false;
    if (fill) { const c = dip ? (t * 0.55) % 1 : 0, u = c < 0.5 ? 0 : c < 0.85 ? (c - 0.5) / 0.35 : 1 - (c - 0.85) / 0.15, down = dip ? 0.5 + 0.5 * Math.cos((c < 0.5 ? c / 0.5 : (c - 0.5) / 0.5) * Math.PI * 2) : 0.5, cx = x - 0.95 + 1.9 * u, cy = Y + 1.95 - 0.75 * (1 - down) * (c < 0.5 ? 1 : 0.6); H.R.set(cx - 0.17, cy, z + 0.85); H.L.set(cx + 0.17, cy, z + 0.85); hand.visible = dip && c > 0.25 && c < 0.8; hand.position.set(cx, cy + 0.1, z + 0.87); }
    else { const sh = 0.09 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9)); at(k, H.R, 0.7, 0.62, 2.05 + sh); at(k, H.L, 0.7, -0.62, 2.05 - sh); }
    heap[1].visible = D.ki > 0 || (D.phase === 'fill' && D.lvl > 0.15);
  };
}
