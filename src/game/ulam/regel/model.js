/* ── u148 ── regel/model.js — the pure engine of "עולה הרגל" (spec gal-3 §3.4, §3.12; a copy of Subway Surfers). No DOM.
 *   const R = makeRun(def)        def = a level row of levels.js, or { endless:true, seed, ... } (endlessDef)
 *   act(R, 'L'|'R'|'U'|'D')       an input now (logged as { step, act }); resume(R) logs { step, resume:true } (no effect)
 *   stepRun(R) → events           one fixed step of 1/60 s (§0.3); events: { k, ... } for the view and the sounds
 *   cloneRun(R) · hashRun(R) · gradeOf(R) · scoreOf(R) · statsOf(R)
 * The step order is §3.12 א: (1) the runner, the moving carts and the sheep move; (2) surfaces (ramp, roof, landing);
 * (3) a fall when nothing holds the feet; (4) collisions; (5) fruits and items; (6) the end (d ≥ len).
 * Units: metres and seconds. z = along the road (d = the runner's centre), X = across (lanes −2, 0, +2), Y = up (the feet).
 * The runner is a box 0.7 wide, 0.6 deep, 1.6 high (0.8 rolling). Every count of an item is in metres of d (§3.4). */
import { buildCourse, makeBuilder, laneX, vAt, ROOF, MOVER_LEN, SHEEP, fruitTotals } from './chunks.js';

export const DT = 1 / 60;
export const RUN_W = 0.7, RUN_D = 0.6, RUN_H = 1.6, ROLL_H = 0.8;
export const LANE_V = 12.5;                          // m/s across: a lane (2 m) in 0.16 s
export const GRAV = 30, VY = 9, VY_SHOES = 12.5, VY_DOWN = -15;
export const ROLL_T = 0.6, EARLY_T = 0.15, COYOTE_T = 0.08;
export const STUMBLE_M = 80, STUMBLE_LOSS = 5, SLOW_STEPS = 24, SLOW_K = 0.5;
export const ITEM_M = 150, MAGNET_Z = 6;
export const FRUIT_R = 0.35, FRUIT_PAD = 0.2, ITEM_R = 0.45;
export const X_MIN_OV = 0.25;
export const RAMP_STEP = 0.5;                        // (kept for the record: since §3.13 ו a ramp lifts the feet at any height)
export const CAM_BACK = 4.5, CAM_Y = 2.2, VIEW = 60, FADE = 52;
const EPS = 1e-9;

/** the endless run's level row (§3.7): the day's seed, every chunk, v0 10, a 0.5, vmax 22, gap 14 → 8 */
export const endlessDef = (seed, o = {}) => ({ endless: true, n: 'endless', len: Infinity, seed: seed | 0, v0: 10, a: 0.5, vmax: 22, u: 6, gap: 14, chunks: null, G: 0, P: 0, ...o });

const COURSES = new Map();
/** the course of a fixed level (built once, shared read-only by every run of that row) */
export function courseOf(def) {
  const key = JSON.stringify([def.len, def.chunks, def.gap, def.seed, def.v0, def.vmax, def.a, def.u, !!def.double, def.fkMin || 0]);
  let c = COURSES.get(key);
  if (!c) { c = buildCourse(def); COURSES.set(key, c); }
  return c;
}

