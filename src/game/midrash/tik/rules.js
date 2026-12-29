/* ── m147 ── tik/rules.js — "תיק קרבן", the combined test of korban (spec §7; copied from The Case of the Golden Idol: a scene of clues,
 * deduce who, then fill the card's blanks from a bank of words; the card is checked as a whole; "two or fewer wrong" once per card).
 * The facts are the verified quotes of Zevachim ch. 5 and Rambam Ma'aseh haKorbanot (content groups 5 and 7, approved by ירון).
 * A scene must lead to ONE korban: a clue is true / false / unknown (undefined) for each korban, unknown counts as "could be", and
 * the tests check that exactly one korban fits every clue of every scene (unique()).
 * ──────────────────────────────────────────────────────────────────────────── */
export const K = {
  'חטאת': { bread: false, sh: 'tz', toKohen: true, eat: 'kz', where: 'az', until: 'yl', dam: '4k', line: 'up', karet: true, fem: true, onlyRams: false, src: 'משנה זבחים ה, ג; רמב״ם מעשה הקרבנות א, ט; ה, ז–ט' },
  'אשם': { bread: false, sh: 'tz', toKohen: true, eat: 'kz', where: 'az', until: 'yl', line: 'down', dam: '24', fem: false, onlyRams: true, src: 'משנה זבחים ה, ה; רמב״ם מעשה הקרבנות א, י' },
  'שלמים': { sh: 'km', toKohen: false, eat: 'ka', where: 'ir', until: '2y', dam: '24', line: 'down', fem: true, onlyRams: false, murem: true, src: 'משנה זבחים ה, ז' },
  'תודה': { fem: true, sh: 'km', toKohen: false, eat: 'ka', where: 'ir', until: 'yl', line: 'down', dam: '24', bread: true, murem: true, src: 'משנה זבחים ה, ו; רמב״ם מעשה הקרבנות א, ו' },
  'בכור': { bread: false, fem: false, sh: 'km', eat: 'k', where: 'ir', until: '2y', line: 'down', dam: '1', toKohen: true, src: 'משנה זבחים ה, ח; רמב״ם בכורות א, א' },
  'מעשר': { bread: false, fem: true, sh: 'km', toKohen: false, eat: 'ka', where: 'ir', until: '2y', line: 'down', dam: '1', src: 'משנה זבחים ה, ח' },
  'פסח': { bread: false, fem: false, sh: 'km', toKohen: false, eat: 'mn', until: 'll', line: 'down', dam: '1', src: 'משנה זבחים ה, ח' },
  'עולה': { bread: false, sh: 'tz', eat: 'no', until: 'none', dam: '24', line: 'down', fem: false, onlyRams: false, src: 'משנה זבחים ה, ד; רמב״ם מעשה הקרבנות א, ח' },
};
export const NAMES = Object.keys(K);
/** the words of the card's blanks (value → Hebrew) */
export const WORD = {
  sh: { tz: 'בצפון העזרה', km: 'בכל מקום בעזרה' },
  eat: { kz: 'לזכרי כהונה', ka: 'לכל אדם', k: 'לכהנים', mn: 'למנוייו' },
  where: { az: 'בעזרה', ir: 'בכל העיר' },
  until: { yl: 'ליום ולילה, עד חצות', '2y': 'לשני ימים ולילה אחד', ll: 'בלילה, עד חצות' },
  // wave 3 (group 6, עבודת הקרבן): how the blood is given — av-3-01, av-3-02 (Zevachim 5:3–7) and Zevachim 5:8 (one gift, at the base)
  dam: { '4k': 'בארבע מתנות על ארבע הקרנות', '24': 'בשתי מתנות שהן ארבע', '1': 'במתנה אחת, כנגד היסוד' },
};
/** the clues a scene can show: [prop, value, text, source] */
export const CLUE = {
  shTz: ['sh', 'tz', 'נשחט בצפון העזרה', 'משנה זבחים ה, א–ה'],
  shKm: ['sh', 'km', 'נשחט בכל מקום בעזרה', 'משנה זבחים ה, ו–ח'],
  u2y: ['until', '2y', 'נאכל לשני ימים ולילה אחד', 'משנה זבחים ה, ז–ח'],
  uYl: ['until', 'yl', 'נאכל ליום ולילה, עד חצות', 'משנה זבחים ה, ה–ו'],
  d24: ['dam', '24', 'דמו ניתן בשתי מתנות שהן ארבע', 'משנה זבחים ה, ד–ז'],
  d1: ['dam', '1', 'דמו ניתן במתנה אחת, כנגד היסוד', 'משנה זבחים ה, ח'],
  eKa: ['eat', 'ka', 'נאכל לכל אדם', 'משנה זבחים ה, ו–ח'],
  eKz: ['eat', 'kz', 'נאכל רק לזכרי כהונה', 'משנה זבחים ה, ה; רמב״ם מעשה הקרבנות י, ג'],
  eK: ['eat', 'k', 'נאכל לכהנים', 'משנה זבחים ה, ח'],
  bread: ['bread', true, 'בא עם לחם', 'רמב״ם מעשה הקרבנות א, ו'],
  fem: ['fem', true, 'בא גם מנקבה', 'רמב״ם מעשה הקרבנות א, ט; א, יא'],
  toKohen: ['toKohen', true, 'הבעלים לא אוכלים ממנו: הבשר כולו לכהנים', 'רמב״ם בכורות א, א (״וכלן לכהנים״); משנה זבחים ה, ג–ה'],
  rams: ['onlyRams', true, 'בא רק מזכרי כבשים', 'רמב״ם מעשה הקרבנות א, י'],
  murem: ['murem', true, 'חלק ממנו (המורם) נאכל לכהנים, לנשיהם, לבניהם ולעבדיהם', 'משנה זבחים ה, ו–ז'],
  // wave 3: group 6 (עבודת הקרבן) and the "when is a חטאת brought" items of group 5
};
/** the scenes: two per answer */
export const SCENES = [
  { a: 'שלמים', c: ['shKm', 'u2y', 'd24'] }, { a: 'שלמים', c: ['eKa', 'd24', 'u2y'] },
  { a: 'תודה', c: ['bread', 'uYl', 'eKa'] }, { a: 'תודה', c: ['shKm', 'uYl', 'murem'] },
  { a: 'אשם', c: ['shTz', 'rams', 'eKz'] }, { a: 'אשם', c: ['d24', 'eKz', 'uYl', 'rams'] },
  { a: 'חטאת', c: ['shTz', 'fem', 'eKz'] }, { a: 'חטאת', c: ['fem', 'uYl', 'eKz'] },
  // review gal3 r1–r2 (ChatGPT): no "יולדת" clue (her חטאת is a bird, blood below the line, Zevachim 6:4), and no "above the line" or
  // "שוגג שיש בו כרת" clue either: among the animal korbanot each one belongs to the חטאת alone (Zevachim 8:9), so it would decide a
  // scene by itself. The חטאת's blood is taught on its card ("בארבע מתנות על ארבע הקרנות").
  { a: 'בכור', c: ['toKohen', 'd1', 'u2y'] }, { a: 'בכור', c: ['toKohen', 'shKm', 'u2y'] },
  { a: 'מעשר', c: ['eKa', 'd1', 'u2y'] }, { a: 'מעשר', c: ['d1', 'eKa', 'shKm'] },
];
/** review gal3 r2 (ChatGPT): every animal korban but the חטאת has its blood below the line (Zevachim 8:9), so the fact table says so
 *  for all of them (no clue reads it now: "above the line" would decide alone). The עולה is never eaten (until 'none', Zevachim 5:4) and comes only from males when from animals (sk-1-04), so the
 *  proof never leaves it "possible" after "בא גם מנקבה" or "נאכל ליום ולילה" */
