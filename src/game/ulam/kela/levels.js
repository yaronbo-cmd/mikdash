/* ── u143 ── kela/levels.js — the 25 levels of "קלע המחצבה" (spec gal-2 §2.8, §2.10). One row a level:
 *   { n, name, ammo:['R','Q',…], items:[[part, ...args]], weak:[[i, j]], tip?, goliath?:{x}, N, G, P }
 * The parts are those of §2.7 (model.js PARTS): x = the centre, y = the surface the part stands on. A level has no seed (it is fixed);
 * the seeds are the bot's only. N = ammo.length after the calibration: the calibration adds 'R' to the end of the queue (add)
 * and sets G and P from the bot's rates (a row's `hand: { G: 'N-1' }` caps G at N − 1, kept by every re-run). The block CAL below is written by tools/p143-kela-calibrate.mjs (--write); never by hand.
 * A level that does not stand or that the bot cannot pass gets its offending item moved by 10 units a try, and the change is
 * written here in a comment ("moved") and reported in the calibration table — never silently. */

// ── u143 ── the levels as the spec writes them (§2.8)
export const BASE = [
  { name: 'שתי קסדות', ammo: 'RRR', items: [['pole', 400, 370, 'helmet', 50], ['pole', 260, 370, 'helmet', 50]] },
  { name: 'השער', ammo: 'RRR', items: [['gate', 380, 370], ['pole', 380, 296, 'shield', 46], ['pole', 220, 370, 'helmet', 44]] },
  { name: 'מעל המגדל', ammo: 'RRRR', items: [['col', 420, 370, 3, 'wood'], ['pole', 420, 280, 'helmet', 44], ['col', 300, 370, 3, 'wood'], ['pole', 360, 370, 'shield', 44]], tip: 'מגן מאחורי מגדל? משוך הרבה למטה, והאבן תעלה ותיפול מעליו' },
  { name: 'שתי קומות', ammo: 'RRRR', items: [['gate', 400, 370], ['gate', 400, 296], ['pole', 400, 222, 'helmet', 44], ['pole', 400, 370, 'shield', 42]] },
  { name: 'כדי החרס', ammo: 'QRR', items: [['jar', 300, 370], ['jar', 330, 370], ['jar', 360, 370], ['jar', 390, 370], ['plank', 345, 340, 130], ['pole', 345, 330, 'helmet', 44]] },
  { name: 'מגדלי חרס', ammo: 'QQR', items: [['col', 320, 370, 4, 'clay'], ['pole', 320, 250, 'helmet', 40], ['col', 200, 370, 2, 'clay'], ['pole', 200, 310, 'shield', 44]] },
  { name: 'גשר החרס', ammo: 'QRQ', items: [['col', 330, 370, 2, 'clay'], ['col', 430, 370, 2, 'clay'], ['plank', 380, 310, 140], ['pole', 380, 300, 'helmet', 44], ['pole', 380, 370, 'shield', 42]] },
  { name: 'חרס ועץ', ammo: 'QRQR', items: [['wall', 300, 370, 3, 3, 'clay'], ['pole', 300, 280, 'helmet', 40], ['gate', 470, 370], ['pole', 470, 296, 'shield', 44]] },
  { name: 'בית האבן', ammo: 'HRR', items: [['hut', 380, 370, 'stone'], ['pole', 380, 292, 'helmet', 44], ['pole', 380, 370, 'shield', 40]] },
  // hand (build 143 review 1, K5): the bot never reached "מושלם" (w(P) = 0); P = the calibrated G and G = G + 1 (hand.P/G, kept by every re-run)
  { name: 'חומת הגזית', ammo: 'HRRR', items: [['wall', 460, 370, 2, 4, 'stone'], ['pole', 330, 370, 'helmet', 50], ['pole', 220, 370, 'shield', 50]], hand: { P: 'G', G: 'G+1' } },
  { name: 'שני בתים', ammo: 'HRH', items: [['hut', 260, 370, 'stone'], ['hut', 450, 370, 'wood'], ['pole', 260, 292, 'shield', 44], ['pole', 450, 300, 'helmet', 44]] },
  // hand (build 143 review 1, K5): the bot never reached "מושלם" (w(P) = 0); P = the calibrated G and G = G + 1 (hand.P/G, kept by every re-run)
  { name: 'המצודה הקטנה', ammo: 'HRRH', items: [['wall', 250, 370, 2, 3, 'stone'], ['wall', 470, 370, 2, 3, 'stone'], ['slab', 360, 280, 250], ['pole', 360, 262, 'helmet', 44], ['pole', 360, 370, 'shield', 50]], hand: { P: 'G', G: 'G+1' } },
  { name: 'יער הקורות', ammo: 'FRF', items: [['gate', 250, 370], ['gate', 250, 296], ['gate', 250, 222], ['pole', 250, 148, 'helmet', 40]] },
  // hand (build 143 review 1, K5): the bot never reached "מושלם" (w(P) = 0); P = the calibrated G and G = G + 1 (hand.P/G, kept by every re-run)
  { name: 'על הגבעה', ammo: 'FFR', items: [['hill', 180, 160, 60], ['gate', 180, 310], ['pole', 180, 236, 'shield', 44], ['col', 440, 370, 2, 'wood'], ['pole', 400, 370, 'helmet', 44]], hand: { P: 'G', G: 'G+1' } },
  { name: 'שורת שערים', ammo: 'FFRF', items: [['gate', 150, 370], ['gate', 280, 370], ['gate', 410, 370], ['pole', 150, 370, 'helmet', 40], ['pole', 280, 370, 'shield', 42], ['pole', 410, 370, 'helmet', 40]] },
  // moved (calibration): the hill, its tower and its helmet from x 110 to x 130 (items 0–2, +20) — at 110 the bot won 60% (bar 75%)
  { name: 'המגדל הרחוק', ammo: 'FRFR', items: [['hill', 130, 140, 90], ['col', 130, 280, 3, 'wood'], ['pole', 130, 190, 'helmet', 40], ['pole', 330, 370, 'shield', 48]] },
  { name: 'אבן המפתח', ammo: 'RHR', items: [['wall', 360, 370, 3, 3, 'stone'], ['slab', 360, 280, 110], ['pole', 360, 262, 'helmet', 44]], weak: [[0, 1]] },
  { name: 'הקורה השבורה', ammo: 'FRQR', items: [['col', 300, 370, 2, 'stone'], ['col', 440, 370, 2, 'stone'], ['plank', 370, 310, 170], ['pole', 330, 300, 'helmet', 40], ['pole', 410, 300, 'shield', 40], ['pole', 370, 370, 'helmet', 36]], weak: [[2, 0]] },
  { name: 'מגדל על כדים', ammo: 'QHR', items: [['jar', 340, 370], ['jar', 370, 370], ['jar', 400, 370], ['slab', 370, 340, 110], ['col', 370, 322, 3, 'stone'], ['pole', 370, 232, 'helmet', 40], ['pole', 220, 370, 'shield', 46]] },
  // hand (build 143 review 1, K5): the bot never reached "מושלם" (w(P) = 0); P = the calibrated G and G = G + 1 (hand.P/G, kept by every re-run)
  { name: 'שתי מצודות', ammo: 'HFQR', items: [['hut', 220, 370, 'stone'], ['hut', 460, 370, 'wood'], ['pole', 220, 292, 'shield', 44], ['pole', 460, 300, 'helmet', 44], ['pole', 340, 370, 'helmet', 50]], weak: [[0, 0]], hand: { P: 'G', G: 'G+1' } },
  // hardened (build 143, the last group must be harder at "perfect"): one more target, a shield on the ground behind the left wall
  // hand (build 143 integration): the calibration gave G = N = 6 ("good" = "ok"); G is capped at N − 1 (hand.G, kept by every re-run)
  { name: 'המבצר', ammo: 'HFQRR', items: [['wall', 180, 370, 2, 3, 'stone'], ['wall', 480, 370, 2, 3, 'stone'], ['slab', 330, 280, 340], ['pole', 270, 262, 'helmet', 44], ['pole', 390, 262, 'helmet', 44], ['pole', 330, 370, 'shield', 52], ['pole', 120, 370, 'shield', 44]], hand: { G: 'N-1' } },
  // hardened (build 143): the towers are wood, stone, stone (the spec: clay, wood, stone)
  { name: 'שלושה מגדלים', ammo: 'QFHR', items: [['col', 200, 370, 4, 'wood'], ['col', 320, 370, 4, 'stone'], ['col', 440, 370, 4, 'stone'], ['pole', 200, 250, 'helmet', 40], ['pole', 320, 250, 'shield', 40], ['pole', 440, 250, 'helmet', 40]] },
  { name: 'החומה הכפולה', ammo: 'HQFRR', items: [['wall', 480, 370, 2, 4, 'stone'], ['col', 300, 370, 2, 'wood'], ['pole', 300, 310, 'helmet', 40], ['gate', 200, 370], ['pole', 200, 370, 'shield', 40], ['pole', 390, 370, 'helmet', 50]] },
  // moved (calibration): the shield from x 260 (inside the stone hut, under the wooden one) to x 330, beside the hut on the hill
  // (item 2, +70; at +50 and +60 its foot pressed the hut's wall out of place) — inside, no throw reached it: the bot without noise lost, and with noise won 25% (bar 70%)
  // hardened (build 143): one more target, a helmet on the ground behind the hill
  // hand (build 143 integration): G = N = 6 from the calibration; capped at N − 1 like level 21
  { name: 'המצודה הגבוהה', ammo: 'HFQFR', items: [['hill', 260, 220, 80], ['hut', 260, 290, 'stone'], ['pole', 330, 290, 'shield', 40], ['hut', 260, 212, 'wood'], ['pole', 260, 142, 'helmet', 40], ['col', 520, 370, 3, 'stone'], ['pole', 470, 370, 'helmet', 50], ['pole', 125, 370, 'helmet', 44]], hand: { G: 'N-1' } },
  { name: 'גָּלְיָת', ammo: 'RRRRR', items: [['col', 508, 370, 2, 'stone'], ['pole', 508, 310, 'great', 104], ['blk', 464, 370, 'stone'], ['slab', 464, 340, 30]], goliath: { x: 410 }, fixed: { N: 5, G: 3, P: 1 }, tip: 'רק אבן במצח מפילה את גָּלְיָת · ״חֲמִשָּׁה חַלֻּקֵי אֲבָנִים״ (שמואל א יז, מ)' },
];

