/* ── bamai-2 (24.12.2026) ── h159/yad159.js — THE MEN WHO DO IT in the five stations of rank 3 (report 33 §C3). In every one of them the work
 * went on by itself: the share floated after the finger, the blood reached the corner with nobody there, the cut was a line in the air.
 * Here the kohen stands where the work is, walks to it on his feet, and both his hands are on the thing. Each maker gives a function that
 * act-stations3.js calls once a frame, after its own rules. Off with ?gova=0 (the old pictures stay as they were). */
import { wrapPalms, flatPalms } from '../dmuyot/yadayim.js';
import * as THREE from 'three';
import { FL, TOP, kohenMesh } from './kit159.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { share } from '../olam/tnu-ezrach.js';

export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** he goes to (x, z) on his feet and turns to `yaw` when he is there; true = he stands in his place */
export function go(k, x, z, yaw, dt, act = 'idle', v = 4.2) {
  const p = k.position, dx = x - p.x, dz = z - p.z, L = Math.hypot(dx, dz), far = L > 0.12;
  if (L > 0.01) { const q = Math.min(1, v * dt / L); p.x += dx * q; p.z += dz * q; }
  const want = L > 0.35 ? Math.atan2(dx, dz) : yaw; let e = want - k.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.rotation.y += e * Math.min(1, dt * 8);
  k.userData.own7 = true; k.userData.dmutAct = far ? null : act; return !far;
}
/** a point before him: f forward, r to his right, y above his floor */
export const at = (k, out, f, r, y) => { const s = Math.sin(k.rotation.y), c = Math.cos(k.rotation.y); return out.set(k.position.x + s * f - c * r, k.position.y + y, k.position.z + c * f + s * r); };
const UP = { x: 0, y: 1, z: 0 }, onFace = (H) => { const o = H.o4 || (H.o4 = { R: { x: 0, y: 0, z: 0 }, L: { x: 0, y: 0, z: 0 } }); for (const s of ['R', 'L']) { o[s].x = H[s].x; o[s].y = H[s].y; o[s].z = H[s].z; } return flatPalms(o, UP, H.face); };   // (H.face = the way into a door's leaf: both palms open on it)
export const hands = (T, k) => { const H = { R: new T.Vector3(), L: new T.Vector3(), on: true }; k.userData.own7 = true; k.userData.dmutReach = () => (H.on && H.R.lengthSq() + H.L.lengthSq() > 0 ? (H.face ? onFace(H) : H.wrap ? wrapPalms(H, H.wrap) : H) : null); return H; };   // (H.wrap = a round thing of that half width between his palms; H.axisR, H.axisL = a rod or a rope in the fist)