/** bread: the shelamim stay "possible" (the nazir's ram comes with bread); a bechor and a pesach are males only */
/** does korban k fit clue id? true / false / null (unknown: the facts we hold do not say) */
export function fits(k, id) {
  const [p, v] = CLUE[id], x = K[k][p];
  if (x === undefined) return null;
  return x === v;
}
/** the korbanot that could fit a set of clues (unknown counts as "could") */
export const candidates = (clues) => NAMES.filter((k) => clues.every((id) => fits(k, id) !== false));
export const unique = (s) => { const c = candidates(s.c); return c.length === 1 && c[0] === s.a; };

/** the card of an answer: the five blanks and their right words */
export function card(a) {
  const k = K[a];
  return [
    { slot: 'name', right: a },
    { slot: 'sh', right: WORD.sh[k.sh] },
    { slot: 'dam', right: WORD.dam[k.dam] },
    { slot: 'eat', right: WORD.eat[k.eat] },
    { slot: 'where', right: WORD.where[k.where] },
    { slot: 'until', right: WORD.until[k.until] },
  ];
}
/** the bank: every word of every slot (names without עולה, which is never eaten, and פסח, which this card does not hold) */
export function bank() {
  return [...NAMES.filter((n) => n !== 'עולה' && n !== 'פסח'), ...Object.values(WORD.sh), ...Object.values(WORD.eat).filter((w) => w !== 'למנוייו'), ...Object.values(WORD.where), ...Object.values(WORD.until).filter((w) => w !== 'בלילה, עד חצות'), ...Object.values(WORD.dam)];
}
/** a whole card → how many blanks are wrong (Golden Idol checks the card as one) */
export function wrongCount(a, fill) { return card(a).filter((b) => fill[b.slot] !== b.right).length; }
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }
/** a round: one scene per answer (6 cards), a variant and an order from the seed */
export function makeRound(seed) {
  const r = rng(seed * 104729 + 7);
  const by = {};
  for (const s of SCENES) (by[s.a] || (by[s.a] = [])).push(s);
  const out = Object.values(by).map((list) => list[Math.floor(r() * list.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.map((s, i) => ({ ...s, id: `tik-${s.a}-${SCENES.indexOf(s)}`, n: i }));
}
/** wave 2: what the card engine (tik/index.js) needs to draw this test; "מקום ועבודה" (tik/makom.js) gives its own */
export const SPEC = {
  title: 'תיק קרבן', lead: 'מה ידוע על קרבן הבהמה שבתיק?', who: 'הקרבן',
  // review gal3 r2: what the clues can't carry (each fact belongs to the חטאת alone) is taught after the case is cracked, from verified items
  more: { 'חטאת': 'מביאים חטאת על עבירה בשוגג שיש בה כרת (רמב״ם מעשה הקרבנות א, ו). דמה ניתן מעל חוט הסיקרא, ודם העולה והשלמים מתחתיו (משנה מדות ג, א; רמב״ם מעשה הקרבנות ה, ו–ז).' },
  // wave 3: group 6 joins — the card asks how the blood is given (Zevachim 5), a sixth blank
  slots: ['name', 'sh', 'dam', 'eat', 'where', 'until'],
  slotHe: { name: 'הקרבן', sh: 'מקום השחיטה', dam: 'מתן הדם', eat: 'למי', where: 'איפה', until: 'עד מתי' },
  /** the card's sentence; s(slot) draws a blank */
  sentence: (s) => `${s('name')} נשחט ${s('sh')}, דמו ניתן ${s('dam')}, ונאכל ${s('eat')} ${s('where')}, ${s('until')}.`,
  given: ['sh', 'eat', 'until', 'dam'],
  kindOf: { sh: 'sh', eat: 'eat', until: 'until', dam: 'dam', line: 'dam', bread: 'x', fem: 'x', onlyRams: 'x', murem: 'eat', toKohen: 'eat', karet: 'x' },
  proofNames: () => NAMES.filter((k) => k !== 'פסח'),
  srcOf: (a) => K[a].src,
};
