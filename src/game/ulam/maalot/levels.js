/* ── u153 ── maalot/levels.js — the 30 levels of "מרוץ המעלות" in five chapters (spec gal-4 §3.6, §10.2.9). One row a level:
 *   { n, name, riv:['A'|'S'|'G'…], seed, fl:[floor0 (the plaza, 30×20), floor1, …] }
 *   floor = { h, links:[['s', x, n] stairs · ['p', x, n] plank bridge (0.7·n planks) · ['l', x] ladder · ['g', x] shortcut gate
 *             · ['b', x] hanging box], walls:[[x,y,w,h]…], q:[[x,y]…] quarries, fast:[[x,y,w,h]…] speed floors, cart:[[x,y]…] }
 * A floor's coordinates are its own: x 0…30 left to right, y 0 at its top edge (where the links start) to h at its foot. The last
 * floor's links are always the real stairs (model.js REAL, by the cycle 12 · 15 · 12, one lane for every priest); what is written
 * there is ignored. Every non-last floor has at least as many links as priests (a stair a rival stands above is closed to you).
 * Chapters: א 1–6 stairs only (1 = one floor, 2–3 two, then three; 1 → 2 collectors; from ב three or four floors: a level whose
 * crossings skip a floor got a fourth plain one, rule-67 round 1, so that it lasts 60–120 s) · ב 7–12 a crossing a level (7 ladder,
 * 8 plank, 9 speed floor, 10 shortcut gate, 11 cart, 12 all) · ג 13–18 the stones come back only in 2–3 tight quarries, every 4 s
 * · ד 19–24 the hanging box and the guardian, one rival of each type · ה 25–30 two different routes on every floor (long and
 * safe / short and crowded). The rivals' speeds (0.80–1.00 of the child's) and collecting thresholds (6–20, rule-67 round 1:
 * one rival per level is usually the strong one; the type and its behaviour stay) come from the CAL block, written by
 * tools/p153-maalot-calib.mjs (--search --write); never edit it by hand. LEVELS = TABLE with CAL laid over it. A level's id in the save is
 * its number; level n opens when n−1 has a result. */
import { realOf } from './model.js';

const s = (x, n) => ['s', x, n], p = (x, n) => ['p', x, n], l = (x) => ['l', x], g = (x) => ['g', x], b = (x) => ['b', x];
const PL = (links, o = {}) => ({ h: 20, links, walls: o.w || [], q: o.q || [[8, 10], [22, 10]], fast: o.f || [], cart: o.c || null });
const UP = (links, o = {}) => ({ h: o.h || 22, links, walls: o.w || [], q: o.q || [[8, 7], [22, 7]], fast: o.f || [], cart: o.c || null });
const TOP = (o = {}) => UP([], o);
// chapter ג on: two or three tight quarries in the contested middle
const QC = (h) => [[15, h * 0.42], [9, h * 0.7], [21, h * 0.7]];

