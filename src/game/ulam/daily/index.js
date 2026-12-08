/* ── u143 ── daily/index.js — "אתגר היום" (docs/specs/mischakei-beinayim-gal-2-he.md §4): one challenge a day, the same for every
 * child (Wordle), three graded steps — קל, בינוני, קשה — each an existing calibrated level of another hall game with a requirement.
 * The day's result = steps done: 1 רגיל · 2 טוב · 3 מושלם. Steps in order. No luck (the date decides, tasks.js), no clock, a failed
 * step is played again at once; nothing is ever lost (a missed day stays in the 30-day archive).
 *
 * The module, by the hall's contract (wave-1 spec §7) plus the optional screen():
 *   DAILY = { id:'daily', title, kind:'daily', card(ctx), levels(ctx), run(opts), screen(ctx) }
 *   run({ root, level:'d<yyyymmdd>', state:{ done, tries:[n1,n2,n3] }, reg, step?, open?(game), direct?, sfx, haptic, runId, rank, seen })
 *     runs step `step` (a replay of a done step) or step `done` through the game's OWN contract:
 *       reg[game].run({ root, level, seed: dayKey, sfx, haptic, runId, rank, daily:true })
 *     and grades it: gi(grade) ≥ gi(required) = the step succeeded.
 *     → { grade, done:true, quit, level, runId, score, stats:{ step, game, inner, need, seen? }, state:{ done, tries } }
 *        the next step succeeded → done + 1 ('ok' / 'good' / 'perfect'); a done step succeeded again → the current result unchanged;
 *        a step failed → 'fail'; a quit → quit:true (and tries unchanged). tries[step] + 1 on every run that is not a quit.
 * The games never know it is a challenge (only chafira: daily:true, §4.6). This module never touches points, crowns or the save.
 * ──────────────────────────────────────────────────────────────────────────── */
import { tasksOf, archiveKeys, inArchive, dateHe, EPOCH, ICON } from './tasks.js';
import { OPEN_AT } from '../model.js';
import { dailyCard, dailyScreen, stepIntro, stepResult, noteDailyProgress } from './view.js';

