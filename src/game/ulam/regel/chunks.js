/* ── u148 ── regel/chunks.js — the fixed pieces of the road of "עולה הרגל" (spec gal-3 §3.5, §3.12 ח–ט) and the deterministic
 * builder that strings them into a course. No DOM.
 *   CHUNKS: the table of §3.5 (id, length, fruits, item?) in its order.
 *   placeChunk(id, k, k1, k2, c, ctx) → { obs, fruits, items, end }: the pieces of one chunk at absolute z (c = its start).
 *     k = the builder's lane, k1 = k', k2 = k''; ctx = { v (the speed at c), u (the moving carts' speed), double (level 24) }.
 *   buildCourse(def) → the whole course of a fixed level; makeBuilder(def) → the endless builder (state: the cursor and the
 *     chunk counter only; every chunk draws from its own mulberry32 stream, so a clone of the run clones the builder for free).
 * Lanes 0, 1, 2 are X = −2, 0, +2 (0 = the left one on the screen). z is metres from the start line, along the road.
 * Every obstacle's collision box is 0.15 m smaller than its drawing on each side in X and z (§3.4; §3.12 ד: 1.8 → 1.5, the
 * sheep 1.6 → 1.3); the heights are the table's (so a roof is at 2.0 exactly and a sheep is 0.9 high, as §3.12 ב says). */
import { rng } from '../gazit/model.js';

export const laneX = (i) => (i - 1) * 2;
export const SHRINK = 0.15;
export const DRAW_W = 1.8, SHEEP_W = 1.6;
export const RAMP_LEN = 4, ROOF = 2.0, MOVER_LEN = 12;
export const SHEEP = { z: 14, depth: 1.4, trig: 30, v: 2.5, run: 6.5, h: 0.9 };
export const OPEN = 30, END_EMPTY = 40, ITEM_EVERY = 300;

/** the table of §3.5, in its order (the order the "shorter chunk" rule walks) */
export const CHUNKS = [
  { id: 'F', len: 16, fruits: 6 },
  { id: 'J1', len: 14, fruits: 3 },
  { id: 'J3', len: 14, fruits: 3 },
  { id: 'R1', len: 14, fruits: 3 },
  { id: 'R3', len: 14, fruits: 3 },
  { id: 'W2', len: 22, fruits: 6 },
  { id: 'C1', len: 30, fruits: 8 },
  { id: 'CR', len: 46, fruits: 12 },
  { id: 'M1', len: 30, fruits: 4 },
  { id: 'JR', len: 20, fruits: 3 },
  { id: 'ZZ', len: 36, fruits: 9 },
  { id: 'SH', len: 25, fruits: 4 },
  { id: 'PS', len: 40, fruits: 10, item: true },
  { id: 'PM', len: 30, fruits: 12, item: true },
  { id: 'PG', len: 10, fruits: 0, item: true },
  // §3.14: the fork (fruits = the challenging path: 10 + the jar worth 3) and the planned combos
  { id: 'FK', len: 40, fruits: 13 },
  { id: 'CB1', len: 50, fruits: 5 },
  { id: 'CB2', len: 40, fruits: 5 },
];
export const CHUNK = Object.fromEntries(CHUNKS.map((c) => [c.id, c]));
export const ALL_IDS = CHUNKS.map((c) => c.id);
export const ITEM_IDS = new Set(['PS', 'PM', 'PG']);
export const COMBO_IDS = new Set(['CB1', 'CB2']);
export const JAR = 3;   // the gold jar at the end of the fork's challenging path counts as 3 fruits (§3.14 1)

/** the z where a moving cart's front starts (§3.12 ז): it meets a runner arriving at speed v around z rel `meet` */
export const moverFront = (c, meet, u, v) => c + meet * (1 + u / v);

