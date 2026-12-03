/* ── m147 ── bodek/rules.js — "בודק המומים" (spec §3.6): the inspection book, the checks, the judge and the cases. Pure (no DOM).
 * Copied from Papers, Please: the inspector compares the documents (here: פתק הבעלים), the person (here: the animal) and the rule
 * book, and marks two details that contradict each other. "כשר" only after every check on the list is done (no "I found nothing").
 * Every clause of the book quotes a verified content item (docs/specs/tochen-sevev-2/tochen-sevev-2.json, groups 4 and 5; approved by
 * ירון 2.12.2026); `item` is its id and `source` its source. A case only uses clauses already opened at its level, and a case never
 * hides a flaw that needs an unopened clause (the tests check it with the whole book).
 * Tokens the child can mark: 'n:<field>' a line of the note · 'f:<check>' a finding · 'b:<clause>' a clause of the book.
 * ──────────────────────────────────────────────────────────────────────────── */

/** the inspection book: one clause per rule, opened by level (like the daily bulletin of Papers, Please) */
export const BOOK = [
  { id: 'minim', lv: 1, t: 'קרבן מבעלי חיים בא רק מחמישה מינים: בקר, כבשים, עזים, תורים ובני יונה.', source: 'רמב״ם מעשה הקרבנות א, א', item: 'bh-1-01' },
  { id: 'tamim', lv: 1, t: 'כל קרבן צריך להיות תמים, בלי מום. בהמה שיש בה מום פסולה.', source: 'רמב״ם איסורי מזבח א, א–ב', item: 'bh-1-02' },
  { id: 'of', lv: 1, t: 'בעוף מומים קטנים לא פוסלים. אבל עוף שחסר לו איבר, כמו כנף שיבשה, פסול.', source: 'רמב״ם איסורי מזבח ג, א', item: 'bh-2-08' },
  { id: 'olah', lv: 2, t: 'עולה מבהמה באה רק מזכרים. בעולת עוף: זכר או נקבה.', source: 'רמב״ם מעשה הקרבנות א, ח', item: 'sk-1-04' },
  { id: 'chatat', lv: 2, t: 'חטאת באה מכל חמשת המינים, זכר או נקבה.', source: 'רמב״ם מעשה הקרבנות א, ט', item: 'sk-1-05' },
  { id: 'asham', lv: 2, t: 'אשם בא רק מזכרי כבשים.', source: 'רמב״ם מעשה הקרבנות א, י', item: 'sk-1-06' },
  { id: 'shlamim', lv: 2, t: 'שלמים באים מבקר, כבשים ועזים, זכר או נקבה, אבל לא מעוף.', source: 'רמב״ם מעשה הקרבנות א, יא', item: 'sk-1-07' },
  { id: 'kevesh', lv: 2, t: '״כבש״ הוא בן השנה הראשונה. ״איל״ הוא זכר בשנתו השנייה.', source: 'רמב״ם מעשה הקרבנות א, יד', item: 'bh-2-11' },
  { id: 'egel', lv: 2, t: '״עגל״ הוא בן השנה הראשונה. ״פר״ הוא בשנתו השנייה.', source: 'רמב״ם מעשה הקרבנות א, יד', item: 'bh-2-12' },
  { id: 'yom8', lv: 2, t: 'בהמה כשרה לקרבן מהיום השמיני ללידתה.', source: 'רמב״ם איסורי מזבח ג, ח', item: 'bh-1-04' },
  { id: 'ozen', lv: 3, t: 'מומי אוזן: נפגמה מן הסחוס, נסדקה, ניקבה כגודל כרשינה, או יבשה.', source: 'משנה בכורות ו, א', item: 'bh-2-01' },
  { id: 'ayin', lv: 3, t: 'מומי עין: ריס שניקב, נפגם או נסדק, ומחלות העין ״דק״, ״תבלול״, ״חלזון״ ו״ענב״.', source: 'משנה בכורות ו, ב', item: 'bh-2-02' },
  { id: 'chotem', lv: 3, t: 'חוטם או שפה שניקבו, נפגמו או נסדקו: מום.', source: 'משנה בכורות ו, ד', item: 'bh-2-03' },
  { id: 'zanav', lv: 3, t: 'זנב שנפגם מן העצם, או שקצהו מפוצל: מום.', source: 'משנה בכורות ו, ה', item: 'bh-2-04' },
  { id: 'regel', lv: 3, t: 'רגליים ״קלוטות״ (פרסה לא סדוקה) כשל חמור: מום. עצם יד או רגל שנשברה: מום.', source: 'משנה בכורות ו, ז–ח', item: 'bh-2-05' },
  { id: 'over', lv: 3, t: 'גם מום זמני (״מום עובר״), כמו גרב לח או חזזית, פוסל מן המזבח.', source: 'רמב״ם איסורי מזבח א, ה', item: 'bh-1-12' },
  { id: 'egelzanav', lv: 4, t: 'זנב של עגל שלא מגיע עד הערקוב (מפרק הרגל) אינו מום.', source: 'משנה בכורות ו, יא', item: 'bh-3-11' },
  { id: 'keren', lv: 4, t: 'קרניים שנחתכו עד הסוף הן מום. אבל נקבה שיש לה קרניים כשרה.', source: 'רמב״ם איסורי מזבח ב, ד', item: 'bh-3-12' },
  { id: 'palgas', lv: 4, t: 'בן 13 חודש אינו כשר לא ככבש ולא כאיל. בן 13 חודש ויום אחד הוא איל.', source: 'משנה פרה א, ג; רמב״ם מעשה הקרבנות א, יד', item: 'bh-3-05' },
];
export const CLAUSE = Object.fromEntries(BOOK.map((c) => [c.id, c]));
export const openedClauses = (lv) => BOOK.filter((c) => c.lv <= lv).map((c) => c.id);