// ── CAL (written by tools/p143-kela-calibrate.mjs --write) ──
export const CAL = [
  { n: 1, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.88, wP: 0.59, w: [0.59, 0.88, 1] },
  { n: 2, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.91, wP: 0.51, w: [0.51, 0.91, 1] },
  { n: 3, add: 0, N: 4, G: 2, P: 1, win: 0.99, wG: 0.73, wP: 0.15, w: [0.15, 0.73, 0.93, 0.99] },
  { n: 4, add: 0, N: 4, G: 3, P: 2, win: 0.99, wG: 0.82, wP: 0.36, w: [0, 0.36, 0.82, 0.99] },
  { n: 5, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.97, wP: 0.83, w: [0.83, 0.97, 1] },
  { n: 6, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.94, wP: 0.26, w: [0.26, 0.94, 1] },
  { n: 7, add: 0, N: 3, G: 2, P: 1, win: 0.97, wG: 0.5, wP: 0.05, w: [0.05, 0.5, 0.97] },
  { n: 8, add: 0, N: 4, G: 2, P: 1, win: 1, wG: 0.86, wP: 0.78, w: [0.78, 0.86, 0.99, 1] },
  { n: 9, add: 1, N: 4, G: 3, P: 2, win: 0.82, wG: 0.61, wP: 0.34, w: [0, 0.34, 0.61, 0.82] },
  { n: 10, add: 0, N: 4, G: 3, P: 2, win: 1, wG: 0.98, wP: 0.76, w: [0, 0.76, 0.98, 1] },
  { n: 11, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.9, wP: 0.35, w: [0.35, 0.9, 1] },
  { n: 12, add: 0, N: 4, G: 3, P: 2, win: 1, wG: 0.91, wP: 0.54, w: [0, 0.54, 0.91, 1] },
  { n: 13, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.8, wP: 0.58, w: [0.58, 0.8, 1] },
  { n: 14, add: 0, N: 3, G: 3, P: 2, win: 0.93, wG: 0.93, wP: 0.53, w: [0, 0.53, 0.93] },
  { n: 15, add: 0, N: 4, G: 4, P: 2, win: 0.83, wG: 0.83, wP: 0.12, w: [0, 0.12, 0.36, 0.83] },
  { n: 16, add: 0, N: 4, G: 3, P: 2, win: 0.95, wG: 0.94, wP: 0.28, w: [0, 0.28, 0.94, 0.95] },
  { n: 17, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.98, wP: 0.83, w: [0.83, 0.98, 1] },
  { n: 18, add: 0, N: 4, G: 3, P: 2, win: 0.99, wG: 0.76, wP: 0.37, w: [0.01, 0.37, 0.76, 0.99] },
  { n: 19, add: 0, N: 3, G: 2, P: 1, win: 1, wG: 0.93, wP: 0.56, w: [0.56, 0.93, 1] },
  { n: 20, add: 0, N: 4, G: 3, P: 2, win: 0.99, wG: 0.97, wP: 0.62, w: [0, 0.62, 0.97, 0.99] },
  { n: 21, add: 1, N: 6, G: 5, P: 4, win: 0.81, wG: 0.44, wP: 0.14, w: [0, 0, 0.03, 0.14, 0.44, 0.81] },
  { n: 22, add: 0, N: 4, G: 3, P: 2, win: 1, wG: 0.69, wP: 0.07, w: [0, 0.07, 0.69, 1] },
  { n: 23, add: 0, N: 5, G: 4, P: 3, win: 0.98, wG: 0.72, wP: 0.45, w: [0, 0, 0.45, 0.72, 0.98] },
  { n: 24, add: 1, N: 6, G: 5, P: 4, win: 0.76, wG: 0.24, wP: 0.08, w: [0, 0, 0.03, 0.08, 0.24, 0.76] },
  { n: 25, add: 0, N: 5, G: 3, P: 1, win: 1, wG: 1, wP: 0.93, w: [0.93, 1, 1, 1, 1] },
];
// ── /CAL ──

