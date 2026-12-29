/* ── u153 ── sefer/cards.js — "ספר המקדש": the 12 pages and the 35 cards of build 153 (spec gal-4 §4.2–4.7, §10.3).
 *
 * THE CONTENT IS COPIED, NOT IMPORTED (spec §0.1): בית המדרש is not on this branch, so every row below was copied by hand from a
 * checked content file, and each row names where it came from (`from`):
 *   · page 1 + page 2 places / gates: branch claude/project-thread-a1738p, content/midrash/map.json (the spot: rect in world amot,
 *     x east, z south; `illus` = the source does not fix the exact place) and content/midrash/source/tochen-sevev-1.json (items,
 *     status "verified"; the item id is given, e.g. "s1:kl-2-03"); "s2:" = tochen-sevev-2.json.
 *   · page 3: content/garments.json (yomа ז, ה and the rows it quotes); page 4: content/memunim.json (שקלים ה, א).
 * Every fact has a source (`src`). Anything drawn (the pictures, the sketches, the mannequin, the officials at work) is המחשה.
 * No divine name anywhere (the ציץ's inscription is NOT shown).
 *
 * ACHIEVEMENT IDS (the two ways to get each card, §4.3; checked by test/u153-sefer.test.mjs against model.js and content.js):
 *   'stage:<stageId>'                  the building stage is finished (content.js STAGES ids, or 's00' = התכנון; bniya.js report)
 *   'best:<game>:<level>:<grade>'      the hall's u.best[game][level] is at least <grade> (ok|good|perfect); <level> is the level id
 *                                      exactly as the game's levels() gives it (it may hold colons: 'best:otzar:otzar:gold:3:good')
 *   'rank:<game>:<rankId>'             the game's crown rank reached at least once (bronze|silver|gold|diamond|master; an עטרה counts)
 * <game> is one of model.js GAMES other than 'daily' (its levels are dates) and 'sefer'. Way 0 is always the building's, way 1 the
 * hall's (ChatGPT: a child who is weak in one game is never blocked). Cards UNLOCK NOTHING: no game, no level, no item (§10.3.6).
 * ──────────────────────────────────────────────────────────────────────────── */

/** the 12 pages (§4.2): 4 built now, 8 shown as silhouettes "בבנייה הבאה" */
export const PAGES = Object.freeze([
  { n: 1, id: 'azara', he: 'עזרת הכהנים', type: 'map', live: true },
  { n: 2, id: 'shearim', he: 'שערי הר הבית והעזרה', type: 'map', live: true },
  { n: 3, id: 'bigdei', he: 'בגדי הכהן הגדול', type: 'display', live: true },
  { n: 4, id: 'memunim', he: 'הממונים שהיו במקדש', type: 'officials', live: true },
  { n: 5, id: 'kelim', he: 'כלי ההיכל', type: 'display', live: false },
  { n: 6, id: 'mimtzaim', he: 'ממצאים מהחפירה', type: 'display', live: false },
  { n: 7, id: 'korbanot', he: 'קרבנות (שלב ב׳)', type: 'display', live: false },
  { n: 8, id: 'shir', he: 'שיר של יום', type: 'officials', live: false },
  { n: 9, id: 'melacha', he: 'כלי המלאכה', type: 'display', live: false },
  { n: 10, id: 'memunim2', he: 'הממונים (המשך)', type: 'officials', live: false },
  { n: 11, id: 'lishkot', he: 'העזרות והלשכות', type: 'map', live: false },
  { n: 12, id: 'maalot', he: 'המעלות והשערים הפנימיים', type: 'map', live: false },
].map((p) => Object.freeze(p)));
export const LIVE_PAGES = Object.freeze(PAGES.filter((p) => p.live).map((p) => p.n));
export const pageOf = (n) => PAGES.find((p) => p.n === +n) || null;

const F = (he, src) => Object.freeze({ he, src });
const M = 'משנה מדות';

