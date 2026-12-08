/* ── u164 ── shomrim/levels.js — "משמרות השומרים" (copied from Mini Metro): the 24 guard posts (משנה, מידות א, א) and the levels.
 * Pure data, no DOM. World units 200 × 112, north up; the court (עזרה) is x 48–134, y 36–78; the House faces east.
 *  kind: 'kohen' (three, בית אבטינס · בית הניצוץ · בית המוקד) or 'levi' (21: 5 at the Mount's gates, 4 at its inner corners, 5 at the
 *  court's gates, 4 at the court's outer corners, לשכת הקרבן, לשכת הפרוכת, behind בית הכפורת). stair: in the winter level the
 *  kohanim's posts are up in the upper storey (בעלייה), reached only by the stairs from that post. */
export const POSTS = [
  // the Mount's gates
  { id: 'chuldaW', x: 62, y: 103, kind: 'levi', he: 'שער חולדה המערבי' },
  { id: 'chuldaE', x: 114, y: 103, kind: 'levi', he: 'שער חולדה המזרחי' },
  { id: 'kiponos', x: 9, y: 60, kind: 'levi', he: 'שער קיפונוס' },
  { id: 'tadi', x: 118, y: 9, kind: 'levi', he: 'שער טדי' },
  { id: 'shushan', x: 191, y: 57, kind: 'levi', he: 'השער המזרחי' },
  // the Mount's inner corners
  { id: 'pNW', x: 27, y: 23, kind: 'levi', he: 'פינת ההר הצפונית מערבית' },
  { id: 'pNE', x: 176, y: 20, kind: 'levi', he: 'פינת ההר הצפונית מזרחית' },
  { id: 'pSW', x: 22, y: 94, kind: 'levi', he: 'פינת ההר הדרומית מערבית' },
  { id: 'pSE', x: 178, y: 94, kind: 'levi', he: 'פינת ההר הדרומית מזרחית' },
  // the court's gates
  { id: 'aN1', x: 70, y: 36, kind: 'levi', he: 'שער העזרה הצפוני' },
  { id: 'aN2', x: 102, y: 36, kind: 'levi', he: 'שער העזרה הצפוני השני' },
  { id: 'aS1', x: 70, y: 78, kind: 'levi', he: 'שער העזרה הדרומי' },
  { id: 'aS2', x: 102, y: 78, kind: 'levi', he: 'שער העזרה הדרומי השני' },
  { id: 'nikanor', x: 134, y: 57, kind: 'levi', he: 'שער ניקנור' },
  // the court's outer corners
  { id: 'cNW', x: 48, y: 36, kind: 'levi', he: 'פינת העזרה הצפונית מערבית' },
  { id: 'cNE', x: 134, y: 36, kind: 'levi', he: 'פינת העזרה הצפונית מזרחית' },
  { id: 'cSW', x: 48, y: 78, kind: 'levi', he: 'פינת העזרה הדרומית מערבית' },
  { id: 'cSE', x: 134, y: 78, kind: 'levi', he: 'פינת העזרה הדרומית מזרחית' },
  // the kohanim
  { id: 'mokad', x: 86, y: 21, kind: 'kohen', he: 'בית המוקד', stair: 'aN2' },
  { id: 'nitzotz', x: 156, y: 24, kind: 'kohen', he: 'בית הניצוץ', stair: 'cNE' },
  { id: 'avtinas', x: 86, y: 93, kind: 'kohen', he: 'בית אבטינס', stair: 'aS1' },
  // the last three
  { id: 'korban', x: 118, y: 47, kind: 'levi', he: 'לשכת הקרבן' },
  { id: 'parochet', x: 118, y: 67, kind: 'levi', he: 'לשכת הפרוכת' },
  { id: 'kaporet', x: 55, y: 57, kind: 'levi', he: 'אחורי בית הכפורת' },
];
export const POST = Object.fromEntries(POSTS.map((p) => [p.id, p]));
/** the order the posts come in through a night: the Mount's gates first, then its corners, the court's gates, the court's corners
 *  with the kohanim's houses, and the last three */
export const ORDER24 = ['chuldaW', 'chuldaE', 'kiponos', 'tadi', 'shushan', 'pSW', 'pNW', 'pNE', 'pSE', 'aS1', 'aN1', 'nikanor', 'aS2', 'aN2',
  'cSW', 'mokad', 'cNW', 'avtinas', 'cNE', 'nitzotz', 'cSE', 'korban', 'parochet', 'kaporet'];
/** the tunnel "המסיבה" under the Birah (תמיד א, א): from בית המוקד out to the Mount's NW corner */
export const TUNNEL = ['mokad', 'pNW'];
const spread = (ids, t0, t1) => ids.map((id, i) => ({ id, t: +(t0 + ((t1 - t0) * i) / Math.max(1, ids.length - 1)).toFixed(1) }));
export const LEVELS = [
  { id: 1, short: 'א', title: 'לילה קצר', watchT: 34, lines: 2, sleepT: 50, high: false,
    posts: [...['chuldaW', 'chuldaE', 'kiponos', 'tadi'].map((id) => ({ id, t: 0 })), ...spread(['shushan', 'aS1', 'aN1', 'nikanor'], 10, 64)],
    intro: 'בלילה שומרים במקדש בעמדות שמירה. משכו מסלול סיור מעמדה לעמדה — נושא הלפיד הולך בו ומעיר כל שומר שבדרך. נגיעה בעמדה שולחת אליה את איש הר הבית.' },
  { id: 2, short: 'ב', title: 'עשרים וארבע עמדות', watchT: 62, lines: 3, sleepT: 44, high: false,
    posts: [...ORDER24.slice(0, 5).map((id) => ({ id, t: 0 })), ...spread(ORDER24.slice(5), 8, 156)],
    intro: 'כל עשרים וארבע עמדות השמירה: שלוש של כהנים ועשרים ואחת של לויים. הן באות אחת אחת — שערי ההר, פינותיו, שערי העזרה, ואחרונות שלוש הלשכות.' },
  { id: 3, short: 'ג', title: 'ליל חורף', watchT: 76, lines: 2, sleepT: 46, high: true,
    posts: [...ORDER24.slice(0, 5).map((id) => ({ id, t: 0 })), ...spread(ORDER24.slice(5), 10, 190)],
    intro: 'ליל חורף ארוך ומעט לפידים. שלוש עמדות הכהנים בעלייה — מגיעים אליהן רק במדרגות מהעמדה שלמטה.' },
];
export function levelOf(id) { const n = Math.max(1, Math.min(LEVELS.length, parseInt(id, 10) || 1)); return LEVELS[n - 1]; }
