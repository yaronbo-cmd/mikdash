/* ── u143 ── migdal/levels.js — the 30 levels of "מגדל הנדבכים" (spec gal-2 §3.6, §3.8). One row a level:
 *   { n, mode:'race'|'puzzle'|'survival', plat, H?, L?, K?, N?, lives:3, haz:{ slip?, heavy?, big?, lock? },
 *     wind:{ from, a, dir:+1|−1 }|null, help, bag:5|7, seed, G?, P? }
 * TABLE is the spec's table word for word. The calibrated numbers (seed, H for a race, K for a puzzle or survival, G and P for a
 * race, and the bot's measured rates) come from the block CAL below, written by tools/p143-migdal-calibrate.mjs (`--write`);
 * never edit it by hand. LEVELS = TABLE with CAL laid over it. A level's id in the save is its number; level n opens when level
 * n−1 has a result (ok or better). Wind dir: +1 = to the right (ימינה), −1 = to the left (שמאלה). */

const R = 'race', P = 'puzzle', S = 'survival';
const W = (from, a, dir) => ({ from, a, dir });
export const TABLE = [
  { n: 1, mode: R, plat: 7, H: 6, N: 30, haz: {}, wind: null, help: 0, bag: 5, seed: 7301 },
  { n: 2, mode: R, plat: 7, H: 7, N: 30, haz: {}, wind: null, help: 0, bag: 5, seed: 7302 },
  { n: 3, mode: R, plat: 7, H: 8, N: 30, haz: {}, wind: null, help: 0, bag: 5, seed: 7303 },
  { n: 4, mode: R, plat: 7, H: 8, N: 30, haz: {}, wind: null, help: 0, bag: 7, seed: 7304 },
  { n: 5, mode: R, plat: 7, H: 10, N: 30, haz: {}, wind: null, help: 0, bag: 7, seed: 7305 },
  { n: 6, mode: R, plat: 7, H: 12, N: 40, haz: {}, wind: null, help: 0, bag: 7, seed: 7306 },
  { n: 7, mode: P, plat: 6, L: 6, K: 6, haz: {}, wind: null, help: 0, bag: 5, seed: 7307 },
  { n: 8, mode: P, plat: 6, L: 7, K: 7, haz: {}, wind: null, help: 0, bag: 5, seed: 7308 },
  { n: 9, mode: P, plat: 6, L: 8, K: 8, haz: {}, wind: null, help: 0, bag: 7, seed: 7309 },
  { n: 10, mode: P, plat: 6, L: 8, K: 9, haz: {}, wind: null, help: 0, bag: 7, seed: 7310 },
  { n: 11, mode: P, plat: 6, L: 9, K: 10, haz: {}, wind: null, help: 0, bag: 7, seed: 7311 },
  { n: 12, mode: P, plat: 6, L: 10, K: 12, haz: {}, wind: null, help: 0, bag: 7, seed: 7312 },
  { n: 13, mode: S, plat: 6, K: 12, haz: {}, wind: null, help: 1, bag: 7, seed: 7313 },
  { n: 14, mode: S, plat: 6, K: 14, haz: { slip: 5 }, wind: null, help: 1, bag: 7, seed: 7314 },
  { n: 15, mode: S, plat: 6, K: 16, haz: { slip: 4 }, wind: null, help: 1, bag: 7, seed: 7315 },
  { n: 16, mode: S, plat: 6, K: 18, haz: { heavy: 6 }, wind: null, help: 2, bag: 7, seed: 7316 },
  { n: 17, mode: S, plat: 6, K: 20, haz: { slip: 4, heavy: 7 }, wind: null, help: 2, bag: 7, seed: 7317 },
  { n: 18, mode: S, plat: 6, K: 22, haz: { slip: 4, heavy: 7 }, wind: null, help: 2, bag: 7, seed: 7318 },
  { n: 19, mode: R, plat: 6, H: 12, N: 40, haz: { big: 5 }, wind: null, help: 1, bag: 7, seed: 7319 },
  { n: 20, mode: P, plat: 6, L: 9, K: 10, haz: { lock: 3 }, wind: null, help: 1, bag: 7, seed: 7320 },
  { n: 21, mode: S, plat: 6, K: 20, haz: {}, wind: W(8, 0.02, 1), help: 2, bag: 7, seed: 7321 },
  { n: 22, mode: R, plat: 6, H: 14, N: 40, haz: { heavy: 6 }, wind: W(10, 0.02, -1), help: 1, bag: 7, seed: 7322 },
  { n: 23, mode: P, plat: 6, L: 10, K: 12, haz: { big: 4, lock: 5 }, wind: null, help: 1, bag: 7, seed: 7323 },
  { n: 24, mode: S, plat: 6, K: 24, haz: { slip: 4 }, wind: W(8, 0.02, 1), help: 2, bag: 7, seed: 7324 },
  { n: 25, mode: R, plat: 5, H: 14, N: 40, haz: { big: 5, slip: 4 }, wind: null, help: 1, bag: 7, seed: 7325 },
  { n: 26, mode: P, plat: 5, L: 10, K: 11, haz: {}, wind: W(8, 0.02, -1), help: 1, bag: 7, seed: 7326 },
  { n: 27, mode: S, plat: 5, K: 24, haz: { heavy: 5, slip: 4 }, wind: W(10, 0.02, 1), help: 2, bag: 7, seed: 7327 },
  { n: 28, mode: R, plat: 5, H: 16, N: 40, haz: {}, wind: W(8, 0.03, -1), help: 1, bag: 7, seed: 7328 },
  { n: 29, mode: P, plat: 5, L: 12, K: 14, haz: { big: 4, lock: 3 }, wind: null, help: 1, bag: 7, seed: 7329 },
  { n: 30, mode: S, plat: 5, K: 30, haz: { big: 6, slip: 4, heavy: 5, lock: 7 }, wind: W(10, 0.03, 1), help: 3, bag: 7, seed: 7330 },
];

