/* ── bamai-3 (25.12.2026) ── h162/yad162.js — hands for the musafs (report 33 §C6).
 *   musafsMen    two kohanim of Shabbat's musaf, both seen from the ramp's foot: the left one walks to the altar's south-western corner
 *                with the bowl of the blood, the right one goes up the ramp with the shares; each lifts what he holds as his phrase closes
 *   musafRcMen   the bull's twenty-four of Rosh Chodesh: real men, two and two up the ramp, each with his share, each at his own pace
 *                (they were small drawings on a grey stripe)
 * Each maker gives a function called once a frame; off with ?gova=0. */
import { BOOK } from '../world/grid.js';
import { FL, kohenMesh } from './kit162.js';
import { kliMesh } from '../dmuyot/kelim.js'; import { ambientDmut } from '../dmuyot/index.js'; import { BEAST } from '../dmuyot/gova.js';
import { share } from '../olam/tnu-ezrach.js';
import { go, at, hands, ease } from '../h159/yad159.js';

/** the ramp's face: its foot at z 42.5 on the court's floor, its head at z 10.5 on the altar's top */
export const rampY = (z) => FL + 9 * Math.max(0, Math.min(1, (42.5 - z) / 32));

/* (the eye is on the altar's edge and looks south, down on both: their faces and what they lift; from behind they hid it with their backs) */
export const MUSCAM = { eye: [-48.4, 28.4, 10.6], aim: [-48.2, 20.8, 25.6] };
export function musafsMen(A, S) {
  const T = A.T, a = S.ka, b = S.kb, Ha = hands(T, a), Hb = hands(T, b), bowl = kliMesh('42-mizrak-v3', { h: 0.5, metal: 1 }), red = new T.Mesh(new T.CircleGeometry(0.2, 16).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#6A161B', roughness: 0.6 })), limb = share(0), v = new T.Vector3(), up = [0, 0]; let t = 0; Ha.wrap = 0.24; Hb.wrap = 0.26;
  A.G.add(bowl, red, limb); a.position.set(-53.4, FL, 42); b.position.set(-42.6, rampY(41), 41); a.rotation.y = b.rotation.y = Math.PI;
  return (dt, D) => {
    t += dt; for (const i of [0, 1]) { const w = D.phase !== 'lanes' || D.lanes[i].done ? 0.12 : ease((D.soon(i) - 0.25) / 0.75); up[i] += (w - up[i]) * Math.min(1, dt * 7); }
    const pa = Math.min(1, D.prog(0)), pb = Math.min(1, D.prog(1)); go(a, -53.4, 42 - 18 * pa, Math.PI, dt, 'idle', 5); a.position.y = FL; go(b, -42.6, 41 - 18 * pb, Math.PI, dt, 'idle', 5); b.position.y = rampY(b.position.z);
    const ya = 1.75 + 1.75 * up[0] + 0.03 * Math.sin(t * 6), yb = 1.8 + 1.65 * up[1] + 0.03 * Math.sin(t * 5.3 + 1);
    at(a, bowl.position, 0.72 - 0.35 * up[0], 0, ya); red.position.set(bowl.position.x, bowl.position.y + 0.36, bowl.position.z); at(a, Ha.R, 0.7 - 0.35 * up[0], 0.28, ya + 0.12); at(a, Ha.L, 0.7 - 0.35 * up[0], -0.28, ya + 0.12);
    at(b, limb.position, 0.74 - 0.35 * up[1], 0, yb); limb.rotation.y = b.rotation.y; at(b, Hb.R, 0.7 - 0.35 * up[1], 0.36, yb - 0.1); at(b, Hb.L, 0.7 - 0.35 * up[1], -0.36, yb - 0.1); void v;
  };
}

export const RCCAM = { eye: [-24.5, FL + 6.4, 55], aim: [-37.5, FL + 3, 38.5] }, RCCAM2 = { eye: [-23.5, FL + 9, 45], aim: [-38, FL + 6, 25] };
export function musafRcMen(A, S) {
  /* ── middot ── level 3 has eleven more (the ram's), and before the first load the goat, the bull and the ram themselves stand at the ramp's
     foot at their life size, each held by a kohen (they were a bull and a goat of 70 pixels in the air, and the waiting kohanim 36 dolls over the ramp) */
  const three = S.D9 && S.D9.loads.length > 1, NB = 24;
  const T = A.T, M = [], N = three ? 35 : NB, COL3 = -44.2, col = (i) => (i >= NB ? COL3 + 0.3 * Math.sin(i * 2.3) : (i % 2 ? -35.9 : -40.1) + 0.35 * Math.sin(i * 2.7)); let t = 0, near = false;
  for (let i = 0; i < N; i++) {
    const k = kohenMesh(A), H = hands(T, k), q = share(i < 20 ? i % 5 : 5 + (i % 3)); q.scale.setScalar(0.92 + 0.05 * (i % 4)); A.G.add(q); const r = i >> 1, z0 = i >= NB ? 44.6 + (i - NB) * 1.95 : 43.6 + r * 1.95 + 0.3 * Math.sin(i * 4.1); k.position.set(col(i), FL, z0); k.rotation.y = Math.PI; M.push({ k, H, q, z0, lag: 0.25 * Math.sin(i * 3.3), y: 1.66 + 0.16 * Math.sin(i * 1.9), wt: 0 });
  }
  S.bull.visible = false; const BS = [];
  if (three) for (const [k, id, h, x, z, yaw, who, sd, ah = 0.62] of [['seir', 'sair', BEAST.sair, -39.4, 46.2, 0.95, 0, -1.25], ['par', 'par', BEAST.par, -35.6, 44.2, 0.55, 1, -1.35], ['par', 'keves', BEAST.ayil, -32.9, 42.7, 0.75, 3, 1.5, 0.1]]) {
    const g = new T.Group(); g.position.set(x, FL, z); g.rotation.y = yaw; g.userData.freeY = true; A.G.add(g); try { ambientDmut(g, id, h); } catch (e) { /* */ }
    const rope = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 6), new T.MeshStandardMaterial({ color: '#9A7A4C', roughness: 0.95 })); A.G.add(rope); BS.push({ k, g, h, m: M[who], rope, x, z, yaw, sd, ah });
  }
  /** the beast's (or the next waiting man's) place in the picture: { x, y0 = feet, y1 = top } */
  const box = (x, y, z, h) => { const a = A.scr(x, y, z), b = A.scr(x, y + h, z); return { x: a.x, y0: a.y, y1: b.y, on: a.on !== false }; };
  S.beasts9 = () => BS.map((b) => ({ k: b.k, ...box(b.x, FL, b.z, b.h) }));
  S.wait9 = () => { const m = M[S.next9]; return m ? box(m.k.position.x, m.k.position.y, m.k.position.z, 3.5) : null; };
  const up9 = new T.Vector3(0, 1, 0), p9 = new T.Vector3(), q9 = new T.Vector3();
  return (dt, D, X) => {
    t += dt; const L = D.loads[0].parts, all = D.phase === 'horn' || D.phase === 'march' || D.done, sum = (P) => P.reduce((s, p) => s + p.got, 0), goat = D.phase === 'goat', got = goat ? 0 : D.li > 0 || all ? NB : sum(L), got2 = three ? (all ? N - NB : D.li > 0 ? sum(D.loads[1].parts) : 0) : 0, c = S.climb;
    S.next9 = D.phase !== 'assign' ? -1 : D.li > 0 ? NB + got2 : got;
    for (const b of BS) {   // (the three beasts and those who hold them, till the goat goes first)
      b.g.visible = b.rope.visible = goat; if (!goat) continue; const s9 = Math.sin(b.yaw), c9 = Math.cos(b.yaw), hd = b.k === 'seir' ? 0.62 : 0.66; b.g.userData.dmutAct = Math.sin(t * 0.31 + b.x) > 0.55 ? 'alert' : null;
      const x = b.x + s9 * b.h * b.ah + c9 * b.sd, z = b.z + c9 * b.h * b.ah - s9 * b.sd; go(b.m.k, x, z, b.yaw + 0.35 * Math.sin(t * 0.4 + b.x), dt, 'idle', 6); b.m.k.position.y = FL; b.m.q.visible = false; b.m.wt = 0; b.m.H.on = true; at(b.m.k, b.m.H.L, 0.55, -0.12, 1.75); at(b.m.k, b.m.H.R, 0.5, 0.16, 1.55);
      p9.copy(b.m.H.L); q9.set(b.x + s9 * b.h * hd, FL + b.h * 0.72, b.z + c9 * b.h * hd); b.rope.position.copy(p9).add(q9).multiplyScalar(0.5); b.rope.scale.y = p9.distanceTo(q9); b.rope.quaternion.setFromUnitVectors(up9, q9.sub(p9).normalize());
    }
    if (!near && c > 0.15) { near = true; try { X.shot(RCCAM2.eye, RCCAM2.aim, 3); } catch (e) { /* */ } }
    M.forEach((m, i) => {
      if (goat && BS.some((b) => b.m === m)) return; const { k, H, q } = m, has = i < NB ? i < got : i - NB < got2, z = m.z0 - 32.5 * Math.max(0, c + (c > 0.02 && c < 0.98 ? 0.03 * m.lag : 0)), aside = has ? 0 : i >= NB ? -3.8 : goat ? (i % 2 ? -10 : -4.2) : i % 2 ? 4.2 : -4.2; k.visible = !(S.drag9 && i === S.next9); go(k, col(i) + aside, Math.min(65.6, z), has ? Math.PI : i % 2 ? -Math.PI / 2 : Math.PI / 2, dt, has ? 'idle' : i % 3 ? 'idle' : 'talk', 4.4 + m.lag * 2); k.position.y = rampY(k.position.z);
      m.wt += ((has ? 1 : 0) - m.wt) * Math.min(1, dt * 4); q.visible = m.wt > 0.3; H.on = has; const sw = D.sway && D.phase === 'march' ? 0.12 * Math.sin(t * 5 + i) : 0, y = m.y - 0.5 * (1 - m.wt) + 0.02 * Math.sin(t * (1.1 + 0.1 * (i % 5)) + i); at(k, q.position, 0.74, sw, y); q.rotation.set(0, k.rotation.y, sw); at(k, H.R, 0.7, 0.34 + sw, y - 0.1); at(k, H.L, 0.7, -0.34 + sw, y - 0.1);
    });
  };
}

