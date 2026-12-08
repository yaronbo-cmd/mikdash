/* ── u153 ── sefer/pages.js — the geometry and the pure rules of the three page mini-games (spec gal-4 §4.4–4.6, §10.3).
 * Pure: no DOM, no clock, no random numbers. The views (view-map.js, view-display.js, view-officials.js) and the tests read it.
 *  · MAP pages: a sketch in "box" units (u, v in 0…1 of a box of aspect ASPECT[page] = width / height; north up, east right).
 *    Page 1 is map.json's own rectangles (world amot, x east, z south) through the view VIEW1; page 2 is a schematic sketch (not to
 *    scale, המחשה) whose sides come from מדות א, ג–ה: the 5 gates of the mount on its four sides, the azara's gates on its walls.
 *  · the four question forms in a fixed cycle (§4.4): hint → shape → dir → two; the placement uses the form of (placed on the page)
 *    mod 4, the challenge the NEXT one: (i + 1 + run) mod 4 (§4.6). Officials: match / who, the same way mod 2.
 *  · decoys (§10.3.1): the two wrong circles are other cards' spots of the same page, never of the same `group` (places the source
 *    puts together, like the כיור "בין האולם ולמזבח"), at least MIN_D apart (box heights) from the target and from each other;
 *    which pair is chosen rotates with k = the page's run counter (+ the step), never at random.
 *  · grade (§4.6, §10.3.2): cumulative mistakes over the page: 0 → perfect, ≤ 2 → good, else ok (a challenge always ends: no fail).
 * ──────────────────────────────────────────────────────────────────────────── */
import { CARDS, CARD, cardsOf, CHALLENGE_ORDER } from './cards.js';

export const FORMS = Object.freeze(['hint', 'shape', 'dir', 'two']);
export const FORM_HE = Object.freeze({ hint: 'לפי הרמז', shape: 'לפי הצורה', dir: 'לפי הכיוון', two: 'שני קלפים', find: 'גלה את הפרט', match: 'התאמה', who: 'מי הייתי?' });
export const OFF_FORMS = Object.freeze(['match', 'who']);
export const MIN_D = 0.17;   // ≈ 48 CSS px between circle centres when the map box is 280 px high (640×360)