export const GRADES = ['fail', 'ok', 'good', 'perfect'];
export const gi = (g) => Math.max(0, GRADES.indexOf(g));
export const GAME_HE = { otzar: 'לוח האוצר', gazit: 'נדבכי גזית', chevel: 'חבל המידה', chafira: 'החפירה', kela: 'קלע המחצבה', migdal: 'מגדל הנדבכים', shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים', arba: 'ארבע בנדבך', maalot: 'מרוץ המעלות' };   // ── u148 ──   // ── u153 ── + arba, maalot (gal-4 §1.4)
/** ── u143 review 2 ── the step's line is shown this long BEFORE the inner game (so it never covers the game's start card) */
const INTRO_HOLD = 1500;
export const NEED_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם' };
const okMod = (m) => !!(m && typeof m.run === 'function' && typeof m.levels === 'function');

/** 'd20261201' → 20261201 (null when not a date id) */
export function keyOfLevel(level) { const m = /^d(\d{8})$/.exec(String(level || '')); return m ? +m[1] : null; }
/** the registry's test for a step's game (a missing or broken module → its step becomes gazit's, §4.2) */
export const hasIn = (reg) => (g) => !reg || okMod(reg[g]);
/** a date's three steps with the registry's swaps */
export const stepsOf = (key, reg) => tasksOf(key, hasIn(reg));
/** a clean state from the hall: done 0…3, tries three counts */
export function cleanState(st) {
  const s = st && typeof st === 'object' ? st : {};
  const done = Math.max(0, Math.min(3, Math.floor(+s.done || 0)));
  const tries = [0, 1, 2].map((i) => Math.max(0, Math.floor(+(Array.isArray(s.tries) ? s.tries[i] : 0) || 0)));
  return { done, tries };
}
/** which step a run plays: the asked step when it is already open (≤ done), else the next one; a direct link may open any (testing) */
export function stepToRun(st, asked, direct = false) {
  const nx = Math.min(2, st.done);
  if (asked == null || !Number.isFinite(+asked)) return nx;
  const a = Math.max(0, Math.min(2, Math.floor(+asked)));
  return direct || a <= st.done ? a : nx;
}
/**
 * the step's outcome (pure; §4.3) — st: { done, tries }, step, inner: the game's result { grade, done, quit }, need
 *   → { quit, ok, grade, state:{ done, tries } }
 */
export function outcome(st0, step, inner, need) {
  const st = cleanState(st0);
  if (!inner || inner.quit || (inner.grade == null && inner.done !== false)) return { quit: true, ok: false, grade: null, state: st };
  const tries = st.tries.slice(); tries[step] += 1;
  const ok = inner.done !== false && gi(inner.grade) >= gi(need);   // (a dig entry out of strikes = done:false = the step failed)
  let done = st.done;
  if (ok && step === st.done && done < 3) done += 1;
  const grade = ok ? GRADES[Math.max(1, done)] : 'fail';
  return { quit: false, ok, grade, state: { done, tries } };
}
/** the share text (copied from Wordle): the date, the stars, one line a step (✓ and its tries, or "·") — nothing else */
export function shareText(key, steps, done, tries) {
  const lines = [`אתגר היום · ${dateHe(key, true)}`, '★'.repeat(done) + '☆'.repeat(3 - done)];
  steps.forEach((s, i) => lines.push(`${i + 1} ${ICON[s.game] || '·'} ${GAME_HE[s.game] || s.game} ${i < done ? `✓ ${tries[i] | 0}` : '·'}`));
  return lines.join('\n');
}
/** days with ★★★ this week (Sunday to Saturday of `today`) and this month — a count that never drops (§4.1) */
export function countDays(bestDaily, today) {
  const b = bestDaily || {}, ws = archiveWeekStart(today), m0 = Math.floor(today / 100);
  let week = 0, month = 0;
  for (const [k, g] of Object.entries(b)) {
    const key = keyOfLevel(k); if (!key || g !== 'perfect' || key > today) continue;
    if (key >= ws) week++;
    if (Math.floor(key / 100) === m0) month++;
  }
  return { week, month };
}
function archiveWeekStart(today) {
  const d = new Date(Date.UTC(Math.floor(today / 10000), Math.floor(today / 100) % 100 - 1, today % 100));
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}
/** a game's level label: "שלב 6" · "אתר 3" · "מחצבה 6" / "יער 2" */
export function levelLabel(game, level) {
  const s = String(level);
  if (game === 'chafira') return `אתר ${s.replace(/^s/, '')}`;
  if (game === 'arba') return `תחנה ${s}`;   // ── u153 ── arba's levels are stations (its own titles: "תחנה N: …")
  const m = /^otzar:(\w+):(\d+)$/.exec(s);
  if (m) return `${m[1] === 'forest' ? 'יער' : m[1] === 'gold' ? 'מכרה' : 'מחצבה'} ${m[2]}`;
  return `שלב ${s}`;
}
const goalMemo = new Map();
/** the requirement's wording from the game's own levels() (goals.ok / good / perfect) — memoised per game+level */
export function needText(reg, game, level, need, ctx) {
  const k = `${game}|${level}|${need}`;
  if (goalMemo.has(k)) return goalMemo.get(k);
  let txt = '';
  try {
    const rows = reg[game].levels(ctx || {}) || [];
    const L = rows.find((x) => String(x.id) === String(level));
    txt = (L && L.goals && L.goals[need]) || '';
  } catch (e) { txt = ''; }
  if (txt) goalMemo.set(k, txt);
  return txt;
}
/** today's date key from a levels/screen ctx (the hall's u.day, or ctx.today) */
const todayOf = (ctx) => +((ctx && (ctx.today || ctx.day || (ctx.ulam && ctx.ulam.day))) || EPOCH);

export const DAILY = {
  id: 'daily', title: 'אתגר היום', kind: 'daily',
  /** the archive, newest first: { id:'d<yyyymmdd>', title:'אתגר 1.12', goals, locked:false } */
  levels(ctx = {}) {
    return archiveKeys(todayOf(ctx)).map((key) => ({
      id: 'd' + key, title: `אתגר ${dateHe(key)}`, key,
      goals: { ok: `שלב 1: ${stepsOf(key, ctx.reg)[0].tier}`, good: 'שלבים 1–2', perfect: 'שלושת השלבים' }, locked: false,
    }));
  },
  /** the hall's live card (the calendar page with the star, today's three steps, the stars, "חדש היום!") */
  card(ctx = {}) { try { return dailyCard(ctx); } catch (e) { try { console.warn('[daily] card', e); } catch (x) { /* */ } return { destroy() {} }; } },
  /** the challenge screen (§4.4) inside the hall's game screen */
  screen(ctx = {}) { return dailyScreen(ctx); },
  async run(o = {}) {
    const level = o.level, runId = o.runId || null, root = o.root;
    const st = cleanState(o.state);
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state: st };
    const key = keyOfLevel(level);
    const safe = (f) => (...a) => { try { if (f) f(...a); } catch (e) { /* a hook never breaks the game */ } };
    const sfx = safe(o.sfx), haptic = safe(o.haptic);
    try {
      if (!root || !key || !o.reg) return base;
      const steps = stepsOf(key, o.reg);
      const step = stepToRun(st, o.step, !!o.direct);
      const T = steps[step], mod = o.reg[T.game];
      if (!okMod(mod)) return base;
      const taste = typeof o.open === 'function' ? !o.open(T.game) : false;
      const inner = document.createElement('div');
      inner.style.cssText = 'position:absolute;inset:0';
      root.appendChild(inner);
      const archive = o.today != null && +o.today !== key;   // ── u143 review 1 (D2) ── an archive day says so over the game too
      const banner = stepIntro(root, { hold: INTRO_HOLD, key, archive, step, task: T, taste, title: GAME_HE[T.game] || T.game, label: levelLabel(T.game, T.level), need: NEED_HE[T.need] });
      let r = null;
      try { await banner.ready; } catch (e) { /* */ }
      try {
        r = await mod.run({ root: inner, level: T.level, seed: key, sfx, haptic, runId: `${runId}:${step}`, rank: o.rank, daily: true, seen: o.seen, prefs: o.prefs ? { ...o.prefs } : undefined, muted: o.muted });   // ── u148 ── (+ prefs, muted: shir's calibration in the challenge too, gal-3 §1.4)
      } catch (e) { r = null; }
      try { banner.destroy(); } catch (e) { /* */ }
      try { inner.remove(); } catch (e) { /* */ }
      const out = outcome(st, step, r, T.need);
      const prefs = r && r.stats && r.stats.prefs ? { ...r.stats.prefs } : undefined;   // ── u148 ── handed up (index.js keeps them, also on a quit)
      if (out.quit) return { ...base, stats: { step, game: T.game, prefs } };
      const stats = { step, game: T.game, inner: r.grade, innerDone: r.done !== false, need: T.need, seen: r.stats && r.stats.seen, prefs };
      if (out.state.done > st.done) noteDailyProgress(key, st.done);   // ── u143 review 1 (D3) ── the daily screen plays the moment
      await stepResult(root, { key, archive, ok: out.ok, step, before: st.done, done: out.state.done, task: T, title: GAME_HE[T.game] || T.game, label: levelLabel(T.game, T.level), need: NEED_HE[T.need], taste: taste ? tasteOf(T.game, o.crowns) : null, innerGrade: r.grade, innerDone: r.done !== false, sfx, haptic });
      return { grade: out.grade, done: true, quit: false, level, runId, score: Math.max(0, +r.score || 0), stats, state: out.state };
    } catch (e) {
      try { console.warn('[daily]', e); } catch (x) { /* */ }
      return { ...base, stats: { error: String(e && e.message || e) } };
    } finally {
      try { while (root && root.firstChild) root.removeChild(root.firstChild); } catch (e) { /* */ }
    }
  },
};
/** ── u148 review 1 ── a tasting step's way to the game: the crowns the child has and the crowns that open it */
export function tasteOf(game, crowns) {
  const need = OPEN_AT[game], have = Math.max(0, +crowns || 0);
  if (need == null) return null;
  return { game, title: GAME_HE[game] || game, have, need, left: Math.max(0, need - have) };
}
export { inArchive, archiveKeys };
export default DAILY;