/* ── the water and the wine: he stands on the altar behind two real silver bowls, a flask in each hand; the streams fall into the bowls ── */
export const SEFCAM = (C) => ({ eye: [C.x + 4.4, C.y + 4.8, C.z + 6.4], aim: [C.x + 0.3, C.y + 2.35, C.z - 1.1] });
export function sefalimMan(A, S, SF) {
  const T = A.T, k = S.k, old = k.userData.dmutReach, C = SF.cups, two = S.two, H = hands(T, k), v = new T.Vector3(), M = [], z = C.z - 0.35;
  const water = new T.MeshStandardMaterial({ color: '#9CCBEF', roughness: 0.08, transparent: true, opacity: 0.82 }), wine = new T.MeshStandardMaterial({ color: '#5E1230', roughness: 0.15 });
  (two ? [-0.62, 0.62] : [0]).forEach((dx, i) => {
    const bowl = kliMesh('51-sefel-v3', { h: 0.72, metal: 1 }), f = new T.Group(), q = kliMesh('50-tzlochit-v3', { h: 0.86, metal: 0.9 }), top = new T.Mesh(new T.CircleGeometry(0.3, 28).rotateX(-Math.PI / 2), i ? wine : water), st = new T.Mesh(new T.CylinderGeometry(0.03, 0.02, 1, 9), i ? wine : water);
    { const c = bowl.userData.kli; c.ready && c.ready.then(() => c.mats.forEach((m) => { m.map = null; m.color.set('#D3D9E2'); m.metalness = 0.62; m.roughness = 0.34; m.needsUpdate = true; })); if (i) { const c2 = q.userData.kli; c2.ready && c2.ready.then(() => c2.mats.forEach((m) => { m.map = null; m.color.set('#D3D9E2'); m.metalness = 0.62; m.roughness = 0.34; m.needsUpdate = true; })); } } bowl.position.set(C.x + dx, C.y + 0.16, z); { const st9 = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 0.4, 20), new T.MeshStandardMaterial({ color: '#E4DED0', roughness: 0.85 })); st9.position.set(C.x + dx, C.y + 0.2, z); st9.castShadow = st9.receiveShadow = true; A.G.add(st9); }   /* (its nose stands in a stone ring: on its nose alone it hung in the air) */
    q.position.y = -0.43; f.add(q); A.G.add(bowl, f, top, st); bowl.visible = top.visible = st.visible = f.visible = false; M.push({ bowl, f, top, st, x: C.x + dx, tip: 0, s: i ? -1 : 1 });
  });
  let up = 0.4, t = 0; const reach0 = k.userData.dmutReach;
  return (dt, D) => {
    t += dt; const on = D.phase === 'pour'; k.userData.dmutReach = on ? reach0 : old; for (const m of M) { m.bowl.visible = m.f.visible = on; if (!on) m.top.visible = m.st.visible = false; } S.fl.visible = !on; if (!on) return;
    k.position.set(C.x, C.y, z - 1.25); k.rotation.y = 0; k.userData.dmutAct = 'idle'; up += (Math.max(0, Math.min(1, D.hands)) * 0.75 - up) * Math.min(1, dt * 5); H.on = true; H.palm = false;
    M.forEach((m, i) => {
      const c = D.cups[i]; if (!c) return; const run = c.eff > 0.02 && c.src > 0; m.tip += ((run ? 0.75 + 0.5 * c.eff : 0) - m.tip) * Math.min(1, dt * 9);
      const y = C.y + 1.85 + up + 0.02 * Math.sin(t * 1.7 + i); m.f.position.set(m.x - m.s * 0.42 - (two ? 0 : 0.05), y, z - 0.12); m.f.rotation.set(0, 0, -m.s * m.tip);   /* (the neck leans in over the bowl, away from his face) */
      m.top.visible = c.lvl > 0.01; m.top.position.set(m.x, C.y + 0.5 + 0.31 * Math.min(1, c.lvl), z); m.top.scale.setScalar(0.72 + 0.28 * Math.min(1, c.lvl));
      const y1 = y + 0.43 * Math.cos(m.tip), x1 = m.f.position.x + m.s * 0.43 * Math.sin(m.tip), y0 = m.top.position.y; m.st.visible = run && m.tip > 0.5; if (m.st.visible) { v.set(m.x - x1, y0 - y1, z - m.f.position.z); const L = v.length(); m.st.scale.set(0.7 + 1.6 * c.eff, L, 0.7 + 1.6 * c.eff); m.st.position.set((x1 + m.x) / 2, (y1 + y0) / 2, (z + m.f.position.z) / 2); m.st.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), v.normalize()); }
    });
    const a = M[0].f.position, b = M[1] && M[1].f.position; H.R.set(a.x - (b ? 0.05 : 0.2), a.y - 0.08, a.z - 0.12); if (b) H.L.set(b.x + 0.05, b.y - 0.08, b.z - 0.12); else H.L.set(a.x + 0.16, a.y - 0.24, a.z - 0.1);
  };
}

