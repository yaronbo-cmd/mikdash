/* ── bamai-3 (25.12.2026) ── h160/yad160b.js — hands for the cards and chambers of rank 4 (report 33 §C4).
 *   chatatMan     he goes round the altar on the sovev from horn to horn, the bowl in his left hand, his right finger dips, strokes the horn
 *                 downward and is wiped on the rim (they were four circles on a drawn square)
 *   yoledetMen    the mother holds out her basket of birds, a kohen before her takes it from her hands
 *   lechemMan     both his hands raise the golden mould's two walls
 *   benachiyaMan  he lifts the cup to the light and turns it; at the serving he pours from the jug
 *   neilahMen     two men shut each gate that is picked, and the eye is with them (it was one dot in the whole night court)
 * Each maker gives a function called once a frame; off with ?gova=0. */
import { FL, kohenMesh, lambMesh } from './kit160.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { wicker } from '../olam/tnu-props.js';
import { go, at, hands } from '../h159/yad159.js';
import { gateOf } from '../h144/world4.js';

const sg = (h) => [h.includes('e') ? 1 : -1, h.includes('s') ? 1 : -1];
const PH = typeof innerHeight === 'number' && innerHeight < 460;   // (a phone: the bars cover the top, he stands lower in the picture)
export const hornCam = (K4, h) => { const c = K4.corners[h], [sx, sz] = sg(h); return { eye: [c.x - sx * 6.4, K4.sovev + 3.7, c.z + sz * 7.6], aim: [c.x - sx * 1.1, K4.sovev + (PH ? 3 : 2.1), c.z + sz * 0.1] }; };
/** the eye goes from horn to horn round the altar's outside; a straight way passed through the stone */
export function hornWay(A, X, K4, a, b) {
  const p = hornCam(K4, a), q = hornCam(K4, b), u = K4.corners[a], v = K4.corners[b], cx = (K4.corners.nw.x + K4.corners.se.x) / 2, cz = (K4.corners.nw.z + K4.corners.se.z) / 2, mx = (u.x + v.x) / 2, mz = (u.z + v.z) / 2, side = Math.abs(u.x - v.x) < 1;
  const eye = side ? [mx + Math.sign(mx - cx) * 13, Math.max(p.eye[1], q.eye[1]) + 1.5, mz] : [mx, Math.max(p.eye[1], q.eye[1]) + 1.5, mz + Math.sign(mz - cz) * 13];
  X.shot(eye, [mx, K4.sovev + 2.1, mz], 0.8); return { eye: q.eye, aim: q.aim, t: 0.8 };
}
export function chatatMan(A, S, K4) {
  const T = A.T, k = S.k, H = hands(T, k), Y = K4.sovev, bowl = kliMesh('42-mizrak-v3', { h: 0.5, metal: 1 }), blood = new T.MeshStandardMaterial({ color: '#6A161B', roughness: 0.6 }), marks = {}, v = new T.Vector3();
  A.G.add(bowl); const red = new T.Mesh(new T.CircleGeometry(0.2, 16).rotateX(-Math.PI / 2), blood); A.G.add(red);
  const st = (h) => { const c = K4.corners[h], [sx, sz] = sg(h); return { x: c.x - sx * 1.25, z: c.z + sz * 0.86, yaw: Math.atan2(sx * 0.8, -sz * 0.6), out: { x: c.x + sx * 0.8, z: c.z + sz * 0.8 }, horn: { x: c.x - sx * 0.52, z: c.z + sz * 0.03 } }; };
  let cur = 'se', way = [], t = 0, dn = 0; { const p = st('se'); k.position.set(p.x, Y, p.z); k.rotation.y = p.yaw; }
  S.gift9 = (h) => { if (marks[h]) return; const p = st(h), m = new T.Mesh(new T.CircleGeometry(0.16, 12).scale(0.8, 2.1, 1), blood); m.position.set(p.horn.x, 25.25, p.horn.z + sg(h)[1] * 0.02); if (sg(h)[1] < 0) m.rotation.y = Math.PI; marks[h] = m; A.G.add(m); };
  return (dt, D) => {
    t += dt; const h = D.phase === 'horns' ? D.horn() || cur : cur; if (h !== cur) { way = [st(cur).out, st(h).out]; cur = h; }
    const p = st(cur); let on = false; if (way.length) { if (go(k, way[0].x, way[0].z, p.yaw, dt, 'idle', 20)) way.shift(); } else on = go(k, p.x, p.z, p.yaw, dt, 'idle', 6);
    k.position.y = Y; at(k, v, 0.62, -0.32, 1.82); bowl.position.set(v.x, v.y - 0.05, v.z); red.position.set(v.x, v.y + 0.34, v.z); H.on = true; H.palm = false; at(k, H.L, 0.55, -0.42, 1.8);
    const f = A.has('stroke'); dn += ((f ? Math.max(0, Math.min(1, (f.y - f.y0) / 90)) : 0) - dn) * Math.min(1, dt * 12);
    if (!on || D.phase !== 'horns') { at(k, H.R, 0.55, -0.1, 1.95); return; }
    if (D.step === 'dip') at(k, H.R, 0.62, -0.26, 2.22 + 0.06 * Math.sin(t * 2)); else if (D.step === 'stroke') H.R.set(p.horn.x, 25.62 - 0.75 * dn, p.horn.z + sg(cur)[1] * 0.1); else at(k, H.R, 0.55 + 0.12 * Math.sin(t * 3), -0.06, 2.2);
  };
}

