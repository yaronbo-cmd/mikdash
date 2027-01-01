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
export const NACHCAM = (P) => ({ eye: [P.x + 5.6, FL + 3.9, P.z + 12.3], aim: [P.x + 0.2, FL + 2.0, P.z + 4.1] });
export function bikurimMen(A, S, D0, P) {
  const T = A.T, k = kohenMesh(A, { robe: '#8A6A4A', id: 'ole-regel' }), H = hands(T, k), c = S.k9, C = hands(T, c), pals = [[5.2, -1.4, 'ole-regel-zaken'], [7.8, 0.9, 'olat-regel']].map(([dx, z, id], i) => { const m = kohenMesh(A, { robe: '#6A8A5A', id }), Hm = hands(T, m), b = basket(T, false, 0.5); A.G.add(b); return { m, Hm, b, dx, z, i }; });
  const flt = kohenMesh(A, { robe: '#8A6AA0', id: 'ole-regel-kehe' }), Hf = hands(T, flt), reed = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 1.0, 10), new T.MeshStandardMaterial({ color: '#C9A868', roughness: 0.7 })); A.G.add(reed);
  const ox = new T.Group(); A.G.add(ox); try { ambientDmut(ox, 'shor-masa', 3.4); } catch (e) { /* */ } ox.userData.own7 = true;
  const tab = bikurimTable(A, S, D0, P, D0.mat); let b = null, kind = null, t = 0, w = new T.Vector3(), o = new T.Vector3(), camT = 0; const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), cam = NACHCAM(P); let shot = false;
  k.position.set(P.x, FL, P.z + 4.25); c.position.set(P.x + 4.6, FL, P.z + 5.1);
  return (dt, D, X) => {
    t += dt; if (kind !== `${D.basket}|${D.decor}`) { kind = `${D.basket}|${D.decor}`; if (b) A.G.remove(b); b = full9(T, D.basket === 'zahav', D.decor, D0.mat); A.G.add(b); S.bsk9 = () => A.scr(b.position.x, b.position.y + 0.3, b.position.z); }
    const road = D.phase === 'carry', near = D.phase === 'read' || D.phase === 'wave' || D.done || D.phase === 'end'; for (const q of pals) { q.m.visible = q.b.visible = road; } flt.visible = reed.visible = ox.visible = road; k.visible = b.visible = road || near;
    const tb = tab(dt, D); if (tb) {   /* he stands behind the table, his hands on the basket he chose; the kohen looks on from its end */
      k.visible = true; b.visible = false; k.position.y = c.position.y = FL; go(k, tb.x + 0.05, tb.table - 1.75, 0, dt, 'idle', 3); go(c, P.x + 4.6, tb.table - 0.9, -1.2, dt, 'talk', 6); C.on = false; H.on = true; H.palm = false; const q = 0.03 * Math.sin(t * 1.7); H.R.set(tb.x - 0.42, tb.y + 0.62 + q, tb.z - 0.12); H.L.set(tb.x + 0.42, tb.y + 0.62 - q, tb.z - 0.12); return; }
    if (road) {
      const x = 62 - 36 * D.walked; if (!S.rd20) { S.rd20 = true; k.position.set(x, 6, 0); ox.position.set(x - 7.4, 6, 1.5); flt.position.set(x - 3.6, 6, -1.9); for (const q of pals) q.m.position.set(x + q.dx, 6, q.z); }   /* (bodkim 20: they walked for twenty seconds from the altar to the road's beginning, and the road was empty) */ go(k, x, 0, -Math.PI / 2, dt, 'idle', 5); k.position.y = gy(A, k.position.x, 0); at(k, w, 0.12, 0.42, 3.05); b.position.copy(w); b.rotation.set(0.5 * D.lean, 0, 0); at(k, H.R, 0.3, 0.62, 3.1); at(k, H.L, 0.32, 0.2, 3.3); H.on = true;
      for (const q of pals) { go(q.m, x + q.dx, q.z, -Math.PI / 2, dt, 'idle', 5); q.m.position.y = gy(A, q.m.position.x, q.z); const s = q.i ? 1 : -1; at(q.m, q.b.position, 0.1, 0.4 * s, 2.95); at(q.m, q.Hm.R, 0.3, s > 0 ? 0.6 : 0.1, 3.05); at(q.m, q.Hm.L, 0.3, s > 0 ? 0.15 : -0.6, 3.05); q.Hm.on = true; }
      go(ox, x - 7.4, 1.5, -Math.PI / 2, dt, 'idle', 5); ox.position.y = gy(A, ox.position.x, 1.5); go(flt, x - 3.6, -1.9, -Math.PI / 2, dt, 'idle', 5); flt.position.y = gy(A, flt.position.x, -1.9);
      at(flt, w, 0.34, 0, 2.86); at(flt, o, 1.05, 0.04, 2.35 + 0.04 * Math.sin(t * 3)); reed.position.lerpVectors(w, o, 0.5); reed.quaternion.setFromUnitVectors(up, v.subVectors(o, w).normalize()); Hf.R.lerpVectors(w, o, 0.72); Hf.L.lerpVectors(w, o, 0.42); Hf.on = true;
      S.ox9 = (S.ox9 || 0) + dt; if (S.ox9 < 3.6) return;   /* (bodkim 20: first the ox with his gilded horns, from before him: the act's own cam) */
      camT -= dt; if (camT <= 0) { camT = 0.25; const y = k.position.y; try { X.track([x - 8.6, y + 4.4, 10.2], [x - 1.6, y + (A.H < 480 ? 2.95 : 1.9), 0], 2.2, 0.6); } catch (e) { /* */ } } return;
    }
    if (!near) return; if (!shot && D.lv >= 2) { shot = true; try { X.shot(cam.eye, cam.aim, 0.1); } catch (e) { /* */ } }
    const Y9 = FL;   /* (bodkim 20: on the court's floor before the altar's base; they stood sunk in the base, and the basket in its stone) */ k.position.y = c.position.y = Y9; go(k, P.x + 1.35, P.z + 4.7, -Math.PI / 2, dt, 'idle', 30); go(c, P.x - 1.05, P.z + 4.7, Math.PI / 2, dt, 'idle', 30);
    if (D.phase === 'read') { at(k, w, 0.12, 0.42, 3.05); b.position.copy(w); at(k, H.R, 0.3, 0.62, 3.1); at(k, H.L, 0.32, 0.2, 3.3); C.on = false; c.userData.dmutAct = 'talk'; return; }   /* (the basket is still on his shoulder while he reads: 3:6) */
    c.userData.dmutAct = 'idle'; const f = A.has('wave'), d = D.phase === 'wave' ? D.kohenDir() : null, s = Math.sin(t * 2.2), h = f ? Math.max(-1, Math.min(1, (f.x - f.x0) / 110)) : 0, j = f ? Math.max(-1, Math.min(1, (f.y0 - f.y) / 110)) : 0, set = D.done && D.phase !== 'wave';
    o.set((f ? 0.5 * h : d === 'out' ? -0.18 * (0.5 + 0.5 * s) : d === 'in' ? 0.18 * (0.5 + 0.5 * s) : 0), (f ? 0.6 * j : d === 'up' ? 0.2 * (0.5 + 0.5 * s) : d === 'down' ? -0.18 * (0.5 + 0.5 * s) : 0), 0); w.set(P.x + 0.15 + o.x, Y9 + 1.62 + o.y, P.z + 4.7); b.rotation.set(0, 0, 0); if (set) w.set(P.x + 0.15, Y9 + 0.03, P.z + 4.0);
    b.position.x += (w.x - b.position.x) * Math.min(1, dt * 9); b.position.y += (w.y - b.position.y) * Math.min(1, dt * 9); b.position.z += (w.z - b.position.z) * Math.min(1, dt * 9); const p = b.position; H.on = C.on = !set; H.R.set(p.x + 0.22, p.y + 0.6, p.z - 0.4); H.L.set(p.x + 0.22, p.y + 0.6, p.z + 0.4); C.R.set(p.x - 0.12, p.y + 0.02, p.z + 0.26); C.L.set(p.x - 0.12, p.y + 0.02, p.z - 0.26); C.palm = true;
  };
}

