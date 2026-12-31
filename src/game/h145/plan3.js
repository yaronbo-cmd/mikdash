/* ── build 145 ── h145/plan3.js — stage 03 "הסורג והחיל" as a model (docs/specs/shlav-03-he.md nusach 15). Pure: no THREE, no DOM.
 * THE PLACES (§2): "מעמידים את הגבול" — five straight places (E, E2, N, S, W), four corners (NE, SE, NW, SW), the closing (C);
 * "האות האדומה" — six inscription pillars (N1, S1 at level A; N2, S2 at B; the entrance's E1, E2 at C); six pairs of steps; the end.
 * THE LEVELS (§2 "עליית רמה"): the first two straight places at level A, the other three at B; the tablets two and two (their level is
 * the tablet's); a level-C place opens after one level-B visit of its minigame. After the step to B the two level-A places wait for
 * their short COMPLETION (§2 "ההשלמה"). The openings (§6): a built place opens the places beside it on the ring and the pillars in it; a
 * corner opens after its two sides; the south-west corner after the south side and the three other corners; the closing after every
 * place, corner and completion; a pair of steps after visits 3, 6, 9, 12, 14 and 16; the end after everything.
 * THE EVENTS (§3.4): from the third visit on, after a visit, one in three; never two in a row; four visits without one → the fifth.
 * THE SAVE (G.h145): what the child left in the world — every beam's locked angle, how many groups stand, each module's layers and
 * which one is loose, the corner sills' shifts, the tablets' red grooves and stains, the steps, the masts, the marks. */
import { RUNS3, CORNERS, TABLETS } from './ring.js';
import { GADER } from './gader-on.js';

export const SEGS = Object.freeze(['E', 'N', 'E2', 'S', 'W']);
export const CORNER_ORDER = Object.freeze(['NE', 'SE', 'NW', 'SW']);
/** the plan, in the order the work links and the compass walk it (16 visits, 2 completions, 6 pairs of steps, the end; §1, §2, §6) */
const P = (id, k, o) => ({ id, k, ...o });
const RAW = [
  P('gvul1', 'gvul', { kind: 'seg', place: 'E', visit: 1 }),
  P('gvulN', 'gvul', { kind: 'seg', place: 'N', visit: 1 }),
  P('ot1', 'ot', { kind: 'ot', place: 'N1', visit: 1 }),
  P('maalot', 'maalot', { kind: 'pair', pair: 0 }),
  P('gvul2', 'gvul', { kind: 'seg', place: 'E2', visit: 1 }),
  P('hashE', 'gvul', { kind: 'hash', place: 'E' }),
  P('hashN', 'gvul', { kind: 'hash', place: 'N' }),
  P('gvulS', 'gvul', { kind: 'seg', place: 'S', visit: 1 }),
  P('otS1', 'ot', { kind: 'ot', place: 'S1', visit: 1 }),
  P('maalot2', 'maalot', { kind: 'pair', pair: 1 }),
  P('ot2', 'ot', { kind: 'ot', place: 'N2', visit: 1 }),
  P('gvulW', 'gvul', { kind: 'seg', place: 'W', visit: 1 }),
  P('gvul3', 'gvul', { kind: 'corner', place: 'NE', visit: 1 }),
  P('maalot3', 'maalot', { kind: 'pair', pair: 2 }),
  P('otS2', 'ot', { kind: 'ot', place: 'S2', visit: 1 }),
  P('pinaSE', 'gvul', { kind: 'corner', place: 'SE', visit: 1 }),
  P('pinaNW', 'gvul', { kind: 'corner', place: 'NW', visit: 1 }),
  P('maalot4', 'maalot', { kind: 'pair', pair: 3 }),
  P('ot3', 'ot', { kind: 'ot', place: 'E1', visit: 1 }),
  P('pinaSW', 'gvul', { kind: 'corner', place: 'SW', visit: 1 }),
  P('maalot5', 'maalot', { kind: 'pair', pair: 4 }),
  P('otE2', 'ot', { kind: 'ot', place: 'E2', visit: 1 }),
  P('sgira', 'gvul', { kind: 'close', place: 'C', visit: 1 }),
  P('maalot6', 'maalot', { kind: 'pair', pair: 5 }),
  P('hishtachavaya', 'hish', { kind: 'end' }),
];
/* ── gader (30.12) ── the first place is built as a real fence in THREE short visits, another work between them (ירון 30.12: "לעבור באמצע השלב למשימה
 * אחרת ואחכ לחזור למשימה של הגדר מהשלב בו הסתיימה"): string and sockets · a pair of steps · post and rails · a pair of steps · slats, and the friends
 * go on. The whole place stands with both ways of slats, so its later completion (hashE) is part of the third visit. */
