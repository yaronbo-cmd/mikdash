/* ── u148 ── regel/levels.js — the 24 levels of "עולה הרגל" (spec gal-3 §3.7, §3.8) and the endless mode's targets.
 *   { n, name, len, v0, vmax, a, u, chunks:['F','W2',…], gap, seed, double?, G, P }
 * G and P (and any vmax / gap the calibration changed) come from the CAL block below, written by
 * tools/p148-regel-calibrate.mjs (--write); never by hand. CHUNKS (the table of §3.5) lives in chunks.js and is re-exported.
 * Save ids: '1'…'24', 'endless'. Level n opens after "ok" in level n − 1; the endless mode after "ok" in level 8. */
import { CHUNKS, ALL_IDS } from './chunks.js';
export { CHUNKS };

const T = (s) => s.split(/[ ,]+/).filter(Boolean);
const PREV = (n) => [...new Set(BASE0.slice(0, n - 1).flatMap((r) => r.chunks))];
// ── u148 ── the table of §3.7 (u = the moving carts' speed, 0 = none yet)
const BASE0 = [
  { name: 'יוצאים מהכפר', len: 400, v0: 9, vmax: 10, a: 0.3, u: 0, chunks: T('F W2'), gap: 14, seed: 8401 },
  { name: 'גדרות השדה', len: 450, v0: 9, vmax: 10.5, a: 0.3, u: 0, chunks: T('F W2 J1 J3'), gap: 14, seed: 8402 },
  { name: 'בין הכרמים', len: 450, v0: 9, vmax: 10.5, a: 0.3, u: 0, chunks: T('F W2 R1 R3'), gap: 14, seed: 8403 },
  { name: 'השוקת', len: 500, v0: 9.5, vmax: 11, a: 0.3, u: 0, chunks: T('F W2 J1 J3 R1 R3'), gap: 13, seed: 8404 },
  { name: 'העגלה הראשונה', len: 500, v0: 9.5, vmax: 11, a: 0.3, u: 0, chunks: T('F C1 J1 R1 W2'), gap: 13, seed: 8405 },
  { name: 'גגות העגלות', len: 550, v0: 10, vmax: 11.5, a: 0.35, u: 0, chunks: T('C1 CR J3 R3 W2'), gap: 13, seed: 8406 },
  { name: 'עמק האלה', len: 600, v0: 10, vmax: 12, a: 0.35, u: 0, chunks: T('C1 CR J1 R1 ZZ'), gap: 12, seed: 8407 },
  { name: 'החנייה בעיר המחוז', len: 600, v0: 10, vmax: 12, a: 0.35, u: 0, chunks: 'prev', gap: 12, seed: 8408 },
  { name: 'עגלה מולך', len: 600, v0: 10, vmax: 12.5, a: 0.4, u: 4, chunks: T('F W2 M1 J1 R1'), gap: 12, seed: 8409 },
  { name: 'הדרך הצרה', len: 650, v0: 10.5, vmax: 13, a: 0.4, u: 4, chunks: T('M1 ZZ C1 J3'), gap: 12, seed: 8410 },
  { name: 'העדר', len: 650, v0: 10.5, vmax: 13, a: 0.4, u: 4, chunks: T('SH M1 W2 R1'), gap: 12, seed: 8411 },
  { name: 'מעלה ההר', len: 700, v0: 11, vmax: 13.5, a: 0.4, u: 5, chunks: T('SH M1 CR ZZ J1 R1'), gap: 11, seed: 8412 },
  { name: 'נעלי הקפיצה', len: 700, v0: 11, vmax: 14, a: 0.45, u: 5, chunks: T('PS W2 M1 J3'), gap: 11, seed: 8413 },
  { name: 'הסל המושך', len: 750, v0: 11, vmax: 14.5, a: 0.45, u: 5, chunks: T('PM CR SH R3'), gap: 11, seed: 8414 },
  { name: 'המגן', len: 750, v0: 11.5, vmax: 15, a: 0.45, u: 5, chunks: T('PG M1 ZZ J1 R1 C1'), gap: 11, seed: 8415 },
  { name: 'יער הארזים', len: 800, v0: 11.5, vmax: 15.5, a: 0.5, u: 5, chunks: 'prev', gap: 10, seed: 8416 },
  { name: 'קפוץ והתגלגל', len: 800, v0: 12, vmax: 16, a: 0.5, u: 5, chunks: T('JR J1 R1 W2'), gap: 10, seed: 8417 },
  { name: 'שבילי הגבעה', len: 850, v0: 12, vmax: 16.5, a: 0.5, u: 6, chunks: T('JR ZZ M1 CR'), gap: 10, seed: 8418 },
  { name: 'שיירות יורדות', len: 900, v0: 12, vmax: 17, a: 0.55, u: 6, chunks: T('M1 SH JR PS'), gap: 10, seed: 8419 },
  { name: 'מול החומה', len: 900, v0: 12.5, vmax: 17.5, a: 0.55, u: 6, chunks: 'all', gap: 10, seed: 8420 },
  { name: 'שער ירושלים', len: 1000, v0: 13, vmax: 18, a: 0.6, u: 6, chunks: 'all', gap: 9, seed: 8421 },
  { name: 'השוק', len: 1000, v0: 13, vmax: 18.5, a: 0.6, u: 6, chunks: T('ZZ JR M1 SH CR'), gap: 9, seed: 8422 },
  { name: 'המעלות להר הבית', len: 1100, v0: 13.5, vmax: 19, a: 0.6, u: 6, chunks: 'all', gap: 9, seed: 8423 },
  { name: 'התהלוכה', len: 1200, v0: 14, vmax: 20, a: 0.6, u: 6, chunks: 'all', gap: 8, seed: 8424, double: true },
];
for (let i = 0; i < BASE0.length; i++) {
  const r = BASE0[i];
  if (r.chunks === 'prev') r.chunks = PREV(i + 1);
  else if (r.chunks === 'all') r.chunks = ALL_IDS.slice();
  // the table's order (the "shorter chunk" rule walks it)
  r.chunks = ALL_IDS.filter((id) => r.chunks.includes(id));
}
// §3.14: the fork in every level from 6 (its card is at 6; at least 2 in a level), the combos from 10 (their card is at 10)
for (let i = 0; i < BASE0.length; i++) {
  const r = BASE0[i], n = i + 1, add = [];
  if (n >= 6) { add.push('FK'); r.fkMin = 2; }
  if (n >= 10) add.push('CB1', 'CB2');
  r.chunks = ALL_IDS.filter((id) => r.chunks.includes(id) || add.includes(id));
}
export const BASE = BASE0;