export const GOLIATH_LEVEL = 25;
const calOf = (n) => CAL.find((c) => c && c.n === n) || null;
/** a level row as the game uses it (with the calibration's N, G and P) */
export function levelRow(i, cal = calOf(i + 1)) {
  const b = BASE[i];
  const ammo = [...b.ammo, ...'R'.repeat(cal ? cal.add | 0 : 0)];
  const N = ammo.length;
  const fx = b.fixed;
  const G = fx ? fx.G : cal ? cal.G : Math.max(2, N - 1);
  const P = fx ? fx.P : cal ? cal.P : Math.max(1, Math.min(G - 1, N - 2));
  return Object.freeze({ n: i + 1, name: b.name, ammo, items: b.items, weak: b.weak || [], tip: b.tip || null, goliath: b.goliath || null, N, G, P, cal: cal || null });
}
export const LEVELS = BASE.map((_, i) => levelRow(i));
export const groupOf = (n) => Math.min(6, Math.ceil(n / 4));   // 1: 1–4 … 6: 21–24 (25 is the bonus)
export const targetsOf = (L) => (L.goliath ? 1 : L.items.filter((it) => it[0] === 'pole').length);

/** the three lines of the game screen (§2.9) */
export function goalsOf(L) {
  const ok = L.goliath ? 'להפיל את גָּלְיָת' : 'להפיל את כל המטרות';
  return { ok, good: `${ok} ב־${L.G} אבנים או פחות`, perfect: L.P === 1 ? `${ok} באבן אחת` : `${ok} ב־${L.P} אבנים או פחות` };
}
export const goalLine = (L) => `רגיל: ${L.goliath ? 'להפיל את גָּלְיָת' : 'להפיל את כל המטרות'} · טוב: ב־${L.G} אבנים או פחות · מושלם: ${L.P === 1 ? 'באבן אחת' : `ב־${L.P} אבנים או פחות`}`;
