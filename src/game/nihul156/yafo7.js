/* ── tzevet-11 (24.12.2026) ── nihul156/yafo7.js — JAFFA, THE ROPES AND THE LIME IN THE WORLD (ירון 24.12 approved the six touch points).
 *   createYafo7({ X, floor }) → { caravan(ship), shops(show, dt), where() }
 * 1. The cedars from Jaffa really come up (Ezra 3:7): five men with three beams on their shoulders and an ox-goad driver walk over the western
 *    causeway, in by the Kiponus gate (Middot 1:3) and along the supply lane to the cedar yard (ktovot.js L-JAFFA-yard). The place on the road is
 *    the time that is left times a man's pace, so they reach the yard at the very second the store grows.
 * 2. The rope-walk and the lime kiln stand on the empty north side of the Mount with their men at work, from the stages that use them.
 * ?tnuot=0 / #nihulOlam=0 = the chips alone, as before. */
import * as THREE from 'three'; import { lump } from '../olam/tnu-even.js';
import { ambientDmut, dmutOn } from '../dmuyot/index.js';
import { TNUOT } from '../dmuyot/tnuot.js';

/** [x, z] of the road (crews.js inboundRoute, its inner lane) and the addresses of the two workshops */
export const ROAD = [[-480, -55], [-304, -55], [-286, -56.5], [-250, -56.5], [-250, -112], [-60, -112], [-46, -132]];
export const ROPEWALK = [-6, -152], KILN = [56, -152], YARDAT = [-46, -138];
const PACE = 2.6, FAR = 190;
const lam = (c, r = 0.95) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const LEN = [0]; for (let i = 1; i < ROAD.length; i++) LEN.push(LEN[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]));
export const ROAD_LEN = LEN[LEN.length - 1];
function onRoad(s, out) { let i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; const a = ROAD[i - 1], b = ROAD[i], l = LEN[i] - LEN[i - 1], k = Math.max(0, Math.min(1, (s - LEN[i - 1]) / l)); out.x = a[0] + (b[0] - a[0]) * k; out.z = a[1] + (b[1] - a[1]) * k; out.ux = (b[0] - a[0]) / l; out.uz = (b[1] - a[1]) / l; return out; }