/* ── page 1: עזרת הכהנים (map; spots from map.json, view 'azara') ── */
const P1 = [
  {
    id: 'azara-altar', name: 'מזבח העולה', label: 'מזבח העולה', pic: 'altar',
    fact: F('מזבח העולה: 32 על 32 אמה.', `${M} ג, א`), fact2: F('למזבח אין מדרגות. עולים בכבש, שהוא כמו תל משופע.', 'רמב״ם בית הבחירה א, יז'),
    from: 'map.json spot "altar"; s1:kl-3-01; s1:kl-1-03',
    map: { spot: 'altar', group: 'altar', anim: 'smoke',
      hint: F('בתוך העזרה, ממזרח למערב: עזרת ישראל, עזרת כהנים, המזבח, בין האולם ולמזבח, ההיכל.', `${M} ה, א`),
      near: F('הכבש בדרום המזבח.', `${M} ג, ג`),
      dir: F('ממזרח לבין האולם ולמזבח, וממערב לעזרת הכהנים.', `${M} ה, א`) },
    ways: ['stage:yesod', 'best:gazit:10:good'],
  },
  {
    id: 'azara-kevesh', name: 'הכבש', label: 'הכבש', pic: 'kevesh',
    fact: F('הכבש: אורך 32 אמה, רוחב 16.', `${M} ג, ג`), fact2: F('ליד הכבש, ממערב לו, שני שולחנות: של שיש לאיברים, ושל כסף לכלי השרת.', 'משנה שקלים ו, ד'),
    from: 'map.json spot "kevesh"; s1:kl-3-03; s1:kl-2-07',
    map: { spot: 'kevesh', group: 'kevesh', avoid: ['azara-kiyor'],
      hint: F('הכבש בדרום המזבח.', `${M} ג, ג`),
      near: F('בעזרה, בחוץ: מזבח העולה, הכבש שעולים בו, והכיור.', 'רמב״ם בית הבחירה א, ו'),
      dir: F('מדרום למזבח.', `${M} ג, ג`) },
    ways: ['stage:guf', 'best:migdal:8:good'],
  },
  {
    id: 'azara-kiyor', name: 'הכיור', label: 'הכיור', pic: 'kiyor', illus: true,
    fact: F('בכיור הכהנים מקדשים ידיים ורגליים לפני העבודה.', 'רמב״ם בית הבחירה א, ו'), fact2: F('לכיור 12 ברזים (דדים). בן קטין הוסיף אותם, כי היו לו רק שניים.', 'משנה יומא ג, י'),
    from: 'map.json spot "kiyor" (illus); s1:kl-2-03; s1:kl-1-04; s1:kl-3-04',
    map: { spot: 'kiyor', group: 'bein', anim: 'water', avoid: ['azara-kevesh'],
      hint: F('הכיור עומד בין האולם ולמזבח, ״משוך כלפי הדרום״.', `${M} ג, ו`),
      near: F('בעזרה, בחוץ: מזבח העולה, הכבש שעולים בו, והכיור.', 'רמב״ם בית הבחירה א, ו'),
      dir: F('בין האולם ולמזבח, משוך כלפי הדרום.', `${M} ג, ו`) },
    ways: ['stage:kiyor', 'best:shir:6:good'],
  },
  {
    id: 'azara-bein', name: 'בין האולם ולמזבח', label: 'בין האולם ולמזבח', pic: 'steps',
    fact: F('בין האולם ולמזבח: 22 אמה, ובהן 12 מעלות.', `${M} ג, ו`), fact2: F('רום מעלה חצי אמה, ושלחה אמה.', `${M} ג, ו`),
    from: 'map.json spot "bein"; s1:mk-3-07; s1:mk-2-10',
    map: { spot: 'bein', group: 'bein', anim: 'glow',
      hint: F('בתוך העזרה, ממזרח למערב: עזרת ישראל, עזרת כהנים, המזבח, בין האולם ולמזבח, ההיכל.', `${M} ה, א`),
      near: F('הכיור עומד בין האולם ולמזבח.', `${M} ג, ו`),
      dir: F('ממערב למזבח, וממזרח להיכל.', `${M} ה, א`) },
    ways: ['stage:ulam', 'best:regel:9:good'],
  },
  {
    id: 'azara-heichal', name: 'ההיכל', label: 'ההיכל', pic: 'heichal',
    fact: F('בניין ההיכל כולו, עם הקירות והאולם: 100 על 100, וגובהו 100.', `${M} ד, ו`), fact2: F('ההיכל ״צר מאחריו ורחב מלפניו״, כמו אריה: האולם עודף 15 אמה מכל צד.', `${M} ד, ז`),
    from: 'map.json spot "heichal"; s1:mk-3-09; s1:mk-4-11; s1:mk-1-06',
    map: { spot: 'heichal', group: 'heichal', anim: 'glow',
      hint: F('במערב העזרה אין שער, כי שם ההיכל וקודש הקודשים.', `${M} א, ד; ${M} ב, ו`),
      near: F('בתוך העזרה, ממזרח למערב: עזרת ישראל, עזרת כהנים, המזבח, בין האולם ולמזבח, ההיכל.', `${M} ה, א`),
      dir: F('במערב העזרה, אחרי בין האולם ולמזבח.', `${M} ה, א`) },
    ways: ['stage:heichal', 'rank:gazit:silver'],
  },
  {
    id: 'azara-mitbachayim', name: 'בית המטבחיים', label: 'בית המטבחיים', pic: 'rings', illus: true,
    fact: F('בית המטבחיים, בצפון המזבח.', `${M} ג, ה`), fact2: F('קודשי קודשים נשחטים בצפון העזרה.', 'משנה זבחים ה, א'),
    from: 'map.json spot "mitbachayim" (illus, src משנה מדות ג, ה); s2:mq-1-01',
    map: { spot: 'mitbachayim', group: 'mitbachayim', avoid: ['azara-moked'],
      hint: F('בית המטבחיים, בצפון המזבח.', `${M} ג, ה`),
      near: F('קודשי קודשים נשחטים בצפון העזרה.', 'משנה זבחים ה, א'),
      dir: F('מצפון למזבח.', `${M} ג, ה`) },
    ways: ['stage:sovev', 'best:kela:7:good'],
  },
  {
    id: 'azara-moked', name: 'בית המוקד', label: 'בית המוקד', pic: 'moked',
    fact: F('בית המוקד: בית גדול עם כיפה בצפון, בין העזרה לחיל. פתח אחד לעזרה ואחד לחיל.', 'רמב״ם בית הבחירה ה, ט; משנה מדות א, ז'), fact2: F('בבית המוקד ישנים זקני בית אב עם מפתחות העזרה, ו״פרחי כהונה״ ישנים על הארץ.', `${M} א, ח`),
    from: 'map.json spot "moked"; s1:mk-2-06; s1:kh-2-02; s1:mk-2-05',
    map: { spot: 'moked', group: 'moked', anim: 'fire', avoid: ['azara-mitbachayim'],
      hint: F('בית המוקד: בית גדול עם כיפה בצפון, בין העזרה לחיל.', 'רמב״ם בית הבחירה ה, ט'),
      near: F('שערי העזרה בצפון: שער הניצוץ, שער הקרבן, והשלישי הוא בית המוקד.', `${M} א, ה`),
      dir: F('בצפון, בין העזרה לחיל.', 'רמב״ם בית הבחירה ה, ט') },
    ways: ['stage:wall', 'best:shayara:6:good'],
  },
  {
    id: 'azara-gazit', name: 'לשכת הגזית', label: 'לשכת הגזית', pic: 'gazit',
    fact: F('בלשכת הגזית ישבה הסנהדרין הגדולה.', `${M} ה, ד`), fact2: F('את הפייסות עושים בלשכת הגזית.', 'משנה תמיד ב, ה'),
    from: 'map.json spot "gazit"; s1:mk-2-08; s1:mk-4-08; s1:tm-2-02',
    map: { spot: 'gazit', group: 'gazit', anim: 'glow',
      hint: F('שש לשכות בעזרה. בדרום: העץ, הגולה והגזית.', `${M} ה, ג–ד`),
      near: F('לשכת הגזית היא אחת משלוש הלשכות שבדרום העזרה.', `${M} ה, ד`),
      dir: F('אחת משלוש הלשכות שבדרום העזרה.', `${M} ה, ד`) },
    ways: ['stage:lishka', 'best:otzar:otzar:quarry:8:good'],
  },
  {
    id: 'azara-chavitin', name: 'לשכת עושי חביתין', label: 'עושי חביתין', pic: 'chavitin', illus: true,
    fact: F('בשער ניקנור שתי לשכות: לשכת פנחס המלביש ולשכת עושי חביתין.', `${M} א, ד`), fact2: F('בבוקר הכהנים נכנסים מבית המוקד בשתי כיתות עם אבוקות, בודקים את העזרה ונפגשים בבית עושי חביתין.', 'משנה תמיד א, ג'),
    from: 'map.json spot "lishka:chavitin" (illus: the mishnah does not say which side, garments.json pinchas_hamalbish note); s1:mk-2-03; s1:tm-2-10',
    map: { spot: 'lishka:chavitin', group: 'nikanor', anim: 'glow',
      hint: F('בשער ניקנור שתי לשכות: לשכת פנחס המלביש ולשכת עושי חביתין.', `${M} א, ד`),
      near: F('השער המזרחי של העזרה נקרא שער ניקנור.', `${M} א, ד`),
      dir: F('במזרח העזרה, ליד שער ניקנור.', `${M} א, ד`) },
    ways: ['stage:nikanor', 'best:chevel:5:good'],
  },
];

