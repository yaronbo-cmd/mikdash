/* ── build 159 ── h159/plan159.js — Phase B wave 3 = rank 3 "ותיק" (docs/specs/shlav-b-he.md v4.4 §13.1 item 3, table 8.1; the wave's
 * detail docs/brainstorm/shlav-b-gal-3/ — nusach 1 (01) + the nine fixes of nusach 2 (04) + the two of nusach 3 (05); tools 9.0–9.3, both
 * "מוכן לקוד: כן"). Pure: the save, the ranks, the shift's order, the roles, the cards, the chambers, the caravan. The wave-2 plan
 * (h158/plan158.js) stays as it was; this one is its superset with its own save (G.h159).
 *  · THE SHIFT: the morning's order of every open station — 1 → 2 → 4 → 5 → 6 → 7 → 8 → 9 → 3 → 13 → 14 → 15 → 22 → 23 — then ONE work
 *    card. (Station 3's dough is made while the lamb waits [מח]; the chavitin are offered after the limbs, Rambam Temidin 6:4.) A station
 *    the child does not do in this shift is done by עוזר ההר, SEEN (≤ 3 s).
 *  · RANKS (§8): rank 3 opens when the child has 40 stars in all AND 3★ in 3 DIFFERENT stations of rank 2 — shown as three "חותמות
 *    ותיק" (round 2, Brawl Stars' Records: the condition you see, not a counter). Rank 3 opens 3, 13, 14, 22, 23, the cards תודה, אשם,
 *    קינים, the chambers החותמות, המלביש, בית אבטינס, and layer 3's first work, the wood caravan.
 *  · ROLES (round 2): השומר 1, 4, 9 · התורם 5, 6, 7, 8 · המוליך 2, 15 · המקריב 13, 14, 22 · הסגן 3, 23 · הממונה all. The shift does not
 *    grow (both tools: "do not make rank 3 the rank where the child does more").
 *  · MASTERY SEALS (round 2): one special feat per station, for the collection (not for the rank).
 *  · THE CARD: the families in turn by the count; THE CHAMBERS and the caravan: one request at a time, a bubble on the roles board. */
import { TITLES as T158, ICONS as I158, R1, R2, CARDS as C158, LISHKOT as L158 } from '../h158/plan158.js';

