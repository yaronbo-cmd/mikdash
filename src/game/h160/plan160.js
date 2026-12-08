/* ── build 160 ── h160/plan160.js — Phase B wave 4 = rank 4 "מומחה", the Heichal (docs/specs/shlav-b-he.md v4.4 §13.1 item 4, table 8.1;
 * the wave's detail docs/brainstorm/shlav-b-gal-4/ — nusach 1 (01) + the five fixes of nusach 2 (04) + the shichin of nusach 3 (05);
 * tools 9.0–9.3, both "מוכן לקוד: כן"). Pure. The wave-3 plan (h159/plan159.js) stays as it was; this one is its superset with its own
 * save (G.h160).
 *  · THE SHIFT: the morning's order of every open station — 1 → 2 → 4 → 5 → 6 → 7 → 8 → 9 → 3 → 10 → 13 → 11 → 12 → 14 → 15 → 17 → 18
 *    → 22 → 23 — then ONE work card. (Tamid 3:7 "לא היה שוחט השוחט עד ששומע קול שער הגדול שנפתח": the gate before the blood; Rambam
 *    Temidin 6:3: the inner altar and the five lamps after the zerika; 17 and 18 before the limbs go up, Rambam 6:4–5 — the end of the
 *    morning's order kept as wave 3 had it.) A station the child does not do is done by עוזר ההר, SEEN (≤ 3 s).
 *  · RANKS (§8): rank 4 opens with 80 stars in all AND 3★ in 3 DIFFERENT stations of rank 3 — three "חותמות מומחה". Rank 4 opens 10, 11,
 *    12, 17, 18, the cards חטאת and יולדת, the chambers לחם הפנים, בן אחיה, הנעילה, and layer 3's water works, השיחין and אמת המים.
 *  · ROLES (wave 4 §יג): השומר 1, 4, 9 · התורם 5, 6, 7, 8 · המוליך 2, 15 · המקריב 13, 14, 22 · הסגן 3, 23 · המדשן 10, 11, 12 (one run
 *    inside the Heichal) · בעל המחתה 17, 18 · הממונה all. The shift does not grow (wave 3's condition, kept: "no new mechanics, no longer
 *    shift").
 *  · THE CARD: the families in turn by the count; THE CHAMBERS and the water works: one request at a time, a bubble on the roles board. */
import { TITLES as T159, ICONS as I159, R1, R2, R3, CARDS as C159, LISHKOT as L159, L3, FEATS as F159 } from '../h159/plan159.js';

