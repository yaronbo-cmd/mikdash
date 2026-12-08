/* ── build 158 ── h158/plan158.js — Phase B wave 2 = rank 2 "מיומן" (docs/specs/shlav-b-he.md v4.4 §13.1 item 2, table 8.1; the wave's
 * detail: docs/brainstorm/shlav-b-gal-2/ — nusach 1 (01) + nusach 2 (03) + round 3 (05) + ChatGPT's four conditions (04); tools
 * Gemini 9.0–9.4, ChatGPT 9.1–9.5). Pure: the save, the ranks, the shift's order, the roles, the cards, the chambers and what they hand
 * over to the next shift. The wave-1 plan (h157/plan157.js) stays as it was; this one is its superset with its own save (G.h158).
 *  · THE SHIFT (Rambam Temidin 6:1–2, Tamid 1–4): the dawn's order of every station open — 1 → 2 → 4 → 5 → 6 → 7 → 8 → 9 → 15 — and
 *    then ONE work card from the day's queue. A station the child does not do in this shift is done by עוזר ההר, SEEN (≤ 3 s).
 *  · RANKS (§8): rank 1 = stations 1, 4, 5, 7 + the olah card. Rank 2 opens when the child has 15 stars in all AND 3★ in 3 different
 *    stations of rank 1; the rank-up ceremony is at the end of that shift (the memune's key, the child slides the bolt of לשכת העצים,
 *    the camera passes over the five new stations as they light). Rank 2 opens 2, 6, 8, 9, 15, the cards שלמים and מנחה, and the three
 *    chambers העצים, הטלאים, הכלים.
 *  · ROLES (round 2, both tools): השומר = 1, 4, 9 · התורם = 5, 6, 7, 8 · המוליך = 2, 15 · הממונה = all (opens when every open station
 *    has 3★ once at level A). A SHORT shift = one station of the role + the card (3–5 min); REGULAR = the role's stations + the card.
 *  · THE CARD of the shift: rank 1 always the olah; rank 2 the three families in turn (olah → shelamim → mincha), fixed by the count.
 *  · THE CHAMBERS (layer 2, §6.1): ONE request at a time, shown as a bubble on the roles board; it is its own short visit
 *    (role 'lishka:<k>'). Its delivery waits in the save and goes into the NEXT shift's links: good wood (no olive or vine in station 7's
 *    pile), a lamb checked (station 9 starts with one lamb fewer to search), the vessels in their stands (seen in the world).
 *  · LEVELS (§8.2), SAVE IN THE MIDDLE (§1.4), TEST MODE (§13.1 item 0): as wave 1. */
import { TITLES as T157, ICONS as I157 } from '../h157/plan157.js';

