/* ── build 162 ── h162/plan162.js — Phase B wave 6 = THE CALENDAR (docs/specs/shlav-b-he.md v4.4 §2, §5, §13.1 item 6; the wave's
 * detail docs/brainstorm/shlav-b-gal-6/ — nusach 1 (01) + nusach 2 (04) + the four fixes (06), the later wins; tools 9.0–9.5, both
 * "מוכן לקוד: כן"; build conditions 07). Pure. The wave-5 plan (h161/plan161.js) stays as it was; this one is its superset with its own
 * save (G.h162), and ONE new thing: THE DAY (`yom`, one parameter — cal162.js) — the closing rule of Shabbat plugs in at one place.
 *  · THE DAY adds to the shift (condition 1: the regular shift does not grow by more than one station or ONE public card):
 *    ערב שבת = the six blasts, last (the Friday shift ends with them) · Shabbat ("השבת שהייתה במקדש") = the bread, the musaf and the
 *    division — INSTEAD of the private card · ראש חודש = the great musaf, a PUBLIC card instead of the private one; in the evening a
 *    request on the board: the masuot (layer 3) · ערב פסח = the three kitot · ליל ט"ז = the omer · חול המועד = the regel queue (and
 *    Sukkot's two cups), and a request: the family's regel strip · חנוכה = the jug (and on RC, which replaces the card, the jug rides
 *    along; a Friday keeps its blasts and Shabbat its three — nothing is lost, the altar grows by shifts played).
 *  · Learning shifts get no day items (the first two shifts stay what they are).
 *  · CHANUKAH'S ALTAR grows by shifts PLAYED in Chanukah, not by days (condition 2): st.altar = { y: Hebrew year, n: courses laid }.
 *  · No reward for coming in, no streak, nothing lost by a missed day. */
import { TITLES as T161, ICONS as I161, REQ as REQ161, FEATS as F161, ROLES, ROLE_KEYS, RANK, R1, R2, R3, R4, R5, L3, L4, L5, C5, DAWN, CARDS, LISHKOT, newShift as newShift161, defaultRole, memuneOpen, rolesOpen, seqOf, seals3, seals4, seals5, rankReady, openAt } from '../h161/plan161.js';
import { DAYS, itemsOf, kindOf, perekOf } from './cal162.js';