// ── CAL (written by tools/p148-regel-calibrate.mjs --write) ──
export const CAL = {
  seeds: 200,
  levels: [
    {n: 1, vmax: 10, gap: 14, count: 10, F: 60, Fsafe: 60, forks: 0, clean: 60, G: 56, P: 57, ok: 1, wG: 0.61, wP: 0.345, bar: 0.85, band: [0.35, 0.65], flag: "P outside the band"},
    {n: 2, vmax: 10.5, gap: 14, count: 12, F: 66, Fsafe: 66, forks: 0, clean: 66, G: 61, P: 62, ok: 0.96, wG: 0.685, wP: 0.475, bar: 0.85, band: [0.35, 0.65]},
    {n: 3, vmax: 10.5, gap: 14, count: 13, F: 54, Fsafe: 54, forks: 0, clean: 54, G: 49, P: 50, ok: 1, wG: 0.665, wP: 0.455, bar: 0.85, band: [0.35, 0.65]},
    {n: 4, vmax: 11, gap: 13, count: 15, F: 57, Fsafe: 57, forks: 0, clean: 57, G: 52, P: 53, ok: 0.925, wG: 0.565, wP: 0.42, bar: 0.85, band: [0.35, 0.65]},
    {n: 5, vmax: 11, gap: 13, count: 14, F: 72, Fsafe: 72, forks: 0, clean: 72, G: 55, P: 56, ok: 0.985, wG: 0.515, wP: 0.45, bar: 0.85, band: [0.3, 0.55]},
    {n: 6, vmax: 10, gap: 15, count: 13, F: 83, Fsafe: 53, forks: 3, clean: 83, G: 53, P: 54, hardShare: 1, ok: 0.855, wG: 0.515, wP: 0.43, bar: 0.85, band: [0.3, 0.55], vmax0: 11.5, gap0: 13},
    {n: 7, vmax: 12, gap: 12, count: 11, F: 108, Fsafe: 78, forks: 3, clean: 108, G: 51, P: 53, hardShare: 1, ok: 0.855, wG: 0.545, wP: 0.42, bar: 0.85, band: [0.3, 0.55]},
    {n: 8, vmax: 11.5, gap: 12, count: 15, F: 100, Fsafe: 60, forks: 4, clean: 100, G: 62, P: 64, hardShare: 1, ok: 0.885, wG: 0.53, wP: 0.4, bar: 0.85, band: [0.3, 0.55], vmax0: 12},
    {n: 9, vmax: 12.5, gap: 12, count: 13, F: 87, Fsafe: 57, forks: 3, clean: 87, G: 57, P: 59, hardShare: 1, ok: 0.955, wG: 0.5, wP: 0.31, bar: 0.75, band: [0.25, 0.45]},
    {n: 10, vmax: 13, gap: 12, count: 12, F: 85, Fsafe: 65, forks: 2, clean: 85, G: 50, P: 53, hardShare: 0.961, ok: 0.89, wG: 0.56, wP: 0.38, bar: 0.75, band: [0.25, 0.45]},
    {n: 11, vmax: 13, gap: 12, count: 13, F: 78, Fsafe: 58, forks: 2, clean: 78, G: 52, P: 55, hardShare: 1, ok: 0.95, wG: 0.605, wP: 0.355, bar: 0.75, band: [0.25, 0.45]},
    {n: 12, vmax: 13.5, gap: 11, count: 16, F: 112, Fsafe: 82, forks: 3, clean: 112, G: 60, P: 63, hardShare: 1, ok: 0.78, wG: 0.53, wP: 0.325, bar: 0.75, band: [0.25, 0.45]},
    {n: 13, vmax: 12.5, gap: 13, count: 13, F: 90, Fsafe: 60, forks: 3, clean: 90, G: 53, P: 59, hardShare: 1, ok: 0.755, wG: 0.545, wP: 0.245, bar: 0.75, band: [0.15, 0.35], vmax0: 14, gap0: 11},
    {n: 14, vmax: 14.5, gap: 11, count: 14, F: 104, Fsafe: 84, forks: 2, clean: 104, G: 66, P: 70, hardShare: 0.96, ok: 0.885, wG: 0.505, wP: 0.25, bar: 0.75, band: [0.15, 0.35]},
    {n: 15, vmax: 14, gap: 11, count: 16, F: 106, Fsafe: 76, forks: 3, clean: 106, G: 69, P: 76, hardShare: 1, ok: 0.755, wG: 0.535, wP: 0.24, bar: 0.75, band: [0.15, 0.35], vmax0: 15},
    {n: 16, vmax: 15.5, gap: 10, count: 21, F: 123, Fsafe: 103, forks: 2, clean: 121, G: 95, P: 102, hardShare: 1, ok: 0.85, wG: 0.51, wP: 0.22, bar: 0.75, band: [0.15, 0.35]},
    {n: 17, vmax: 16, gap: 10, count: 17, F: 120, Fsafe: 70, forks: 5, clean: 120, G: 75, P: 84, hardShare: 1, ok: 0.85, wG: 0.515, wP: 0.17, bar: 0.65, band: [0.1, 0.25]},
    {n: 18, vmax: 15, gap: 12, count: 15, F: 138, Fsafe: 108, forks: 3, clean: 138, G: 56, P: 70, hardShare: 1, ok: 0.72, wG: 0.505, wP: 0.17, bar: 0.65, band: [0.1, 0.25], vmax0: 16.5, gap0: 10},
    {n: 19, vmax: 17, gap: 10, count: 17, F: 150, Fsafe: 70, forks: 8, clean: 150, G: 78, P: 90, hardShare: 1, ok: 0.895, wG: 0.5, wP: 0.17, bar: 0.65, band: [0.1, 0.25]},
    {n: 20, vmax: 17.5, gap: 10, count: 21, F: 138, Fsafe: 108, forks: 3, clean: 138, G: 89, P: 101, hardShare: 1, ok: 0.71, wG: 0.51, wP: 0.17, bar: 0.65, band: [0.1, 0.25]},
    {n: 21, vmax: 18, gap: 9, count: 26, F: 162, Fsafe: 142, forks: 2, clean: 162, G: 110, P: 124, hardShare: 1, ok: 0.755, wG: 0.5, wP: 0.09, bar: 0.65, band: [0.05, 0.15]},
    {n: 22, vmax: 16.7, gap: 11, count: 19, F: 144, Fsafe: 104, forks: 4, clean: 144, G: 76, P: 93, hardShare: 1, ok: 0.68, wG: 0.54, wP: 0.1, bar: 0.65, band: [0.05, 0.15], vmax0: 18.5, gap0: 9, a: 0.54, a0: 0.6},
    {n: 23, vmax: 17.5, gap: 12, count: 28, F: 151, Fsafe: 131, forks: 2, clean: 151, G: 113, P: 127, hardShare: 1, ok: 0.66, wG: 0.51, wP: 0.095, bar: 0.65, band: [0.05, 0.15], vmax0: 19, gap0: 9},
    {n: 24, vmax: 18.5, gap: 8, count: 31, F: 175, Fsafe: 145, forks: 3, clean: 175, G: 111, P: 130, hardShare: 1, ok: 0.505, wG: 0.405, wP: 0.11, bar: 0.65, band: [0.05, 0.15], vmax0: 20, flag: "manual: ok under the bar"},
  ],
  endless: {T0: 850, targets: [850, 1350, 1850, 2400, 3050], median: 850, min: 75, max: 3742, runs: 30},
};
// ── /CAL ──