// ── CAL (written by tools/p143-migdal-calibrate.mjs --write) ──
// bot seeds 1…200 (with the look-ahead); written 2026-12-01
export const CAL = [
  {seed: 7301, H: 6, G: 4, P: 3, rates: {ok: 1, good: 0.98, perfect: 0.95}, note: "P raised to the fewest stones the bot needed"},   // 1
  {seed: 7302, H: 7, G: 4, P: 3, rates: {ok: 1, good: 0.94, perfect: 0.795}, note: "P raised to the fewest stones the bot needed"},   // 2
  {seed: 7303, H: 8, G: 5, P: 4, rates: {ok: 1, good: 0.645, perfect: 0.345}},   // 3
  {seed: 7304, H: 8, G: 4, P: 3, rates: {ok: 1, good: 0.785, perfect: 0.725}, note: "P raised to the fewest stones the bot needed"},   // 4
  {seed: 7305, H: 10, G: 6, P: 5, rates: {ok: 1, good: 0.73, perfect: 0.525}, note: "P raised to the fewest stones the bot needed"},   // 5
  {seed: 7306, H: 12, G: 6, P: 5, rates: {ok: 1, good: 0.52, perfect: 0.4}},   // 6
  {seed: 7307, K: 5, rates: {ok: 0.895, good: 0.805, perfect: 0.535}, note: "K 6→5; perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1},   // 7
  {seed: 7308, K: 6, rates: {ok: 0.925, good: 0.79, perfect: 0.515}, note: "K 7→6; perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1},   // 8
  {seed: 7309, K: 7, rates: {ok: 0.845, good: 0.73, perfect: 0.455}, note: "K 8→7; perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1},   // 9
  {seed: 7310, K: 7, rates: {ok: 0.905, good: 0.825, perfect: 0.275}, note: "K 9→7; perfect line M 1.5 (build 143 review: perfect = no stone fell and the top ≤ L − M)", M: 1.5},   // 10
  {seed: 7311, K: 8, rates: {ok: 0.88, good: 0.805, perfect: 0.49}, note: "K 10→8; perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1},   // 11
  {seed: 7342, K: 9, rates: {ok: 0.79, good: 0.685, perfect: 0.46}, note: "seed+30; K 12→9; K at the limit 9: ok under the bar; perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1},   // 12
  {seed: 7313, K: 12, rates: {ok: 0.74, good: 0.615, perfect: 0.37}, note: "perfect outside the band (the ok bar wins)"},   // 13
  {seed: 7314, K: 11, rates: {ok: 0.745, good: 0.645, perfect: 0.445}, note: "K 14→11; perfect outside the band (the ok bar wins)"},   // 14
  {seed: 7375, K: 12, rates: {ok: 0.715, good: 0.605, perfect: 0.365}, note: "seed+60; K 16→12; perfect outside the band (the ok bar wins)"},   // 15
  {seed: 7406, K: 14, rates: {ok: 0.68, good: 0.56, perfect: 0.325}, note: "seed+90; K 18→14; K at the limit 14: ok under the bar"},   // 16
  {seed: 7317, K: 15, rates: {ok: 0.635, good: 0.485, perfect: 0.245}, note: "K 20→15; K at the limit 15: ok under the bar"},   // 17
  {seed: 7408, K: 17, help: 4, rates: {ok: 0.615, good: 0.475, perfect: 0.16}, note: "seed+90; K 22→17; help 2→4"},   // 18
  {seed: 7319, H: 12, G: 6, P: 5, rates: {ok: 1, good: 0.7, perfect: 0.63}, note: "P raised to the fewest stones the bot needed"},   // 19
  {seed: 7350, K: 9, rates: {ok: 0.66, good: 0.61, perfect: 0.16}, note: "seed+30; K 10→9; K at the limit 9: ok under the bar; perfect line M 0.5 (build 143 review: perfect = no stone fell and the top ≤ L − M)", M: 0.5},   // 20
  {seed: 7321, K: 17, help: 4, rates: {ok: 0.455, good: 0.355, perfect: 0.17}, note: "K 20→17; help 2→4; still under 0.6: hand check (0.455)"},   // 21
  {seed: 7322, H: 14, G: 12, P: 9, rates: {ok: 0.975, good: 0.585, perfect: 0.15}},   // 22
  {seed: 7383, K: 9, help: 3, rates: {ok: 0.48, good: 0.45, perfect: 0.215}, note: "seed+60; K 12→9; help 1→3; still under 0.6: hand check (0.48); perfect line M 1 (build 143 review: perfect = no stone fell and the top ≤ L − M)", M: 1},   // 23
  {seed: 7324, K: 17, help: 4, rates: {ok: 0.49, good: 0.39, perfect: 0.225}, note: "K 24→17; help 2→4; K lowered (help +2 not enough); still under 0.6: hand check (0.49)"},   // 24
  {seed: 7325, H: 14, G: 7, P: 5, rates: {ok: 0.99, good: 0.615, perfect: 0.455}},   // 25
  {seed: 7356, K: 9, help: 2, rates: {ok: 0.615, good: 0.57, perfect: 0.04}, note: "seed+30; K 11→9; help 1→2; perfect line M 1.5 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 1.5},   // 26
  {seed: 7327, K: 14, help: 4, rates: {ok: 0.38, good: 0.255, perfect: 0.12}, note: "K 24→14; help 2→4; K lowered (help +2 not enough); K lowered under the floor to 14 (build 143 review: ok ≥ 0.35; hazards, wind and help kept); still under 0.6: hand check (0.38)"},   // 27
  {seed: 7328, H: 16, G: 15, P: 8, rates: {ok: 0.8, good: 0.45, perfect: 0.19}},   // 28
  {seed: 7329, K: 9, help: 3, rates: {ok: 0.44, good: 0.375, perfect: 0.035}, note: "K 14→9; help 1→3; K lowered (help +2 not enough); still under 0.6: hand check (0.44); perfect line M 2 (build 143 review: perfect = no stone fell and the top ≤ L − M); perfect outside the band", M: 2},   // 29
  {seed: 7390, K: 13, help: 5, rates: {ok: 0.44, good: 0.235, perfect: 0.08}, note: "seed+60; K 30→13; help 3→5; K lowered (help +2 not enough); K lowered under the floor to 13 (build 143 review: ok ≥ 0.35; hazards, wind and help kept); still under 0.6: hand check (0.44)"},   // 30
];
// ── /CAL ──

// ── u143 review 1 (T6) ── one new thing at a time: level 1 is drag and "הנח" only; turning comes at level 2, with its "חדש" card
export const NO_TURN = new Set([1]);
export const MODE_HE = { race: 'טיפוס לדגל', puzzle: 'חידה', survival: 'הישרדות' };
export const HAZ_HE = { slip: 'חלקה', heavy: 'כבדה', big: 'גדולה', lock: 'נעולה' };

export const LEVELS = TABLE.map((t, k) => {
  const c = CAL[k] || {};
  const row = { ...t, lives: 3, seed: c.seed ?? t.seed };
  if (t.mode === 'race') { row.H = c.H ?? t.H; row.G = c.G ?? Math.ceil(t.N * 0.6); row.P = c.P ?? Math.ceil(t.N * 0.4); }
  else row.K = c.K ?? t.K;
  if (t.mode === 'puzzle' && c.M != null) row.M = c.M;   // ── u143 review 1 (T4) ── the gold "קו המושלם" lies M cells under the line
  if (NO_TURN.has(t.n)) row.noTurn = true;               // ── u143 review 1 (T6) ── level 1: drag and "הנח" only
  if (c.help != null) row.help = c.help;          // (the lead's rescue: more "חיזוק" before a shorter tower)
  if (c.haz) row.haz = c.haz;                     // (… and only then one hazard or the wind one notch softer)
  if (c.wind) row.wind = c.wind;
  if (c.rates) row.rates = c.rates;
  return Object.freeze(row);
});

const cellsHe = (x) => (x === 1 ? 'תא אחד' : `${x} תאים`);
const stonesHe = (x) => (x === 1 ? 'אבן אחת' : `${x} אבנים`);
/** the three goals as the game's screen shows them (§3.7) */
export function goalsOf(L) {
  if (L.mode === 'race') return { ok: `להגיע לדגל (${cellsHe(L.H)}) בתוך ${stonesHe(L.N)}`, good: `להגיע לדגל בתוך ${stonesHe(L.G)}`, perfect: `להגיע לדגל בתוך ${stonesHe(L.P)}` };
  if (L.mode === 'puzzle') return { ok: `להניח ${stonesHe(L.K)} מתחת לקו האור (${cellsHe(L.L)})`, good: 'וגם לאבד לכל היותר לב אחד', perfect: L.M != null ? `וגם בלי שאף אבן נופלת, וכל המגדל מתחת לקו המושלם (${cellsHe(L.L - L.M)})` : 'וגם בלי שאף אבן נופלת' };
  return { ok: `להניח ${stonesHe(L.K)} עם לב אחד לפחות`, good: 'וגם להישאר עם 2 לבבות', perfect: 'וגם בלי שאף אבן נופלת (3 לבבות)' };
}
export function goalText(L) {
  if (L.mode === 'race') return `טיפוס לדגל: מגדל בגובה ${cellsHe(L.H)}`;
  if (L.mode === 'puzzle') return `חידה: ${stonesHe(L.K)}, וכל המגדל מתחת לקו האור`;
  return `הישרדות: ${stonesHe(L.K)}, ו־3 לבבות`;
}
