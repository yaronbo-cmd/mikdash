/* ── bamai-2 (24.12.2026) ── dmuyot/yadayim.js — WHERE THE HANDS ARE on a thing that is worked: small makers for X.hands(fn)
 * (h109/director.js → stages.js handsHold). Each gives a function that answers, every frame, { R, L, axis, look, stay }: the two grips in
 * the world, the direction of the thing in the fist, what he looks at, and whether his feet stay in place.
 *   rimHands   a wheel turned: hand over hand along the rim, one hand always holding
 *   barHands   a bar, a pole, a rope: both hands on it, `gap` apart, about a point that moves with it
 *   pushHands  a face pushed (a leaf of a door, a block): both palms on it */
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
