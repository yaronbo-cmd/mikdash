/* ── build 163 ── h163/plan163.js — Phase B wave 7 = together without a server (spec v4.4 §9, §13.1 item 7; the wave's detail
 * docs/brainstorm/shlav-b-gal-7/, summary 07 + 17 build conditions). Pure. The wave-5 plan (h161/plan161.js) stays as it was and runs
 * the shift; this one wraps it with ONE save (G.h163 = wave 5's save + its own `y` part) and five new kinds:
 *  · THE TOGETHER STATION: every shift gets ONE — the shift never grows by more (wave 3's condition) — tied to the role and set right
 *    after the station it belongs to: the wood shelf after the pyre (התורם, השומר), the bowl after the blood (המקריב, בין הערביים), the
 *    parts after the limbs (המוליך, הסגן, הממונה), the pan after the machta (בעל המחתה), the gate's two leaves before the gate
 *    (המדשן), the new ones of the ketoret in two at the Gazit (בעל הקטורת).
 *  · THE THREE WAYS (cond. 2): solo = with עוזר ההר; friend = two on one phone (two roles; each station has an owner; the other one
 *    is the second hand); bundle = a short link (bundle163.js).
 *  · THE WEEK (cond. 11): three hooks on the flag pole — "העברנו" (three things passed hand to hand), "עזרנו זה לזה" (three smooth
 *    together moments, or a friend's invitation done), "פתחנו" (the week's locked chamber); three circles each; every way fills them;
 *    no team score, no streak, no penalty. The personal goal (30 stars of yours this week) stays apart. The flag rises on Friday.
 *  · THE KEYS (§ט): the ring of keys with up to five plaques shown and "ועוד"; the next shift's great gate opens with them. */
import { createH161, PLAN as P161, TITLES as T161, ICONS as I161, DAWN, R1, R2, R3, R4, R5, LISHKOT } from '../h161/plan161.js';
import { NICKS, SYMBOLS } from './bundle163.js';
import { STYLE } from './m-yachad.js';

export const T7 = Object.freeze(['madaf', 'knafayim', 'chelki', 'mafteach', 'maftechot']);
export const TITLES = Object.freeze({ ...T161, madaf: 'מדף המסירה', knafayim: 'כנפי השער, יחד', chelki: 'חדשים לקטורת, בשניים', mafteach: 'שבעת המפתחות', maftechot: 'מסע המפתחות' });
export const ICONS = Object.freeze({ ...I161, madaf: '🤲', knafayim: '🚪', chelki: '🧩', mafteach: '🔐', maftechot: '🗝' });
export const FEATS7 = Object.freeze({ madaf: 'יד ליד בלי החטאה', knafayim: 'קול אחד', chelki: 'בלי לשאול לשווא', mafteach: 'נפתח בפעם הראשונה', maftechot: 'נתפס מיד' });
export const PLAN = Object.freeze([...P161, ...T7.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k })))].map((m, i) => Object.freeze({ ...m, n: i })));
/** the station each role's together station follows, and which shelf it is */
export const TOGETHER = Object.freeze({
  learn1: { k: 'madaf', shelf: 'etzim', after: 'kiyor' }, learn2: { k: 'madaf', shelf: 'etzim', after: 'maaracha' },
  shomer: { k: 'madaf', shelf: 'etzim', after: 'kiyor' }, torem: { k: 'madaf', shelf: 'etzim', after: 'maaracha' },
  molich: { k: 'madaf', shelf: 'evarim', after: 'evarim' }, makriv: { k: 'madaf', shelf: 'mizrak', after: 'dam' },
  segan: { k: 'madaf', shelf: 'evarim', after: 'chavitin' }, madshen: { k: 'knafayim', before: 'shaar' },
  machtah: { k: 'madaf', shelf: 'machta', after: 'machta' }, ketoret: { k: 'chelki', after: 'gazit' },
  erev: { k: 'madaf', shelf: 'mizrak', after: 'dam' }, memune: { k: 'madaf', shelf: 'evarim', after: 'evarim' },
});
export const WAYS = Object.freeze(['solo', 'friend', 'bundle']);
export const HOOKS = Object.freeze({ haavarnu: { ic: '🤲', name: 'העברנו', need: 3 }, azarnu: { ic: '🤝', name: 'עזרנו זה לזה', need: 3 }, patachnu: { ic: '🔐', name: 'פתחנו', need: 3 } });
export const GOAL_STARS = 30;

