/* ── build 164 ── h164/plan164.js — Phase B wave 8 (the last) = the year's remaining festivals, the shekel year, hakhel and the closing
 * flight (docs/specs/shlav-b-he.md v4.4 §5.3–5.4, §13.1 item 8; the wave's detail docs/brainstorm/shlav-b-gal-8/ — nusach 1 (01) +
 * nusach 2 (04) + round 3 (06), the later wins; tools 9.0–9.6, both "מוכן לקוד: כן"; build conditions 07). Pure. Wave 6's plan
 * (h162/plan162.js) stays as it was; this one is its superset with its own save (G.h164) and wave 8's day kinds (cal164.js).
 *  · A day adds ONE station or ONE public card (condition 1); the regular shift does not grow.
 *  · Every festival only in its real time (Jerusalem's calendar); `#yom164=<kind>` forces any day, hakhel included.
 *  · No reward for coming in, no streak, nothing lost by a missed day. */
import { TITLES as T162, ICONS as I162, REQ as REQ162, FEATS as F162, YOMI as Y162, YREQ as YR162, KINDS as K162 } from '../h162/plan162.js';

export const YOMI8 = Object.freeze(['shtei', 'bikurim', 'tekiotrh', 'yk', 'aravot', 'shoeva', 'parim', 'pesach2', 'kupot', 'hakhel']);
export const YOMI = Object.freeze([...Y162, ...YOMI8]);
export const YREQ = YR162;
export const KINDS = Object.freeze([...K162, ...YOMI8]);
export const TITLES = Object.freeze({
  ...T162,
  shtei: 'שבועות: שתי הלחם', bikurim: 'הביכורים', tekiotrh: 'ראש השנה: התקיעות', yk: 'יום הכיפורים: הייתי שם', aravot: 'סוכות: הערבות',
  shoeva: 'שמחת בית השואבה', parim: 'הפרים ושמיני עצרת', pesach2: 'פסח שני', kupot: 'שנת השקל: שלוש הקופות', hakhel: 'הקהל',
});
export const ICONS = Object.freeze({ ...I162, shtei: '🥖', bikurim: '🧺', tekiotrh: '📯', yk: '🤍', aravot: '🌿', shoeva: '🔥', parim: '🐂', pesach2: '🐑', kupot: '🪙', hakhel: '📜' });
export const REQ = REQ162;
export const FEATS = Object.freeze({ ...F162, shtei: 'שתיים שוות', bikurim: 'כפי שיצא', tekiotrh: 'השופר לבדו', yk: 'הייתי שם', aravot: 'יופי לך מזבח', shoeva: 'שמונה אבוקות', parim: 'חוזרין חלילה', pesach2: 'מן הדרך הרחוקה', kupot: 'מכל אחת ואחת', hakhel: 'הקהל את העם' });