export const ENDLESS_OPEN_AT = 8;
/** the endless targets by rank (bronze … master), from the calibration (§3.9 (4)); model.js ENDLESS_TARGETS.regel copies it */
export const ENDLESS_TARGETS = (CAL && CAL.endless && CAL.endless.targets) || [600, 950, 1300, 1700, 2150];
export const groupOf = (n) => Math.min(6, Math.ceil(n / 4));
const calOf = (n) => (CAL && Array.isArray(CAL.levels) ? CAL.levels.find((c) => c && c.n === n) : null) || null;
/** a level row as the game plays it (with the calibration's vmax, gap, G and P) */
export function levelRow(i, cal = calOf(i + 1)) {
  const b = BASE[i];
  const vmax = cal && cal.vmax != null ? cal.vmax : b.vmax, gap = cal && cal.gap != null ? cal.gap : b.gap, a = cal && cal.a != null ? cal.a : b.a;
  const G = cal ? cal.G : 1, P = cal ? cal.P : 2;
  return Object.freeze({ n: i + 1, name: b.name, len: b.len, v0: b.v0, vmax, a, u: b.u, chunks: b.chunks, gap, seed: b.seed, double: !!b.double, fkMin: b.fkMin || 0, G, P, cal: cal || null });
}
export const LEVELS = BASE.map((_, i) => levelRow(i));

/** the "חדש" cards (§3.2): what a level brings for the first time, by its chunks */
export const FEATURES = [
  ['roll', ['R1', 'R3']], ['ramp', ['C1', 'CR']], ['fork', ['FK']], ['mover', ['M1']], ['combo', ['CB1', 'CB2']], ['sheep', ['SH']], ['shoes', ['PS']], ['magnet', ['PM']], ['shield', ['PG']], ['jr', ['JR']],
];
export const featuresOf = (L) => FEATURES.filter(([, ids]) => ids.some((id) => L.chunks.includes(id))).map(([k]) => k);

/** the three lines of the game screen (§3.8) */
export function goalsOf(L) {
  return { ok: 'להגיע לשער', good: `להגיע עם ${L.G} פירות`, perfect: `להגיע עם ${L.P} פירות` };
}
export const goalLine = (L) => `רגיל: להגיע לשער · טוב: ${L.G} פירות · מושלם: ${L.P} פירות`;
