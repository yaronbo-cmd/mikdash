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
// bot seeds 1…200; written 2026-12-01
export const CAL = [
  {seed: 7301, H: 6, G: 4, P: 3, rates: {ok: 1, good: 0.905, perfect: 0.84}, note: "P raised to the fewest stones the bot needed"},   // 1
  {seed: 7302, H: 7, G: 4, P: 3, rates: {ok: 1, good: 0.94, perfect: 0.795}, note: "P raised to the fewest stones the bot needed"},   // 2
  {seed: 7303, H: 8, G: 5, P: 4, rates: {ok: 1, good: 0.51, perfect: 0.3}},   // 3
  {seed: 7304, H: 8, G: 6, P: 3, rates: {ok: 1, good: 0.675, perfect: 0.28}},   // 4
  {seed: 7305, H: 10, G: 6, P: 5, rates: {ok: 0.995, good: 0.64, perfect: 0.47}},   // 5
  {seed: 7306, H: 12, G: 10, P: 5, rates: {ok: 0.975, good: 0.53, perfect: 0.375}},   // 6
  {seed: 7307, K: 5, rates: {ok: 0.895, good: 0.79, perfect: 0.625}, note: "K 6→5; perfect outside the band (the ok bar wins)"},   // 7
  {seed: 7308, K: 5, rates: {ok: 0.95, good: 0.855, perfect: 0.615}, note: "K 7→5; perfect outside the band (the ok bar wins)"},   // 8
  {seed: 7309, K: 7, rates: {ok: 0.805, good: 0.675, perfect: 0.505}, note: "K 8→7; perfect outside the band (the ok bar wins)"},   // 9
  {seed: 7310, K: 6, rates: {ok: 0.88, good: 0.79, perfect: 0.67}, note: "K 9→6; perfect outside the band (the ok bar wins)"},   // 10
  {seed: 7311, K: 7, rates: {ok: 0.88, good: 0.805, perfect: 0.6}, note: "K 10→7; perfect outside the band (the ok bar wins)"},   // 11
  {seed: 7372, K: 7, rates: {ok: 0.82, good: 0.695, perfect: 0.495}, note: "seed+30; K 12→7; perfect outside the band (the ok bar wins)"},   // 12
  {seed: 7343, K: 7, rates: {ok: 0.77, good: 0.665, perfect: 0.495}, note: "seed+30; K 12→7; perfect outside the band (the ok bar wins)"},   // 13
  {seed: 7344, K: 9, rates: {ok: 0.765, good: 0.59, perfect: 0.415}, note: "seed+30; K 14→9; perfect outside the band (the ok bar wins)"},   // 14
  {seed: 7315, K: 8, rates: {ok: 0.765, good: 0.585, perfect: 0.38}, note: "K 16→8; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 15
  {seed: 7316, K: 8, rates: {ok: 0.735, good: 0.565, perfect: 0.4}, note: "K 18→8; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 16
  {seed: 7317, K: 9, rates: {ok: 0.74, good: 0.65, perfect: 0.445}, note: "K 20→9; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 17
  {seed: 7318, K: 8, rates: {ok: 0.745, good: 0.61, perfect: 0.435}, note: "K 22→8; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 18
  {seed: 7319, H: 12, G: 10, P: 5, rates: {ok: 0.99, good: 0.59, perfect: 0.25}},   // 19
  {seed: 7320, K: 6, rates: {ok: 0.875, good: 0.795, perfect: 0.56}, note: "K 10→6; perfect outside the band (the ok bar wins)"},   // 20
  {seed: 7321, K: 9, rates: {ok: 0.71, good: 0.525, perfect: 0.38}, note: "K 20→9; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 21
  {seed: 7322, H: 14, G: 11, P: 7, rates: {ok: 0.92, good: 0.52, perfect: 0.3}},   // 22
  {seed: 7353, K: 7, rates: {ok: 0.7, good: 0.57, perfect: 0.495}, note: "seed+30; K 12→7; perfect outside the band (the ok bar wins)"},   // 23
  {seed: 7324, K: 9, rates: {ok: 0.745, good: 0.66, perfect: 0.505}, note: "K 24→9; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 24
  {seed: 7325, H: 14, G: 7, P: 5, rates: {ok: 0.98, good: 0.61, perfect: 0.345}},   // 25
  {seed: 7326, K: 7, rates: {ok: 0.715, good: 0.625, perfect: 0.465}, note: "K 11→7; perfect outside the band (the ok bar wins)"},   // 26
  {seed: 7327, K: 7, rates: {ok: 0.735, good: 0.62, perfect: 0.4}, note: "K 24→7; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 27
  {seed: 7328, H: 14, G: 16, P: 9, rates: {ok: 0.74, good: 0.395, perfect: 0.105}, note: "H 16→14"},   // 28
  {seed: 7329, K: 7, rates: {ok: 0.705, good: 0.45, perfect: 0.19}, note: "K 14→7; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 29
  {seed: 7330, K: 5, rates: {ok: 0.73, good: 0.55, perfect: 0.415}, note: "K 30→5; no seed held the bar within 5 changes: K lowered further; perfect outside the band"},   // 30
];
// ── /CAL ──

export const MODE_HE = { race: 'טיפוס לדגל', puzzle: 'חידה', survival: 'הישרדות' };
export const HAZ_HE = { slip: 'חלקה', heavy: 'כבדה', big: 'גדולה', lock: 'נעולה' };

export const LEVELS = TABLE.map((t, k) => {
  const c = CAL[k] || {};
  const row = { ...t, lives: 3, seed: c.seed ?? t.seed };
  if (t.mode === 'race') { row.H = c.H ?? t.H; row.G = c.G ?? Math.ceil(t.N * 0.6); row.P = c.P ?? Math.ceil(t.N * 0.4); }
  else row.K = c.K ?? t.K;
  if (c.rates) row.rates = c.rates;
  return Object.freeze(row);
});

const cellsHe = (x) => (x === 1 ? 'תא אחד' : `${x} תאים`);
const stonesHe = (x) => (x === 1 ? 'אבן אחת' : `${x} אבנים`);
/** the three goals as the game's screen shows them (§3.7) */
export function goalsOf(L) {
  if (L.mode === 'race') return { ok: `להגיע לדגל (${cellsHe(L.H)}) בתוך ${stonesHe(L.N)}`, good: `להגיע לדגל בתוך ${stonesHe(L.G)}`, perfect: `להגיע לדגל בתוך ${stonesHe(L.P)}` };
  if (L.mode === 'puzzle') return { ok: `להניח ${stonesHe(L.K)} מתחת לקו האור (${cellsHe(L.L)})`, good: 'וגם לאבד לכל היותר לב אחד', perfect: 'וגם בלי שאף אבן נופלת' };
  return { ok: `להניח ${stonesHe(L.K)} עם לב אחד לפחות`, good: 'וגם להישאר עם 2 לבבות', perfect: 'וגם בלי שאף אבן נופלת (3 לבבות)' };
}
export function goalText(L) {
  if (L.mode === 'race') return `טיפוס לדגל: מגדל בגובה ${cellsHe(L.H)}`;
  if (L.mode === 'puzzle') return `חידה: ${stonesHe(L.K)}, וכל המגדל מתחת לקו האור`;
  return `הישרדות: ${stonesHe(L.K)}, ו־3 לבבות`;
}