// ── the pieces
function box(t, lane, z0, z1, y0, y1, extra) {
  const X = laneX(lane);
  return { t, lane, X, z0, z1, y0, y1, hw: (DRAW_W / 2) - SHRINK, cz0: z0 + SHRINK, cz1: z1 - SHRINK, ...extra };
}
const low = (lane, z) => box('low', lane, z - 0.25, z + 0.25, 0, 0.9);
const high = (lane, z) => box('high', lane, z - 0.2, z + 0.2, 1.0, 2.6);
const cart = (lane, z0, z1) => box('cart', lane, z0, z1, 0, ROOF);
const ramp = (lane, z0) => ({ t: 'ramp', lane, X: laneX(lane), z0, z1: z0 + RAMP_LEN, y0: 0, y1: ROOF });
function mover(lane, front, u, trig) {
  return { t: 'mover', lane, X: laneX(lane), z0: front, z1: front + MOVER_LEN, y0: 0, y1: ROOF, hw: (DRAW_W / 2) - SHRINK, u, trig };
}
function sheep(lane, z, stand = false) {
  const X0 = laneX(lane), dir = X0 < 0 ? 1 : X0 > 0 ? -1 : 1;
  // stand: CB1's sheep grazes in its lane (it is jumped over, §3.14 2); every other sheep crosses (§3.13 2)
  return { t: 'sheep', lane, X: X0, X0, dir, z0: z - SHEEP.depth / 2, z1: z + SHEEP.depth / 2, y0: 0, y1: SHEEP.h, hw: SHEEP_W / 2 - SHRINK,
    cz0: z - SHEEP.depth / 2 + SHRINK, cz1: z + SHEEP.depth / 2 - SHRINK, trig: stand ? Infinity : z - SHEEP.trig, stand };
}
const fruit = (lane, z, Y, o) => ({ lane, X: laneX(lane), z, Y, val: 1, sub: 0, ...o });
const item = (kind, lane, z) => ({ kind, lane, X: laneX(lane), z, Y: 0.8 });
/** the pieces, for the tests and the hall card (absolute z) */
export const PIECE = { low, high, cart, ramp, mover, sheep, fruit, item };
/** a hand-made course (tests): pieces → a course like buildCourse's (sorted, with ids; every fruit its own row) */
export function labCourse({ obs = [], fruits = [], items = [], marks = [], len = 200 } = {}) {
  const o = obs.map((x) => ({ ...x, ch: 0 })).sort((a, b) => a.z0 - b.z0), f = fruits.map((x) => ({ ...x, g: 0 })).sort((a, b) => a.z - b.z);
  const it = items.map((x) => ({ ...x, ch: 0 })).sort((a, b) => a.z - b.z);
  o.forEach((x, i) => { x.id = i; }); f.forEach((x, i) => { x.id = i; x.gs = f.length; }); it.forEach((x, i) => { x.id = i; });
  return { len, chunks: [{ id: 'lab', c: 0, k: 1, end: len, nf: f.length }], obs: o, fruits: f, items: it, marks, ...fruitTotals(f, [{}]) };
}