/* ── the one flask of oil: he stands before the shelf in the oil chamber, a lamp in his left hand; the jar that is touched comes to his right ── */
const LISH = { x: 15, z: 30.6 };
export const PACHCAM = (A) => { const Y = ground(A); return { eye: [LISH.x + 4.4, Y + 4.1, LISH.z + 6.6], aim: [LISH.x - 0.1, Y + 1.95, LISH.z + 0.5] }; };
function ground(A) { try { const y = A.ground(LISH.x, LISH.z + 2); if (Number.isFinite(y)) return y; } catch (e) { /* */ } return 6; }
export function pachMan(A, S, D0) {
  const T = A.T, Y = ground(A), k = kohenMesh(A), H = hands(T, k), wood = new T.MeshStandardMaterial({ color: '#6A4A2C', roughness: 0.9 }), box = (w, h, d, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), wood); b.position.set(LISH.x + x, Y + y, LISH.z + z); b.castShadow = b.receiveShadow = true; A.G.add(b); };
  for (const y of [0.55, 1.75, 2.95]) box(6.5, 0.13, 1.0, 0, y, 0); for (const x of [-3.2, 3.2]) box(0.16, 3.5, 0.95, x, 1.75, 0);
  for (let i = 0; i < 5; i++) { const q = kliMesh('52-kad-shemen-v3', { h: 0.95 + 0.12 * (i % 3), yaw: i * 1.3 }); q.position.set(LISH.x - 2.5 + i * 1.24 + 0.08 * Math.sin(i * 5), Y + 3.02, LISH.z); A.G.add(q); }
  const M = D0.jugs.map((j, i) => {   /* (whole dust: a pale even coat; a jar that hands have touched shows its clay) */
    const q = kliMesh('50-tzlochit-v3', { h: 0.72, yaw: i * 1.7 }), c = q.userData.kli; c.ready && c.ready.then(() => c.mats.forEach((m) => (j.dust === 'whole' ? m.color.setRGB(1.5, 1.46, 1.36) : m.color.setRGB(0.92, 0.66, 0.46)))); const home = new T.Vector3(LISH.x - 2.6 + (i % 6) * 1.04, Y + 1.75 - 1.2 * Math.floor(i / 6) + 0.07, LISH.z + 0.12);
    const wax = new T.Mesh(new T.CylinderGeometry(0.085, 0.1, 0.06, 16), new T.MeshStandardMaterial({ color: '#9A1D1D', roughness: 0.4 })); if (j.wax !== 'whole') { wax.scale.set(0.8, 0.7, 0.45); wax.rotation.z = 0.35; } wax.position.y = 0.73; q.add(wax); q.position.copy(home); A.G.add(q); return { q, home, u: 0 };
  });
  const clay = new T.MeshStandardMaterial({ color: '#A8643C', roughness: 0.85, side: T.DoubleSide }), lamp = new T.Mesh(new T.LatheGeometry([[0, 0], [0.1, 0], [0.17, 0.06], [0.16, 0.11], [0.06, 0.13]].map((p) => new T.Vector2(...p)), 20), clay), fl = new T.Mesh(new T.SphereGeometry(0.055, 10, 10).scale(1, 2.2, 1), new T.MeshBasicMaterial({ color: '#FFD27A' })), li = new T.PointLight('#FFB45A', 16, 13, 1.5); A.G.add(lamp, fl, li);
  k.position.set(LISH.x - 1.6, Y, LISH.z + 1.9); k.rotation.y = 2.6; const to = new T.Vector3(); let t = 0; S.jp = (i) => { const p = M[i].q.position; return A.scr(p.x, p.y + 0.36, p.z); };
  return (dt, D) => {
    if (D.phase !== 'search') { H.on = false; li.visible = fl.visible = lamp.visible = false; return; }
    t += dt; const s = S.sel, h = s == null ? null : M[s].home; go(k, h ? h.x - 1.05 : LISH.x - 1.6, LISH.z + 1.9, 2.45, dt, 'idle', 3); k.position.y = Y; at(k, to, 0.7, 0.2, 2.02);
    M.forEach((m, i) => { m.u += ((i === s ? 1 : 0) - m.u) * Math.min(1, dt * 6); if (m.u < 0.002) m.u = 0; m.q.position.lerpVectors(m.home, to, m.u); m.q.position.y += 0.35 * 4 * m.u * (1 - m.u) * 0.6; });
    if (h) { const p = M[s].q.position; H.R.set(p.x + 0.1, p.y + 0.24, p.z + 0.14); } else at(k, H.R, 0.55, 0.32, 1.75 + 0.04 * Math.sin(t)); at(k, H.L, 0.72, -0.3, 2.3 + 0.02 * Math.sin(t * 2)); H.on = true; H.palm = false;
    lamp.position.set(H.L.x, H.L.y + 0.06, H.L.z); fl.position.set(H.L.x, H.L.y + 0.27, H.L.z); fl.scale.y = 1 + 0.16 * Math.sin(t * 13) + 0.1 * Math.sin(t * 21); li.position.set(fl.position.x, fl.position.y + 0.1, fl.position.z); li.intensity = 16 + 1.8 * Math.sin(t * 11);
  };
}

