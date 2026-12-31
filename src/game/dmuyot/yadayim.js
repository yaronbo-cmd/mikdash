/* ── bamai-2 (24.12.2026) ── dmuyot/yadayim.js — WHERE THE HANDS ARE on a thing that is worked: small makers for X.hands(fn)
 * (h109/director.js → stages.js handsHold). Each gives a function that answers, every frame, { R, L, axis, look, stay }: the two grips in
 * the world, the direction of the thing in the fist, what he looks at, and whether his feet stay in place.
 *   rimHands   a wheel turned: hand over hand along the rim, one hand always holding
 *   barHands   a bar, a pole, a rope: both hands on it, `gap` apart, about a point that moves with it
 *   pushHands  a face pushed (a leaf of a door, a block): both palms on it */
import * as THREE from 'three';
const v = (x, y, z) => ({ x, y, z });

/** o: { c: () => centre, u, w: the wheel's plane (two unit vectors), r, ang: () => its turn (radians, u toward w), at: the angle before him,
 *  span: how far a hand goes with the rim before it lets go } */
export function rimHands(o) {
  const span = o.span || 1.1, R = { x: 0, y: 0, z: 0 }, L = { x: 0, y: 0, z: 0 }, ax = v(0, 0, 0);
  const put = (P, a, r) => { const c = o.c(), k = Math.cos(a) * r, s = Math.sin(a) * r; P.x = c.x + o.u.x * k + o.w.x * s; P.y = c.y + o.u.y * k + o.w.y * s; P.z = c.z + o.u.z * k + o.w.z * s; return P; };
  const hand = (P, turn, off) => {
    let f = (turn / (span * 1.3) + off) % 1; if (f < 0) f += 1;   // 0 … 0.77 with the rim, 0.77 … 1 back, a little off it
    const g = f < 0.77 ? f / 0.77 : 1 - (f - 0.77) / 0.23, e = f < 0.77 ? g : g * g * (3 - 2 * g);
    return put(P, o.at + (e - 0.5) * span, o.r + (f < 0.77 ? 0 : 0.22 * Math.sin((f - 0.77) / 0.23 * Math.PI)));
  };
  return () => { const t = o.ang(); hand(R, t, 0.12); hand(L, t, 0.62); const s = Math.sin(o.at), c = Math.cos(o.at); ax.x = -o.u.x * s + o.w.x * c; ax.y = -o.u.y * s + o.w.y * c; ax.z = -o.u.z * s + o.w.z * c; return { R, L, axis: ax, stay: !!o.stay }; };
}
/** o: { at: () => the middle of the grip, axis: unit vector (or a function), gap, look, stay, rightFirst } — R is the end along +axis */
export function barHands(o) {
  const R = v(0, 0, 0), L = v(0, 0, 0), g = (o.gap == null ? 0.9 : o.gap) / 2;   // (o.fist false = a thing too thick to close a hand on: the palms lie on it)
  return () => { const p = o.at(); if (!p) return null; const a = typeof o.axis === 'function' ? o.axis() : o.axis; R.x = p.x + a.x * g; R.y = p.y + a.y * g; R.z = p.z + a.z * g; L.x = p.x - a.x * g; L.y = p.y - a.y * g; L.z = p.z - a.z * g; return { R, L, axis: a, fist: o.fist, look: o.look ? o.look() : null, stay: !!o.stay }; };
}
/** o: { at: () => the middle of the two palms on the face, side: the unit vector along the face to his right hand, gap, stay } */
export function pushHands(o) { const f = barHands({ gap: 0.9, fist: false, ...o, axis: o.side }); return () => { const q = f(); if (q) q.axis = o.up || { x: 0, y: 1, z: 0 }; return q; }; }

/** ── yadayim3 (31.12) ── OPEN PALMS laid on a face, for a man of the crowd (actor.dmutReach): q.R, q.L come in as the points of the face under the two
 *  palms, y = where the fingers point, z = into the face; they go out as the wrists, with the hands' turn (qR, qL). The fingers stay straight (flat) */
const F3 = { x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), m: new THREE.Matrix4() };
export function flatPalms(q, y, z, off = 0.08) {
  F3.z.set(z.x, z.y, z.z).normalize(); F3.y.set(y.x, y.y, y.z); F3.y.addScaledVector(F3.z, -F3.z.dot(F3.y)).normalize(); F3.x.crossVectors(F3.y, F3.z);
  const Q = q.qR || (q.qR = new THREE.Quaternion()); q.qL = Q; Q.setFromRotationMatrix(F3.m.makeBasis(F3.x, F3.y, F3.z));
  for (const s of ['R', 'L']) { const P = q[s]; P.x -= F3.y.x * 0.2 + F3.z.x * off; P.y -= F3.y.y * 0.2 + F3.z.y * off; P.z -= F3.y.z * 0.2 + F3.z.z * off; }
  q.flat = true; q.palm = false; return q;
}
/** two palms that hold a round thing from its two sides (a bowl, a jar, a limb): q.R, q.L say where its sides are, r = its half width there; the palms
 *  turn to it, the fingers go round its front → a grip of its own (q is not touched) */
export function wrapPalms(q, r, up = 0.35, bend = 0.3) {
  if (!q || !q.R || !q.L) return q; const o = q.o3 || (q.o3 = { R: v(0, 0, 0), L: v(0, 0, 0), qR: new THREE.Quaternion(), qL: new THREE.Quaternion(), flat: bend });
  const cx = (q.R.x + q.L.x) / 2, cy = (q.R.y + q.L.y) / 2, cz = (q.R.z + q.L.z) / 2, ax = q.R.x - q.L.x, az = q.R.z - q.L.z, l = Math.hypot(ax, az); if (l < 0.02) return q;
  const x = ax / l, z = az / l;
  for (const [s, m] of [['R', 1], ['L', -1]]) {
    F3.z.set(-x * m, 0, -z * m); F3.y.set(z, up, -x).normalize(); F3.x.crossVectors(F3.y, F3.z).normalize(); F3.y.crossVectors(F3.z, F3.x); o['q' + s].setFromRotationMatrix(F3.m.makeBasis(F3.x, F3.y, F3.z));
    o[s].x = cx + x * m * (r + 0.06) - F3.y.x * 0.2; o[s].y = cy - F3.y.y * 0.2; o[s].z = cz + z * m * (r + 0.06) - F3.y.z * 0.2;
  }
  return o;
}
