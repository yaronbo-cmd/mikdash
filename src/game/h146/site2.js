/* ── build 146 ── h146/site2.js — the NEW stage 02 "חומת העזרה" as the director's model (docs/specs/shlav-02-he.md v5 §1, §2, §3.4, §6).
 * Pure: the save, the places and what is open where, the levels, the end-of-visit events, what every finished visit leaves in the world.
 * PLACES (§2, the BOOK's BOOK.s02.n146): eleven stretches (s1 … s11: the crane, then its bosses; s4, s6, s8 are the great stone's
 * stretches — the crane's level-C places), the two west corners (cNW, cSW: the bosses' level-C places, their two corner stones lowered
 * first), seven gates (g0 … g6: the lintel; g2 the sparks gate is the lintel's level-C place), the closing stone. 32 visits.
 * A LEVEL is the child's skill (each minigame remembers its own); a PLACE is a fixed address; a place's special problem is the place's.
 *  · level up: the whole game's rule (3 three-star completions: jobs.js) with the spec's floor and ceiling — at least three regular visits
 *    at A; at the latest after the 4th regular visit (the lintel: the 3rd) every child plays B. Regular places play A or B, never C.
 *  · a level-C place opens after one visit at B in that minigame and a regular place of its side: a great-stone stretch after a regular
 *    crane on its side; a corner after a bosses visit on each of its two sides; the sparks gate after the six regular lintels.
 *  · unlocks (§6): the opening → the crane at stretch 1 → (all regular cranes) · a crane → that stretch's bosses · a side's first crane →
 *    its gates' lintels · the 31 places → the closing stone.
 *  · improvement (§2): a crane place can be played again until its bosses are off (only what is better counts).
 *  · THE EVENTS (§3.4, ירון's decision: the two at random): from the 3rd visit, after every finished visit, one in three; never twice in a
 *    row; after four visits with none, the fifth brings one. "הלילה שופט" only where a crane is done and its bosses are still on (the
 *    joint least closed); "העולם מגיב" only after a bosses visit (the highest hump of finished work). Nothing else random (a seed in the
 *    save). Bonuses: a side complete 100, "dry" / "straight" 40, a fix 20 (once).
 * The save (G.h146): { v, cur, where, lv, wins, reg, atB, plays, res, crane, ziz, gate, corner, sgira, ev, rng, intro, done, flaws, units }. */
import { BOOK } from '../world/grid.js';
import { cut2 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── (the bosses to the masons, no event visits; #tnufa=0 = the old) ── /bitul ──

export const KINDS = Object.freeze(['menof', 'zizim', 'mashkof']);
export const PLAN = Object.freeze([
  ...KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv }))),
  { k: 'sgira', id: 'sgira', lv: 1 }, { k: 'layla', id: 'geshem', lv: 1 }, { k: 'memune', id: 'memune', lv: 1 },
].map((m, i) => Object.freeze({ ...m, n: i })));
export const TITLES = Object.freeze({ menof: 'מורידים את הענק', zizim: 'מסירים את זיזי ההרמה', mashkof: 'המשקוף נושא', sgira: 'אבן הסגירה', layla: 'הלילה שופט', memune: 'העולם מגיב' });
export const N2 = BOOK.s02.n146;
export const STRETCHES = Object.freeze(['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11']);
export const GIANT = Object.freeze(['s4', 's6', 's8']);
export const GATES = Object.freeze(['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']);
export const CORNERS = Object.freeze(['cNW', 'cSW']);
export const SIDE_OF = Object.freeze({ s1: 'N', s2: 'N', s3: 'W', s4: 'W', s5: 'S', s6: 'S', s7: 'S', s8: 'S', s9: 'S', s10: 'E', s11: 'E', g0: 'N', g1: 'N', g2: 'N', g3: 'S', g4: 'S', g5: 'S', g6: 'E', cNW: 'NW', cSW: 'SW', sgira: 'W' });
export const SIDES = Object.freeze({ N: ['s1', 's2', 'g0', 'g1', 'g2'], W: ['s3', 's4', 'sgira'], S: ['s5', 's6', 's7', 's8', 's9', 'g3', 'g4', 'g5'], E: ['s10', 's11', 'g6'] });
export const SIDE_NAME = Object.freeze({ N: 'הצפונית', W: 'המערבית', S: 'הדרומית', E: 'המזרחית' });
export const segOf = (place) => N2.seg.find((q) => q.place === place) || null;
export const placeName = (p) => { const q = segOf(p); return q ? q.label.split(':')[0] : p === 'sgira' ? 'אבן הסגירה' : p; };
const GATE_NAME = BOOK.s02.gates.map((g) => g[2]);
export const gateName = (g) => GATE_NAME[+String(g).slice(1)] || '';

