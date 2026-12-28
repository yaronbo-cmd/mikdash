/* ── bamai-3 (25.12.2026) ── h161/yad161.js — hands for the four cards of rank 5 (report 33 §C5).
 *   nazirMen    the Nazirite kneels by the hearth, another passes the razor over his head; then his own hand sends the hair under the pot
 *   metzoraMen  a kohen stands before him: his finger goes to the right ear, the thumb he holds out, and (kneeling) the toe
 *   bechorMan   he walks round the altar's foot with the bowl to the side that was picked, and gives low, over the yesod
 *   tzerufMen   a table, a kohen behind it and the owner before it, instead of cards that nobody holds
 * Each maker gives a function called once a frame; off with ?gova=0. */
import { FL, kohenMesh } from './kit161.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { tableMesh, bowlMesh, mound } from '../olam/tnu-props.js';
import { go, at, hands, ease } from '../h159/yad159.js';

export const NAZCAM = (Y) => ({ eye: [111, Y + 6.2, 42.4], aim: [120, Y + 3.4, 49.2] });
export function nazirMen(A, S, Y) {
  const T = A.T, k = S.k, H = hands(T, k), b = kohenMesh(A, { robe: '#6A5A8A', id: 'ole-regel-zaken' }), Hb = hands(T, b), px = 121, pz = 50, yaw = Math.atan2(1.7, 1.6), dark = new T.MeshStandardMaterial({ color: '#4A2E18', roughness: 1 });
  const hair = new T.Group(); for (let i = 0; i < 9; i++) { const c = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map((j) => new T.Vector3(0.05 * Math.sin(j * 1.9 + i) + (i % 3 - 1) * 0.035, -0.13 * j, 0.05 * Math.cos(j * 1.6 + i * 2) + (i % 4 - 1.5) * 0.02))); hair.add(new T.Mesh(new T.TubeGeometry(c, 14, 0.017, 5), dark)); } hair.visible = false; A.G.add(hair);
  const razor = new T.Mesh(new T.BoxGeometry(0.34, 0.09, 0.015), new T.MeshStandardMaterial({ color: '#B9C0C8', metalness: 0.85, roughness: 0.3 })); A.G.add(razor);
  k.position.set(px - 2.6, Y, pz - 2.45); k.rotation.y = yaw; let t = 0, fl = 0; const v = new T.Vector3();
  return (dt, D) => {
    t += dt; const ph = D.phase, sh = ph === 'shave', fire = ph === 'fire'; k.userData.dmutAct = ph === 'wave' ? 'idle' : 'kneel'; k.position.y = Y; at(k, v, -0.75, 0.25, 0); go(b, v.x, v.z, yaw - 0.15, dt, 'idle', 3); b.position.y = Y;
    H.on = true; const f = A.has('hair'); fl = S.flare > 0 ? Math.min(1, fl + dt * 2.2) : fire ? 0 : fl; hair.visible = fire || (S.flare > 0 && fl < 1); razor.visible = sh;
    if (fire || S.flare > 0) { const q = f ? 1 : 0.35; at(k, H.R, 0.55 + 0.5 * q, 0.18, 1.55 + 0.1 * Math.sin(t * 1.5)); at(k, H.L, 0.4, -0.35, 1.0); hair.position.copy(H.R); if (S.flare > 0) { hair.position.x += (px - H.R.x) * ease(fl); hair.position.z += (pz - H.R.z) * ease(fl); hair.position.y += -0.5 * fl * fl; hair.scale.setScalar(1 - 0.8 * fl); } else hair.scale.setScalar(1); }
    else if (ph === 'wave') { const w = D.waves.length, o = [0, 1, 0, 0, 0][w] || 0, u = [0, 0, 0, 1, 0][w] || 0; at(k, H.R, 0.7 + 0.45 * o, 0.28, 1.95 + 0.6 * u); at(k, H.L, 0.7 + 0.45 * o, -0.28, 1.95 + 0.6 * u); }
    else { at(k, H.R, 0.45, 0.3, 0.95); at(k, H.L, 0.45, -0.3, 0.95); }
    Hb.on = sh; if (sh) { const r = A.has('razor'), a = t * (r ? 5 : 1.2); at(k, v, 0.12 * Math.sin(a) + 0.02, 0.18 * Math.cos(a * 0.7), 2.62); Hb.R.copy(v); razor.position.set(v.x, v.y - 0.03, v.z); razor.rotation.set(0.3, yaw, 0); at(k, Hb.L, -0.1, -0.24, 2.45); Hb.palm = false; }
  };
}