/** the week's key: the date of its Sunday in Jerusalem (YYYY-MM-DD) */
export function weekKey(d = new Date()) {
  let y, m, day, wd;
  try { const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(d); const g = (t) => f.find((p) => p.type === t).value; y = +g('year'); m = +g('month'); day = +g('day'); wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')); }
  catch (e) { y = d.getFullYear(); m = d.getMonth() + 1; day = d.getDate(); wd = d.getDay(); }
  const s = new Date(Date.UTC(y, m - 1, day - wd));
  return s.toISOString().slice(0, 10);
}
export function isFriday(d = new Date()) { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short' }).format(d) === 'Fri'; } catch (e) { return d.getDay() === 5; } }
export const weekNo = (key) => Math.floor(Date.parse(key + 'T00:00:00Z') / (7 * 864e5));
const freshWeek = (key) => ({ key, hooks: { haavarnu: 0, azarnu: 0, patachnu: 0 }, plaques: [], raised: false, stars0: null, keys: false });
export function freshY() {
  return { v: 1, way: 'solo', style: 'diyuk', nick: NICKS[0], sym: SYMBOLS[0], friend: { nick: NICKS[1], sym: SYMBOLS[1] }, parents: false, remind: 0,
    seen: [], sent: [], invites: [], shelfIn: [], keysIn: null, thanksIn: [], pieces: {}, thanks: 0, gave: 0, yad: 0, smooth: 0,
    week: freshWeek(weekKey()), plates: [], rare: [], flag: [], last: { k: 'thanks' }, shifts: 0, album: [] };
}
/** the week rolls over on its own: a new week empties the hooks (nothing is lost: the flag keeps its symbols) */
export function weekOf(Y, d = new Date()) { const k = weekKey(d); if (!Y.week || Y.week.key !== k) Y.week = freshWeek(k); return Y.week; }
export function hook(Y, h, n = 1) { const w = weekOf(Y); w.hooks[h] = Math.min(HOOKS[h].need, (w.hooks[h] | 0) + n); return w.hooks[h]; }
export const hooksFull = (Y) => Object.keys(HOOKS).filter((h) => (weekOf(Y).hooks[h] | 0) >= HOOKS[h].need);
/** the week's locked chamber (one of the four, by the week's number) */
export const neulaOf = (Y) => weekNo(weekOf(Y).key) % 4;

/** where the together station goes in a role's sequence (right after its station, or before it; else before the card) */
export function placeTogether(seq, role, card) {
  const T = TOGETHER[role] || TOGETHER.shomer; if (seq.includes(T.k)) return seq;
  const out = seq.slice(); let at = -1;
  if (T.after && out.includes(T.after)) at = out.indexOf(T.after) + 1;
  else if (T.before && out.includes(T.before)) at = out.indexOf(T.before);
  if (at < 0) at = card && out.includes(card) ? out.indexOf(card) : out.length;
  out.splice(at, 0, T.k);
  return out;
}

/** the model: wave 5's, with its own `y` part, the together station and the five new kinds */
export function createH163(save, env = {}) {
  const S = save && save.v === 5 ? save : null;
  const M5 = createH161(S, { test: !!env.test, lv: env.lv, from160: env.from161 || env.from160 || null });
  const st = M5.st;
  if (!st.y || st.y.v !== 1) st.y = { ...freshY(), ...(st.y && typeof st.y === 'object' ? st.y : {}), v: 1 };
  const Y = st.y; weekOf(Y);
  for (const k of T7) { if (!st.lv[k]) st.lv[k] = 1; if (!st.s3[k]) st.s3[k] = {}; }
  const test = !!env.test;
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const is7 = (k) => T7.includes(k);
  const lvOf = (k) => { if (test && env.lv && env.lv[k]) return env.lv[k]; return test ? 3 : st.lv[k] | 0 || 1; };
  const M = Object.create(M5);
  Object.assign(M, {
    st, Y, test,
    lvOf: (k) => (is7(k) ? lvOf(k) : M5.lvOf(k)),
    topLv: (k) => (is7(k) ? (test ? 3 : st.lv[k] | 0 || 1) : M5.topLv(k)),
    visitOf: (k) => (is7(k) ? byId(k + lvOf(k)) : M5.visitOf(k)),
    /** begin = wave 5's, then the together station (and, with a friend, the second child's role merged in) */
    begin(role, kind, day, roleB) {
      if (st.shift && st.shift.i < st.shift.seq.length) return st.shift;
      const s = M5.begin(role, kind, day);
      if (!s || s.kind === 'lishka') return s;
      s.way = Y.way; s.owner = {};
      roleB = roleB || M._roleB || null; M._roleB = null;
      if (Y.way === 'friend' && roleB && roleB !== s.role) M.addRole(roleB);
      s.seq = placeTogether(s.seq, s.role, s.card);
      const T = TOGETHER[s.role] || TOGETHER.shomer; s.shelf = T.shelf || null;
      for (const k of s.seq) if (s.owner[k] == null) s.owner[k] = 0;
      return s;
    },
    /** a friend on the same phone: his role's stations join the shift (each has an owner); עוזר ההר keeps the rest */
    addRole(roleB) {
      const s = st.shift; if (!s) return null;
      const R = M._seqOf(roleB);
      const add = R.filter((k) => !s.seq.includes(k));
      const card = s.card, body = s.seq.filter((k) => k !== card && !is7(k));
      for (const k of add) s.owner[k] = 1;
      const order = (k) => { const i = DAWN.indexOf(k); return i < 0 ? 99 : i; };
      s.seq = [...body, ...add].sort((a, b) => order(a) - order(b));
      if (card) s.seq.push(card);
      s.seq = placeTogether(s.seq, s.role, card);   // (the together station stays right after its own station)
      s.helper = s.helper.filter((h) => !add.includes(h));
      s.roleB = roleB;
      // the two alternate (cond. 3): if one child would have two in a row, the other one's next station is offered first — no reorder
      // of the day's order is allowed, so the second hand (the coordination moment) fills the gap instead
      return s;
    },
    /** a role's stations at this child's rank (on a copy of the save: nothing here changes) */
    _seqOf(role) { const tmp = createH161(JSON.parse(JSON.stringify({ ...st, shift: null, cur: null, y: null }))); const s = tmp.begin(role, 'regular', ''); return s ? s.seq.filter((k) => k !== s.card) : []; },
    ownerOf: (k) => (st.shift && st.shift.owner ? st.shift.owner[k] | 0 : 0),
    mission() { if (st.cur && is7(String(st.cur).replace(/\d+$/, ''))) return byId(st.cur); return M5.mission(); },
    canDo(m) { return !!m && !!st.shift && st.shift.seq[st.shift.i] === m.k; },
    open() { const k = M.nowK(); return k ? [M.visitOf(k)] : []; },
    next() { return M.open()[0] || null; },
    pick(id) {
      const m = id ? byId(id) : null; if (!m) { st.cur = null; return null; }
      if (!is7(m.k)) return M5.pick(id);
      if (!M.canDo(m) && !st.link) { st.cur = null; return null; }
      st.cur = m.id; return M.mission();
    },
    helperBefore(k) {
      if (!is7(k)) return M5.helperBefore(k);
      const s = st.shift; if (!s) return [];
      const T = TOGETHER[s.role] || {}, anchor = T.after || T.before;
      const at = anchor ? DAWN.indexOf(anchor) + (T.after ? 0.5 : -0.5) : 99;
      return s.helper.filter((h) => DAWN.indexOf(h) < at && !s.helped.includes(h));
    },
    /** a together station's result (wave 5's rules: stars, 3★ opens the next level; plus the week's hooks) */
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      if (!is7(m.k)) {
        const r = M5.done(res);
        const s = st.shift; if (s && s.way === 'friend' && s.owner) { /* (each owner keeps his own station's score — the summary reads it) */ }
        return r;
      }
      const s = st.shift, stars = Math.max(0, Math.min(3, res.stars | 0)), k = m.k, lv = m.lv;
      st.plays[m.id] = (st.plays[m.id] | 0) + 1; st.best[m.id] = Math.max(st.best[m.id] | 0, stars);
      let up = false;
      if (!test) { st.stars = (st.stars | 0) + stars; if (stars >= 3) { st.s3[k][lv] = (st.s3[k][lv] | 0) + 1; if (lv === (st.lv[k] | 0) && lv < 3) { st.lv[k] = lv + 1; up = true; } } }
      const out = res.out || {};
      if (out.feat && FEATS7[k] && !st.feats[k]) { st.feats[k] = 1; out.featNew = FEATS7[k]; }
      M.together(k, out);
      if (k === 'madaf' && out.item) st.lastShelf = out.item;
      if (s) { s.res[k] = { stars, pts: res.pts | 0, lv, perfect: !!res.perfect, out: { yad: out.yad | 0, smooth: !!out.smooth, opened: !!out.opened } }; delete s.mid[k]; if (s.seq[s.i] === k) s.i++; }
      st.last = { id: m.id, k, stars, up, feat: out.featNew || null }; st.cur = null;
      return { up, feat: out.featNew || null };
    },
    /** what a together minigame gives the week and the counters */
    together(k, out = {}) {
      if (k === 'madaf') { const y = out.yad | 0; Y.gave = (Y.gave | 0) + 1; if (y) { Y.yad = (Y.yad | 0) + y; hook(Y, 'haavarnu', Math.min(3, y)); } else hook(Y, 'haavarnu', 1); if (out.from) hook(Y, 'azarnu', 1); }
      if (k === 'knafayim' && out.smooth) { Y.smooth = (Y.smooth | 0) + 1; hook(Y, 'azarnu', 1); }
      if (k === 'chelki') hook(Y, 'azarnu', 1);
      if (k === 'mafteach' && out.opened) { hook(Y, 'patachnu', 3); const r = ['דלת שבעת המנעולים', 'טבלת שיש עם טבעת', 'שלשלת המפתחות'][weekNo(weekOf(Y).key) % 3]; if (!Y.rare.includes(r)) Y.rare.push(r); if (!Y.flag.includes('🔐')) Y.flag.push('🔐'); }
      if (k === 'maftechot') { hook(Y, 'haavarnu', 1); if (Array.isArray(out.plates)) Y.plates = out.plates.slice(-12); Y.keysIn = null; Y.keysHeld = true; }
    },
    /** a friend's invitation done ("השאר לי עבודה"): the hook "עזרנו זה לזה" */
    inviteDone(id) { const i = (Y.invites || []).findIndex((x) => x.id === id); if (i >= 0) Y.invites.splice(i, 1); hook(Y, 'azarnu', 1); },
    styleName: () => (STYLE[Y.style] || STYLE.diyuk).name,
    /** wave 5's close, plus the week's personal goal and the friend-shift count */
    close() {
      const s = st.shift; const way = s && s.way;
      const sum = M5.close(); if (!sum) return sum;
      const w = weekOf(Y); if (w.stars0 == null) w.stars0 = Math.max(0, (st.stars | 0) - Object.values(sum.res || {}).reduce((a, r) => a + (r.stars | 0), 0));
      sum.way = way; sum.week = { hooks: { ...w.hooks }, mine: Math.max(0, (st.stars | 0) - (w.stars0 | 0)), goal: GOAL_STARS };
      if (way && sum.role && !String(sum.role).startsWith('lishka')) Y.shifts = (Y.shifts | 0) + 1;
      return sum;
    },
    /** the flag rises on Friday after the shift: the hooks of the week and the plaques; a participation symbol even for one hook */
    raise(d = new Date()) {
      const w = weekOf(Y, d); if (w.raised) return null;
      const full = hooksFull(Y), any = Object.values(w.hooks).some((v) => v > 0);
      if (!any && !w.plaques.length) return null;
      w.raised = true;
      for (const h of full) { const ic = HOOKS[h].ic; if (!Y.flag.includes(ic)) Y.flag.push(ic); }
      if (!full.length && !Y.flag.includes('🎗')) Y.flag.push('🎗');
      return { full, plaques: w.plaques.slice(), flag: Y.flag.slice() };
    },
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      if (!is7(off.k)) return M5.autoTo(want);
      st.link = 1; st.intro = 1;
      if (off.k === 'mafteach' || off.k === 'maftechot') { M5.begin('lishka:' + off.k, 'lishka', ''); }
      else {
        const role = off.k === 'knafayim' ? 'madshen' : off.k === 'chelki' ? 'ketoret' : 'torem';
        if ((st.rank | 0) < (off.k === 'chelki' ? 5 : off.k === 'knafayim' ? 4 : 1)) st.rank = off.k === 'chelki' ? 5 : off.k === 'knafayim' ? 4 : Math.max(1, st.rank | 0);
        st.learned = Math.max(2, st.learned | 0);
        M.begin(role, 'regular', '');
      }
      const s = st.shift; if (!s.seq.includes(off.k)) s.seq.unshift(off.k);
      s.i = s.seq.indexOf(off.k);
      st.lv[off.k] = Math.max(st.lv[off.k] | 0, off.lv);
      st.cur = off.id;
      return M.mission();
    },
  });
  Object.defineProperty(M, 'plan', { get: () => PLAN });
  return M;
}
export { DAWN, R1, R2, R3, R4, R5, LISHKOT };