/* ── Hakhel: the five stand on the platform in their own clothes; the scroll goes from two hands to two hands, and the king reads it to the
 *   nation from the platform's edge (Sotah 7:8). They were five pictures and a paper strip on the glass ── */
const WHO5 = { chazan: 'levi-shoer', rosh: 'ole-regel-zaken', segan: 'kohen-memune', kg: 'kohen-gadol-zahav', king: 'melech' };
export const HAKCAM = (B, y) => ({ eye: [B.x + 11.2, y + 6.1, B.z + 4.6], aim: [B.x + 0.7, y + 3.9, B.z] });
export function hakhelMen(A, S, D0, B, floor) {
  const T = A.T, Y = floor + 2.14, X0 = B.x + 0.7, M = D0.stand.map((who, i) => { const k = kohenMesh(A, { id: WHO5[who], robe: who === 'segan' || who === 'kg' ? undefined : '#6A4A8A' }); k.userData.freeY = true; const z = B.z - (i - 2) * 1.22; k.position.set(X0, Y, z); k.rotation.y = Math.PI / 2; return { who, k, z, H: hands(T, k), u: 0 }; });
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

/* ── Hakhel, the people come in: the women's court from high over the east, its own east gate at the bottom of the picture and a gate in the
 *   middle of its south wall and of its north wall (Josephus, War 5.5.2, gives the court a gate on each of the three; their look is המחשה).
 *   They were three pictures of a gateway standing on the floor. The wooden gallery is put away while they enter: it hides both walls ── */
export const GATHCAM = { eye: [204, 128, 0], aim: [46, 6, 0], t: 1.6 };
export const GATHGATE = { S: [73, 67.3], N: [73, -67.3], E: [140, 0] };
export function courtGates(A, S, floor) {
  const T = A.T, G = new T.Group(), std = (o) => new T.MeshStandardMaterial(o), stone = std({ color: '#E9DDC0', roughness: 0.85 }), dark = std({ color: '#3A2C1C', roughness: 1 }), gold = std({ color: '#E2B04A', metalness: 0.75, roughness: 0.34 }), glow = new T.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0.3, depthWrite: false }), floorGlow = {};
  const box = (g, m, w, h, d, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
  for (const p of ['S', 'N']) {   /* (ten wide, twenty high: Middot 2:3) */
    const g = new T.Group(), s = p === 'S' ? 1 : -1; g.position.set(GATHGATE[p][0], floor, GATHGATE[p][1]); if (s > 0) g.rotation.y = Math.PI;
    box(g, dark, 10, 20, 0.3, 0, 10, 0.1); for (const k of [-1, 1]) { box(g, stone, 2.6, 21.5, 2, k * 6.3, 10.75, 0.9); box(g, gold, 0.45, 19.6, 4.7, k * 4.75, 9.9, 2.6); for (const y of [3.4, 9.9, 16.4]) box(g, stone, 0.12, 0.5, 4.5, k * 4.48, y, 2.6); }
    box(g, stone, 17, 3.2, 2.6, 0, 22, 1.1); box(g, stone, 18.4, 0.9, 3.2, 0, 24, 1.3); box(g, stone, 10, 0.3, 3, 0, 0.15, 1.4); G.add(g);
  }
  for (const p of ['S', 'N', 'E']) { const q = new T.Mesh(new T.PlaneGeometry(1, 1), glow.clone()); q.rotation.x = -Math.PI / 2; const [x, z] = GATHGATE[p]; if (p === 'E') { q.scale.set(26, 9, 1); q.position.set(x - 16, floor + 0.12, 0); } else { q.scale.set(9, 26, 1); q.position.set(x, floor + 0.12, z - Math.sign(z) * 15); } G.add(q); floorGlow[p] = q; }
  G.visible = false; A.G.add(G); let gal = null, t = 0;
  S.pass9 = (p) => { const [x, z] = GATHGATE[p]; return p === 'E' ? A.scr(x - 14, floor + 1, 0) : A.scr(x, floor + 7, z - Math.sign(z) * 4); };
  return (dt, D, X) => {
    t += dt; const on = D.phase === 'gather'; if (on === G.visible) { if (on) for (const p of Object.keys(floorGlow)) floorGlow[p].material.opacity = D.groups.some((g) => g.p === p) ? 0.55 : 0.2 + 0.12 * Math.sin(t * 3); return; }
    G.visible = on; if (!gal) { gal = []; try { A.G.parent && X.scene.traverse((o) => { if (/^((stage-)?nashim-gz|nashim-gallery)$/.test(o.name || '')) gal.push(o); }); } catch (e) { /* */ } }
    for (const o of gal) { if (on) { o.userData.was9 = o.visible; o.visible = false; } else if (o.userData.was9 != null) o.visible = o.userData.was9; }
    if (on) { try { X.shot(GATHCAM.eye, GATHCAM.aim, GATHCAM.t); } catch (e) { /* */ } }
  };
}

