/* ── b141 ── base141/catalog.js — build 141: the collection's catalog (docs/specs/osef-he.md v5 §3, §5, §6, §8, §9) and the shop's prices
 * (docs/specs/nihul-habniya-v2-he.md v8 §6). Pure data. Approved by ירון 30.11.2026 23:21 UTC ("מאשר, מתחילים בלי שרת").
 *   LOOKS (12) · TOOLS (8) · WEAR (8) · EXCEL (3) · TITLES (8) · PINS (8) · FRAMES (3) = 50 unique ids; 31 "things" count toward the
 *   collection level (looks, tools, wear, excel garments); 19 badges (titles, pins, frames) have their own counter.
 *   Every tool has two separate parts (§6 "כלל למתכנתים"): `gameplay` — one object, the SAME for every finish — and `cosmetics` per finish.
 *   Names are descriptive (המחשה). Never a Divine Name, never the High Priest's garments, no priestly garments while building (§7). */

/** the rarity is the PATH (how it was earned), never chance, power or quality (§5); every rarity has a colour AND a symbol */
export const RARITY = Object.freeze({
  basic: { n: 'בסיסי', c: '#9A958C', sym: '●', path: 'יש לכל אחד' },
  amal: { n: 'עמל', c: '#7C8C3A', sym: '🍃', path: 'רמה ב במשחקון' },
  heseg: { n: 'הישג', c: '#3A8FC4', sym: '💧', path: 'רמה ג במשחקון, או אבן דרך' },
  yachad: { n: 'ביחד', c: '#9A3A86', sym: '★', path: 'התמדה או עבודה עם אחרים' },
  metzuyanut: { n: 'מצוינות', c: '#D9A21E', sym: '✺', path: 'רק חותמי מופת' },
});
export const FINISH = Object.freeze({
  ragil: { n: 'רגיל', d: 'עץ גולמי, תפרים פשוטים' },
  mehudar: { n: 'מהודר', d: 'עץ משומן, קשירות עור, פשתן לבן' },
  mofet: { n: 'מופת', d: 'גילוף עדין ועיטור גאומטרי, ניצוץ קטן בסיום עבודה' },
});
/** the eight minigames of stages 0–1: where their level lives in the save and their profession (the "אומן" pins, §9) */
export const GAMES = Object.freeze([
  { k: 'seker', st: 0, n: 'דו"ח 0: סקר ההר', prof: 'plan' }, { k: 'gram', st: 0, n: 'הגרמושקה', prof: 'plan' },
  { k: 'kamut', st: 0, n: 'כתב הכמויות', prof: 'plan' }, { k: 'ishur', st: 0, n: 'לוח האישורים', prof: 'plan' },
  { k: 'bkia', st: 1, n: 'מבקעים את הסלע', prof: 'hatziva' }, { k: 'hovala', st: 1, n: 'מהמחצבה לאתר', prof: 'hovala' },
  { k: 'choma', st: 1, n: 'חומת הענקים', prof: 'binya' }, { k: 'miluy', st: 1, n: 'ממלאים את העמק', prof: 'hovala' },
]);
export const PROFS = Object.freeze({ plan: 'תכנון', hatziva: 'חציבה', hovala: 'הובלה', binya: 'בנייה' });