/** the animals: model kind (src/animals.js) → species (the five of bh-1-01) */
export const KIND = {
  lamb: { sp: 'כבשים', bird: false }, ram: { sp: 'כבשים', bird: false, horns: true }, goat: { sp: 'עזים', bird: false, horns: true },
  calf: { sp: 'בקר', bird: false }, bull: { sp: 'בקר', bird: false, horns: true },
  turtledove: { sp: 'תורים', bird: true }, dove: { sp: 'בני יונה', bird: true },
};
/** the names a note may use → species and the age rule (months; kevesh/egel: first year; ayil/par: second year) */
export const NAME = {
  'כבש': { sp: 'כבשים', age: [0, 12], rule: 'kevesh' }, 'איל': { sp: 'כבשים', age: [13.03, 24], rule: 'kevesh', male: true },
  'עז': { sp: 'עזים' }, 'עגל': { sp: 'בקר', age: [0, 12], rule: 'egel' }, 'פר': { sp: 'בקר', age: [12.01, 24], rule: 'egel' },
  'תור': { sp: 'תורים' }, 'בן יונה': { sp: 'בני יונה' },
};
export const KORBAN = ['עולה', 'חטאת', 'אשם', 'שלמים'];
const KORBAN_CLAUSE = { 'עולה': 'olah', 'חטאת': 'chatat', 'אשם': 'asham', 'שלמים': 'shlamim' };

/** the checks of each level (the list that must all light before "כשר"); birds have their own short list */
export function checksFor(lv, kind) {
  if (KIND[kind].bird) return lv >= 2 ? ['min', 'shalem', 'zachar'] : ['min', 'shalem'];
  if (lv <= 1) return ['min', 'shalem'];
  if (lv === 2) return ['min', 'shalem', 'zachar', 'gil'];
  const c = ['min', 'zachar', 'gil', 'ozen', 'ayin', 'chotem', 'zanav', 'regel', 'or'];
  if (lv >= 4 && KIND[kind].horns) c.push('keren');
  return c;
}
export const CHECK_HE = { min: 'המין', shalem: 'שלמות הגוף', zachar: 'זכר או נקבה', gil: 'הגיל (תג הרועה)', ozen: 'האוזניים', ayin: 'העיניים', chotem: 'החוטם והשפה', zanav: 'הזנב', regel: 'הרגליים', or: 'העור', keren: 'הקרניים' };