/* ── page 2: שערי הר הבית והעזרה (map; a schematic sketch, the sides from מדות א, ג–ה) ── */
const P2 = [
  {
    id: 'gate-tadi', name: 'שער טדי', label: 'שער טדי', pic: 'gate',
    fact: F('שער טדי בצפון הר הבית.', `${M} א, ג`), fact2: F('״טדי מן הצפון, לא היה משמש כלום״.', `${M} א, ג`),
    from: 'map.json spot "gate:tadi"; s1:mk-2-02; s1:q-mk-2-02-2',
    map: { spot: 'gate:tadi', group: 'mount-N',
      hint: F('שערי הר הבית: שני שערי חולדה בדרום, קיפונוס במערב, טדי בצפון, ושער המזרח.', `${M} א, ג`),
      near: F('להר הבית חמישה שערים: שניים בדרום, ואחד בכל רוח אחרת.', `${M} א, ג`),
      dir: F('בצפון הר הבית.', `${M} א, ג`) },
    ways: ['stage:s00', 'best:chafira:s1:ok'],
  },
  {
    id: 'gate-kiponos', name: 'שער קיפונוס', label: 'שער קיפונוס', pic: 'gate', illus: true,
    fact: F('שער קיפונוס במערב הר הבית.', `${M} א, ג`), fact2: F('להר הבית חמישה שערים.', `${M} א, ג`),
    from: 'map.json spot "gate:kiponos" (illus); s1:mk-2-02; s1:mk-1-08',
    map: { spot: 'gate:kiponos', group: 'mount-W',
      hint: F('שערי הר הבית: שני שערי חולדה בדרום, קיפונוס במערב, טדי בצפון, ושער המזרח.', `${M} א, ג`),
      near: F('להר הבית חמישה שערים: שניים בדרום, ואחד בכל רוח אחרת.', `${M} א, ג`),
      dir: F('במערב הר הבית.', `${M} א, ג`) },
    ways: ['stage:har', 'best:kela:12:good'],
  },
  {
    id: 'gate-chulda', name: 'שערי חולדה', label: 'שערי חולדה', pic: 'gate2', illus: true,
    fact: F('שני שערי חולדה בדרום הר הבית.', `${M} א, ג`), fact2: F('בהר הבית השטח הגדול ביותר בדרום, אחריו במזרח, אחריו בצפון, והקטן במערב.', `${M} ב, א`),
    from: 'map.json spot "gate:chulda" (illus); s1:mk-2-02; s1:q-mk-2-02-1; s1:mk-1-02',
    map: { spot: 'gate:chulda', group: 'mount-S',
      hint: F('״שני שערי חלדה מן הדרום״.', `${M} א, ג`),
      near: F('להר הבית חמישה שערים: שניים בדרום, ואחד בכל רוח אחרת.', `${M} א, ג`),
      dir: F('בדרום הר הבית.', `${M} א, ג`) },
    ways: ['stage:har', 'best:regel:14:good'],
  },
  {
    id: 'gate-east', name: 'שער המזרח', label: 'שער המזרח', pic: 'gate',
    fact: F('שער המזרח הוא אחד מחמשת שערי הר הבית.', `${M} א, ג`), fact2: F('בשער המזרח יצאו לשרוף את הפרה האדומה.', `${M} א, ג`),
    from: 'map.json spot "gate:east"; s1:mk-2-02',
    map: { spot: 'gate:east', group: 'mount-E',
      hint: F('שערי הר הבית: שני שערי חולדה בדרום, קיפונוס במערב, טדי בצפון, ושער המזרח.', `${M} א, ג`),
      near: F('עזרת הנשים נמצאת לפני העזרה, במזרח.', 'רמב״ם בית הבחירה ה, ז'),
      dir: F('במזרח הר הבית.', `${M} א, ג`) },
    ways: ['stage:sorag', 'best:migdal:15:good'],
  },
  {
    id: 'gate-nikanor', name: 'שער ניקנור', label: 'שער ניקנור', pic: 'nikanor',
    fact: F('השער המזרחי של העזרה נקרא שער ניקנור.', `${M} א, ד`), fact2: F('דלתותיו נשארו של נחושת, ״מפני שנעשה בהן נס״.', `${M} ב, ג`),
    from: 'map.json spot "nikanor"; s1:mk-1-07',
    map: { spot: 'nikanor', group: 'azara-E',
      hint: F('השער המזרחי של העזרה נקרא שער ניקנור.', `${M} א, ד`),
      near: F('נכנסים מהמזרח: קודם עזרת נשים, ואחריה העזרה.', 'רמב״ם בית הבחירה ה, ז'),
      dir: F('במזרח העזרה, בין עזרת הנשים לעזרה.', 'רמב״ם בית הבחירה ה, ז') },
    ways: ['stage:nikanor', 'rank:kela:silver'],
  },
  {
    id: 'gate-water', name: 'שער המים', label: 'שער המים', pic: 'gate',
    fact: F('שער המים בדרום העזרה.', `${M} א, ד`), fact2: F('בשער המים הכניסו את צלוחית המים לניסוך בחג.', `${M} ב, ו`),
    from: 'map.json spot "gate:water"; s1:mk-2-04; s2:md-2-07',
    map: { spot: 'gate:water', group: 'azara-S',
      hint: F('שערי העזרה בדרום: שער הדלק, שער הבכורות, שער המים.', `${M} א, ד`),
      near: F('את מי הניסוך ממלאים מן השילוח, ונכנסים דרך ״שער המים״ בתקיעות.', 'משנה סוכה ד, ט'),
      dir: F('בדרום העזרה.', `${M} א, ד`) },
    ways: ['stage:gates', 'best:shir:12:good'],
  },
  {
    id: 'gate-dlak', name: 'שער הדלק', label: 'שער הדלק', pic: 'gate', illus: true,
    fact: F('שער הדלק בדרום העזרה.', `${M} א, ד`), fact2: F('כל השערים: גובה 20 אמה ורוחב 10, חוץ משער האולם.', `${M} ב, ג`),
    from: 's1:mk-2-04 (the side only; the place on the wall is illus); s1:mk-3-05',
    map: { spot: 'gate:dlak', group: 'azara-S',
      hint: F('שערי העזרה בדרום: שער הדלק, שער הבכורות, שער המים.', `${M} א, ד`),
      near: F('לעזרה שבעה שערים: שלושה בצפון, שלושה בדרום ואחד במזרח.', `${M} א, ד`),
      dir: F('בדרום העזרה.', `${M} א, ד`) },
    ways: ['stage:gates', 'best:gazit:18:good'],
  },
  {
    id: 'gate-bechorot', name: 'שער הבכורות', label: 'שער הבכורות', pic: 'gate', illus: true,
    fact: F('שער הבכורות בדרום העזרה.', `${M} א, ד`), fact2: F('לעזרה שבעה שערים: שלושה בצפון, שלושה בדרום ואחד במזרח.', `${M} א, ד`),
    from: 's1:mk-2-04 (the side only; the place on the wall is illus); s1:mk-1-06',
    map: { spot: 'gate:bechorot', group: 'azara-S',
      hint: F('שערי העזרה בדרום: שער הדלק, שער הבכורות, שער המים.', `${M} א, ד`),
      near: F('לעזרה שבעה שערים: שלושה בצפון, שלושה בדרום ואחד במזרח.', `${M} א, ד`),
      dir: F('בדרום העזרה.', `${M} א, ד`) },
    ways: ['stage:gates', 'best:otzar:otzar:forest:6:good'],
  },
  {
    id: 'gate-nitzotz', name: 'שער הניצוץ', label: 'שער הניצוץ', pic: 'gate', illus: true,
    fact: F('שער הניצוץ בצפון העזרה.', `${M} א, ה`), fact2: F('בשער הניצוץ הכהנים שמרו למעלה והלויים למטה.', `${M} א, ה`),
    from: 's1:mk-2-05; s1:q-mk-2-05-1 (the side only; the place on the wall is illus)',
    map: { spot: 'gate:nitzotz', group: 'azara-N',
      hint: F('שערי העזרה בצפון: שער הניצוץ, שער הקרבן, והשלישי הוא בית המוקד.', `${M} א, ה`),
      near: F('הכהנים שומרים בשלושה מקומות: בית אבטינס, בית הניצוץ ובית המוקד.', `${M} א, א`),
      dir: F('בצפון העזרה.', `${M} א, ה`) },
    ways: ['stage:wall', 'best:shayara:12:good'],
  },
];