/* ── the looks: one young kohen, the same skeleton and the same animations; only the face's colours and the hair change (§3) ── */
const SKIN = { light: '#FAD9BC', olive: '#EDC29C', tan: '#DDAA7E', deep: '#BC875E' };
const HAIR = { black: '#1E1712', dark: '#3A2618', brown: '#6A4426', auburn: '#8E3E1E', gold: '#9A6A2A' };
const L = (id, n, skin, hair, style, open, how, extra = {}) => Object.freeze({ id, kind: 'look', n, skin: SKIN[skin], hair: HAIR[hair], style, rarity: open ? 'basic' : extra.rarity || 'heseg', open, how, ...extra });
export const LOOKS = Object.freeze([
  L('look-01', 'בן ירושלים', 'olive', 'dark', 'short', true),
  L('look-02', 'בעל התלתלים', 'tan', 'black', 'curls', true),
  L('look-03', 'האדמוני', 'light', 'auburn', 'short', true),
  L('look-04', 'בעל הפאות', 'olive', 'black', 'peot', true),
  L('look-05', 'בעל הרעמה', 'deep', 'black', 'volume', true),
  L('look-06', 'בן השפלה', 'light', 'brown', 'curls', true),
  L('look-07', 'בעל הזקנקן', 'tan', 'dark', 'beard', false, 'אבן דרך: חצי משלב 1', { pair: 'p50', rarity: 'heseg' }),
  L('look-08', 'בעל הפאות המסולסלות', 'deep', 'dark', 'peotCurl', false, 'אבן דרך: חצי משלב 1', { pair: 'p50', rarity: 'heseg' }),
  L('look-09', 'בעל התלתלים הזהובים', 'light', 'gold', 'curls', false, '3 חותמי מופת', { pair: 'seal', seals: 3, rarity: 'metzuyanut' }),
  L('look-10', 'בעל הרעמה האדמונית', 'olive', 'auburn', 'volume', false, '3 חותמי מופת', { pair: 'seal', seals: 3, rarity: 'metzuyanut' }),
  L('look-11', 'בן החבורה', 'tan', 'brown', 'beard', false, 'עבודה קבוצתית (נפתחת עם ההר המשותף)', { rarity: 'yachad', group: true }),
  L('look-12', 'בן האוסף', 'deep', 'auburn', 'curls', false, 'רמת אוסף 25% (8 מתוך 31)', { rarity: 'yachad', colLevel: 8 }),
]);

/* ── tools (level ב) and garments (level ג) of the eight minigames (§8's table; sources there) ── */
/** the gameplay part of every tool: identical at every finish — the automatic test (test/b141-osef.test.mjs) checks it */
export const TOOL_GAMEPLAY = Object.freeze({ weight: 1, precision: 1, window: 1, speed: 1, points: 1, difficulty: 1 });
const T = (k, n, shape, src) => Object.freeze({ id: `tool-${GAMES.findIndex((g) => g.k === k) < 4 ? 0 : 1}-${(GAMES.findIndex((g) => g.k === k) % 4) + 1}`, kind: 'tool', game: k, n, shape, src, rarity: 'amal', how: 'רמה ב · ' + GAMES.find((g) => g.k === k).n, gameplay: TOOL_GAMEPLAY });
export const TOOLS = Object.freeze([
  T('seker', 'קנה המידה ופתיל הפשתים', 'reed', 'יחזקאל מ,ג'), T('gram', 'סרגל ומחוגה מעץ', 'compass', 'ויטרוביוס 1.2.2 · המחשה'),
  T('kamut', 'מכתב מעצם לשעווה', 'stylus', 'המחשה'), T('ishur', 'אמת מידה מגולפת', 'cubit', 'משנה כלים יז,ט'),
  T('bkia', 'פטיש עץ וטריזים', 'mallet', 'המחשה'), T('hovala', 'כננת עץ מגולפת', 'winch', 'המחשה'),
  T('choma', 'אנך (משקולת וחוט)', 'plumb', 'עמוס ז,ז'), T('miluy', 'סל עפר קלוע', 'basket', 'המחשה'),
]);
const W = (k, n, slot, src) => Object.freeze({ id: `wear-${GAMES.findIndex((g) => g.k === k) < 4 ? 0 : 1}-${(GAMES.findIndex((g) => g.k === k) % 4) + 1}`, kind: 'wear', game: k, n, slot, src, rarity: 'heseg', how: 'רמה ג · ' + GAMES.find((g) => g.k === k).n });
export const WEAR = Object.freeze([
  W('seker', 'תרמיל מגילות מעור', 'back', 'המחשה'), W('gram', 'שרוולי פשתן קשורים', 'arms', 'המחשה'),
  W('kamut', 'נרתיק לוחות שעווה', 'hip', 'המחשה'), W('ishur', 'חגורת בד ארוגה', 'waist', 'המחשה (לא האבנט של בגדי הכהונה)'),
  W('bkia', 'סינר עור של חוצב', 'apron', 'המחשה'), W('hovala', 'כפפות עור לחבלים', 'hands', 'המחשה'),
  W('choma', 'מטפחת ראש לשמש', 'head', 'המחשה'), W('miluy', 'סנדלים קשורים', 'feet', 'המחשה'),
]);
const X = (id, n, slot, seals, prof) => Object.freeze({ id, kind: 'wear', excel: true, n, slot, seals, prof, rarity: 'metzuyanut', how: `${seals} חותמי מופת` });
export const EXCEL = Object.freeze([
  X('excel-01', 'גלימת עבודה לבנה', 'body', 4, 'plan'), X('excel-02', 'כיסוי ראש מגולף', 'head', 5, 'hatziva'), X('excel-03', 'חגורת אומן', 'waist', 6, 'binya'),
]);
/** the base garments everyone has (בסיסי): not ids of the collection, the colour variants are bought on them (§6) */
export const BASE_WEAR = Object.freeze([
  { id: 'base-tunic', n: 'כותונת פשוטה', slot: 'body' }, { id: 'base-band', n: 'רצועת ראש', slot: 'head' },
]);