export const R1 = Object.freeze(['siyur', 'kiyor', 'deshen', 'maaracha']);
export const R2 = Object.freeze(['payis', 'tapuach', 'maaracha2', 'barkai', 'evarim']);
export const DAWN = Object.freeze(['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'evarim']);
export const CARDS = Object.freeze(['olah', 'shelamim', 'mincha']);
export const LISHKOT = Object.freeze(['etzim', 'tlaim', 'kelim']);
export const STATIONS = DAWN;
export const KINDS = Object.freeze([...DAWN, ...CARDS, ...LISHKOT]);
export const NUM = Object.freeze({ siyur: 1, payis: 2, kiyor: 4, deshen: 5, tapuach: 6, maaracha: 7, maaracha2: 8, barkai: 9, evarim: 15 });
export const TITLES = Object.freeze({
  ...T157,
  payis: 'תרגיל הפיס', tapuach: 'האפר לתפוח', maaracha2: 'המערכה השנייה והצתת האש', barkai: 'ברקאי והטלה', evarim: 'האברים לכבש',
  shelamim: 'כרטיס: שלמים', mincha: 'כרטיס: מנחת נדבה',
  etzim: 'לשכת העצים', tlaim: 'לשכת הטלאים', kelim: 'לשכת הכלים',
});
export const ICONS = Object.freeze({ ...I157, payis: '☝', tapuach: '⛰', maaracha2: '🔥', barkai: '🌄', evarim: '🦴', shelamim: '🥩', mincha: '🌾', etzim: '🪓', tlaim: '🐏', kelim: '🏺' });
export const REQ = Object.freeze({ etzim: 'המערכה של מחר: עצים לבדיקה', tlaim: 'הטלה של מחר: בדיקה בדיר', kelim: 'המשמרת מתחילה: לסדר את הכלים' });
export const ROLES = Object.freeze({
  learn1: { name: 'משמרת לימוד: השומר', seq: ['siyur', 'kiyor'] },
  learn2: { name: 'משמרת לימוד: התורם', seq: ['deshen', 'maaracha'] },
  shomer: { name: 'השומר', seq: ['siyur', 'kiyor'], seq2: ['siyur', 'kiyor', 'barkai'] },
  torem: { name: 'התורם', seq: ['deshen', 'maaracha'], seq2: ['deshen', 'tapuach', 'maaracha', 'maaracha2'] },
  molich: { name: 'המוליך', seq: null, seq2: ['payis', 'evarim'] },
  memune: { name: 'הממונה', seq: R1, seq2: DAWN },
});
export const RANK = Object.freeze({ STARS: 15, S3: 3 });
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';
const orderOf = (k) => { const i = DAWN.indexOf(k); return i < 0 ? 99 : i; };
const sortDawn = (a) => a.slice().sort((x, y) => orderOf(x) - orderOf(y));

export function freshH158() {
  const lv = {}, s3 = {}; for (const k of KINDS) { lv[k] = 1; s3[k] = {}; }
  return {
    v: 2, intro: 0, learned: 0, shifts: 0, cur: null, rank: 1, stars: 0, cards: 0, lv, s3,
    plays: {}, best: {}, seen: {}, firstUse: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
    req: null, reqN: 0, deliv: {},
  };
}
/** what a rank opens */
export const openAt = (rank) => (rank >= 2 ? DAWN.slice() : R1.slice());
export const cardsAt = (rank) => (rank >= 2 ? CARDS.slice() : ['olah']);
export function rankReady(st) {
  if ((st.rank | 0) >= 2) return false;
  const s3 = R1.filter((k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1).length;
  return (st.stars | 0) >= RANK.STARS && s3 >= RANK.S3;
}
/** the card of the next shift (the day's queue: the families in turn) */
export function cardOf(st) { const c = cardsAt(st.rank | 0); return c[(st.cards | 0) % c.length]; }
/** a fresh shift */
export function newShift(st, role, kind = 'regular', day = '') {
  const rank = st.rank | 0 || 1;
  if (String(role).startsWith('lishka:')) { const k = role.slice(7); return { role, kind: 'lishka', day, seq: [k], helper: [], i: 0, res: {}, mid: {}, link: {}, started: Date.now(), helped: [], rank }; }
  const R = ROLES[role] || ROLES.learn1;
  let seq = (rank >= 2 && R.seq2 ? R.seq2 : R.seq || R.seq2).slice();
  seq = seq.filter((k) => openAt(rank).includes(k));
  if (kind === 'short' && !String(role).startsWith('learn')) { const pick = st.choice && st.choice.short && seq.includes(st.choice.short) ? st.choice.short : seq[0]; seq = [pick]; }
  seq = sortDawn(seq);
  const card = cardOf(st); seq.push(card);
  const helper = openAt(rank).filter((k) => !seq.includes(k));
  const d = st.deliv || {};
  const link = { leaf: 0, ember: 0, air: 0, etzim: d.etzim ? d.etzim.q : 0, tlaim: d.tlaim ? 1 : 0, kelim: d.kelim ? 1 : 0, payis: null };
  st.deliv = {};   // (a delivery goes into one shift)
  return { role, kind, day, seq, helper, i: 0, res: {}, mid: {}, link, started: Date.now(), helped: [], rank, card };
}
export function defaultRole(st) { if ((st.learned | 0) < 1) return 'learn1'; if ((st.learned | 0) < 2) return 'learn2'; return (st.choice && st.choice.role) || 'memune'; }
export function memuneOpen(st) { return openAt(st.rank | 0 || 1).every((k) => (st.s3[k] && (st.s3[k][1] | 0) > 0) || (st.lv[k] | 0) > 1); }
export function rolesOpen(st) { return (st.rank | 0) >= 2 ? ['shomer', 'torem', 'molich'] : ['shomer', 'torem']; }

export function createH158(save, env = {}) {
  const st = save && save.v === 2 ? save : freshH158();
  const F = freshH158(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  // (a child who played the wave-1 prototype keeps what he did there: levels, 3★ visits, learning shifts)
  if (env.from157 && !st.seen.from157) {
    const o = env.from157; st.seen.from157 = 1;
    for (const k of [...R1, 'olah']) { if (o.lv && o.lv[k]) st.lv[k] = Math.max(st.lv[k] | 0, o.lv[k] | 0); if (o.s3 && o.s3[k]) st.s3[k] = { ...o.s3[k], ...st.s3[k] }; }
    st.learned = Math.max(st.learned | 0, o.learned | 0); st.intro = Math.max(st.intro | 0, o.intro | 0);
    for (const [id, b] of Object.entries(o.best || {})) st.best[id] = Math.max(st.best[id] | 0, b | 0);
    st.stars = Math.max(st.stars | 0, Object.values(o.best || {}).reduce((a, b) => a + (b | 0), 0));
  }
  const test = !!env.test;
  if (test) st.rank = 2;
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const lvOf = (k) => { if (test && env.lv && env.lv[k]) return env.lv[k]; const want = st.choice && st.choice.lvPick && st.choice.lvPick[k]; const top = test ? 3 : st.lv[k] | 0 || 1; return want ? Math.max(1, Math.min(top, want | 0)) : top; };
  const visit = (k) => byId(k + lvOf(k));
  const M = {
    st, test,
    get plan() { return PLAN; },
    levelOf: (m) => (m && m.lv) | 0 || 1,
    lvOf, topLv: (k) => (test ? 3 : st.lv[k] | 0 || 1),
    rank: () => st.rank | 0 || 1,
    isDone: (id) => !!(st.shift && st.shift.res[String(id).replace(/\d+$/, '')]),
    begin(role, kind, day) { if (st.shift && st.shift.i < st.shift.seq.length) return st.shift; st.shift = newShift(st, role || defaultRole(st), kind || 'regular', day || ''); st.cur = null; return st.shift; },
    shift: () => st.shift,
    nowK: () => (st.shift && st.shift.seq[st.shift.i]) || null,
    mission() { return st.cur ? byId(st.cur) : null; },
    visitOf: (k) => visit(k),
    canDo(m) { return !!m && !!st.shift && st.shift.seq[st.shift.i] === m.k; },
    open() { const k = M.nowK(); return k ? [visit(k)] : []; },
    next() { return M.open()[0] || null; },
    pick(id) { const m = id ? byId(id) : null; if (!m) { st.cur = null; return null; } if (!M.canDo(m) && !st.link) { st.cur = null; return null; } st.cur = m.id; return M.mission(); },
    count() { const s = st.shift; return s ? [s.i, s.seq.length] : [0, 0]; },
    progress() { const s = st.shift; return s && s.seq.length ? s.i / s.seq.length : 0; },
    finished() { const s = st.shift; return !!s && s.i >= s.seq.length; },
    /** the stations עוזר ההר does before k, in the dawn's order, not done yet (a card: all of them) */
    helperBefore(k) {
      const s = st.shift; if (!s) return [];
      const at = DAWN.includes(k) ? orderOf(k) : 99;
      return s.helper.filter((h) => orderOf(h) < at && !s.helped.includes(h));
    },
    helped(h) { const s = st.shift; if (s && !s.helped.includes(h)) s.helped.push(h); },
    mid(k, data) { const s = st.shift; if (!s) return null; if (data === undefined) return s.mid[k] || null; if (data === null) delete s.mid[k]; else s.mid[k] = data; return s.mid[k] || null; },
    link: () => (st.shift ? st.shift.link : { leaf: 0, ember: 0, air: 0 }),
    request: () => st.req,
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      const s = st.shift, stars = Math.max(0, Math.min(3, res.stars | 0)), k = m.k, lv = m.lv;
      st.plays[m.id] = (st.plays[m.id] | 0) + 1;
      st.best[m.id] = Math.max(st.best[m.id] | 0, stars);
      let up = false;
      if (!test) {
        st.stars = (st.stars | 0) + stars;
        if (stars >= 3) { st.s3[k][lv] = (st.s3[k][lv] | 0) + 1; if (lv === (st.lv[k] | 0) && lv < 3) { st.lv[k] = lv + 1; up = true; } }
      }
      const out = res.out || {};
      if (s) {
        s.res[k] = { stars, pts: res.pts | 0, lv, perfect: !!res.perfect };
        delete s.mid[k];
        if (k === 'siyur' && out.leaf) s.link.leaf = 1;
        if (k === 'deshen') s.link.ember = out.clean ? 2 : out.ok ? 1 : 0;
        if (k === 'maaracha') { s.link.air = out.air || 0; s.link.spots = out.spots || null; s.link.pyre = out.pyre || null; }
        if (k === 'payis') s.link.payis = out.chosen || null;
        if (k === 'tapuach') s.link.tapuach = out.cone || 1;
        if (k === 'maaracha2') s.link.second = 1;
        if (k === 'evarim') s.link.evarim = 1;
        if (CARDS.includes(k)) st.cards = (st.cards | 0) + 1;
        if (LISHKOT.includes(k)) { st.deliv[k] = { q: out.q == null ? 1 : out.q, at: st.shifts | 0, layout: out.layout || null }; if (st.req === k) st.req = null; }
        if (s.seq[s.i] === k) s.i++;
      }
      st.last = { id: m.id, k, stars, up };
      st.cur = null;
      return { up };
    },
    /** the shift's end: learning, the rank, the next chamber request */
    close() {
      const s = st.shift; if (!s) return null;
      const all3 = s.seq.every((k) => s.res[k] && s.res[k].stars >= 3);
      const sum = { role: s.role, seq: s.seq.slice(), res: { ...s.res }, all3, opened: [], rankUp: false };
      if (s.role === 'learn1' && (st.learned | 0) < 1) st.learned = 1;
      else if (s.role === 'learn2' && (st.learned | 0) < 2) { st.learned = 2; sum.opened.push('roles'); }
      for (const k of s.seq) { const r = s.res[k]; if (r && r.stars >= 3 && r.lv === (st.lv[k] | 0) - 1) sum.opened.push(k + ':' + st.lv[k]); }
      if (!test && rankReady(st)) { st.rank = 2; sum.rankUp = true; sum.opened.push('rank2'); }
      if (memuneOpen(st) && !st.seen['memune' + (st.rank | 0)]) { st.seen['memune' + (st.rank | 0)] = 1; sum.opened.push('memune'); }
      if (s.kind !== 'lishka') st.shifts = (st.shifts | 0) + 1;
      // the next chamber request (rank 2): one at a time, in turn
      if ((st.rank | 0) >= 2 && !st.req && s.kind !== 'lishka') { st.req = LISHKOT[(st.reqN | 0) % LISHKOT.length]; st.reqN = (st.reqN | 0) + 1; }
      st.lastShift = sum; st.shift = null; st.cur = null;
      return sum;
    },
    streak(n) { if (n > (st.streak | 0)) st.streak = n; return st.streak | 0; },
    flaw() { return 0; },
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.intro = 1; if ((st.rank | 0) < 2 && !R1.includes(off.k) && off.k !== 'olah') st.rank = 2;
      if (LISHKOT.includes(off.k)) st.shift = newShift(st, 'lishka:' + off.k);
      else {
        const role = ROLES.torem.seq2.includes(off.k) ? 'torem' : ROLES.molich.seq2.includes(off.k) ? 'molich' : 'shomer';
        st.shift = newShift(st, role, 'regular', '');
        if (CARDS.includes(off.k)) { st.shift.seq[st.shift.seq.length - 1] = off.k; st.shift.card = off.k; }
        if (!st.shift.seq.includes(off.k)) st.shift.seq = [off.k, ...st.shift.seq.filter((q) => q !== off.k)];
      }
      st.shift.i = st.shift.seq.indexOf(off.k);
      st.lv[off.k] = Math.max(st.lv[off.k] | 0, off.lv);
      st.cur = off.id;
      return M.mission();
    },
  };
  return M;
}