/** the flaws a body part can show: finding text, the clause that makes it a mum, and its level. ok: a finding that is NOT a mum */
export const FLAW = {
  ozen_nikva: { part: 'ozen', he: 'אוזן ימין: נקב כגודל כרשינה', clause: 'ozen', lv: 3 },
  ozen_sduka: { part: 'ozen', he: 'אוזן שמאל: סדק בסחוס', clause: 'ozen', lv: 3 },
  ayin_tvalul: { part: 'ayin', he: 'עין ימין: לובן על השחור (״תבלול״)', clause: 'ayin', lv: 3 },
  ayin_ris: { part: 'ayin', he: 'עין שמאל: ריס פגום', clause: 'ayin', lv: 3 },
  chotem_nikav: { part: 'chotem', he: 'החוטם: ניקב', clause: 'chotem', lv: 3 },
  safa_sduka: { part: 'chotem', he: 'השפה: נסדקה', clause: 'chotem', lv: 3 },
  zanav_mefutzal: { part: 'zanav', he: 'הזנב: קצהו מפוצל', clause: 'zanav', lv: 3 },
  regel_kluta: { part: 'regel', he: 'רגל ימין קדמית: פרסה לא סדוקה (״קלוטה״)', clause: 'regel', lv: 3 },
  regel_shvura: { part: 'regel', he: 'רגל שמאל אחורית: העצם שבורה', clause: 'regel', lv: 3 },
  garav: { part: 'or', he: 'העור: גרב לח בצלעות', clause: 'over', lv: 3 },
  chazazit: { part: 'or', he: 'העור: חזזית בצוואר', clause: 'over', lv: 3 },
  shvura_l1: { part: 'shalem', he: 'רגל אחורית: העצם שבורה, הבהמה צולעת', clause: 'tamim', lv: 1 },
  knaf_yvesha: { part: 'shalem', he: 'כנף שמאל: יבשה', clause: 'of', lv: 1, bird: true },
  keren_chatucha: { part: 'keren', he: 'הקרניים: נחתכו עד הסוף', clause: 'keren', lv: 4, horns: true },
  // not a mum (the hard-fun traps of level 4: the book says so)
  egel_zanav_katzar: { part: 'zanav', he: 'הזנב: קצר, לא מגיע עד הערקוב', clause: 'egelzanav', lv: 4, notMum: true, calf: true },
  nekeva_karnayim: { part: 'keren', he: 'הקרניים: לנקבה יש קרניים', clause: 'keren', lv: 4, notMum: true, horns: true, female: true },
};

/** the finding of a check on a case (what the loupe shows) */
export function finding(c, check) {
  const k = KIND[c.kind];
  const fl = Object.keys(c.flaws || {}).find((f) => FLAW[f].part === check);
  if (fl) return { text: FLAW[fl].he, flaw: fl };
  switch (check) {
    case 'min': return { text: 'המין: ' + k.sp };
    case 'shalem': return { text: k.bird ? 'שתי כנפיים ושתי רגליים, שלמות' : 'ארבע רגליים, הבהמה הולכת שלמה' };
    case 'zachar': return { text: c.male ? 'זכר' : 'נקבה' };
    case 'gil': return { text: 'תג הרועה: ' + ageHe(c.age) };
    case 'keren': return { text: 'הקרניים: שלמות' };
    default: return { text: (CHECK_HE[check] || check).replace(/^ה/, '') + ': תקין' };
  }
}
/** an age in months as Hebrew (0.25 = a week; days under a month) */
export function ageHe(mo) {
  if (mo < 1) { const d = Math.round(mo * 30); return d === 1 ? 'בן יום אחד' : `בן ${d} ימים`; }
  if (Math.abs(mo - Math.round(mo)) > 0.02) { const whole = Math.floor(mo), d = Math.round((mo - whole) * 30); return `בן ${whole} חודשים ו־${d} ${d === 1 ? 'יום' : 'ימים'}`; }
  const m = Math.round(mo); return m === 1 ? 'בן חודש' : m === 12 ? 'בן שנה' : m === 24 ? 'בן שנתיים' : `בן ${m} חודשים`;
}

/**
 * the judge: every contradiction in a case, with the clauses opened at `lv` → array of unordered token pairs [a, b].
 * Empty = כשר. The UI accepts a "פסול" only with one of these pairs.
 */