/** a new run (step 0, the runner in the middle lane, standing) */
export function makeRun(def) {
  const endless = !!def.endless || !Number.isFinite(def.len);
  let course, builder = null;
  if (endless) { builder = makeBuilder(def); course = { len: Infinity, chunks: [], obs: [], fruits: [], items: [], marks: [], F_total: 0, F_max: 0, F_safe: 0, forks: 0 }; }
  else course = def.course || courseOf(def);   // (def.course: a hand-made course, tests only)
  const R = {
    def, endless, course, bst: builder ? builder.st : null,
    step: 0, simT: 0, d: 0, X: 0, lane: 1, from: 1, back: false, buf: null,
    Y: 0, vy: 0, air: false, roll: 0, rollNext: false, early: false, coyote: 0,
    fruits: 0, got: new Uint8Array(course.fruits.length), igot: new Uint8Array(course.items.length),
    fl: new Uint8Array(course.obs.length), tt: new Float64Array(course.obs.length).fill(-1),
    rowGot: {}, rowDone: {}, streak: 0, mult: 1, pts: 0, pc: 0, shield: false, shoesTo: -1, magnetTo: -1, shoesAt: -1, magnetAt: -1,
    stumbleUntil: -1, stumbles: 0, slow: 0, cleanFrom: 0, cleanBest: 0, lost: 0,
    po: 0, pf: 0, pi: 0, over: null, failKind: null, log: [], actions: 0,
  };
  if (endless) grow(R, def);
  return R;
}
/** the endless course: chunks up to 120 m ahead (§3.12 ח). The builder's state is R.bst only. */
export function grow(R) {
  if (!R.endless) return;
  const b = makeBuilder(R.def); b.st.c = R.bst.c; b.st.i = R.bst.i; b.st.prev = R.bst.prev; b.st.lastItem = R.bst.lastItem; b.st.fk = R.bst.fk || 0; b.st.lastMag = R.bst.lastMag ?? -1e9;
  let added = false;
  while (b.st.c < R.d + 120) {
    const ch = b.next(); if (!ch) break;
    const C = R.course, g = C.chunks.length;
    C.chunks.push({ id: ch.id, c: ch.c, k: ch.k, end: ch.end, nf: ch.fruits.length });
    for (const o of ch.obs) C.obs.push({ ...o, ch: g, id: C.obs.length });
    for (const f of ch.fruits) C.fruits.push({ ...f, g, id: C.fruits.length });
    for (const it of ch.items) C.items.push({ ...it, ch: g, id: C.items.length });
    for (const m of ch.marks) C.marks.push({ ...m, ch: g });
    added = true;
  }
  R.bst = { ...b.st };
  if (added) Object.assign(R.course, fruitTotals(R.course.fruits, R.course.chunks));
  if (added) {
    const C = R.course, grow2 = (a, n, fill) => { if (a.length >= n) return a; const b2 = new a.constructor(n + 64); if (fill != null) b2.fill(fill); b2.set(a); return b2; };
    R.got = grow2(R.got, C.fruits.length); R.igot = grow2(R.igot, C.items.length); R.fl = grow2(R.fl, C.obs.length); R.tt = grow2(R.tt, C.obs.length, -1);
  }
}

export const speedOf = (R) => vAt(R.def, R.d);
export const heightOf = (R) => (R.roll > 0 ? ROLL_H : RUN_H);
export const changing = (R) => Math.abs(R.X - laneX(R.lane)) > EPS;
export const shoesOn = (R) => R.d < R.shoesTo;
export const magnetOn = (R) => R.d < R.magnetTo;