if (GADER) {
  const by = (id) => RAW.find((m) => m.id === id), g = (part) => P('gader' + part, 'gvul', { kind: 'gad', place: 'E', part, visit: 1 }), f = (id, gad) => ({ ...by(id), gad });
  /* THE WHOLE LENGTH (ירון 31.12: "צריך לתת לילד לבנות את הגדר לכל אורכה, בוודאי עם משלבים עם משחקון מקביל אחר"): every side, every corner and the closing is
   * built by him as this same fence, one short visit each, and between any two of them there is another work. gad = which of the short visits (act-gader.js SEQ);
   * the completion of the north (hashN) goes: his fence has both ways of slats at once. */
  const all = [g(1), by('maalot'), g(2), by('maalot2'), g(3), by('maalot3'), f('gvulN', 'a'), by('ot1'), f('gvul2', 'b'), by('maalot4'), f('gvulS', 'a'), by('otS1'), f('gvulW', 'b'), by('ot2'), f('gvul3', 'c'), by('otS2'),
    f('pinaSE', 'c'), by('maalot5'), f('pinaNW', 'c'), by('ot3'), f('pinaSW', 'c'), by('otE2'), f('sgira', 'z'), by('maalot6'), by('hishtachavaya')];
  RAW.splice(0, RAW.length, ...all);
}
export const PLAN3 = Object.freeze(RAW.map((m, i) => Object.freeze({ ...m, n: i, lv: 1, work: m.k })));
const byId = (id) => PLAN3.find((m) => m.id === id) || null;
/** the pairs open after these visits (§1.3) */
export const PAIR_AT = Object.freeze(GADER ? [1, 2, 3, 6, 13, 18] : [3, 6, 9, 12, 14, 16]);
/** which places stand beside which on the ring (a built place opens these; §6 "מקטע שנבנה") */
export const NEXT_TO = Object.freeze({ E: ['E2', 'N'], E2: ['E', 'S'], N: ['E', 'W'], S: ['E2', 'W'], W: ['N', 'S'] });
export const CORNER_SIDES = Object.freeze({ NE: ['E', 'N'], SE: ['E2', 'S'], NW: ['N', 'W'], SW: ['S', 'W'] });
export const TABLET_OF = Object.freeze({ N1: 'N', N2: 'N', S1: 'S', S2: 'S', E1: 'E', E2: 'E2' });
export const NAMES = Object.freeze({
  E: 'המזרח, צפונית לכניסה', E2: 'המזרח, דרומית לכניסה', N: 'הצלע הצפונית', S: 'הצלע הדרומית', W: 'הצלע המערבית',
  NE: 'הפינה הצפונית־מזרחית', SE: 'הפינה הדרומית־מזרחית', NW: 'הפינה הצפונית־מערבית', SW: 'הפינה הדרומית־מערבית', C: 'סגירת הטבעת',
  });
export const TNAMES = Object.freeze({ N1: 'עמוד הכתובת הראשון בצפון', N2: 'עמוד הכתובת השני בצפון', S1: 'עמוד הכתובת הראשון בדרום', S2: 'עמוד הכתובת השני בדרום', E1: 'עמוד הכניסה הצפוני', E2: 'עמוד הכניסה הדרומי' });

