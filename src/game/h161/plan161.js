/* ── build 161 ── h161/plan161.js — Phase B wave 5 = rank 5 "מצטיין המשמרת", the peak (docs/specs/shlav-b-he.md v4.4 §13.1 item 5,
 * table 8.1; the wave's detail docs/brainstorm/shlav-b-gal-5/ — nusach 1 (01) + the fixes of nusach 2 (04), 04 wins; tools 9.0–9.5,
 * both "מוכן לקוד: כן"). Pure. The wave-4 plan (h160/plan160.js) stays as it was; this one is its superset with its own save (G.h161).
 *  · THE SHIFT: the morning's order of every open station, the end of the morning by Rambam Temidin 6:4–5 (the spec's chosen order):
 *    … 15 → 16 the Gazit (Tamid 5:1–2: the lots for the ketoret, after the limbs are laid on the kevesh) → 17 → 19 → 20 → 18 → 22 →
 *    21 → 23; then 24, the menorah in the evening (Tamid 6:1; Rambam 6:11: the afternoon's own short order). Then ONE work card.
 *    A station the child does not do is done by עוזר ההר, SEEN (≤ 3 s).
 *  · THE LINKS (the wave's heart, nusach 2 §7): 17 → 19 (what spilled from the machta is missing on the altar), 19 → 20 (the bed: how
 *    even, and where it is hot), 12 → 24 (the lamps as the morning left them), the shift → 16 (the clue "who did X today"), 16's
 *    winners → never new again (st.zachu).
 *  · RANKS (§8): rank 5 opens with 140 stars in all AND 3★ in 3 DIFFERENT stations of rank 4 — three "חותמות מצטיין".
 *  · ROLES (§יג): wave 4's, and: בעל הקטורת 16, 19, 20 (the peak role); המדשן gains 24 (the menorah, morning and evening); בין הערביים
 *    13, 22, 23, 24 (the afternoon: no deshen, no fires, no lots — Rambam 6:11); 21 is said by every morning role at rank 5 (all the
 *    priests on the steps); הממונה all. The shift does not grow by more than one station (wave 3's condition).
 *  · THE CARD and THE CHAMBERS: as before, one request at a time; rank 5's chambers first. */
import { TITLES as T160, ICONS as I160, R1, R2, R3, R4, L3, L4, CARDS as C160, LISHKOT as L160, FEATS as F160 } from '../h160/plan160.js';

