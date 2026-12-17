/* ── s173b (build 173, stage 2: parts 4–5) ── sod/route.js — pure: the gold line's way (spec sod-haaron §3.3, §9, §10, §15.1) and
 * the ground it lies on. groundAt(x, z) = the floor a child walks on (the Mount 0, the women's court 6 with its east gate's ramp, the
 * passage's 12 steps down to the west gate's sill −6, the street outside). The route is sampled every amah (every quarter on the
 * steps) so the line lies on the ground; s = the length along it. The two perspective jumps: the eye + two anchors give a plane, and
 * each piece of the line is that plane cut by its surface, clipped to its range (§9 "המתכנת מחשב את המקטעים מהכלל"). No three.js
 * here: node tests (tools/s173/test-route.mjs). ── /s173b ── */
import { BOOK } from '../world/grid.js';

export const SOD = BOOK.sod;
const S5 = BOOK.s05, C5 = S5.court, P5 = S5.gal.passage, PS = SOD.pass;

/** the floor under (x, z), in amot over the Mount's floor */
export function groundAt(x, z) {
  // the passage (between its walls): 12 steps west from the mouth, then the landing, then the gate's sill and the street
  if (z > PS.wallN && z < PS.wallS && x <= PS.x1) {
    const i = Math.floor((PS.x1 - x) / PS.tread);
    return i >= PS.steps ? PS.sill : -PS.rise * (i + 1);
  }
  if (x < PS.x0) return PS.sill;                                   // the street outside the west gate (illustration)
  if (x >= C5.x0 && x <= C5.x1 && z >= C5.z0 && z <= C5.z1) return C5.floor;
  // the women's court's east gate: its passage falls from the court's floor to the Mount's (illustration)
  if (x > C5.x1 && x <= P5.x1 && z > P5.z0 && z < P5.z1) return C5.floor * (1 - (x - C5.x1) / (P5.x1 - C5.x1));
  return 0;
}

/** the 9 points of §3.3 (lineSeg 1 … 9), and the route from the slab: the slab, the chamber's door, then the 9 */
export const POINTS = SOD.line;
const DOOR_IN = { x: (SOD.chamber.door[0] + SOD.chamber.door[1]) / 2, z: SOD.chamber.doorZ - 1.5 };
export function buildRoute(lift = 0.06) {
  const legs = [{ x: SOD.slab.x, z: SOD.slab.z, k: -1 }, { ...DOOR_IN, k: -1 }, ...POINTS.map((p, i) => ({ x: p.x, z: p.z, k: i + 1 }))];
  const pts = [], at = {}; let s = 0;
  const push = (x, z) => { const prev = pts[pts.length - 1]; if (prev) s += Math.hypot(x - prev.x, z - prev.z); pts.push({ x, z, y: groundAt(x, z) + lift, s }); };
  push(legs[0].x, legs[0].z);
  for (let i = 1; i < legs.length; i++) {
    const a = legs[i - 1], b = legs[i], L = Math.hypot(b.x - a.x, b.z - a.z), inPass = b.x <= PS.x1 + 0.01 && a.x <= PS.x1 + 0.01;
    const n = Math.max(1, Math.ceil(L / (inPass ? 0.25 : 1)));
    for (let k = 1; k <= n; k++) push(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n);
    if (b.k > 0) at[b.k] = s;
  }
  // on the steps the line follows each tread and riser: add the risers' tops (the sample before each riser keeps the higher tread)
  return { pts, at, len: s };
}

/** the nearest point of the route to (x, z) in [i0, i1] (samples): { i, s, d } */
export function project(R, x, z, i0 = 0, i1 = R.pts.length - 1) {
  let best = { i: 0, s: 0, d: Infinity };
  for (let i = Math.max(0, i0); i < Math.min(R.pts.length - 1, i1); i++) {
    const a = R.pts[i], b = R.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)), px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { i, s: a.s + (b.s - a.s) * t, d };
  }
  return best;
}
/** the point at length s along the route */
export function pointAt(R, s) {
  const P = R.pts; if (s <= 0) return P[0]; if (s >= R.len) return P[P.length - 1];
  let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].s <= s) lo = m; else hi = m; }
  const a = P[lo], b = P[hi], t = (s - a.s) / (b.s - a.s || 1);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, s };
}

/** the line's rules (§9, §15.1): how far ahead it is lit, where it must stop, which lineSeg a length is */
export const LINE = { ahead: 10, aheadNorth: 30, lightEvery: 22,   // ⚑ review round 1 (Gemini): a light each 22 amot along the north side (was 30)
   lights: 13, openPass: PS.open };
export function capOf(R, st, torch) {
  if (!st.jump1) return R.at[4];
  if (!st.jump2) return R.at[7];
  if (!torch && !st.arcDone) return R.at[8] + LINE.openPass;     // (the steps under the roof are dark: the torch shows the line on them)
  return R.len;
}
export function aheadOf(R, s) { return s >= R.at[4] - 1 && s < R.at[6] ? LINE.aheadNorth : LINE.ahead; }
export function segOf(R, s) { let k = 0; for (let i = 1; i <= 9; i++) if (R.at[i] <= s + 0.01) k = i; return k; }
/** how many of the 13 lights the lit length has relit on the north side (one each 30 amot from jump1; all 13 by the corner) */
export function lightsOf(R, s) { return Math.max(0, Math.min(LINE.lights, Math.floor((s - R.at[4] + 0.01) / LINE.lightEvery))); }