/* ── the blood: he holds the lamb's feet, receives behind the screen, carries, throws at the corner, pours the rest on the yesod ── */
export const DAMCAM = { ring: { eye: [-41.2, 20.8, -27.2], aim: [-46.6, 17.3, -33.3] }, ne: { eye: [-8.5, 21.8, -24.5], aim: [-23.6, 19, -18.4] }, sw: { eye: [-66.5, 22.2, 14], aim: [-52.4, 19.2, 11.4] }, yesod: { eye: [-61.6, 21.4, 15.4], aim: [-52.6, 17.8, 13.4] } };
export function damMen(A, S, DA) {
  const T = A.T, k = S.k, H = hands(T, k), cup = S.cup, v = new T.Vector3(), v2 = new T.Vector3();
  const blood = new T.MeshStandardMaterial({ color: '#5E1016', roughness: 0.35 });
  const arc = new T.Mesh(new T.BufferGeometry(), blood); arc.visible = false; arc.frustumCulled = false; A.G.add(arc);
  const stains = {}, line = DA.line; let thr = -1, thrU = 0, scr = 0, ph = '', t = 0;
  k.position.set(DA.ring.x - 0.25, FL, DA.ring.z - 1.5); k.rotation.y = 0;
  const stainAt = (key) => {   // two faces of the corner, under the line: a dark mark that runs down
    const c = DA[key], sx = key.includes('e') ? 1 : -1, sz = key.includes('s') ? 1 : -1, g = new T.Group(); A.G.add(g);
    for (const f of [0, 1]) {
      const P = [], y1 = line - 0.7; for (let i = 0; i <= 14; i++) { const u = i / 14, w = 0.12 + 1.35 * u; P.push([w, y1 + 0.32 * Math.sin(i * 1.7) * (1 - u) - 0.5 * u, y1 - 0.5 - 0.6 * (1 - u) * (0.6 + 0.4 * Math.sin(i * 2.9)) - (i % 3 === 1 ? 0.7 * (1 - u) : 0) - 0.4 * u]); }
      const V = [], I = []; P.forEach(([w, a, b], i) => { for (const y of [a, b]) V.push(f ? c.x + sx * 0.03 : c.x - sx * w, y, f ? c.z - sz * w : c.z + sz * 0.03); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(V, 3)); geo.setIndex(I); geo.computeVertexNormals();
      g.add(new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#6A161B', roughness: 0.8, transparent: true, opacity: 0, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));
    }
    return g;
  };
  const bowl = (f, r, y, tilt = 0) => { at(k, cup.position, f, r, y); const s = Math.sin(k.rotation.y), c = Math.cos(k.rotation.y); cup.rotation.set(tilt * c, 0, -tilt * s); H.R.set(cup.position.x - c * 0.3, cup.position.y - 0.02, cup.position.z + s * 0.3); H.L.set(cup.position.x + c * 0.3, cup.position.y - 0.02, cup.position.z - s * 0.3); };
  S.throw9 = () => { thr = 0; };
  return (dt, D) => {
    if (D.phase !== ph) { ph = D.phase; t = 0; } t += dt; H.on = true; cup.visible = ph !== 'akeda'; if (S.lamb) S.lamb.visible = ph === 'akeda' || ph === 'screen' || ph === 'kabbala';
    const R0 = DA.ring;
    if (ph === 'akeda') { go(k, R0.x - 0.25, R0.z - 1.5, 0, dt, 'kneel'); H.R.set(R0.x - 0.62, FL + 0.55, R0.z - 0.28); H.L.set(R0.x + 0.42, FL + 0.55, R0.z - 0.28); H.palm = true; return; }
    if (ph === 'screen' || ph === 'kabbala') {   // the cloth is drawn along its rod, he bends behind it with the bowl
      scr = Math.min(1, scr + dt / 0.8); S.screen.visible = true; S.screen.scale.x = 0.06 + 0.94 * ease(scr); H.palm = false;
      const on = go(k, R0.x + 1.9, R0.z + 0.1, -Math.PI / 2, dt); bowl(0.82, ph === 'kabbala' ? 0.3 * (D.cupX || 0) : 0, on ? 1.35 : 1.9, 0); return;
    }
    S.screen.visible = false;
    const key = ph === 'holacha' ? 'ne' : D.corner ? D.corner() || 'ne' : 'ne', c = DA[key], sx = key.includes('e') ? 1 : -1, sz = key.includes('s') ? 1 : -1, px = c.x + sx * 2.05, pz = c.z + sz * 3.5;
    if (ph === 'holacha') {
      const u = Math.min(1, D.step / 8), x = R0.x + 2 + (px - R0.x - 2) * u, z = R0.z + 1.6 + (pz - R0.z - 1.6) * u;
      go(k, x, z, Math.atan2(px - R0.x, pz - R0.z), dt, 'idle', 3.4); bowl(0.8, 0, 2.02 + 0.03 * Math.sin(t * 7) * (k.userData.dmutAct ? 0 : 1), 0); cup.rotation.z += D.tilt; return;
    }
    if (ph === 'zerika' || ph === 'pasul') {
      const yaw = Math.atan2(c.x - px, c.z - pz), on = go(k, px, pz, yaw, dt, 'idle', 5); const st = A.has('stroke'); let back = st ? 1 : 0;
      if (thr >= 0) { thr += dt; back = thr < 0.18 ? 1 - 2 * ease(thr / 0.18) : thr < 0.5 ? -1 : -1 + ease((thr - 0.5) / 0.5); if (thr > 1) thr = -1; }
      thrU += (back - thrU) * Math.min(1, dt * (thr >= 0 ? 22 : 7)); bowl(0.88 - 0.22 * Math.max(0, thrU) - 0.35 * Math.min(0, thrU), 0.24 * Math.max(0, thrU), 1.85 - 0.42 * Math.max(0, thrU) - 0.35 * Math.min(0, thrU), -0.95 * Math.min(0, thrU) - 0.12 * Math.max(0, thrU));
      const fly = thr > 0.1 && thr < 0.42 && on; arc.visible = fly;
      if (fly) { const e = (thr - 0.1) / 0.32, a = Math.max(0, e - 0.45), b = Math.min(1, e + 0.25), Q = []; v2.set(c.x + sx * 0.05, line - 1.1, c.z + sz * 0.05); for (let i = 0; i < 6; i++) { const u = a + (b - a) * i / 5; v.lerpVectors(cup.position, v2, u); v.y += 1.1 * u * (1 - u); Q.push(v.clone()); } arc.geometry.dispose(); arc.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(Q), 14, 0.07, 6); }
      if (thr > 0.36 && !stains[S.thrKey || key]) stains[S.thrKey || key] = stainAt(S.thrKey || key);
      for (const q in stains) stains[q].children.forEach((m) => { m.material.opacity += (0.86 - m.material.opacity) * Math.min(1, dt * 5); }); return;
    }
    arc.visible = false;   // the rest: at the south yesod, he pours low and away from himself
    const f = ph === 'rest' ? A.has('pour') : null, w = f ? Math.max(0, Math.min(1, (f.y0 - f.y) / 160)) : 0; go(k, DA.holes.x + 1, DA.holes.z + 2.5, Math.PI, dt, 'idle', 6); thrU += (w - thrU) * Math.min(1, dt * 6); bowl(0.95, 0, 1.5 - 0.25 * thrU, 1.25 * Math.max(0, thrU));
    if (thrU > 0.3 && ph === 'rest') { arc.visible = true; const y = cup.position.y; at(k, v, 1.2, 0, 0); const Q = [[0.98, y + 0.05], [1.2, y - 0.2], [1.3, FL + 0.7], [1.32, FL + 0.12]].map(([q, h]) => at(k, new T.Vector3(), q, 0, h - FL)); arc.geometry.dispose(); arc.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(Q), 16, 0.035 + 0.03 * thrU, 6); }
  };
}

