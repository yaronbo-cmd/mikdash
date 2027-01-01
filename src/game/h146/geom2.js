/* ── build 146 ── h146/geom2.js — where every piece of the new stage 02 stands (all from BOOK.s02.n146, grid.js; rule 65).
 * A piece of the ring: [side, from, to] along its side (x on N and S, z on W and E); the wall 6 thick on its side's line, from the court's
 * floor (y 6) to its top (y 44). u = along the side (the coordinate grows), n = outward (away from the court). */
import { BOOK } from '../world/grid.js';
import { segOf, GIANT, CORNERS } from './site2.js';

export const N2 = BOOK.s02.n146;
export const Y0 = N2.y0, TOP = N2.top, H = N2.top - N2.y0, TH = N2.T;
const NRM = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
/** a piece's frame: c (its middle on the line), u, n, len, at(along, out, y) → world point */
export function partFrame(part) {
  const [k, a, b] = part, ns = k === 'N' || k === 'S', line = N2.line[k], mid = (a + b) / 2;
  const u = ns ? { x: 1, z: 0 } : { x: 0, z: 1 }, n = { x: NRM[k][0], z: NRM[k][1] };
  const c = ns ? { x: mid, z: line } : { x: line, z: mid };
  return { k, a, b, len: b - a, mid, u, n, c, line,
    at: (along, out = 0, y = Y0) => ({ x: c.x + u.x * along + n.x * out, y, z: c.z + u.z * along + n.z * out }),
    yaw: ns ? 0 : Math.PI / 2 };
}
export const mainFrame = (place) => { const q = segOf(place); return q ? partFrame(q.parts[0]) : null; };
/** the key stones of a place: a stretch three (lower, middle, upper: each caps its third), a great-stone stretch and a corner two (halves).
 *  { along, y (the seat: the stone's bed), L, h, D } in the place's main frame */
const TN = () => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } };
export function keyStones(place) {
  const big = GIANT.includes(place) || CORNERS.includes(place);
  // ── tnufa ── (ירון 23.12: "אין פרופורציה בין הדמויות לאבן… אבנים ענקיות כמו של הכותל") the key stones at the Western Wall's scale beside
  //  a 3.5-amah man: 11 × 4.5 (a great-stone stretch 16 × 6, a corner 6 × 5); ?tnufa=0 = build 146's 6 × 2.5 ──
  if (!TN()) {
    if (CORNERS.includes(place)) return [0, 1].map((i) => ({ i, along: 0, y: Y0 + (i + 1) * (H / 2) - 3, L: 6, h: 3, D: TH, corner: true }));
    if (big) return [0, 1].map((i) => ({ i, along: i ? 3 : -3, y: Y0 + (i + 1) * (H / 2) - 3, L: 8, h: 3, D: TH }));
    return [0, 1, 2].map((i) => ({ i, along: (i - 1) * 4, y: Y0 + (i + 1) * (H / 3) - 2.5, L: 6, h: 2.5, D: TH }));
  }
  if (CORNERS.includes(place)) return [0, 1].map((i) => ({ i, along: 0, y: Y0 + (i + 1) * (H / 2) - 5, L: 6, h: 5, D: TH, corner: true }));
  if (big) return [0, 1].map((i) => ({ i, along: i ? 3 : -3, y: Y0 + (i + 1) * (H / 2) - 6, L: 16, h: 6, D: TH }));
  return [0, 1, 2].map((i) => ({ i, along: (i - 1) * 3, y: Y0 + (i + 1) * (H / 3) - 4.5, L: 11, h: 4.5, D: TH }));
}
/** a corner place's frame: the corner square of the ring (x −193 … −187, z ∓73.5 … ∓67.5), u along the west wall (inward along it), n west */
export function cornerFrame(place) {
  const P = N2.corner[place === 'cNW' ? 'NW' : 'SW'], sgn = place === 'cNW' ? 1 : -1;
  return { k: 'W', a: P[1] - 3, b: P[1] + 3, len: 6, mid: P[1], u: { x: 0, z: sgn }, n: { x: -1, z: 0 }, c: { x: P[0], z: P[1] }, line: P[0], yaw: Math.PI / 2,
    at: (along, out = 0, y = Y0) => ({ x: P[0] - out, y, z: P[1] + sgn * along }), sgn, P };
}
export const placeFrame = (place) => (CORNERS.includes(place) ? cornerFrame(place) : place === 'sgira' ? closingFrame() : mainFrame(place));
/** a gate: its opening's middle on the line, the lintel, the course stone over it, the ascent's seats (the sparks gate) */
export function gateOf(place) {
  const gi = +String(place).slice(1), [k, at] = BOOK.s02.gates[gi], O = N2.opening, y0 = O.foot[k], y1 = y0 + O.h;
  const F = partFrame(k === 'E' ? ['E', -14, 14] : [k, at - 9, at + 9]);
  return { gi, k, at: k === 'E' ? 0 : at, F, w: O.w, y0, y1, lintel: { L: O.lintel[0], h: O.lintel[1], y: y1 }, course: { L: 6, h: O.course, y: y1 + O.lintel[1] }, seats: [-4, 0, 4], name: BOOK.s02.gates[gi][2] };
}
/** the closing stone: the top course's gap in the west wall */
export function closingFrame() {
  const C = N2.closing, mid = (C.z[0] + C.z[1]) / 2, F = partFrame(['W', C.z[0], C.z[1]]);
  return { ...F, mid, gap: C.z[1] - C.z[0], y: C.y[0], h: C.y[1] - C.y[0] };
}
/** the stand of the kohen at a place (the director walks him there): inside the court, by the work */
export function standOf(place, kind) {
  if (place === 'sgira') { const F = closingFrame(); return { x: F.c.x + 9, z: F.c.z, face: [F.c.x, F.c.z] }; }
  if (place[0] === 'g') { const s = BOOK.s02.entries.find((e) => e.id === 'stand:lintel' + place.slice(1)); return { x: s.x, z: s.z, face: [gateOf(place).F.c.x, gateOf(place).F.c.z] }; }
  const F = placeFrame(place); if (!F) return null;
  const p = F.at(kind === 'menof' ? -10 : 0, -9); return { x: p.x, z: p.z, face: [F.c.x, F.c.z] };
}