/* ── the queue of the festival: a family comes in by Nikanor's gate and stands before the child: the father points where the beast he looks at
   shall go, the mother holds the little one's hand, the grandfather leans on his staff, and the boy holds the lamb by its rope ── */
const YI = 13.5;   /* the court of Israel's floor, by Nikanor's gate */
export const REGCAM = (R) => ({ eye: [R.gate.x - 9.6, YI + 5, R.gate.z + 1.2], aim: [R.gate.x + 0.8, YI + 1.9, R.gate.z] });
export function regelMen(A, S, R) {
  const T = A.T, X0 = R.gate.x + 0.5, Z0 = R.gate.z, F = [['ole-regel', 0, 0, 1], ['isha-ola-regel', 1, 1.7, 1], ['yeled-kehe', -0.9, -2, 1], ['ole-regel-zaken', 1.6, -1, 0.97]].map(([id, dx, dz, s]) => { const k = kohenMesh(A, { robe: '#8A6A3A', id }); k.scale.multiplyScalar(s); k.position.set(X0 + 9 + dx, YI, Z0 + dz * 0.6); return { k, H: hands(T, k), dx, dz, s }; });
  const ko = kohenMesh(A), Hk = hands(T, ko), lamb = new T.Group(), meat = share(1), rope = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), new T.MeshStandardMaterial({ color: '#9A7A4C', roughness: 0.95 })), staff = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.2, 8), new T.MeshStandardMaterial({ color: '#6A4A2C', roughness: 0.9 })), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), w = new T.Vector3();
  try { ambientDmut(lamb, 'keves', 1.7); } catch (e) { /* */ } A.G.add(lamb, meat, rope, staff); ko.position.set(X0 - 1, YI, Z0 + 3.4); for (const k of S.fam) k.visible = false;
  let t = 0, fi = 0, out = 0, side = 0, wx = 0, wy = 0;   /* (the share goes out, back, up and down with the child's own thumbs) */
  return (dt, D) => {
    t += dt; if (D.fi !== fi) { fi = D.fi; out = 1.6; } out = Math.max(0, out - dt); const wave = D.phase === 'kohen', shift = out > 0.8 ? 9 : 0;
    const f = A.has('beast'), to = f ? Math.max(-1, Math.min(1, (f.x - A.W / 2) / (A.W * 0.3))) : 0; side += (to - side) * Math.min(1, dt * 5);
    F.forEach((m, i) => { const fa = i === 0 && wave, x = X0 + m.dx + shift, z = Z0 + (fa ? -0.72 : m.dz); go(m.k, x, z, fa ? 0 : -Math.PI / 2 + 0.12 * Math.sin(t * 0.5 + i * 2), dt, i === 1 && !wave ? 'talk' : 'idle', shift ? 9 : 4.5); m.k.position.y = YI; m.H.on = i !== 1; const two9 = (D.fam() || {}).eaters === 2 && !(shift && out > 1.2); m.k.visible = !(two9 && i > 1); });   /* (a merchant and his wife came with a boy and a grandfather) */
    { const b9 = F[2].k.visible; rope.visible = b9; staff.visible = F[3].k.visible; }
    go(ko, X0, wave ? Z0 + 0.82 : Z0 + 3.4, wave ? Math.PI : -Math.PI / 2 - 0.5, dt, 'idle', 5); ko.position.y = YI; Hk.on = wave;
    const nk = wave ? D.kohen.length : 0; wx += ((nk === 1 ? -0.34 : nk === 2 ? 0.2 : 0) - wx) * Math.min(1, dt * 6); wy += ((nk === 3 ? 0.45 : nk === 4 ? -0.3 : 0) - wy) * Math.min(1, dt * 6); const mx = wx + 0.03 * Math.sin(t * 1.7), my = 2 + wy + 0.03 * Math.sin(t * 1.3), fa = F[0], b = F[2], g = F[3]; meat.visible = wave;
    if (wave) { meat.position.set(X0 + mx, YI + my, Z0 + 0.05); fa.H.palm = Hk.palm = true; fa.H.R.set(X0 - 0.42 + mx, YI + my - 0.08, Z0 - 0.1); fa.H.L.set(X0 + 0.42 + mx, YI + my - 0.08, Z0 - 0.1); Hk.R.set(X0 + 0.36 + mx, YI + my - 0.14, Z0 + 0.2); Hk.L.set(X0 - 0.36 + mx, YI + my - 0.14, Z0 + 0.2); }
    else { const p = fa.k; fa.H.palm = false; at(p, fa.H.R, 0.55, 0.5, 1.7); at(p, fa.H.L, 0.55, -0.5, 1.7); if (Math.abs(side) > 0.05) { const q = side < 0 ? 'L' : 'R', s = side < 0 ? -1 : 1; void s; fa.H[q].set(p.position.x - 0.55, YI + 2.75, p.position.z + side * 1.25); } else at(p, fa.H.R, 0.85, 0.3, 2.1 + 0.12 * Math.sin(t * 1.6)); }
    lamb.position.set(b.k.position.x - 0.7, YI, b.k.position.z - 1.35); lamb.rotation.y = -Math.PI / 2 + 0.5 + 0.1 * Math.sin(t * 0.7);
    at(b.k, b.H.R, 0.5, -0.05, 1.25); at(b.k, b.H.L, 0.55, -0.3, 1.2); v.copy(b.H.L); w.set(lamb.position.x - 0.45, YI + 1.25, lamb.position.z + 0.3); rope.position.copy(v).add(w).multiplyScalar(0.5); rope.scale.y = v.distanceTo(w); rope.quaternion.setFromUnitVectors(up, w.sub(v).normalize());
    g.H.axisR = up; b.H.axisL = rope.up9 || (rope.up9 = new T.Vector3(0, 1, 0)); rope.up9.copy(w); at(g.k, g.H.R, 0.6, 0.42, 1.95); at(g.k, g.H.L, 0.4, -0.3, 1.45); staff.position.set(g.H.R.x, YI + 1.6, g.H.R.z);
  };
}

