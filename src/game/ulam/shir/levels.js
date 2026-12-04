/* ── u148 ── shir/levels.js — the 24 levels of "שיר הלויים" and the endless night (spec gal-3 §2.7, §2.8).
 * A level: { n, song (songs.js), L (strings, 2–5), s (the speed-up of a verse, from S_LIST), dbpm (≤ 0: the calibration's slow-down) }.
 * The ids in the save: '1'…'24' and 'endless'. Level n opens after "רגיל" in n − 1; the endless night after "רגיל" in level 6.
 * The block CAL below is written by tools/p148-shir-calibrate.mjs (--write), never by hand; a hand override goes in a row's `hand`
 * with its reason (kept by every re-run). */
import { SONGS } from './songs.js';
import { groupOf, Q_HE } from './model.js';

// ── CAL (written by tools/p148-shir-calibrate.mjs --write) ──
// rates: [רגיל, טוב, מושלם] in % of 200 bot runs, b beginner · m medium · s skilled (§2.12.ד); "רגיל" is measured on the beginner in
// groups 1–2 and on the medium bot in 3–6, "מושלם" on the medium in 1–4 and on the skilled in 5–6. flag = out of the spec's targets.
export const CAL = [
  { n: 1, L: 2, s: 0.1, dbpm: 0, rates: { b: [94, 81, 66], m: [97, 86, 72], s: [98, 96, 90] }, flag: "מושלם 72% מחוץ ל־35–65%" },
  { n: 2, L: 3, s: 0.1, dbpm: 0, rates: { b: [97, 92, 83], m: [94, 81, 66], s: [100, 100, 98] }, flag: "מושלם 66% מחוץ ל־35–65%" },
  { n: 3, L: 2, s: 0.25, dbpm: 0, rates: { b: [91, 75, 54], m: [87, 64, 36], s: [98, 91, 84] } },
  { n: 4, L: 2, s: 0.1, dbpm: 0, rates: { b: [87, 66, 46], m: [92, 72, 51], s: [96, 86, 77] } },
  { n: 5, L: 3, s: 0.1, dbpm: 0, rates: { b: [92, 84, 62], m: [97, 84, 62], s: [100, 98, 91] }, flag: "מושלם 62% מחוץ ל־30–55%" },
  { n: 6, L: 3, s: 0.1, dbpm: 0, rates: { b: [94, 87, 71], m: [96, 84, 57], s: [100, 99, 95] }, flag: "מושלם 57% מחוץ ל־30–55%" },
  { n: 7, L: 4, s: 0.1, dbpm: 0, rates: { b: [98, 87, 70], m: [98, 73, 46], s: [100, 99, 98] } },
  { n: 8, L: 3, s: 0.25, dbpm: 0, rates: { b: [89, 77, 56], m: [96, 77, 43], s: [100, 95, 91] } },
  { n: 9, L: 4, s: 0.125, dbpm: 0, rates: { b: [91, 62, 31], m: [91, 58, 26], s: [100, 99, 94] } },
  { n: 10, L: 4, s: 0.15, dbpm: 0, rates: { b: [96, 86, 58], m: [93, 68, 35], s: [100, 99, 95] } },
  { n: 11, L: 3, s: 0.25, dbpm: 0, rates: { b: [93, 70, 49], m: [93, 61, 35], s: [100, 97, 90] } },
  { n: 12, L: 5, s: 0.2, dbpm: 0, rates: { b: [94, 75, 37], m: [93, 72, 32], s: [100, 100, 96] } },
  { n: 13, L: 3, s: 0.1, dbpm: 0, rates: { b: [86, 64, 36], m: [88, 62, 27], s: [100, 97, 91] } },
  { n: 14, L: 3, s: 0.15, dbpm: 0, rates: { b: [83, 56, 28], m: [87, 51, 17], s: [98, 94, 88] } },
  { n: 15, L: 4, s: 0.1, dbpm: 0, rates: { b: [95, 72, 40], m: [95, 66, 28], s: [100, 98, 93] } },
  { n: 16, L: 4, s: 0.125, dbpm: 0, rates: { b: [90, 70, 43], m: [89, 61, 18], s: [100, 98, 93] } },
  { n: 17, L: 3, s: 0.25, dbpm: 0, rates: { b: [69, 30, 0], m: [65, 25, 1], s: [98, 93, 49] }, flag: "מושלם 49% מחוץ ל־10–25%" },
  { n: 18, L: 3, s: 0.2, dbpm: 0, rates: { b: [79, 38, 0], m: [78, 34, 3], s: [99, 92, 59] }, flag: "מושלם 59% מחוץ ל־10–25%" },
  { n: 19, L: 3, s: 0.175, dbpm: 0, rates: { b: [74, 39, 1], m: [77, 40, 2], s: [99, 90, 52] }, flag: "מושלם 52% מחוץ ל־10–25%" },
  { n: 20, L: 4, s: 0.25, dbpm: 0, rates: { b: [72, 30, 0], m: [82, 34, 0], s: [100, 97, 41] }, flag: "מושלם 41% מחוץ ל־10–25%" },
  { n: 21, L: 3, s: 0.15, dbpm: 0, rates: { b: [72, 12, 0], m: [66, 14, 0], s: [99, 82, 26] }, flag: "מושלם 26% מחוץ ל־5–15%" },
  { n: 22, L: 3, s: 0.25, dbpm: 0, rates: { b: [65, 2, 0], m: [67, 3, 0], s: [97, 66, 13] } },
  { n: 23, L: 4, s: 0.25, dbpm: 0, rates: { b: [57, 2, 0], m: [73, 9, 0], s: [100, 81, 21] }, flag: "מושלם 21% מחוץ ל־5–15%" },
  { n: 24, L: 5, s: 0.25, dbpm: 0, rates: { b: [54, 3, 0], m: [80, 5, 0], s: [100, 79, 11] } },
];
// the endless night (§2.9.4): the medium bot's median over 200 runs on 30 day seeds = 235 → T0 240 (min 45, max 620).
// Copied by hand into the hall's model.js as ENDLESS_TARGETS.shir (spec §1.3).
export const ENDLESS_TARGETS = [240, 380, 530, 670, 860];
// ── /CAL ──