/* ── page 1: map.json rectangles (copied, branch claude/project-thread-a1738p content/midrash/map.json) ── */
export const VIEW1 = Object.freeze([-200, -105, 215, 200]);   // x, z, w, h in amot (a crop of map.json's view "azara")
const W1 = [
  // id, he, rect (x, z, w, h amot), kind, src, illus
  ['azara', 'העזרה', [-187, -67.5, 187, 135], 'area', 'מידות ה, א'],
  ['nashim', 'עזרת הנשים', [6, -67.5, 135, 135], 'area', 'מידות ב, ה'],
  ['heichal', 'ההיכל', [-176, -35, 100, 70], 'item', 'מידות ד, ו–ז'],
  ['altar', 'מזבח העולה', [-54, -19.5, 32, 32], 'item', 'מידות ג, א'],
  ['bein', 'בין האולם ולמזבח', [-76, -11, 22, 22], 'item', 'מידות ג, ו'],
  ['kevesh', 'הכבש', [-42, 12.5, 8, 32], 'item', 'מידות ג, ג'],
  ['kiyor', 'הכיור', [-70, 14, 10, 10], 'item', 'מידות ג, ו', 1],
  ['moked', 'בית המוקד', [-180, -96, 40, 28], 'item', 'מידות א, ו–ח'],
  ['gazit', 'לשכת הגזית', [-100, 62, 38, 26], 'item', 'מידות ה, ד'],
  ['mitbachayim', 'בית המטבחיים', [-62, -56, 48, 30], 'item', 'משנה מדות ג, ה', 1],
  ['lishka:chavitin', 'לשכת עושי חביתין', [-10, 10, 10, 16], 'item', 'מידות א, ד', 1],
  ['lishka:pinchas', 'לשכת פנחס המלביש', [-10, -26, 10, 16], 'ctx', 'מידות א, ד', 1],
  ['nikanor', 'שער ניקנור', [-2, -9, 10, 18], 'ctx', 'מידות א, ד'],
  ['lishka:melach', 'לשכת המלח', [-128, -90, 30, 20], 'ctx', 'מידות ה, ג', 1],
  ['lishka:madichim', 'לשכת המדיחים', [-96, -90, 30, 20], 'ctx', 'משנה מדות ה, ג', 1],
  ['lishka:etz', 'לשכת העץ', [-142, 62, 30, 26], 'ctx', 'משנה מדות ה, ד', 1],
  ['gate:water', 'שער המים', [-46, 66, 16, 9], 'ctx', 'מידות א, ד'],
];
const toBox = ([x, z, w, h]) => [(x - VIEW1[0]) / VIEW1[2], (z - VIEW1[1]) / VIEW1[3], w / VIEW1[2], h / VIEW1[3]];
/* ── page 2: a schematic sketch, not to scale (המחשה); the sides only from the source ── */
const S2 = [
  ['mount', 'הר הבית', [0.03, 0.05, 0.94, 0.9], 'area', 'מידות ב, א'],
  ['azara', 'העזרה', [0.12, 0.33, 0.43, 0.34], 'area', 'מידות ה, א'],
  ['nashim', 'עזרת הנשים', [0.55, 0.33, 0.21, 0.34], 'area', 'מידות ב, ה'],
  ['heichal', 'ההיכל', [0.15, 0.43, 0.14, 0.14], 'ctx', 'מידות ד, ו–ז'],
  ['altar', 'המזבח', [0.36, 0.47, 0.06, 0.07], 'ctx', 'מידות ג, א'],
  ['gate:tadi', 'שער טדי', [0.5, 0.03, 0.1, 0.04], 'gate', 'מידות א, ג'],
  ['gate:kiponos', 'שער קיפונוס', [0.01, 0.5, 0.04, 0.1], 'gate', 'מידות א, ג', 1],
  ['gate:chulda', 'שערי חולדה', [0.38, 0.93, 0.2, 0.04], 'gate2', 'מידות א, ג', 1],
  ['gate:east', 'שער המזרח', [0.95, 0.45, 0.04, 0.1], 'gate', 'מידות א, ג'],
  ['nikanor', 'שער ניקנור', [0.535, 0.45, 0.03, 0.1], 'gate', 'מידות א, ד'],
  ['gate:water', 'שער המים', [0.44, 0.655, 0.07, 0.03], 'gate', 'מידות א, ד'],
  ['gate:bechorot', 'שער הבכורות', [0.3, 0.655, 0.07, 0.03], 'gate', 'מידות א, ד', 1],
  ['gate:dlak', 'שער הדלק', [0.16, 0.655, 0.07, 0.03], 'gate', 'מידות א, ד', 1],
  ['gate:nitzotz', 'שער הניצוץ', [0.42, 0.315, 0.07, 0.03], 'gate', 'מידות א, ה', 1],
];
const mk = (rows, conv) => Object.freeze(rows.map(([id, he, r, kind, src, illus]) => Object.freeze({ id, he, r: Object.freeze(conv(r)), kind, src, illus: !!illus })));
export const SKETCH = Object.freeze({ 1: mk(W1, toBox), 2: mk(S2, (r) => r) });
export const ASPECT = Object.freeze({ 1: VIEW1[2] / VIEW1[3], 2: 1.2 });
export const SKETCH_NOTE = Object.freeze({ 1: 'השרטוט לפי המידות שבמפת העזרה; מקומות שהמקור לא קובע במדויק מסומנים "המחשה".', 2: 'שרטוט לא בקנה מידה (המחשה): הצדדים לפי מדות א, ג–ה.' });
export const spotOf = (page, id) => (SKETCH[page] || []).find((s) => s.id === id) || null;
/** the centre of a sketch rect in box units (u in 0…1 of the width, v of the height) */
export const centre = (s) => [s.r[0] + s.r[2] / 2, s.r[1] + s.r[3] / 2];
/** rotated "east down" (form dir, §4.4 ג: as the kohen enters, facing west): (u, v) → (1 − v, u); the box turns (aspect → 1/aspect) */
export const rot = ([u, v]) => [1 - v, u];
/** the distance of two points in box HEIGHTS (rotation does not change it) */
export function dist(page, a, b) { const k = ASPECT[page] || 1; return Math.hypot((a[0] - b[0]) * k, a[1] - b[1]); }
const cardSpot = (c) => (c && c.map ? spotOf(c.page, c.map.spot) : null);

/** the far-enough decoy candidates of a page for the target cards (other cards' spots, not their groups) */
function decoyPool(page, targets) {
  const tc = targets.map((id) => CARD[id]), groups = new Set(tc.map((c) => c.map.group)), tp = tc.map((c) => centre(cardSpot(c)));
  const avoid = new Set(tc.flatMap((c) => c.map.avoid || []));
  return cardsOf(page).filter((c) => c.map && !targets.includes(c.id) && !groups.has(c.map.group) && !avoid.has(c.id) && !(c.map.avoid || []).some((a) => targets.includes(a))
    && tp.every((p) => dist(page, p, centre(cardSpot(c))) >= MIN_D));
}
/** every usable pair of decoys for one target, in the page's fixed card order */
export function decoyPairs(page, target) {
  const pool = decoyPool(page, [target]), out = [];
  for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
    if (pool[i].map.group === pool[j].map.group) continue;
    if (dist(page, centre(cardSpot(pool[i])), centre(cardSpot(pool[j]))) < MIN_D) continue;
    out.push([pool[i].id, pool[j].id]);
  }
  return out;
}
/** the two decoys of a one-target question, rotating with k (the page's run counter + the step) */
export function decoysFor(page, target, k = 0) {
  const P = decoyPairs(page, target);
  if (!P.length) return [];
  return P[((k % P.length) + P.length) % P.length].slice();
}
/** can these two cards share one "two" question (different groups, far enough apart, and a third decoy exists)? */
export function twoOk(page, a, b) {
  const A = CARD[a], B = CARD[b];
  if (!A || !B || !A.map || !B.map || A.map.group === B.map.group) return false;
  if ((A.map.avoid || []).includes(b) || (B.map.avoid || []).includes(a)) return false;
  if (dist(page, centre(cardSpot(A)), centre(cardSpot(B))) < MIN_D) return false;
  return decoyPool(page, [a, b]).length > 0;
}
export function decoyForTwo(page, a, b, k = 0) { const P = decoyPool(page, [a, b]); return P.length ? P[((k % P.length) + P.length) % P.length].id : null; }