export const YI = 13.5;   /* the court of Israel's floor, by Nikanor's gate (2.5 below the kohanim's) */
export const METCAM = (N) => ({ eye: [N.x - 5.6, YI + 3.9, N.z + 6.4], aim: [N.x + 1.8, YI + 1.8, N.z + 1.5] });
export function metzoraMen(A, S, N) {
  const T = A.T, m = S.m, M = hands(T, m), k = kohenMesh(A), H = hands(T, k), bowl = kliMesh('42-mizrak-v3', { h: 0.36, metal: 1 }), log = kliMesh('50-tzlochit-v3', { h: 0.5 }); A.G.add(bowl, log); const mx = N.x + 1.5, mz = N.z; m.position.set(mx, YI, mz); m.rotation.y = -Math.PI / 2; k.position.set(mx - 1.75, YI, mz - 0.1); k.rotation.y = Math.PI / 2; let t = 0; const v = new T.Vector3();
  return (dt, D) => {
    t += dt; const ph = D.phase, L = ph === 'blood' ? D.blood : ph === 'oil' ? D.oil : null, next = L ? ['ear', 'thumb', 'toe'][L.length] : null, oil = ph === 'oil' || ph === 'sprinkle' || ph === 'head'; let yaw = Math.PI / 2, x = mx - 1.75;
    if (D.done) { H.on = M.on = false; bowl.visible = log.visible = false; go(k, mx + 0.4, mz - 2, Math.PI / 2, dt, 'idle', 3); if (t > (S.go9 = S.go9 || t + 0.7)) go(m, mx - 8, mz + 6.5, -Math.PI / 2, dt, 'idle', 3); else m.userData.dmutAct = 'cheer'; k.position.y = m.position.y = YI; return; }   /* (bodkim 16: 'pure: he comes in', and he stood where he was) */
    if (ph === 'sprinkle') { yaw = -Math.PI / 2; x = mx - 2.2; } go(k, x, mz - 0.1, yaw, dt, next === 'toe' ? 'kneel' : 'idle', 3); H.on = true; H.palm = false; M.on = false; bowl.visible = !oil && ph !== 'id' && ph !== 'wave'; log.visible = ph === 'id' || ph === 'wave';
    at(k, H.L, 0.55, -0.4, next === 'toe' ? 1.25 : 1.75); bowl.position.set(H.L.x, H.L.y + 0.02, H.L.z); at(k, bowl.position, 0.62, -0.26, (next === 'toe' ? 1.25 : 1.75)); H.palm = oil;
    if (ph === 'id') { M.on = true; at(m, M.R, 0.8, 0.12, 1.75); at(m, M.L, 0.8, -0.12, 1.62); at(m, log.position, 0.85, 0, 1.5); at(k, H.R, 0.45, 0.4, 1.5); at(k, H.L, 0.45, -0.4, 1.5); return; }
    if (ph === 'wave') { const f = A.has('wave'), u = f ? Math.max(-0.5, Math.min(0.5, (f.x - f.x0) / 160)) : 0, w = f ? Math.max(-0.4, Math.min(0.6, (f.y0 - f.y) / 160)) : 0; at(k, log.position, 0.8, -u, 1.75 + w); at(k, H.R, 0.78, 0.16 - u, 1.98 + w); at(k, H.L, 0.78, -0.16 - u, 1.88 + w); return; }
    if (ph === 'sprinkle') { const f = A.has('drop'), w = f ? Math.max(0, Math.min(1, (f.y0 - f.y) / 120)) : 0; at(k, H.R, 0.6 + 0.6 * w, 0.05 + 0.25 * w, 1.85 + 1.0 * w); return; }
    const jit = 0.02 * Math.sin(t * 4); M.on = true; at(m, M.R, 0.72, 0.52, 1.95); at(m, M.L, 0.72, -0.52, 1.95);
    if (next === 'ear') at(m, H.R, 0.1, 0.33, 3.12 + jit); else if (next === 'thumb') at(m, H.R, 0.8, 0.5, 2.05 + jit); else if (next === 'toe') at(m, H.R, 0.5, 0.2, 0.22 + jit); else if (ph === 'head') at(m, H.R, 0.12, 0, 3.6 + jit); else at(k, H.R, 0.5, 0.35, 1.7);
  };
}