/** where a moving cart's front is now; where a sheep is now (null once it has left the road) */
export function moverFrontNow(R, o) { const t0 = R.tt[o.id]; return t0 < 0 ? o.z0 : o.z0 - o.u * (R.simT - t0); }
export function sheepXNow(R, o) { const t0 = R.tt[o.id]; if (t0 < 0) return o.X0; const s = SHEEP.v * (R.simT - t0); return s >= SHEEP.run ? null : o.X0 + o.dir * s; }
/** the collision box of an obstacle now ({ x, hw, z0, z1, y0, y1 }), or null (a ramp; a sheep that has gone) */
export function boxNow(R, o) {
  if (o.t === 'ramp') return null;
  if (o.t === 'mover') { const f = moverFrontNow(R, o); return { x: o.X, hw: o.hw, z0: f + 0.15, z1: f + MOVER_LEN - 0.15, y0: 0, y1: ROOF }; }
  if (o.t === 'sheep') { const x = sheepXNow(R, o); return x == null ? null : { x, hw: o.hw, z0: o.cz0, z1: o.cz1, y0: o.y0, y1: o.y1 }; }
  return { x: o.X, hw: o.hw, z0: o.cz0, z1: o.cz1, y0: o.y0, y1: o.y1 };
}
/** the drawn extent now (for the view): { x, z0, z1 } */
export function drawNow(R, o) {
  if (o.t === 'mover') { const f = moverFrontNow(R, o); return { x: o.X, z0: f, z1: f + MOVER_LEN }; }
  if (o.t === 'sheep') { const x = sheepXNow(R, o); return { x: x == null ? o.X0 + o.dir * SHEEP.run : x, z0: o.z0, z1: o.z1, gone: x == null }; }
  return { x: o.X, z0: o.z0, z1: o.z1 };
}
/** the obstacles near d (static order; a moving cart is caught by its starting place, which is never behind it) */
function near(R, f) {
  const O = R.course.obs, d = R.d;
  while (R.po < O.length && (O[R.po].t === 'mover' ? moverFrontNow(R, O[R.po]) + MOVER_LEN : O[R.po].z1) < d - 30) R.po++;
  for (let i = R.po; i < O.length; i++) { const o = O[i]; if (o.z0 > d + 60) break; if (f(o) === false) return; }
}
export function nearObs(R, f) { near(R, f); }

/** the height of what holds the feet at (X, d) for feet at Y (§3.4 surfaces): the ground, a ramp, a roof (cart or moving cart) */
export function supportAt(R, X, d, Y) {
  let S = 0;
  const r0 = d - RUN_D / 2, r1 = d + RUN_D / 2;
  near(R, (o) => {
    if (o.t !== 'cart' && o.t !== 'mover' && o.t !== 'ramp') return;
    if (Math.abs(X - o.X) >= 0.85) return;
    if (o.t === 'ramp') {
      if (r1 <= o.z0 || r0 >= o.z1) return;
      // §3.13 ו: a ramp is a surface only; a runner that enters it (even from the side) stands at its height at that z
      const h = Math.max(0, Math.min(ROOF, ((r1 - o.z0) / (o.z1 - o.z0)) * ROOF));
      S = Math.max(S, h);
      return;
    }
    const z0 = o.t === 'mover' ? moverFrontNow(R, o) : o.z0, z1 = o.t === 'mover' ? z0 + MOVER_LEN : o.z1;
    if (r1 <= z0 || r0 >= z1) return;
    if (Y >= ROOF - 1e-6) S = Math.max(S, ROOF);
  });
  return S;
}

// ── the inputs
/** an input now: logged, then done (or kept in the one-action buffer, §3.4 and §3.12 ה, י) */
export function act(R, a) {
  if (R.over || !'LRUD'.includes(a) || a.length !== 1) return [];
  R.log.push({ step: R.step, act: a }); R.actions++;
  const ev = [];
  if (changing(R)) {
    if (R.back && (a === 'L' || a === 'R')) return ev;   // no lane change until the stumble's way back ends
    R.buf = a; return ev;                                 // the second waits; a third replaces it
  }
  doAct(R, a, ev);
  return ev;
}
/** the pause's end, in the log only (§3.6) */
export function resume(R) { R.log.push({ step: R.step, resume: true }); }
function jump(R, ev) {
  R.vy = shoesOn(R) ? VY_SHOES : VY; R.air = true; R.roll = 0; R.rollNext = false; R.early = false; R.coyote = 0;
  ev.push({ k: 'jump', shoes: shoesOn(R) });
}
function doAct(R, a, ev) {
  if (a === 'L' || a === 'R') {
    const nl = R.lane + (a === 'L' ? -1 : 1);
    if (nl < 0 || nl > 2) { ev.push({ k: 'edge', dir: a }); return; }
    R.from = R.lane; R.lane = nl; R.back = false; ev.push({ k: 'lane', dir: a });
  } else if (a === 'U') {
    if (!R.air || R.coyote > 0) jump(R, ev);
    // review r1 (no lost input): an "up" in the air is kept and fires on the landing step, however early it came (it was
    // §3.4's 0.15 s window); a "down" after it replaces it (a dive), as the one-action buffer does
    else R.early = true;
  } else if (a === 'D') {
    if (R.air) { R.vy = VY_DOWN; R.rollNext = true; R.early = false; ev.push({ k: 'dive' }); }
    else { R.roll = ROLL_T; ev.push({ k: 'roll' }); }   // (a down while rolling starts the roll again: our decision, as in the original)
  }
}

