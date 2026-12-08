/* ── build 157 ── h157/plan157.js — Phase B wave 1, the one-shift prototype (docs/specs/shlav-b-he.md v4.4 §13.1 items 0–1, §13.2; the
 * wave's detail: docs/brainstorm/shlav-b-gal-1/). Pure: the shift's save, its order, the levels, the links between the stations.
 *  · THE SHIFT (§1.1, Rambam Temidin 6:1–2): the order of the stations in it is always the dawn's — the patrol (1), the kiyor (4), the
 *    terumat hadeshen (5), the great pyre (7) — and then the day's work card (a voluntary olah, §13.2). A station the child does not do
 *    in this shift is done by עוזר ההר in a short clip (≤ 3 s, §1.1), never skipped from the day's picture.
 *  · THE OPENING PATH (§1.5, detail round: two short learning shifts instead of one 8-minute run): learning shift 1 = the guard
 *    (patrol, kiyor) + the card; learning shift 2 = the terumah (deshen, pyre) + the card, whose fire takes from the pyre just built.
 *    After them the child chooses the role (§1.2: השומר = 1, 4 · התורם = 5, 7) and the kind (§1.3: short = one station + a card ·
 *    regular = the role's stations + a card); the "ממונה" (all four) opens once every station has 3★ at level A (the prototype's rank 1).
 *  · LEVELS (§8.2): each station remembers its own; level B opens after 3★ at A, C after 3★ at B. A visit plays the highest level open
 *    unless the child chose "קיצור" (a lower one). Test mode (§13.1 item 0, '#test157'): every level open, nothing saved to the
 *    child's profile (the save lives under its own key while it is on).
 *  · SAVE IN THE MIDDLE (§1.4, §3.0, §13.2): the shift is saved after every station and at the station's own save points (the act
 *    writes st.shift.mid[k]); the shift keeps its Hebrew date; never closes by itself.
 *  · THE LINKS (detail round): the patrol's findings change the kiyor (a leaf taken out = clear water), a clean pan of ash gives the pyre
 *    a good ember, a well-aired pyre makes the card's fire take at once (st.shift.link). */