const SIDE = { n: [[-38, -20.6], 0], w: [[-55.4, -3.5], Math.PI / 2], s: [[-52.4, 14.1], Math.PI], se: [[-21.2, 13], -2.4] }, ORD = ['se', 'e', 'ne', 'n', 'nw', 'w', 'sw', 's'], VIA = { ne: [-21, -20.5], nw: [-55.2, -20.5], sw: [-55.2, 13.6], e: [-21, -3.5] };
export const sideCam = (s) => { const [[x, z], a] = SIDE[s] || SIDE.se, dx = Math.sin(a), dz = Math.cos(a); return { eye: [x - dx * 3.4 + dz * 8.4, FL + 4.6, z - dz * 3.4 - dx * 8.4], aim: [x + dx * 1.4, FL + 2.8, z + dz * 1.4] }; };
export function bechorMan(A, S) {
  const T = A.T, k = S.k, H = hands(T, k), bowl = kliMesh('42-mizrak-v3', { h: 0.5, metal: 1 }), blood = new T.MeshStandardMaterial({ color: '#6A161B', roughness: 0.6 }), arc = new T.Mesh(new T.BufferGeometry(), blood); arc.frustumCulled = false; arc.visible = false; A.G.add(bowl, arc); let cur = 'se', way = [], pour = -1, hop = 0; const v = new T.Vector3();
  k.position.set(SIDE.se[0][0], FL, SIDE.se[0][1]); k.rotation.y = SIDE.se[1]; S.give9 = () => { pour = 0; }; let here = false; S.here9 = () => here;
  return (dt, D, X) => {
    const s = D.phase === 'blood' && SIDE[D.at] ? D.at : cur;
    if (s !== cur) { const n = ORD.length, a = ORD.indexOf(cur), b = ORD.indexOf(s), up = (b - a + n) % n, dir = cur === 'se' && s === 's' || s === 'se' && cur === 's' ? (cur === 'se' ? 1 : -1) : up <= n / 2 ? 1 : -1; way = []; for (let i = (a + dir + n) % n; i !== b; i = (i + dir + n) % n) if (VIA[ORD[i]]) way.push(VIA[ORD[i]]); cur = s; if (way.length > 1) hop = 0.7; const c = sideCam(s); try { X.shot(c.eye, c.aim, 1.6); } catch (e) { /* */ } }
    if (hop > 0 && (hop -= dt) <= 0 && way.length) { const [vx, vz] = way[way.length - 1]; k.position.set(vx, FL, vz); way = []; }   /* (the eye has left: he comes in round the last corner) */
    const [[x, z], yaw] = SIDE[cur]; let on = false; if (way.length) { if (go(k, way[0][0], way[0][1], yaw, dt, 'idle', 16)) way.shift(); } else on = go(k, x, z, yaw, dt, 'idle', 14); here = on;
    if (pour >= 0) { pour += dt; if (pour > 1.1) pour = -1; } const u = pour < 0 ? 0 : pour < 0.3 ? ease(pour / 0.3) : 1 - ease((pour - 0.6) / 0.5); at(k, bowl.position, 0.8 + 0.35 * u, 0, 1.62 - 0.25 * u); const c = Math.cos(k.rotation.y), n = Math.sin(k.rotation.y); bowl.rotation.set(1.1 * u * c, 0, -1.1 * u * n); at(k, H.R, 0.78 + 0.35 * u, 0.3, 1.8 - 0.2 * u); at(k, H.L, 0.78 + 0.35 * u, -0.3, 1.8 - 0.2 * u); H.on = true;
    arc.visible = on && pour > 0.18 && pour < 0.7; if (arc.visible) { const Q = []; for (let i = 0; i < 6; i++) { const w = i / 5; at(k, v, 1.45 + 1.0 * w, 0, 1.6 + 0.12 * w - 1.1 * w * w); Q.push(v.clone()); } arc.geometry.dispose(); arc.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(Q), 14, 0.075, 6); }
  };
}