// ── the step
export function stepRun(R) {
  const ev = [];
  if (R.over) return ev;
  if (R.endless && R.bst.c < R.d + 120) grow(R);
  const ts = R.slow > 0 ? SLOW_K : 1, dt = DT * ts;
  if (R.slow > 0) R.slow--;
  R.step++; R.simT += dt;
  // (1) the runner moves: forward at v(d), across toward the lane's centre, up and down under gravity
  const v = vAt(R.def, R.d);
  R.d += v * dt;
  const tx = laneX(R.lane);
  if (R.X !== tx) {
    const s = LANE_V * dt;
    if (Math.abs(tx - R.X) <= s + EPS) {
      R.X = tx; const was = R.back; R.back = false;
      ev.push({ k: 'laneDone', back: was });
      if (R.buf) { const a = R.buf; R.buf = null; doAct(R, a, ev); }
    } else R.X += Math.sign(tx - R.X) * s;
  }
  if (R.roll > 0) { R.roll -= dt; if (R.roll <= EPS) { R.roll = 0; ev.push({ k: 'rollEnd' }); } }
  const Y0 = R.Y;
  if (R.air) { R.Y += R.vy * dt - 0.5 * GRAV * dt * dt; R.vy -= GRAV * dt; if (R.coyote > 0) R.coyote = Math.max(0, R.coyote - dt); }
  // … and the moving carts and the sheep (a trigger by distance, §3.12 ז and the table of §3.4)
  near(R, (o) => {
    if ((o.t === 'mover' || o.t === 'sheep') && R.tt[o.id] < 0 && R.d >= o.trig) { R.tt[o.id] = R.simT - dt; ev.push({ k: o.t === 'mover' ? 'moverGo' : 'sheepGo', id: o.id }); }
  });
  // (2) surfaces, (3) a fall
  if (R.air) {
    const S = supportAt(R, R.X, R.d, Y0);
    if (R.vy > 0 && R.Y < S) R.Y = S;   // rising inside a ramp: it lifts the feet (§3.13 ו)
    if (R.vy <= 0 && R.Y <= S + EPS) {
      R.Y = S; R.vy = 0; R.air = false; R.coyote = 0;
      ev.push({ k: 'land', roof: S >= ROOF - 1e-6, y: S });
      if (R.early) { R.early = false; jump(R, ev); }
      else if (R.rollNext) { R.rollNext = false; R.roll = ROLL_T; ev.push({ k: 'roll' }); }
    }
  } else {
    const S = supportAt(R, R.X, R.d, R.Y);
    if (S >= R.Y - EPS) R.Y = S;
    else { R.air = true; R.vy = 0; R.coyote = COYOTE_T; ev.push({ k: 'fall' }); }
  }
  // (4) collisions
  collide(R, ev);
  if (R.over) return ev;
  // (5) fruits and items
  collect(R, ev);
  // (6) the end
  if (!R.endless && R.d >= R.course.len) {
    R.over = 'win'; R.cleanBest = Math.max(R.cleanBest, R.d - R.cleanFrom);
    ev.push({ k: 'win' });
  }
  return ev;
}

