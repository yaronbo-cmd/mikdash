/* ── m147 גל 1 ── midrash/ranks.js — דרגות הכהונה 1–5 (spec §6, wave 1). Pure: the conditions, the passage test's draw, the rank-up.
 * Structure of Pokémon Legends: Arceus: when the condition holds, "הממונה קורא לך"; the child goes to the memune in לשכת הגזית
 * (מידות ה, ד), reports (sees the mastery), passes the passage test where the rank has one, and receives the rank in a ceremony.
 * WAVE 1: only groups 1, 2, 9, 10, 12 have content, so "בכל 12" reads "בכל הקבוצות שהתוכן שלהן פתוח ברמה הזאת" until the other
 * groups open (said on the screen, docs/makel/bniya-147-he.md); "ב-4" reads "ב-4, או בכל הפתוחות אם הן פחות".
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import * as D from './data.js';

export const RANKS = [
  null,
  { n: 1, he: 'כהן קטן', src: 'חולין כד, ב', opens: 'בית המדרש' },
  { n: 2, he: 'פרח כהונה', src: 'תמיד א, א', opens: '״אתגר מעורב״: חזרה על מה שטעית בו' },
  { n: 3, he: 'כהן', src: 'רמב״ם כלי המקדש ד, יט', opens: 'טקס הבדיקה בלשכת הגזית ולבישת לבנים (מידות ה, ד)', test: 1, garb: 'midrash-garb-lavan' },
  { n: 4, he: 'ראש בית אב', src: 'רמב״ם כלי המקדש ד, יא', opens: '״הרכבה עיוורת״ בצופה' },
  { n: 5, he: 'ראש משמר', src: 'רמב״ם כלי המקדש ד, ג', opens: 'בודק המומים, רמה 3' },
];
export const NOTE = 'דרגות ידע במשחק. התארים מהמקורות; במקדש ניתנו לפי ייחוס ומינוי, לא לפי מבחן.';

const goodAt = (m, l) => D.WAVE.filter((g) => D.isGood(m, g, l));
const openAt = (l) => D.WAVE.filter((g) => D.levelInfo(g, l).open);
/** the condition of rank n → { ok, have, need, text } (text = the condition in plain words, for the progress bar) */
export function cond(m, n) {
  if (n === 1) { const ok = (m.log || []).length > 0; return { ok, have: ok ? 1 : 0, need: 1, text: 'סיבוב ראשון בבית המדרש' }; }
  if (n === 2) { const have = goodAt(m, 1).length; return { ok: have >= 2, have, need: 2, text: 'רמה 1 ״בקיא״ בשתי קבוצות' }; }
  if (n === 3) { const all = openAt(1), have = goodAt(m, 1).length; return { ok: have >= all.length && all.length > 0, have, need: all.length, text: `רמה 1 ״בקיא״ בכל ${all.length} הקבוצות הפתוחות, ומבחן מעבר` }; }
  if (n === 4) { const need = Math.min(4, openAt(2).length), have = goodAt(m, 2).length; return { ok: need > 0 && have >= need, have, need, text: `רמה 2 ״בקיא״ ב-${need} קבוצות` }; }
  if (n === 5) { const all = openAt(2), have = goodAt(m, 2).length; return { ok: all.length > 0 && have >= all.length, have, need: all.length, text: `רמה 2 ״בקיא״ בכל ${all.length} הקבוצות הפתוחות` }; }
  return { ok: false, have: 0, need: 1, text: 'בגל הבא' };
}
/** the memune calls when the next rank's condition holds (and, for a rank with a test, the test is not blocked until tomorrow) */
export function calling(m) {
  const n = (m.rank | 0) + 1;
  if (!RANKS[n]) return null;
  const c = cond(m, n);
  if (!c.ok) return null;
  const blocked = RANKS[n].test && m.tests && m.tests['rank' + n] && m.tests['rank' + n].failDay === m.days;
  return { n, blocked: !!blocked };
}
/** spec §6 the passage test: 12 items in all, spread as evenly as possible over the condition's groups (at least one each), from
 *  the condition's level, in as many different games as the level has (wave 1: the level-1 games), no hints; pass = 10 of 12 */
export function testDraw(m, n, rnd = Math.random) {
  const l = n <= 3 ? 1 : 2;
  const groups = openAt(l);
  const per = Object.fromEntries(groups.map((g) => [g, 0]));
  for (let k = 0; k < 12; k++) per[groups[k % groups.length]]++;
  const out = [];
  for (const g of groups) {
    const pool = [];
    for (const game of D.levelInfo(g, l).games) for (const u of D.unitsOf(game, g, l)) pool.push({ game, u });
    for (let i = pool.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
    out.push(...pool.slice(0, per[g]).map((x) => ({ ...x, g, l })));
  }
  return out;
}
export const PASS = 10;
/** after the test: pass → the rank rises; fail → only the test waits for the next play-day */
export function testDone(m, n, right) {
  m.tests = m.tests || {};
  const t = m.tests['rank' + n] || (m.tests['rank' + n] = { tries: 0 });
  t.tries++;
  if (right >= PASS) { t.passed = m.days; return true; }
  t.failDay = m.days; return false;
}
/** raise the rank (only one step, only when its condition holds) → the new rank or 0 */
export function rise(m, n) {
  if (n !== (m.rank | 0) + 1 || !RANKS[n] || !cond(m, n).ok) return 0;
  if (RANKS[n].test && !(m.tests && m.tests['rank' + n] && m.tests['rank' + n].passed != null)) return 0;
  m.rank = n; return n;
}
/** the badges "ממונה על…" (§6): a group whose four levels are all "שולט" */
export const memune = (m) => D.WAVE.filter((g) => [1, 2, 3, 4].every((l) => M.level(m, g, l).st === 'shalet'));
