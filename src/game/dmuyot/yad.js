/* ── tzevet-7 (24.12.2026) ── dmuyot/yad.js — THE HAND: a closed fist and the tool that goes through it (agent 2, D2-70: no hand in the
 * game was ever closed, and every tool lay across the open palm or flew beside the wrist). One helper for every place that puts a
 * tool in a hand. No clip writes a finger bone, so a finger turned here stays turned.
 *   curl(F, side, k)     0 = the open hand of the model · 0.35 = a hand at rest · 1 = a fist
 *   gripTool(F, id)      the tool (assets/kelim) in the right fist; gripTool(F, null) = out of it
 * ?yad=0 = as before. */
import * as THREE from 'three';
import { kliMesh, kelimOn } from './kelim.js';

export const YAD = (() => { try { return !/[?&#]yad=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const D = Math.PI / 180, FING = ['Index', 'Middle', 'Ring', 'Pinky'];
/* (a third of the models came with stubs: fingers a quarter of the palm long, that cannot go round anything. A man's fingers are two thirds of his palm:
 *  the short ones are drawn out to that, along their own bones, once) */
const LONG = { Index: 0.62, Middle: 0.66, Ring: 0.62, Pinky: 0.48 };
function drawOut(F, pre) {
  const m = F.bone(pre + 'Middle1'); if (!m || m.userData.long) return; m.userData.long = 1; const P = m.position.length();
  for (const f of FING) { const a = F.bone(pre + f + '2'), b = F.bone(pre + f + '3'); if (!a || !b) continue; const k = Math.min(2.4, LONG[f] * P / Math.max(1e-5, a.position.length() + b.position.length())); if (k > 1.05) { a.position.multiplyScalar(k); b.position.multiplyScalar(k); } }
}
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
/* ── yadayim2 (31.12, ירון: "בכל המשחקונים ידי השחקנים מעוותות") ── a fist is given by WHERE each bone points, in the hand's own frame (y = the fingers,
 * z = the palm, x = the thumb), the same for every model: the bends used to be added to a rest pose that differs from model to model, so that fingers crossed,
 * the little one stood off and the thumb never came over them. Fingers: round the bar and back to the palm; thumb: under the bar and across the fingers. */
const ANG = [62, 138, 195], TH = [[0.12, 0.42, 0.9], [-0.22, 0.42, 0.88], [-0.85, 0.5, 0.18]].map((a) => new THREE.Vector3(...a).normalize());
const _r = new THREE.Quaternion(), _n = new THREE.Quaternion(), _g = new THREE.Quaternion(), _l = new THREE.Quaternion(), _d = new THREE.Vector3(), _t = new THREE.Vector3();
export function curl(F, side, k) {
  if (!YAD || !F || !F.loaded) return;
  const C = F.curl || (F.curl = {}); if (C[side] === k) return; C[side] = k;
  const pre = side === 'L' ? 'mixamorigLeftHand' : 'mixamorigRightHand', hand = F.bone(side === 'L' ? 'handL' : 'handR'); if (!hand) return;
  drawOut(F, pre);
  for (const f of [...FING, 'Thumb']) for (let j = 0; j < 3; j++) { const b = F.bone(pre + f + (j + 1)); if (b && !b.userData.q0) b.userData.q0 = b.quaternion.clone(); }
  for (const f of [...FING, 'Thumb']) { _r.identity(); _n.identity();
    for (let j = 0; j < 3; j++) { const b = F.bone(pre + f + (j + 1)); if (!b) break; _r.multiply(b.userData.q0);
      const kid = b.children.find((c) => c.isBone); if (kid) _d.copy(kid.position).normalize(); else _d.copy(b.position).normalize().applyQuaternion(_q2.copy(b.userData.q0).invert()); _d.applyQuaternion(_r);   // (where it points at rest)
      if (f === 'Thumb') { _t.copy(TH[j]); if (side === 'L') _t.x *= -1; } else _t.set(0, Math.cos(ANG[j] * D), Math.sin(ANG[j] * D));
      _q.setFromUnitVectors(_d, _t); _q2.identity().slerp(_q, k); if (f !== 'Thumb' && k < 1) { _t.copy(_d).applyQuaternion(_q2); _d.copy(_t); _t.x *= 0.4; _t.normalize(); _q2.premultiply(_q.setFromUnitVectors(_d, _t)); }   // (a hand at rest: the fingers lie side by side, not fanned out)
       _g.copy(_q2).multiply(_r); b.quaternion.copy(_l.copy(_n).invert()).multiply(_g); _n.copy(_g); } }
}
/** a hand that closes round a bar: P = the point of the bar that lies in the fist, d = the bar's direction on the THUMB's side, r = its half thickness
 *  (amot). The palm comes from where the forearm comes from, so the wrist is not broken → { p: the wrist, q: the hand's turn } (world) */
const G3 = { e: new THREE.Vector3(), a: new THREE.Vector3(), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), m: new THREE.Matrix4() };
export function gripOn(F, side, P, d, r = 0.05, from = null) {
  const h = F && F.bone('hand' + side), lo = F && F.bone('fore' + side), up = F && F.bone('arm' + side); if (!h || !lo || !up) return null;
  const mid = F.bone(side === 'L' ? 'mixamorigLeftHandMiddle1' : 'mixamorigRightHandMiddle1'); lo.getWorldPosition(G3.e); up.getWorldPosition(G3.a);
  if (F.__palm == null && mid) F.__palm = h.getWorldPosition(new THREE.Vector3()).distanceTo(mid.getWorldPosition(new THREE.Vector3())); const L = F.__palm || 0.21;
  const { x, y, z } = G3; if (from) y.copy(from); else { y.copy(P).sub(G3.e).normalize(); z.copy(P).sub(G3.a).normalize(); y.lerp(z, 0.35); }
  y.addScaledVector(d, -y.dot(d)); if (y.lengthSq() < 0.02) y.set(0, -1, 0).addScaledVector(d, d.y); y.normalize();
  x.copy(d).multiplyScalar(side === 'L' ? -1 : 1); z.crossVectors(x, y);
  return { p: P.clone().addScaledVector(y, -L * 0.82).addScaledVector(z, -(r + 0.045)), q: new THREE.Quaternion().setFromRotationMatrix(G3.m.makeBasis(x, y, z)) };
}
/** the same for a bar whose ends do not matter (a rope, a pole): of the two ways round it, the one that turns his wrist least; a way once taken is kept
 *  while it is not much worse */
const _w = new THREE.Quaternion(), _ax = new THREE.Vector3();
export function gripAt(F, side, P, axis, r = 0.05) {
  const h = F && F.bone('hand' + side); if (!h) return null; h.getWorldQuaternion(_w); let best = null, bd = 9; const W = F.way || (F.way = {});
  for (const m of [1, -1]) { _ax.set(axis.x * m, axis.y * m, axis.z * m).normalize(); const g = gripOn(F, side, P, _ax, r); if (!g) return null; const a = g.q.angleTo(_w) - (W[side] === m ? 0.5 : 0); if (a < bd) { bd = a; best = g; best.m = m; } }
  W[side] = best.m; return best;
}
try { globalThis.__YAD = { ANG, TH }; } catch (e) { /* */ }   // (the robots' close-ups)
/** how far from the wrist a handle lies in his fist (amot), and how much it lies aslant there */
export const TILT = 0.42;
export function fistY(F) { if (F.__palm == null) palmOf(F); return (F.__palm || 0.21) * 0.84; }
function palmOf(F) { const h = F.bone('handR'), m = F.bone('mixamorigRightHandMiddle1'); if (h && m) F.__palm = h.getWorldPosition(new THREE.Vector3()).distanceTo(m.getWorldPosition(new THREE.Vector3())); }
/* the grip, in amot, in the frame of the hand's bone (y = the fingers, x = the thumb, z = the palm): [height, position, turn] */
const GRIP = {
  '23-patish-v4': [0.8, [-0.2, 0.2, 0.08], [0, 0, -Math.PI / 2]], '26-makosh-v4': [1.5, [-0.5, 0.2, 0.08], [0, 0, -Math.PI / 2]],
  '24-makevet-v4': [0.55, [0.25, -0.075, 0.06], [0, 0, 0]], '28-garzen-v4': [0.85, [0.3, -0.2, 0.08], [0, 0, 0]],
};
/* ── yadayim2 ── a handle a hand can close on: the bought tools' handles were as thick as the palm that held them. The part that is not the head is
 * drawn in toward its own line: [the axis it lies along, where the head begins (in the tool's own amot), the head's side, how much is left] */
const SLIM = { '24-makevet-v4': ['x', 0.09, 1, 0.55], '23-patish-v4': ['y', 0.57, 1, 0.66], '26-makosh-v4': ['y', 1.24, 1, 0.78] }, thin = {};
function slim(k, id, m) {
  const S = SLIM[id], K = k.userData.kli; if (!S || !K) return;
  K.ready.then(() => { k.updateWorldMatrix(true, true); const inv = k.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3();
    k.traverse((n) => { if (!n.isMesh || n.userData.slim) return; n.userData.slim = 1; const key = id + m + n.geometry.uuid; let g = thin[key];
      if (!g) { M.multiplyMatrices(inv, n.matrixWorld); const back = M.clone().invert(), P = n.geometry.attributes.position, A = new Float32Array(P.count * 3), al = S[0], o1 = al === 'x' ? 'y' : 'x', cs = {}, bin = (q) => Math.round(q[al] / 0.12), pts = [];
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); const q = v.clone(); pts.push(q); if ((q[al] - S[1] * m) * S[2] < 0) { const c = cs[bin(q)] || (cs[bin(q)] = [9, -9, 9, -9]); c[0] = Math.min(c[0], q[o1]); c[1] = Math.max(c[1], q[o1]); c[2] = Math.min(c[2], q.z); c[3] = Math.max(c[3], q.z); } }
        pts.forEach((q, i) => { if ((q[al] - S[1] * m) * S[2] < 0) { const c = cs[bin(q)], m1 = (c[0] + c[1]) / 2, m2 = (c[2] + c[3]) / 2; q[o1] = m1 + (q[o1] - m1) * S[3]; q.z = m2 + (q.z - m2) * S[3]; } q.applyMatrix4(back); A.set([q.x, q.y, q.z], i * 3); });
        g = thin[key] = n.geometry.clone(); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); }
      n.geometry = g; }); }).catch(() => {});
}
/* ── tzevet-10 ── tools drawn here, for work that no bought tool fits (they stirred lime and rammed the paving with a pickaxe): 'x-maroch' = a long
 * mixing rake, a board across its end; 'x-mekosh' = a paver's wooden rammer. The handle runs along y, its head at the top. */