export function tzerufMen(A, S, N) {
  const T = A.T, t9 = tableMesh(T, 3.4, 1.5, 1.35), x = N.x + 0.6, z = N.z + 0.2; t9.position.set(x, YI, z); A.G.add(t9); [['#F4EEDF', -1], ['#C8A43A', 0], ['#7A1A3A', 1]].forEach(([c, i]) => { const b = bowlMesh(T, 0.36, 0.42, '#D8DEE6'), q = mound(T, 0.3, i < 0 ? 0.16 : 0.01, c, i + 3, i < 0 ? 0.08 : 0); q.position.y = 0.28; b.add(q); b.position.set(x + i * 0.95, YI + 1.35, z - 0.1); A.G.add(b); });
  const k = kohenMesh(A), H = hands(T, k), o = kohenMesh(A, { robe: '#8A6A4A', id: 'ole-regel' }), O = hands(T, o); k.position.set(x + 0.2, YI, z - 1.35); k.rotation.y = 0; o.position.set(x + 2.5, YI, z + 0.2); o.rotation.y = -Math.PI / 2; let t = 0, px = 0;
  return (dt, D) => { t += dt; const f = A.has('item'), i = f && f.data ? (f.data.j % 3) - 1 : Math.round(Math.sin(t * 0.5)); px += (i * 0.95 - px) * Math.min(1, dt * 5); k.userData.dmutAct = o.userData.dmutAct = 'idle'; H.R.set(x + px * 0.8, YI + 1.85 + 0.03 * Math.sin(t * 2), z - 0.35); H.L.set(x + 0.75, YI + 1.44, z - 0.6); O.R.set(o.position.x - 0.75, YI + 1.75 + 0.1 * Math.sin(t * 1.3), o.position.z - 0.3); O.L.set(o.position.x - 0.7, YI + 1.6, o.position.z + 0.35); void D; };
}

/* ── the golden altar, twice more (Tamid 6:2–3): the kohen stands at its east side, half turned, and the eye is before him, over the coals.
   tzvira: he empties the pan, then spreads the coals with a bronze rake that goes where the finger goes; haktara: both his cupped hands
   go from the far side toward him and the incense falls between them. They were coals with nobody near and two drawn palms. ── */