function collide(R, ev) {
  // §3.13 ה: gather every new collision of this step, then resolve ONE event (the shield takes it all; else a front crash
  // beats a stumble; else a single stumble); every obstacle that took part becomes used
  const h = heightOf(R), x0 = R.X, z0 = R.d - RUN_D / 2, z1 = R.d + RUN_D / 2, y0 = R.Y, y1 = R.Y + h;
  const hits = [];
  near(R, (o) => {
    const b = boxNow(R, o);
    if (!b) { R.fl[o.id] &= 4; return; }
    const zov = Math.min(z1, b.z1) - Math.max(z0, b.z0) > EPS;
    const xov = RUN_W / 2 + b.hw - Math.abs(x0 - b.x) > X_MIN_OV + EPS;
    const yov = Math.min(y1, b.y1) - Math.max(y0, b.y0) > EPS;
    const all = zov && xov && yov;
    const f = R.fl[o.id], wasZ = f & 1, wasAll = f & 2, used = f & 4;
    R.fl[o.id] = (zov ? 1 : 0) | (all ? 2 : 0) | used;
    if (!all || wasAll || used) return;
    hits.push({ o, front: !wasZ });
  });
  if (!hits.length) return;
  for (const x of hits) R.fl[x.o.id] |= 4;
  const ids = hits.map((x) => x.o.id), fr = hits.find((x) => x.front), o = (fr || hits[0]).o;
  if (R.shield) { R.shield = false; ev.push({ k: 'shield', id: o.id, ids, front: !!fr, t: o.t }); return; }
  if (fr) { fail(R, ev, 'front', o); return; }
  // from the side: a stumble (§3.4, §3.12 ה)
  if (R.d < R.stumbleUntil) { fail(R, ev, 'second', o); return; }
  stumble(R, ev, o);
  ev[ev.length - 1].ids = ids;
}
function fail(R, ev, kind, o) {
  R.over = 'fail'; R.failKind = kind; R.cleanBest = Math.max(R.cleanBest, R.d - R.cleanFrom);
  ev.push({ k: 'crash', kind, id: o.id, t: o.t });
}
function stumble(R, ev, o) {
  const lose = Math.min(STUMBLE_LOSS, R.fruits);
  R.fruits -= lose; R.lost += lose; R.stumbles++;
  R.cleanBest = Math.max(R.cleanBest, R.d - R.cleanFrom); R.cleanFrom = R.d;
  R.stumbleUntil = R.d + STUMBLE_M; R.slow = SLOW_STEPS;
  R.pts -= 10 * lose;
  if (R.mult > 1) ev.push({ k: 'mult', m: 1, was: R.mult });
  R.streak = 0; R.mult = 1;   // §3.14 3: a stumble resets the multiplier (the points already won stay)
  if (changing(R) && !R.back) { R.lane = R.from; R.back = true; R.buf = null; }
  ev.push({ k: 'stumble', id: o.id, t: o.t, lose, until: R.stumbleUntil });
}
function hitBall(R, x, y, z, r) {
  const h = heightOf(R);
  const bx0 = R.X - RUN_W / 2 - FRUIT_PAD, bx1 = R.X + RUN_W / 2 + FRUIT_PAD;
  const by0 = R.Y - FRUIT_PAD, by1 = R.Y + h + FRUIT_PAD;
  const bz0 = R.d - RUN_D / 2 - FRUIT_PAD, bz1 = R.d + RUN_D / 2 + FRUIT_PAD;
  const dx = Math.max(bx0 - x, 0, x - bx1), dy = Math.max(by0 - y, 0, y - by1), dz = Math.max(bz0 - z, 0, z - bz1);
  return dx * dx + dy * dy + dz * dz < r * r - EPS;
}
function collect(R, ev) {
  const C = R.course, d = R.d, mag = magnetOn(R);
  while (R.pf < C.fruits.length && C.fruits[R.pf].z < d - 3) R.pf++;
  for (let i = R.pf; i < C.fruits.length; i++) {
    const f = C.fruits[i]; if (f.z > d + MAGNET_Z + 1) break;
    if (R.got[i]) continue;
    const pulled = mag && f.z - d <= MAGNET_Z + EPS && f.z >= d - 1;
    if (!pulled && !hitBall(R, f.X, f.Y, f.z, FRUIT_R)) continue;
    const val = f.val || 1;
    R.got[i] = 1; R.fruits += val; R.pts += 10 * val * R.mult;
    const key = f.sub ? f.g + ':' + f.sub : f.g, n = (R.rowGot[key] = (R.rowGot[key] || 0) + 1);
    const tot = f.gs;
    ev.push({ k: 'fruit', id: i, n, row: f.g, last: n === tot, magnet: pulled, val, jar: !!f.jar });
    if (n === tot) {
      // a row: every fruit of the chunk (in a fork, of the chosen path); 3 rows in a row = ×2, 6 = ×3 (§3.14 3)
      R.rowDone[f.g] = 1; R.streak++;
      const m = R.streak >= 6 ? 3 : R.streak >= 3 ? 2 : 1;
      if (tot >= 3) ev.push({ k: 'row', row: f.g, n, streak: R.streak });
      if (m !== R.mult) { R.mult = m; ev.push({ k: 'mult', m }); }
    }
  }
  // a chunk with fruits passed without a whole row breaks the streak
  const CH = C.chunks;
  while (R.pc < CH.length && CH[R.pc].end < d - 1) {
    const g = R.pc++;
    // review r1: a planned combo passed whole without a stumble → "combo!" (the view pops it)
    if ((CH[g].id === 'CB1' || CH[g].id === 'CB2') && R.cleanFrom <= CH[g].c && !R.over) ev.push({ k: 'combo', id: CH[g].id, ch: g });
    if (CH[g].nf > 0 && !R.rowDone[g] && R.streak > 0) { if (R.mult > 1) ev.push({ k: 'mult', m: 1, was: R.mult }); R.streak = 0; R.mult = 1; }
  }
  while (R.pi < C.items.length && C.items[R.pi].z < d - 3) R.pi++;
  for (let i = R.pi; i < C.items.length; i++) {
    const it = C.items[i]; if (it.z > d + 2) break;
    if (R.igot[i] || !hitBall(R, it.X, it.Y, it.z, ITEM_R)) continue;
    R.igot[i] = 1;
    if (it.kind === 'shield') R.shield = true;
    else if (it.kind === 'shoes') { R.shoesTo = d + ITEM_M; R.shoesAt = d; }
    else if (it.kind === 'magnet') { R.magnetTo = d + ITEM_M; R.magnetAt = d; }
    ev.push({ k: 'item', kind: it.kind, id: i });
  }
}
// ── copies, the hash, the result
/** a deep copy for the bot's look-ahead (the fixed course is shared read-only; an endless course is copied) */
export function cloneRun(R) {
  const C = R.endless ? { ...R.course, chunks: R.course.chunks.slice(), obs: R.course.obs.slice(), fruits: R.course.fruits.slice(), items: R.course.items.slice(), marks: R.course.marks.slice() } : R.course;
  return { ...R, course: C, bst: R.bst ? { ...R.bst } : null, got: R.got.slice(), igot: R.igot.slice(), fl: R.fl.slice(), tt: R.tt.slice(), rowGot: { ...R.rowGot }, rowDone: { ...R.rowDone }, log: R.log.slice() };
}
const r6 = (x) => (Number.isFinite(x) ? Math.round(x * 1e6) / 1e6 : String(x));
/** the state's hash (numbers rounded to 1e-6, §0.3) */
export function hashRun(R) {
  const parts = [R.step, r6(R.simT), r6(R.d), r6(R.X), R.lane, R.from, R.back ? 1 : 0, R.buf || '-', r6(R.Y), r6(R.vy), R.air ? 1 : 0, r6(R.roll), R.rollNext ? 1 : 0, R.early ? 1 : 0, r6(R.coyote),
    R.fruits, R.streak, R.mult, R.pts, R.shield ? 1 : 0, r6(R.shoesTo), r6(R.magnetTo), r6(R.stumbleUntil), R.stumbles, R.slow, r6(R.cleanBest), R.over || '-', R.failKind || '-',
    Array.from(R.got.subarray(0, R.course.fruits.length)).join(''), Array.from(R.fl.subarray(0, R.course.obs.length)).join('')];
  const s = parts.join('|');
  let h = 0x811C9DC5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0') + ':' + s.length;
}
/** replay a log of { step, act } (and { step, resume }) from a fresh run, until the end or maxSteps */
export function replay(def, log, maxSteps = 200000) {
  const R = makeRun(def); let i = 0;
  while (!R.over && R.step < maxSteps) {
    while (i < log.length && log[i].step <= R.step) { const e = log[i++]; if (e.act) act(R, e.act); else if (e.resume) resume(R); }
    stepRun(R);
  }
  return R;
}