/** a map question: { type:'map', form, targets:[ids], circles:[{ spot, card|null, ok }] } (circles in a fixed rotating order) */
export function mapQuestion(page, targets, form, k = 0) {
  let t = targets.slice(0, form === 'two' ? 2 : 1);
  if (form === 'two' && (t.length < 2 || !twoOk(page, t[0], t[1]))) { form = 'hint'; t = t.slice(0, 1); }
  const ids = form === 'two' ? [...t, decoyForTwo(page, t[0], t[1], k)] : [t[0], ...decoysFor(page, t[0], k)];
  const circles = ids.filter(Boolean).map((id) => ({ spot: CARD[id].map.spot, card: id, ok: t.includes(id) }));
  for (const c of circles) if (!c.ok) c.card = null;   // a decoy is a place, not a card
  const s = ((k % circles.length) + circles.length) % circles.length;   // the order of the circles rotates too
  return { type: 'map', page, form, targets: t, circles: [...circles.slice(s), ...circles.slice(0, s)] };
}
/** the placement form of a page: the cycle by the number already placed there (§4.4) */
export const placeForm = (page, placedN) => (pageType(page) === 'officials' ? OFF_FORMS[placedN % 2] : pageType(page) === 'display' ? 'find' : FORMS[placedN % 4]);
/** the challenge form of step i in run r: the next one in the cycle (§4.6) */
export const challengeForm = (page, i, run) => (pageType(page) === 'officials' ? OFF_FORMS[(i + 1 + run) % 2] : pageType(page) === 'display' ? 'find' : FORMS[(i + 1 + run) % 4]);
export function pageType(page) { const c = CARDS.find((x) => x.page === +page); return c ? (c.map ? 'map' : c.display ? 'display' : 'officials') : null; }

/** the challenge's questions for a page and run, in the fixed order (§4.6): a "two" question takes two steps */
export function challengePlan(page, run = 0) {
  const order = CHALLENGE_ORDER[page] || [], out = [];
  for (let i = 0; i < order.length;) {
    const form = challengeForm(page, i, run), k = run + i;
    if (pageType(page) === 'map') {
      const q = mapQuestion(page, order.slice(i, i + 2), form, k);
      out.push(q); i += q.targets.length;
    } else if (pageType(page) === 'display') { out.push(displayQuestion(order[i], k)); i++; }
    else { out.push(officialQuestion(page, order[i], form, k)); i++; }
  }
  return out;
}

/* ── display (§4.4, §10.3.3) ── */
export const ANGLES = 8;
/** the angle the turntable starts at: one where the detail is NOT visible, so the child turns it (rotating with k) */
export function startAngle(id, k = 0) {
  const sp = CARD[id].display.spot, hidden = []; for (let a = 0; a < ANGLES; a++) if (!sp.angles.includes(a)) hidden.push(a);
  return hidden.length ? hidden[((k % hidden.length) + hidden.length) % hidden.length] : 0;
}
export const displayQuestion = (id, k = 0) => ({ type: 'display', form: 'find', targets: [id], start: startAngle(id, k) });
/** a touch at (x, y) in the picture's 0–1 units, the picture w × h CSS px, at angle a: on the detail? (the hit box ≥ 44 × 44 px) */
export function spotHit(id, a, x, y, w, h) {
  const sp = CARD[id].display.spot; if (!sp.angles.includes(((a % ANGLES) + ANGLES) % ANGLES)) return false;
  const hx = Math.max(22, sp.r * w), hy = Math.max(22, sp.r * h);
  return Math.abs((x - sp.x) * w) <= hx && Math.abs((y - sp.y) * h) <= hy;
}

/* ── officials (§4.4, §10.3.4–5) ── */
/** a question: match (drag the name to its duty) or who (the drawing of the work → one of 3 names; decoys rotate with k) */
export function officialQuestion(page, id, form, k = 0) {
  if (form !== 'who') return { type: 'officials', form: 'match', targets: [id] };
  const others = cardsOf(page).filter((c) => c.id !== id), n = others.length;
  const a = others[((k % n) + n) % n].id, b = others[((k + 4) % n + n) % n].id;
  const opts = [id, a, b], s = ((k % 3) + 3) % 3;
  return { type: 'officials', form: 'who', targets: [id], options: [...opts.slice(s), ...opts.slice(0, s)] };
}

/* ── grade ── */
export const gradeOf = (mistakes) => (mistakes <= 0 ? 'perfect' : mistakes <= 2 ? 'good' : 'ok');