const OWN = {};
function ownTool(id) {
  let g = OWN[id]; if (!g) { g = OWN[id] = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: '#9A6B3C', roughness: 0.85 }), d = new THREE.MeshStandardMaterial({ color: '#6E4A2A', roughness: 0.9 }), add = (q, m, y, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(0, y, z); o.castShadow = true; g.add(o); };
    add(new THREE.CylinderGeometry(0.045, 0.055, 2.3, 9), w, 1.15); if (id === 'x-maroch') { add(new THREE.BoxGeometry(0.62, 0.3, 0.07), d, 2.28, 0.06); add(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 9), d, 2.2); } else { add(new THREE.CylinderGeometry(0.19, 0.24, 0.52, 12), d, 2.34); add(new THREE.TorusGeometry(0.215, 0.022, 6, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4A4038', roughness: 0.6, metalness: 0.4 }), 2.42); } }
  return g.clone();
}
export function gripTool(F, id, hOld = 1.1) {
  if (F.tool) { if (F.tool.parent) F.tool.parent.remove(F.tool); F.tool = null; }
  F.toolId = id || null;
  const b = id && kelimOn() && F.bone('handR'); if (!b) return null;
  const G = YAD && GRIP[id], sc = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(sc); const s = 1 / Math.max(1e-3, sc.y);
  if (id.startsWith('x-')) { const o = ownTool(id); o.scale.setScalar(s); o.position.set(-0.95 * s, 0.2 * s, 0.08 * s); o.rotation.set(0, 0, -Math.PI / 2); if (YAD) curl(F, 'R', 1); b.add(o); F.tool = o; return o; }
  const m = F.toolK || 1, k = kliMesh(id, { h: G ? G[0] * m : hOld });   // (toolK: the same tool, a smaller one) k.scale.setScalar(s);
  if (G) {   // (the handle lies aslant in the fist, its head toward the fingers, as a hammer is really held: so the wrist stays straight at the blow)
    const y = fistY(F), c = Math.cos(TILT), n = Math.sin(TILT), dx = G[1][0] * m, dy = (G[1][1] - 0.2) * m; k.position.set((dx * c - dy * n) * s, (y + dx * n + dy * c) * s, G[1][2] * s); k.rotation.set(G[2][0], G[2][1], G[2][2] + TILT); curl(F, 'R', 1); }
  else { k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, 0.08 * s, 0); }
  b.add(k); if (YAD) slim(k, id, m); F.tool = k; return k;
}