const YI = 13.5;   /* (the court of Israel, by Nikanor's gate, is 2.5 below the kohanim's: Middot 2:6. Hands reckoned from the upper floor bent everybody) */
export const NIKCAM = (K4) => ({ eye: [K4.nikanor.x - 5.4, YI + 4.4, K4.nikanor.z + 5.6], aim: [K4.nikanor.x + 0.9, YI + 2.5, K4.nikanor.z + 0.7] });
export function yoledetMen(A, S, K4) {
  const T = A.T, x = K4.nikanor.x, z = K4.nikanor.z, b = wicker(0.62, true), k = kohenMesh(A), H = hands(T, k), M = hands(T, S.m), v = new T.Vector3(), lamb = lambMesh(A); let bi = 0; const doves = b.children.filter((q) => q.name === 'dove'); A.G.add(b); lamb.position.set(x + 1.5, YI, z + 2.1); lamb.rotation.y = -Math.PI / 2 - 0.5;
  S.m.position.set(x + 2.1, YI, z + 0.9); S.m.rotation.y = -Math.PI / 2 + 0.2; S.f.position.set(x + 3.6, YI, z - 0.7); S.f.rotation.y = -Math.PI / 2; k.position.set(x - 0.3, YI, z + 0.5); k.rotation.y = Math.PI / 2 + 0.15; let u = 0, t = 0;
  return (dt, D) => {
    t += dt; const his = D.phase === 'order' || D.phase === 'blood'; u += ((his ? 1 : 0) - u) * Math.min(1, dt * 3); const its = D.items ? D.items() : []; lamb.visible = its.includes('lamb') && D.phase !== 'home' && !D.done; doves.forEach((q, i) => { q.visible = i < its.length - (its.includes('lamb') ? 1 : 0); });   /* (bodkim 14: the basket shows what is written) */
    if (D.bi !== bi) { bi = D.bi; if (!D.done) S.m.position.x = x + 8; }
    if (D.phase === 'home' || D.done) { M.on = false; H.on = false; b.visible = false; k.userData.dmutAct = 'greet'; if (D.done) go(S.m, x + 9, z + 1.2, Math.PI / 2, dt, 'idle', 2.4); else go(S.m, x + 2.1, z + 0.9, -Math.PI / 2 + 0.2, dt); return; }
    b.visible = true; k.userData.dmutAct = 'idle'; go(S.m, x + 2.1, z + 0.9, -Math.PI / 2 + 0.2, dt); at(S.m, v, 0.85, 0, 1.72); const a = v.clone(); at(k, v, 0.8, 0, 1.75); a.lerp(v, u); b.position.set(a.x, a.y - 0.3 + 0.02 * Math.sin(t * 1.3), a.z); b.rotation.y = -Math.PI / 2; b.children.forEach((q, i) => { if (q.name === 'dove') q.rotation.y = (i % 2 ? 0.5 : -0.5) + 0.35 * Math.sin(t * 0.8 + i * 2.1) * (Math.sin(t * 0.37 + i) > 0 ? 1 : 0.2); }); M.on = u < 0.6; H.on = true;
    M.R.set(a.x + 0.1, a.y - 0.05, a.z - 0.34); M.L.set(a.x + 0.1, a.y - 0.05, a.z + 0.34); if (u > 0.35) { H.R.set(a.x - 0.05, a.y - 0.08, a.z + 0.34); H.L.set(a.x - 0.05, a.y - 0.08, a.z - 0.34); } else { at(k, H.R, 0.75, 0.35, 1.6); at(k, H.L, 0.75, -0.35, 1.6); }
  };
}