export function fresh3() {
  return {
    v: 3, intro: 0, cur: null, pend: null, done: [], res: {}, best: 0, flaws: [], link: 0,
    gv: {},          // place → { ang[], built, layers[], weak[], lv, done, hashed, scores[], off[] (corner), poleC (SW) }
    ot: {},          // tablet → { built, done, wet: [[bitstring per seg]], stains: [{x, y0, y, dry, gone, cleaned}], scores[] }
    steps: { n: 0, err: [] },
    masts: {},       // target key → 1 when driven in (§3.1: at the first visit that aims at it)
    visits: 0, gvA: 0, otA: 0, otB: 0, gvB: 0, demo: 0, corners: 0,
    ev: { since: 0, last: 0, n: 0 }, marks: 0, ended: 0,
  };
}
export function norm3(s) {
  const st = s && s.v === 3 ? s : fresh3();
  const F = fresh3(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  return st;
}

export function create3(save, o = {}) {
  const st = norm3(save);
  const rnd = o.random || (() => Math.random());
  const isDone = (id) => st.done.includes(id);
  if (GADER && (isDone('gvul1') || (st.gv.E && st.gv.E.done))) {   // (a save from before: the first place stands, its three visits are done)
    st.done = st.done.filter((id) => id !== 'gvul1' && id !== 'hashE'); for (const k of [1, 2, 3]) if (!isDone('gader' + k)) st.done.push('gader' + k);
    const g = st.gv.E || (st.gv.E = {}); Object.assign(g, { done: 1, part: 3, built: 3, lv: 2, layers: [2, 2, 2], ang: g.ang || [0, 0, 0] }); st.gvB = Math.max(1, st.gvB | 0); st.visits = Math.max(3, st.visits | 0);
  }
  if (GADER) { for (const p of SEGS) { const g = st.gv[p]; if (g && g.done && (g.lv | 0) < 2) Object.assign(g, { lv: 2, hashed: 1, layers: [2, 2, 2] }); } if (st.pend && st.pend.k === 'gvul') st.pend = null; }   // (a save from the days of the completions: both ways of slats stand)
  const built = (p) => !!(st.gv[p] && st.gv[p].done);
  /** the level a straight place plays at (its own if built; else by how many straight places stand: two at A, then B) */
  const segLv = (p) => (st.gv[p] && st.gv[p].lv) || (GADER ? 2 : st.gvA < 2 ? 1 : 2);
  const M = {
    st,
    get plan() { return PLAN3; },
    byId,
    levelOf(m) {
      if (!m) return 1;
      if (m.kind === 'seg') return segLv(m.place);
      if (m.kind === 'hash') return 2;
      if (m.kind === 'gad') return 1;
      if (m.kind === 'corner' || m.kind === 'close') return 3;
      if (m.kind === 'ot') return TABLETS[m.place].lv;
      if (m.kind === 'ev') return m.lv || 1;
      return 1;
    },
    /** a mission as the director plays it: the plan's, with its level now */
    visit(m) { return m ? { ...m, lv: M.levelOf(m) } : null; },
    built, segLv,
    /** is this plan work open now (§6) */
    canDo(m) {
      if (!m || isDone(m.id)) return false;
      if (!st.intro && m.id !== PLAN3[0].id) return false;
      switch (m.kind) {
        case 'seg': return m.place === 'E' || NEXT_TO[m.place].some(built);
        case 'gad': return m.part === 1 || (isDone('gader' + (m.part - 1)) && isDone(m.part === 2 ? 'maalot' : 'maalot2'));
        case 'hash': return st.gvA >= (GADER ? 1 : 2) && built(m.place) && (st.gv[m.place].lv | 0) === 1 && !st.gv[m.place].hashed;
        case 'corner': {
          if (!(st.gvB >= 1) || !CORNER_SIDES[m.place].every(built)) return false;
          if (m.place === 'SW') return ['NE', 'SE', 'NW'].every((c) => built(c));
          return true;
        }
        case 'close': return SEGS.every(built) && CORNER_ORDER.every(built) && SEGS.every((p) => (st.gv[p].lv | 0) >= 2 || st.gv[p].hashed);
        case 'ot': {
          const T = TABLETS[m.place]; if (!built(TABLET_OF[m.place])) return false;
          if (T.lv === 2) return st.otA >= 2;
          if (T.lv === 3) return st.otB >= 1;
          return true;
        }
        case 'pair': return st.visits >= PAIR_AT[m.pair] && (m.pair === 0 || isDone(PLAN3.find((q) => q.kind === 'pair' && q.pair === m.pair - 1).id));
        case 'end': return PLAN3.every((q) => q.kind === 'end' || isDone(q.id));
        default: return false;
      }
    },
    /** the pending event, as a mission (§3.4) */
    pendMission() { const p = st.pend; return p ? { id: 'ev', k: p.k, kind: 'ev', ev: p.ev, place: p.place, lv: p.lv || 1, n: 999, work: p.k } : null; },
    open() {
      const pm = M.pendMission(); if (pm) return [pm];
      return PLAN3.filter((m) => M.canDo(m)).map((m) => M.visit(m));
    },
    next: () => M.open()[0] || null,
    mission() { if (st.cur === 'ev') return M.pendMission(); return st.cur ? M.visit(byId(st.cur)) : null; },
    pick(id) {
      if (id === 'ev' && st.pend) { st.cur = 'ev'; return M.mission(); }
      const m = id ? byId(id) : null;
      if (m && (M.canDo(m) || st.link)) { st.cur = m.id; return M.mission(); }
      st.cur = null; return null;
    },
    isDone,
    finished: () => PLAN3.every((m) => isDone(m.id)),
    progress: () => st.done.length / PLAN3.length,
    count: () => [st.done.filter((id) => (byId(id) || {}).visit).length, PLAN3.filter((m) => m.visit).length],
    streak(n) { if (n > st.best) st.best = n; return st.best; },
    flaw(f, o2 = {}) { st.flaws.push({ f, at: o2.at || null }); return 0; },
    /** the act writes what it left in the world as it goes (the world draws from here) */
    put(kind, place, data) { const box = kind === 'ot' ? st.ot : st.gv; box[place] = Object.assign(box[place] || {}, data); return box[place]; },
    gv: (p) => st.gv[p] || (st.gv[p] = {}),
    ot: (p) => st.ot[p] || (st.ot[p] = {}),
    mastUp(k) { st.masts[k] = 1; },
    done(res = {}) {
      const m = M.mission(); if (!m) return { up: false };
      const stars = Math.max(0, Math.min(3, res.stars | 0));
      if (m.kind === 'ev') { st.pend = null; st.cur = null; return { up: false }; }
      if (!isDone(m.id)) st.done.push(m.id);
      st.res[m.id] = { stars };
      const was = { gvA: st.gvA };
      if (m.kind === 'seg') { const g = M.gv(m.place); g.done = 1; g.lv = g.lv || segLv(m.place); if (g.lv === 1) st.gvA++; else st.gvB++; if (g.lv === 2 && !st.demo) st.demo = 1; }
      if (m.kind === 'gad') { const g = M.gv(m.place); g.part = m.part; if (m.part === 3) { Object.assign(g, { done: 1, built: 3, lv: 2, ang: [0, 0, 0], layers: [2, 2, 2], weak: g.weak || [], scores: [40, 40, 40] }); st.gvB++; } }
      if (m.kind === 'hash') { const g = M.gv(m.place); g.hashed = 1; }
      if (m.kind === 'corner') { M.gv(m.place).done = 1; st.corners++; }
      if (m.kind === 'close') { M.gv('C').done = 1; }
      if (m.kind === 'ot') { const o2 = M.ot(m.place); o2.done = 1; const lv = TABLETS[m.place].lv; if (lv === 1) st.otA++; if (lv === 2) st.otB++; }
      if (m.kind === 'pair') st.steps.n = Math.max(st.steps.n, (m.pair + 1) * 2);
      if (m.kind === 'end') st.ended = 1;
      if (m.visit) { st.visits++; M.maybeEvent(m); }
      st.cur = null;
      return { up: was.gvA < 2 && st.gvA >= 2 };
    },
    /** §3.4: decide the event after a visit (from the third on; one in three; never twice in a row; the fifth after four without) */
    maybeEvent(m) {
      const E = st.ev; if (st.visits < (GADER ? 5 : 3)) { E.since++; return null; }
      if (E.last) { E.last = 0; E.since = 1; return null; }
      const force = globalThis.__H145_EV;
      const go = force === 'off' ? false : force ? true : E.since >= 4 || rnd() < 1 / 3;
      if (!go) { E.since++; return null; }
      const isG = m.k === 'gvul'; if (isG && GADER) { E.since++; return null; } const kinds = isG ? (m.kind === 'seg' ? ['night', 'world'] : ['night']) : ['night'];
      const ev = typeof force === 'string' && kinds.includes(force) ? force : kinds[Math.floor(rnd() * kinds.length)] || 'night';
      st.pend = { k: isG ? 'gvul' : 'ot', ev, place: m.place, lv: M.levelOf(m) };
      E.last = 1; E.since = 0; E.n++;
      return st.pend;
    },
    /** the work links (b131): every plan work before the asked one is put in the world as if played straight (§12 links) */
    autoTo(want) {
      const target = PLAN3.find((m) => want(m) && !isDone(m.id)) || PLAN3.find((m) => want(m)); if (!target) return null;   // (the kind's page after a work: its next work not yet done)
      st.link = 1; st.intro = 1; st.pend = null;
      for (const m of PLAN3) { if (m === target) break; if (!isDone(m.id)) M.seed(m); }
      st.cur = target.id; return M.mission();
    },
    /** a work put in the world as if played straight (every beam hidden, every layer seated, every letter clean) */
    seed(m) {
      st.cur = m.id;
      if (m.kind === 'seg') { const lv = segLv(m.place); M.put('gv', m.place, { ang: [0, 0, 0], built: 3, layers: [lv, lv, lv], weak: [], lv, scores: [40, 40, 40] }); }
      if (m.kind === 'hash') M.put('gv', m.place, { layers: [2, 2, 2] });
      if (m.kind === 'corner') M.put('gv', m.place, { off: [0, 0], ang: [0, 0], built: 2, layers: [2, 2], weak: [], poleC: m.place === 'SW' ? 1 : 0 });
      if (m.kind === 'close') M.put('gv', 'C', { ang: [0, 0, 0], built: 3, layers: [2, 2, 2], weak: [] });
      if (m.kind === 'ot') M.put('ot', m.place, { built: 1, clean: 1, stains: [] });
      for (const k of mastsOf(m)) st.masts[k] = 1;
      const v = st.visits; M.done({ stars: 3 }); st.pend = null; if (st.visits !== v) st.ev.last = 0;
    },
  };
  return M;
}
/** the target masts a work aims at (driven in at its first visit) */
export function mastsOf(m) {
  if (!m || m.gad) return [];   // (his fence goes by a string, not by far masts)
  if (m.kind === 'seg' || m.kind === 'close') return [RUNS3[m.kind === 'close' ? 'C' : m.place].target];
  if (m.kind === 'corner') return CORNERS[m.place].arms.map((a) => a.target);
  return [];
}
