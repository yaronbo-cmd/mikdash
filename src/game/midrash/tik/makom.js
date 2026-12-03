/* ── m147 גל 2 ── tik/makom.js — the combined test "מקום ועבודה" (spec §7: groups 1, 2, 9), on the same card engine as "תיק קרבן"
 * (tik/index.js; The Case of the Golden Idol): a scene of clues → deduce which vessel or place of the Temple it is → fill the card
 * (where it stands, on which side, what is done there) → the whole card is checked; "two or fewer wrong" once per card.
 * Every fact quotes a verified content item (content/midrash/source/tochen-sevev-1.json; groups 1, 2, 9 and 10, approved by ירון);
 * `item` is its id. A clue that a source states about ONE thing (the kiyor's 12 faucets, the altar's "תפוח") is false for every other
 * thing in the book (`only`), so a scene leads to one answer; the tests check that every scene has exactly one (unique()).
 * ──────────────────────────────────────────────────────────────────────────── */
export const K = {
  'מזבח העולה': { in: 'az', side: 'alt', work: 'alt', src: 'רמב״ם בית הבחירה א, ו; משנה מדות ה, א; רמב״ם תמידין ומוספין ב, ד' },
  'הכבש': { in: 'az', side: 'kev', work: 'kev', src: 'רמב״ם בית הבחירה א, ו; משנה מדות ג, ג; רמב״ם בית הבחירה א, יז' },
  'הכיור': { in: 'az', side: 'kiy', work: 'kiy', src: 'רמב״ם בית הבחירה א, ו; משנה מדות ג, ו; שמות ל, כא' },
  'המנורה': { in: 'kd', side: 'men', work: 'men', src: 'רמב״ם בית הבחירה א, ו–ז; משנה תמיד ג, ט' },
  'מזבח הזהב': { in: 'kd', side: 'zah', work: 'zah', src: 'רמב״ם בית הבחירה א, ו–ז; רמב״ם כלי המקדש ב, יא' },
  'בית המוקד': { in: 'out', side: 'mok', work: 'mok', src: 'רמב״ם בית הבחירה ה, ט; משנה מדות א, ז; משנה תמיד א, ג' },
};
export const NAMES = Object.keys(K);
/** the names in the bank: the answers and one more vessel of the Kodesh (the table: its place is known, kl-2-01) */
export const BANK_NAMES = [...NAMES, 'השולחן'];
export const WORD = {
  in: { az: 'בעזרה', kd: 'בקודש', out: 'בין העזרה לחיל' },
  side: { alt: 'ממערב לעזרת כהנים', kev: 'בדרום המזבח', kiy: 'בין האולם ולמזבח, משוך לדרום', men: 'בדרום', zah: 'בין המנורה לשולחן', mok: 'בצפון', shu: 'בצפון' },
  work: { alt: 'עליו שלוש מערכות אש', kev: 'עולים בו למזבח', kiy: 'מקדשים בו ידיים ורגליים', men: 'הכהן מטיב את נרותיה', zah: 'מקטירים עליו רק קטורת', mok: 'ממנו נכנסים הכהנים בבוקר' },
};
/** the clues: [prop, value, text, source, item]; prop 'f:<thing>' = a feature the source states about that one thing */
export const CLUE = {
  stone: ['f:מזבח העולה', true, 'בנוי מאבנים שלמות, שלא נגע בהן ברזל', 'משנה מדות ג, ד', 'kl-1-07'],
  tapuach: ['f:מזבח העולה', true, 'באמצעו ערמת אפר שנקראת ״תפוח״', 'משנה תמיד ב, ב', 'kl-2-06'],
  nekavim: ['f:מזבח העולה', true, 'בקרן המערבית דרומית שלו שני נקבים, והדם יורד בהם לנחל קדרון', 'משנה מדות ג, ב–ג', 'kl-2-09'],
  deshen: ['f:מזבח העולה', true, 'העבודה הראשונה בבוקר: תורמים ממנו את הדשן', 'רמב״ם תמידין ומוספין ד, ה', 'tm-1-02'],
  tables: ['f:הכבש', true, 'ממערב לו שני שולחנות: של שיש לאיברים ושל כסף לכלי השרת', 'משנה שקלים ו, ד', 'kl-2-07'],
  gechalim: ['f:הכבש', true, 'התורם צובר את הגחלים על הרצפה, שלושה טפחים ממנו', 'משנה תמיד א, ד', 'tm-2-07'],
  evarim: ['f:הכבש', true, 'מניחים עליו את איברי התמיד, ואחר כך יורדים ללשכת הגזית', 'משנה תמיד ד, ג', 'tm-2-06'],
  len32: ['f:הכבש', true, 'אורכו 32 אמה ורוחבו 16', 'משנה מדות ג, ג', 'kl-3-03'],
  dadim: ['f:הכיור', true, 'יש לו 12 ברזים (״דדים״); בן קטין הוסיף אותם', 'משנה יומא ג, י', 'kl-3-04'],
  mochni: ['f:הכיור', true, 'עשו לו ״מוכני״, כדי שהמים לא ייפסלו בלינה', 'משנה יומא ג, י', 'kl-4-07'],
  nerot: ['f:המנורה', true, 'שבעה נרות: שלושה קנים מכל צד ועוד הקנה האמצעי', 'שמות כה, לב; שמות כה, לז', 'kl-1-05'],
  even3: ['f:המנורה', true, 'לפניה אבן ובה שלוש מעלות', 'משנה תמיד ג, ט', 'kl-2-08'],
  ama: ['f:מזבח הזהב', true, 'אמה על אמה, וגובהו שתי אמות', 'שמות ל, ב', 'kl-3-07'],
  teni: ['f:מזבח הזהב', true, 'מדשנים אותו בכלי שנקרא ״טני״', 'רמב״ם תמידין ומוספין ג, ד', 'kt-2-02'],
  machta: ['f:מזבח הזהב', true, 'בעל המחתה צובר עליו את הגחלים ומרדד אותן', 'משנה תמיד ו, ב', 'kt-2-04'],
  chinuch: ['f:מזבח הזהב', true, 'מתחנך רק בקטורת של בין הערבים', 'רמב״ם תמידין ומוספין ג, א', 'kt-4-06'],
  kipa: ['f:בית המוקד', true, 'בית גדול עם כיפה', 'רמב״ם בית הבחירה ה, ט', 'mk-2-06'],
  ptachim: ['f:בית המוקד', true, 'פתח אחד לעזרה ופתח אחד לחיל', 'משנה מדות א, ז', 'mk-2-06'],
  zkenim: ['f:בית המוקד', true, 'ישנים בו זקני בית אב עם מפתחות העזרה', 'משנה מדות א, ח', 'kh-2-02'],
  lishkot: ['f:בית המוקד', true, 'ארבע לשכות לו, ואחת מהן לשכת הטלאים', 'משנה מדות א, ו', 'mk-4-07'],
};
/** the scenes: one or two per answer, every one leads to one thing */
export const SCENES = [
  { a: 'מזבח העולה', c: ['stone', 'tapuach'] }, { a: 'מזבח העולה', c: ['nekavim', 'deshen'] },
  { a: 'הכבש', c: ['tables', 'gechalim'] }, { a: 'הכבש', c: ['evarim', 'len32'] },
  { a: 'הכיור', c: ['dadim', 'mochni'] },
  { a: 'המנורה', c: ['nerot', 'even3'] },
  { a: 'מזבח הזהב', c: ['ama', 'teni'] }, { a: 'מזבח הזהב', c: ['machta', 'chinuch'] },
  { a: 'בית המוקד', c: ['kipa', 'ptachim'] }, { a: 'בית המוקד', c: ['zkenim', 'lishkot'] },
];
/** does thing k fit clue id? a feature (f:) is true only for its own thing */
export function fits(k, id) {
  const [p, v] = CLUE[id];
  if (p.startsWith('f:')) return p.slice(2) === k ? v : false;
  const x = K[k][p];
  return x === undefined ? null : x === v;
}
export const candidates = (clues) => NAMES.filter((k) => clues.every((id) => fits(k, id) !== false));
export const unique = (s) => { const c = candidates(s.c); return c.length === 1 && c[0] === s.a; };
export function card(a) {
  const k = K[a];
  return [{ slot: 'name', right: a }, { slot: 'in', right: WORD.in[k.in] }, { slot: 'side', right: WORD.side[k.side] }, { slot: 'work', right: WORD.work[k.work] }];
}
export function bank() { return [...BANK_NAMES, ...Object.values(WORD.in), ...new Set(Object.values(WORD.side)), ...Object.values(WORD.work)]; }
export function wrongCount(a, fill) { return card(a).filter((b) => fill[b.slot] !== b.right).length; }
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }
export function makeRound(seed) {
  const r = rng(seed * 7919 + 3);
  const by = {};
  for (const s of SCENES) (by[s.a] || (by[s.a] = [])).push(s);
  const out = Object.values(by).map((list) => list[Math.floor(r() * list.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.map((s, i) => ({ ...s, id: `tik2-${s.a}-${SCENES.indexOf(s)}`, n: i }));
}
export const SPEC = {
  title: 'מקום ועבודה', lead: 'מה ידוע על הדבר שבתיק?', who: 'מה זה',
  slots: ['name', 'in', 'side', 'work'],
  slotHe: { name: 'מה זה', in: 'איפה', side: 'באיזה צד', work: 'מה עושים בו' },
  sentence: (s) => `${s('name')} נמצא ${s('in')}, ${s('side')}. ${s('work')}.`,
  given: [],
  kindOf: {},
  proofNames: () => NAMES,
  srcOf: (a) => K[a].src,
};