export const KINDS = Object.freeze(['siyur', 'kiyor', 'deshen', 'maaracha', 'olah']);
export const STATIONS = Object.freeze(['siyur', 'kiyor', 'deshen', 'maaracha']);   // (the card, 'olah', is not a station: §4)
export const NUM = Object.freeze({ siyur: 1, kiyor: 4, deshen: 5, maaracha: 7 });
export const TITLES = Object.freeze({ siyur: 'הסיור באבוקות', kiyor: 'קידוש ידיים ורגליים', deshen: 'תרומת הדשן', maaracha: 'המערכה הגדולה', olah: 'כרטיס: עולת נדבה' });
export const ICONS = Object.freeze({ siyur: '🔥', kiyor: '💧', deshen: '⚱', maaracha: '🪵', olah: '🐑' });
export const ROLES = Object.freeze({
  learn1: { name: 'משמרת לימוד: השומר', seq: ['siyur', 'kiyor', 'olah'] },
  learn2: { name: 'משמרת לימוד: התורם', seq: ['deshen', 'maaracha', 'olah'] },
  shomer: { name: 'השומר', seq: ['siyur', 'kiyor', 'olah'] },
  torem: { name: 'התורם', seq: ['deshen', 'maaracha', 'olah'] },
  memune: { name: 'הממונה', seq: ['siyur', 'kiyor', 'deshen', 'maaracha', 'olah'] },
});
export const PLAN = Object.freeze(KINDS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';

export function freshH157() {
  return {
    v: 1, intro: 0, learned: 0, shifts: 0, cur: null,
    lv: { siyur: 1, kiyor: 1, deshen: 1, maaracha: 1, olah: 1 },   // (the highest level open)
    s3: { siyur: {}, kiyor: {}, deshen: {}, maaracha: {}, olah: {} },  // (3★ visits per level: { 1: n, 2: n })
    plays: {}, best: {}, seen: {}, firstUse: {},
    shift: null, last: null, choice: { role: null, kind: 'regular', short: null },
  };
}
/** a fresh shift: its role, its kind, its date; the stations the child does and the ones עוזר ההר does */
export function newShift(st, role, kind = 'regular', day = '') {
  const R = ROLES[role] || ROLES.learn1;
  let seq = R.seq.slice();
  if (kind === 'short' && !role.startsWith('learn')) { const pick = st.choice && st.choice.short && seq.includes(st.choice.short) ? st.choice.short : seq[0]; seq = [pick, 'olah']; }
  const helper = STATIONS.filter((k) => !seq.includes(k));
  return { role, kind, day, seq, helper, i: 0, res: {}, mid: {}, link: { leaf: 0, ember: 0, air: 0 }, started: Date.now(), helped: [] };
}
/** the next shift's role when nothing was chosen: the two learning shifts first */
export function defaultRole(st) { if ((st.learned | 0) < 1) return 'learn1'; if ((st.learned | 0) < 2) return 'learn2'; return (st.choice && st.choice.role) || 'memune'; }
export function memuneOpen(st) { return STATIONS.every((k) => (st.s3[k] && (st.s3[k][1] | 0) > 0) || (st.lv[k] | 0) > 1); }

export function createH157(save, env = {}) {
  const st = save && save.v === 1 ? save : freshH157();
  const F = freshH157(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const k of KINDS) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  const test = !!env.test;
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const lvOf = (k) => { if (test && env.lv && env.lv[k]) return env.lv[k]; const want = st.choice && st.choice.lvPick && st.choice.lvPick[k]; const top = test ? 3 : st.lv[k] | 0 || 1; return want ? Math.max(1, Math.min(top, want | 0)) : top; };
  const visit = (k) => byId(k + lvOf(k));
  const M = {
    st, test,
    get plan() { return PLAN; },
    levelOf: (m) => (m && m.lv) | 0 || 1,
    lvOf, topLv: (k) => (test ? 3 : st.lv[k] | 0 || 1),
    isDone: (id) => !!(st.shift && st.shift.res[String(id).replace(/\d+$/, '')]),
    /** a new shift (the board in בית המוקד starts it; a shift not finished goes on: §1.4) */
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
    /** the shift is over: every station of it done (the director's finale is the shift's end) */
    finished() { const s = st.shift; return !!s && s.i >= s.seq.length; },
    /** the stations עוזר ההר does before station k (§1.1: in the dawn's order) and has not done yet */
    helperBefore(k) {
      const s = st.shift; if (!s) return [];
      const at = STATIONS.indexOf(k === 'olah' ? 'maaracha' : k) + (k === 'olah' ? 1 : 0);
      return s.helper.filter((h) => STATIONS.indexOf(h) < at && !s.helped.includes(h));
    },
    helped(h) { const s = st.shift; if (s && !s.helped.includes(h)) s.helped.push(h); },
    /** the act's save point inside a station (§3.0: between actions only; what the material is) */
    mid(k, data) { const s = st.shift; if (!s) return null; if (data === undefined) return s.mid[k] || null; if (data === null) delete s.mid[k]; else s.mid[k] = data; return s.mid[k] || null; },
    link: () => (st.shift ? st.shift.link : { leaf: 0, ember: 0, air: 0 }),
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      const s = st.shift, stars = Math.max(0, Math.min(3, res.stars | 0)), k = m.k, lv = m.lv;
      st.plays[m.id] = (st.plays[m.id] | 0) + 1;
      st.best[m.id] = Math.max(st.best[m.id] | 0, stars);
      let up = false;
      if (!test && stars >= 3) {
        st.s3[k][lv] = (st.s3[k][lv] | 0) + 1;
        if (lv === (st.lv[k] | 0) && lv < 3) { st.lv[k] = lv + 1; up = true; }   // (§8.2: the next level opens after 3★)
      }
      const out = res.out || {};
      if (s) {
        s.res[k] = { stars, pts: res.pts | 0, lv, perfect: !!res.perfect };
        delete s.mid[k];
        if (k === 'siyur' && out.leaf) s.link.leaf = 1;
        if (k === 'deshen') s.link.ember = out.clean ? 2 : out.ok ? 1 : 0;
        if (k === 'maaracha') { s.link.air = out.air || 0; s.link.spots = out.spots || null; s.link.pyre = out.pyre || null; }
        if (s.seq[s.i] === k) s.i++;
      }
      st.last = { id: m.id, k, stars, up };
      st.cur = null;
      return { up };
    },
    /** the shift's end (the finale): the learning count, the shifts' count, what opened; a new shift is begun next time */
    close() {
      const s = st.shift; if (!s) return null;
      const all3 = s.seq.every((k) => s.res[k] && s.res[k].stars >= 3);
      const sum = { role: s.role, seq: s.seq.slice(), res: { ...s.res }, all3, opened: [] };
      if (s.role === 'learn1' && (st.learned | 0) < 1) st.learned = 1;
      else if (s.role === 'learn2' && (st.learned | 0) < 2) { st.learned = 2; sum.opened.push('roles'); }
      for (const k of s.seq) { const r = s.res[k]; if (r && r.stars >= 3 && r.lv === (st.lv[k] | 0) - 1) sum.opened.push(k + ':' + st.lv[k]); }
      if (memuneOpen(st) && !st.seen.memune) { st.seen.memune = 1; sum.opened.push('memune'); }
      st.shifts = (st.shifts | 0) + 1;
      st.lastShift = sum; st.shift = null; st.cur = null;
      return sum;
    },
    streak(n) { if (n > (st.streak | 0)) st.streak = n; return st.streak | 0; },
    flaw() { return 0; },
    autoTo(want) {   // (a work's own page: the shift that holds it, at that level)
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.intro = 1;
      const role = off.k === 'deshen' || off.k === 'maaracha' ? 'torem' : 'shomer';
      st.shift = newShift(st, role === 'torem' && off.k === 'olah' ? 'torem' : role, 'regular', '');
      if (!st.shift.seq.includes(off.k)) st.shift.seq = [off.k, ...st.shift.seq.filter((q) => q !== off.k)];
      st.shift.i = st.shift.seq.indexOf(off.k);
      st.lv[off.k] = Math.max(st.lv[off.k] | 0, off.lv);
      st.cur = off.id;
      return M.mission();
    },
  };
  return M;
}