/** the endless bars: ok 60%, good 100%, perfect 130% of the day's target (as in גזית) */
export const endlessBars = (target) => ({ ok: Math.ceil(target * 0.6 - 1e-9), good: target, perfect: Math.ceil(target * 1.3 - 1e-9) });
/** the grade (§3.3): reached the gate = ok; with ≥ G fruits = good; with ≥ P = perfect; a crash = fail. Endless: by the metres. */
export function gradeOf(R, target) {
  if (R.endless) {
    const m = Math.floor(R.d), b = endlessBars(target || 1000);
    return m >= b.perfect ? 'perfect' : m >= b.good ? 'good' : m >= b.ok ? 'ok' : 'fail';
  }
  if (R.over !== 'win') return 'fail';
  const { G, P } = R.def;
  return R.fruits >= P ? 'perfect' : R.fruits >= G ? 'good' : 'ok';
}
/** the inner score for the personal best (§3.3): fruits × 10 + the longest stretch without a stumble; endless: the metres */
export function scoreOf(R) {
  if (R.endless) return Math.floor(R.d);
  // fruits × 10 (× the row multiplier when they were picked, §3.14 3; a lost fruit takes its plain 10) + the longest clean stretch
  const clean = Math.max(R.cleanBest, R.d - R.cleanFrom);
  return Math.max(0, R.pts) + Math.floor(clean);
}
export function statsOf(R) {
  return { fruits: R.fruits, F_total: R.course.F_total, F_max: R.course.F_max, mult: R.mult, streak: R.streak, pts: R.pts, G: R.def.G, P: R.def.P, metres: Math.floor(R.d), len: Number.isFinite(R.course.len) ? R.course.len : null,
    stumbles: R.stumbles, lost: R.lost, steps: R.step, inputs: R.log.filter((e) => e.act).length, fail: R.failKind, chunks: R.course.chunks.length };
}