/** o: { x, y, z } the mould's foot on the table; he stands behind it and looks at the eye */
export function lechemMan(A, S, o) {
  const k = S.k, H = hands(A.T, k); k.position.set(o.x, FL, o.z - 1.45); k.rotation.y = 0; let q = [0.2, 0.2], t = 0;
  return (dt, D) => {
    t += dt; k.userData.dmutAct = 'idle'; H.on = true; H.palm = D.phase !== 'mold'; for (const s of [0, 1]) q[s] += ((D.phase === 'mold' ? D.wall[s] : 0.1) - q[s]) * Math.min(1, dt * 10);
    const y = (s) => o.y + 0.1 + 1.15 * Math.max(0.12, q[s]); if (D.phase === 'mold') { H.R.set(o.x - 1.14, y(0) + 0.03, o.z - 0.42); H.L.set(o.x + 1.14, y(1) + 0.03, o.z - 0.42); }
    else { const u = 0.12 * Math.sin(t * 3.2); H.R.set(o.x - 0.35, o.y + 0.1, o.z - 0.45 + u); H.L.set(o.x + 0.35, o.y + 0.1, o.z - 0.45 + u); }
  };
}

export function benachiyaMan(A, S, BN) {
  const T = A.T, k = S.k, H = hands(T, k), cup = kliMesh('42-mizrak-v3', { h: 0.36, metal: 0.4 }), jug = kliMesh('52-kad-shemen-v3', { h: 0.95 }), wine = new T.Mesh(new T.CircleGeometry(0.13, 16).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#7A1A3A', roughness: 0.2 })), v = new T.Vector3(); A.G.add(cup, jug, wine);
  k.position.set(BN.door.x + 1.5, FL, BN.door.z + 1.5); k.rotation.y = 0.55; let t = 0, tl = 0, up = 0;
  return (dt, D) => {
    t += dt; const f = A.has('pour') || A.has('cup'), sw = A.has('swirl'); k.userData.dmutAct = 'idle'; tl += ((f ? 1 : 0) - tl) * Math.min(1, dt * 7); up += ((D.phase === 'sort' && D.sample >= 0.3 && !f ? 1 : 0) - up) * Math.min(1, dt * 4);
    at(k, v, 0.82, 0.12 + 0.05 * (sw ? Math.sin(t * 8) : 0), 1.75 + 0.3 * up); cup.position.set(v.x, v.y, v.z + (sw ? 0.05 * Math.cos(t * 8) : 0)); wine.position.set(cup.position.x, v.y + 0.12 + 0.18 * Math.min(1, D.sample || 0.6), cup.position.z); at(k, H.R, 0.76, 0.3, v.y - FL + 0.12);
    at(k, v, 0.72, -0.5 + 0.22 * tl, 1.55 + 0.75 * tl); jug.position.copy(v); jug.rotation.set(0, k.rotation.y, 0); jug.rotateZ(1.15 * tl); at(k, H.L, 0.7, -0.62 + 0.2 * tl, 2.0 + 0.55 * tl);
  };
}

/** gates: { x, z }; the gate's own wall is north (z < 0), south, or Nikanor in the east (x ≥ −2) */
export function gateCam9(g0) { const e = Math.abs(g0.z) < 20, g = e ? g0 : { x: g0.x, z: Math.sign(g0.z) * 63.4 };   /* (bodkim 15: the side gates' leaves hang on the court's face of the wall, the men stood behind them) */ const n = e ? [-1, 0] : [0, -Math.sign(g.z)], s = e ? [0, 1] : [1, 0]; return { eye: [g.x + n[0] * 11.5 + s[0] * 5.5, FL + 5.2, g.z + n[1] * 11.5 + s[1] * 5.5], aim: [g.x, FL + 3.4, g.z], n, s, g }; }
/** ── bodkim 15 ── THE LEAVES of the gate he is at: open when he comes, they turn with the finger and meet, then the bolt goes in. The five side
 * gates: stage 4's own leaves; Nikanor (its leaves are one mesh with the wall, standing open in the passage): two bronze ones drawn here */
function gateLeaves(A, NL) {
  const T = A.T, OPEN = 1.4, th = {}, st = {}, nk = NL.gates.find((q) => q.k === 'nikanor'), m = new T.MeshStandardMaterial({ color: '#B0753A', metalness: 0.7, roughness: 0.42 }), d = new T.MeshStandardMaterial({ color: '#8A5828', metalness: 0.7, roughness: 0.5 }), H = 19.6;
  const own = [-1, 1].map((s) => { const h = new T.Group(); h.position.set(nk.x + 0.25, 13.6, nk.z + s * 5); const put = (w, hh, t, mt, z, y, x = 0) => { const q = new T.Mesh(new T.BoxGeometry(t, hh, w), mt); q.position.set(x, y, -s * z); q.castShadow = q.receiveShadow = true; h.add(q); }; put(4.96, H, 0.3, m, 2.5, H / 2); for (let r = 0; r < 5; r++) for (const c of [1.35, 3.65]) { put(1.9, 3.3, 0.1, d, c, 2.1 + r * 3.85, -0.18); put(1.3, 2.7, 0.1, m, c, 2.1 + r * 3.85, -0.24); } const ring = new T.Mesh(new T.TorusGeometry(0.42, 0.07, 10, 26).rotateY(Math.PI / 2), d); ring.position.set(-0.36, 5, -s * 4.3); h.add(ring); A.G.add(h); return { h, s }; });
  const set = (k, a) => { th[k] = a; if (k === 'nikanor') { for (const { h, s } of own) h.rotation.y = -s * a; return; } const Q = gateOf(k); if (!Q) return; for (const L of Q.leaves) L.setTheta(a); };
  const bolt = (k, on) => { const Q = k !== 'nikanor' && gateOf(k); if (Q && Q.beamNight) Q.beamNight.visible = on; };
  for (const g of NL.gates) { const Q = g.k !== 'nikanor' && gateOf(g.k); if (Q) st[g.k] = { b: Q.beamNight && Q.beamNight.visible }; set(g.k, OPEN); bolt(g.k, false); }
  return { set, bolt, OPEN, th, own: (k) => k === 'nikanor' || !gateOf(k) || !gateOf(k).beamNight, back() { for (const k of Object.keys(st)) { const Q = gateOf(k); if (!Q) continue; for (const L of Q.leaves) L.setTheta(0); if (Q.beamNight) Q.beamNight.visible = st[k].b; } } };
}
export function neilahMen(A, S, NL) {
  let LV = null; try { LV = gateLeaves(A, NL); S.leaves9 = LV; } catch (e) { console.error('[h160] leaves', e && e.message); }
  const T = A.T, k = S.k, b = kohenMesh(A), H = [hands(T, k), hands(T, b)], bar = new T.Mesh(new T.BoxGeometry(8.4, 0.42, 0.34), new T.MeshStandardMaterial({ color: '#7A5230', roughness: 0.85 })); bar.castShadow = true; bar.visible = false; A.G.add(bar); b.visible = false; let cur = null, t = 0, sl = 0; H[0].on = H[1].on = false; const rg = new T.Vector3();
  /* ── bodkim ── at the slab: he kneels and both his hands are on its ring (they pointed at the middle of the world) */
  S.slab9 = (dt) => { S.tv.ring.updateWorldMatrix(true, false); S.tv.ring.getWorldPosition(rg); k.userData.dmutAct = 'kneel'; H[0].on = true; H[0].R.set(rg.x, rg.y + 0.1, rg.z + 0.14); H[0].L.set(rg.x, rg.y + 0.1, rg.z - 0.14); void dt; };
  return (dt, D) => {
    t += dt; const g0 = D.cur && NL.gates.find((q) => q.k === D.cur), g = g0 && gateCam9(g0).g; b.visible = !!g;
    if (LV) for (const q of D.gates) { const f = q === D.cur && D.step === 'close' ? A.has('swipe') : null, want = D.locked.includes(q) || (q === D.cur && D.step !== 'close') ? 0 : LV.OPEN * (1 - (f ? Math.min(0.92, Math.abs(f.x - f.x0) / 170) : 0)); if (Math.abs(want - LV.th[q]) > 0.002) LV.set(q, LV.th[q] + (want - LV.th[q]) * Math.min(1, dt * 7)); LV.bolt(q, D.locked.includes(q) || (q === D.cur && D.step === 'key')); } bar.visible = false; if (!g) { H[0].on = false; cur = null; return false; }
    const C = gateCam9(g0), yaw = Math.atan2(-C.n[0], -C.n[1]), shut = D.step !== 'close', pf = A.has('swipe'), d = shut ? 1.15 : 2.6 - (pf ? Math.min(1.2, Math.abs(pf.x - pf.x0) / 90) : 0); if (cur !== g0.k) { cur = g0.k; sl = 0; [k, b].forEach((m, i) => { m.position.set(g.x + C.n[0] * 5 + C.s[0] * (i ? -1.5 : 1.5), FL, g.z + C.n[1] * 5 + C.s[1] * (i ? -1.5 : 1.5)); m.rotation.y = yaw; }); }
    if (D.step === 'key') { bar.visible = !LV || LV.own(g0.k); sl = 1; } else if (D.step !== 'close') { bar.visible = true; sl = pf ? Math.min(1, Math.abs(pf.x - pf.x0) / 160) : 0; }
    const off = (1 - sl) * 4.4; bar.position.set(g.x + C.n[0] * 0.55 + C.s[0] * off, FL + 2.15, g.z + C.n[1] * 0.55 + C.s[1] * off); bar.rotation.y = C.s[0] ? 0 : Math.PI / 2;
    [k, b].forEach((m, i) => {
      const s = (i ? -1.5 : 1.5) + (D.step !== 'close' && D.step !== 'key' ? off * 0.5 : 0), on = go(m, g.x + C.n[0] * d + C.s[0] * s, g.z + C.n[1] * d + C.s[1] * s, yaw, dt, D.step === 'close' && pf ? 'push' : 'idle', 4.5), h = H[i]; h.on = on || D.step !== 'close'; h.palm = D.step === 'close';
      if (D.step === 'close') { at(m, h.R, 1.0, 0.4, 2.45); at(m, h.L, 1.0, -0.4, 2.45); } else if (D.step === 'key' && !i) { at(m, h.R, 0.75, 0.1, 2.5 + 0.04 * Math.sin(t * 5)); at(m, h.L, 0.8, -0.35, 2.3); h.palm = true; } else { at(m, h.R, d - 0.62, 0.4, 2.2); at(m, h.L, d - 0.62, -0.4, 2.2); }
    }); return true;
  };
}
