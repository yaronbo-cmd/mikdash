/* ── build 164 ── h164/cal164.js — wave 6's day (h162/cal162.js) + wave 8's days: the rest of the year (docs/brainstorm/shlav-b-gal-8/
 * 01 + 04 + 06, build conditions 07). Pure: every function takes the date; nothing reads the clock. cal162.js stays as it was.
 *  · Condition 1: a day adds ONE station or ONE public card. The yom tov itself is closed (the closing spec), so a festival plays on its
 *    eve or on the day after ("the day that was in the Temple"), like wave 6's Shabbat.
 *  · Every festival only in its real time (Jerusalem's calendar); `#yom164=<kind>` forces any day, hakhel included.
 *  · שבועות (5 and 7 Sivan) → שתי הלחם · ביכורים: from 8 Sivan to 14 Tishrei, on Monday and Thursday [מח: the market days, when the
 *    villages came up] · ראש השנה (29 Elul, 3 Tishrei) → the shofar in the middle · a public fast (10 Tevet, 17 Tammuz) → the same
 *    station in its fast mode (trumpets in the middle; Rosh Hashana 3:3–4) · יום הכיפורים (9, 11 Tishrei) → "הייתי שם" · חול המועד
 *    סוכות: the water libation (wave 6) + ONE of the year's three in turn (the bulls, the willows, the water-drawing); הושענא רבה (21) =
 *    the willows' seventh day; 16 Tishrei of the year after shmita = הקהל instead · 23 Tishrei → the bulls' eighth day (שמיני עצרת:
 *    a quiet pais) · 14 Iyar → פסח שני · the shekel year: 1 Adar the proclamation (Shekalim 1:1), 15 and 25 Adar the money-changers
 *    (1:3), and the terumah three times (3:1; Rambam Shekalim 2:4–8): 1 Nisan, 21 Iyar (15 days before Atzeret), 28 Elul. */
import { dayInfo } from '../../calendar.js';
import { DAYS as D162, kindOf as kind162, chanukahOn, HAAZINU, PEREK_NAME, perekOf } from '../h162/cal162.js';