export { R1, R2, R3, L3 };
export const R4 = Object.freeze(['shaar', 'zahav', 'nerot', 'machta', 'magrefa']);
export const DAWN = Object.freeze(['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'chavitin', 'shaar', 'dam', 'zahav', 'nerot', 'nituach', 'evarim', 'machta', 'magrefa', 'haalaa', 'nisuch']);
export const C4 = Object.freeze(['chatat', 'yoledet']);
export const CARDS = Object.freeze([...C159, ...C4]);
export const L4 = Object.freeze(['lechem', 'benachiya', 'neilah', 'shichin', 'ama']);
export const LISHKOT = Object.freeze([...L159, ...L4]);
export const KINDS = Object.freeze([...DAWN, ...CARDS, ...LISHKOT]);
export const NUM = Object.freeze({ siyur: 1, payis: 2, chavitin: 3, kiyor: 4, deshen: 5, tapuach: 6, maaracha: 7, maaracha2: 8, barkai: 9, shaar: 10, zahav: 11, nerot: 12, dam: 13, nituach: 14, evarim: 15, machta: 17, magrefa: 18, haalaa: 22, nisuch: 23 });
export const TITLES = Object.freeze({
  ...T159,
  shaar: 'פתיחת השער הגדול', zahav: 'דישון מזבח הזהב', nerot: 'הטבת הנרות', machta: 'חתיית הגחלים במחתה', magrefa: 'זריקת המגרפה',
  chatat: 'כרטיס: חטאת יחיד', yoledet: 'כרטיס: יולדת',
  lechem: 'לשכת עושי לחם הפנים', benachiya: 'בן אחיה', neilah: 'הנעילה', shichin: 'השיחין של נחוניא', ama: 'אמת המים מעין עיטם',
});
export const ICONS = Object.freeze({ ...I159, shaar: '🗝', zahav: '✨', nerot: '🕎', machta: '🔥', magrefa: '📣', chatat: '☝', yoledet: '👶', lechem: '🍞', benachiya: '🍷', neilah: '🔐', shichin: '⛲', ama: '💧' });
export const REQ = Object.freeze({
  etzim: 'המערכה של מחר: עצים לבדיקה', tlaim: 'הטלה של מחר: בדיקה בדיר', kelim: 'המשמרת מתחילה: לסדר את הכלים',
  chotamot: 'בעלי קרבנות עם חותמות: נסכים', malbish: 'כהן בבגד קרוע: למלביש', avtinas: 'הקטורת אוזלת: לשחוק', shayara: 'משפחה מביאה עצים: לתכנן דרך',
  lechem: 'ערב שבת: לחם הפנים לשולחן', benachiya: 'כהן חלה במעיו: לבן אחיה', neilah: 'סוף היום: לנעול את השערים', shichin: 'הגשמים באים: שיחין לעולי הרגל', ama: 'המים לא מגיעים להר: לבדוק את האמה',
});
export const ROLES = Object.freeze({
  learn1: { name: 'משמרת לימוד: השומר', seq: ['siyur', 'kiyor'] },
  learn2: { name: 'משמרת לימוד: התורם', seq: ['deshen', 'maaracha'] },
  shomer: { name: 'השומר', seq: ['siyur', 'kiyor'], seq2: ['siyur', 'kiyor', 'barkai'] },
  torem: { name: 'התורם', seq: ['deshen', 'maaracha'], seq2: ['deshen', 'tapuach', 'maaracha', 'maaracha2'] },
  molich: { name: 'המוליך', seq: null, seq2: ['payis', 'evarim'] },
  makriv: { name: 'המקריב', seq: null, seq2: null, seq3: ['dam', 'nituach', 'haalaa'] },
  segan: { name: 'הסגן', seq: null, seq2: null, seq3: ['chavitin', 'nisuch'] },
  madshen: { name: 'המדשן', seq: null, seq2: null, seq3: null, seq4: ['shaar', 'zahav', 'nerot'] },
  machtah: { name: 'בעל המחתה', seq: null, seq2: null, seq3: null, seq4: ['machta', 'magrefa'] },
  memune: { name: 'הממונה', seq: R1, seq2: DAWN.filter((k) => R1.includes(k) || R2.includes(k)), seq3: DAWN.filter((k) => !R4.includes(k)), seq4: DAWN },
});
export const ROLE_KEYS = Object.freeze(['shomer', 'torem', 'molich', 'makriv', 'segan', 'madshen', 'machtah']);
export const RANK = Object.freeze({ STARS2: 15, STARS3: 40, STARS4: 80, S3: 3 });
/** the mastery seal of each new kind (wave 3's way): its feat, read from the act's own result (out.feat) */
export const FEATS = Object.freeze({
  ...F159,
  shaar: 'קול אחד עד יריחו', zahav: 'שלושה צלצולים בלי שריטה', nerot: 'מזיגת זהב', machta: 'כקב ולא יותר', magrefa: 'הקול המלא',
  chatat: 'ארבע קרנות בלי עצירה', yoledet: 'מה שהביאה, בפעם הראשונה', lechem: 'שתים־עשרה שלמות', benachiya: 'המדף כולו נכון', neilah: 'ונעל מבפנים', shichin: 'השרברובין של נחוניא', ama: 'בשלוש פתיחות',
});
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';
const orderOf = (k) => { const i = DAWN.indexOf(k); return i < 0 ? 99 : i; };
const sortDawn = (a) => a.slice().sort((x, y) => orderOf(x) - orderOf(y));
const has3 = (st, k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1;

export function freshH160() {
  const lv = {}, s3 = {}; for (const k of KINDS) { lv[k] = 1; s3[k] = {}; }
  return {
    v: 4, intro: 0, learned: 0, shifts: 0, cur: null, rank: 1, stars: 0, cards: 0, lv, s3,
    plays: {}, best: {}, seen: {}, firstUse: {}, feats: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
    req: null, reqN: 0, deliv: {}, roads: [], stock: 0, channels: [], shelf: {}, lamps: null,
  };
}
export const openAt = (rank) => DAWN.filter((k) => R1.includes(k) || (rank >= 2 && R2.includes(k)) || (rank >= 3 && R3.includes(k)) || (rank >= 4 && R4.includes(k)));
export const cardsAt = (rank) => (rank >= 4 ? CARDS.slice() : rank >= 3 ? C159.slice() : rank >= 2 ? ['olah', 'shelamim', 'mincha'] : ['olah']);
export const lishkotAt = (rank) => (rank >= 4 ? LISHKOT.slice() : rank >= 3 ? L159.slice() : rank >= 2 ? ['etzim', 'tlaim', 'kelim'] : []);
/** the rank-3 seals (rank-2 stations with a 3★ visit) and the rank-4 seals (rank-3 stations with a 3★ visit) — three are needed */
export function seals3(st) { return R2.filter((k) => has3(st, k)); }
export function seals4(st) { return R3.filter((k) => has3(st, k)); }
export function rankReady(st) {
  const r = st.rank | 0 || 1;
  if (r === 1) return (st.stars | 0) >= RANK.STARS2 && R1.filter((k) => has3(st, k)).length >= RANK.S3;
  if (r === 2) return (st.stars | 0) >= RANK.STARS3 && seals3(st).length >= RANK.S3;
  if (r === 3) return (st.stars | 0) >= RANK.STARS4 && seals4(st).length >= RANK.S3;
  return false;
}
export function cardOf(st) { const c = cardsAt(st.rank | 0); return c[(st.cards | 0) % c.length]; }
const seqOf = (R, rank) => ((rank >= 4 && R.seq4) || (rank >= 3 && R.seq3) || (rank >= 2 && R.seq2) || R.seq || R.seq2 || R.seq3 || R.seq4 || []).slice();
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
    nesachim: d.chotamot ? 1 : 0, begged: d.malbish ? 1 : 0, ketoret: d.avtinas ? 1 : 0, caravan: d.shayara ? d.shayara.q : 0,
    lechem: d.lechem ? 1 : 0, healed: d.benachiya ? 1 : 0, locked: d.neilah ? 1 : 0, wells: d.shichin ? d.shichin.q : 0, flow: d.ama ? 1 : 0 };
  if (link.caravan && !link.etzim) link.etzim = 1;   // (the caravan's wood reaches station 7 as the chamber's does)
  st.deliv = {};
  return { role, kind, day, seq, helper, i: 0, res: {}, mid: {}, link, started: Date.now(), helped: [], rank, card };
}
export function defaultRole(st) { if ((st.learned | 0) < 1) return 'learn1'; if ((st.learned | 0) < 2) return 'learn2'; return (st.choice && st.choice.role) || 'memune'; }
export function memuneOpen(st) { return openAt(st.rank | 0 || 1).every((k) => (st.s3[k] && (st.s3[k][1] | 0) > 0) || (st.lv[k] | 0) > 1); }
export function rolesOpen(st) { const r = st.rank | 0; return r >= 4 ? ROLE_KEYS.slice() : r >= 3 ? ROLE_KEYS.slice(0, 5) : r >= 2 ? ROLE_KEYS.slice(0, 3) : ROLE_KEYS.slice(0, 2); }
const needRankOf = (k) => (R4.includes(k) || C4.includes(k) || L4.includes(k) ? 4 : R3.includes(k) || ['todah', 'asham', 'kinim'].includes(k) || L3.includes(k) ? 3 : R1.includes(k) || k === 'olah' ? 1 : 2);

export function createH160(save, env = {}) {
  const st = save && save.v === 4 ? save : freshH160();
  const F = freshH160(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  // (a child who played wave 3 keeps what he did there: rank, stars, levels, 3★ visits, learning, cards, the caravan's roads, the stock)
  if (env.from159 && !st.seen.from159) {
    const o = env.from159; st.seen.from159 = 1;
    for (const k of KINDS) { if (o.lv && o.lv[k]) st.lv[k] = Math.max(st.lv[k] | 0, o.lv[k] | 0); if (o.s3 && o.s3[k]) st.s3[k] = { ...o.s3[k], ...st.s3[k] }; }
    for (const q of ['learned', 'intro', 'rank', 'stars', 'cards', 'shifts', 'stock']) st[q] = Math.max(st[q] | 0, o[q] | 0);
    if (Array.isArray(o.roads) && !st.roads.length) st.roads = o.roads.slice();
    for (const [id, b] of Object.entries(o.best || {})) st.best[id] = Math.max(st.best[id] | 0, b | 0);
    for (const [id, b] of Object.entries(o.plays || {})) st.plays[id] = Math.max(st.plays[id] | 0, b | 0);
    for (const k of Object.keys(o.feats || {})) st.feats[k] = 1;
  }
  const test = !!env.test;
  if (test) st.rank = 4;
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
    seals: () => ((st.rank | 0) >= 3 ? seals4(st) : seals3(st)),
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
        for (const q of ['dam', 'nituach', 'haalaa', 'nisuch', 'zahav', 'machta', 'magrefa']) if (k === q) s.link[q] = 1;
        if (k === 'shaar') s.link.shaar = out.one ? 2 : 1;          // (the gate's one voice: the slaughterer heard it)
        if (k === 'nerot') { s.link.nerot = 1; if (out.lamps) st.lamps = out.lamps; }   // (the lamps as he left them: the evening's peek)
        if (CARDS.includes(k)) st.cards = (st.cards | 0) + 1;
        if (LISHKOT.includes(k)) {
          st.deliv[k] = { q: out.q == null ? 1 : out.q, at: st.shifts | 0, layout: out.layout || null };
          if (k === 'avtinas') st.stock = Math.min(12, (st.stock | 0) + 1);
          if (k === 'shayara' && out.roads) st.roads = out.roads;
          if (k === 'shichin' && out.channels) st.channels = out.channels;
          if (k === 'benachiya' && out.shelf) st.shelf = out.shelf;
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
      // the next request, one at a time, in turn — the newest rank's chambers first (a rank-up's first request is its own new chamber)
      if ((st.rank | 0) >= 2 && !st.req && s.kind !== 'lishka') {
        const r = st.rank | 0, L = r >= 4 ? [...L4, ...L3, 'etzim', 'tlaim', 'kelim'] : r >= 3 ? [...L3, 'etzim', 'tlaim', 'kelim'] : ['etzim', 'tlaim', 'kelim'];
        st.req = L[(st.reqN | 0) % L.length]; st.reqN = (st.reqN | 0) + 1;
      }
      if (sum.rankUp && st.rank === 3) { st.req = 'chotamot'; st.reqN = 1; }
      if (sum.rankUp && st.rank === 4) { st.req = 'lechem'; st.reqN = 1; }
      st.lastShift = sum; st.shift = null; st.cur = null;
      return sum;
    },
    streak(n) { if (n > (st.streak | 0)) st.streak = n; return st.streak | 0; },
    flaw() { return 0; },
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.intro = 1;
      const need = needRankOf(off.k); if ((st.rank | 0) < need) st.rank = need;
      if (LISHKOT.includes(off.k)) st.shift = newShift(st, 'lishka:' + off.k);
      else {
        const role = ROLE_KEYS.find((r) => seqOf(ROLES[r], 4).includes(off.k)) || 'shomer';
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