/** one chunk at absolute z c. Returns its obstacles, fruits (each with its row g), items, and `end` (the z its pieces reach) */
export function placeChunk(id, k, k1, k2, c, ctx = {}) {
  const v = ctx.v || 10, u = ctx.u || 0, obs = [], fr = [], items = [], marks = [];
  const F = (lane, z, Y, o) => fr.push(fruit(lane, c + z, Y, o));
  const arc = (lane, z0, o) => { F(lane, z0 - 0.15 * v, 1.8, o); F(lane, z0, 2.15, o); F(lane, z0 + 0.15 * v, 1.8, o); };
  switch (id) {
    case 'F': for (let i = 0; i < 6; i++) F(k, 2 + 2.4 * i, 0.8); break;
    case 'J1': obs.push(low(k, c + 7)); arc(k, 7); break;
    case 'J3': for (const l of [0, 1, 2]) obs.push(low(l, c + 7)); arc(k, 7); break;
    case 'R1': obs.push(high(k, c + 7)); for (const z of [6.2, 7.0, 7.8]) F(k, z, 0.4); break;
    case 'R3': for (const l of [0, 1, 2]) obs.push(high(l, c + 7)); for (const z of [6.2, 7.0, 7.8]) F(k, z, 0.4); break;
    case 'W2': obs.push(cart(k1, c + 4, c + 18), cart(k2, c + 4, c + 18)); for (let i = 0; i < 6; i++) F(k, 4 + 2.4 * i, 0.8); break;
    case 'C1':
      obs.push(ramp(k, c + 4), cart(k, c + 8, c + 24), cart(k1, c + 8, c + 24));
      for (let i = 0; i < 8; i++) F(k, 9 + 2 * i, 2.8);
      break;
    case 'CR':
      obs.push(ramp(k, c + 2));
      for (const z0 of [6, 20, 34]) { obs.push(cart(k, c + z0, c + z0 + 12)); for (const dz of [2, 4.5, 7, 9.5]) F(k, z0 + dz, 2.8); }
      break;
    case 'M1': {
      obs.push(mover(k, moverFront(c, 22, u, v), u, c));
      let fl = k1;
      if (ctx.double) { obs.push(mover(k1, moverFront(c, 34, u, v), u, c)); fl = k2; }
      for (const z of [8, 13, 18, 23]) F(fl, z, 0.8);
      break;
    }
    case 'JR':
      obs.push(low(k, c + 6), high(k, c + 12), cart(k1, c + 2, c + 18), cart(k2, c + 2, c + 18));
      F(k, 6, 2.15); F(k, 11.6, 0.4); F(k, 12.4, 0.4);
      break;
    case 'ZZ': {
      const free = [k, k1, k];
      for (let s = 0; s < 3; s++) {
        const z0 = 13 * s;
        for (const l of [0, 1, 2]) if (l !== free[s]) obs.push(cart(l, c + z0, c + z0 + 10));
        for (const dz of [2, 5, 8]) F(free[s], z0 + dz, 0.8);
      }
      break;
    }
    case 'SH': {
      obs.push(sheep(k, c + SHEEP.z));
      const z = SHEEP.z;
      F(1, z - 0.15 * v, 1.8); F(1, z - 0.05 * v, 2.1); F(1, z + 0.05 * v, 2.1); F(1, z + 0.15 * v, 1.8);
      break;
    }
    case 'PS':
      for (const l of [0, 1, 2]) items.push(item('shoes', l, c + 2));
      obs.push(cart(k, c + 16, c + 36), cart(k1, c + 16, c + 36));
      for (let i = 0; i < 10; i++) F(k, 17 + 1.8 * i, 2.8);   // §3.13 ג: 17 … 33.2
      // the gold strip: where a jump with the shoes lands on the roof (0.216·v … 0.617·v before the front, §3.5)
      marks.push({ t: 'gold', lanes: [k, k1], z0: c + 16 - 0.617 * v, z1: c + 16 - 0.216 * v });
      break;
    case 'PM':
      items.push(item('magnet', k, c + 2));
      for (const l of [0, 1, 2]) for (const z of [8, 13, 18, 23]) F(l, z, 0.8);
      break;
    case 'PG': items.push(item('shield', k, c + 5)); break;
    case 'FK':
      // §3.14 1: the safe path in k (a low fence at z 20, 3 fruits over it: row 1); the challenging one in k' → k'' on the roofs
      // (a ramp in k' at z 4, roofs k' 8–20 and k'' 22–36, 10 fruits and the gold jar: row 2). Our addition: a second ramp in
      // k'' at z 18–22, so a child who steps across the gap without a jump is lifted onto the roof, not thrown at its front
      // ("falling off the challenging roof = landing in k'' with no penalty").
      obs.push(low(k, c + 20));
      arc(k, 20, { sub: 1 });
      obs.push(ramp(k1, c + 4), cart(k1, c + 8, c + 20), ramp(k2, c + 18), cart(k2, c + 22, c + 36));
      for (const z of [9.5, 12, 14.5, 17]) F(k1, z, 2.8, { sub: 2 });
      for (const z of [23.5, 25.5, 27.5, 29.5, 31.5, 33.5]) F(k2, z, 2.8, { sub: 2 });
      F(k2, 35.2, 2.8, { sub: 2, val: JAR, jar: true });
      marks.push({ t: 'fork', z: c - 40, at: c, safe: k, hard: k1, hard2: k2 });   // the sign stands 40 m before the fork (§3.14 1)
      break;
    case 'CB1':
      // §3.14 2, 4: a grazing sheep in k at z 6 (jump), carts in k and k' at z 30–46 (move to k'' between 18 and 30), a high
      // branch in k'' at z 44 (roll); 5 fruits on the line
      obs.push(sheep(k, c + 6, true), cart(k, c + 30, c + 46), cart(k1, c + 30, c + 46), high(k2, c + 44));
      F(k, 6, 2.15); F(k2, 22, 0.8); F(k2, 27, 0.8); F(k2, 36, 0.8); F(k2, 44, 0.4);
      break;
    case 'CB2':
      // §3.14 2, 4: a ramp in k at z 0–4, the roof to z 14, down into k' there, a high branch in k' at z 30 (roll); 5 fruits
      obs.push(ramp(k, c), cart(k, c + 4, c + 14), high(k1, c + 30));
      F(k, 6, 2.8); F(k, 9, 2.8); F(k, 12, 2.8); F(k1, 22, 0.8); F(k1, 30, 0.4);
      break;
    default: throw new Error('regel: no chunk ' + id);
  }
  let end = c + CHUNK[id].len;
  for (const o of obs) end = Math.max(end, o.z1);
  obs.sort((a, b) => a.z0 - b.z0); fr.sort((a, b) => a.z - b.z);
  // the row: every fruit of a chunk (§3.12 יא "+שורה!"); in FK, every fruit of the chosen path, the jar too (§3.14 4ב)
  for (const f of fr) f.gs = fr.filter((x) => x.sub === f.sub).reduce((a, x) => a + 1, 0);
  return { obs, fruits: fr, items, marks, end };
}