/* ── page 3: בגדי הכהן הגדול (display; garments.json, יומא ז, ה) ──
 * spot: { angles (of the 8 drawn angles, 0 = facing the child, 2 = his left side to us, 4 = back), x, y, r } in the picture's 0–1
 * units; visible in ≥ 2 angles (§10.3.3). Where on the body a garment is drawn is המחשה (the content gives the list, not the cut),
 * except the ציץ: ״מוקף מאוזן לאוזן״, on the forehead. `common` = also worn by every kohen ("גם כהן הדיוט", §10.3.8). */
const P3 = [
  {
    id: 'beged-kutonet', name: 'כתונת', label: 'כתונת', pic: 'kutonet', common: true,
    fact: F('כהן רגיל (״הדיוט״) עובד בארבעה בגדים: כתונת, מכנסיים, מצנפת ואבנט.', 'משנה יומא ז, ה'), fact2: F('״וּכְתֹנֶת תַּשְׁבֵּץ״: כתונת משובצת.', 'שמות כח, ד'),
    from: 'garments.json four_and_eight; torah_garments',
    display: { spot: { angles: [1, 2, 3], x: 0.3, y: 0.44, r: 0.06 }, find: F('הכתונת: ״כתנת תשבץ״. מצא את השרוול שלה.', 'שמות כח, ד') },
    ways: ['stage:ulam', 'best:otzar:otzar:gold:3:good'],
  },
  {
    id: 'beged-michnasayim', name: 'מכנסיים', label: 'מכנסיים', pic: 'michnasayim', common: true,
    fact: F('המכנסיים: אחד מארבעת הבגדים שבהם עובד כל כהן.', 'משנה יומא ז, ה'), fact2: F('ביום הכפורים: ״וּמִכְנְסֵי בַד יִהְיוּ עַל בְּשָׂרוֹ״.', 'ויקרא טז, ד'),
    from: 'garments.json four_and_eight; white_and_gold (views.torah)',
    display: { spot: { angles: [2, 3, 5, 6], x: 0.5, y: 0.9, r: 0.06 }, find: F('המכנסיים: ״עַל בְּשָׂרוֹ״, מתחת לבגדים. מצא אותם ליד הרגליים.', 'ויקרא טז, ד') },
    ways: ['stage:ulam', 'best:chevel:8:good'],
  },
  {
    id: 'beged-mitznefet', name: 'מצנפת', label: 'מצנפת', pic: 'mitznefet', common: true,
    fact: F('בתורה הכובע של הכהנים נקרא ״מגבעות״ ושל הכהן הגדול ״מצנפת״; המשנה קוראת לשניהם מצנפת.', 'שמות כח, מ; משנה יומא ז, ה'), fact2: F('הכתונת והמצנפת משש (פשתן).', 'שמות כח, לט'),
    from: 'garments.json four_and_eight (note); torah_garments (material_he)',
    display: { spot: { angles: [3, 4, 5], x: 0.5, y: 0.08, r: 0.07 }, find: F('הציץ ״הָיָה עַל הַמִּצְנָפֶת״: המצנפת על הראש. מצא אותה מאחור.', 'שמות כח, לז') },
    ways: ['stage:heichal', 'best:kela:18:perfect'],
  },
  {
    id: 'beged-avnet', name: 'אבנט', label: 'אבנט', pic: 'avnet', common: true,
    fact: F('האבנט: ״מַעֲשֵׂה רֹקֵם״.', 'שמות כח, לט'), fact2: F('״וְעָשִׂיתָ לָהֶם אַבְנֵטִים... לְכָבוֹד וּלְתִפְאָרֶת״.', 'שמות כח, מ'),
    from: 'garments.json torah_garments (material_he, quote_nikud)',
    display: { spot: { angles: [5, 6, 7], x: 0.5, y: 0.53, r: 0.06 }, find: F('האבנט: ״מעשה רוקם״. מצא את הקשר שלו בצד.', 'שמות כח, לט') },
    ways: ['stage:heichal', 'best:migdal:20:good'],
  },
  {
    id: 'beged-choshen', name: 'חושן', label: 'חושן', pic: 'choshen',
    fact: F('הכהן הגדול מוסיף על ארבעת הבגדים: חושן, אפוד, מעיל וציץ.', 'משנה יומא ז, ה'), fact2: F('״באלו נשאלין באורים ותומים״.', 'משנה יומא ז, ה'),
    from: 'garments.json four_and_eight (quote, note)',
    display: { spot: { angles: [7, 0, 1], x: 0.5, y: 0.36, r: 0.07 }, find: F('החושן, מבגדי הכהן הגדול. מצא אותו מלפנים.', 'משנה יומא ז, ה') },
    ways: ['stage:kodesh', 'rank:shir:silver'],
  },
  {
    id: 'beged-ephod', name: 'אפוד', label: 'אפוד', pic: 'ephod',
    fact: F('״חשן ואפוד ומעיל וכתנת תשבץ מצנפת ואבנט״: כך התורה מונה את בגדי הכהן הגדול.', 'שמות כח, ד'), fact2: F('ביום הכפורים הכהן הגדול מחליף בין ״בגדי זהב״, שמונת הבגדים, לבין ״בגדי לבן״.', 'משנה יומא ז, ד'),
    from: 'garments.json torah_garments; white_and_gold',
    display: { spot: { angles: [3, 4, 5], x: 0.5, y: 0.44, r: 0.07 }, find: F('האפוד, מבגדי הכהן הגדול. מצא אותו מאחור.', 'שמות כח, ד') },
    ways: ['stage:kodesh', 'best:regel:18:good'],
  },
  {
    id: 'beged-meil', name: 'מעיל', label: 'מעיל', pic: 'meil',
    fact: F('המעיל: אחד מארבעת הבגדים שהכהן הגדול מוסיף.', 'משנה יומא ז, ה'), fact2: F('״בגדי לבן״: ארבעה בגדי פשתן, שבהם הכהן הגדול נכנס לקודש הקדשים.', 'משנה יומא ז, ד; ויקרא טז, ד'),
    from: 'garments.json four_and_eight; white_and_gold',
    display: { spot: { angles: [1, 2, 6, 7], x: 0.5, y: 0.76, r: 0.07 }, find: F('המעיל, מבגדי הכהן הגדול. מצא את השוליים שלו.', 'משנה יומא ז, ה') },
    ways: ['stage:kodesh', 'best:shayara:16:good'],
  },
  {
    id: 'beged-tzitz', name: 'ציץ', label: 'ציץ', pic: 'tzitz',
    fact: F('״ציץ כמין טס של זהב ורוחב שתי אצבעות ומוקף מאוזן לאוזן״.', 'שבת סג, ב'), fact2: F('״וְשַׂמְתָּ אֹתוֹ עַל פְּתִיל תְּכֵלֶת וְהָיָה עַל הַמִּצְנָפֶת״.', 'שמות כח, לז'),
    from: 'garments.json tzitz (views.shape, quote_nikud)',
    display: { spot: { angles: [7, 0, 1], x: 0.5, y: 0.15, r: 0.06 }, find: F('הציץ: ״טס של זהב... מוקף מאוזן לאוזן״. מצא אותו על המצח.', 'שבת סג, ב') },
    ways: ['stage:kodesh', 'best:gazit:24:perfect'],
  },
];