/* ───────── the two perspective jumps (§9) ───────── */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** the camera of the game, behind the child (the prototype's: R 8.5 back, pitch 0.36, the look 2.2 over the floor) */
export const CAMR = { R: 8.5, ph: 0.36, lookY: 2.2 };
/** the eye of a jump: the game's camera when the child stands on the stand's middle and looks at the far anchor (⚑ build 173:
 *  the spec's "נקודת העמידה, בגובה המצלמה הרגילה" read as the third-person camera's own place, so the lock never moves the camera
 *  into the child) */
export function eyeOf(j, cam = CAMR) {
  const g = groundAt(j.stand.x, j.stand.z), dx = j.far[0] - j.stand.x, dz = j.far[2] - j.stand.z, d = Math.hypot(dx, dz);
  const back = cam.R * Math.cos(cam.ph);
  return [j.stand.x - (dx / d) * back, g + cam.lookY + cam.R * Math.sin(cam.ph), j.stand.z - (dz / d) * back];
}
/** the heading (0 = north, the model's sense) from the stand to the far anchor */
export function jumpHeading(j) { return Math.atan2(j.far[0] - j.stand.x, -(j.far[2] - j.stand.z)); }

const WALL_N = Math.min(S5.walls[0][1], S5.walls[0][3]);   // (−76)
/** the anchors actually used: jump 1's far anchor on the face it names (z −76, see surfacesOf) */
export function anchorsOf(n) { const J = SOD.jumps[n]; return n === 1 ? { near: J.near, far: [J.far[0], J.far[1], WALL_N] } : { near: J.near, far: J.far }; }
/** the surfaces of each jump: floor {y, x:[a,b]} · face {z, y:[a,b], x:[a,b]} (vertical, facing ±z) */
export function surfacesOf(n) {
  const J = SOD.jumps[n];
  if (n === 1) return [
    { kind: 'floor', name: 'רצפת ההר', y: 0, x: J.floorX },
    // (the women's court's north wall: BOOK.s05.walls[0] = [0, −76, 150, −67.5]; its outer face is z −76 — the spec's −73.5 is the
    //  courts' wall west of x 0 (s02.side.N): the far anchor moves 2.5 along z to the face it names, inside §9's 5 amot. ⚑)
    { kind: 'face', name: 'החומה הצפונית', z: WALL_N, y: J.wallY, x: [S5.walls[0][0], S5.walls[0][2]] },
  ];
  const PP = PS.parapet;
  return [
    { kind: 'floor', name: 'רצפת ההר', y: 0, x: J.floorX },
    { kind: 'face', name: 'המעקה הצפוני', z: PP.N - PP.t / 2, y: [0, PP.h], x: [PS.x1 - PS.open, PP.E] },
    { kind: 'face', name: 'הקיר הדרומי של המעבר', z: PS.wallS, y: [PS.sill, 0], x: [PS.x1 - PS.open, PS.x1] },
  ];
}
/** the plane's pieces: [{ a: [x,y,z], b: [x,y,z], name }] (null where the plane misses a surface's range) */
export function jumpSegs(n, eye = eyeOf(SOD.jumps[n])) {
  const { near: N, far: F } = anchorsOf(n), nn = cross(sub(N, eye), sub(F, eye));
  const out = [];
  for (const S of surfacesOf(n)) {
    if (S.kind === 'floor') {
      const zAt = (x) => eye[2] - (nn[0] * (x - eye[0]) + nn[1] * (S.y - eye[1])) / nn[2];
      const [x0, x1] = [Math.min(...S.x), Math.max(...S.x)];
      out.push({ name: S.name, a: [x1, S.y, zAt(x1)], b: [x0, S.y, zAt(x0)] });
    } else {
      // the plane ∩ z = S.z is a line in (x, y): x(y) = eye.x − (n.y (y − eye.y) + n.z (S.z − eye.z)) / n.x
      const xAt = (y) => eye[0] - (nn[1] * (y - eye[1]) + nn[2] * (S.z - eye[2])) / nn[0];
      const [ya, yb] = [Math.min(...S.y), Math.max(...S.y)], [xa, xb] = [Math.min(...S.x), Math.max(...S.x)];
      // clip the y range so that x stays on the face
      let lo = ya, hi = yb; const xl = xAt(lo), xh = xAt(hi), k = (xh - xl) / (hi - lo || 1);
      const yOfX = (x) => lo + (x - xl) / (k || 1e-9);
      if (Math.abs(k) > 1e-9) { const ys = [yOfX(xa), yOfX(xb)].sort((p, q) => p - q); lo = Math.max(lo, ys[0]); hi = Math.min(hi, ys[1]); }
      else if (xl < xa || xl > xb) { out.push(null); continue; }
      if (hi <= lo) { out.push(null); continue; }
      out.push({ name: S.name, a: [xAt(lo), lo, S.z], b: [xAt(hi), hi, S.z] });
    }
  }
  return out;
}
/** the distance of a point from the jump's plane (a test: every piece lies on it) */
export function planeDist(n, p, eye = eyeOf(SOD.jumps[n])) {
  const A = anchorsOf(n), nn = cross(sub(A.near, eye), sub(A.far, eye)), L = Math.hypot(...nn);
  return dot(nn, sub(p, eye)) / L;
}
