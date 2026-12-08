/* ── build 162 ── h162/cal162.js — the real Hebrew calendar of Jerusalem → THE DAY of the shift (docs/specs/shlav-b-he.md v4.4 §2, §5;
 * wave 6 detail docs/brainstorm/shlav-b-gal-6/ 01 §א + 04 + 07 condition 3). Pure: every function takes the date; nothing reads the clock.
 *  · ONE big change a day, shown in one line on the board in בית המוקד ("היום: ערב שבת. שש תקיעות"), with the shift's state and the
 *    next appointment computed from the date (never a fixed "in 12 days").
 *  · THE CLOSED HOURS are not decided here (they belong to the separate closing spec, thread chagim-chutz): the tools approved the
 *    proposal "Friday ends with the six blasts; motzash and Sunday = the Shabbat that was in the Temple"; until ירון decides, the day
 *    kind is ONE parameter (`yom`), so the closing rule plugs in at one place.
 *  · A day adds ONE station or ONE public card to the shift (build condition 1); Shabbat's own shift has its three (the bread, the musaf,
 *    the division); on RC (whose public card replaces the private one) the jug of Chanukah or a Friday's blasts ride along. Nothing is lost by a day missed: no streak, no reward for
 *    coming in, Shabbat comes every week. */
import { dayInfo } from '../../calendar.js';

/** the day kinds: what each adds to the shift (in order, after the role's stations and the card) and its board line */
export const DAYS = Object.freeze({
  chol: { he: 'יום חול', line: 'משמרת רגילה', items: [] },
  erev: { he: 'ערב שבת', line: 'שש תקיעות', items: ['tekiot'] },
  shabbat: { he: 'השבת שהייתה במקדש', line: 'לחם הפנים, המוסף וחילוף המשמרות', items: ['panim', 'musafs', 'chaluka'] },
  rc: { he: 'ראש חודש', line: 'המוסף הגדול', items: ['musafrc'], req: 'masuot' },
  erevpesach: { he: 'ערב פסח', line: 'שלוש כתות', items: ['kitot'] },
  omer: { he: 'ליל ט"ז בניסן', line: 'קצירת העומר', items: ['omer'] },
  cholpesach: { he: 'חול המועד פסח', line: 'עולי הרגל: ראייה, חגיגה ושמחה', items: ['regel'], req: 'regluach' },
  sukkot: { he: 'חול המועד סוכות', line: 'ניסוך המים: שני הספלים', items: ['sefalim', 'regel'], req: 'regluach' },
  chanukah: { he: 'חנוכה', line: 'הפך', items: ['pach'] },
});
export const YOM_KEYS = Object.freeze(Object.keys(DAYS));
const DAY = 864e5;
const T = (d) => (d instanceof Date ? d.getTime() : typeof d === 'number' ? d : Date.parse(d));
/** the kind of the day of the date (Jerusalem's civil day; the Temple's calendar = Jerusalem's, one day of yom tov) */
export function kindOf(date) {
  const I = dayInfo(new Date(T(date))), h = I.holiday && I.holiday.id, hd = I.hebrew;
  if (h === 'erev-pesach') return 'erevpesach';
  if (hd.month === 'Nisan' && hd.day === 16) return 'omer';                         // (Menachot 10:3: reaped on the night after the first yom tov)
  if (h === 'sukkot' && I.holiday.day >= 2 && I.holiday.day <= 7) return 'sukkot';  // (the water libation all seven days; day 1 is yom tov)
  if (h === 'pesach' && I.holiday.day >= 3 && I.holiday.day <= 6) return 'cholpesach';
  if (I.weekday === 6 || I.weekday === 0) return 'shabbat';                          // (Shabbat itself, and motzash/Sunday: the Shabbat that was)
  if (I.isRoshChodesh) return 'rc';
  if (I.weekday === 5) return 'erev';                                                // (a Friday ends with the six blasts, Chanukah or not)
  if (h === 'chanukah') return 'chanukah';
  return 'chol';
}
/** the Chanukah jug rides along with the day's own change during the eight days (condition 15) */
export const chanukahOn = (date) => { const I = dayInfo(new Date(T(date))); return !!(I.holiday && I.holiday.id === 'chanukah'); };
/** the day's items for the shift (condition 1: the regular shift grows by at most one station or ONE public card). RC's great musaf
 *  replaces the private card, so on RC the day may add one more: the blasts on a Friday, else the jug in Chanukah. Shabbat (three,
 *  instead of the card) and a plain Friday take nothing more — the altar grows by shifts played, so a day without the jug loses nothing. */
export function itemsOf(kind, date) {
  const it = (DAYS[kind] || DAYS.chol).items.slice();
  if (kind === 'rc' && date != null) { const I = dayInfo(new Date(T(date))); if (I.weekday === 5) it.push('tekiot'); else if (chanukahOn(date)) it.push('pach'); }
  return it;
}
/** the next appointment from the date: the first day within 60 whose kind differs and is not chol/erev */
export function nextOf(date) {
  const t0 = T(date), k0 = kindOf(t0);
  for (let i = 1; i <= 60; i++) { const t = t0 + i * DAY, k = kindOf(t); if (k !== 'chol' && k !== 'erev' && k !== 'shabbat' && k !== k0) { const I = dayInfo(new Date(t + (dayInfo(new Date(t)).hebrew.day === 30 ? DAY : 0))); return { kind: k, days: i, he: k === 'rc' ? `ראש חודש ${I.hebrew.monthHe}` : DAYS[k].he }; } }
  return null;
}
/** the board's two lines: "היום: …" and, small, the Hebrew date and the next appointment */
export function boardOf(date, kind) {
  const I = dayInfo(new Date(T(date))), k = kind || kindOf(date), D = DAYS[k] || DAYS.chol, n = nextOf(date);
  const it = itemsOf(k, date), extra = k !== 'chanukah' && it.includes('pach') ? ' · חנוכה: הפך' : k === 'rc' && it.includes('tekiot') ? ' · ושש תקיעות' : '';
  return { kind: k, big: `היום: ${D.he}. ${D.line}${extra}`, small: `${I.hebrew.dayHe} ב${I.hebrew.monthHe}${n ? ` · עוד ${n.days === 1 ? 'יום אחד' : n.days + ' ימים'}: ${n.he}` : ''}`, chanukah: chanukahOn(date) };
}
/** Shabbat's song: the musaf's part of Ha'azinu this week (Rosh Hashana 31a: הזי"ו ל"ך, one part a Shabbat, in turn) */
export const HAAZINU = Object.freeze(['ה', 'ז', 'י', 'ו', 'ל', 'ך']);
export const PEREK_NAME = Object.freeze(['הַאֲזִינוּ', 'זְכֹר יְמוֹת עוֹלָם', 'יַרְכִּבֵהוּ', 'וַיַּרְא', 'לוּ חָכְמוּ', 'כִּי אַשִּׁיק']);
export const perekOf = (date) => Math.floor(T(date) / (7 * DAY)) % 6;
