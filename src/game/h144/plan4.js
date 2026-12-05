/* ── build 144 ── h144/plan4.js — the NEW stage 4 "שערי העזרה" as the director's model (docs/specs/shlav-04-he.md nusach 7 §1, §2, §6).
 * Pure. THE UNIT is a gate: every visit works on both leaves of one gate. Six gates (Middot 1:4; Josephus War 5.202: two leaves each),
 * in each the order is fixed: build (כנף נבנית) → hang (כנף נתלית ושטה) → lock (הבריח והמפתח). The level-C problems belong to PLACES
 * (§0): the upper storey's floor of שער הניצוץ (kanaf3), the wicket of Beit HaMoked (tliya3), its lock with the keys' slab (bariach3).
 * LEVELS (§2): in each minigame the first three regular visits are level A, the last three level B (a player with three 3-star visits goes
 * up by the game's rule, everyone else after the third anyway: the places are final). A level-C place opens after one level-B visit of
 * that minigame (and, for the wicket, after that minigame's regular visit at Beit HaMoked). All 21 places → the ending "הגיע זמן הנעילה".
 * THE PLAN for the director: works = kind + level (kanaf1 … bariach3, neila). open() gives each minigame's next regular visit at the
 * free gate nearest the kohen, and its level-C place when open. Nothing random here except the events' draw, from the save's own seed.
 * The save (G.h144): { v, seed, intro, cur, where, visits {kind: n}, wins, gates {key: Gate}, c3 {kind: 0|1}, res, done, evN, evLast,
 *   evQuiet, neila, units }. Gate: { built, leaves: [Leaf, Leaf], hung, lock, key, band, wicket, slab } (what the world draws). */
import { BOOK } from '../world/grid.js';

export const KINDS = Object.freeze(['kanaf', 'tliya', 'bariach']);
export const PLAN = Object.freeze([
  ...KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))),
  { k: 'neila', id: 'neila', lv: 1, work: 'neila' },
].map((m, i) => Object.freeze({ ...m, n: i })));
export const TITLES = Object.freeze({ kanaf: 'הכנף נבנית', tliya: 'הכנף נתלית ושטה', bariach: 'הבריח והמפתח', neila: 'הגיע זמן הנעילה' });
export const ICONS = Object.freeze({ kanaf: '🪚', tliya: '🚪', bariach: '🔑', neila: '🗝' });
/** the six gates (BOOK.s04.gates): key, name, x, the side (N|S), the inward sign s (+1 north: into the court is +z) */
export const GATES = Object.freeze(BOOK.s04.gates.map(([key, name, c, zf]) => Object.freeze({ key, name, c, side: zf < 0 ? 'N' : 'S', s: zf < 0 ? 1 : -1 })));
export const GATE = Object.freeze(Object.fromEntries(GATES.map((g) => [g.key, g])));
/** the order a gate is taken in when two are equally near (the opening flies through שער הקרבן) */
export const ORDER = Object.freeze(['korban', 'nitzotz', 'moked', 'mayim', 'bechorot', 'delek']);
export const C3 = Object.freeze({ kanaf: 'nitzotz', tliya: 'moked', bariach: 'moked' });   // the level-C problem's gate
export const PLACES = 22;   // 7 + 7 + 7 + the ending (§2)

function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const freshGate = () => ({ built: 0, leaves: [null, null], hung: 0, hang: [null, null], lock: 0, key: null, band: null, wicket: 0, slab: 0, floor: 0 });
export function freshH144(seed = 1) {
  return { v: 1, seed: seed >>> 0 || 1, intro: 0, cur: null, where: null, visits: { kanaf: 0, tliya: 0, bariach: 0 }, wins: { kanaf: 0, tliya: 0, bariach: 0 },
    up: { kanaf: 0, tliya: 0, bariach: 0 }, gates: Object.fromEntries(GATES.map((g) => [g.key, freshGate()])), c3: { kanaf: 0, tliya: 0, bariach: 0 },
    res: {}, done: [], plays: {}, evN: 0, evLast: 0, evQuiet: 0, neila: 0, units: [], best: 0, flaws: [], last: null };
}