export function freshH146() {
  return { v: 1, cur: null, where: null, lv: { menof: 1, zizim: 1, mashkof: 1 }, wins: { menof: 0, zizim: 0, mashkof: 0 }, reg: { menof: 0, zizim: 0, mashkof: 0 }, atB: { menof: 0, zizim: 0, mashkof: 0 },
    plays: {}, res: {}, crane: {}, ziz: {}, gate: {}, corner: {}, sgira: 0, ev: { n: 0, since: 0, last: 0, due: null }, rng: 146, intro: 0, done: [], flaws: [], units: [], visits: 0, best: 0, bonusDue: [], flip: 0 };
}
export function createH146(save) {
  const st = save && save.v === 1 ? save : freshH146();
  const F = freshH146(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  const rnd = () => { st.rng = (st.rng * 9301 + 49297) % 233280; return st.rng / 233280; };
  const craneDone = (s) => !!(st.crane[s] && st.crane[s].done);
  const zizDone = (p) => !!(st.ziz[p] && st.ziz[p].done);
  const gateDone = (g) => !!(st.gate[g] && st.gate[g].done);
  const placeDone = (p) => (p === 'sgira' ? !!st.sgira : p[0] === 'g' ? gateDone(p) : p[0] === 'c' ? zizDone(p) : craneDone(p) && zizDone(p));
  const sideCrane = (side) => STRETCHES.some((s) => SIDE_OF[s] === side && craneDone(s) && !GIANT.includes(s));
  const sideZiz = (side) => STRETCHES.some((s) => SIDE_OF[s] === side && zizDone(s));
  const mission = (k, lv, place) => ({ id: `${k}${k === 'sgira' || k === 'layla' || k === 'memune' ? '' : lv}@${place}`, base: k === 'sgira' || k === 'layla' || k === 'memune' ? k : k + lv, k, lv, place, n: PLAN.findIndex((m) => m.k === k && (m.lv === lv || m.lv === 1)) });
  const M = {
    st,
    get plan() { return PLAN; },
    isDone: (id) => st.done.includes(id),
    levelOf: (m) => (m && m.lv) | 0 || 1,
    craneDone, zizDone, gateDone, placeDone,
    /** the level a regular place plays now (A or B); level-C places always C */
    lvOf(k, place) { if (k === 'menof' && GIANT.includes(place)) return 3; if (k === 'zizim' && CORNERS.includes(place)) return 3; if (k === 'mashkof' && place === 'g2') return 3; return Math.min(2, st.lv[k] || 1); },
    /** every place open now, as missions */
    open() {
      const L = [];
      if (st.ev.due) { const e = st.ev.due; return [mission(e.k, 1, e.place)]; }
      if (!st.intro) return L;
      const c1 = craneDone('s1');
      for (const s of STRETCHES) {
        if (GIANT.includes(s)) { if (!craneDone(s) && st.atB.menof > 0 && sideCrane(SIDE_OF[s])) L.push(mission('menof', 3, s)); }
        else if (!craneDone(s) && (s === 's1' || c1)) L.push(mission('menof', M.lvOf('menof', s), s));
        if (craneDone(s) && !zizDone(s)) L.push(mission('zizim', M.lvOf('zizim', s), s));
      }
      for (const c of CORNERS) { const sides = c === 'cNW' ? ['N', 'W'] : ['S', 'W']; if (!zizDone(c) && st.atB.zizim > 0 && sides.every(sideZiz)) L.push(mission('zizim', 3, c)); }
      for (const g of GATES) {
        if (gateDone(g)) continue;
        if (g === 'g2') { if (GATES.filter((q) => q !== 'g2').every(gateDone)) L.push(mission('mashkof', 3, g)); continue; }
        if (sideCrane(SIDE_OF[g])) L.push(mission('mashkof', M.lvOf('mashkof', g), g));
      }
      // improvement (§2): a crane done, its bosses still on, a stone under 40 — offered only when no new crane place waits
      if (!L.some((m) => m.k === 'menof')) for (const s of STRETCHES) if (craneDone(s) && !zizDone(s) && (st.crane[s].stones || []).some((q) => q.pts < 40)) L.push({ ...mission('menof', M.lvOf('menof', s), s), again: true });
      if (M.allBuilt() && !st.sgira) L.push(mission('sgira', 3, 'sgira'));
      return L;
    },
    allBuilt() { return STRETCHES.every(placeDone) && CORNERS.every(zizDone) && GATES.every(gateDone); },
    next() { return M.open()[0] || null; },
    mission() { if (!st.cur) return null; const [b, place] = st.cur.split('@'); const k = b.replace(/\d+$/, ''), lv = +(b.match(/\d+$/) || [1])[0]; const m = mission(k, lv, place); return m; },
    pick(id) {
      if (!id) { st.cur = null; st.where = null; return null; }
      const [b, place] = String(id).split('@'); if (!place) { const o = M.open().find((m) => m.base === b || m.k === b); if (!o) { st.cur = null; return null; } return M.pick(o.id); }
      st.cur = id; st.where = { place, region: place, station: place, side: SIDE_OF[place] };
      return M.mission();
    },
    stationOf() { return st.where || null; },
    finished() { return !!st.sgira; },
    count() { let n = 0; for (const s of STRETCHES) n += (craneDone(s) ? 1 : 0) + (zizDone(s) ? 1 : 0); n += CORNERS.filter(zizDone).length + GATES.filter(gateDone).length + (st.sgira ? 1 : 0); return [n, 32]; },
    progress() { return M.count()[0] / 32; },
    sideDone(side) { return (SIDES[side] || []).filter((p) => p !== 'sgira').every(placeDone) && (side !== 'W' || CORNERS.every(zizDone)); },
    /** a finished visit: it changes the stage (only success builds; damage never erases) */
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      const stars = Math.max(0, Math.min(3, res.stars | 0)), out = res.out || {}, p = m.place;
      const rec = { stars, pts: res.pts | 0, q: +(res.q || 0) };
      if (!st.res[m.base] || stars > st.res[m.base].stars) st.res[m.base] = rec;
      st.plays[m.base] = (st.plays[m.base] | 0) + 1; if (!st.done.includes(m.base)) st.done.push(m.base);
      const sidesBefore = Object.keys(SIDES).filter((s) => M.sideDone(s));
      let up = false;
      if (m.k === 'menof') {
        const was = st.crane[p] || { stones: [] }, now = out.stones || [];
        // improvement: only what is better counts (a cracked stone is replaced from the heap)
        const stones = now.map((q, i) => { const o = was.stones && was.stones[i]; return o && o.pts >= q.pts ? o : { ...q, scored: true }; });
        st.crane[p] = { done: true, stones, lv: m.lv, giant: GIANT.includes(p) };
      }
      if (m.k === 'zizim') {
        if (CORNERS.includes(p)) st.corner[p] = { done: true, stones: out.cornerStones || [] };
        st.ziz[p] = { done: true, humps: out.humps || [], lv: m.lv };
      }
      if (m.k === 'mashkof') st.gate[p] = { done: true, hair: !!out.hair, lv: m.lv, seats: out.seats || null, humps: out.humps || [] };
      if (m.k === 'sgira') st.sgira = 1;
      if (m.k === 'layla' && out.fix) { const c = st.crane[p]; if (c && c.stones[out.fix.i]) c.stones[out.fix.i] = { ...c.stones[out.fix.i], dev: out.fix.dev, wet: false }; }
      if (m.k === 'memune' && out.fix) { const z = st.ziz[p]; if (z && z.humps) z.humps[out.fix.i] = 0; }
      // the level (§2): a regular visit counts; a C place is its own
      if (KINDS.includes(m.k) && !m.again) {
        if (m.lv === 2) st.atB[m.k] = (st.atB[m.k] | 0) + 1;
        if (m.lv <= 2) {
          st.reg[m.k] = (st.reg[m.k] | 0) + 1;
          if (st.lv[m.k] === 1) {
            if (stars >= 3) st.wins[m.k] = (st.wins[m.k] | 0) + 1;
            const cap = m.k === 'mashkof' ? 3 : 4;
            if ((st.wins[m.k] >= 3 && st.reg[m.k] >= 3) || st.reg[m.k] >= cap) { st.lv[m.k] = 2; st.wins[m.k] = 0; up = true; }
          }
          if (m.k === 'mashkof' && m.lv === 2) st.flip = st.flip ? 0 : 1;
        }
      }
      // the events (§3.4)
      st.visits = (st.visits | 0) + 1;
      if (m.k !== 'layla' && m.k !== 'memune') st.ev.due = M.eventAfter();
      else st.ev.due = null;
      // a side complete: its bonus (the pack's moment)
      for (const s of Object.keys(SIDES)) if (!sidesBefore.includes(s) && M.sideDone(s) && !st.units.includes(s)) { st.units.push(s); st.bonusDue.push({ k: 'side', side: s }); }
      st.last = { id: m.id, place: p, stars, up, k: m.k };
      st.cur = null; st.where = null;
      if (st.ev.due) st.cur = mission(st.ev.due.k, 1, st.ev.due.place).id, st.where = { place: st.ev.due.place, region: st.ev.due.place, station: st.ev.due.place, side: SIDE_OF[st.ev.due.place] };
      return { up };
    },
    /** whether an event comes after this visit, which, where (null: none) */
    eventAfter() {
      const E = st.ev; if (st.visits < 3) return null;
      if (E.last === st.visits - 1 && E.n > 0) { E.since++; return null; }   // never twice in a row
      const can = M.eventsPossible(); if (!can.length) { E.since++; return null; }
      const go = E.since >= 4 || rnd() < 1 / 3;
      if (!go) { E.since++; return null; }
      const pick = can[Math.floor(rnd() * can.length) % can.length];
      E.since = 0; E.n++; E.last = st.visits;
      return pick;
    },
    eventsPossible() {
      const out = [];
      // the night judges: the least closed joint among stretches whose crane is done and bosses still on
      let wet = null;
      for (const s of STRETCHES) { if (!craneDone(s) || zizDone(s)) continue; (st.crane[s].stones || []).forEach((q, i) => { if (!wet || q.dev > wet.dev) wet = { place: s, i, dev: q.dev }; }); }
      if (wet) out.push({ k: 'layla', place: wet.place, i: wet.i, dev: wet.dev, dry: wet.dev <= 1 });
      // the world answers: only finished work; the highest hump
      if (STRETCHES.some(zizDone)) {
        let hump = null;
        for (const s of STRETCHES) { if (!zizDone(s)) continue; (st.ziz[s].humps || []).forEach((h, i) => { if (h > 0 && (!hump || h > hump.h)) hump = { place: s, i, h }; }); }
        if (hump) out.push({ k: 'memune', place: hump.place, i: hump.i, h: hump.h, straight: false });
        else { const s = STRETCHES.find(zizDone); out.push({ k: 'memune', place: s, i: -1, h: 0, straight: true }); }
      }
      return out;
    },
    /** the links: a work's own page — the stage set up so the work has where to work, at its level */
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.intro = 1; st.link = off.id;
      const k = off.k, lv = off.lv;
      const doneCrane = (s, n = 3) => { st.crane[s] = { done: true, stones: Array.from({ length: n }, (_, i) => ({ i, dev: 0.8 + i, speed: 0.1, pts: 40 - i * 10, scored: true })), lv: 1 }; };
      if (k === 'menof') { if (lv >= 2) { st.lv.menof = 2; st.reg.menof = Math.max(st.reg.menof, 4); } if (lv === 3) { st.atB.menof = 1; doneCrane('s3'); } return M.pick(`menof${lv}@${lv === 3 ? 's4' : 's1'}`); }
      if (k === 'zizim') { if (lv >= 2) { st.lv.zizim = 2; st.reg.zizim = Math.max(st.reg.zizim, 4); } if (lv === 3) { st.atB.zizim = 1; for (const s of ['s1', 's3']) { doneCrane(s); st.ziz[s] = { done: true, humps: [0, 0, 1, 0, 0, 0] }; } return M.pick('zizim3@cNW'); } doneCrane('s1'); return M.pick(`zizim${lv}@s1`); }
      if (k === 'mashkof') { doneCrane('s1'); doneCrane('s5'); doneCrane('s10'); if (lv >= 2) { st.lv.mashkof = 2; st.reg.mashkof = Math.max(st.reg.mashkof, 3); } if (lv === 3) { for (const g of GATES) if (g !== 'g2') st.gate[g] = { done: true }; return M.pick('mashkof3@g2'); } return M.pick(`mashkof${lv}@g1`); }
      if (k === 'sgira') { for (const s of STRETCHES) { doneCrane(s, GIANT.includes(s) ? 2 : 3); st.ziz[s] = { done: true, humps: [] }; } for (const c of CORNERS) st.ziz[c] = { done: true, humps: [] }; for (const g of GATES) st.gate[g] = { done: true }; st.lv = { menof: 2, zizim: 2, mashkof: 2 }; return M.pick('sgira@sgira'); }
      if (k === 'layla') { doneCrane('s1'); st.crane.s1.stones[2].dev = 2.6; st.ev.due = { k: 'layla', place: 's1', i: 2, dev: 2.6 }; return M.pick('layla@s1'); }
      if (k === 'memune') { doneCrane('s1'); st.ziz.s1 = { done: true, humps: [0, 2, 0, 1, 0, 0] }; st.ev.due = { k: 'memune', place: 's1', i: 1, h: 2 }; return M.pick('memune@s1'); }
      return null;
    },
    streak(n) { if (n > st.best) st.best = n; return st.best; },
    flaw(f, o = {}) { st.flaws.push({ f, at: o.at || null, place: (st.where && st.where.place) || null }); if (st.flaws.length > 200) st.flaws.splice(0, st.flaws.length - 200); return 0; },
  };
  return cut2(M, { STRETCHES, CORNERS, SIDE_OF, SIDES });   // ── bitul 0–2 ── ── /bitul ──
}