/* ── yaron 25.12.2026 ── the jug's oil goes into the one menorah of the House: he stands on its stone, the sealed jug in his hands over the lamp he pours into ── */
const LM = BOOK.sB4.nerot;
export function pachLamps(A, S) {
  const T = A.T, k = kohenMesh(A, { id: 'kohen-shura' }), H = hands(T, k), q = kliMesh('50-tzlochit-v3', { h: 0.5, yaw: 0 }), HF = BOOK.sB4.hfloor, to = new T.Vector3(); let u = 0;
  const oil = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1, 8), new T.MeshStandardMaterial({ color: '#D9B23A', roughness: 0.2 })); A.G.add(q, oil); k.userData.own7 = true; k.visible = q.visible = oil.visible = false;
  return (dt, D) => {
    const on = D.phase === 'menorah'; k.visible = q.visible = on; H.on = on; if (!on) { oil.visible = false; return; }
    const x = LM.x + (3 - S.at) * 0.4, sx = LM.stone.x - 0.55; const far = S.at > 0, kx = far ? x - 0.74 : Math.max(sx, x + 0.9), kz = far ? LM.z + 1.08 : LM.stone.z + 0.3; if (!S.on9m) { S.on9m = true; k.position.set(kx, HF + 0.5, kz); } go(k, kx, kz, far ? Math.PI - 0.55 : -Math.PI / 2, dt, 'idle', 3.2); k.position.y = HF + (k.position.x > sx - 0.15 ? 0.5 : 0);   /* (the first lamp from the stone; for the others he steps down and stands behind the branches: from the stone the jug floated away from his hands) */
    u += ((S.pour ? 1 : 0) - u) * Math.min(1, dt * 7); to.set(x + (S.at > 0 ? -0.14 : 0.14), LM.top + 0.2 + 0.12 * u, LM.z + 0.02); q.position.lerp(to, Math.min(1, dt * 6)); if (q.position.lengthSq() < 1) q.position.copy(to); q.rotation.z = (S.at > 0 ? -1 : 1) * (0.15 + 1.35 * u);
    const p = q.position; if (far) { H.R.set(p.x - 0.12, p.y + 0.2, p.z + 0.08); H.L.set(p.x - 0.06, p.y + 0.06, p.z + 0.16); } else { H.R.set(p.x + 0.1, p.y + 0.2, p.z - 0.06); H.L.set(p.x + 0.16, p.y + 0.06, p.z + 0.12); } H.palm = false;
    oil.visible = u > 0.75; if (oil.visible) { const y0 = p.y + 0.1, y1 = LM.top + 0.02; oil.position.set(x + 0.02, (y0 + y1) / 2, LM.z); oil.scale.y = Math.max(0.05, y0 - y1); }
  };
}
