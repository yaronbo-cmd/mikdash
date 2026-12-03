/* ── m147 גל 2 ── midrash/num.js — reads the number in a verified answer ("שניים", "ארבעה עשר", "13", "מהיום השמיני", "187 אמה"),
 * for "בנה במידות" (spec §3.5): a midot question plays there only when its right answer holds exactly ONE number (the tool checks it,
 * tools/midrash-content.mjs). Pure; the content tool (node) and the game import the same code.
 * ──────────────────────────────────────────────────────────────────────────── */
const strip = (s) => String(s || '').replace(/[֑-ׇ]/g, '').replace(/[״"׳']/g, '');
const UNIT = {
  'אחד': 1, 'אחת': 1, 'שניים': 2, 'שתיים': 2, 'שתים': 2, 'שני': 2, 'שתי': 2, 'שלוש': 3, 'שלש': 3, 'שלושה': 3, 'שלשה': 3, 'שלושת': 3,
  'ארבע': 4, 'ארבעה': 4, 'ארבעת': 4, 'חמש': 5, 'חמישה': 5, 'חמשה': 5, 'חמשת': 5, 'חמישת': 5, 'שש': 6, 'שישה': 6, 'ששה': 6, 'ששת': 6, 'שבע': 7, 'שבעה': 7, 'שבעת': 7,
  'שמונה': 8, 'שמונת': 8, 'תשע': 9, 'תשעה': 9, 'תשעת': 9, 'עשר': 10, 'עשרה': 10, 'עשרת': 10,
};
const TENS = { 'עשרים': 20, 'שלושים': 30, 'שלשים': 30, 'ארבעים': 40, 'חמישים': 50, 'חמשים': 50, 'שישים': 60, 'ששים': 60, 'שבעים': 70, 'שמונים': 80, 'תשעים': 90 };
const HUND = { 'מאה': 100, 'מאת': 100, 'מאתיים': 200, 'מאתים': 200 };
const ORD = { 'ראשון': 1, 'ראשונה': 1, 'שני': 2, 'שנייה': 2, 'שניה': 2, 'שלישי': 3, 'שלישית': 3, 'רביעי': 4, 'רביעית': 4, 'חמישי': 5, 'חמישית': 5, 'שישי': 6, 'שישית': 6, 'שביעי': 7, 'שביעית': 7, 'שמיני': 8, 'שמינית': 8, 'תשיעי': 9, 'תשיעית': 9, 'עשירי': 10, 'עשירית': 10 };
const PRE = /^[והבלמש]{1,2}/;
/** one word → { v, kind } | null; prefixes ו/ה/ב/ל/מ/ש are tried off */
function word(w) {
  if (/^\d+$/.test(w)) return { v: +w, kind: 'n' };
  const tries = [w];
  const m = w.match(PRE); if (m) for (let k = 1; k <= m[0].length; k++) tries.push(w.slice(k));
  for (const t of tries) {
    if (/^\d+$/.test(t)) return { v: +t, kind: 'n' };
    if (t in HUND) return { v: HUND[t], kind: 'h' };
    if (t in TENS) return { v: TENS[t], kind: 't' };
    if (t in UNIT) return { v: UNIT[t], kind: 'u' };
    if (t in ORD) return { v: ORD[t], kind: 'o' };
  }
  return null;
}
/** every number in a text → [{ v, at, end }] (a run of number words is one number: "מאה שמונים ושבע" = 187, "ארבעה עשר" = 14) */
export function numbersIn(text) {
  const ws = strip(text).split(/[\s,.;:?!()–\-]+/).filter(Boolean);
  const out = [];
  let cur = null;
  ws.forEach((w, i) => {
    const x = word(w);
    if (!x) { if (cur) { out.push(cur); cur = null; } return; }
    if (!cur) { cur = { v: x.v, at: i, end: i, last: x.kind }; return; }
    // "ארבעה עשר" (unit then ten) = 14; tens/hundreds then a smaller part add up
    if (x.kind === 'u' && x.v === 10 && cur.last === 'u' && cur.v % 10 < 10) { cur.v += 10; cur.end = i; cur.last = 'teen'; return; }
    if ((cur.last === 'h' && x.v < 100) || (cur.last === 't' && x.v < 10) || (cur.last === 'h' && x.kind === 't')) { cur.v += x.v; cur.end = i; cur.last = x.kind; return; }
    out.push(cur); cur = { v: x.v, at: i, end: i, last: x.kind };
  });
  if (cur) out.push(cur);
  return out.map(({ v }) => v);
}
/** the number of an answer, or null when it holds none or more than one ("שני ימים ולילה אחד" → null) */
export function numberOf(text) { if (/חצי|רביע|שליש/.test(strip(text))) return null; const n = numbersIn(text); return n.length === 1 && n[0] > 0 && n[0] <= 400 ? n[0] : null; }
/** a measure question: it asks how many / how big / from which day or age (not "which psalm", whose number is a name) */
export const measureQ = (q) => /כמה|גובה|גבוה|אורך|רוחב|גודל|גיל|מאיזה יום|מאיזה גיל/.test(strip(q));
/** the number a midot question plays in "בנה במידות", or null */
export const playNumber = (q) => (q && q.type === 'midot' && measureQ(q.q) ? numberOf(q.a[q.ok]) : null);
/** what one block counts: the noun of the answer ("3 לוגים" → "לוגים", "187 אמה" → "אמות"), else the noun after "כמה" in the question
 *  ("כמה כבשים במוסף שבת?" → "כבשים"; a construct "סוגי אשם" keeps its pair), else by the dimension asked */
const STOP = new Set(['גבוהה', 'גבוה', 'מחזיקה', 'מחזיק', 'שכר', 'עלו', 'הוא', 'היא', 'פעמים', 'לפחות', 'רק', 'על', 'כמה', 'פי', 'חייב', 'טובל']);
export function unitOf(q, a) {
  const s = strip(q), t = strip(a);
  if (/אמ(ה|ות)(\s|$)/.test(t)) return 'אמות';
  const aw = t.split(/\s+/).filter((w) => /^[א-ת]{2,}$/.test(w) && !word(w) && !STOP.has(w));
  if (aw.length) return /יום$/.test(aw[0]) ? 'ימים' : aw.join(' ');
  if (/כמה פעמים/.test(s)) return 'פעמים';
  const ws = s.replace(/[?]/g, '').split(/\s+/);
  const k = ws.findIndex((w) => /^(ב|ל|מ)?כמה$/.test(w));
  if (k >= 0) {
    let j = k + 1; while (ws[j] && STOP.has(ws[j])) j++;
    const x = ws[j];
    if (x && /^[א-ת]{2,}$/.test(x) && !word(x)) return /י$/.test(x) && ws[j + 1] ? `${x} ${ws[j + 1]}` : x;
  }
  if (/גיל|שנים/.test(s)) return 'שנים';
  if (/יום|ימים/.test(s)) return 'ימים';
  if (/גובה|אורך|רוחב|גודל|גבוה/.test(s)) return 'אמות';
  return 'יחידות';
}