export function contradictions(c, lv, clauses = openedClauses(lv)) {
  const open = new Set(clauses), P = [];
  const add = (a, b) => P.push([a, b]);
  const k = KIND[c.kind], n = c.note, nm = NAME[n.min];
  // note ↔ animal
  if (nm && nm.sp !== k.sp) add('n:min', 'f:min');
  if (!k.bird && lv >= 2 && n.male !== c.male) add('n:zachar', 'f:zachar');
  if (!k.bird && lv >= 2 && n.age != null && Math.abs(n.age - c.age) > 0.02) add('n:gil', 'f:gil');
  // note / animal ↔ book: the korban
  const kc = KORBAN_CLAUSE[n.korban];
  if (kc && open.has(kc)) {
    const both = (tokN, tokF, bad) => { if (bad.n) add(tokN, 'b:' + kc); if (bad.f) add(tokF, 'b:' + kc); };
    if (n.korban === 'עולה' && !k.bird) both('n:zachar', 'f:zachar', { n: !n.male, f: !c.male });
    if (n.korban === 'אשם') {
      both('n:min', 'f:min', { n: !nm || nm.sp !== 'כבשים', f: k.sp !== 'כבשים' });
      both('n:zachar', 'f:zachar', { n: !n.male, f: !c.male });
    }
    if (n.korban === 'שלמים') both('n:min', 'f:min', { n: !nm || ['תורים', 'בני יונה'].includes(nm.sp), f: k.bird });
  }
  // the age names (note's name ↔ note's age or the tag)
  if (nm && nm.age) {
    const bad = (a) => a != null && (a < nm.age[0] - 1e-9 || a > nm.age[1] + 1e-9);
    const palgas = (a) => a != null && a > 12 && a < 13.03;
    const rule = (a) => (palgas(a) && open.has('palgas') ? 'palgas' : (open.has(nm.rule) ? nm.rule : null));
    for (const [tok, a] of [['n:gil', n.age], ['f:gil', c.age]]) {
      if (!bad(a)) continue;
      const r = rule(a); if (!r) continue;
      add(tok, 'b:' + r); add('n:min', 'b:' + r);
    }
  }
  if (!k.bird && open.has('yom8')) { if (c.age < 8 / 30) { add('f:gil', 'b:yom8'); if (n.age != null && n.age < 8 / 30) add('n:gil', 'b:yom8'); } }
  // the body
  for (const f of Object.keys(c.flaws || {})) {
    const F = FLAW[f];
    if (F.notMum || !open.has(F.clause)) continue;
    add('f:' + F.part, 'b:' + F.clause);
    if (F.clause !== 'tamim' && F.clause !== 'of' && open.has('tamim') && lv >= 3) add('f:' + F.part, 'b:tamim');
  }
  // dedupe
  const seen = new Set();
  return P.filter(([a, b]) => { const key = [a, b].sort().join('|'); if (seen.has(key)) return false; seen.add(key); return true; });
}
export const samePair = (p, q) => (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]);
/** is a decision right? d = { verdict: 'kasher' | 'pasul', pair?: [a, b], checked: Set|array } */
export function judge(c, lv, d) {
  const P = contradictions(c, lv);
  if (d.verdict === 'kasher') {
    const need = checksFor(lv, c.kind), have = new Set(d.checked || []);
    return P.length === 0 && need.every((x) => have.has(x));
  }
  return !!(d.pair && P.some((p) => samePair(p, d.pair)));
}

/* ───────────── the cases (seeded: the same round for the same seed; no luck decides a result) ───────────── */
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];