/* ── the badges (tab "אותות"; not counted in the collection level: they are the rewards) ── */
const B = (id, kind, n, how, rarity = 'yachad') => Object.freeze({ id, kind, n, how, rarity });
export const TITLES = Object.freeze([
  B('title-01', 'title', 'בונה צעיר', 'אבן דרך: רבע משלב 1', 'heseg'),
  B('title-02', 'title', 'אוסף ראשון', 'רמת אוסף: 7'), B('title-03', 'title', 'שומר הכלים', 'רמת אוסף: 15'),
  B('title-04', 'title', 'בעל המדף', 'רמת אוסף: 25'), B('title-05', 'title', 'אוצר ההר', 'רמת אוסף: 30'),
  B('title-06', 'title', 'ידיים מדויקות', 'משחקון מושלם ראשון', 'heseg'), B('title-07', 'title', 'חוצב בהר', 'רמה ג בבקיעת הסלע', 'heseg'),
  B('title-08', 'title', 'אומן ההר', 'רמה ג בכל שמונת המשחקונים', 'metzuyanut'),
]);
export const PINS = Object.freeze([
  B('pin-01', 'pin', 'אומן התכנון', '3 פריטים של תכנון'), B('pin-02', 'pin', 'אומן החציבה', '3 פריטים של חציבה'),
  B('pin-03', 'pin', 'אומן ההובלה', '3 פריטים של הובלה'), B('pin-04', 'pin', 'אומן הבנייה', '3 פריטים של בנייה'),
  B('pin-05', 'pin', 'ראש חודש', 'ביקור בראש חודש'), B('pin-06', 'pin', 'יד ביד', 'עבודה קבוצתית (עם ההר המשותף)'),
  B('pin-07', 'pin', 'אספן', 'רמת אוסף: 10'), B('pin-08', 'pin', 'אספן ותיק', 'רמת אוסף: 20'),
]);
export const FRAMES = Object.freeze([
  B('frame-01', 'frame', 'מסגרת האתר', 'שלב 1 הושלם כולו', 'heseg'), B('frame-02', 'frame', 'מסגרת הכסף', 'רמת אוסף: חצי (16)'), B('frame-03', 'frame', 'מסגרת הזהב', 'רמת אוסף: מלאה (31)', 'metzuyanut'),
]);
export const PROF_PIN = Object.freeze({ plan: 'pin-01', hatziva: 'pin-02', hovala: 'pin-03', binya: 'pin-04' });

export const THINGS = Object.freeze([...LOOKS, ...TOOLS, ...WEAR, ...EXCEL]);   // 31: the collection level
export const BADGES = Object.freeze([...TITLES, ...PINS, ...FRAMES]);            // 19
export const ALL0 = Object.freeze([...THINGS, ...BADGES]);                         // 50
/* ── the games hall's prizes (build 142, src/game/ulam): handed in through api.js grantItem; shown in the badges tab, under "אולם המשחקים";
 * NOT counted in the 31 things nor in the 19 badges (the collection level stays as approved). Ids as the hall's model makes them:
 * ulam-<pin|frame|color|title>-<game>, ulam-card-N, ulam-symbol-N. kind 'mark' = a keepsake: shown, not worn. ── */