/** the speed at distance d (§3.4): v(d) = min(vmax, v0 + a·d/100) */
export const vAt = (def, d) => Math.min(def.vmax, def.v0 + (def.a * d) / 100);
/** the endless gap: 14 → 8 over the first 2,000 m (§3.7) */
export const endlessGap = (c) => 14 - 6 * Math.min(1, Math.max(0, c) / 2000);

/** the lanes of a draw: k, then k' and k'' (ZZ needs k' next to k; SH and FK need k on the edge; CB1 needs k'' next to k) */
function lanesOf(id, k, s) {
  if ((id === 'SH' || id === 'FK') && k === 1) k = s ? 2 : 0;
  let k1, k2;
  if (id === 'ZZ') { k1 = k === 1 ? (s ? 2 : 0) : 1; k2 = 3 - k - k1; }
  else if (id === 'FK') { k1 = 1; k2 = 2 - k; }   // the challenging path starts in the middle and ends on the far edge
  else if (id === 'CB1') { k2 = k === 1 ? (s ? 2 : 0) : 1; k1 = 3 - k - k2; }
  else { const o = [0, 1, 2].filter((x) => x !== k); k1 = o[s]; k2 = o[1 - s]; }
  return [k, k1, k2];
}
/** the fairness rules a draw must keep (§3.5: (c) no mover right after ZZ or JR; (d) an item at most once in 300 m).
 *  (a) holds by the cursor's step; (b) holds inside every chunk by its design (checked by the unit test). */
export function fair(id, st, vmax) {
  if (id === 'M1' && (st.prev === 'ZZ' || st.prev === 'JR')) return false;
  if (ITEM_IDS.has(id) && st.c - st.lastItem < ITEM_EVERY) return false;
  if (COMBO_IDS.has(id) && vmax != null && !comboFair(id, vmax)) return false;
  // our addition: no fork while a magnet may still be on (it would pull both paths' fruits, and the choice would be gone)
  if (id === 'FK' && st.c - (st.lastMag ?? -1e9) < 150 + CHUNK.PM.len) return false;
  return true;
}