export const GOLDCAM = (K) => ({ eye: [K.x + 1.45, K.y + 2.35, K.z - 1.35], aim: [K.x + 0.22, K.y + 0.12, K.z + 0.1] });
export function goldMan(A, S, K, HF, N, kind) {
  const T = A.T, k = S.k, H = hands(T, k), X0 = K.x + 0.98, Z0 = K.z + 0.86, yaw = Math.atan2(-1, -0.85), W = 0.8, br = new T.MeshStandardMaterial({ color: '#A9702E', metalness: 0.75, roughness: 0.35 }), v = new T.Vector3(), w = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const rake = new T.Group(), rod = new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 0.95, 8), br), head = new T.Mesh(new T.BoxGeometry(0.16, 0.07, 0.025), br); rod.position.y = 0.475; head.position.y = 0.02; rake.add(rod, head); rake.visible = false;
  const pan = kliMesh('43-machta-v3', { len: 1.25, metal: 1 }); pan.visible = false; const inc = new T.MeshStandardMaterial({ color: '#8A5426', roughness: 1 }), grain = Array.from({ length: 26 }, (_, i) => { const g = new T.Mesh(new T.IcosahedronGeometry(0.012 + 0.006 * (i % 3), 0), inc); A.G.add(g); g.visible = false; return g; }), heap = new T.Mesh(new T.SphereGeometry(0.14, 14, 8).scale(1, 0.45, 0.8), inc);
  heap.visible = false; A.G.add(rake, pan, heap); k.position.set(X0, HF, Z0); k.rotation.y = yaw; const p = new T.Vector3(K.x + 0.1, 0, K.z + 0.1); let t = 0, px = K.x;
  return (dt, D) => {
    t += dt; if (D.phase === 'withdraw') return; if (D.done) { rake.visible = pan.visible = heap.visible = false; grain.forEach((g) => { g.visible = false; }); H.on = false; k.userData.own7 = true; if (S.bow9 || go(k, X0 + 0.7, Z0 + 0.6, yaw, dt, 'idle', 2.5)) { S.bow9 = 1; k.userData.dmutAct = 'bow'; } k.position.y = HF; return; }   /* (bodkim 15: he bows and is seen bowing) */ go(k, X0, Z0, yaw, dt); k.position.y = HF; H.on = true; H.palm = false; const q = Math.min(1, dt * 11);
    if (kind === 'tzvira') {
      const f = A.has('rake'), c = f && f.data && f.data.c, pour = D.phase === 'pour'; rake.visible = !pour; pan.visible = pour;
      if (pour) { const s = 0.04 * Math.sin(t * 1.4); pan.position.set(K.x + 0.38, K.y + 0.62 + s, K.z + 0.42); pan.rotation.set(0, yaw - Math.PI / 2, -0.5); H.R.set(K.x + 0.66, K.y + 0.72 + s, K.z + 0.5); H.L.set(K.x + 0.42, K.y + 0.66 + s, K.z + 0.72); return; }
      const tx = c ? K.x + ((c.y + 0.5) / N - 0.5) * W : K.x + 0.12 + 0.05 * Math.sin(t), tz = c ? K.z - ((c.x + 0.5) / N - 0.5) * W : K.z + 0.12 + 0.05 * Math.cos(t * 0.8); p.x += (tx - p.x) * q; p.z += (tz - p.z) * q;
      H.R.set(p.x + 0.36, K.y + 0.78, p.z + 0.3); w.set(p.x, K.y + 0.09, p.z); rake.position.copy(w); v.copy(H.R).sub(w).normalize(); rake.quaternion.setFromUnitVectors(up, v); H.L.set(K.x + 0.4, K.y + 0.12, K.z + 0.47); return;
    }
    const pour = D.phase === 'pour' || D.phase === 'wait'; if (!pour) { at(k, H.R, 0.5, 0.2, 1.85); at(k, H.L, 0.5, -0.2, 1.85); heap.visible = D.phase === 'spoon' && D.inHands > 0.1; heap.position.copy(H.R).add(H.L).multiplyScalar(0.5); heap.position.y += 0.05; return; }
    H.palm = true; px += (K.x + (0.5 - (D.pos == null ? 1 : D.pos)) * W * 0.9 - px) * q; const y = K.y + 0.5 - 0.12 * (S.tilt || 0) + 0.012 * Math.sin(t * 2); H.R.set(px + 0.05, y, K.z - 0.09); H.L.set(px + 0.05, y, K.z + 0.13); heap.visible = !D.done; heap.position.set(px, y + 0.06, K.z + 0.02);
    const run = D.phase === 'pour' && S.tilt > 0.05; grain.forEach((g, i) => { const u = (t * 2.2 + i / grain.length) % 1; g.visible = run && i / grain.length < S.tilt + 0.15; g.position.set(px - 0.05 + 0.05 * Math.sin(i * 5.1) * u, y + 0.02 - (y - K.y - 0.07) * u * u, K.z + 0.02 + 0.07 * Math.cos(i * 3.7) * (0.4 + u)); });
  };
}