/* ── page 4: הממונים שהיו במקדש (officials; memunim.json, שקלים ה, א; the 9 of §10.3.4) ──
 * duty = the card the name is dragged to (2–3 words, the mishnah's wording); work = the drawing of "מי הייתי?" (המחשה) */
const P4 = [
  {
    id: 'memune-yochanan', name: 'יוחנן בן פנחס', label: 'יוחנן בן פנחס', pic: 'seals',
    fact: F('יוחנן בן פנחס על החותמות.', 'משנה שקלים ה, א'), fact2: F('מי שמבקש נסכים נותן לו מעות ומקבל ממנו חותם.', 'משנה שקלים ה, ד'),
    from: 'memunim.json yochanan_ben_pinchas',
    official: { duty: 'על החותמות', work: 'seals' },
    ways: ['stage:lishka', 'best:otzar:otzar:gold:8:good'],
  },
  {
    id: 'memune-achiya', name: 'אחיה', label: 'אחיה', pic: 'jugs',
    fact: F('אחיה על הנסכים.', 'משנה שקלים ה, א'), fact2: F('מי שמביא חותם נותן לו את החותם ומקבל ממנו נסכים.', 'משנה שקלים ה, ד'),
    from: 'memunim.json achiya',
    official: { duty: 'על הנסכים', work: 'jugs' },
    ways: ['stage:karnot', 'best:chafira:s3:good'],
  },
  {
    id: 'memune-matitya', name: 'מתתיה בן שמואל', label: 'מתתיה בן שמואל', pic: 'lots',
    fact: F('מתתיה בן שמואל על הפיסות.', 'משנה שקלים ה, א'), fact2: F('את הפייסות עושים בלשכת הגזית.', 'משנה תמיד ב, ה'),
    from: 'memunim.json matitya_ben_shmuel; s1:tm-2-02',
    official: { duty: 'על הפיסות', work: 'lots' },
    ways: ['stage:lishka', 'best:gazit:6:perfect'],
  },
  {
    id: 'memune-petachya', name: 'פתחיה', label: 'פתחיה', pic: 'birds',
    fact: F('פתחיה על הקינים.', 'משנה שקלים ה, א'), fact2: F('״פתחיה, זה מרדכי״, ״ויודע שבעים לשון״.', 'משנה שקלים ה, א'),
    from: 'memunim.json petachya',
    official: { duty: 'על הקינים', work: 'birds' },
    ways: ['stage:sovev', 'best:shayara:20:good'],
  },
  {
    id: 'memune-ben-achiya', name: 'בן אחיה', label: 'בן אחיה', pic: 'healer',
    fact: F('בן אחיה על חולי מעיים.', 'משנה שקלים ה, א'), fact2: F('אחד משני הממונים שלא הצריכו עמם שותף, ״שאותן קבלו רוב הצבור עליהן״.', 'משנה שקלים ה, ב'),
    from: 'memunim.json ben_achiya (quote, note)',
    official: { duty: 'על חולי מעיים', work: 'healer' },
    ways: ['stage:nashim', 'best:regel:20:good'],
  },
  {
    id: 'memune-nechunya', name: 'נחוניא', label: 'נחוניא', pic: 'well',
    fact: F('נחוניא חופר שיחין.', 'משנה שקלים ה, א'), fact2: F('15 ממונים היו במקדש.', 'משנה שקלים ה, א'),
    from: 'memunim.json nechunya; s1:kh-3-01',
    official: { duty: 'חופר שיחין', work: 'well' },
    ways: ['stage:har', 'best:chafira:s5:good'],
  },
  {
    id: 'memune-gvini', name: 'גביני', label: 'גביני', pic: 'crier',
    fact: F('גביני כרוז.', 'משנה שקלים ה, א'), fact2: F('״מיריחו היו שומעין קול גביני כרוז״.', 'משנה תמיד ג, ח'),
    from: 'memunim.json gvini (+ gvini_call for the ceremony, יומא כ, ב)',
    official: { duty: 'כרוז', work: 'crier' },
    ways: ['stage:nikanor', 'best:shir:18:good'],
  },
  {
    id: 'memune-ben-gever', name: 'בן גבר', label: 'בן גבר', pic: 'keys',
    fact: F('בן גבר על נעילת שערים.', 'משנה שקלים ה, א'), fact2: F('בכל יום 21 תקיעות: 3 לפתיחת השערים, 9 לתמיד של שחר, 9 לתמיד של בין הערבים.', 'משנה סוכה ה, ה'),
    from: 'memunim.json ben_gever; s1:tm-3-02',
    official: { duty: 'על נעילת שערים', work: 'keys' },
    ways: ['stage:gates', 'best:migdal:25:good'],
  },
  {
    id: 'memune-hugras', name: 'הוגרס בן לוי', label: 'הוגרס בן לוי', pic: 'harp',
    fact: F('הוגרס בן לוי על השיר.', 'משנה שקלים ה, א'), fact2: F('הלויים שומרים את המקדש, פותחים וסוגרים את שעריו, ושרים על הקרבן.', 'רמב״ם כלי המקדש ג, ב'),
    from: 'memunim.json hugras_ben_levi; s1:kh-1-02',
    official: { duty: 'על השיר', work: 'harp' },
    ways: ['stage:nikanor', 'rank:shir:gold'],
  },
];

