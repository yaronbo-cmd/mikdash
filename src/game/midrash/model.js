/* ── m147 ── midrash/model.js — בית המדרש: the numbers (docs/specs/beit-midrash-he.md v3, approved by ירון 2.12.2026). Pure: no DOM,
 * no base. Everything a round changes in the save goes through scoreRound(), so the rules live in one place and the tests check them.
 *   §3  first attempt only; triples: the triple's first submission decides its three items; % = correct / all, no rounding
 *   §3  grades: fail < 60% ≤ ok < 80% ≤ good < 100% = perfect (hints count as wrong)
 *   §5  mastery per group-level: none → intro (any round) → baki (≥80% in two rounds, different questions, two different games)
 *       (wave 1: a level with ONE game reaches "baki" in that game only, marked s.one = 1 and shown "בקיא (משחק אחד)"; a good
 *        round in a second game clears it; the ranks that need "all 12" count only full baki — ranks.js)
 *       → shalet (after baki, a round ≥90% without hints at least 2 play-days later); drop one state on <60% in two review rounds
 *   §5.3 spaced review: a wrong item is due after 1, 3, 7 play-days (play-days, not calendar days: Shabbat never breaks it)
 *   §9  pay: (a) 10 per item, once per item id, the first time it is right on a first attempt (anywhere: here or the hall);
 *       (b) the round bonus good 20 / perfect 40, only the difference above the best bonus already paid for group-level-game;
 *       review rounds pay 10 per right item, no bonus
 * G.midrash = { v, day, days, items: {id: {seen, wrong, due, step, paid}}, levels: {"g-l": {...}}, rank, rounds: {"g-l-game": best%},
 *               bonus: {"g-l-game": paid bonus}, tests: {}, log: [] }
 * ──────────────────────────────────────────────────────────────────────────── */
export const V = 1;
export const ITEM_PTS = 10;
export const BONUS = { fail: 0, ok: 0, good: 20, perfect: 40 };
export const STATES = ['none', 'intro', 'baki', 'shalet'];
export const STATE_HE = { none: 'טרם נלמד', intro: 'בהיכרות', baki: 'בקיא', shalet: 'שולט' };
/** the state as the child sees it: "בקיא" reached in one game only (wave 1, one game per level) says so */
export const stateHe = (s) => (s && (s.st === 'baki' || s.st === 'shalet') && s.one ? STATE_HE[s.st] + ' (משחק אחד)' : STATE_HE[(s && s.st) || 'none']);
/** full mastery = baki or shalet in two different games (spec §5); "one" = in one game only (a wave-1 level with one game) */
export const isFull = (s) => !!s && (s.st === 'baki' || s.st === 'shalet') && !s.one;
export const REVIEW_STEPS = [1, 3, 7];

/** the grade of a round from its counts — exact fractions, no rounding (5/9 is 55.6%, not 60%) */
export function gradeOf(right, total) {
  if (!(total > 0)) return 'fail';
  if (right * 100 >= total * 100) return 'perfect';
  if (right * 100 >= total * 80) return 'good';
  if (right * 100 >= total * 60) return 'ok';
  return 'fail';
}
export const pctOf = (right, total) => (total > 0 ? (right * 100) / total : 0);

/** the save object, normalised (and migrated when v grows) */
export function norm(G) {
  const m = (G.midrash && typeof G.midrash === 'object') ? G.midrash : (G.midrash = {});
  if (!(m.v >= 1)) m.v = V;
  if (typeof m.day !== 'string') m.day = '';
  if (!(m.days >= 0)) m.days = 0;
  for (const k of ['items', 'levels', 'rounds', 'bonus', 'tests']) if (!m[k] || typeof m[k] !== 'object' || Array.isArray(m[k])) m[k] = {};
  if (!(m.rank >= 0)) m.rank = 0;
  if (!Array.isArray(m.log)) m.log = [];
  return m;
}
/** a new play-day when the date (YYYY-MM-DD, the player's clock) changes → the play-day index */
export function touchDay(m, date) {
  if (date && m.day !== date) { m.day = date; m.days += 1; }
  return m.days;
}
const lvKey = (g, l) => `${g}-${l}`;
export function level(m, g, l) {
  const k = lvKey(g, l);
  const s = m.levels[k] || (m.levels[k] = { st: 'none', hi: [], bakiDay: 0, fails: 0 });
  if (!Array.isArray(s.hi)) s.hi = [];
  return s;
}
/** two question sets are "different" (§5.1) when at most half of the smaller one repeats */
export function differentSets(a, b) {
  const A = new Set(a), n = Math.min(A.size, new Set(b).size);
  let same = 0; for (const x of new Set(b)) if (A.has(x)) same++;
  return same * 2 <= n;
}