export const TABLE = [
  // ── א: stairs only
  { n: 1, riv: ['A'], fl: [PL([], { q: [[2, 18], [28, 18]] })] },
  { n: 2, riv: ['A'], fl: [PL([s(6, 15), s(24, 15)], { q: [[15, 7], [15, 14]] }), TOP()] },
  { n: 3, riv: ['A'], fl: [PL([s(4, 16), s(15, 16), s(26, 16)], { w: [[11, 8, 8, 1]], q: [[6, 12], [24, 12]] }), TOP({ w: [[13, 5, 4, 1]] })] },
  { n: 4, riv: ['A', 'A'], fl: [PL([s(5, 15), s(15, 15), s(25, 15)], { q: [[4, 16], [26, 16]] }), UP([s(4, 16), s(15, 16), s(26, 16)], { w: [[9, 6, 4, 2], [17, 6, 4, 2]] }), TOP()] },
  { n: 5, riv: ['A', 'A'], fl: [PL([s(3, 16), s(12, 15), s(27, 15)], { w: [[17, 4, 2, 10]] }), UP([s(8, 15), s(20, 16), s(28, 17)], { w: [[12, 3, 1, 8]], q: [[6, 8], [24, 9]] }), TOP({ w: [[6, 6, 5, 1], [19, 6, 5, 1]] })] },
  { n: 6, riv: ['A', 'A'], fl: [PL([s(6, 17), s(15, 16), s(24, 17)], { w: [[10, 9, 10, 1]], q: [[5, 14], [25, 14]] }), UP([s(3, 15), s(11, 15), s(19, 15)], { w: [[23, 2, 1, 9]], q: [[16, 8], [27, 9]] }), TOP({ w: [[3, 7, 4, 4], [23, 7, 4, 4]] })] },
  // ── ב: a crossing a level
  { n: 7, riv: ['A', 'A'], fl: [PL([s(4, 16), l(15), s(26, 16)], { w: [[11, 6, 1, 6], [18, 6, 1, 6]] }), UP([s(6, 15), s(13, 15), s(22, 15)], { q: [[9, 8], [26, 8]] }), UP([s(4, 16), s(15, 16), s(26, 16)], { w: [[9, 8, 12, 1]], q: [[6, 10], [24, 10]] }), TOP()] },
  { n: 8, riv: ['A', 'A'], fl: [PL([s(5, 16), p(15, 14), s(25, 16)], { w: [[9, 12, 12, 1]] }), UP([p(8, 14), s(18, 15), s(27, 15)], { w: [[12, 4, 2, 6]], q: [[5, 8], [22, 9]] }), TOP({ w: [[12, 8, 6, 1]] })] },
  { n: 9, riv: ['A', 'A'], fl: [PL([s(6, 17), s(15, 15), s(24, 17)], { f: [[3, 3, 6, 13], [21, 3, 6, 13]], w: [[11, 12, 8, 1]] }), UP([s(4, 16), s(15, 16), s(26, 16)], { f: [[9, 2, 12, 3]], q: [[7, 9], [23, 9]] }), TOP({ f: [[2, 5, 26, 2]] })] },
  { n: 10, riv: ['A', 'A'], fl: [PL([s(4, 16), g(15), s(26, 16)], { w: [[10, 7, 1, 8], [19, 7, 1, 8]] }), UP([s(6, 15), s(20, 15), s(27, 15)], { q: [[10, 8], [24, 9]] }), UP([s(5, 16), s(15, 17), s(25, 16)], { w: [[12, 4, 1, 10], [17, 4, 1, 10]], q: [[6, 9], [24, 9]] }), TOP({ w: [[9, 6, 3, 3], [18, 6, 3, 3]] })] },
  { n: 11, riv: ['A', 'A'], fl: [PL([s(5, 16), s(15, 15), s(25, 16)], { c: [[3, 8], [27, 8], [27, 12], [3, 12]] }), UP([s(4, 15), s(14, 15), s(24, 15)], { c: [[2, 5], [28, 5]], q: [[9, 10], [20, 10]] }), TOP({ c: [[4, 9], [26, 9]] })] },
  { n: 12, riv: ['A', 'A'], fl: [PL([s(3, 16), l(10), p(17, 14), g(24)], { f: [[12, 4, 8, 10]], c: [[2, 15], [28, 15]] }), UP([s(5, 15), s(14, 16), s(21, 15), s(27, 15)], { c: [[8, 4], [22, 4], [22, 10], [8, 10]], q: [[4, 9], [25, 9]] }), UP([s(4, 16), s(12, 16), s(20, 16), s(27, 16)], { f: [[10, 8, 10, 3]], q: [[6, 10], [24, 10]] }), TOP({ f: [[3, 4, 5, 8], [22, 4, 5, 8]] })] },
  // ── ג: quarries only, every 4 s
  { n: 13, riv: ['A', 'S'], fl: [PL([s(4, 16), s(15, 16), g(26)], { q: QC(20).slice(0, 2) }), UP([s(5, 15), p(15, 14), s(25, 15)], { q: QC(22).slice(0, 2) }), UP([s(4, 16), s(15, 16), s(26, 16)], { q: QC(22).slice(0, 2), w: [[8, 5, 1, 7], [21, 5, 1, 7]] }), TOP({ q: QC(22).slice(0, 2) })] },
  { n: 14, riv: ['A', 'S'], fl: [PL([s(3, 16), p(12, 14), s(21, 16), s(28, 17)], { q: QC(20), w: [[7, 5, 1, 8], [24, 5, 1, 8]] }), UP([s(7, 15), l(15), s(23, 15)], { q: QC(22).slice(0, 2) }), UP([s(4, 16), s(14, 16), s(25, 16)], { q: QC(22).slice(0, 2), w: [[18, 5, 6, 1]] }), TOP({ q: QC(22).slice(0, 2) })] },
  { n: 15, riv: ['A', 'S'], fl: [PL([s(5, 17), g(15), s(25, 17)], { q: QC(20), c: [[4, 6], [26, 6]] }), UP([s(4, 15), s(15, 15), p(26, 14)], { q: [[15, 8], [6, 10]], f: [[9, 2, 12, 3]] }), UP([s(6, 16), s(15, 16), s(24, 16)], { q: QC(22).slice(0, 2), w: [[3, 9, 6, 1], [21, 9, 6, 1]] }), TOP({ q: QC(22).slice(0, 2) })] },
  { n: 16, riv: ['A', 'A', 'S'], fl: [PL([s(3, 16), s(11, 16), s(19, 16), p(27, 14)], { q: QC(20) }), UP([s(4, 15), l(11), s(19, 15), s(26, 15)], { q: QC(22), w: [[14, 3, 2, 6]] }), UP([s(3, 16), s(11, 16), s(19, 16), s(27, 16)], { q: QC(22), w: [[6, 5, 1, 8], [23, 5, 1, 8]] }), TOP({ q: QC(22) })] },
  { n: 17, riv: ['A', 'A', 'S'], fl: [PL([s(4, 17), g(11), s(19, 16), s(26, 17)], { q: QC(20), c: [[3, 16], [27, 16]] }), UP([s(3, 15), s(10, 15), p(20, 14), s(27, 15)], { q: QC(22), f: [[13, 2, 4, 9]] }), TOP({ q: QC(22) })] },
  { n: 18, riv: ['A', 'A', 'S'], fl: [PL([s(3, 16), l(9), s(16, 16), p(23, 14), s(28, 16)], { q: QC(20), w: [[12, 6, 1, 8], [19, 6, 1, 8]], c: [[2, 16], [28, 16]] }), UP([s(5, 15), s(12, 15), s(19, 15), s(26, 15)], { q: QC(22), c: [[3, 10], [27, 10]] }), UP([s(4, 16), s(11, 16), s(18, 16), s(25, 16)], { q: QC(22), w: [[8, 12, 14, 1]] }), TOP({ q: QC(22), w: [[10, 5, 1, 6], [19, 5, 1, 6]] })] },
  // ── ד: the hanging box and the guardian
  { n: 19, riv: ['A', 'S', 'G'], fl: [PL([s(3, 16), s(11, 16), b(17), s(22, 16), s(28, 16)], { q: QC(20) }), UP([s(4, 15), s(11, 15), s(16, 15), s(21, 15), s(27, 15)], { q: QC(22) }), TOP({ q: QC(22) })] },
  { n: 20, riv: ['A', 'S', 'G'], fl: [PL([s(4, 17), s(10, 16), b(15), p(21, 14), s(27, 17)], { q: QC(20), w: [[13, 8, 4, 1]] }), UP([s(3, 15), s(9, 15), s(16, 15), s(23, 15), s(28, 15)], { q: QC(22) }), TOP({ q: QC(22) })] },
  { n: 21, riv: ['A', 'S', 'G'], fl: [PL([s(3, 16), g(9), s(15, 16), b(21), s(27, 16)], { q: QC(20), c: [[2, 9], [28, 9], [28, 13], [2, 13]] }), UP([s(5, 15), s(12, 15), s(19, 15), s(26, 15)], { q: QC(22) }), UP([s(3, 16), s(10, 16), s(17, 16), s(24, 16)], { q: QC(22), w: [[11, 3, 1, 6]] }), TOP({ q: QC(22), f: [[11, 3, 8, 8]] })] },
  { n: 22, riv: ['A', 'S', 'G'], fl: [PL([s(3, 17), s(9, 16), p(16, 14), b(22), s(28, 17)], { q: QC(20), f: [[2, 4, 4, 12], [24, 4, 4, 12]] }), UP([s(4, 15), s(10, 15), s(16, 16), s(22, 15), s(28, 15)], { q: QC(22), w: [[7, 6, 1, 6], [25, 6, 1, 6]] }), UP([s(4, 16), s(11, 16), s(18, 16), s(26, 16)], { q: QC(22), w: [[6, 10, 5, 1], [19, 10, 5, 1]] }), TOP({ q: QC(22) })] },
  { n: 23, riv: ['A', 'S', 'G'], fl: [PL([s(4, 16), s(10, 16), s(16, 16), b(22), s(27, 16)], { q: QC(20), w: [[7, 10, 6, 1], [18, 10, 6, 1]] }), UP([s(3, 15), s(10, 15), g(17), s(23, 15), s(28, 15)], { q: QC(22), c: [[3, 9], [27, 9]] }), UP([s(3, 16), s(9, 16), s(15, 16), s(21, 16), s(27, 16)], { q: QC(22), w: [[11, 6, 1, 7], [18, 6, 1, 7]] }), TOP({ q: QC(22) })] },
  { n: 24, riv: ['A', 'S', 'G'], fl: [PL([s(3, 17), p(9, 14), g(15), b(21), s(27, 17)], { q: QC(20), c: [[4, 5], [26, 5], [26, 9], [4, 9]], f: [[12, 11, 6, 6]] }), UP([s(4, 16), s(10, 16), s(16, 16), s(22, 16), s(28, 16)], { q: QC(22), w: [[13, 3, 1, 7]] }), TOP({ q: QC(22), w: [[8, 4, 3, 2], [19, 4, 3, 2]] })] },
  // ── ה: two routes on every floor — left: long and safe; right: short and crowded (a cart, a narrow quarry, a gate or planks)
  { n: 25, riv: ['A', 'S', 'G'], fl: [PL([s(3, 18), s(9, 18), p(21, 14), g(27)], { w: [[14.5, 0, 1, 15]], q: [[7, 12], [22, 9]], c: [[17, 6], [29, 6]] }), UP([s(3, 17), s(9, 17), p(20, 14), s(26, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 7], [22, 6]], c: [[17, 4], [29, 4]] }), TOP({ q: QC(22) })] },
  { n: 26, riv: ['A', 'S', 'G'], fl: [PL([s(4, 18), s(10, 18), s(19, 16), g(25)], { w: [[14.5, 0, 1, 15]], q: [[7, 12], [24, 8]], f: [[2, 2, 3, 15]], c: [[17, 10], [29, 10], [29, 13], [17, 13]] }), UP([s(3, 17), s(9, 17), p(21, 14), s(27, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 7], [23, 7]], c: [[16, 5], [29, 5]] }), TOP({ q: QC(22) })] },
  { n: 27, riv: ['A', 'S', 'G'], fl: [PL([s(3, 18), s(10, 18), p(19, 14), s(25, 16)], { w: [[14.5, 0, 1, 15]], q: [[8, 12], [22, 6]], c: [[17, 9], [29, 9]] }), UP([s(4, 17), s(11, 17), g(19), s(26, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 7], [22, 8]], c: [[17, 3], [29, 3]] }), TOP({ q: QC(22) })] },
  { n: 28, riv: ['A', 'S', 'G'], fl: [PL([s(3, 18), l(9), p(19, 14), s(26, 16)], { w: [[14.5, 0, 1, 15]], q: [[7, 11], [22, 9]], f: [[16, 2, 2, 12]], c: [[18, 13], [29, 13], [29, 6], [18, 6]] }), UP([s(3, 17), s(10, 17), p(20, 14), s(26, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 8], [23, 7]], c: [[17, 6], [29, 6]] }), UP([s(3, 17), s(10, 17), p(20, 14), s(26, 16)], { w: [[14.5, 0, 1, 12]], q: [[6, 9], [22, 9]], c: [[17, 8], [29, 8]] }), TOP({ q: QC(22), c: [[3, 10], [27, 10]] })] },
  { n: 29, riv: ['A', 'S', 'G'], fl: [PL([s(4, 18), s(11, 18), g(19), p(26, 14)], { w: [[14.5, 0, 1, 15]], q: [[7, 12], [22, 8]], c: [[16.5, 5], [29, 5], [29, 11], [16.5, 11]] }), UP([s(3, 17), s(10, 17), s(20, 16), s(26, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 7], [23, 6]], f: [[17, 6, 10, 2]], c: [[17, 3], [29, 3]] }), TOP({ q: QC(22), f: [[4, 3, 3, 8], [23, 3, 3, 8]] })] },
  { n: 30, riv: ['A', 'S', 'G'], fl: [PL([s(3, 18), s(9, 18), g(19), s(26, 16)], { w: [[14.5, 0, 1, 15]], q: [[6, 12], [22, 9]], c: [[17, 6], [29, 6], [29, 12], [17, 12]], f: [[16, 14, 12, 2]] }), UP([s(4, 17), s(11, 17), p(19, 14), s(26, 16)], { w: [[14.5, 0, 1, 10]], q: [[7, 7], [22, 8]], c: [[17, 4], [29, 4]] }), TOP({ q: QC(22), c: [[4, 6], [26, 6], [26, 10], [4, 10]] })] },
];