export function createH144(save) {
  const st = save && save.v === 1 ? save : freshH144((Date.now() / 1000) | 0);
  const F = freshH144(st.seed); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const g of GATES) if (!st.gates[g.key]) st.gates[g.key] = freshGate();
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const Gt = (k) => st.gates[k];
  let heroAt = null;   // (the kohen's place, set by the pack each beat: the nearest free gate is his)
  const M = {
    st,
    get plan() { return PLAN; },
    hero(p) { heroAt = p && Number.isFinite(p.x) ? { x: p.x, z: p.z } : heroAt; },
    isDone: (id) => st.done.includes(id),
    levelOf: (m) => (m && m.lv) | 0 || 1,
    gate: (k) => Gt(k),
    /** a minigame's level for its next regular visit (§2): A for the first three, B after (or after three 3-star visits) */
    lvOf(k) { return st.visits[k] >= 3 || st.up[k] ? 2 : 1; },
    /** the gates where a minigame has work now (its own step in the gate's fixed order) */
    free(k) {
      return GATES.filter((g) => { const x = Gt(g.key); if (k === 'kanaf') return !x.built; if (k === 'tliya') return x.built && !x.hung; if (k === 'bariach') return x.hung && !x.lock; return false; }).map((g) => g.key);
    },
    /** the level-C place of a minigame: open? (§6 the unlocks table) */
    c3Open(k) {
      if (st.c3[k]) return false;
      if (st.visits[k] < 4) return false;   // (one level-B visit at least: the 4th regular visit is the first at level B)
      if (k === 'kanaf') return !!Gt('nitzotz').built;   // (stage 2's lintel and the storey's three stones stand: the old wall's top)
      if (k === 'tliya') return !!Gt('moked').hung;
      if (k === 'bariach') return !!Gt('moked').lock;
      return false;
    },
    /** the gate a minigame's next regular visit goes to: the free gate nearest the kohen (the compass points, it does not force) */
    gateFor(k) {
      const L = M.free(k); if (!L.length) return null;
      if (!heroAt) return ORDER.find((q) => L.includes(q)) || L[0];
      let best = null, bd = 1e9;
      for (const key of ORDER) { if (!L.includes(key)) continue; const g = GATE[key], d = Math.hypot(heroAt.x - g.c, heroAt.z - (g.side === 'N' ? -64 : 64)); if (d < bd - 0.5) { bd = d; best = key; } }
      return best;
    },
    /** where a work would go now: { gate, c3 } or null */
    stationOf(k, lv) {
      if (k === 'neila') return M.neilaOpen() ? { gate: 'moked', neila: true } : null;
      if (lv === 3) return M.c3Open(k) ? { gate: C3[k], c3: true } : null;
      const g = M.gateFor(k); return g ? { gate: g, c3: false } : null;
    },
    mission() { return st.cur ? byId(st.cur) : null; },
    visitOf(k) { return byId(k + M.lvOf(k)); },
    canDo(m) {
      if (!m) return false;
      if (m.k === 'neila') return M.neilaOpen();
      if (m.lv === 3) return M.c3Open(m.k);
      return m.lv === M.lvOf(m.k) && !!M.gateFor(m.k);
    },
    open() {
      if (st.neila) return [];
      const L = [];
      for (const k of KINDS) { const v = M.visitOf(k); if (M.canDo(v)) L.push(v); if (M.c3Open(k)) L.push(byId(k + 3)); }
      if (M.neilaOpen()) L.push(byId('neila'));
      return L;
    },
    next() { return M.open()[0] || null; },
    pick(id) {
      const m = id ? byId(id) : null; st.cur = m && (M.canDo(m) || st.link) ? m.id : null;
      if (st.cur) st.where = M.stationOf(m.k, m.lv) || st.where;
      return M.mission();
    },
    /** the places done (of 22): every gate's three steps (18), the three level-C places, the ending */
    placesDone() { let n = 0; for (const g of GATES) { const x = Gt(g.key); n += (x.built ? 1 : 0) + (x.hung ? 1 : 0) + (x.lock ? 1 : 0); } return n + st.c3.kanaf + st.c3.tliya + st.c3.bariach + (st.neila ? 1 : 0); },
    neilaOpen() { return !st.neila && M.placesDone() >= 21; },
    finished() { return !!st.neila; },
    count() { return [M.placesDone(), PLACES]; },
    progress() { return M.placesDone() / PLACES; },
    /** the visit number of a minigame's regular visit (1–6): the tilt table goes by it (§3.2), not by the gate */
    visitNo(k) { return Math.min(6, st.visits[k] + 1); },
    /** a finished visit: what it built goes into the gate (only a finished act builds; damage never erases what stands, §0) */
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      const where = st.where || M.stationOf(m.k, m.lv) || {}, gk = where.gate, x = gk ? Gt(gk) : null, stars = Math.max(0, Math.min(3, res.stars | 0)), out = res.out || {};
      const rec = { stars, pts: res.pts | 0, q: +(res.q || 0), gate: gk || null };
      if (!st.res[m.id] || stars > st.res[m.id].stars) st.res[m.id] = rec;
      st.plays[m.id] = (st.plays[m.id] | 0) + 1; if (!st.done.includes(m.id)) st.done.push(m.id);
      let up = false;
      if (m.k === 'neila') { st.neila = 1; }
      else if (m.lv === 3) { st.c3[m.k] = 1; if (m.k === 'kanaf' && x) x.floor = 1; if (m.k === 'tliya' && x) x.wicket = out.wicket || 1; if (m.k === 'bariach' && x) x.slab = 1; }
      else if (x) {
        if (m.k === 'kanaf') { x.built = 1; x.leaves = out.leaves || [{}, {}]; }
        if (m.k === 'tliya') { x.hung = 1; x.hang = out.hang || [{ L: [0, 0] }, { L: [0, 0] }]; x.band = out.band != null ? out.band : null; }
        if (m.k === 'bariach') { x.lock = 1; x.key = out.key || null; x.box = out.box || 0; }
        st.visits[m.k]++;
        if (stars >= 3) { st.wins[m.k]++; if (st.wins[m.k] >= 3 && !st.up[m.k]) { st.up[m.k] = 1; up = st.visits[m.k] < 3; } }
        if (st.visits[m.k] === 3) up = true;
      }
      st.last = { id: m.id, gate: gk, stars, up, k: m.k, c3: m.lv === 3 };
      st.cur = null; st.where = null;
      return { up };
    },
    /** a gate complete (built, hung, locked): its moment, once */
    gateDone(gk) { const x = Gt(gk); return !!(x && x.built && x.hung && x.lock); },
    unitDue() { const g = GATES.find((q) => M.gateDone(q.key) && !st.units.includes(q.key)); return g ? g.key : null; },
    markUnit(k) { if (!st.units.includes(k)) st.units.push(k); },
    /** §3.4 the end-of-visit event: from the 3rd visit of the stage, after a finished visit, one in three; never twice running; the 5th
     *  visit after four quiet ones brings one. → 'rain' | 'boss' | null (the two that are possible now, drawn from the save's seed) */
    eventDue() {
      const n = st.visits.kanaf + st.visits.tliya + st.visits.bariach + st.c3.kanaf + st.c3.tliya + st.c3.bariach;
      if (n < 3 || st.neila) return null;
      if (st.evLast === n) return null;
      const R = rng(st.seed * 7919 + n * 104729);
      const prevWasEvent = st.evLast === n - 1;
      const force = st.evQuiet >= 4;
      const hit = !prevWasEvent && (force || R() < 1 / 3);
      if (!hit) { st.evQuiet = (st.evQuiet | 0) + 1; st.evLast = st.evLast | 0; return null; }
      const can = [];
      if (GATES.some((g) => Gt(g.key).hung)) can.push('rain');
      if (GATES.some((g) => Gt(g.key).hung)) can.push('boss');
      if (!can.length) { st.evQuiet = (st.evQuiet | 0) + 1; return null; }
      st.evQuiet = 0; st.evLast = n; st.evN = (st.evN | 0) + 1;
      return can[Math.floor(R() * can.length) % can.length];
    },
    /** the hung gate an event picks (the last hung one; the rain prefers a gate whose band was uneven) */
    eventGate(kind) {
      const hung = GATES.filter((g) => Gt(g.key).hung && !Gt(g.key).evDone);
      if (!hung.length) return null;
      if (kind === 'rain') { const bad = hung.find((g) => { const b = Gt(g.key).band; return b != null && Math.abs(b) > 2; }); if (bad) return bad.key; }
      return hung[hung.length - 1].key;
    },
    /** the links: a work's own page opens it at its level with the gates set up so it has where to work */
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1;
      const fill = (k, n) => { for (const key of ORDER) { if (n <= 0) break; const x = Gt(key); if (k === 'kanaf' && !x.built) { x.built = 1; x.leaves = [{}, {}]; n--; } else if (k === 'tliya' && x.built && !x.hung) { x.hung = 1; x.hang = [{ L: [0, 0] }, { L: [0, 0] }]; n--; } else if (k === 'bariach' && x.hung && !x.lock) { x.lock = 1; n--; } } };
      if (off.k === 'neila') { fill('kanaf', 6); fill('tliya', 6); fill('bariach', 6); for (const k of KINDS) { st.visits[k] = 6; st.c3[k] = 1; } Gt('nitzotz').floor = 1; Gt('moked').wicket = 1; Gt('moked').slab = 1; }
      else if (off.lv === 3) {
        for (const k of KINDS) st.visits[k] = Math.max(st.visits[k], 4);
        fill('kanaf', 4); if (off.k !== 'kanaf') { fill('tliya', 4); Gt('moked').built = 1; Gt('moked').hung = 1; }
        if (off.k === 'bariach') { fill('bariach', 4); Gt('moked').lock = 1; }
        if (off.k === 'kanaf') Gt('nitzotz').built = 1;
      } else {
        const n = off.lv === 2 ? 3 : 0;
        st.visits[off.k] = Math.max(st.visits[off.k], n);
        if (off.k === 'kanaf') fill('kanaf', n);
        if (off.k === 'tliya') { fill('kanaf', n + 1); fill('tliya', n); }
        if (off.k === 'bariach') { fill('kanaf', n + 1); fill('tliya', n + 1); fill('bariach', n); }
      }
      st.cur = off.id; st.where = M.stationOf(off.k, off.lv);
      return M.mission();
    },
    streak(n) { if (n > st.best) st.best = n; return st.best; },
    flaw(f, o = {}) { st.flaws.push({ f, at: o.at || null, gate: (st.where && st.where.gate) || null }); if (st.flaws.length > 60) st.flaws.splice(0, st.flaws.length - 60); return 0; },
  };
  return M;
}