/** the room between the required actions of a combo (§3.14 4א): from the end of one (landing, lane change done, roll done) to the
 *  start of the next at least max(9, 0.45·v) m. Returns the plan with the most room at speed v, or null if none keeps it.
 *  Windows in chunk z of the runner's centre (its front is 0.3 m ahead): plain physics of model.js (jump 9 / g 30, lane 0.16 s,
 *  roll 0.6 s). */
export const COMBO_GAP = (v) => Math.max(9, 0.45 * v);
export function comboPlan(id, v) {
  const S = COMBO_GAP(v), T_UP = 0.112, T_DN = 0.488, AIR = 0.6, LANE = 0.16, OUT = 0.06, ROLL = 0.6;
  if (id === 'CB1') {
    // the jump over the sheep (box 5.45–6.55): feet above 0.9 m while the runner (±0.3) is over it
    const j0 = 6.85 - T_DN * v, j1 = 5.15 - T_UP * v; if (j0 > j1) return null;
    const land = j0 + AIR * v;                                  // the earliest jump lands first
    const m0 = land + S, m1 = 30.15 - 0.3 - OUT * v;            // the move to k'' starts, and leaves k before the carts' front
    if (m0 > m1) return null;
    const mEnd = m0 + LANE * v;
    const r0 = Math.max(mEnd + S, 44.35 - ROLL * v), r1 = 43.65; // the roll covers the branch (box 43.95–44.05)
    if (r0 > r1) return null;
    return { jump: j0, land, move: m0, moveEnd: mEnd, roll: r0, gap: S };
  }
  if (id === 'CB2') {
    // down from the roof (it ends at 14) into k' there: the action ends when the lane change ends (the fall itself is no action
    // of the child); the roll starts at least S later, and the runner is on the ground by then (a 2 m fall takes 0.365 s)
    const m = 13.7 - OUT * v, mEnd = m + LANE * v, land = m + (OUT + Math.sqrt(2 * 2 / 30)) * v;
    const r0 = Math.max(mEnd + S, land, 30.35 - ROLL * v), r1 = 29.65;
    if (r0 > r1) return null;
    return { move: m, moveEnd: mEnd, land, roll: r0, gap: S };
  }
  return { gap: S };
}
export const comboFair = (id, v) => !!comboPlan(id, v);

/** the builder (§3.12 ח). def: { len (Infinity for endless), chunks, gap, seed, v0, vmax, a, u, double, endless }.
 *  st = { c, i, prev, lastItem, done } — the whole state. next(st) places one chunk (or ends) and returns it. */