export { R1, R2, R3, R4, L3, L4 };
export const R5 = Object.freeze(['gazit', 'tzvira', 'haktara', 'birkat', 'menorah']);
export const DAWN = Object.freeze(['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'chavitin', 'shaar', 'dam', 'zahav', 'nerot', 'nituach', 'evarim', 'gazit', 'machta', 'tzvira', 'haktara', 'magrefa', 'haalaa', 'birkat', 'nisuch', 'menorah']);
export const C5 = Object.freeze(['nazir', 'metzora', 'bechor', 'tzeruf']);
export const CARDS = Object.freeze([...C160, ...C5]);
export const L5 = Object.freeze(['parochet', 'karoz', 'drachim', 'tzon']);
export const LISHKOT = Object.freeze([...L160, ...L5]);
export const KINDS = Object.freeze([...DAWN, ...CARDS, ...LISHKOT]);
export const NUM = Object.freeze({ siyur: 1, payis: 2, chavitin: 3, kiyor: 4, deshen: 5, tapuach: 6, maaracha: 7, maaracha2: 8, barkai: 9, shaar: 10, zahav: 11, nerot: 12, dam: 13, nituach: 14, evarim: 15, gazit: 16, machta: 17, magrefa: 18, tzvira: 19, haktara: 20, birkat: 21, haalaa: 22, nisuch: 23, menorah: 24 });
export const TITLES = Object.freeze({
  ...T160,
  gazit: 'לשכת הגזית: חדשים לקטורת', tzvira: 'צבירת הגחלים', haktara: 'הקטרת הקטורת', birkat: 'ברכת כהנים', menorah: 'המנורה בערב',
  nazir: 'כרטיס: נזיר', metzora: 'כרטיס: מצורע', bechor: 'כרטיס: בכור ומעשר', tzeruf: 'כרטיס: צירופים',
  parochet: 'לשכת הפרוכות', karoz: 'הכרוז', drachim: 'תיקון הדרכים וציון הקברות', tzon: 'הצאן לשער הצאן',
});
export const ICONS = Object.freeze({ ...I160, gazit: '🎲', tzvira: '🟠', haktara: '💨', birkat: '🙌', menorah: '🕯', nazir: '✂', metzora: '👂', bechor: '🐂', tzeruf: '🧩', parochet: '🧵', karoz: '📢', drachim: '🛣', tzon: '🐑' });
export const REQ = Object.freeze({
  ...{ etzim: 'המערכה של מחר: עצים לבדיקה', tlaim: 'הטלה של מחר: בדיקה בדיר', kelim: 'המשמרת מתחילה: לסדר את הכלים',
    chotamot: 'בעלי קרבנות עם חותמות: נסכים', malbish: 'כהן בבגד קרוע: למלביש', avtinas: 'הקטורת אוזלת: לשחוק', shayara: 'משפחה מביאה עצים: לתכנן דרך',
    lechem: 'ערב שבת: לחם הפנים לשולחן', benachiya: 'כהן חלה במעיו: לבן אחיה', neilah: 'סוף היום: לנעול את השערים', shichin: 'הגשמים באים: שיחין לעולי הרגל', ama: 'המים לא מגיעים להר: לבדוק את האמה' },
  parochet: 'הפרוכת נקרעה: לתקן לפני השבת', karoz: 'המשמרת מתחלפת: הכרוז קורא', drachim: 'חמישה עשר באדר: הדרכים לעולי הרגל', tzon: 'עדר לקרבנות: מן השדה לשער הצאן',
});
export const ROLES = Object.freeze({
  learn1: { name: 'משמרת לימוד: השומר', seq: ['siyur', 'kiyor'] },
  learn2: { name: 'משמרת לימוד: התורם', seq: ['deshen', 'maaracha'] },
  shomer: { name: 'השומר', seq: ['siyur', 'kiyor'], seq2: ['siyur', 'kiyor', 'barkai'], seq5: ['siyur', 'kiyor', 'barkai', 'birkat'] },
  torem: { name: 'התורם', seq: ['deshen', 'maaracha'], seq2: ['deshen', 'tapuach', 'maaracha', 'maaracha2'], seq5: ['deshen', 'tapuach', 'maaracha', 'maaracha2', 'birkat'] },
  molich: { name: 'המוליך', seq: null, seq2: ['payis', 'evarim'], seq5: ['payis', 'evarim', 'birkat'] },
  makriv: { name: 'המקריב', seq: null, seq2: null, seq3: ['dam', 'nituach', 'haalaa'], seq5: ['dam', 'nituach', 'haalaa', 'birkat'] },
  segan: { name: 'הסגן', seq: null, seq2: null, seq3: ['chavitin', 'nisuch'], seq5: ['chavitin', 'birkat', 'nisuch'] },
  madshen: { name: 'המדשן', seq: null, seq2: null, seq3: null, seq4: ['shaar', 'zahav', 'nerot'], seq5: ['shaar', 'zahav', 'nerot', 'birkat', 'menorah'] },
  machtah: { name: 'בעל המחתה', seq: null, seq2: null, seq3: null, seq4: ['machta', 'magrefa'], seq5: ['machta', 'magrefa', 'birkat'] },
  ketoret: { name: 'בעל הקטורת', seq: null, seq2: null, seq3: null, seq4: null, seq5: ['gazit', 'tzvira', 'haktara', 'birkat'] },
  erev: { name: 'בין הערביים', seq: null, seq2: null, seq3: null, seq4: null, seq5: ['dam', 'haalaa', 'nisuch', 'menorah'] },
  memune: { name: 'הממונה', seq: R1, seq2: DAWN.filter((k) => R1.includes(k) || R2.includes(k)), seq3: DAWN.filter((k) => !R4.includes(k) && !R5.includes(k)), seq4: DAWN.filter((k) => !R5.includes(k)), seq5: DAWN },
});
export const ROLE_KEYS = Object.freeze(['shomer', 'torem', 'molich', 'makriv', 'segan', 'madshen', 'machtah', 'ketoret', 'erev']);
export const RANK = Object.freeze({ STARS2: 15, STARS3: 40, STARS4: 80, STARS5: 140, S3: 3 });
export const FEATS = Object.freeze({
  ...F160,
  gazit: 'החדשים בלי טעות', tzvira: 'נשימה אחת', haktara: 'עמוד ישר', birkat: 'כולם רואים', menorah: 'בלי שכבה אחת',
  nazir: 'השער תחת הדוד', metzora: 'שבע הזאות', bechor: 'כנגד היסוד', tzeruf: 'הסדר כמו בספר', parochet: 'עשרים וארבעה חוטין', karoz: 'שלוש פרסאות', drachim: 'הדרך פנויה', tzon: 'כל הטלאים',
});
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';
const orderOf = (k) => { const i = DAWN.indexOf(k); return i < 0 ? 99 : i; };
const sortDawn = (a) => a.slice().sort((x, y) => orderOf(x) - orderOf(y));
const has3 = (st, k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1;

export function freshH161() {
  const lv = {}, s3 = {}; for (const k of KINDS) { lv[k] = 1; s3[k] = {}; }
  return {
    v: 5, intro: 0, learned: 0, shifts: 0, cur: null, rank: 1, stars: 0, cards: 0, lv, s3,
    plays: {}, best: {}, seen: {}, firstUse: {}, feats: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
    req: null, reqN: 0, deliv: {}, roads: [], stock: 0, channels: [], shelf: {}, lamps: null,
    zachu: [], graves: [], flock: 0, peak: 0,
  };
}
export const openAt = (rank) => DAWN.filter((k) => R1.includes(k) || (rank >= 2 && R2.includes(k)) || (rank >= 3 && R3.includes(k)) || (rank >= 4 && R4.includes(k)) || (rank >= 5 && R5.includes(k)));
export const cardsAt = (rank) => (rank >= 5 ? CARDS.slice() : rank >= 4 ? C160.slice() : rank >= 3 ? C160.filter((c) => !['chatat', 'yoledet'].includes(c)) : rank >= 2 ? ['olah', 'shelamim', 'mincha'] : ['olah']);
export const lishkotAt = (rank) => (rank >= 5 ? LISHKOT.slice() : rank >= 4 ? L160.slice() : rank >= 3 ? L160.filter((k) => !L4.includes(k)) : rank >= 2 ? ['etzim', 'tlaim', 'kelim'] : []);
export function seals3(st) { return R2.filter((k) => has3(st, k)); }
export function seals4(st) { return R3.filter((k) => has3(st, k)); }
/** the rank-5 seals "חותמות מצטיין": rank-4 stations with a 3★ visit — three are needed */
export function seals5(st) { return R4.filter((k) => has3(st, k)); }
export function rankReady(st) {
  const r = st.rank | 0 || 1;
  if (r === 1) return (st.stars | 0) >= RANK.STARS2 && R1.filter((k) => has3(st, k)).length >= RANK.S3;
  if (r === 2) return (st.stars | 0) >= RANK.STARS3 && seals3(st).length >= RANK.S3;
  if (r === 3) return (st.stars | 0) >= RANK.STARS4 && seals4(st).length >= RANK.S3;
  if (r === 4) return (st.stars | 0) >= RANK.STARS5 && seals5(st).length >= RANK.S3;
  return false;
}
export function cardOf(st) { const c = cardsAt(st.rank | 0); return c[(st.cards | 0) % c.length]; }
export const seqOf = (R, rank) => ((rank >= 5 && R.seq5) || (rank >= 4 && R.seq4) || (rank >= 3 && R.seq3) || (rank >= 2 && R.seq2) || R.seq || R.seq2 || R.seq3 || R.seq4 || R.seq5 || []).slice();
/** what the lots' circle sees from the shift: the stations done so far (by the child or by עוזר ההר) */
const today = (s) => (s ? [...Object.keys(s.res || {}), ...(s.helped || [])] : []);
export function newShift(st, role, kind = 'regular', day = '') {
  const rank = st.rank | 0 || 1;
  if (String(role).startsWith('lishka:')) { const k = role.slice(7); return { role, kind: 'lishka', day, seq: [k], helper: [], i: 0, res: {}, mid: {}, link: {}, started: Date.now(), helped: [], rank }; }
  const R = ROLES[role] || ROLES.learn1;
  let seq = seqOf(R, rank).filter((k) => openAt(rank).includes(k));
  if (kind === 'short' && !String(role).startsWith('learn')) { const pick = st.choice && st.choice.short && seq.includes(st.choice.short) ? st.choice.short : seq[0]; seq = [pick]; }
  seq = sortDawn(seq);
  const card = cardOf(st); seq.push(card);
  const evening = role === 'erev';
  const helper = openAt(rank).filter((k) => !seq.includes(k) && (!evening || ['dam', 'haalaa', 'nisuch', 'menorah'].includes(k)));
  const d = st.deliv || {};
  const link = { leaf: 0, ember: 0, air: 0, etzim: d.etzim ? d.etzim.q : 0, tlaim: d.tlaim ? 1 : 0, kelim: d.kelim ? 1 : 0, payis: null,
    nesachim: d.chotamot ? 1 : 0, begged: d.malbish ? 1 : 0, ketoret: d.avtinas ? 1 : 0, caravan: d.shayara ? d.shayara.q : 0,
    lechem: d.lechem ? 1 : 0, healed: d.benachiya ? 1 : 0, locked: d.neilah ? 1 : 0, wells: d.shichin ? d.shichin.q : 0, flow: d.ama ? 1 : 0,
    mended: d.parochet ? 1 : 0, called: d.karoz ? 1 : 0, roadsOk: d.drachim ? 1 : 0, flock: d.tzon ? d.tzon.q : 0, evening };
  if (link.caravan && !link.etzim) link.etzim = 1;
  st.deliv = {};
  return { role, kind, day, seq, helper, i: 0, res: {}, mid: {}, link, started: Date.now(), helped: [], rank, card };
}
export function defaultRole(st) { if ((st.learned | 0) < 1) return 'learn1'; if ((st.learned | 0) < 2) return 'learn2'; if (st.peak === 1) return 'ketoret'; return (st.choice && st.choice.role) || 'memune'; }
export function memuneOpen(st) { return openAt(st.rank | 0 || 1).every((k) => (st.s3[k] && (st.s3[k][1] | 0) > 0) || (st.lv[k] | 0) > 1); }
export function rolesOpen(st) { const r = st.rank | 0; return r >= 5 ? ROLE_KEYS.slice() : r >= 4 ? ROLE_KEYS.slice(0, 7) : r >= 3 ? ROLE_KEYS.slice(0, 5) : r >= 2 ? ROLE_KEYS.slice(0, 3) : ROLE_KEYS.slice(0, 2); }
const needRankOf = (k) => (R5.includes(k) || C5.includes(k) || L5.includes(k) ? 5 : R4.includes(k) || ['chatat', 'yoledet'].includes(k) || L4.includes(k) ? 4 : R3.includes(k) || ['todah', 'asham', 'kinim'].includes(k) || L3.includes(k) ? 3 : R1.includes(k) || k === 'olah' ? 1 : 2);

export function createH161(save, env = {}) {
  const st = save && save.v === 5 ? save : freshH161();
  const F = freshH161(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  // (a child who played wave 4 keeps what he did there: rank, stars, levels, 3★ visits, learning, cards, roads, stock, lamps, shelf)
  if (env.from160 && !st.seen.from160) {
    const o = env.from160; st.seen.from160 = 1;
    for (const k of KINDS) { if (o.lv && o.lv[k]) st.lv[k] = Math.max(st.lv[k] | 0, o.lv[k] | 0); if (o.s3 && o.s3[k]) st.s3[k] = { ...o.s3[k], ...st.s3[k] }; }
    for (const q of ['learned', 'intro', 'rank', 'stars', 'cards', 'shifts', 'stock']) st[q] = Math.max(st[q] | 0, o[q] | 0);
    for (const q of ['roads', 'channels']) if (Array.isArray(o[q]) && !st[q].length) st[q] = o[q].slice();
    if (o.shelf && !Object.keys(st.shelf).length) st.shelf = { ...o.shelf };
    if (o.lamps && !st.lamps) st.lamps = o.lamps.slice();
    for (const [id, b] of Object.entries(o.best || {})) st.best[id] = Math.max(st.best[id] | 0, b | 0);
    for (const [id, b] of Object.entries(o.plays || {})) st.plays[id] = Math.max(st.plays[id] | 0, b | 0);
    for (const k of Object.keys(o.feats || {})) st.feats[k] = 1;
  }
  const test = !!env.test;
  if (test) st.rank = 5;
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
    begin(role, kind, day) { if (st.shift && st.shift.i < st.shift.seq.length) return st.shift; st.shift = newShift(st, role || defaultRole(st), kind || 'regular', day || ''); st.cur = null; if (st.peak === 1 && st.shift.role === 'ketoret') st.peak = 2; return st.shift; },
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
    /** what wave 5's stations take from before: the machta's quality (17 → 19), the bed (19 → 20), the morning lamps (12 → 24),
     *  the shift so far and the past winners (→ 16) */
    feed: () => { const s = st.shift, L = (s && s.link) || {}; return { q: L.machtaQ == null ? 1 : L.machtaQ, bed: L.bed || null, morning: st.lamps || null, today: today(s), zachu: (st.zachu || []).slice() }; },
    request: () => st.req,
    seals: () => ((st.rank | 0) >= 4 ? seals5(st) : (st.rank | 0) >= 3 ? seals4(st) : seals3(st)),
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
        for (const q of ['dam', 'nituach', 'haalaa', 'nisuch', 'zahav', 'machta', 'magrefa', 'birkat']) if (k === q) s.link[q] = 1;
        if (k === 'machta') s.link.machtaQ = 0.6 + 0.4 * (stars / 3);          // (17 → 19: what spilled from the pan is missing on the altar)
        if (k === 'tzvira') s.link.bed = out.bed || null;                       // (19 → 20: the bed as he left it)
        if (k === 'haktara') s.link.column = out.column ? 1 : 0;
        if (k === 'gazit' && out.winner) { s.link.winner = out.winner; if (!st.zachu.includes(out.winner)) st.zachu.push(out.winner); }
        if (k === 'shaar') s.link.shaar = out.one ? 2 : 1;
        if (k === 'nerot') { s.link.nerot = 1; if (out.lamps) st.lamps = out.lamps; }
        if (k === 'menorah') s.link.menorah = 1;
        if (CARDS.includes(k)) st.cards = (st.cards | 0) + 1;
        if (LISHKOT.includes(k)) {
          st.deliv[k] = { q: out.q == null ? (stars >= 3 ? 1 : 0.6) : out.q, at: st.shifts | 0, layout: out.layout || null };
          if (k === 'avtinas') st.stock = Math.min(12, (st.stock | 0) + 1);
          if (k === 'shayara' && out.roads) st.roads = out.roads;
          if (k === 'shichin' && out.channels) st.channels = out.channels;
          if (k === 'benachiya' && out.shelf) st.shelf = out.shelf;
          if (k === 'drachim') st.graves = (st.graves || []).concat([st.shifts | 0]).slice(-6);
          if (k === 'tzon') st.flock = (st.flock | 0) + (out.lambs | 0);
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
      if ((st.rank | 0) >= 2 && !st.req && s.kind !== 'lishka') {
        const r = st.rank | 0, base3 = ['etzim', 'tlaim', 'kelim'];
        const L = r >= 5 ? [...L5, ...L4, ...L3, ...base3] : r >= 4 ? [...L4, ...L3, ...base3] : r >= 3 ? [...L3, ...base3] : base3;
        st.req = L[(st.reqN | 0) % L.length]; st.reqN = (st.reqN | 0) + 1;
      }
      if (sum.rankUp && st.rank === 3) { st.req = 'chotamot'; st.reqN = 1; }
      if (sum.rankUp && st.rank === 4) { st.req = 'lechem'; st.reqN = 1; }
      if (sum.rankUp && st.rank === 5) { st.req = 'parochet'; st.reqN = 1; st.peak = 1; }   // (the next shift opens with his first ketoret)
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
        const role = ROLE_KEYS.find((r) => seqOf(ROLES[r], 5).includes(off.k)) || 'shomer';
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