export const NAMES = [
  'הרחבה', 'שתי קומות', 'החומה הנמוכה', 'שלוש קומות', 'הקיר שבאמצע', 'המעבר הצר',
  'הסולם', 'הגשרון', 'רצפת ההאצה', 'שער הקיצור', 'עגלת האבנים', 'כל הדרכים',
  'המחצבות', 'ארבעה גרמים', 'עגלה ושער', 'ארבעה כהנים', 'מאבק השטח', 'המבוך',
  'התיבה המשתלשלת', 'תיבה וגשרון', 'השומר', 'שתי תיבות', 'שער ותיבה', 'כל המכשולים',
  'שני מסלולים', 'ארוך או צפוף', 'תיבה בצד הצר', 'הסולם הבטוח', 'הגשרון הצפוף', 'המרוץ הגדול',
];

// ── CAL (written by tools/p153-maalot-calib.mjs --write) ──
export const CAL = {
  1: { spd: [0.8], thr: [10], rates: { ok: 1, perfect: 0.83, secs: 26 } },
  2: { spd: [0.84], thr: [12], rates: { ok: 1, perfect: 0.8, secs: 52 } },
  3: { spd: [0.92], thr: [14], rates: { ok: 0.9, perfect: 0.83, secs: 51 } },
  4: { spd: [0.96, 0.8], thr: [14, 14], rates: { ok: 0.87, perfect: 0.9, secs: 86 } },
  5: { spd: [1, 0.8], thr: [14, 8], rates: { ok: 0.93, perfect: 0.83, secs: 92 } },
  6: { spd: [0.94, 0.91], thr: [8, 12], rates: { ok: 0.87, perfect: 0.8, secs: 87 } },
  7: { spd: [0.9, 0.84], thr: [10, 14], rates: { ok: 0.77, perfect: 0.83, secs: 85 } },
  8: { spd: [0.98, 0.8], thr: [20, 8], rates: { ok: 0.6, perfect: 0.77, secs: 70 } },
  9: { spd: [1, 0.96], thr: [14, 14], rates: { ok: 0.67, perfect: 0.73, secs: 79 } },
  10: { spd: [0.84, 0.8], thr: [6, 14], rates: { ok: 0.63, perfect: 0.77, secs: 91 } },
  11: { spd: [1, 0.88], thr: [14, 10], rates: { ok: 0.67, perfect: 0.53, secs: 90 } },
  12: { spd: [1, 0.96], thr: [8, 12], rates: { ok: 0.73, perfect: 0.83, secs: 84 } },
  13: { spd: [0.98, 0.8], thr: [6, 12], rates: { ok: 0.47, perfect: 0.4, secs: 91 } },
  14: { spd: [0.94, 0.8], thr: [14, 16], rates: { ok: 0.4, perfect: 0.33, secs: 88 } },
  15: { spd: [0.98, 0.84], thr: [14, 10], rates: { ok: 0.5, perfect: 0.53, secs: 88 } },
  16: { spd: [0.96, 0.92, 0.9], thr: [10, 10, 12], rates: { ok: 0.57, perfect: 0.4, secs: 77 } },
  17: { spd: [0.8, 0.8, 0.8], thr: [14, 14, 10], rates: { ok: 0.53, perfect: 0.4, secs: 64 } },
  18: { spd: [0.92, 0.92, 0.84], thr: [6, 12, 10], rates: { ok: 0.47, perfect: 0.43, secs: 91 } },
  19: { spd: [0.94, 0.91, 0.8], thr: [16, 10, 14], rates: { ok: 0.43, perfect: 0.7, secs: 63 } },
  20: { spd: [1, 0.96, 0.8], thr: [8, 14, 8], rates: { ok: 0.43, perfect: 0.27, secs: 64 } },
  21: { spd: [0.98, 0.88, 0.84], thr: [14, 10, 8], rates: { ok: 0.43, perfect: 0.53, secs: 87 } },
  22: { spd: [0.96, 0.8, 0.84], thr: [10, 10, 20], rates: { ok: 0.4, perfect: 0.57, secs: 90 } },
  23: { spd: [0.88, 0.92, 0.88], thr: [20, 10, 8], rates: { ok: 0.47, perfect: 0.4, secs: 79 } },
  24: { spd: [1, 0.92, 1], thr: [14, 10, 8], rates: { ok: 0.4, perfect: 0.4, secs: 64 } },
  25: { spd: [0.84, 0.8, 0.8], thr: [8, 10, 8], rates: { ok: 0.43, perfect: 0.33, secs: 73 } },
  26: { spd: [0.8, 0.88, 0.8], thr: [14, 8, 8], rates: { ok: 0.3, perfect: 0.3, secs: 71 } },
  27: { spd: [0.92, 1, 0.84], thr: [10, 10, 6], rates: { ok: 0.4, perfect: 0.4, secs: 65 } },
  28: { spd: [0.9, 0.92, 0.98], thr: [6, 10, 20], rates: { ok: 0.23, perfect: 0.4, secs: 77 } },
  29: { spd: [0.88, 0.85, 0.82], thr: [16, 12, 10], rates: { ok: 0.37, perfect: 0.33, secs: 81 } },
  30: { spd: [1, 0.8, 0.8], thr: [10, 14, 10], rates: { ok: 0.33, perfect: 0.37, secs: 60 } },
};
// ── /CAL ──