/** a clean animal that fits a korban (no flaw) → a case */
function cleanCase(r, lv) {
  const birdsOk = lv <= 2;
  const opts = [
    ['עולה', 'lamb', 'כבש', true], ['עולה', 'ram', 'איל', true], ['עולה', 'bull', 'פר', true], ['עולה', 'calf', 'עגל', true], ['עולה', 'goat', 'עז', true],
    ['חטאת', 'goat', 'עז', false], ['חטאת', 'lamb', 'כבש', false], ['אשם', 'ram', 'איל', true], ['אשם', 'lamb', 'כבש', true],
    ['שלמים', 'calf', 'עגל', false], ['שלמים', 'lamb', 'כבש', false], ['שלמים', 'goat', 'עז', true], ['שלמים', 'bull', 'פר', true],
  ];
  if (birdsOk) opts.push(['עולה', 'turtledove', 'תור', null], ['חטאת', 'dove', 'בן יונה', null]);
  const [korban, kind, min, male0] = pick(r, opts);
  const male = male0 == null ? r() < 0.5 : male0;
  const nm = NAME[min];
  const age = nm.age ? Math.round((nm.age[0] < 1 ? 1 + r() * 10 : 14 + r() * 9)) : 2 + Math.round(r() * 9);
  return { kind, male, age, flaws: {}, note: { korban, min, male, age: KIND[kind].bird ? null : age } };
}
/** the problems a level may plant (each one makes exactly one kind of contradiction) */
function plant(r, c, lv) {
  const k = KIND[c.kind];
  const P = [];   // [the level whose clauses it trains, fn]
  if (k.bird) {
    P.push([1, () => { c.flaws.knaf_yvesha = 1; }]);
    P.push([1, () => { const other = c.kind === 'dove' ? 'תור' : 'בן יונה'; c.note.min = other; }]);
    if (lv >= 2) P.push([2, () => { c.note.korban = 'שלמים'; }]);
  } else {
    P.push([1, () => { c.note.min = pick(r, Object.keys(NAME).filter((x) => NAME[x].sp !== k.sp && !['תור', 'בן יונה'].includes(x))); }]);
    if (lv === 1) P.push([1, () => { c.flaws.shvura_l1 = 1; }]);
    if (lv >= 2) {
      P.push([2, () => { c.male = !c.male; }]);   // the note says one sex, the animal is the other
      P.push([2, () => { c.age = c.note.age + (c.note.age > 6 ? -3 : 5); }]);
      if (c.note.korban !== 'עולה') P.push([2, () => { c.note.korban = 'עולה'; c.note.male = false; c.male = false; }]);
      P.push([2, () => { c.note.korban = 'אשם'; if (c.kind === 'goat' || c.kind === 'calf' || c.kind === 'bull') { c.note.male = c.male = true; } else { c.note.male = c.male = false; } }]);
      if (NAME[c.note.min].age) P.push([2, () => { const nm = NAME[c.note.min]; const a = nm.age[0] < 1 ? 16 : 7; c.note.age = a; c.age = a; }]);
      if (lv === 2) P.push([2, () => { c.age = 4 / 30; c.note.age = 4 / 30; if (NAME[c.note.min].age && NAME[c.note.min].age[0] > 1) { c.note.min = c.kind === 'lamb' || c.kind === 'ram' ? 'כבש' : c.kind === 'goat' ? 'עז' : 'עגל'; c.kind = c.kind === 'ram' ? 'lamb' : c.kind === 'bull' ? 'calf' : c.kind; } }]);
    }
    if (lv >= 3) {
      const fl = Object.keys(FLAW).filter((f) => !FLAW[f].notMum && FLAW[f].lv >= 3 && FLAW[f].lv <= lv && !FLAW[f].bird && (!FLAW[f].horns || k.horns) && FLAW[f].part !== 'shalem');
      for (const f of fl) P.push([FLAW[f].lv, () => { c.flaws[f] = 1; }]);
    }
    if (lv >= 4) P.push([4, () => { if (NAME[c.note.min].rule === 'kevesh') { c.note.min = r() < 0.5 ? 'כבש' : 'איל'; c.kind = c.note.min === 'כבש' ? 'lamb' : 'ram'; c.male = c.note.male = c.note.min === 'איל' ? true : c.male; c.note.age = c.age = 12 + 15 / 30; } else { c.flaws.regel_kluta = 1; } }]);
  }
  // the level's own clauses come up most (60%): a level trains what it opened
  const mine = P.filter((x) => x[0] === lv), pool = mine.length && r() < 0.6 ? mine : P;
  return pick(r, pool)[1]();
}
/** a level-4 trap: looks suspicious, the book says kasher */
function trap(r, c) {
  if (r() < 0.5) { c.kind = 'calf'; c.note.min = 'עגל'; c.note.age = c.age = 3 + Math.round(r() * 6); c.flaws = { egel_zanav_katzar: 1 }; if (c.note.korban === 'אשם') { c.note.korban = 'שלמים'; } return; }
  c.kind = 'goat'; c.note.min = 'עז'; c.male = c.note.male = false; c.note.korban = r() < 0.5 ? 'חטאת' : 'שלמים'; c.flaws = { nekeva_karnayim: 1 };
}
/** a round: n cases at level lv, about a third kasher (never all kasher, never none) */
export function makeRound(lv, seed, n = 9) {
  const r = rng(seed * 7919 + lv * 31);
  const out = [];
  const kasherN = Math.max(1, Math.min(n - 2, Math.round(n / 3) + (r() < 0.5 ? 0 : 1) - 1));
  const marks = Array.from({ length: n }, (_, i) => i < kasherN);
  for (let i = marks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [marks[i], marks[j]] = [marks[j], marks[i]]; }
  for (let i = 0; i < n; i++) {
    let c, tries = 0;
    do {
      c = cleanCase(r, lv);
      if (!marks[i]) plant(r, c, lv);
      else if (lv >= 4 && r() < 0.6) trap(r, c);
      tries++;
    } while (tries < 40 && !caseOk(c, lv, marks[i]));
    c.id = `bodek-${lv}-${seed}-${i}`;
    out.push(c);
  }
  return out;
}
/** a case is usable when: kasher as wanted, and the whole book gives the same verdict (no hidden flaw from an unopened clause) */
export function caseOk(c, lv, wantKasher) {
  const mine = contradictions(c, lv), all = contradictions(c, 4, BOOK.map((x) => x.id));
  if (wantKasher) return mine.length === 0 && all.length === 0;
  return mine.length > 0 && all.length > 0;
}