/* ── the chamber of the shekels: he comes in with his hands open before him and his sleeves shaken, so that all see they are empty
   (Shekalim 3:2); then he bends to the great box and lifts from it to the small one, both hands ── */
export function kupotMan(A, S, KU, Y) {
  const T = A.T, k = S.k, H = hands(T, k), x = KU.lishka.x + 2.4, z = KU.lishka.z + 2.6, big = kliMesh('48-teni-v3', { h: 1.15 }), small = kliMesh('48-teni-v3', { h: 0.75 }), silver = new T.MeshStandardMaterial({ color: '#D5DAE2', roughness: 0.35, metalness: 0.7 }), heap = [];
  for (const [g, dx, r, n] of [[big, -1.15, 0.5, 26], [small, 1.15, 0.32, 14]]) { g.position.set(x + dx, Y, z + 0.95); A.G.add(g); const q = new T.Group(); for (let i = 0; i < n; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.025, 12), silver), a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n); c.position.set(Math.cos(a) * d, 0.1 * (1 - d / r), Math.sin(a) * d); c.rotation.set(0.4 * Math.sin(i * 3), 0, 0.4 * Math.cos(i * 5)); q.add(c); } q.position.set(x + dx, Y + (dx < 0 ? 1.0 : 0.62), z + 0.95); A.G.add(q); heap.push(q); }
  const hand = new T.Group(); for (let i = 0; i < 7; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.025, 12), silver); c.position.set(0.13 * Math.cos(i * 2.4), 0.03 * (i % 3), 0.13 * Math.sin(i * 2.4)); hand.add(c); } A.G.add(hand); k.position.set(x, Y, z); k.rotation.y = 0; let t = 0;
  return (dt, D, boxes = false) => {   /* (bodkim 20: at the boxes he works by kupot9.js) */
    big.visible = small.visible = heap[0].visible = heap[1].visible = !S.box9; hand.visible = false; if (boxes) return; if (S.box9) k.userData.dmutReach = () => (H.on && H.R.lengthSq() > 0 ? H : null);
    t += dt; go(k, x, z, 0, dt); k.position.y = Y; const fill = D.phase === 'fill' || D.phase === 'pick', dip = A.has('scoop'); H.palm = true; hand.visible = false;
    if (fill) { const c = dip ? (t * 0.55) % 1 : 0, u = c < 0.5 ? 0 : c < 0.85 ? (c - 0.5) / 0.35 : 1 - (c - 0.85) / 0.15, down = dip ? 0.5 + 0.5 * Math.cos((c < 0.5 ? c / 0.5 : (c - 0.5) / 0.5) * Math.PI * 2) : 0.5, cx = x - 0.95 + 1.9 * u, cy = Y + 1.95 - 0.75 * (1 - down) * (c < 0.5 ? 1 : 0.6); H.R.set(cx - 0.17, cy, z + 0.85); H.L.set(cx + 0.17, cy, z + 0.85); hand.visible = dip && c > 0.25 && c < 0.8; hand.position.set(cx, cy + 0.1, z + 0.87); }
    else { const sh = 0.09 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9)); at(k, H.R, 0.7, 0.62, 2.05 + sh); at(k, H.L, 0.7, -0.62, 2.05 - sh); }
    heap[1].visible = !S.box9 && (D.ki > 0 || (D.phase === 'fill' && D.lvl > 0.15));
  };
}