/* ── the marble table: the side lies there as shares side by side; his left palm is on it, the knife in his right goes where the finger goes ── */
export const NITCAM = { eye: [-34.2, 20.9, -48.2], aim: [-38, 17.5, -56.6] };
export const nitX = (NI, i, n) => NI.x - 2 + i * (n > 3 ? 0.52 : 0.8);
export function nituachMen(A, S, NI, D) {
  const T = A.T, k = S.k, H = hands(T, k), n = D.nCuts, tx = (i) => nitX(NI, i, n), ty = FL + 1.32, tz = NI.z - 0.35, w = new T.Vector3(); let cur = null, t = 0;
  const knife = new T.Group(), kn = kliMesh('56-sakin-v3', { len: 1.15, metal: 1, yaw: 1.35 }); kn.position.y = -0.05; knife.add(kn); A.G.add(knife);
  const cloth = new T.Mesh(new T.PlaneGeometry(1.9, 1.5, 12, 10).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#EFE8D8', roughness: 1, side: T.DoubleSide })); { const P = cloth.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.012 + 0.012 * Math.sin(P.getX(i) * 7 + P.getZ(i) * 5)); cloth.geometry.computeVertexNormals(); } cloth.position.set(NI.x + 1.4, FL + 1.1, NI.z - 0.1); A.G.add(cloth);
  S.parts.forEach((q, i) => { q.visible = i < n; q.scale.setScalar(n > 3 ? 0.8 : 1.05); q.position.set(tx(i), ty, tz); q.rotation.set(0, Math.PI / 2, 0); });
  const m = kohenMesh(A), Hm = hands(T, m); m.position.set(NI.x + 1.5, FL, NI.z - 1.62); m.rotation.y = 0;   // his friend, who takes the share and lays it on the linen
  k.position.set(NI.x - 1.4, FL, NI.z - 1.62); k.rotation.y = 0; let kx = tx(0), kz = tz;
  S.cut9 = (j) => { cur = { j, t: 0, n: D.cuts.length - 1 }; };
  return (dt) => {
    t += dt; const nx = Math.min(n - 1, D.nextJoint()), f = A.has('knife'); let gx = tx(nx) + 0.2, gz = tz + 0.1, gy = ty + 0.32 + 0.02 * Math.sin(t * 1.6);
    if (f && D.phase === 'cut') { const p = A.onPlane(f.x, f.y, { x: 0, y: ty + 0.1, z: 0 }); if (p) { gx = Math.max(NI.x - 2.3, Math.min(NI.x + 1.2, p.x)); gz = Math.max(NI.z - 1, Math.min(NI.z + 0.9, p.z)); gy = ty + 0.06; } }
    const q = Math.min(1, dt * 12); kx += (gx - kx) * q; kz += (gz - kz) * q; knife.position.set(kx + 0.08, gy + 0.42, kz - 0.3); knife.rotation.set(0.75, 0.2, -0.15); H.R.set(kx + 0.1, gy + 0.62, kz - 0.52); knife.visible = D.phase === 'cut';
    H.on = D.phase === 'cut' || !!cur; H.L.set(tx(nx) - 0.42, ty + 0.2, tz - 0.1); go(k, Math.max(NI.x - 1.75, Math.min(NI.x - 0.3, tx(nx) - 0.15)), NI.z - 1.62, 0, dt);
    Hm.on = false; go(m, NI.x + 1.5, NI.z - 1.62, cur ? -0.35 : 0, dt);
    if (cur) {   // it comes free, he hands it over, the friend lays it down
      cur.t += dt / 1.25; const p = S.parts[cur.j], u = cur.t, a = ease(u / 0.42), b = ease((u - 0.42) / 0.58), ex = NI.x + 0.9 + (cur.n % 2) * 0.85, ez = NI.z - 0.45 + Math.floor(cur.n / 2) * 0.5;
      if (p) { const mx = NI.x + 0.35, mz = NI.z - 0.75; w.set(tx(cur.j) + (mx - tx(cur.j)) * a, ty + 0.55 * a, tz + (mz - tz) * a); w.x += (ex - mx) * b; w.y = ty + 0.55 * a - 0.55 * b; w.z += (ez - mz) * b; p.position.copy(w); if (u < 0.5) { H.L.set(w.x - 0.25, w.y, w.z - 0.18); } if (u > 0.36) { Hm.on = true; Hm.R.set(w.x - 0.3, w.y, w.z - 0.15); Hm.L.set(w.x + 0.3, w.y, w.z - 0.15); } }
      if (u >= 1) cur = null;
    }
  };
}

/* ── the great pyre: the share is on his two arms, he goes along the fire's rim as the finger goes, and throws it to its place ── */
export const HAACAM = { eye: [-16.6, 34.6, 3.6], aim: [-32.4, 27.4, -3.4] };
/** what each name of the work looks like (27.12, the testers: "the wine" was a leg of meat and "the chavitin" a jug); `laid`: what is given to the fire, without its vessel */
export function haalaaShare(L, laid) {
  const i = { rosh: 0, yad: 1, oketz: 2, chaze: 3, dofen: 4, kravayim: 5 }[L && L.k]; if (i != null) return share(i);
  if (!L) return new THREE.Group();
  if (L.k === 'solet' && !laid) return share(6);
  const g = new THREE.Group(), put = (q, c, x, y, z, m = 0) => { const o = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: c, roughness: m ? 0.3 : 0.9, metalness: m })); o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  if (L.k === 'solet') { put(new THREE.SphereGeometry(0.5, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), '#F6EFDD', 0, 0, 0); return g; }
  if (!laid) put(new THREE.CylinderGeometry(0.62, 0.5, 0.07, 24), '#D5DAE2', 0, -0.08, 0, 0.75);
  for (let j = 0; j < 6; j++) put(new THREE.CylinderGeometry(0.2, 0.21, 0.09, 16), j % 2 ? '#C98F3E' : '#DDA850', j < 5 ? 0.34 * Math.cos(j * 1.257) : 0, j < 5 ? 0.01 : 0.09, j < 5 ? 0.34 * Math.sin(j * 1.257) : 0);
  return g;
}
export function haalaaMen(A, S, HL, D) {
  const T = A.T, k = kohenMesh(A), H = hands(T, k), m = kohenMesh(A), Hm = hands(T, m), P = HL.pyre, X0 = P.x - 5.9, v = new T.Vector3(), a0 = new T.Vector3(); let li = D.li, give = 1, back = 0, fly = [], t = 0;
  k.position.set(X0, TOP, P.z); k.rotation.y = Math.PI / 2; m.position.set(X0 - 0.2, TOP, P.z + 2.1); m.rotation.y = Math.PI / 2;
  const ring = new T.Mesh(new T.RingGeometry(1.0, 1.16, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#FFE2A0', transparent: true, opacity: 0.85, depthWrite: false, depthTest: false })); ring.visible = false; S.aim = ring; A.G.add(ring); ring.position.set(P.x - 3, TOP + 1.2, P.z);
  let next = haalaaShare(D.loads[D.li + 1]); next.scale.setScalar(1.15); A.G.add(next);
  S.toss = (mesh, x, y, z) => { fly.push({ mesh, t: 0, a: S.load.position.clone(), b: new T.Vector3(x, y, z) }); mesh.position.copy(S.load.position); back = -1; give = -0.25; };
  return (dt) => {
    t += dt; const f = A.has('load'); ring.visible = !!f; const z = Math.max(P.z - 4.4, Math.min(P.z + 4.4, f ? ring.position.z : k.position.z));
    go(k, X0, z, Math.PI / 2, dt, 'idle', 3.6); go(m, X0 - 0.2, k.position.z + 2.1, 2.4, dt, 'idle', 3.2);
    back += ((f ? 1 : 0) - back) * Math.min(1, dt * (back < 0 ? 4 : 6));
    if (S.li9 !== D.li) { S.li9 = D.li; if (!D.done && D.li > li) { A.G.remove(next); next = haalaaShare(D.loads[D.li + 1]); next.scale.setScalar(1.15); A.G.add(next); } li = D.li; }
    if (give < 1) give = Math.min(1, give + dt / 0.7); const u = ease(give); at(m, a0, 0.62, 0, 1.62); at(k, v, 0.66 - 0.2 * Math.max(0, back), 0, 1.72 + 0.03 * Math.sin(t * 2));
    S.load.position.lerpVectors(a0, v, u); S.load.position.y += 0.3 * u * (1 - u) * 4 * 0.4; S.load.rotation.y = Math.PI / 2; next.rotation.y = 2.4; S.load.visible = !D.done && give > 0;
    next.visible = !D.done && D.li + 1 < D.loads.length && give >= 1; next.position.copy(a0);
    const s = k.rotation.y, cx = Math.cos(s), sx = Math.sin(s), Q = S.load.position; H.on = !D.done; if (give > 0.45) { H.R.set(Q.x - cx * 0.42, Q.y - 0.14, Q.z + sx * 0.42); H.L.set(Q.x + cx * 0.42, Q.y - 0.14, Q.z - sx * 0.42); } else { at(k, H.R, 1.05, 0.3, 2.0); at(k, H.L, 1.05, -0.3, 2.0); }
    const q = give < 0.55 ? Q : a0, sm = Math.sin(m.rotation.y), cm = Math.cos(m.rotation.y); Hm.on = give < 0.55 || next.visible; Hm.R.set(q.x - cm * 0.42, q.y - 0.14, q.z + sm * 0.42); Hm.L.set(q.x + cm * 0.42, q.y - 0.14, q.z - sm * 0.42);
    fly = fly.filter((o) => { o.t += dt / 0.5; const e = Math.min(1, o.t); o.mesh.position.lerpVectors(o.a, o.b, e); o.mesh.position.y += 5.2 * e * (1 - e); o.mesh.rotation.x = 1.1 * e * (1 - e) * 4 * 0.4; return e < 1; });
  };
}

/* ── the griddle cakes: he stands at the table's edge with the dough under his hands, and by the pan when it fries ── */
export const CHAVCAM = (C) => ({ eye: [C.x - 4.6, 21.6, C.z + 9.6], aim: [C.x + 0.4, 17.4, C.z + 0.2] });   // (from his own table: it had stayed where the table once was, inside the gate house)
export function chavitinMen(A, S, C3) {
  const T = A.T, k = S.k, H = hands(T, k), z0 = C3.z - 0.62, x0 = C3.x - 1.2; let t = 0, run = 0, seen = null;
  S.bowl.position.set(x0, FL + 1, z0); S.dough.position.set(x0, FL + 1.3, z0); k.position.set(x0, FL, C3.z - 1.95); k.rotation.y = 0;
  const jug = new T.Group(), j = kliMesh('50-tzlochit-v3', { h: 0.82 }); j.position.y = -0.4; jug.add(j); A.G.add(jug); const kn = new T.Group(), q = kliMesh('56-sakin-v3', { len: 1.0, metal: 1, yaw: 1.35 }); q.position.y = -0.05; kn.add(q); A.G.add(kn);
  const paddle = new T.Group(), wood = new T.MeshStandardMaterial({ color: '#9A7146', roughness: 0.8 }); { const h = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 1.3, 10).rotateX(Math.PI / 2), wood); h.position.z = -0.75; const b = new T.Mesh(new T.CylinderGeometry(0.26, 0.24, 0.035, 20), wood); b.scale.z = 1.25; paddle.add(h, b); } A.G.add(paddle);
  const oil = new T.Mesh(new T.CylinderGeometry(0.02, 0.012, 1, 8), new T.MeshStandardMaterial({ color: '#C9A238', roughness: 0.2, transparent: true, opacity: 0.85 })); A.G.add(oil);
  return (dt, D) => {
    t += dt; const p = D.phase, pour = (p === 'oil' || p === 'water') && A.has('jug'), mix = (p === 'oil' || p === 'water') && A.has('stir'), roll = p === 'shape' && A.has('roll'); H.on = true; H.palm = false;
    jug.visible = p === 'oil' || p === 'water'; kn.visible = p === 'cut' || p === 'comb'; paddle.visible = p === 'fry'; oil.visible = false; S.dough.visible = p !== 'fry' && p !== 'split'; S.bowl.visible = p === 'oil' || p === 'water';
    if (p === 'fry') {   // beside the pan, a wooden paddle under the cake the finger holds
      const f = A.has('cake'), i = f ? f.data.i : seen == null ? 0 : seen; seen = i; const c = S.cakes[i] ? S.cakes[i].position : S.pan.position, on = go(k, C3.pan.x + 2.35, C3.pan.z - 0.2, -Math.PI / 2, dt);
      paddle.position.set(c.x + 0.05, FL + (f ? 1.36 : 1.52), c.z); paddle.rotation.set(0.35, Math.atan2(c.x - k.position.x, c.z - k.position.z) , 0, 'YXZ'); paddle.updateMatrixWorld(); paddle.localToWorld(H.R.set(0, 0, -1.3)); paddle.localToWorld(H.L.set(0, 0, -0.85)); H.on = on; paddle.visible = on; return;
    }
    go(k, x0, C3.z - 1.95, 0, dt);
    if (p === 'split') { H.on = false; return; }
    if (jug.visible) {   // the right hand pours, the left turns the dough
      run += ((pour ? 1 : 0) - run) * Math.min(1, dt * 7); const a = mix ? t * 4.2 : 0; jug.position.set(x0 - 0.42 - 0.08 * (1 - run), FL + 2.02 + 0.1 * run, z0 - 0.02 - 0.3 * (1 - run)); jug.rotation.set(0, 0, -0.1 - 1.25 * run); H.R.set(jug.position.x - 0.16, jug.position.y, jug.position.z - 0.06);
      H.L.set(x0 + 0.24 + 0.26 * Math.cos(a), FL + 1.58, z0 - 0.05 + 0.26 * Math.sin(a)); if (run > 0.5) { oil.visible = true; const y1 = FL + 2.0, y0 = FL + 1.55; oil.scale.set(1, y1 - y0, 1); oil.position.set(x0 - 0.1, (y1 + y0) / 2, z0); } return;
    }
    if (kn.visible) { const f = A.has('cut') || A.has('comb'), u = f ? Math.max(-0.5, Math.min(0.5, (f.x - A.W / 2) / 320)) : 0; kn.position.set(x0 - u * 0.9, FL + (f ? 1.78 : 1.98), z0 - 0.08); kn.rotation.set(0.6, 0, 0); H.R.set(kn.position.x, kn.position.y + 0.26, kn.position.z - 0.22); H.L.set(x0 + 0.55, FL + 1.5, z0 - 0.05); return; }
    const s = roll ? 0.3 * Math.sin(t * 7) : 0; H.palm = true; H.R.set(x0 - 0.3, FL + 1.52, z0 - 0.05 + s); H.L.set(x0 + 0.3, FL + 1.52, z0 - 0.05 + s);
  };
}