export const ULAM_GAMES = Object.freeze({ otzar: 'לוח האוצר', gazit: 'נדבכי גזית', chevel: 'חבל המידה', chafira: 'החפירה', kela: 'קלע המחצבה', migdal: 'מגדל הנדבכים', daily: 'אתגר היום', shir: 'שיר הלויים', regel: 'עולה הרגל', shayara: 'שיירת הגמלים', arba: 'ארבע בנדבך', maalot: 'מרוץ המעלות', sefer: 'ספר המקדש' });   // (wave 2, build 143: kela, migdal, daily; wave 3, build 148: shir, regel, shayara; wave 4, build 153: arba, maalot, sefer)
const ULAM_TITLE = { gazit: 'אמן הגזית', chevel: 'מודד ההר', chafira: 'חופר הממצאים', otzar: 'שר האוצר', kela: 'קולע אל השערה', migdal: 'בונה המגדל', daily: 'מתמיד', shir: 'משורר על הדוכן', regel: 'רץ כצבי', shayara: 'ראש השיירה', arba: 'בונה הנדבכים', maalot: 'עולה במעלות', sefer: 'סופר המקדש' };
export const ULAM = Object.freeze([
  ...Object.entries(ULAM_GAMES).flatMap(([g, n]) => [
    Object.freeze({ id: `ulam-title-${g}`, kind: 'title', n: ULAM_TITLE[g], how: `אולם המשחקים: ${n}`, rarity: 'heseg', ulam: g }),
    Object.freeze({ id: `ulam-pin-${g}`, kind: 'pin', n: `סיכת ${n}`, how: `אולם המשחקים: ${n}`, rarity: 'heseg', ulam: g }),
    Object.freeze({ id: `ulam-frame-${g}`, kind: 'mark', m: 'frame', n: `מסגרת ${n}`, how: `אולם המשחקים: ${n}`, rarity: 'heseg', ulam: g }),
    Object.freeze({ id: `ulam-color-${g}`, kind: 'mark', m: 'color', n: `צבע כרטיס: ${n}`, how: `אולם המשחקים: ${n}`, rarity: 'heseg', ulam: g }),
  ]),
  ...[1, 2, 3].flatMap((i) => [
    Object.freeze({ id: `ulam-card-${i}`, kind: 'mark', m: 'card', n: `קלף אוסף ${i}`, how: 'אולם המשחקים: נקודות האולם', rarity: 'yachad', ulam: 'hall' }),
    Object.freeze({ id: `ulam-symbol-${i}`, kind: 'mark', m: 'symbol', n: `סמל ${i}`, how: 'אולם המשחקים: נקודות האולם', rarity: 'yachad', ulam: 'hall' }),
  ]),
]);
/* ── בית המדרש (build 147, docs/specs/beit-midrash-he.md §6, §9, approved by ירון 2.12.2026): the ranks, "ממונה על…", the two garbs;
 * handed in through grantItem; in the badges tab; NOT counted in 31/19; the garbs are never sold (the shop sells finishes only). ── */
const MIDRASH_RANKS = ['כהן קטן', 'פרח כהונה', 'כהן', 'ראש בית אב', 'ראש משמר', 'גזבר', 'אמרכל', 'קתיקול', 'סגן הכהנים', 'כהן גדול'];
export const MIDRASH_GROUPS = Object.freeze(['מקומות ומידות', 'המזבח והכלים', 'בגדי כהונה', 'בעלי החיים ומומיהם', 'סוגי הקרבנות', 'עבודת הקרבן', 'איזהו מקומן', 'מנחות ולחם הפנים', 'התמיד וסדר היום', 'הקטורת', 'מועדים, מוספים ויום הכיפורים', 'הכהונה, המשמרות והממונים']);
export const MIDRASH = Object.freeze([
  ...MIDRASH_RANKS.map((n, i) => Object.freeze({ id: `midrash-rank-${i + 1}`, kind: 'title', n, how: `בית המדרש: דרגה ${i + 1}`, rarity: i >= 9 ? 'metzuyanut' : i >= 4 ? 'heseg' : 'amal', midrash: 1 })),
  Object.freeze({ id: 'midrash-rank-10-full', kind: 'title', n: 'כהן גדול — בקיאות מלאה', how: 'בית המדרש: שליטה בכל 12 הקבוצות', rarity: 'metzuyanut', midrash: 1 }),
  ...MIDRASH_GROUPS.map((g, i) => Object.freeze({ id: `midrash-memune-${i + 1}`, kind: 'pin', n: `ממונה על ${g}`, how: `בית המדרש: שליטה בכל 4 הרמות של "${g}"`, rarity: 'heseg', midrash: 1 })),
  Object.freeze({ id: 'midrash-garb-lavan', kind: 'mark', m: 'garb', c: '#F4F1E8', n: 'בגדי לבן', how: 'בית המדרש: דרגה 3, כהן', rarity: 'heseg', midrash: 1 }),
  Object.freeze({ id: 'midrash-garb-zahav', kind: 'mark', m: 'garb', c: '#E2B33C', n: 'בגדי זהב', how: 'בית המדרש: דרגה 10, כהן גדול', rarity: 'metzuyanut', midrash: 1 }),
]);
/* ── s173 ── "סוד גניזת הארון" (docs/specs/sod-haaron-he.md v1.3.1 §14.4, approved by ירון 16.12.2026): the secret's titles, its
 * emblem, the gold seal and the card. Shown in the badges tab ONLY once owned (§5: no sign of the secret before it is found); handed in
 * by sod/bridge.js from the secret's save; NOT counted in 31/19. ── */