const deep = (o) => { if (o && typeof o === 'object') { for (const v of Object.values(o)) deep(v); Object.freeze(o); } return o; };
export const CARDS = deep([
  ...P1.map((c) => ({ ...c, page: 1 })), ...P2.map((c) => ({ ...c, page: 2 })),
  ...P3.map((c) => ({ ...c, page: 3 })), ...P4.map((c) => ({ ...c, page: 4 })),
]);
export const CARD = Object.freeze(Object.fromEntries(CARDS.map((c) => [c.id, c])));
export const cardsOf = (page) => CARDS.filter((c) => c.page === +page);

/** the page challenge's fixed order (§4.6: fixed per page, different between pages, no shuffle) */
export const CHALLENGE_ORDER = deep({
  1: ['azara-moked', 'azara-heichal', 'azara-kiyor', 'azara-altar', 'azara-gazit', 'azara-mitbachayim', 'azara-chavitin', 'azara-bein', 'azara-kevesh'],
  2: ['gate-nikanor', 'gate-tadi', 'gate-water', 'gate-kiponos', 'gate-nitzotz', 'gate-chulda', 'gate-dlak', 'gate-east', 'gate-bechorot'],
  3: ['beged-tzitz', 'beged-avnet', 'beged-choshen', 'beged-michnasayim', 'beged-ephod', 'beged-mitznefet', 'beged-meil', 'beged-kutonet'],
  4: ['memune-gvini', 'memune-yochanan', 'memune-nechunya', 'memune-achiya', 'memune-hugras', 'memune-petachya', 'memune-ben-gever', 'memune-matitya', 'memune-ben-achiya'],
});