export const ENDLESS_OPEN = 6;   // (the endless night opens after "רגיל" in level 6)
export const LEVELS = SONGS.map((song, i) => ({ n: i + 1, song, L: CAL[i].L, s: CAL[i].s, dbpm: CAL[i].dbpm || 0, group: groupOf(i + 1) }));
export const calOf = (L) => ({ L: L.L, s: L.s, dbpm: L.dbpm });
export const titleOf = (L) => `שלב ${L.n}: ${L.song.name}`;
/** the goals of a level (the game's screen, §2.3) */
export function goalsOf() {
  return { ok: 'לנגן את השיר עד הסוף', good: 'גם בקצב מהיר', perfect: 'גם בקצב המהיר ביותר' };
}
export const GOAL_LINE = 'רגיל: לנגן את השיר עד הסוף · טוב: גם בקצב מהיר · מושלם: גם בקצב המהיר ביותר';
/** the endless night's bars for a day's target (wave-1 rule: ok 60%, good the target, perfect 130%) */
export const endlessBars = (target) => ({ ok: Math.ceil(target * 0.6 - 1e-9), good: target, perfect: Math.ceil(target * 1.3 - 1e-9) });
export function endlessGrade(score, target) { const b = endlessBars(target); return score >= b.perfect ? 'perfect' : score >= b.good ? 'good' : score >= b.ok ? 'ok' : 'fail'; }
export const endlessTarget = (rank) => ENDLESS_TARGETS[Math.max(0, Math.min(4, rank | 0))];

/** §2.2 the "חדש" cards: the hold (level 5), the double (9), the fast pair in one hand (13), a hold in one hand with taps in the other
 *  (17). A child who reaches a level (also through the daily challenge) sees every card up to it not yet seen, in order (§2.12.ז.10) */
export const CARDS = [
  { id: 'shir:hold', at: 5, title: 'אריח ארוך', text: 'אריח ארוך מחזיקים: מקישים כשהראש מגיע לקו, ולא מרימים את האצבע עד שהעמודה נגמרת. כל פעמה שהוחזקה = עוד נקודה.' },
  { id: 'shir:double', at: 9, title: 'כפול', text: 'שני אריחים באותה שורה: אחד לכל יד. מקישים בשניהם יחד, אגודל ימין ואגודל שמאל.' },
  { id: 'shir:trill', at: 13, title: 'זוג מהיר', text: 'שני אריחים מהירים באותה יד, לסירוגין בשני הטורים שלה. האגודל קופץ: שמאל־ימין בתוך הזוג.' },
  { id: 'shir:split', at: 17, title: 'החזק ונגן', text: 'יד אחת מחזיקה אריח ארוך, והיד השנייה ממשיכה להקיש. כמו נבל ששומר צליל נמוך בזמן שהכינור מנגן.' },
];
export function cardsFor(n, seen = []) {
  const has = new Set(Array.isArray(seen) ? seen : []);
  return CARDS.filter((c) => c.at <= n && !has.has(c.id));
}
/** the sources on the card and in the "new" cards (§2.1) */
export const SOURCES = [
  'הלויים אמרו שירה על חמש עשרה המעלות שבין עזרת הנשים לעזרת ישראל (משנה מדות ב, ה)',
  'כינורות, נבלים, חלילים וצלצל במקדש (משנה ערכין ב, ג–ו)',
  'שיר של כל יום בשבוע (משנה תמיד ז, ד)',
];
export const TORCHES_SRC = 'שמונה אבוקות של זהב (בבלי סוכה נג, א)';
export { Q_HE };