export const SOD = Object.freeze([
  Object.freeze({ id: 'sod-title-yodea', kind: 'title', n: 'יודע הסוד', how: 'נמצא בלשכה שקטה', rarity: 'metzuyanut', sod: 1 }),
  Object.freeze({ id: 'sod-title-kav', kind: 'title', n: 'הולך בעקבות הקו', how: 'נמצא בלשכה שקטה', rarity: 'metzuyanut', sod: 1 }),
  Object.freeze({ id: 'sod-title-panas', kind: 'title', n: 'הולך בעקבות הפנס', how: 'נמצא בלשכה שקטה', rarity: 'metzuyanut', sod: 1 }),
  Object.freeze({ id: 'sod-emblem-shomer', kind: 'pin', n: 'שומר הלשכה', how: 'נמצא בלשכה שקטה, בלילה', rarity: 'metzuyanut', sod: 1 }),
  Object.freeze({ id: 'sod-seal-gold', kind: 'mark', m: 'symbol', n: 'חותם זהב', how: 'נמצא בלי עזרה', rarity: 'metzuyanut', sod: 1 }),
  Object.freeze({ id: 'sod-card-gate', kind: 'mark', m: 'card', n: 'הפתח במנהרות הכותל · אזור שער וורן, זיהוי משוער', how: 'נמצא בלשכה שקטה', rarity: 'metzuyanut', sod: 1 }),
]);
export const ALL = Object.freeze([...ALL0, ...ULAM, ...MIDRASH, ...SOD]);
export const byId = (id) => ALL.find((x) => x.id === id) || null;
export const profOf = (it) => (it && (it.prof || (it.game && GAMES.find((g) => g.k === it.game).prof))) || null;
/** the collection level's one-time rewards (§9): points → badge / look */
export const COL_REWARDS = Object.freeze([
  { at: 7, id: 'title-02' }, { at: 8, id: 'look-12' }, { at: 10, id: 'pin-07' }, { at: 15, id: 'title-03' }, { at: 16, id: 'frame-02' },
  { at: 20, id: 'pin-08' }, { at: 25, id: 'title-04' }, { at: 30, id: 'title-05' }, { at: 31, id: 'frame-03' },
]);

/* ── the shop (nihul v8 §6.6, osef §6): finishes on what I already have and colour variants of base items; nothing else is sold ── */
export const PRICE = Object.freeze({ hadarTool: 40, hadarWear: 50, mofetTool: 3, mofetWear: 4 });
/** colour variants: no id, not an item, never counted (§6) */
export const VARIANTS = Object.freeze([
  { id: 'v-band-tchelet', on: 'base-band', n: 'רצועת ראש תכלת', c: '#3D6FB0', price: 15 },
  { id: 'v-band-argaman', on: 'base-band', n: 'רצועת ראש ארגמן', c: '#8E2B6B', price: 15 },
  { id: 'v-band-zayit', on: 'base-band', n: 'רצועת ראש ירוק־זית', c: '#6E7B2E', price: 15 },
  { id: 'v-tunic-chol', on: 'base-tunic', n: 'כותונת בגוון חול', c: '#D8C49A', price: 25 },
  { id: 'v-tunic-even', on: 'base-tunic', n: 'כותונת בגוון אבן', c: '#B9B4A8', price: 25 },
  { id: 'v-tunic-tchelet', on: 'base-tunic', n: 'כותונת עם שוליים בתכלת', c: '#E9E4D6', hem: '#3D6FB0', price: 30 },
]);
export const LOOK_IDS = LOOKS.map((x) => x.id);