export { chanukahOn, HAAZINU, PEREK_NAME, perekOf };
export const DAYS = Object.freeze({
  ...D162,
  sukkot: { he: 'חול המועד סוכות', line: 'ניסוך המים, ועוד עבודה אחת של החג', items: ['sefalim'], req: 'regluach' },
  shavuot: { he: 'שבועות', line: 'שתי הלחם', items: ['shtei'] },
  bikurim: { he: 'עונת הביכורים', line: 'סל הביכורים עולה מן הכפר', items: ['bikurim'] },
  rh: { he: 'ראש השנה', line: 'השופר באמצע', items: ['tekiotrh'] },
  taanit: { he: 'תענית ציבור', line: 'החצוצרות באמצע', items: ['tekiotrh'] },
  yk: { he: 'יום הכיפורים', line: 'הייתי שם', items: ['yk'] },
  hoshana: { he: 'הושענא רבה', line: 'הערבות: שבע הקפות', items: ['sefalim', 'aravot'] },
  shmini: { he: 'שמיני עצרת', line: 'פר אחד, איל אחד: פיס שקט', items: ['parim'] },
  pesachsheni: { he: 'פסח שני', line: 'מי שהיה בדרך רחוקה', items: ['pesach2'] },
  karoz: { he: 'א׳ באדר', line: 'משמיעין על השקלים', items: ['kupot'] },
  shulchani: { he: 'השולחנים יושבים', line: 'שולחנות השקלים', items: ['kupot'] },
  truma: { he: 'תרומת הלשכה', line: 'שלוש הקופות', items: ['kupot'] },
  hakhel: { he: 'הקהל', line: 'המלך קורא בספר', items: ['sefalim', 'hakhel'] },
});
export const YOM_KEYS = Object.freeze(Object.keys(DAYS));
const DAY = 864e5;
const T = (d) => (d instanceof Date ? d.getTime() : typeof d === 'number' ? d : Date.parse(d));
const I0 = (d) => dayInfo(new Date(T(d)));
const ADAR = (m) => m === 'Adar' || m === 'AdarII';
/** shmita years are Y % 7 === 0 (5782, 5789); hakhel is on Sukkot of the year after (5783, 5790) */
export const hakhelYear = (y) => ((y | 0) % 7) === 1;
/** the sukkot day 1..7 of the date (8 = Shmini Atzeret's day after), or 0 */
export function sukkotDay(date) {
  const I = I0(date), hd = I.hebrew;
  if (hd.month !== 'Tishrei') return 0;
  if (hd.day >= 15 && hd.day <= 21) return hd.day - 14;
  if (hd.day === 23) return 8;
  return 0;
}
/** which of the three the chol hamoed day adds (the bulls, the willows, the water-drawing), in turn; Hoshana Rabba = the willows */
export const SUKKOT3 = Object.freeze(['parim', 'aravot', 'shoeva']);
export const sukkotItem = (d) => (d >= 7 ? 'aravot' : SUKKOT3[(Math.max(2, d) - 2) % 3]);
/** the terumah's perek: 0 = 1 Nisan, 1 = before Atzeret, 2 = before the Chag (Shekalim 3:1) */
export function trumaPerek(date) {
  const hd = I0(date).hebrew;
  if (hd.month === 'Nisan' || hd.month === 'Adar' || hd.month === 'AdarII' || hd.month === 'Shevat') return 0;
  if (hd.month === 'Iyar' || hd.month === 'Sivan' || hd.month === 'Tammuz' || hd.month === 'Av') return 1;
  return 2;
}
/** the kind of the day: wave 8's own first, then wave 6's */
export function kindOf(date) {
  const I = I0(date), hd = I.hebrew, m = hd.month, d = hd.day, wd = I.weekday;
  if (m === 'Sivan' && (d === 5 || d === 7)) return 'shavuot';
  if (m === 'Elul' && d === 29) return 'rh';
  if (m === 'Elul' && d === 28) return 'truma';
  if (m === 'Tishrei') {
    if (d === 3) return 'rh';
    if (d === 9 || d === 11) return 'yk';
    if (d === 16 && hakhelYear(hd.year)) return 'hakhel';
    if (d === 21) return 'hoshana';
    if (d === 23) return 'shmini';
  }
  if ((m === 'Tevet' && d === 10) || (m === 'Tammuz' && d === 17)) return 'taanit';
  if (m === 'Iyar' && d === 14) return 'pesachsheni';
  if (m === 'Iyar' && d === 21) return 'truma';
  if (m === 'Nisan' && d === 1) return 'truma';
  if (ADAR(m) && d === 1) return 'karoz';
  if (ADAR(m) && (d === 15 || d === 25)) return 'shulchani';
  const k = kind162(date);
  if (k !== 'chol' && k !== 'erev') return k;
  // (the bikkurim: from after Shavuot to Sukkot, Monday and Thursday — Bikkurim 1:3, 1:6 [מח: the days])
  const bik = (m === 'Sivan' && d >= 8) || m === 'Tammuz' || m === 'Av' || m === 'Elul' || (m === 'Tishrei' && d <= 14);
  if (bik && (wd === 1 || wd === 4) && k === 'chol') return 'bikurim';
  return k;
}
/** the day's items: its own, a sukkot day's one of three in turn, and the Chanukah jug */
export function itemsOf(kind, date) {
  const it = (DAYS[kind] || DAYS.chol).items.slice();
  if (kind === 'sukkot') it.push(sukkotItem(date != null ? sukkotDay(date) || 2 + (Math.floor(T(date) / DAY) % 5) : 2));
  if (date != null && kind !== 'chanukah' && chanukahOn(date) && !it.includes('pach')) it.push('pach');
  return it;
}
/** what wave 8's minigames take from the day: the fast mode, the sukkot day, the shekel's mode and perek */
export function feedOf(kind, date) {
  const t = date != null ? date : Date.now(), I = I0(t);
  let day = sukkotDay(t);
  if (kind === 'hoshana') day = 7; else if (kind === 'shmini') day = 8; else if (kind === 'sukkot' && (!day || day > 7)) day = 2 + (Math.floor(T(t) / DAY) % 5); else if (kind === 'hakhel') day = 2;
  if (!day) day = 2;
  const mode = kind === 'karoz' ? 'karoz' : kind === 'shulchani' ? 'shulchani' : 'truma';
  return { yom: kind, mode, perek: trumaPerek(t), day, taanit: kind === 'taanit', hakhelYear: kind === 'hakhel' || hakhelYear(I.hebrew.year) };
}
/** the next appointment from the date (the first day within 60 whose kind differs and is not chol/erev/shabbat/bikurim) */
export function nextOf(date) {
  const t0 = T(date), k0 = kindOf(t0);
  for (let i = 1; i <= 60; i++) { const t = t0 + i * DAY, k = kindOf(t); if (!['chol', 'erev', 'shabbat', 'bikurim', k0].includes(k)) { const I = dayInfo(new Date(t + (dayInfo(new Date(t)).hebrew.day === 30 ? DAY : 0))); return { kind: k, days: i, he: k === 'rc' ? `ראש חודש ${I.hebrew.monthHe}` : DAYS[k].he }; } }
  return null;
}
const ITEM_HE = { parim: 'הפרים', aravot: 'הערבות', shoeva: 'שמחת בית השואבה' };
/** when the day played is not the Temple's own day (the yom tov is closed): the board says it plainly (rule 67 r1, ChatGPT) */
export function whenOf(date) {
  const hd = I0(date).hebrew, m = hd.month, d = hd.day;
  if (m === 'Sivan' && d === 5) return 'ערב שבועות: מחר במקדש — שתי הלחם';
  if (m === 'Sivan' && d === 7) return 'אסרו חג: אתמול במקדש — שתי הלחם';
  if (m === 'Elul' && d === 29) return 'ערב ראש השנה: מחר במקדש — התקיעות';
  if (m === 'Elul' && d === 28) return 'התרומה השלישית במקדש: בראש חודש תשרי, שהוא ראש השנה. משחקים אותה לפני החג';
  if (m === 'Tishrei' && d === 3) return 'אתמול במקדש — ראש השנה';
  if (m === 'Tishrei' && d === 9) return 'ערב יום הכיפורים: מחר במקדש';
  if (m === 'Tishrei' && d === 11) return 'אתמול במקדש — יום הכיפורים';
  if (m === 'Tishrei' && d === 23) return 'אתמול במקדש — שמיני עצרת';
  return '';
}
/** the board's two lines */
export function boardOf(date, kind) {
  const I = I0(date), k = kind || kindOf(date), D = DAYS[k] || DAYS.chol, n = nextOf(date);
  const extra = (k === 'sukkot' ? ` · ${ITEM_HE[sukkotItem(sukkotDay(date) || 2 + (Math.floor(T(date) / DAY) % 5))]}` : '') + (k !== 'chanukah' && chanukahOn(date) ? ' · חנוכה: הפך' : '');
  const w = whenOf(date);
  return { kind: k, big: `היום: ${D.he}. ${D.line}${extra}`, small: `${w ? w + ' · ' : ''}${I.hebrew.dayHe} ב${I.hebrew.monthHe}${n ? ` · עוד ${n.days === 1 ? 'יום אחד' : n.days + ' ימים'}: ${n.he}` : ''}`, chanukah: chanukahOn(date) };
}