export function createYafo7({ X, floor }) {
  const G = new THREE.Group(); G.name = 'yafo7'; X.scene.add(G);
  const on = TNUOT && dmutOn(), W = { log: lam(0x8a5230), rope: lam(0xc9a86a), wood: lam(0x7a5636), stone: lam(0xb9ab8e), lime: lam(0xf1ece0), coal: lam(0x2a2220), smoke: new THREE.MeshBasicMaterial({ color: 0xcfc8bd, transparent: true, opacity: 0.28, depthWrite: false }) };
  const fl = (x, z) => { const y = floor(x, z); return Number.isFinite(y) ? y : 0; };
  const mesh = (P, g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; P.add(o); return o; };
  const man = (P, id, x, z, yaw, act, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; g.userData.dmutAct = act; g.userData.freeY = true; P.add(g); const m = { g, id, F: null }; return m; };
  const wake = (m) => { if (!m.F) { try { m.F = ambientDmut(m.g, m.id, 3.5); } catch (e) { m.F = {}; } } };

  /* ── the caravan ── */
  const C = new THREE.Group(); C.visible = false; G.add(C);
  const IDS = ['yamai', 'banai-chason', 'yamai', 'naar-avoda', 'uman-bniya', 'naar-zakan-avoda', 'banai-chason', 'uman-bniya'];
  // three beams, a man at each end: [back along the road, aside]
  const PAIRS = [0, 1, 2].map((i) => { const side = i % 2 ? 1.1 : -1.1, at = 4 + i * 9.4; const f = man(C, IDS[i * 2], 0, 0, 0, null), b = man(C, IDS[i * 2 + 1], 0, 0, 0, null);
    const log = mesh(C, new THREE.CylinderGeometry(0.3, 0.36, 8.6, 10).rotateX(Math.PI / 2), W.log, 0, 0, 0); return { f, b, log, at, side }; });
  const lead = man(C, 'ole-regel', 0, 0, 0, null); const P = {}, Q = {};
  let ship = null, sNow = null, chipP = null;
  const put = (m, s, side) => { onRoad(Math.max(0, s), P); const x = P.x - P.uz * side, z = P.z + P.ux * side; m.g.position.set(x, fl(x, z), z); m.g.rotation.y = Math.atan2(P.ux, P.uz); m.g.visible = s > 0; wake(m); };
  function caravan(sh, now) {
    ship = sh; const s = sh ? ROAD_LEN - Math.max(0, sh.left) / 1000 * PACE : -1; sNow = s; chipP = null;
    if (!on || !sh || s <= 0) { C.visible = false; return; }
    onRoad(s, P); const cam = X.camera.position; C.visible = Math.hypot(P.x - cam.x, P.z - cam.z) < 420; chipP = [P.x, fl(P.x, P.z) + 5, P.z];
    if (!C.visible) return;
    put(lead, s, 0);
    for (const q of PAIRS) {
      put(q.f, s - q.at, q.side); put(q.b, s - q.at - 6.4, q.side);
      const a = q.f.g.position, b = q.b.g.position; q.log.visible = q.f.g.visible && q.b.g.visible; if (!q.log.visible) continue;
      // the beam lies on the two inner shoulders, beside the heads (a man is 3.5 tall, his shoulder 2.85)
      onRoad(s - q.at - 3.2, Q); const sx = -Q.uz * 0.62 * -Math.sign(q.side), sz = Q.ux * 0.62 * -Math.sign(q.side);
      q.log.position.set((a.x + b.x) / 2 + sx, (a.y + b.y) / 2 + 3.12, (a.z + b.z) / 2 + sz); q.log.rotation.set(0, 0, 0); q.log.lookAt(a.x + sx, a.y + 3.12, a.z + sz);
    }
  }

  /* ── the workshops ── */
  let R = null, K = null, t = 0; const puffs = [];
  function ropewalk() {
    const g = new THREE.Group(), y = fl(...ROPEWALK); g.position.set(ROPEWALK[0], y, ROPEWALK[1]); G.add(g);
    for (const x of [-9, 9]) { for (const z of [-0.9, 0.9]) mesh(g, new THREE.BoxGeometry(0.35, 3.2, 0.35), W.wood, x, 1.6, z); mesh(g, new THREE.BoxGeometry(0.4, 0.4, 2.6), W.wood, x, 2.3, 0); }
    const strands = [-0.5, 0, 0.5].map((z) => { const o = mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 9.4, 6).rotateZ(Math.PI / 2), W.rope, -4.1, 2.3, z); return o; });   // three strands from the post to the twister's wooden top
    const rope = mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 8.2, 8).rotateZ(Math.PI / 2), W.rope, 4.7, 2.3, 0), top = mesh(g, new THREE.ConeGeometry(0.42, 0.9, 10).rotateZ(-Math.PI / 2), W.wood, 0.6, 2.3, 0);
    const crank = mesh(g, new THREE.BoxGeometry(0.2, 1.5, 0.2), W.wood, 9.4, 2.3, 0);
    for (const [x, z] of [[-5.5, 3.4], [-3.4, 3.7], [-4.5, 5.1]]) { const o = mesh(g, new THREE.TorusGeometry(0.75, 0.24, 7, 18).rotateX(Math.PI / 2), W.rope, x, 0.24, z); const u = mesh(g, new THREE.TorusGeometry(0.7, 0.22, 7, 18).rotateX(Math.PI / 2), W.rope, x + 0.05, 0.66, z); o.receiveShadow = u.receiveShadow = true; }
    const men = on ? [man(g, 'uman-bniya', 10.9, 0, -Math.PI / 2, 'push'), man(g, 'naar-avoda', 0.6, 1.5, Math.PI, 'bent'), man(g, 'naar-zakan-avoda', -10.6, 0.2, Math.PI / 2, 'pull')] : [];
    return { g, men, strands, rope, top, crank };
  }
  function kiln() {
    const g = new THREE.Group(), y = fl(...KILN); g.position.set(KILN[0], y, KILN[1]); G.add(g);
    mesh(g, new THREE.CylinderGeometry(3.1, 4.1, 5.4, 18, 1, true, 0.32, Math.PI * 2 - 0.64), W.stone, 0, 2.7, 0).material.side = THREE.DoubleSide;
    mesh(g, new THREE.TorusGeometry(3.1, 0.32, 6, 22).rotateX(Math.PI / 2), W.stone, 0, 5.4, 0); mesh(g, new THREE.CylinderGeometry(2.9, 2.9, 0.4, 16), W.lime, 0, 4.9, 0);
    mesh(g, new THREE.BoxGeometry(2.4, 0.6, 0.8), W.stone, 0, 2.9, 3.6); const fire = mesh(g, new THREE.BoxGeometry(1.7, 1.9, 0.3), new THREE.MeshBasicMaterial({ color: 0xff7a24 }), 0, 0.95, 2.9); mesh(g, new THREE.BoxGeometry(2, 0.3, 1.2), W.coal, 0, 0.15, 3.9);
    for (let i = 0; i < 7; i++) { const o = mesh(g, lump(0.55 + (i % 3) * 0.14, 2, 1.6, i), W.stone, 5.4 + (i % 3) * 0.9, 0.42 + (i > 4 ? 0.8 : 0), -0.8 + (i % 4) * 0.8); o.rotation.set(i, i * 2, 0); }
    mesh(g, new THREE.ConeGeometry(1.7, 1.2, 14), W.lime, -5.6, 0.6, 1.4);
    for (let i = 0; i < 6; i++) mesh(g, new THREE.CylinderGeometry(0.17, 0.19, 3, 7).rotateX(Math.PI / 2), W.wood, 2.9 + (i % 3) * 0.4, 0.19 + (i > 2 ? 0.34 : 0), 5.8);
    for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), W.smoke.clone()); g.add(o); puffs.push({ o, t: i / 5 }); }
    const men = on ? [man(g, 'banai-chason', 0.3, 6.2, Math.PI, 'push'), man(g, 'naar-zakan-avoda', -5.6, 4.1, Math.PI, 'dig')] : [];
    return { g, men, fire };
  }
  const near = (q) => { const c = X.camera.position; return Math.hypot(q[0] - c.x, q[1] - c.z) < FAR; };
  /** show: { chevel, sid } — which workshops stand now */
  function shops(show, dt) {
    t += dt;
    if (show.chevel && !R) R = ropewalk(); if (show.sid && !K) K = kiln();
    if (R) { R.g.visible = !!show.chevel && near(ROPEWALK); if (R.g.visible) { R.men.forEach(wake); R.crank.rotation.x = t * 2.4; R.rope.rotation.x = t * 2.4; const x = 0.6 + Math.sin(t * 0.16) * 2.6; R.top.position.x = x; if (R.men[1]) { const p = R.men[1].g.position; p.x = x; } R.rope.position.x = (x + 0.4 + 9) / 2; R.rope.scale.x = (9 - x - 0.4) / 8.2; R.strands.forEach((o) => { o.position.x = (x - 0.4 - 9) / 2; o.scale.x = (x - 0.4 + 9) / 9.4; }); } }
    if (K) { K.g.visible = !!show.sid && near(KILN); if (K.g.visible) { K.men.forEach(wake); K.fire.material.color.setHSL(0.06, 1, 0.52 + 0.06 * Math.sin(t * 9) + 0.04 * Math.sin(t * 23)); for (const p of puffs) { p.t = (p.t + dt / 6) % 1; p.o.position.set(p.t * 2.6 + Math.sin(p.t * 5) * 0.4, 5.6 + p.t * 9, 0); p.o.scale.setScalar(0.8 + p.t * 1.8); p.o.material.opacity = 0.3 * (1 - p.t); } } }
  }
  function dispose() { X.scene.remove(G); }
  return { G, X, caravan, shops, dispose, where: () => chipP, get s() { return sNow; }, get ship() { return ship; }, on };
}

/** a chip that hangs over a place of the world; out of the picture = at the edge with an arrow. at: [x, y, z] */
const _p = new THREE.Vector3();
export function pin(el, cam, at, lift = 0) {
  _p.set(at[0], at[1], at[2]).project(cam); let x = _p.x, y = _p.y, edge = 0; if (_p.z > 1) { x = -x; y = -Math.abs(y) - 1; }
  if (_p.z > 1 || Math.abs(x) > 0.86 || y < -0.8 || y > 0.86) { const k = Math.max(Math.abs(x) / 0.78, Math.abs(y) / 0.6, 1); x /= k; y /= k; edge = x < 0 ? -1 : 1; }
  el.style.left = ((x * 0.5 + 0.5) * innerWidth) + 'px'; el.style.top = ((-y * 0.5 + 0.5) * innerHeight - (edge ? lift : 0)) + 'px'; el.style.bottom = 'auto'; el.style.transform = 'translate(-50%,-100%)'; el.dataset.edge = edge < 0 ? '◀' : edge > 0 ? '▶' : '';
}
