/* ── bamai-3 (25.12.2026) ── h159/yad159b.js — the men of two of the chambers (report 33 §C: "re-direct").
 *   avtinasMen   both his hands are on a long pestle and the pestle is in the mortar: a tap lifts and drops it, a circle of the finger takes
 *                it round, a long drag scrapes. The spices lie IN the stone bowl and get smaller with the work (they were drawn on the glass).
 *   malbishMen   the man who came with the torn garment stands in his plain shirt with his arms out, the dresser before him holds up the very
 *                garment the child chose, in both hands; when all four are on he stands there in white.
 * Each maker gives a function called once a frame. Off with ?gova=0. */
import { kliMesh } from '../dmuyot/kelim.js';
import { FL, kohenMesh } from './kit159.js';
import { ambientDmut } from '../dmuyot/index.js';
import { go, hands, at, ease } from './yad159.js'; import { wicker } from '../olam/tnu-props.js';

const SP = { resin: '#D99A2C', bark: '#6A3C1C', crystal: '#EDE8DC' };
export function avtinasMen(A, S, M) {   // M: the mortar's middle { x, z }
  const T = A.T, k = S.k, H = hands(T, k), stone = new T.MeshStandardMaterial({ color: '#8C8476', roughness: 0.9 });
  S.m.children[1].visible = false;
  const rod = new T.Mesh(new T.LatheGeometry([[0, 0], [0.13, 0.02], [0.17, 0.12], [0.15, 0.3], [0.085, 0.55], [0.075, 1.9], [0.1, 2.02], [0.08, 2.12], [0, 2.14]].map((p) => new T.Vector2(...p)), 18), stone); rod.castShadow = true; A.G.add(rod);
  k.position.set(M.x + 1.5, FL, M.z + 0.35); k.rotation.y = Math.atan2(-1.5, -0.35);
  // the spices: 14 pieces of each kind on the bowl's hollow
  const bits = {}, geo = { resin: new T.IcosahedronGeometry(0.075, 1), bark: new T.TorusGeometry(0.075, 0.026, 6, 10, 3.6), crystal: new T.OctahedronGeometry(0.075) };
  const bitsOf = (q, n0) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: SP[q], roughness: q === 'bark' ? 0.95 : 0.45, emissive: SP[q], emissiveIntensity: 0 }); g.userData.m = m;
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + n0 * 2.1, r = 0.12 + 0.44 * Math.sqrt(((i * 7 + n0 * 5) % 16) / 16), o = new T.Mesh(geo[q] || geo.resin, m); o.position.set(Math.cos(a) * r, 0.47 + 0.42 * r * r + n0 * 0.03, Math.sin(a) * r); o.rotation.set(i * 1.3, i * 2.1, i); o.castShadow = true; g.add(o); }
    g.position.set(M.x, FL, M.z); A.G.add(g); return g; };
  const dust = new T.Mesh(new T.SphereGeometry(0.52, 22, 10, 0, 7, 0, 1.57), new T.MeshStandardMaterial({ color: '#B98A4E', roughness: 1 })); dust.position.set(M.x, FL + 0.46, M.z); dust.visible = false; dust.receiveShadow = true; A.G.add(dust); let heap = 0;
  const tip = new T.Vector3(M.x, FL + 0.55, M.z), top = new T.Vector3(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(); let hit = 1, ang = 0, r = 0.1, t = 0;
  S.pound9 = () => { hit = 0; };
  return (dt, D) => {
    t += dt; const f = A.has('pestle'); hit = Math.min(1, hit + dt / 0.42);
    if (f && f.data) { let e = Math.atan2(-Math.sin(f.data.ang), -Math.cos(f.data.ang)) - ang; e = Math.atan2(Math.sin(e), Math.cos(e)); ang += e * Math.min(1, dt * 12); }   // (the eye looks from the north: right on the screen is west)
    r += ((f ? 0.36 : 0.12) - r) * Math.min(1, dt * 7);
    const lift = hit < 0.55 ? 0.62 * ease(hit / 0.55) : 0.62 * (1 - Math.pow((hit - 0.55) / 0.45, 2));
    tip.set(M.x + Math.cos(ang) * r, FL + 0.5 + 0.3 * r * r + (hit < 1 ? lift : 0), M.z + Math.sin(ang) * r);
    top.set(M.x + 0.62 + Math.cos(ang) * r * 0.25, tip.y + 2, M.z + 0.14 + Math.sin(ang) * r * 0.25); v.subVectors(top, tip).normalize(); rod.position.copy(tip); rod.quaternion.setFromUnitVectors(up, v);
    H.R.copy(tip).addScaledVector(v, 1.72); H.L.copy(tip).addScaledVector(v, 1.32); H.axis = v; k.userData.dmutAct = 'idle';
    const topQ = D.phase === 'grind' ? D.top() : null;
    (D.pool || []).forEach((q, i) => { const g = bits[q] || (bits[q] = bitsOf(q, i)), n = Math.min(1, D.fine[q] || 0); g.position.y += (FL + (q === topQ ? 0.09 : -0.02) - g.position.y) * Math.min(1, dt * 6); g.userData.m.emissiveIntensity = q === topQ ? 0.28 + 0.14 * Math.sin(t * 5) : 0; g.children.forEach((o, j) => { const w = n * 16 - j, sc = w <= 0 ? 1.45 : Math.max(0, 0.62 - 0.045 * w), u = o.scale.x; o.scale.setScalar(u + (sc - u) * Math.min(1, dt * 10)); o.visible = o.scale.x > 0.03;   // (27.12: each stroke breaks a lump: lumps, crumbs, powder)
      o.position.x += (Math.cos(ang) * 0.002 * (j % 3 - 1)) * (f ? 1 : 0); }); });
    heap += ((D.share ? D.share() : 0) - heap) * Math.min(1, dt * 5); dust.visible = heap > 0.02; dust.scale.set(0.35 + 0.65 * Math.sqrt(heap), 0.08 + 0.42 * heap, 0.35 + 0.65 * Math.sqrt(heap));
  };
}

