/* ── u153 ── arba/levels.js — the 60 stations of "ארבע בנדבך" (spec gal-4 §2.2, §2.3, §2.5, §2.6, §10.1.1–2).
 * Odd station = a match against the builder, even = a puzzle (puzzles.js). One row a station:
 *   match:  { n, kind:'match', grade (1…10, §2.8), pop, boss, first:'child'|'builder', pref (the builder's preference list: its
 *            tie-break and the whole "character" of grades 1–3), target:[when the child starts, when the builder starts] }
 *   puzzle: { n, kind:'puzzle', puzzle (puzzles.js row) }
 * The spec's table (TABLE below, before calibration):
 *   1–10 grades 1–3 with the auto help · 11–24 grades 4–6 (from 21 the child also plays second) · 25–40 grades 6–8, PopOut at 25,
 *   29, 33, 37 · 41–60 grades 8–10, regular and PopOut alternating · a boss (best of three, the segment's top grade) at 11, 23,
 *   35, 47, 59.
 *   Who starts (§2.2): the child in 1–20; from 21 the matches alternate: 21 the builder, 23 the child, 25 the builder …; in a boss
 *   the starter alternates game by game (game 1 = the station's starter).
 * CAL (below) is written by tools/p153-arba-calib.mjs (the grade and the preference list, so the bands of §2.9 pass) and by
 * tools/p153-arba-solve.mjs (the target numbers, §10.1.2: the depth-10 player bot from that side against the station's builder,
 * its number of moves + 2). Never edit CAL by hand. STATIONS = TABLE with CAL laid over it. */
import { PUZZLES, puzzleName } from './puzzles.js';

/** the builders' preference lists (each a permutation of the columns, all from the middle outwards) */
export const PREFS = [
  [3, 2, 4, 1, 5, 0, 6], [3, 4, 2, 5, 1, 6, 0], [2, 3, 4, 1, 5, 0, 6], [4, 3, 2, 5, 1, 6, 0],
  [3, 2, 4, 5, 1, 0, 6], [3, 4, 2, 1, 5, 6, 0], [2, 4, 3, 1, 5, 6, 0], [4, 2, 3, 5, 1, 0, 6],
];
export const BOSSES = [11, 23, 35, 47, 59];
const BASE_GRADE = {
  1: 1, 3: 2, 5: 2, 7: 3, 9: 3, 11: 4,
  13: 4, 15: 4, 17: 5, 19: 5, 21: 5, 23: 6,
  25: 6, 27: 6, 29: 6, 31: 7, 33: 7, 35: 8, 37: 7, 39: 8,
  41: 8, 43: 8, 45: 8, 47: 9, 49: 9, 51: 9, 53: 9, 55: 9, 57: 10, 59: 10,
};
const POP = new Set([25, 29, 33, 37, 43, 47, 51, 55, 59]);
/** the allowed grades of a station (the §2.3 range; calibration moves inside it, or one step out and records it) */
export function gradeRange(n) {
  if (n <= 10) return [1, 3];
  if (n <= 24) return [4, 6];
  if (n <= 40) return [6, 8];
  return [8, 10];
}
export const starterOf = (n) => (n <= 20 ? 'child' : ((n - 21) / 2) % 2 === 0 ? 'builder' : 'child');

export const TABLE = Array.from({ length: 60 }, (_, i) => {
  const n = i + 1;
  if (n % 2 === 0) return { n, kind: 'puzzle', puzzle: PUZZLES.find((p) => p.n === n) };
  return { n, kind: 'match', grade: BASE_GRADE[n], pop: POP.has(n), boss: BOSSES.includes(n), first: starterOf(n), prefI: ((n - 1) / 2) % PREFS.length, target: [null, null] };
});

// ── CAL (written by tools/p153-arba-calib.mjs and tools/p153-arba-solve.mjs) ──
export const CAL = {
  1: { g: 3, p: 0, t: [6, 14] },
  3: { g: 3, p: 3, t: [13, 11] },
  5: { g: 3, p: 4, t: [6, 14] },
  7: { g: 4, p: 4, t: [6, 14], flag: "grade 4 outside the spec's 1–3" },
  9: { g: 4, p: 6, t: [6, 14], flag: "grade 4 outside the spec's 1–3" },
  11: { g: 4, p: 5, t: [6, 13] },
  13: { g: 4, p: 0, t: [6, 14] },
  15: { g: 4, p: 2, t: [6, 14] },
  17: { g: 5, p: 0, t: [12, 17] },
  19: { g: 5, p: 1, t: [12, 17] },
  21: { g: 5, p: 4, t: [12, 17] },
  23: { g: 6, p: 3, t: [18, 18] },
  25: { g: 6, p: 4, t: [10, 12] },
  27: { g: 6, p: 4, t: [19, 17] },
  29: { g: 6, p: 0, t: [10, 12] },
  31: { g: 7, p: 7, t: [20, 16] },
  33: { g: 6, p: 1, t: [10, 12] },
  35: { g: 7, p: 1, t: [18, 22] },
  37: { g: 6, p: 5, t: [10, 12] },
  39: { g: 7, p: 6, t: [22, 16] },
  41: { g: 10, p: 7, t: [null, 23] },
  43: { g: 8, p: 5, t: [14, null] },
  45: { g: 10, p: 3, t: [null, 23] },
  47: { g: 7, p: 7, t: [12, 17], flag: "grade 7 outside the spec's 8–10" },
  49: { g: 9, p: 0, t: [null, 21] },
  51: { g: 8, p: 1, t: [14, null] },
  53: { g: 9, p: 2, t: [null, 21] },
  55: { g: 8, p: 3, t: [13, null] },
  57: { g: 9, p: 4, t: [null, 21] },
  59: { g: 7, p: 6, t: [12, 17], flag: "grade 7 outside the spec's 8–10" },
};
// ── /CAL ──