/** the great stairs of the last floor are 10 units long (the other flights 7) and the landing above them 6 deep, the gate at its
 *  far edge: the real steps keep their number (12 · 15 · 12), only the drawing is longer (rule-67 round 1: a lead of 5 steps is a
 *  real lead, and the levels nearer 60–120 s) */
const RGAP = 10, LANDD = 6;
/** the default rival speeds by chapter, before calibration */
const SPD0 = [0.84, 0.86, 0.88, 0.9, 0.92];
export const LEVELS = TABLE.map((t, k) => {
  const c = CAL[t.n] || {}, ch = Math.ceil(t.n / 6);
  const spd = c.spd || t.riv.map((_, i) => Math.max(0.8, SPD0[ch - 1] - 0.03 * i));
  // the rivals' collecting thresholds (rivals.js profOf: the type's own, 14 · 10 · 8, unless the calibration set one)
  const rp = t.riv.map((kind, i) => (c.thr && c.thr[i] != null ? { thr: c.thr[i] } : {}));
  return Object.freeze({ rgap: RGAP, land: LANDD, ...t, name: NAMES[k], seed: (t.n * 7919 + 153) >>> 0, spd, rp, ch, real: realOf(t.n), rates: c.rates || null });
});

/** the "new" cards a level shows the first time (index.js / view.js keep what was seen) */
export const FEATURES = [['stairs', 1], ['ladder', 7], ['plank', 8], ['fast', 9], ['gate', 10], ['cart', 11], ['quarry', 13], ['S', 13], ['box', 19], ['G', 19], ['routes', 25]];
export function featuresOf(L) {
  const all = L.fl.flatMap((f) => f.links || []), kinds = new Set(all.map((x) => x[0]));
  const has = {
    stairs: true, ladder: kinds.has('l'), plank: kinds.has('p'), gate: kinds.has('g'), box: kinds.has('b'),
    fast: L.fl.some((f) => (f.fast || []).length), cart: L.fl.some((f) => f.cart), quarry: L.n >= 13,
    S: L.riv.includes('S'), G: L.riv.includes('G'), routes: L.n >= 25,
  };
  return FEATURES.filter(([k, n]) => L.n >= n && has[k]).map(([k]) => k);
}
export const GOALS = { ok: 'להגיע ראשון לשער', good: 'ראשון, ובלי להיתקע במעלה בלי אבנים', perfect: 'טוב, ובשער לכל יריב נשארו 5 מעלות לפחות' };
export const goalsOf = () => ({ ...GOALS });
export const goalLine = (L) => `אספו אבנים בצבע שלכם ועלו ראשונים: ${L.real.n} ${L.real.name} בסוף`;
