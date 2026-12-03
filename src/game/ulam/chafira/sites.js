/* ── u142 ── chafira/sites.js — the eight dig sites, literally from the spec's table (§6.2, §6.3).
 *
 *   SITES[n-1] → { id:'s<n>', n, cols, rows, finds:[find ids], shapes:[{ find, part? }], rocks:[[row, col]…], seed, B, Q, P }
 *   siteOf(id | n) → the site, or null
 *
 * The grid "6×5" is read as 6 columns wide and 5 rows tall (landscape). The tiles are one find in two shapes of 1×2
 * (part 0 and part 1). Rocks are fixed per site (visible from the start, so every other cell is a legal opening cell).
 * B / Q / P: computed ONCE by tools/p142-chafira-calibrate.mjs (§6.1: the logic solver's strikes, median over every legal opening
 * cell from the site's seed; P = +2, Q = +6, B = +12) and stored here in CAL; the spec's table numbers are only the target.
 * ── /u142 ── */

const T = (n, cols, rows, finds, rocks = []) => ({ n, cols, rows, finds, rocks });
const RAW = [
  T(1, 6, 5, ['tekia', 'shekel']),
  T(2, 6, 5, ['soreg', 'chotam']),
  T(3, 7, 6, ['katros', 'sefel', 'shekel']),
  T(4, 7, 6, ['tekia', 'paamon', 'chotam']),
  T(5, 8, 6, ['soreg', 'katros', 'sefel', 'arichim']),
  T(6, 8, 6, ['tekia', 'paamon', 'shekel', 'arichim']),
  T(7, 9, 7, ['soreg', 'katros', 'sefel', 'chotam', 'shekel'], [[1, 6], [3, 2], [5, 5]]),
  T(8, 9, 7, ['tekia', 'soreg', 'katros', 'paamon', 'arichim'], [[1, 2], [2, 6], [5, 1], [5, 6]]),
];
// the spec's calibration targets (§6.2) — for the report only
export const TARGET = { 1: [22, 18, 14], 2: [22, 18, 14], 3: [30, 25, 20], 4: [30, 25, 20], 5: [36, 30, 25], 6: [36, 30, 25], 7: [46, 39, 33], 8: [46, 39, 33] };
// ── calibrated (tools/p142-chafira-calibrate.mjs): n → [median solver strikes, B, Q, P] ──
export const CAL = { 1: [10, 22, 16, 12], 2: [8, 20, 14, 10], 3: [11, 23, 17, 13], 4: [12, 24, 18, 14], 5: [24, 36, 30, 26], 6: [21, 33, 27, 23], 7: [21, 33, 27, 23], 8: [32, 44, 38, 34] };
// ── /calibrated ──

export const SITES = RAW.map((s) => {
  const shapes = [];
  for (const f of s.finds) { if (f === 'arichim') { shapes.push({ find: f, part: 0 }, { find: f, part: 1 }); } else shapes.push({ find: f }); }
  const c = CAL[s.n] || [0, 99, 99, 99];
  return { id: 's' + s.n, ...s, shapes, seed: 142000 + s.n * 101, median: c[0], B: c[1], Q: c[2], P: c[3] };
});
export function siteOf(x) {
  if (x && typeof x === 'object') return x;
  const n = typeof x === 'number' ? x : parseInt(String(x || '').replace(/^s/, ''), 10);
  return SITES[n - 1] || null;
}