export const STATIONS = TABLE.map((S) => {
  if (S.kind !== 'match') return S;
  const c = CAL[S.n] || {};
  const prefI = c.p != null ? c.p : S.prefI;
  return { ...S, grade: c.g != null ? c.g : S.grade, prefI, pref: PREFS[prefI], target: c.t ? c.t.slice() : [12, 12], flag: c.flag || null };
});
export const stationOf = (n) => STATIONS[+n - 1] || null;
/** the target of a match for the side that starts (§10.1.2) */
export const targetOf = (S, starter) => { const i = starter === 'builder' ? 1 : 0, t = S.target || []; return t[i] || t[1 - i] || 12; };

/** the features a station brings (the "new" cards; ids 'arba:<k>' in the save's seen) */
export function featuresOf(S) {
  const f = [];
  if (S.n === 1) f.push('help');
  if (S.n === 2) f.push('puzzle');
  if (S.kind === 'match' && S.boss && S.n === 11) f.push('boss');
  if (S.n === 21) f.push('second');
  if ((S.kind === 'match' && S.pop) || (S.kind === 'puzzle' && S.puzzle.pop)) f.push('pop');
  if (S.kind === 'puzzle' && S.puzzle.board.some((r) => r.includes('*'))) f.push('corner');
  if (S.kind === 'puzzle' && S.puzzle.board.some((r) => r.includes('#'))) f.push('rock');
  return f;
}
export function nameOf(S) {
  if (S.kind === 'puzzle') return `חידה: ${puzzleName(S.puzzle)}`;
  if (S.boss) return S.pop ? 'בוס, שליפה: הטוב משלושה' : 'בוס: הטוב משלושה';
  return S.pop ? 'משחק שליפה' : 'משחק מול הבנאי';
}
export const titleOf = (S) => `תחנה ${S.n}: ${nameOf(S)}`;
/** the goals' lines for the game screen (§2.6) */
export function goalsOf(S) {
  if (S.kind === 'puzzle') return { ok: 'לפתור את החידה', good: 'לפתור בלי רמז', perfect: 'לפתור בניסיון הראשון ובלי רמז' };
  const t = targetOf(S, S.first);
  if (S.boss) {
    const t2 = targetOf(S, S.first === 'child' ? 'builder' : 'child');
    const tt = t === t2 ? `${t}` : `${Math.min(t, t2)}–${Math.max(t, t2)}`;
    return { ok: 'לנצח בסדרה (הטוב משלושה)', good: 'לנצח 2:0', perfect: `לנצח 2:0, ובכל משחק לעמוד ביעד (${tt} מהלכים)` };
  }
  return { ok: 'לנצח את הבנאי', good: `לנצח בתוך ${t + 3} מהלכים שלך`, perfect: `לנצח בתוך ${t} מהלכים שלך` };
}

/* ───────── the grades (§2.6) ───────── */
/** one match: fail = a loss or a draw; ok = a win; good = a win within the target + 3 of YOUR moves; perfect = within the
 *  target. A hint in the game caps it at ok (§2.7). */
export function gradeMatch({ won, moves, target, hint = 0 }) {
  if (!won) return 'fail';
  if (hint > 0) return 'ok';
  if (moves <= target) return 'perfect';
  if (moves <= target + 3) return 'good';
  return 'ok';
}
/** a boss series (best of three): games = [{ won, lost, moves, target, hint }…]; ok = won the series; good = 2:0; perfect = 2:0
 *  and both games within the target (a hint in a game caps the series at ok). After three games without two wins (draws), the
 *  series is the child's when it won more games than the builder. */
export function gradeBoss(games) {
  const w = games.filter((g) => g.won).length, l = games.filter((g) => g.lost).length;
  if (w < 2 && !(games.length >= 3 && w > l)) return 'fail';
  if (games.some((g) => g.hint > 0)) return 'ok';
  if (!(w === 2 && l === 0 && games.length === 2)) return 'ok';
  return games.every((g) => g.moves <= g.target) ? 'perfect' : 'good';
}
/** the series is over: someone has two wins, or three games were played */
export const bossOver = (games) => games.filter((g) => g.won).length >= 2 || games.filter((g) => g.lost).length >= 2 || games.length >= 3;
/** a puzzle: no fail (you try again); ok = solved; good = without a hint; perfect = on the first try and without a hint */
export function gradePuzzle({ solved, tries = 1, hint = 0 }) {
  if (!solved) return null;
  if (hint > 0) return 'ok';
  return tries <= 1 ? 'perfect' : 'good';
}