export { R1, R2 };
export const R3 = Object.freeze(['chavitin', 'dam', 'nituach', 'haalaa', 'nisuch']);
export const DAWN = Object.freeze(['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'chavitin', 'dam', 'nituach', 'evarim', 'haalaa', 'nisuch']);
export const CARDS = Object.freeze([...C158, 'todah', 'asham', 'kinim']);
export const LISHKOT = Object.freeze([...L158, 'chotamot', 'malbish', 'avtinas', 'shayara']);
export const L3 = Object.freeze(['chotamot', 'malbish', 'avtinas', 'shayara']);
export const KINDS = Object.freeze([...DAWN, ...CARDS, ...LISHKOT]);
export const NUM = Object.freeze({ siyur: 1, payis: 2, chavitin: 3, kiyor: 4, deshen: 5, tapuach: 6, maaracha: 7, maaracha2: 8, barkai: 9, dam: 13, nituach: 14, evarim: 15, haalaa: 22, nisuch: 23 });
export const TITLES = Object.freeze({
  ...T158,
  chavitin: 'עשיית החביתין', dam: 'הדם: קבלה, הולכה וזריקה', nituach: 'הניתוח וההדחה', haalaa: 'האברים למזבח', nisuch: 'הניסוך, החצוצרות והשיר',
  todah: 'כרטיס: תודה', asham: 'כרטיס: אשם', kinim: 'כרטיס: קינים',
  chotamot: 'לשכת החותמות', malbish: 'המלביש', avtinas: 'בית אבטינס', shayara: 'שיירת עצי המערכה',
});
export const ICONS = Object.freeze({ ...I158, chavitin: '🫓', dam: '🏺', nituach: '💧', haalaa: '🔥', nisuch: '🎺', todah: '🍞', asham: '🐏', kinim: '🕊', chotamot: '🔖', malbish: '👘', avtinas: '⚱', shayara: '🫏' });
export const REQ = Object.freeze({
  etzim: 'המערכה של מחר: עצים לבדיקה', tlaim: 'הטלה של מחר: בדיקה בדיר', kelim: 'המשמרת מתחילה: לסדר את הכלים',
  chotamot: 'בעלי קרבנות עם חותמות: נסכים', malbish: 'כהן בבגד קרוע: למלביש', avtinas: 'הקטורת אוזלת: לשחוק', shayara: 'משפחה מביאה עצים: לתכנן דרך',
});
export const ROLES = Object.freeze({
  learn1: { name: 'משמרת לימוד: השומר', seq: ['siyur', 'kiyor'] },
  learn2: { name: 'משמרת לימוד: התורם', seq: ['deshen', 'maaracha'] },
  shomer: { name: 'השומר', seq: ['siyur', 'kiyor'], seq2: ['siyur', 'kiyor', 'barkai'] },
  torem: { name: 'התורם', seq: ['deshen', 'maaracha'], seq2: ['deshen', 'tapuach', 'maaracha', 'maaracha2'] },
  molich: { name: 'המוליך', seq: null, seq2: ['payis', 'evarim'] },
  makriv: { name: 'המקריב', seq: null, seq2: null, seq3: ['dam', 'nituach', 'haalaa'] },
  segan: { name: 'הסגן', seq: null, seq2: null, seq3: ['chavitin', 'nisuch'] },
  memune: { name: 'הממונה', seq: R1, seq2: DAWN.filter((k) => R1.includes(k) || R2.includes(k)), seq3: DAWN },
});
export const RANK = Object.freeze({ STARS2: 15, STARS3: 40, S3: 3 });
/** the mastery seal of each new station (round 2): its feat, read from the station's own result (out.feat) */
export const FEATS = Object.freeze({
  chavitin: '12 חלות שוות', dam: 'ארבע מתנות בלי להעיר את החוט', nituach: 'כל הכלים צלולים ברשת הראשונה', haalaa: 'תשעה בלי עשן', nisuch: 'כל העזרה איתך',
  todah: 'ארבעה מגשים בלי טעות', asham: 'שתי הראיות בפעם הראשונה', kinim: 'שני החוקים בלי עצירה', chotamot: 'החשבון נסגר', malbish: 'כל כהן במידה שלו', avtinas: 'בקצב הממונה', shayara: 'בלי עצירה, בדרך הקצרה',
});
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';
const orderOf = (k) => { const i = DAWN.indexOf(k); return i < 0 ? 99 : i; };
const sortDawn = (a) => a.slice().sort((x, y) => orderOf(x) - orderOf(y));

export function freshH159() {
  const lv = {}, s3 = {}; for (const k of KINDS) { lv[k] = 1; s3[k] = {}; }
  return {
    v: 3, intro: 0, learned: 0, shifts: 0, cur: null, rank: 1, stars: 0, cards: 0, lv, s3,
    plays: {}, best: {}, seen: {}, firstUse: {}, feats: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
    req: null, reqN: 0, deliv: {}, roads: [], stock: 0,
  };
}
export const openAt = (rank) => DAWN.filter((k) => R1.includes(k) || (rank >= 2 && R2.includes(k)) || (rank >= 3 && R3.includes(k)));
export const cardsAt = (rank) => (rank >= 3 ? CARDS.slice() : rank >= 2 ? C158.slice() : ['olah']);
export const lishkotAt = (rank) => (rank >= 3 ? LISHKOT.slice() : rank >= 2 ? L158.slice() : []);
/** the rank-3 seals: the rank-2 stations with a 3★ visit (any level) — three are needed */
export function seals3(st) { return R2.filter((k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1); }
export function rankReady(st) {
  const r = st.rank | 0 || 1;
  if (r === 1) { const s3 = R1.filter((k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1).length; return (st.stars | 0) >= RANK.STARS2 && s3 >= RANK.S3; }
  if (r === 2) return (st.stars | 0) >= RANK.STARS3 && seals3(st).length >= RANK.S3;
  return false;
}
export function cardOf(st) { const c = cardsAt(st.rank | 0); return c[(st.cards | 0) % c.length]; }
const seqOf = (R, rank) => ((rank >= 3 && R.seq3) || (rank >= 2 && R.seq2) || R.seq || R.seq2 || R.seq3 || []).slice();
export function newShift(st, role, kind = 'regular', day = '') {
  const rank = st.rank | 0 || 1;
  if (String(role).startsWith('lishka:')) { const k = role.slice(7); return { role, kind: 'lishka', day, seq: [k], helper: [], i: 0, res: {}, mid: {}, link: {}, started: Date.now(), helped: [], rank }; }
  const R = ROLES[role] || ROLES.learn1;
  let seq = seqOf(R, rank).filter((k) => openAt(rank).includes(k));
  if (kind === 'short' && !String(role).startsWith('learn')) { const pick = st.choice && st.choice.short && seq.includes(st.choice.short) ? st.choice.short : seq[0]; seq = [pick]; }
  seq = sortDawn(seq);
  const card = cardOf(st); seq.push(card);
  const helper = openAt(rank).filter((k) => !seq.includes(k));
  const d = st.deliv || {};
  const link = { leaf: 0, ember: 0, air: 0, etzim: d.etzim ? d.etzim.q : 0, tlaim: d.tlaim ? 1 : 0, kelim: d.kelim ? 1 : 0, payis: null,
    nesachim: d.chotamot ? 1 : 0, begged: d.malbish ? 1 : 0, ketoret: d.avtinas ? 1 : 0, caravan: d.shayara ? d.shayara.q : 0 };
  if (link.caravan && !link.etzim) link.etzim = 1;   // (the caravan's wood reaches station 7 as the chamber's does)
  st.deliv = {};
  return { role, kind, day, seq, helper, i: 0, res: {}, mid: {}, link, started: Date.now(), helped: [], rank, card };
}
export function defaultRole(st) { if ((st.learned | 0) < 1) return 'learn1'; if ((st.learned | 0) < 2) return 'learn2'; return (st.choice && st.choice.role) || 'memune'; }
export function memuneOpen(st) { return openAt(st.rank | 0 || 1).every((k) => (st.s3[k] && (st.s3[k][1] | 0) > 0) || (st.lv[k] | 0) > 1); }
export function rolesOpen(st) { const r = st.rank | 0; return r >= 3 ? ['shomer', 'torem', 'molich', 'makriv', 'segan'] : r >= 2 ? ['shomer', 'torem', 'molich'] : ['shomer', 'torem']; }

export function createH159(save, env = {}) {
  const st = save && save.v === 3 ? save : freshH159();
  const F = freshH159(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  // (a child who played wave 2 keeps what he did there: rank, stars, levels, 3★ visits, learning, cards)
  if (env.from158 && !st.seen.from158) {
    const o = env.from158; st.seen.from158 = 1;
    for (const k of [...R1, ...R2, ...C158, ...L158]) { if (o.lv && o.lv[k]) st.lv[k] = Math.max(st.lv[k] | 0, o.lv[k] | 0); if (o.s3 && o.s3[k]) st.s3[k] = { ...o.s3[k], ...st.s3[k] }; }
    for (const q of ['learned', 'intro', 'rank', 'stars', 'cards', 'shifts']) st[q] = Math.max(st[q] | 0, o[q] | 0);
    for (const [id, b] of Object.entries(o.best || {})) st.best[id] = Math.max(st.best[id] | 0, b | 0);
    for (const [id, b] of Object.entries(o.plays || {})) st.plays[id] = Math.max(st.plays[id] | 0, b | 0);
  }
  const test = !!env.test;
  if (test) st.rank = 3;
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
    helperBefore(k) {
      const s = st.shift; if (!s) return [];
      const at = DAWN.includes(k) ? orderOf(k) : 99;
      return s.helper.filter((h) => orderOf(h) < at && !s.helped.includes(h));
    },
    helped(h) { const s = st.shift; if (s && !s.helped.includes(h)) s.helped.push(h); },
    mid(k, data) { const s = st.shift; if (!s) return null; if (data === undefined) return s.mid[k] || null; if (data === null) delete s.mid[k]; else s.mid[k] = data; return s.mid[k] || null; },
    link: () => (st.shift ? st.shift.link : { leaf: 0, ember: 0, air: 0 }),
    request: () => st.req,
    seals: () => seals3(st),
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
      if (out.feat && FEATS[k] && !st.feats[k]) { st.feats[k] = 1; out.featNew = FEATS[k]; }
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
        if (k === 'chavitin') s.link.chavitin = out.even ? 2 : 1;
        if (k === 'dam') s.link.dam = 1;
        if (k === 'nituach') s.link.nituach = 1;
        if (k === 'haalaa') s.link.haalaa = 1;
        if (k === 'nisuch') s.link.nisuch = 1;
        if (CARDS.includes(k)) st.cards = (st.cards | 0) + 1;
        if (LISHKOT.includes(k)) {
          st.deliv[k] = { q: out.q == null ? 1 : out.q, at: st.shifts | 0, layout: out.layout || null };
          if (k === 'avtinas') st.stock = Math.min(12, (st.stock | 0) + 1);
          if (k === 'shayara' && out.roads) st.roads = out.roads;
          if (st.req === k) st.req = null;
        }
        if (s.seq[s.i] === k) s.i++;
      }
      st.last = { id: m.id, k, stars, up, feat: out.featNew || null };
      st.cur = null;
      return { up, feat: out.featNew || null };
    },
    close() {
      const s = st.shift; if (!s) return null;
      const all3 = s.seq.every((k) => s.res[k] && s.res[k].stars >= 3);
      const sum = { role: s.role, seq: s.seq.slice(), res: { ...s.res }, all3, opened: [], rankUp: false, rank: st.rank | 0 };
      if (s.role === 'learn1' && (st.learned | 0) < 1) st.learned = 1;
      else if (s.role === 'learn2' && (st.learned | 0) < 2) { st.learned = 2; sum.opened.push('roles'); }
      for (const k of s.seq) { const r = s.res[k]; if (r && r.stars >= 3 && r.lv === (st.lv[k] | 0) - 1) sum.opened.push(k + ':' + st.lv[k]); }
      if (!test && rankReady(st)) { st.rank = (st.rank | 0) + 1; sum.rankUp = true; sum.rank = st.rank; sum.opened.push('rank' + st.rank); }
      if (memuneOpen(st) && !st.seen['memune' + (st.rank | 0)]) { st.seen['memune' + (st.rank | 0)] = 1; sum.opened.push('memune'); }
      if (s.kind !== 'lishka') st.shifts = (st.shifts | 0) + 1;
      // the next request (rank 2: the three chambers; rank 3: the six and the caravan), one at a time, in turn — at rank 3 the new
      // ones first (a rank-up's first request is its own new chamber)
      if ((st.rank | 0) >= 2 && !st.req && s.kind !== 'lishka') {
        const L = (st.rank | 0) >= 3 ? [...L3, ...L158] : L158.slice();
        st.req = L[(st.reqN | 0) % L.length]; st.reqN = (st.reqN | 0) + 1;
      }
      if (sum.rankUp && st.rank === 3) { st.req = 'chotamot'; st.reqN = 1; }
      st.lastShift = sum; st.shift = null; st.cur = null;
      return sum;
    },
    streak(n) { if (n > (st.streak | 0)) st.streak = n; return st.streak | 0; },
    flaw() { return 0; },
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.intro = 1;
      const needRank = R3.includes(off.k) || ['todah', 'asham', 'kinim'].includes(off.k) || L3.includes(off.k) ? 3 : R1.includes(off.k) || off.k === 'olah' ? 1 : 2;
      if ((st.rank | 0) < needRank) st.rank = needRank;
      if (LISHKOT.includes(off.k)) st.shift = newShift(st, 'lishka:' + off.k);
      else {
        const role = ['shomer', 'torem', 'molich', 'makriv', 'segan'].find((r) => seqOf(ROLES[r], 3).includes(off.k)) || 'shomer';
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