export function makeBuilder(def) {
  const st = { c: OPEN, i: 0, prev: null, lastItem: -1e9, lastMag: -1e9, done: false, fk: 0 };
  const allowed = def.chunks && def.chunks.length ? def.chunks : ALL_IDS;
  const order = CHUNKS.map((c) => c.id).filter((id) => allowed.includes(id));
  const endless = !Number.isFinite(def.len);
  // a chunk fits when all its pieces (a moving cart may reach past the chunk's length) end 40 m before the gate
  const fits = (id) => endless || placeChunk(id, 0, 1, 2, st.c, { v: vAt(def, st.c), u: def.u || 0, double: !!def.double }).end + END_EMPTY <= def.len + 1e-9;
  function next(s = st) {
    if (s.done) return null;
    // every chunk draws from its own stream (seed, chunk number): the whole builder state is the cursor and the counter
    const R = rng((Math.imul((def.seed | 0) ^ 0x5BD1E995, 1) + Math.imul(s.i + 1, 0x9E3779B1)) >>> 0);
    let pick = null;
    // §3.14 1: at least def.fkMin forks in a level: the second chunk, and the first one past the middle of the road
    if (def.fkMin && s.fk < def.fkMin && s.i >= 1 && (s.fk === 0 || s.c >= OPEN + (def.len - OPEN) * (s.fk / def.fkMin)) && fits('FK') && fair('FK', s, def.vmax)) {
      const k = Math.floor(R() * 3), sb = R() < 0.5 ? 1 : 0;
      pick = { id: 'FK', lanes: lanesOf('FK', k, sb) };
    }
    // §3.13 א: a draw that breaks a fairness rule is drawn again, up to 20 times; then the shortest allowed chunk that keeps
    // the rules (a tie → the table's order); if none, the building ends and the rest of the road is empty
    for (let tries = 0; tries < 20 && !pick; tries++) {
      const id0 = allowed[Math.floor(R() * allowed.length)];
      const k = Math.floor(R() * 3), sb = R() < 0.5 ? 1 : 0;
      let id = id0;
      if (!fits(id)) {
        id = order.find((x) => CHUNK[x].len < CHUNK[id0].len && fits(x) && fair(x, s, def.vmax)) || null;
        if (!id) { s.done = true; return null; }
      } else if (!fair(id, s, def.vmax)) continue;
      pick = { id, lanes: lanesOf(id, k, sb) };
    }
    if (!pick) {
      const ok = order.filter((x) => fits(x) && fair(x, s, def.vmax));
      if (ok.length) {
        const id = ok.reduce((a, b) => (CHUNK[b].len < CHUNK[a].len ? b : a));
        const k = Math.floor(R() * 3), sb = R() < 0.5 ? 1 : 0;
        pick = { id, lanes: lanesOf(id, k, sb) };
      }
    }
    if (!pick) { s.done = true; return null; }
    const v = vAt(def, s.c);
    const gap = endless ? endlessGap(s.c) : def.gap;
    const out = placeChunk(pick.id, ...pick.lanes, s.c, { v, u: def.u || 0, double: !!def.double });
    out.id = pick.id; out.c = s.c; out.k = pick.lanes[0]; out.n = s.i;
    if (ITEM_IDS.has(pick.id)) s.lastItem = s.c;
    if (pick.id === 'FK') s.fk++;
    if (pick.id === 'PM') s.lastMag = s.c;
    s.prev = pick.id; s.i++;
    s.c = Math.max(s.c + CHUNK[pick.id].len, out.end) + Math.max(gap, 0.5 * v);
    return out;
  }
  return { st, next, def };
}

/** F_total = every fruit's worth on the road (the jar counts 3); F_max = what one run can carry (a fork gives one path:
 *  the richer one); F_safe = the most a run that takes every fork's safe path can carry (§3.14 1: perfect needs more) */
export function fruitTotals(fruits, chunks) {
  let F_total = 0, F_max = 0, F_safe = 0;
  const by = new Map();
  for (const f of fruits) { F_total += f.val || 1; const key = f.g + ':' + (f.sub || 0); by.set(key, (by.get(key) || 0) + (f.val || 1)); }
  chunks.forEach((ch, g) => {
    const a = by.get(g + ':0') || 0, s1 = by.get(g + ':1') || 0, s2 = by.get(g + ':2') || 0;
    F_max += a + Math.max(s1, s2); F_safe += a + s1;
  });
  return { F_total, F_max, F_safe, forks: chunks.filter((c) => c.id === 'FK').length };
}
/** the whole course of a fixed level: { len, chunks:[{id,c,k,end}], obs, fruits, items, marks, F_total } (sorted by z) */
export function buildCourse(def) {
  const b = makeBuilder(def), list = [], obs = [], fruits = [], items = [], marks = [];
  for (let ch; (ch = b.next());) {
    list.push({ id: ch.id, c: ch.c, k: ch.k, end: ch.end, nf: ch.fruits.length });
    const g = list.length - 1;
    for (const o of ch.obs) obs.push({ ...o, ch: g });
    for (const f of ch.fruits) fruits.push({ ...f, g });
    for (const it of ch.items) items.push({ ...it, ch: g });
    for (const m of ch.marks) marks.push({ ...m, ch: g });
  }
  obs.sort((a, b) => a.z0 - b.z0); fruits.sort((a, b) => a.z - b.z); items.sort((a, b) => a.z - b.z);
  obs.forEach((o, i) => { o.id = i; }); fruits.forEach((f, i) => { f.id = i; }); items.forEach((it, i) => { it.id = i; });
  return { len: def.len, chunks: list, obs, fruits, items, marks, ...fruitTotals(fruits, list) };
}