/** one garment as cloth, held by its two upper corners (the group's origin is between the two hands) */
function cloth(T, item, W, C) {
  const g = new T.Group();
  if (item === 'migbaat') { const m = new T.Mesh(new T.SphereGeometry(0.34, 18, 10, 0, 7, 0, 1.7).scale(1, 0.95, 1), W); m.position.y = 0.02; g.add(m); for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.TorusGeometry(0.33 - i * 0.04, 0.055, 6, 20), W); r.rotation.set(Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1), 0, 0); r.position.y = 0.02 + i * 0.075; g.add(r); } g.userData.w = 0.36; return g; }
  const [w, h] = { michnasayim: [0.95, 1.25], ketonet: [1.05, 2.35], avnet: [1.5, 0.24] }[item], q = new T.PlaneGeometry(w, h, 16, 12), P = q.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), u = 0.5 - P.getY(i) / h; P.setX(i, x * (0.8 + 0.4 * u)); P.setZ(i, (0.03 + 0.07 * u) * Math.sin(x * 15) + (item === 'avnet' ? 0.1 * Math.cos(x * 2) : 0)); P.setY(i, P.getY(i) - h / 2 - 0.16 * (1 - 4 * x * x / w / w) * (1 - u)); }
  if (item === 'michnasayim') { const I = q.index.array, N = []; for (let i = 0; i < I.length; i += 3) { const x = (P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3, y = P.getY(I[i]); if (Math.abs(x) < 0.09 && y < -h * 0.42) continue; N.push(I[i], I[i + 1], I[i + 2]); } q.setIndex(N); }
  q.computeVertexNormals(); const m = new T.Mesh(q, item === 'avnet' ? C : W); m.castShadow = true; g.add(m);
  if (item === 'ketonet') for (const s of [-1, 1]) { const a = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 0.95, 10, 1, true), W); a.position.set(s * 0.62, -0.5, 0); a.rotation.z = s * 0.28; a.castShadow = true; g.add(a); }
  g.userData.w = w / 2 - 0.06; return g;
}
export function malbishMen(A, S, M) {
  const T = A.T, W = new T.MeshStandardMaterial({ color: '#F4EEDD', roughness: 1, side: T.DoubleSide }), C = new T.MeshStandardMaterial({ color: '#5B4596', roughness: 1, side: T.DoubleSide });
  const k = S.k, H = hands(T, k); k.position.set(M.x, FL, M.z); k.rotation.y = 0.9;
  const shirt = new T.Group(); shirt.position.copy(k.position); shirt.rotation.y = 0.9; shirt.userData.freeY = true; A.G.add(shirt); ambientDmut(shirt, 'naar-zakan-avoda', 3.5); const Hs = hands(T, shirt);
  const b = kohenMesh(A, { id: 'kohen-memune' }), Hb = hands(T, b), g = {}; at(k, b.position, 0.95, -1.55, 0); b.rotation.y = Math.atan2(k.position.x - b.position.x, k.position.z - b.position.z);   // (at his left, half turned: the eye sees both faces; before him he hid the man he dressed)
  for (const q of ['michnasayim', 'ketonet', 'avnet', 'migbaat']) { g[q] = cloth(T, q, W, C); g[q].visible = false; A.G.add(g[q]); }
  { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = '#A99C82'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(74,62,44,${0.12 + 0.05 * (i % 5)})`; q.beginPath(); q.ellipse((i * 97) % 256, (i * 61) % 256, 14 + (i * 7) % 26, 9 + (i * 5) % 18, i, 0, 7); q.fill(); } q.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[52, 120, 15], [196, 168, 18], [66, 214, 11], [150, 66, 9], [214, 90, 8]]) { q.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, z = r * (i % 2 ? 0.6 : 1.25); q.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } q.fill(); } for (let i = 0; i < 12; i++) { const x = i * 23; q.beginPath(); q.moveTo(x, 256); q.lineTo(x + 9, 256 - 12 - (i * 13) % 26); q.lineTo(x + 19, 256); q.fill(); }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; g.worn = cloth(T, 'michnasayim', new T.MeshStandardMaterial({ map: tx, alphaTest: 0.5, roughness: 1, side: T.DoubleSide }), C); g.worn.visible = false; A.G.add(g.worn); }   // (27.12: they asked where the worn garment goes, and there was none)
  let near = 0, last = null, on = -1, t = 0, put = 1, ki = 0, white = 0; const c = new T.Vector3();
  return (dt, D) => {
    t += dt; const man = D.cur(), n = man ? man.on.length : 0; if (D.ki !== ki) { ki = D.ki; white = 2.2; on = 0; put = 0; } else if (n > on) { if (on >= 0) put = 0; on = n; }
    white = D.phase === 'dress' ? Math.max(0, white - dt) : 1; put = Math.min(1, put + dt / 0.7);
    k.visible = white > 0; shirt.visible = !k.visible;   // (all four on: he stands in white for a moment, then the next man comes)
    for (const [p, h] of [[k, H], [shirt, Hs]]) { const w = 0.35 + 0.12 * Math.sin(t * 1.3); h.on = !(p === k && D.phase !== 'dress'); at(p, h.R, 0.42, 0.95, 2.0 + w * 0.3); at(p, h.L, 0.5, -0.62, 1.75 + w * 0.3); }
    const drag = S.drag && S.drag.item, wk = D.phase === 'wicks' && !(S.drag && S.drag.worn != null), item = wk ? 'worn' : drag || (put < 1 ? last : null); if (drag) last = drag;
    near += ((item && !wk ? (drag ? 0.45 : 1) : 0) - near) * Math.min(1, dt * 6);
    for (const q in g) g[q].visible = q === item;
    if (item) { const y = { worn: 2.3, michnasayim: 1.7, ketonet: 2.75, avnet: 1.95, migbaat: 3.0 }[item], o = g[item]; at(b, c, 0.62 + 0.45 * near, 0, y); o.position.copy(c); o.rotation.y = b.rotation.y; if (wk) S.wornAt = { x: c.x, y: c.y - 0.6, z: c.z }; const w = o.userData.w; at(b, Hb.R, 0.62 + 0.45 * near, w, y); at(b, Hb.L, 0.62 + 0.45 * near, -w, y); Hb.on = true; }
    else { at(b, Hb.R, 0.5, 0.3, 1.75); at(b, Hb.L, 0.5, -0.3, 1.75); }
  };
}

/** the meal offering (h158/act-mincha.js): nobody stood at the table, and the closing hand was a drawing. Now the kohen stands behind it: he
 *  pours the oil, sends his right hand down into the flour, closes three fingers, comes up with the kometz, burns it on the altar; and
 *  the three who eat the rest come on their feet. o: { C, vessel, flour, deep, kohanim, tray, drag(), TB, PY, TOP } */
export function minchaMen(A, o) {
  const T = A.T, { C, TB, PY, TOP } = o, k = kohenMesh(A), H = hands(T, k), wh = new T.MeshStandardMaterial({ color: '#F4EEDF', roughness: 1 }), clay = new T.MeshStandardMaterial({ color: '#B9774A', roughness: 0.85 });
  const jug = new T.Mesh(new T.LatheGeometry([[0, 0], [0.13, 0], [0.24, 0.16], [0.26, 0.32], [0.18, 0.5], [0.08, 0.6], [0.08, 0.72], [0.12, 0.76]].map((p) => new T.Vector2(...p)), 20), clay); jug.material.side = T.DoubleSide; jug.castShadow = true; A.G.add(jug);
  const oil = new T.Mesh(new T.CylinderGeometry(0.02, 0.028, 1, 7), new T.MeshStandardMaterial({ color: '#C8A43A', roughness: 0.25 })); A.G.add(oil);
  const fist = new T.Mesh(new T.SphereGeometry(0.13, 12, 8).scale(1.2, 0.8, 1), wh); A.G.add(fist);
  const drops = []; for (let i = 0; i < 9; i++) { const d = new T.Mesh(new T.SphereGeometry(0.022, 5, 4), wh); A.G.add(d); drops.push(d); }
  const yTop = FL + 1 + o.deep * 0.55 + 0.3, s0 = { x: TB.x - 0.15, z: TB.z - 1.85 }, fire = { x: PY.x + 3.1, z: PY.z + 2.2 }; let t = 0, x = 0, y = 0.8, ph = '', on = null;
  k.position.set(s0.x, FL, s0.z); k.rotation.y = 0;
  o.kohanim.forEach((q, i) => { q.position.set(TB.x - 15 - i * 1.5, FL, TB.z + 5 + i); });
  return (dt) => {
    t += dt; if (C.phase !== ph) { ph = C.phase; on = null; } const burn = ph === 'burn', dr = o.drag();
    if (burn) { if (k.position.y < TOP - 1) k.position.set(fire.x, TOP, fire.z); k.rotation.y = Math.atan2(PY.x - fire.x, PY.z - fire.z); } else if (k.position.y > TOP - 1) k.position.set(s0.x, FL, s0.z);
    k.userData.dmutAct = 'idle'; H.on = true; H.palm = false;
    const v = A.scr(TB.x, FL + 1.4, TB.z), px = dr && !burn ? Math.max(-0.9, Math.min(0.9, (v.x - dr.x) / 160)) : 0.5, near = dr ? Math.max(0, 1 - Math.hypot(dr.x - v.x, dr.y - v.y) / 150) : 0;   // (he faces the eye: his left is the screen's right)
    jug.visible = ph === 'oil'; oil.visible = jug.visible && near > 0.45; fist.visible = ['wipe', 'gather', 'burn'].includes(ph) || (ph === 'kemitza' && C.depth > 0.3 && y > 0.25); for (const d of drops) d.visible = ph === 'wipe' || (ph === 'kemitza' && C.zone() === 'more');
    if (ph === 'oil') {
      x += ((dr ? -px : -1.15) - x) * Math.min(1, dt * 9); const hx = TB.x + x, hy = yTop + 0.55 + 0.25 * (1 - near); jug.position.set(hx, hy, TB.z - 0.45); jug.rotation.set(1.35 * near, 0, 0);
      H.R.set(hx - 0.25, hy + 0.32, TB.z - 0.5); H.L.set(hx + 0.24, hy + 0.2, TB.z - 0.5); const a = hy + 0.12, b = yTop - 0.05; oil.position.set(hx, (a + b) / 2, TB.z + 0.24); oil.scale.y = Math.max(0.01, a - b); return;
    }
    if (ph === 'kemitza') { y += ((C.depth > 0 ? 0.42 - 0.95 * Math.min(1, C.depth) : 0.7) - y) * Math.min(1, dt * 12); H.R.set(TB.x - 0.1, yTop + y, TB.z - 0.35); H.L.set(TB.x + 0.95, yTop + 0.12, TB.z - 0.85); }
    else if (ph === 'wipe' || ph === 'gather') { y += (0.85 - y) * Math.min(1, dt * 5); H.R.set(TB.x - 0.15, yTop + y, TB.z - 0.6); if (ph === 'wipe') H.L.set(TB.x + 0.08 + 0.1 * Math.sin(t * 5), yTop + y + 0.18, TB.z - 0.55); else H.L.set(TB.x + 0.7 - 0.45 * Math.max(0, Math.sin(t * 2.4)), yTop + 0.08 + 0.7 * Math.max(0, Math.sin(t * 2.4)), TB.z - 0.6); }
    else if (burn) { at(k, H.R, 1.25, 0.12, 1.75 + 0.06 * Math.sin(t * 2)); at(k, H.L, 0.9, -0.3, 1.7); }
    else if (ph === 'which') { H.R.set(TB.x - 0.75, FL + 1.12, TB.z - 1.1); H.L.set(TB.x + 0.55, FL + 1.12, TB.z - 1.1); H.palm = true; }
    else { H.R.set(o.tray.position.x - 0.7, o.tray.position.y + 0.35, o.tray.position.z - 0.35); H.L.set(TB.x + 0.8, FL + 1.12, TB.z - 1.1); if (ph !== 'rest') H.on = false; }
    fist.position.copy(H.R); fist.position.y -= 0.05;
    drops.forEach((d, i) => { const u = (t * 1.6 + i / 9) % 1; d.position.set(H.R.x + 0.1 * Math.sin(i * 5), H.R.y - 0.1 - u * u * Math.max(0.05, H.R.y - yTop), H.R.z + 0.08 * Math.cos(i * 7)); });
    if (ph === 'rest' || ph === 'done') o.kohanim.forEach((q, i) => { q.visible = true; go(q, TB.x + 1.5 + i * 1.25, TB.z - 2.3 - (i === 1 ? 0 : 0.3), 0.25, dt, i === 1 ? 'signal' : 'idle', 3.6); });
  };
}

/** the chamber of the seals: Yochanan's man stands behind his table and pours from the jug in his two hands into the measure the finger holds */
export function chotamotMan(A, S, CT) {
  const T = A.T, k = S.k, H = hands(T, k), clay = new T.MeshStandardMaterial({ color: '#B9774A', roughness: 0.85, side: T.DoubleSide }), jug = new T.Mesh(new T.LatheGeometry([[0, 0], [0.13, 0], [0.24, 0.16], [0.26, 0.32], [0.18, 0.5], [0.08, 0.6], [0.08, 0.72], [0.12, 0.76]].map((p) => new T.Vector2(...p)), 20), clay); jug.castShadow = true; A.G.add(jug);
  const C = { solet: '#F4EEDF', shemen: '#C8A43A', yayin: '#7A1A3A' }, flow = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 1, 7), new T.MeshStandardMaterial({ roughness: 0.4 })); A.G.add(flow); let x = 0, tl = 0;
  k.position.set(CT.x + 0.6, FL, CT.z + 1.75); k.rotation.y = Math.PI;
  return (dt, D) => {
    const pour = D.phase === 'pour', f = A.has('pour'), i = S.v ? ['solet', 'shemen', 'yayin'].indexOf(S.v) : -1, want = i >= 0 ? -1.35 + i * 1.35 : x, bx = CT.x + x; x += (want - x) * Math.min(1, dt * 7);
    tl += ((f && i >= 0 ? 0.25 + 1.15 * Math.max(0, Math.min(1, (f.y0 - f.y) / 140)) : 0) - tl) * Math.min(1, dt * 9); k.position.x = Math.max(CT.x - 1.5, Math.min(CT.x + 1.5, bx)); k.userData.dmutAct = 'idle';
    jug.visible = pour; jug.position.set(bx, FL + 2.25, CT.z + 0.72); jug.rotation.set(-1.25 * tl, 0, 0); H.on = true;
    if (!pour) { flow.visible = false; H.palm = true; H.R.set(k.position.x - 0.5, FL + 1.45, CT.z + 0.85); H.L.set(k.position.x + 0.5, FL + 1.45, CT.z + 0.85); return; }
    H.palm = false; H.R.set(bx + 0.24, FL + 2.5, CT.z + 0.85); H.L.set(bx - 0.24, FL + 2.38, CT.z + 0.85); flow.visible = tl > 0.45; if (flow.visible) { flow.material.color.set(C[S.v] || '#C8A43A'); const a = FL + 2.4, b = FL + 1.75; flow.position.set(bx, (a + b) / 2, CT.z + 0.1); flow.scale.y = a - b; }
  };
}

/* ── the thank-offering, the guilt-offering and the birds (cards of rank 3): the owner and the kohen stand face to face and what is
   given passes between their hands (Menachot 5:6: the kohen's hand under the owner's); the kohen holds the bird at his chest ── */
export const SCALECAM = (C) => ({ eye: [C.x - 7.4, FL + 4.2, C.z + 6.6], aim: [C.x - 1.5, FL + 1.9, C.z + 0.2] });
export function todahMen(A, S, C) {
  const T = A.T, o = S.owner, k = kohenMesh(A), Ho = hands(T, o), Hk = hands(T, k), x = C.x - 1.6, z = C.z + 0.3, bk = wicker(0.42), crust = ['#C98F4E', '#B97B3C', '#DDB374', '#A8652C'].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  const loaves = Array.from({ length: 13 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(0.12, 12, 8).scale(1.25, i % 4 === 3 ? 0.7 : 0.32, 1), crust[i % 4]); const a = i * 2.4, r = 0.2 * Math.sqrt(i / 13); m.position.set(Math.cos(a) * r, 0.36 + 0.035 * (i >> 2), Math.sin(a) * r); m.rotation.y = a; bk.add(m); return m; }); void loaves;
  A.G.add(bk); o.position.set(x + 0.9, FL, z); k.position.set(x - 0.95, FL, z); S.lamb.position.set(x + 1.7, FL, z - 1.7); S.lamb.rotation.y = -Math.PI / 2 - 0.4; let t = 0, ox = 0, oy = 0, u = 0;
  return (dt, D) => {
    t += dt; const w = D.phase === 'wave', f = A.has('wave'), last = S.wv && S.wv.dirs[S.wv.dirs.length - 1], tx = w && f ? (last === 'fwd' ? 0.3 : last === 'back' ? -0.3 : 0) : 0, ty = w && f ? (last === 'up' ? 0.55 : last === 'down' ? -0.35 : 0) : 0, q = Math.min(1, dt * 7);
    ox += (tx - ox) * q; oy += (ty - oy) * q; u += ((D.phase === 'strip' ? 1 : 0) - u) * Math.min(1, dt * 2); go(o, x + 0.9, z, -Math.PI / 2, dt); go(k, x - 0.95, z, Math.PI / 2, dt); o.position.y = k.position.y = FL;
    const bx = x + (w ? 0 : 0.32 - 0.75 * u), y = FL + 1.78 + oy + 0.02 * Math.sin(t * 1.4); bk.position.set(bx, y - 0.18, z + ox); Ho.palm = Hk.palm = true; Ho.on = u < 0.5; Hk.on = w || u > 0.5;
    Ho.R.set(bx + 0.12, y - 0.14, z - 0.3 + ox); Ho.L.set(bx + 0.12, y - 0.14, z + 0.3 + ox); Hk.R.set(bx - 0.1, y - 0.2, z + 0.24 + ox); Hk.L.set(bx - 0.1, y - 0.2, z - 0.24 + ox); o.userData.dmutAct = Ho.on ? 'idle' : 'talk';
  };
}
export function ashamMen(A, S, C) {
  const T = A.T, o = S.owner, k = kohenMesh(A), Ho = hands(T, o), Hk = hands(T, k), x = C.x - 2.4, z = C.z + 0.8, silver = new T.MeshStandardMaterial({ color: '#D5DAE2', metalness: 0.75, roughness: 0.3 }), two = [0, 1].map(() => { const c = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.03, 18), silver); A.G.add(c); return c; }), miz = kliMesh('42-mizrak-v3', { h: 0.42, metal: 0.6 }); let t = 0; A.G.add(miz); miz.visible = false;
  S.ram.position.set(x, FL, z); S.ram.rotation.y = -Math.PI / 2; o.position.set(x + 0.9, FL, z + 1.1); k.position.set(x - 1.5, FL, z + 0.9);
  return (dt, D) => {   // the kohen feels the ram's mouth (its teeth tell its years); then the owner shows two silver sela'im on his palm (Leviticus 5:15; Keritot 6:6)
    t += dt; const age = D.phase === 'age', val = D.phase === 'value', bl = D.phase === 'blood'; miz.visible = bl;
    if (bl) {   // (27.12: nobody stood at the corner: he holds the bowl by the altar's own wall)
      const sw = D.gifts.includes('ne'), y = sw ? Math.PI / 2 : 0; k.position.set(sw ? -54.4 : -27.2, FL, sw ? 7.4 : -19.6); k.rotation.y = y; Hk.on = true; Hk.palm = true; at(k, miz.position, 0.72, 0, 1.75); at(k, Hk.R, 0.66, 0.2, 1.66); at(k, Hk.L, 0.66, -0.2, 1.66); two.forEach((c) => { c.visible = false; }); return;
    }
    if (k.position.z < 5) k.position.set(x - 1.6, FL, z + 1.1);
    go(k, age ? x - 1.55 : x - 1.6, z + (age ? 0.75 : 1.1), age ? Math.PI / 2 + 0.7 : Math.PI / 2, dt); go(o, x + (val ? 0.35 : 0.9), z + 1.15, val ? -Math.PI / 2 : Math.PI + 0.5, dt); o.position.y = k.position.y = FL;
    Hk.on = age; Hk.palm = false; Hk.R.set(x - 0.98, FL + 1.28 + 0.03 * Math.sin(t * 2), z + 0.12); Hk.L.set(x - 0.85, FL + 1.62, z + 0.25); Ho.palm = val; Ho.on = age || val; if (val) { at(o, Ho.R, 0.7, 0.12, 1.92); at(o, Ho.L, 0.7, -0.1, 1.88); } else { Ho.R.set(x + 0.15, FL + 1.62, z + 0.3); Ho.L.set(x + 0.45, FL + 1.6, z + 0.35); }
    two.forEach((c, i) => { c.visible = val; c.position.set(Ho.R.x - 0.06 + 0.02 * i, Ho.R.y + 0.1 + 0.03 * i, Ho.R.z + 0.05 - 0.1 * i); });
  };
}
export const KINCAM = { eye: [-57.4, 20.6, 19], aim: [-49.8, 18.4, 14] };   // ── bodkim ── (beside the altar's south-western corner, where the bird's chatat is done, Zevachim 6:2; he had stood on the ramp and the eye was under it)
export function kinimMan(A, S) {
  const T = A.T, k = S.k, H = hands(T, k), b = wicker(0.62, true).children.filter((q) => q.name === 'dove')[0], g = (x, z) => { try { const y = A.ground(x, z); return Number.isFinite(y) ? y : FL; } catch (e) { return FL; } }; b.scale.setScalar(1.25); A.G.add(b); let t = 0;
  return (dt, D) => {   // he holds it at his chest, one hand under and one over its back; it looks about; for the act itself he goes behind the linen
    t += dt; const m = D.phase === 'melika', x = m ? -50.4 : -49.4, z = m ? 12.9 : 14.4; go(k, x, z, m ? 0 : -Math.PI / 2 + 0.5, dt, 'idle', 5); k.position.y = g(k.position.x, k.position.z); H.on = true; H.palm = false; at(k, b.position, 0.62, 0.02, 2.02 + 0.015 * Math.sin(t * 2)); b.rotation.y = k.rotation.y + Math.PI / 2 + 0.25 * Math.sin(t * 0.9) * (Math.sin(t * 0.31) > 0 ? 1 : 0.3); b.visible = !m && !D.done && D.phase !== 'end'; H.on = !D.done && D.phase !== 'end';
    at(k, H.R, 0.62, 0.16, 1.88); at(k, H.L, 0.66, -0.12, 2.14);
  };
}

/* ── bodkim (25.12.2026) ── the shelamim: nobody stood at the sorting table, the waving was a line of text and a white square flew to the fire.
   The kohen stands behind the table and his hands carry the share itself; at the waving the owner and the kohen face each other and the
   breast lies on both their hands (Menachot 5:6); at the fire he throws the fat from his two hands. */
export const SHELCAM = (TB) => ({ eye: [TB.x + 1.6, FL + 5.2, TB.z + 8.6], aim: [TB.x, FL + 2.7, TB.z - 1.6] });   // (on a phone the bars cover the upper 40 % of the picture: the heads stay under them)
export function shelMen(A, o) {
  const T = A.T, { C, TB, PY, TOP, parts, owner } = o, k = kohenMesh(A), H = hands(T, k), Ho = { R: new T.Vector3(), L: new T.Vector3() }, p3 = new T.Vector3(), home = {}, off = new T.Vector3();
  const s0 = { x: TB.x, z: TB.z - 2.15 }, fire = { x: PY.x - 0.7, z: PY.z + 4.3 }, by = (to) => C.parts.filter((q) => q.to === to).map((q) => parts[q.id]); let ph = '', t = 0, thr = -1; const from = new T.Vector3();
  k.position.set(s0.x, FL, s0.z); for (const [id, w] of Object.entries(parts)) home[id] = w.position.clone();
  const lift = (w) => { H.R.set(w.position.x - 0.3, w.position.y - 0.02, w.position.z - 0.12); H.L.set(w.position.x + 0.3, w.position.y - 0.02, w.position.z - 0.12); };
  return (dt) => {
    t += dt; if (C.phase !== ph) { ph = C.phase; t = 0; } const e = Math.min(1, dt * 12), dr = o.drag();
    k.visible = ph === 'sort' || ph === 'wave' || ph === 'burn' || ph === 'end'; H.on = k.visible; H.palm = false; if (!k.visible) return;
    if (ph === 'sort') {
      const id = o.held(), w = id && parts[id]; for (const q of C.parts) if (!q.bowl && q.id !== id) parts[q.id].position.lerp(home[q.id], e);
      go(k, w ? Math.max(TB.x - 3.6, Math.min(TB.x + 3.6, w.position.x)) : k.position.x, s0.z, 0, dt, 'idle', 7);
      if (w && dr) { const p = A.onPlane(dr.x, dr.y, { x: 0, y: FL + 1.75, z: 0 }); if (p) { p3.set(Math.max(TB.x - 4.3, Math.min(TB.x + 4.3, p.x)), FL + 1.75, Math.max(TB.z - 1.1, Math.min(TB.z + 0.9, p.z))); w.position.lerp(p3, e); } lift(w); }
      else { H.palm = true; H.R.set(k.position.x - 0.55, FL + 1.12, TB.z - 1.15); H.L.set(k.position.x + 0.55, FL + 1.12, TB.z - 1.15); }
      return;
    }
    if (ph === 'wave') {
      const M = [by('kohen')[0], by('kohen')[1]].filter(Boolean), w = o.wave(), u = w && w.t < 0.9 ? Math.sin(Math.PI * w.t / 0.9) : 0, d = w ? { fwd: [1, 0], back: [-1, 0], up: [0, 1], down: [0, -1] }[w.dir] : [0, 0];
      go(k, TB.x - 1.25, s0.z - 0.1, Math.PI / 2, dt, 'idle', 6); if (owner.position.distanceTo(k.position) > 14) owner.position.set(TB.x + 5.4, FL, s0.z - 0.1); go(owner, TB.x + 1.25, s0.z - 0.1, -Math.PI / 2, dt, 'idle', 6);
      const x = TB.x + 0.5 * u * d[0], y = FL + 2.15 + 0.62 * u * d[1], z = s0.z - 0.1; M.forEach((m, i) => { p3.set(x, y + 0.16 + 0.3 * i, z); m.position.lerp(p3, Math.min(1, dt * 14)); m.scale.setScalar(0.85); });
      H.R.set(x - 0.12, y - 0.14, z + 0.3); H.L.set(x - 0.12, y - 0.14, z - 0.3); Ho.R.set(x + 0.12, y - 0.02, z - 0.3); Ho.L.set(x + 0.12, y - 0.02, z + 0.3); owner.userData.dmutReach = () => (C.phase === 'wave' ? Ho : null); return;
    }
    const fat = by('altar')[0]; if (k.position.y < TOP - 1) { k.position.set(fire.x, TOP, fire.z); if (fat) { fat.visible = true; fat.scale.setScalar(0.95); } for (const m of by('kohen')) m.visible = false; }
    k.rotation.y = Math.atan2(PY.x - fire.x, PY.z - fire.z); k.userData.dmutAct = 'idle';
    if (ph === 'burn') { off.x += ((dr ? 0.35 : 0) - off.x) * e; at(k, from, 0.95 + off.x, 0, 1.9 + off.x * 0.7); if (fat) { fat.position.copy(from); lift(fat); } return; }
    if (thr < 0) thr = 0; thr += dt; const u = Math.min(1, thr / 0.55); if (fat) { p3.set(PY.x, TOP + 0.9, PY.z); fat.position.lerpVectors(from, p3, u); fat.position.y += 1.3 * u * (1 - u) * 2; fat.visible = thr < 1.6; }
    at(k, H.R, 1.2, 0.35, 2.1); at(k, H.L, 1.2, -0.35, 2.1); H.on = thr < 0.7; if (thr >= 0.9) k.userData.dmutAct = 'signal';
  };
}