// ── the swipe (§3.2): 28 px from the anchor fires at once by the dominant axis; the anchor moves; the same way again needs 56 px
export const SWIPE = 28, SWIPE_SAME = 56, DOMINANT = 1.2;
/** a tracker of touches (CSS px) → actions. down(id, x, y); move(id, x, y) → [acts]; up(id) */
export function swipeTracker() {
  const T = new Map();
  return {
    down(id, x, y) { T.set(id, { ax: x, ay: y, last: null }); },
    move(id, x, y) {
      const t = T.get(id); if (!t) return [];
      const out = [];
      for (let guard = 0; guard < 4; guard++) {
        const dx = x - t.ax, dy = y - t.ay, ad = Math.abs(dx), aa = Math.abs(dy);
        let dir = null;
        if (ad > DOMINANT * aa) dir = dx < 0 ? 'L' : 'R';
        else if (aa > DOMINANT * ad) dir = dy < 0 ? 'U' : 'D';
        if (!dir) break;
        const need = dir === t.last ? SWIPE_SAME : SWIPE;
        if (Math.hypot(dx, dy) < need) break;
        out.push(dir); t.last = dir; t.ax = x; t.ay = y;
      }
      return out;
    },
    up(id) { T.delete(id); },
    clear() { T.clear(); },
  };
}