/**
 * one finished round → what it changes. r = { group, level, game, review?: bool, date, results: [{ id, ok, hint? }] }
 *   solo: true while this group-level has only one game (the prototype): two rounds of the same game with different sets count
 *   small: true when the level's whole pool fits in one round: two good rounds on two different play-days count instead of two sets
 *   results: one per item, ok = right on the first attempt (for triple games the caller already applied the triple rule)
 * → { right, total, pct, grade, pay: { items, bonus, total }, before, after, due: [ids], newBest }
 */
export function scoreRound(m, r) {
  norm(m && m.v ? { midrash: m } : m);
  const day = touchDay(m, r.date);
  const res = (r.results || []).map((x) => ({ id: String(x.id), ok: !!x.ok && !x.hint }));
  const total = res.length, right = res.filter((x) => x.ok).length;
  const grade = gradeOf(right, total), pct = pctOf(right, total);
  // (a) items, once per id (review rounds: every right item pays 10)
  let itemPts = 0;
  const due = [];
  for (const x of res) {
    const it = m.items[x.id] || (m.items[x.id] = { seen: 0, wrong: 0, due: 0, step: 0, paid: 0 });
    it.seen++;
    if (x.ok) {
      if (r.review) { itemPts += ITEM_PTS; if (it.due) { it.step++; it.due = it.step < REVIEW_STEPS.length ? day + REVIEW_STEPS[it.step] : 0; } }
      else if (!it.paid) { it.paid = 1; itemPts += ITEM_PTS; }
      if (!r.review && it.due && it.due <= day) { it.step++; it.due = it.step < REVIEW_STEPS.length ? day + REVIEW_STEPS[it.step] : 0; }
    } else {
      it.wrong++; it.step = 0; it.due = day + REVIEW_STEPS[0]; due.push(x.id);
    }
  }
  // (b) the round bonus, as a difference
  let bonus = 0, newBest = false;
  const gk = `${r.group}-${r.level}-${r.game}`;
  if (!r.review) {
    const want = BONUS[grade] || 0, had = m.bonus[gk] | 0;
    if (want > had) { bonus = want - had; m.bonus[gk] = want; }
    if (!(m.rounds[gk] >= pct)) { newBest = m.rounds[gk] != null; m.rounds[gk] = pct; }
  }
  // mastery
  const s = level(m, r.group, r.level), before = s.st, beforeHe = stateHe(s);
  const ids = res.map((x) => x.id);
  if (s.st === 'none') s.st = 'intro';
  if (!r.review && pct >= 80) {
    s.hi.push({ game: r.game, ids, day });
    if (s.hi.length > 12) s.hi.splice(0, s.hi.length - 12);
    if (s.st === 'intro') {
      // solo (one game can play this level so far): the same game counts; when the level's pool is too small for two different
      // sets (a board of 6 names is always the same 6), two good rounds on two different play-days prove it instead (wave 1)
      const pair = (cross) => s.hi.some((a, i) => s.hi.some((b, j) => j > i && (cross ? a.game !== b.game : true) && (differentSets(a.ids, b.ids) || (r.small && a.day !== b.day))));
      if (pair(true)) { s.st = 'baki'; s.bakiDay = day; s.one = 0; }
      else if (r.solo && pair(false)) { s.st = 'baki'; s.bakiDay = day; s.one = 1; }
    } else if ((s.st === 'baki' || s.st === 'shalet') && s.one && s.hi.some((h) => h.game !== r.game)) {
      // round-1 review (ChatGPT): "בקיא" from one game is marked "במשחק אחד" until a good round in a second game completes it
      s.one = 0;
    }
  }
  if (s.st === 'baki' && pct >= 90 && day - s.bakiDay >= 2 && before === 'baki') s.st = 'shalet';
  if ((before === 'baki' || before === 'shalet') && r.review) {
    if (pct < 60) { s.fails++; if (s.fails >= 2) { s.st = STATES[STATES.indexOf(s.st) - 1]; s.fails = 0; } }
    else s.fails = 0;
  }
  m.log.push({ d: day, g: r.group, l: r.level, game: r.game, pct: Math.round(pct * 10) / 10, rv: r.review ? 1 : 0 });
  if (m.log.length > 200) m.log.splice(0, m.log.length - 200);
  return { right, total, pct, grade, pay: { items: itemPts, bonus, total: itemPts + bonus }, before, after: s.st, beforeHe, afterHe: stateHe(s), due, newBest };
}
/** items whose review is due today (the badge on the home button counts them, at most 9 shown) */
export function dueItems(m) { const d = m.days; return Object.keys(m.items).filter((id) => m.items[id].due && m.items[id].due <= d); }

/** §3 the triple rule: the first submission of each triple decides its three items → results for scoreRound */
export function tripleResults(triples) {
  const out = [];
  for (const t of triples) { const ok = !!t.firstOk; for (const id of t.ids) out.push({ id, ok }); }
  return out;
}