/* ── achievement ids ── */
export const GRADE_OK = Object.freeze(['ok', 'good', 'perfect']);
export const RANK_IDS = Object.freeze(['bronze', 'silver', 'gold', 'diamond', 'master']);
/** 'best:otzar:otzar:gold:3:good' → { kind:'best', game:'otzar', level:'otzar:gold:3', grade:'good' }; null when malformed */
export function parseAch(id) {
  const s = String(id == null ? '' : id), p = s.split(':');
  if (p[0] === 'stage' && p.length === 2 && p[1]) return { kind: 'stage', stage: p[1] };
  if (p[0] === 'rank' && p.length === 3 && p[1] && RANK_IDS.includes(p[2])) return { kind: 'rank', game: p[1], rank: p[2] };
  if (p[0] === 'best' && p.length >= 4 && p[1] && GRADE_OK.includes(p[p.length - 1])) {
    const level = p.slice(2, -1).join(':');
    return level ? { kind: 'best', game: p[1], level, grade: p[p.length - 1] } : null;
  }
  return null;
}
const GAME_HE = { otzar: 'לוח האוצר', gazit: 'נדבכי גזית', chevel: 'חבל המידה', chafira: 'החפירה', kela: 'קלע המחצבה', migdal: 'מגדל הנדבכים', shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים', arba: 'ארבע בנדבך', maalot: 'מרוץ המעלות' };
const GRADE_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם' };
const RANK_HE = { bronze: 'ארד', silver: 'כסף', gold: 'זהב', diamond: 'יהלום', master: 'מופת' };
const STAGE_HE = { s00: 'התכנון', har: 'שיטוח ההר', wall: 'חומת העזרה', gates: 'שערי העזרה', nashim: 'עזרת הנשים', sorag: 'הסורג והחיל', nikanor: 'שער ניקנור וט״ו המעלות', lishka: 'הלשכות', yesod: 'יסוד המזבח', sovev: 'הסובב', guf: 'גוף המזבח והכבש', karnot: 'הקרנות', kiyor: 'הכיור', ulam: 'האולם', heichal: 'ההיכל', kodesh: 'קודש הקדשים' };
const OTZAR_HE = { quarry: 'המחצבה', forest: 'יער הלבנון', gold: 'מכרה הזהב' };
/** ב + a name: "בחפירה", not "בהחפירה" */
const inHe = (n) => 'ב' + (/^ה(מחצבה|חפירה)/.test(n) ? n.slice(1) : n);
/** the line written on the silhouette (§4.3): "טוב בשלב 10 של נדבכי גזית", "סיום 'יסוד המזבח' בבנייה" */
export function achText(id) {
  const a = parseAch(id); if (!a) return '';
  if (a.kind === 'stage') return `סיום "${STAGE_HE[a.stage] || a.stage}" בבנייה`;
  const g = GAME_HE[a.game] || a.game;
  if (a.kind === 'rank') return `דרגת ${RANK_HE[a.rank]} ${inHe(g)}`;
  let lv = `שלב ${a.level}`;
  const o = /^otzar:(\w+):(\d+)$/.exec(a.level); if (o) lv = `שלב ${o[2]} ${inHe(OTZAR_HE[o[1]] || o[1])}`;
  const c = /^s(\d+)$/.exec(a.level); if (a.game === 'chafira' && c) lv = `אתר ${c[1]}`;
  return `${GRADE_HE[a.grade]} ב${lv} של ${g}`;
}