/* ── yaron 25.12.2026 ("כל החום והסל נראה גרסה אפורה ישנה. יש לנו סל יותר יפה שקנינו") ── the first fruits on a real table: our own woven basket and a gilded one,
 * seven heaps of real fruit in front of them; what the child taps goes over into the basket, layer on layer (Rambam Bikkurim 3:7). They were drawn planks,
 * a drawn basket and names in circles. */
export const SALCAM = (P) => (typeof innerHeight === 'number' && innerHeight < 480 ? { eye: [P.x + 0.5, FL + 5.9, P.z + 14.6], aim: [P.x, FL + 3.0, P.z + 6.2] } : { eye: [P.x + 0.5, FL + 5.4, P.z + 14.2], aim: [P.x, FL + 3.3, P.z + 6.2] });
const KINDS7 = {
  seorim: { c: '#C9A24E', ear: 1 }, chitim: { c: '#D9B563', ear: 1 }, zeitim: { c: '#5C6B2C', r: 0.052, n: 26, sq: 1.3 }, tmarim: { c: '#5A2E16', r: 0.058, n: 24, sq: 1.5 },
  rimonim: { c: '#8E2A20', r: 0.13, n: 8, sq: 0.95, crown: 1 }, teenim: { c: '#3E2440', r: 0.085, n: 13, sq: 1.15, stem: 1 }, anavim: { c: '#33203E', r: 0.045, n: 34, sq: 1, vine: 1 },
};
const DEC9 = { zayit: ['#6B7F3A', 0], perach: ['#D9728A', 1], kesher: ['#B0242E', 2], shibolet: ['#D9B563', 3] };
/** the basket's ornament round its lip, the one the child chose */
function dress9(T, dec, k) { while (dec.children.length) dec.remove(dec.children[0]); if (!k || !DEC9[k]) return; const m = new T.MeshStandardMaterial({ color: DEC9[k][0], roughness: 0.7, side: T.DoubleSide }), t = DEC9[k][1]; if (t === 2) { const r = new T.Mesh(new T.TorusGeometry(0.5, 0.03, 8, 40).rotateX(Math.PI / 2), m); r.scale.set(1, 1.6, 1); dec.add(r); for (const s of [-1, 1]) { const l = new T.Mesh(new T.TorusGeometry(0.1, 0.028, 8, 18), m); l.position.set(s * 0.1, 0, 0.52); l.scale.y = 0.6; dec.add(l); } return; } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = new T.Mesh(t === 1 ? new T.SphereGeometry(0.055, 8, 6) : t === 3 ? new T.ConeGeometry(0.03, 0.24, 6) : new T.CircleGeometry(0.075, 8), m); q.position.set(Math.cos(a) * 0.52, 0.04 * (i % 2), Math.sin(a) * 0.52); if (t !== 1) q.rotation.set(t === 3 ? 1.2 : 0.4, -a, i % 2 ? 0.7 : -0.7); if (!t) q.scale.x = 0.45; dec.add(q); } }
/** the table's own woven (or gilded) basket; the gilding is a dull leaf of gold, never a glow */
function sal9(T, gold, h = 0.72) { const b = kliMesh('k09-sal-netzarim', { h, metal: gold ? 1 : 0 }), c = b.userData.kli; if (gold) c.ready.then(() => c.mats.forEach((m) => { m.color.setRGB(1.5, 1.2, 0.66); m.metalness = 0.5; m.roughness = 0.45; if (m.emissive) m.emissive.setRGB(0, 0, 0); })); return b; }
/** (bodkim 20) the basket of the table goes with him all the way, its fruit and its ornament with it; it turned into another one, glowing orange */
function full9(T, gold, decor, kinds) { const g = new T.Group(), dec = new T.Group(); g.add(sal9(T, gold)); dec.position.y = 0.62; dress9(T, dec, decor); g.add(dec); kinds.forEach((kd, i) => { const q = heap(T, kd, 0.36); if (kd === 'anavim') q.position.set(0.44, 0.6, 0.3); else q.position.y = 0.22 + 0.11 * i; g.add(q); }); return g; }
function heap(T, kind, R) {
  const q = KINDS7[kind], g = new T.Group(), m = new T.MeshStandardMaterial({ color: q.c, roughness: q.ear ? 0.85 : 0.6 }), rnd = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
  if (q.ear) {   // two hands' full of ears lying side by side, bound with a straw
    const ear = new T.LatheGeometry([[0, 0], [0.028, 0.03], [0.04, 0.12], [0.03, 0.22], [0, 0.28]].map((v) => new T.Vector2(...v)), 7), st = new T.CylinderGeometry(0.008, 0.008, 0.5, 5); const awn = new T.ConeGeometry(0.016, 0.2, 4);
    for (let i = 0; i < 17; i++) { const e = new T.Group(), a = new T.Mesh(ear, m), s = new T.Mesh(st, m), w = new T.Mesh(awn, m); a.position.y = 0.25; w.position.y = kind === 'seorim' ? 0.6 : 0.55; s.position.y = 0; e.add(a, s, w); const u = (i % 6) / 5 - 0.5; e.position.set(u * R * 1.3, 0.05 + 0.055 * Math.floor(i / 6), 0.05 * (rnd(i) - 0.5)); e.rotation.set(-Math.PI / 2 + 0.1 * (rnd(i + 5) - 0.5), 0, u * 0.7 + 0.1 * (rnd(i + 9) - 0.5)); e.traverse((o) => { o.castShadow = true; }); g.add(e); }
    return g;
  }
  const geo = new T.SphereGeometry(q.r, 14, 10), cr = new T.CylinderGeometry(q.r * 0.34, q.r * 0.2, q.r * 0.45, 6, 1, true), sm = new T.MeshStandardMaterial({ color: '#6B4A2A', roughness: 0.9, side: T.DoubleSide });
  for (let i = 0; i < q.n; i++) { const a = i * 2.4, e = R * 0.85 * Math.sqrt((i + 0.5) / q.n), b = new T.Mesh(geo, m), y = q.r * 0.9 + (1 - e / R) * q.r * 2.6; b.position.set(Math.cos(a) * e, y, Math.sin(a) * e); b.rotation.set(rnd(i) * 0.8, rnd(i + 2) * 6, rnd(i + 4) * 0.8); b.scale.y = q.sq; b.castShadow = true; g.add(b); if (q.crown || q.stem) { const c = new T.Mesh(cr, sm); c.position.y = q.r * 1.05; if (q.stem) c.scale.set(0.4, 0.8, 0.4); b.add(c); } }
  if (q.vine) for (let i = 0; i < 3; i++) { const lf = new T.Mesh(new T.CircleGeometry(0.13, 7), new T.MeshStandardMaterial({ color: '#5F7F35', roughness: 0.8, side: T.DoubleSide })); lf.position.set(Math.cos(i * 2.1) * R * 0.8, 0.12, Math.sin(i * 2.1) * R * 0.8); lf.rotation.set(-1.1, i * 2.1, 0); g.add(lf); }
  return g;
}
export function bikurimTable(A, S, D0, P, kinds) {
  const T = A.T, G = new T.Group(), X0 = P.x, Z0 = P.z + 6, Y = FL + 1.55, wood = [['#8A5A30', 0.8], ['#7A4D27', 0.85], ['#97663A', 0.78]].map(([c, r]) => new T.MeshStandardMaterial({ color: c, roughness: r })); G.position.set(X0, 0, Z0); A.G.add(G);
  const box = (w, h, d, x, y, z, m = 0, rz = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), wood[m]); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  for (let i = 0; i < 4; i++) box(7.6, 0.13, 0.6, 0.04 * (i % 2), Y - 0.065, -0.93 + i * 0.62, i % 3); for (const x of [-2.9, 2.9]) { for (const z of [-0.8, 0.8]) for (const s of [-1, 1]) box(0.16, 1.5, 0.16, x + s * 0.28, FL + 0.72, z, 1, s * 0.2); box(0.18, 0.16, 2.2, x, Y - 0.2, 0, 1); } box(5.8, 0.14, 0.14, 0, FL + 0.6, 0, 2);
  const cloth = new T.Mesh(new T.BoxGeometry(7.0, 0.02, 1.05), new T.MeshStandardMaterial({ color: '#EDE4D0', roughness: 0.95 })); cloth.position.set(0, Y + 0.012, 0.66); cloth.receiveShadow = true; G.add(cloth);
  const sal = (x, gold) => { const g = new T.Group(); g.add(sal9(T, gold)); g.position.set(x, Y, -0.35); g.userData.x0 = x; G.add(g); return g; };
  const B = { nitzarim: sal(-1.7, false), zahav: sal(1.7, true) }, H7 = {}, v = new T.Vector3(), dec = new T.Group(); let dk = null, u = 0;
  kinds.forEach((kd, i) => { const g = heap(T, kd, 0.36), h = new T.Vector3((i - 3) * 0.98, Y + 0.03, 0.68); g.position.copy(h); G.add(g); H7[kd] = { g, home: h, u: 0, i }; });
  dec.position.y = 0.62;
  S.sal = { at: (kd) => { const h = H7[kd].home; return A.scr(X0 + h.x, h.y + 0.15, Z0 + h.z); }, label: (kd) => { const h = H7[kd].home; return A.scr(X0 + h.x, h.y - 0.05, Z0 + 1.2); }, basket: (k) => { const b = B[k].position; return A.scr(X0 + b.x, b.y + 0.4, Z0 + b.z); } };
  return (dt, D) => {
    const on = D.phase === 'choose' || D.phase === 'arrange'; G.visible = on; if (!on) return null; const b = B[D.basket] || null, arr = D.phase === 'arrange';
    if (D.decor !== dk) { dk = D.decor; dress9(T, dec, dk); } if (b && dec.parent !== b) b.add(dec); u += ((arr ? 1 : 0) - u) * Math.min(1, dt * 4);
    for (const k in B) { const q = B[k]; q.visible = !arr || q === b; q.position.x = q.userData.x0 * (1 - u); q.position.y = Y + (q === b && !arr ? 0.05 : 0); }
    for (const k in H7) { const h = H7[k], j = D.basketIn.indexOf(k); h.g.visible = arr || (j >= 0); if (!arr) { h.g.visible = false; continue; } h.u += ((j >= 0 ? 1 : 0) - h.u) * Math.min(1, dt * 6); const w = h.u; if (k === 'anavim') v.set(0.46, Y + 0.62, -0.05); else v.set(0, Y + 0.22 + 0.11 * Math.max(0, j), -0.35); h.g.position.set(h.home.x + (v.x - h.home.x) * w, h.home.y + (v.y - h.home.y) * w + 1.1 * w * (1 - w) * 2, h.home.z + (v.z - h.home.z) * w); }
    return { x: X0 + (b ? b.position.x : 0), y: Y, z: Z0 - 0.35, table: Z0 };
  };
}