export { ROLES, ROLE_KEYS, RANK, R1, R2, R3, R4, R5, L3, L4, L5, C5, DAWN, CARDS, LISHKOT, defaultRole, memuneOpen, rolesOpen, seqOf, seals3, seals4, seals5, openAt };
/** the day's minigames (stations / public cards) and the two day requests (from the board, like a chamber) */
export const YOMI = Object.freeze(['tekiot', 'panim', 'musafs', 'chaluka', 'musafrc', 'kitot', 'omer', 'regel', 'sefalim', 'pach']);
export const YREQ = Object.freeze(['masuot', 'regluach']);
export const KINDS161 = Object.freeze([...DAWN, ...CARDS, ...LISHKOT]);
export const KINDS = Object.freeze([...KINDS161, ...YOMI, ...YREQ]);
export const TITLES = Object.freeze({
  ...T161,
  tekiot: 'שש התקיעות', panim: 'חילוף לחם הפנים', musafs: 'מוסף שבת והשיר', chaluka: 'חלוקת הלחם לפי הלוח', musafrc: 'כרטיס ציבור: המוסף הגדול',
  kitot: 'פסח: שלוש כתות', omer: 'העומר', regel: 'תור הרגל', sefalim: 'סוכות: שני הספלים', pach: 'חנוכה: הפך',
  masuot: 'המשואות', regluach: 'לוח הרגל של המשפחה',
});
export const ICONS = Object.freeze({ ...I161, tekiot: '📯', panim: '🍞', musafs: '🎶', chaluka: '🤲', musafrc: '🐂', kitot: '🥈', omer: '🌾', regel: '👨‍👩‍👧', sefalim: '🫗', pach: '🏺', masuot: '🔥', regluach: '🗓' });
export const REQ = Object.freeze({ ...REQ161, masuot: 'ראש חודש: הסהר נראה. להשיא משואות', regluach: 'משפחה עולה לרגל: לתכנן את ימי החג' });
export const FEATS = Object.freeze({ ...F161, tekiot: 'כל העיר שמעה', panim: 'לפני תמיד', musafs: 'מקהלה מלאה', chaluka: 'כל חלה במקומה', musafrc: 'בצעד אחד', kitot: 'ההלל מלא', omer: 'כשלג', regel: 'ראו חיבתכם', sefalim: 'כלין בבת אחת', pach: 'בחותמו של כהן גדול', masuot: 'כל הגולה', regluach: 'שמחה בכל יום' });
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';
const has3 = (st, k) => Object.values(st.s3[k] || {}).some((n) => (n | 0) > 0) || (st.lv[k] | 0) > 1;
const needRankOf = (k) => (YOMI.includes(k) || YREQ.includes(k) ? 1 : R5.includes(k) || C5.includes(k) || L5.includes(k) ? 5 : R4.includes(k) || ['chatat', 'yoledet'].includes(k) || L4.includes(k) ? 4 : R3.includes(k) || ['todah', 'asham', 'kinim'].includes(k) || L3.includes(k) ? 3 : R1.includes(k) || k === 'olah' ? 1 : 2);
const hebYear = (d) => { try { return new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric', timeZone: 'Asia/Jerusalem' }).format(d) | 0; } catch (e) { return d.getUTCFullYear(); } };

export function freshH162() {
  const lv = {}, s3 = {}; for (const k of KINDS) { lv[k] = 1; s3[k] = {}; }
  return {
    v: 6, intro: 0, learned: 0, shifts: 0, cur: null, rank: 1, stars: 0, cards: 0, lv, s3,
    plays: {}, best: {}, seen: {}, firstUse: {}, feats: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
    req: null, reqN: 0, deliv: {}, roads: [], stock: 0, channels: [], shelf: {}, lamps: null,
    zachu: [], graves: [], flock: 0, peak: 0,
    altar: { y: 0, n: 0 }, yreq: null, regelShifts: 0,
  };
}
/** a shift on a day: wave 5's shift, then the day's items (Shabbat and RC replace the private card) */
export function newShift(st, role, kind = 'regular', day = '', yom = 'chol', date = null) {
  const s = newShift161(st, role, kind, day);
  s.yom = yom;
  if (String(role).startsWith('lishka:') || String(role).startsWith('learn')) return s;
  const items = itemsOf(yom, date);
  if (!items.length) return s;
  if (yom === 'shabbat' || yom === 'rc') { s.seq = s.seq.filter((k) => k !== s.card); s.card = null; }
  s.seq.push(...items);
  return s;
}

export function createH162(save, env = {}) {
  const st = save && save.v === 6 ? save : freshH162();
  const F = freshH162(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  // (a child who played wave 5 keeps what he did there, once)
  if (env.from161 && !st.seen.from161) {
    const o = env.from161; st.seen.from161 = 1;
    for (const k of KINDS) { if (o.lv && o.lv[k]) st.lv[k] = Math.max(st.lv[k] | 0, o.lv[k] | 0); if (o.s3 && o.s3[k]) st.s3[k] = { ...o.s3[k], ...st.s3[k] }; }
    for (const q of ['learned', 'intro', 'rank', 'stars', 'cards', 'shifts', 'stock', 'flock', 'peak']) st[q] = Math.max(st[q] | 0, o[q] | 0);
    for (const q of ['roads', 'channels', 'zachu', 'graves']) if (Array.isArray(o[q]) && !st[q].length) st[q] = o[q].slice();
    if (o.shelf && !Object.keys(st.shelf).length) st.shelf = { ...o.shelf };
    if (o.lamps && !st.lamps) st.lamps = o.lamps.slice();
    for (const [id, b] of Object.entries(o.best || {})) st.best[id] = Math.max(st.best[id] | 0, b | 0);
    for (const [id, b] of Object.entries(o.plays || {})) st.plays[id] = Math.max(st.plays[id] | 0, b | 0);
    for (const k of Object.keys(o.feats || {})) st.feats[k] = 1;
  }
  const test = !!env.test;
  if (test) st.rank = 5;
  const now = () => (env.now ? new Date(env.now()) : new Date());
  /** THE DAY: forced by #yom162 (tests and the phone), else the real calendar — the one place the closing rule will plug in */
  const yomOf = () => env.yom || kindOf(now());
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const lvOf = (k) => { if (test && env.lv && env.lv[k]) return env.lv[k]; const want = st.choice && st.choice.lvPick && st.choice.lvPick[k]; const top = test ? 3 : st.lv[k] | 0 || 1; return want ? Math.max(1, Math.min(top, want | 0)) : top; };
  const visit = (k) => byId(k + lvOf(k));
  const today = (s) => (s ? [...Object.keys(s.res || {}), ...(s.helped || [])] : []);
  const M = {
    st, test,
    get plan() { return PLAN; },
    levelOf: (m) => (m && m.lv) | 0 || 1,
    lvOf, topLv: (k) => (test ? 3 : st.lv[k] | 0 || 1),
    rank: () => st.rank | 0 || 1,
    yom: () => (st.shift && st.shift.yom) || yomOf(),
    yomNow: yomOf,
    date: now,
    isDone: (id) => !!(st.shift && st.shift.res[String(id).replace(/\d+$/, '')]),
    begin(role, kind, day) {
      if (st.shift && st.shift.i < st.shift.seq.length) return st.shift;
      const y = yomOf(); st.shift = newShift(st, role || defaultRole(st), kind || 'regular', day || '', y, now()); st.cur = null;
      if (st.peak === 1 && st.shift.role === 'ketoret') st.peak = 2;
      // (the day's request on the board: RC's masuot in the evening, the regel's family strip)
      const rq = DAYS[y] && DAYS[y].req; if (rq && st.yreq !== rq + ':' + day && !String(role).startsWith('lishka:')) st.yreq = rq + ':' + day;
      return st.shift;
    },
    /** the day's request waiting on the board (masuot / regluach), until done */
    yreq: () => { const r = st.yreq; return r && !r.endsWith(':done') ? r.split(':')[0] : null; },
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
      const at = DAWN.includes(k) ? DAWN.indexOf(k) : 99;
      return s.helper.filter((h) => DAWN.indexOf(h) < at && !s.helped.includes(h));
    },
    helped(h) { const s = st.shift; if (s && !s.helped.includes(h)) s.helped.push(h); },
    mid(k, data) { const s = st.shift; if (!s) return null; if (data === undefined) return s.mid[k] || null; if (data === null) delete s.mid[k]; else s.mid[k] = data; return s.mid[k] || null; },
    link: () => (st.shift ? st.shift.link : { leaf: 0, ember: 0, air: 0 }),
    feed: () => { const s = st.shift, L = (s && s.link) || {}; return { q: L.machtaQ == null ? 1 : L.machtaQ, bed: L.bed || null, morning: st.lamps || null, today: today(s), zachu: (st.zachu || []).slice() }; },
    /** what wave 6's minigames take: the day, the week's part of Ha'azinu, the altar's courses, whether the jug was found already */
    feed162: () => { const d = now(), y = hebYear(d), A = st.altar && st.altar.y === y ? st.altar : { y, n: 0 }; return { yom: M.yom(), perek: perekOf(d), course: A.n, again: A.n > 0, bazichin: !!(st.shift && st.shift.res && st.shift.res.panim) }; },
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
        for (const q of ['dam', 'nituach', 'haalaa', 'nisuch', 'zahav', 'machta', 'magrefa', 'birkat', ...YOMI]) if (k === q) s.link[q] = 1;
        if (k === 'machta') s.link.machtaQ = 0.6 + 0.4 * (stars / 3);
        if (k === 'tzvira') s.link.bed = out.bed || null;
        if (k === 'haktara') s.link.column = out.column ? 1 : 0;
        if (k === 'gazit' && out.winner) { s.link.winner = out.winner; if (!st.zachu.includes(out.winner)) st.zachu.push(out.winner); }
        if (k === 'shaar') s.link.shaar = out.one ? 2 : 1;
        if (k === 'nerot') { s.link.nerot = 1; if (out.lamps) st.lamps = out.lamps; }
        if (k === 'menorah') s.link.menorah = 1;
        if (k === 'pach') { const y = hebYear(now()); if (!st.altar || st.altar.y !== y) st.altar = { y, n: 0 }; st.altar.n = Math.min(8, (st.altar.n | 0) + 1); }   // (a course for each shift PLAYED in Chanukah)
        if (k === 'regel') st.regelShifts = (st.regelShifts | 0) + 1;
        if (CARDS.includes(k)) st.cards = (st.cards | 0) + 1;
        if (YREQ.includes(k) && st.yreq && st.yreq.startsWith(k)) st.yreq = k + ':done';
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
      const sum = { role: s.role, seq: s.seq.slice(), res: { ...s.res }, all3, opened: [], rankUp: false, rank: st.rank | 0, yom: s.yom || 'chol' };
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
      if (sum.rankUp && st.rank === 5) { st.req = 'parochet'; st.reqN = 1; st.peak = 1; }
      st.lastShift = sum; st.shift = null; st.cur = null;
      return sum;
    },
    streak(n) { if (n > (st.streak | 0)) st.streak = n; return st.streak | 0; },
    flaw() { return 0; },
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.intro = 1;
      const need = needRankOf(off.k); if ((st.rank | 0) < need) st.rank = need;
      if (LISHKOT.includes(off.k) || YREQ.includes(off.k)) st.shift = newShift(st, 'lishka:' + off.k, 'lishka', '', yomOf(), now());
      else if (YOMI.includes(off.k)) { st.shift = newShift(st, 'shomer', 'regular', '', 'chol', now()); st.shift.seq = [off.k]; st.shift.helper = []; st.shift.yom = yomOf(); st.shift.card = null; }
      else {
        const role = ROLE_KEYS.find((r) => seqOf(ROLES[r], 5).includes(off.k)) || 'shomer';
        st.shift = newShift(st, role, 'regular', '', 'chol', now());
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
