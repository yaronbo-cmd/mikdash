/* ── bamai-30 (24.12.2026) ── dmuyot/chamorim.js — THE DONKEYS AND THE CAMELS WALK (ירון 24.12: "חמורים וגמל … עם תנועה"). The donkeys of
 * the world were statues. Two new Meshy models with a four-legged rig (assets/dmuyot/chayot/97, 98) stand in for them:
 *   tied(file, h, yaw)   a donkey tied at a stall or a shop: he breathes, shifts, lifts his head; his load is on his back
 *   startCaravans(root, floor)   caravans on the world's own roads (ROADS below, each with its stages): a driver leads by the halter, the
 *                        beasts go after him nose to tail; at the road's end they go out of sight and come in again from its start
 * A beast is made only when the camera comes near (NEAR) and let go when it is far. ?chamorim=0 = the statues, as before. */
import * as THREE from 'three';
import { ambientDmut, dmutOn, GOVA } from './index.js'; import { GOVA1, BEAST } from './gova.js';
import { kliMesh } from './kelim.js';

export const CHAMORIM = (() => { try { return !/[?&#]chamorim=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
export const chamorimOn = () => CHAMORIM && dmutOn() && !!(globalThis.__DMUT_FILES && globalThis.__DMUT_FILES.chamor);
const NEAR = 110, FAR = 125, H = { chamor: 2.65, gamal: 4.5 }, K9 = { chamor: GOVA1 ? BEAST.chamor / 2.65 : 1, gamal: 1 };   // ── middot ── (his back was 0.9 m high; now he and his load together, as a donkey: 1.2 m)
const MT = new Map(), mt = (c, r = 0.95) => { if (!MT.has(c)) MT.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: r })); return MT.get(c); };

/** the load on his back, in his own measures (his back at y ≈ .74 h of a donkey, .7 h of a camel) */
function load(kind, sort) {
  const g = new THREE.Group(), h = H[kind], cam = kind === 'gamal', y = h * (cam ? 0.66 : 0.72), w = cam ? 0.62 : 0.46;
  const add = (q, c, x, yy, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(q, mt(c)); m.position.set(x, yy, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  if (sort === 'none') return g;
  // the saddle cloth over his back
  add(new THREE.CylinderGeometry(w + 0.03, w + 0.03, cam ? 1.7 : 1.15, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).rotateZ(0), cam ? '#8E3B2E' : '#6F4A34', 0, y - w * 0.55, 0).material.side = THREE.DoubleSide;
  if (sort === 'jars') for (const s of [-1, 1]) { const b = add(new THREE.CylinderGeometry(0.36, 0.3, 0.7, 10, 1, true), '#A9824F', s * (w + 0.32), y - 0.45, 0); b.material.side = THREE.DoubleSide; const j = kliMesh('k06-kad-cheres-atik', { h: 1.05 }); j.position.set(s * (w + 0.32), y - 0.78, 0); g.add(j); }
  else if (sort === 'wood') for (const s of [-1, 1]) for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.09, 0.1, 2, 6), i % 2 ? '#7A5636' : '#8C6642', s * (w + 0.12 + (i % 3) * 0.17), y - 0.3 + (i > 2 ? 0.17 : 0), 0, Math.PI / 2);
  else for (const s of [-1, 1]) for (let i = 0; i < (cam ? 2 : 1); i++) { const q = new THREE.SphereGeometry(0.5, 14, 10); q.scale(0.62, 0.9, cam ? 0.95 : 1.05); add(q, ['#B79A6C', '#A88B5E', '#C2A87C'][(i + (s > 0 ? 1 : 0)) % 3], s * (w + 0.24), y - 0.35, cam ? (i - 0.5) * 0.95 : 0, 0, 0, s * 0.12); add(new THREE.TorusGeometry(0.17, 0.035, 5, 10), '#6B5236', s * (w + 0.2), y + 0.08, cam ? (i - 0.5) * 0.95 : 0, Math.PI / 2); }
  // the girth and the rope over the load
  for (const z of cam ? [-0.55, 0.55] : [0]) add(new THREE.TorusGeometry(w + 0.12, 0.03, 5, 20), '#7B6242', 0, y - w * 0.75, z);
  return g;
}
const SORT = { 'k12-chamor': 'none', 'k13-chamor-ritma': 'wood', 'k14-chamor-masa': 'sacks' };
const BEASTS = new Set();
/** a beast in a group: made when the eye is near. o: { kind, h, sort } */
function beast(o) {
  o.k = (o.k || 1) * K9[o.kind];
  const G = new THREE.Group(); G.name = 'chamor'; G.userData.kli = { id: 'chamor', loaded: true, err: null }; const S = { G, o, F: null, L: null, t: Math.random() * 6, next: 0 };
  S.make = () => { const h = H[o.kind] * (o.k || 1); S.F = ambientDmut(G, o.kind, h); S.L = load(o.kind, o.sort); S.L.scale.setScalar(o.k || 1); S.L.visible = false; G.add(S.L); S.F.ready.then(() => { if (S.L) S.L.visible = true; }); };
  S.drop = () => { if (S.F) { S.F.destroy(); S.F = null; } if (S.L) { G.remove(S.L); S.L = null; } };
  S.step = (dt, d2) => {
    if (!S.F) { if (d2 < NEAR * NEAR) S.make(); } else if (d2 > FAR * FAR) S.drop();
    if (!S.F) return; S.t += dt;
    if (!S.v) { if (S.t > S.next) { S.next = S.t + 4 + Math.random() * 8; G.userData.dmutAct = Math.random() < 0.45 ? 'alert' : null; } } else G.userData.dmutAct = null;
    // (the load goes with his back: a little up and down, and from side to side, at the pace of his legs)
    if (S.L) { const p = S.v ? S.s * 2.35 / (o.kind === 'gamal' ? 1.7 : 1) : S.t * 1.1, a = S.v ? 1 : 0.18; S.L.position.y = 0.045 * a * Math.sin(p * 2); S.L.rotation.z = 0.035 * a * Math.sin(p); }
  };
  BEASTS.add(S); return S;
}
/* ── bodkim (25.12.2026) ── the oxen before the carts, at the manger and at the furrow and the sheep by the road were statues too. Near the eye
 * the living beast of the same model takes the statue's place: it breathes, looks up, shakes its tail and (o.graze) lets its head down and eats.
 * id: 'shor-masa' | 'keves'; h = the statue's own height. ?chamorim=0 = the statue alone. */
const STAT = { 'shor-masa': '22-shor-masa', keves: '18-keves' }, ALIVE = 70;
export function omed(id, h, o = {}) {
  const W = kliMesh(STAT[id], { h, yaw: o.yaw || 0 }); if (!chamorimOn() || !(globalThis.__DMUT_FILES && globalThis.__DMUT_FILES[id])) return W;
  const G = new THREE.Group(); G.rotation.y = o.yaw || 0; W.add(G); const S = { G, F: null, t: Math.random() * 6, next: 0, still: true };
  const statue = (on) => { for (const c of W.children) if (c !== G) c.visible = on; };
  S.step = (dt, d2) => {
    if (!S.F) { if (d2 < ALIVE * ALIVE) { const F = S.F = ambientDmut(G, id, h); F.ready.then(() => { if (S.F === F) statue(false); }); } } else if (d2 > (ALIVE + 12) ** 2) { S.F.destroy(); S.F = null; statue(true); }
    if (!S.F) return; S.t += dt;
    if (S.t > S.next) { const r = Math.random(); G.userData.dmutAct = o.graze && r < 0.6 ? 'graze' : r < 0.8 ? 'alert' : null; S.next = S.t + (G.userData.dmutAct === 'graze' ? 7 : 3) + Math.random() * 7; }
  };
  BEASTS.add(S); return W;
}
/** in the place of a still donkey (dmuyot/olam.js) */
export function tied(file, h, yaw) {
  const S = beast({ kind: 'chamor', k: h / 2.75, sort: SORT[file] || 'none' }), W = new THREE.Group(); S.G.rotation.y = yaw; W.add(S.G);
  W.name = 'kli-' + file; W.userData.kli = { id: file, loaded: true, err: null, ready: Promise.resolve() }; return W;
}

/** the roads: [points, stages (null: all), the train (d donkey · c camel, with the load), the driver's figure, pace] — between the lanes of
 *  world/people.js: the north road along the wall, the Herodian street, the causeway's middle, the street west of the valley */
export const ROADS = [   // ── batim ── (exported: the houses keep off the roads)
  [[[-150, -494], [-60, -496.5], [30, -508], [90, -495.5], [180, -493.5], [262, -495]], null, ['c:sacks', 'c:sacks', 'c:jars'], ['socher', 'ole-regel-kehe'], 2.5],
  [[[250, -505], [180, -503.4], [100, -505], [48, -517], [30, -540]], null, ['d:sacks', 'd:wood'], ['naar-avoda'], 2.7],
  [[[-309.3, 335], [-309.3, 200], [-309.3, 80], [-309.3, -32]], '23456789abcdef', ['d:jars', 'd:sacks'], ['ole-regel'], 2.6],
  [[[-462, -59.5], [-385, -59.5], [-308, -59.5]], '23456789abcdef', ['c:sacks', 'd:sacks'], ['ole-regel-zaken'], 2.4],
  [[[-472.6, 470], [-472.6, 330], [-471.6, 262], [-472, 100], [-472.6, -30]], null, ['d:wood', 'd:jars'], ['ole-regel-kehe'], 2.7],
];
const here = (st) => !st || !globalThis.__HAMON_STG || st.includes(globalThis.__HAMON_STG);
let started = false;
export function startCaravans(root, floorAt) {
  if (started || !chamorimOn()) return; started = true;
  const TR = ROADS.map(([pts, st, train, who, v], ri) => {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = { pts, L, len: L[L.length - 1], st, v, s: L[L.length - 1] * ((ri * 0.37 + 0.35) % 1), men: [], beasts: [], hy: new Map(), on: false };
    let off = 0;
    who.forEach((id, i) => { const g = new THREE.Group(); g.visible = false; root.add(g); T.men.push({ g, id, off: i ? 1.4 : 0, side: i ? 1.5 : 0, F: null }); });
    off = 3.4; train.forEach((q) => { const [k, sort] = q.split(':'), kind = k === 'c' ? 'gamal' : 'chamor', b = beast({ kind, sort, k: 0.96 + (T.beasts.length * 7 % 5) * 0.02 }); b.off = off; b.v = v; b.s = 0; off += kind === 'gamal' ? 6.4 : 4.4 * K9.chamor; b.G.visible = false; root.add(b.G); T.beasts.push(b);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), mt('#8A6B42')); r.visible = false; root.add(r); b.rope = r; });
    T.tail = off; return T;
  });
  const P = { x: 0, z: 0, yaw: 0 };
  const at = (T, s) => { s = Math.max(0, Math.min(T.len, s)); let i = 1; while (i < T.L.length - 1 && s > T.L[i]) i++; const a = T.pts[i - 1], b = T.pts[i], u = (s - T.L[i - 1]) / (T.L[i] - T.L[i - 1]); P.x = a[0] + (b[0] - a[0]) * u; P.z = a[1] + (b[1] - a[1]) * u; P.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); return P; };
  // (the floor is a ray through the world's meshes: read once for every four amot of the road, at most two a frame)
  let rays = 0;
  const hAt = (T, s) => { const get = (k) => { const q = T.hy.get(k); if (q && (performance.now() - q.t < 60000 || rays > 0)) return q.y; if (rays > 1) return q ? q.y : null; rays++; const p = at(T, k * 4), y = floorAt(p.x, p.z), v = Number.isFinite(y) ? y : null; T.hy.set(k, { y: v, t: performance.now() }); return v; }; const k = Math.floor(s / 4), a = get(k), b = get(k + 1); return a == null || b == null ? a : a + (b - a) * (s / 4 - k); };
  const A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0); let last = 0;
  const cam = () => (globalThis.__T && globalThis.__T.camera ? globalThis.__T.camera.position : null);
  const tick = (now) => {
    requestAnimationFrame(tick); const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; const c = cam(); if (!c || !dt) return; rays = 0;
    for (const T of TR) {
      T.s += T.v * dt; if (T.s > T.len + T.tail) T.s = 0;
      const live = here(T.st);
      const place = (g, s, side) => {   // → visible?
        if (!live || s < 0.5 || s > T.len - 0.5) { g.visible = false; return Infinity; }
        at(T, s); const x = P.x - Math.cos(P.yaw) * side, z = P.z + Math.sin(P.yaw) * side, yaw = P.yaw, d2 = (x - c.x) ** 2 + (z - c.z) ** 2;
        if (d2 > FAR * FAR) { g.visible = false; g.position.set(x, g.position.y, z); return d2; }
        const y = hAt(T, s); if (y == null) { g.visible = false; return d2; }
        g.visible = true; g.position.set(x, y, z); let d = yaw - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 2.5); return d2;
      };
      for (const m of T.men) { const d2 = place(m.g, T.s - m.off, m.side); if (!m.F && d2 < NEAR * NEAR && m.g.visible) m.F = ambientDmut(m.g, m.id, GOVA.adam); else if (m.F && d2 > FAR * FAR) { m.F.destroy(); m.F = null; } }
      T.beasts.forEach((b, i) => {
        b.s = T.s - b.off; const d2 = place(b.G, b.s, 0); b.step(dt, b.G.visible ? d2 : Infinity);
        // the halter: from his head to the driver's hand, or to the saddle of the one before
        const r = b.rope, F = b.F, prev = i ? T.beasts[i - 1] : null; let ok = false;
        if (F && F.loaded && b.G.visible) {
          const h = H[b.o.kind] * K9[b.o.kind]; A.set(0, h * (b.o.kind === 'gamal' ? 0.86 : 0.84), h * (b.o.kind === 'gamal' ? 0.62 : 0.56)); b.G.localToWorld(A);
          if (prev && prev.F && prev.G.visible) { B.set(0, H[prev.o.kind] * K9[prev.o.kind] * 0.62, -H[prev.o.kind] * K9[prev.o.kind] * 0.36); prev.G.localToWorld(B); ok = true; }
          else if (!prev && T.men[0].F && T.men[0].F.loaded && T.men[0].g.visible) { const q = T.men[0].F.hand('R'); if (q) { B.set(q.x, q.y, q.z); ok = true; } }
          if (ok) { r.position.copy(A).add(B).multiplyScalar(0.5); B.sub(A); const L = B.length(); ok = L < 9; r.scale.set(1, L, 1); r.quaternion.setFromUnitVectors(UP, B.divideScalar(L || 1)); }
        }
        r.visible = ok;
      });
    }
  };
  requestAnimationFrame(tick);
  // the tied ones: a slow clock of their own
  let lt = 0; const slow = () => { const now = performance.now(), dt = lt ? Math.min(0.5, (now - lt) / 1000) : 0; lt = now; const c = cam(); if (!c) return; for (const S of BEASTS) { if (S.v) continue; let vis = true; for (let q = S.G; q; q = q.parent) if (!q.visible) vis = false; S.G.getWorldPosition(A); S.step(dt, vis ? A.distanceToSquared(c) : Infinity); } };
  setInterval(slow, 120);
  globalThis.__CHAMORIM = { state: () => TR.map((T) => ({ s: +T.s.toFixed(1), len: +T.len.toFixed(0), men: T.men.filter((m) => m.g.visible).length, beasts: T.beasts.map((b) => ({ on: b.G.visible, F: !!(b.F && b.F.loaded), at: b.G.position.toArray().map((v) => +v.toFixed(1)) })) })), set: (i, s) => { TR[i].s = s; } };
}
