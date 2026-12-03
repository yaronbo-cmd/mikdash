/* ── m147 גל 2 ── tik/makom.js — the combined test "מקום ועבודה" (spec §7: groups 1, 2, 9), on the same card engine as "תיק קרבן"
 * (tik/index.js; The Case of the Golden Idol): a scene of clues → deduce which vessel or place of the Temple it is → fill the card
 * (where it stands, on which side, what is done there) → the whole card is checked; "two or fewer wrong" once per card.
 * Every fact quotes a verified content item (content/midrash/source/tochen-sevev-1.json; groups 1, 2, 9 and 10, approved by ירון);
 * `item` is its id. Each clue is a property that several things share; only the scene's clues together leave one thing
 * (the tests check: one candidate per scene, and more than one for every single clue).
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
/** wave 2, review round 1 (ChatGPT): every scene has 3–4 clues and NO clue settles it alone — each clue is a property that holds
 *  for several things in the book, and only together do they leave one. FACT[clue][thing]: true / false; a thing missing from
 *  the table = the sources don't say (it may fit, so it stays a candidate). The table (השולחן) is in the book as a decoy only. */
const A = 'מזבח העולה', KV = 'הכבש', KI = 'הכיור', MN = 'המנורה', Z = 'מזבח הזהב', MO = 'בית המוקד', SH = 'השולחן';
const f = (yes, no) => Object.fromEntries([...yes.map((k) => [k, true]), ...no.map((k) => [k, false])]);
export const FACT = {
  inAz: f([A, KV, KI], [MN, Z, SH]),            // kl-1-01, kl-1-02; בית המוקד: חציו בקודש וחציו בחול (mk-4-07) → not stated
  inKd: f([MN, Z, SH], [A, KV, KI, MO]),        // kl-1-02; mk-2-06
  notKd: f([A, KV, KI, MO], [MN, Z, SH]),
  north: f([SH, MO], [MN, Z, KV, KI]),          // kl-2-01, mk-2-06; kl-2-02, kl-2-03; the altar: not stated
  south: f([MN, KV, KI], [SH, Z, MO]),          // kl-2-01, kl-2-02, kl-2-03
  gold: f([MN, Z], [A, MO]),                    // kl-1-05 (שמות כה), kt-1-02; kl-1-07 (stones)
  mayim: f([KI, A], [Z]),                       // kl-1-04, md-1-09; kt-1-06 (no libation on the golden altar)
  water: f([KI], [KV, MN, Z, SH]),              // kl-4-07 (״מימיו״)
  deshen: f([A, Z], [KI, KV, SH, MO]),          // tm-1-02, kt-2-02
  gechalim: f([A, Z], [KI, KV, SH, MN]),        // kt-2-01, kt-2-04
  evarim: f([KV, A], [KI, MN, Z, SH, MO]),      // tm-2-06, tm-2-01; kt-1-06 (no olah on the golden altar)
  len32: f([KV, A], [Z, MN, SH]),               // kl-3-03, mk-2-10; kl-3-07
  notAltar: f([KV, KI, MN, SH, MO], [A, Z]),    // kl-1-01, kl-1-02
};
/** the clues: [prop, true, text, source, item] — the item is the verified content item the clue stands on */
export const CLUE = {
  inAz: ['p:inAz', true, 'עומד בעזרה', 'רמב״ם בית הבחירה א, ו', 'kl-1-01'],
  inKd: ['p:inKd', true, 'עומד בקודש, בתוך ההיכל', 'רמב״ם בית הבחירה א, ו', 'kl-1-02'],
  notKd: ['p:notKd', true, 'עומד מחוץ להיכל', 'רמב״ם בית הבחירה א, ו; ה, ט', 'kl-1-02'],
  north: ['p:north', true, 'עומד בצד הצפון', 'רמב״ם בית הבחירה א, ז; ה, ט', 'kl-2-01'],
  south: ['p:south', true, 'עומד בצד הדרום', 'רמב״ם בית הבחירה א, ז; משנה מדות ג, ג; ג, ו', 'kl-2-02'],
  gold: ['p:gold', true, 'עשוי זהב', 'שמות כה, לא; רמב״ם תמידין ומוספין ג, א', 'kt-1-02'],
  mayim: ['p:mayim', true, 'יש בו עבודה עם מים', 'רמב״ם בית הבחירה א, ו; רמב״ם תמידין ומוספין י, ו', 'md-1-09'],
  water: ['p:water', true, 'מחזיק מים בתוכו', 'משנה יומא ג, י', 'kl-4-07'],
  deshen: ['p:deshen', true, 'בבוקר מדשנים אותו', 'רמב״ם תמידין ומוספין ד, ה; ג, ד', 'tm-1-02'],
  gechalim: ['p:gechalim', true, 'יש עליו גחלים בוערות', 'משנה תמיד ב, ה; ו, ב', 'kt-2-04'],
  evarim: ['p:evarim', true, 'מניחים עליו את איברי התמיד', 'משנה תמיד ד, ג; משנה יומא ב, ד', 'tm-2-06'],
  len32: ['p:len32', true, 'אורכו 32 אמה', 'משנה מדות ג, ג; ה, א', 'kl-3-03'],
  notAltar: ['p:notAltar', true, 'זה לא מזבח', 'רמב״ם בית הבחירה א, ו', 'kl-1-01'],
};
/** the scenes: two per answer where the sources allow (בית המוקד: one), 3–4 clues each, every one leads to one thing */
export const SCENES = [
  { a: A, c: ['mayim', 'deshen', 'gechalim'] }, { a: A, c: ['inAz', 'deshen', 'evarim'] },
  { a: KV, c: ['south', 'evarim', 'notAltar'] }, { a: KV, c: ['evarim', 'len32', 'notAltar'] },
  { a: KI, c: ['south', 'water', 'notAltar'] }, { a: KI, c: ['inAz', 'south', 'water', 'notAltar'] },
  { a: MN, c: ['inKd', 'south', 'gold'] }, { a: MN, c: ['inKd', 'south', 'notAltar'] },
  { a: Z, c: ['inKd', 'gold', 'gechalim'] }, { a: Z, c: ['gold', 'deshen', 'gechalim'] },
  { a: MO, c: ['notKd', 'north', 'notAltar'] },
];
/** every thing the child weighs: the answers and the decoy */
export const ALL = [...Object.keys(K), SH];
/** does thing k fit clue id? true / false / null (the sources don't say — it stays a candidate) */
export function fits(k, id) {
  const x = FACT[CLUE[id][0].slice(2)][k];
  return x === undefined ? null : x === CLUE[id][1];
}
export const candidates = (clues) => ALL.filter((k) => clues.every((id) => fits(k, id) !== false));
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
