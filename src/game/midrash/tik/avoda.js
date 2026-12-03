/* ── m147 גל 3 ── tik/avoda.js — the combined test "עבודת המקדש" (spec §7: groups 9, 10, 3, 12), on the same card engine as
 * "תיק קרבן" and "מקום ועבודה" (tik/index.js; The Case of the Golden Idol): a scene of clues → deduce which service of the day it is →
 * fill the card (who does it, where, and what starts it) → the whole card is checked; "two or fewer wrong" once per card.
 * Every fact stands on a verified content item (content/midrash/source/*.json, approved by ירון); the item id is next to each line.
 * Like tik/makom.js: each clue is a property several services share; only the scene's clues together leave one (the tests check:
 * one candidate per scene, more than one for every single clue, and every clue of a scene is TRUE for its answer, never "unknown").
 * ──────────────────────────────────────────────────────────────────────────── */
const TD = 'תרומת הדשן', SC = 'שחיטת התמיד', ZR = 'זריקת הדם', KT = 'הקטרת הקטורת', EV = 'העלאת האיברים', BK = 'ברכת כהנים', SR = 'השיר', SM = 'שמירת הלילה';
export const K = {
  [TD]: { who: 'pais', where: 'alt', sign: 'first', src: 'רמב״ם תמידין ומוספין ד, ה; משנה יומא ב, ב (tm-1-02, tm-2-01)' },
  [SC]: { who: 'pais', where: 'north', sign: 'door', src: 'משנה יומא ב, ג; משנה מדות ג, ה; משנה תמיד ג, ז (tm-2-01, av-2-01, tm-2-05)' },
  [ZR]: { who: 'pais', where: 'alt', sign: 'afterKb', src: 'משנה יומא ב, ג; משנה זבחים א, ד (tm-2-01, av-1-01)' },
  [KT]: { who: 'pais', where: 'heich', sign: 'haktir', src: 'משנה יומא ב, ד; רמב״ם תמידין ומוספין ג, א; משנה תמיד ו, ג (tm-2-01, kt-1-02, kt-2-06)' },
  [EV]: { who: 'pais', where: 'alt', sign: 'afterKt', src: 'משנה יומא ב, ד; משנה תמיד ו, ג; ז, ב–ג (tm-2-01, tm-2-09)' },
  [BK]: { who: 'kh', where: 'ulam', sign: 'afterEv', src: 'משנה תמיד ז, ב; רמב״ם תמידין ומוספין ו, ה (tm-1-05)' },
  [SR]: { who: 'lev', where: 'duch', sign: 'magrefa', src: 'רמב״ם כלי המקדש ג, ב–ג; משנה תמיד ה, ו (tm-1-06, tm-3-05, tm-2-08)' },
  [SM]: { who: 'khlev', where: 'around', sign: 'night', src: 'רמב״ם בית הבחירה ח, א–ב, ד (kh-1-08, kh-3-09)' },
};
export const NAMES = Object.keys(K);
export const WORD = {
  who: { pais: 'כהן שזכה בפיס', kh: 'הכהנים', lev: 'הלויים', khlev: 'כהנים ולויים' },
  where: { alt: 'על המזבח החיצון', north: 'בצפון המזבח, על הטבעות', heich: 'בהיכל, על מזבח הזהב', ulam: 'על מעלות האולם', duch: 'על הדוכן', around: 'ב־24 מקומות סביב המקדש' },
  sign: { first: 'ראשונה בבוקר', door: 'כשנשמע קול השער הגדול נפתח', afterKb: 'אחרי הקבלה וההולכה', haktir: 'כשהממונה אומר ״הקטר״', afterKt: 'אחרי הקטורת וההשתחוויה', afterEv: 'אחרי שהאיברים עלו למזבח', magrefa: 'כשזורקים את המגרפה', night: 'כל הלילה' },
};
/** FACT[clue][service]: true / false; a service missing = the sources we hold don't say (it stays a candidate). The item ids say why. */
const f = (yes, no) => Object.fromEntries([...yes.map((k) => [k, true]), ...no.map((k) => [k, false])]);
export const FACT = {
  pais: f([TD, SC, ZR, KT, EV], [BK, SR, SM]),        // tm-2-01: the four lots of the morning (1 deshen; 2 who slaughters, who throws…; 3 ketoret; 4 limbs) — and no other
  notPais: f([BK, SR, SM], [TD, SC, ZR, KT, EV]),     // the same list, read the other way
  kohanim: f([TD, SC, ZR, KT, EV, BK, SM], []),       // tm-2-01 ("13 כהנים"), tm-1-05, kh-3-09 (3 places of kohanim); the song: unknown (review gal3 r1: kohanim blow
                                                      // the trumpets at each chapter, tm-2-09 more; Tamid 7:3) — never "no kohanim"
  levites: f([SR, SM], [TD, SC, ZR, KT, EV, BK]),     // tm-1-06, kh-3-09 (21 places of levites); the lots and the blessing are the kohanim's
  onlyKh: f([TD, ZR, KT, EV, BK], [SR, SM]),          // the same, read the other way (tm-2-01 the lots, tm-1-05 the blessing); slaughter: unknown —
                                                      // review gal3 r2 (ChatGPT): שחיטה כשרה בזרים (Zevachim 3:1), the lot gave it to a kohen only in the tamid
  begadim: f([TD, SC, ZR, KT, EV], []),               // bk-1-01: a kohen serves in four garments (the lots are services of kohanim)
  heichal: f([KT], [TD, SC, ZR, EV, BK, SM]),         // kt-1-02; tm-1-02, av-2-01, av-1-01, tm-2-01 (on the outer altar), tm-1-05 (steps of the ulam), kh-2-01
  outside: f([TD, SC, ZR, EV, BK, SM], [KT]),         // the same, read the other way
  gechalim: f([TD, KT], [SC, ZR, BK, SR]),            // tm-2-07 (the torem heaps the coals), kt-2-04; slaughter, blood, blessing and song have no coals in their items
  tamid: f([SC, ZR, EV], [TD, KT, BK, SM]),           // tm-2-03/04 (the lamb), av-1-01 (its blood), tm-2-01 (its limbs); the others are not the lamb itself;
                                                      // the song is sung on the offering (tm-1-06): unknown
  dam: f([SC, ZR], [TD, KT, EV, BK, SR, SM]),         // av-1-01: the four works of the blood (slaughter … throwing); av-1-05: the limbs come after the blood
  noDam: f([TD, KT, EV, BK, SR, SM], [SC, ZR]),       // the same, read the other way
  afterSh: f([ZR, EV], [SC]),                         // av-1-01 (throwing after slaughter), av-1-05 (limbs after the throwing)
  beforeZr: f([SC], [ZR, EV]),                        // av-1-01; av-1-05
  beforeKt: f([TD], [KT, EV, BK, SR]),                // tm-1-02 (the first work); tm-2-09 (limbs, blessing, wine and song come after the incense)
  afterKt: f([EV, BK, SR], [TD, KT]),                 // tm-2-09; tm-1-02
  signal: f([SC, KT, SR], []),                        // tm-2-05 (the great gate), kt-2-06 ("הקטר"), tm-2-08 (the magrefa)
  twice: f([SC, KT], [SM]),                           // tm-1-01 (two lambs a day), kt-1-01 (incense morning and evening); kh-1-08 (all night)
  night: f([SM], [SC, ZR, KT, BK, SR]),               // kh-1-08 (all night); tm-1-01, kt-1-01, tm-1-05, tm-1-06 (by day); the deshen (at dawn) and the limbs (they burn all night) unknown
  day: f([TD, SC, KT, BK, SR], [SM]),                 // tm-1-02, tm-1-01, kt-1-01, tm-1-05 (after the limbs of the tamid), tm-1-06 (song at the time of the offering); kh-1-08
};
/** the clues: [prop, true, text, source, item] — the item is the verified content item the clue stands on */
export const CLUE = {
  pais: ['p:pais', true, 'מחלקים אותה בפיס, בבוקר', 'משנה יומא ב, ב–ד', 'tm-2-01'],
  notPais: ['p:notPais', true, 'לא מחלקים אותה בפיס', 'משנה יומא ב, ב–ד', 'tm-2-01'],
  kohanim: ['p:kohanim', true, 'יש בה כהנים', 'משנה יומא ב, ג; משנה תמיד ז, ב', 'tm-1-05'],
  onlyKh: ['p:onlyKh', true, 'רק כהנים עושים אותה', 'משנה יומא ב, ב–ד; משנה תמיד ז, ב', 'tm-1-05'],
  levites: ['p:levites', true, 'יש בה לויים', 'רמב״ם כלי המקדש ג, ב–ג; רמב״ם בית הבחירה ח, ד', 'kh-3-09'],
  begadim: ['p:begadim', true, 'הכהן עושה אותה בבגדי כהונה', 'משנה יומא ז, ה', 'bk-1-01'],
  heichal: ['p:heichal', true, 'עושים אותה בתוך ההיכל', 'רמב״ם תמידין ומוספין ג, א', 'kt-1-02'],
  outside: ['p:outside', true, 'עושים אותה מחוץ להיכל', 'משנה מדות ג, ה; משנה תמיד ז, ב', 'av-2-01'],
  gechalim: ['p:gechalim', true, 'יש בה עבודה בגחלים', 'משנה תמיד א, ד; ו, ב', 'tm-2-07'],
  tamid: ['p:tamid', true, 'היא חלק מהקרבת כבש התמיד', 'משנה תמיד ג, ג–ד; משנה יומא ב, ג–ד', 'tm-2-03'],
  dam: ['p:dam', true, 'היא מעבודות הדם', 'משנה זבחים א, ד', 'av-1-01'],
  noDam: ['p:noDam', true, 'אין בה עבודת דם', 'משנה זבחים א, ד; רמב״ם מעשה הקרבנות ה, יח', 'av-1-05'],
  afterSh: ['p:afterSh', true, 'באה אחרי השחיטה', 'משנה זבחים א, ד; רמב״ם מעשה הקרבנות ה, יח', 'av-1-01'],
  beforeZr: ['p:beforeZr', true, 'באה לפני זריקת הדם', 'משנה זבחים א, ד', 'av-1-01'],
  beforeKt: ['p:beforeKt', true, 'באה לפני הקטורת', 'רמב״ם תמידין ומוספין ד, ה', 'tm-1-02'],
  afterKt: ['p:afterKt', true, 'באה אחרי הקטורת', 'משנה תמיד ו, ג; ז, ב–ג', 'tm-2-09'],
  signal: ['p:signal', true, 'מתחילים בה רק אחרי סימן', 'משנה תמיד ג, ז; ה, ו; ו, ג', 'tm-2-08'],
  twice: ['p:twice', true, 'עושים אותה פעמיים ביום', 'רמב״ם תמידין ומוספין א, א; ג, א', 'kt-1-01'],
  day: ['p:day', true, 'עושים אותה ביום', 'רמב״ם תמידין ומוספין א, א; ד, ה', 'tm-1-01'],
  night: ['p:night', true, 'עושים אותה בלילה', 'רמב״ם בית הבחירה ח, א–ב', 'kh-1-08'],
};
/** the scenes: two per service where the sources allow, 3–4 clues each, every one leads to one service */
export const SCENES = [
  { a: TD, c: ['pais', 'gechalim', 'beforeKt'] }, { a: TD, c: ['begadim', 'gechalim', 'beforeKt', 'day'] },
  { a: SC, c: ['tamid', 'beforeZr', 'pais'] }, { a: SC, c: ['dam', 'signal', 'beforeZr'] },
  { a: ZR, c: ['dam', 'afterSh', 'pais'] }, { a: ZR, c: ['tamid', 'afterSh', 'dam'] },
  { a: KT, c: ['heichal', 'pais', 'gechalim'] }, { a: KT, c: ['heichal', 'onlyKh', 'twice'] },
  { a: EV, c: ['tamid', 'noDam', 'pais'] }, { a: EV, c: ['afterKt', 'pais', 'noDam'] },
  { a: BK, c: ['afterKt', 'notPais', 'onlyKh'] },
  { a: SR, c: ['levites', 'signal', 'day'] }, { a: SR, c: ['levites', 'afterKt', 'day'] },
  { a: SM, c: ['levites', 'night', 'notPais'] }, { a: SM, c: ['kohanim', 'levites', 'night'] },
];
export const ALL = NAMES;
export function fits(k, id) {
  const x = FACT[CLUE[id][0].slice(2)][k];
  return x === undefined ? null : x === CLUE[id][1];
}
export const candidates = (clues) => ALL.filter((k) => clues.every((id) => fits(k, id) !== false));
export const unique = (s) => { const c = candidates(s.c); return c.length === 1 && c[0] === s.a; };
export function card(a) {
  const k = K[a];
  return [{ slot: 'name', right: a }, { slot: 'who', right: WORD.who[k.who] }, { slot: 'where', right: WORD.where[k.where] }, { slot: 'sign', right: WORD.sign[k.sign] }];
}
export function bank() { return [...NAMES, ...Object.values(WORD.who), ...Object.values(WORD.where), ...Object.values(WORD.sign)]; }
export function wrongCount(a, fill) { return card(a).filter((b) => fill[b.slot] !== b.right).length; }
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }
/** a round: 6 of the 8 services (a different six by the seed), one scene each */
export const ROUND_CARDS = 6;
export function makeRound(seed) {
  const r = rng(seed * 6007 + 11);
  const by = {};
  for (const s of SCENES) (by[s.a] || (by[s.a] = [])).push(s);
  const all = Object.values(by).map((list) => list[Math.floor(r() * list.length)]);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, ROUND_CARDS).map((s, i) => ({ ...s, id: `tik3-${s.a}-${SCENES.indexOf(s)}`, n: i }));
}
export const SPEC = {
  title: 'עבודת המקדש', lead: 'איזו עבודה מתוארת בתיק?', who: 'העבודה',
  slots: ['name', 'who', 'where', 'sign'],
  slotHe: { name: 'העבודה', who: 'מי עושה', where: 'איפה', sign: 'מתי מתחילים' },
  sentence: (s) => `${s('name')}: בידי ${s('who')}, ${s('where')}, ${s('sign')}.`,
  given: [],
  kindOf: {},
  proofNames: () => NAMES,
  srcOf: (a) => K[a].src,
};
