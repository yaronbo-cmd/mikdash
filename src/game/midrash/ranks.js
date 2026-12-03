/* ── m147 גל 1–2 ── midrash/ranks.js — דרגות הכהונה 1–8 (spec §6; wave 1: 1–5, wave 2: 6–8). Pure: the conditions, the passage test's draw, the rank-up.
 * Structure of Pokémon Legends: Arceus: when the condition holds, "הממונה קורא לך"; the child goes to the memune in לשכת הגזית
 * (מידות ה, ד), reports (sees the mastery), passes the passage test where the rank has one, and receives the rank in a ceremony.
 * WAVE 1 (after review round 1): the conditions stay the spec's ("בכל 12" = 12). Only 5 groups are open, so ranks 3–5 wait for the
 * next waves and the progress bar says so; the rank-3 passage test can be passed early and is kept (cond().prep).
 * ──────────────────────────────────────────────────────────────────────────── */
import * as M from './model.js';
import * as D from './data.js';

export const RANKS = [
  null,
  { n: 1, he: 'כהן קטן', src: 'חולין כד, ב', opens: 'התואר הראשון ואות באוסף' },
  { n: 2, he: 'פרח כהונה', src: 'תמיד א, א', opens: '״אתגר מעורב״: חזרה על מה שטעית בו' },
  { n: 3, he: 'כהן', src: 'רמב״ם כלי המקדש ד, יט', opens: 'טקס הבדיקה בלשכת הגזית ולבישת לבנים (מידות ה, ד)', test: 1, garb: 'midrash-garb-lavan' },
  { n: 4, he: 'ראש בית אב', src: 'רמב״ם כלי המקדש ד, יא', opens: '״הרכבה עיוורת״ בצופה' },
  { n: 5, he: 'ראש משמר', src: 'רמב״ם כלי המקדש ד, ג', opens: 'בודק המומים, רמות 3–4' },
  // wave 2 (spec §6): ranks 6–8; the combined tests they ask for open by content at any rank (§7), so a child can pass them early
  { n: 6, he: 'גזבר', src: 'משנה שקלים ה, ב', opens: 'מבחנים משולבים ברמה 3 (זירות עם פרטי מידות ומספרים)', combo: 'combo-korban' },
  { n: 7, he: 'אמרכל', src: 'משנה שקלים ה, ב', opens: '״מפתחות״: ערכים מתקדמים', combo: 'combo-makom' },
  { n: 8, he: 'קתיקול', src: 'רמב״ם כלי המקדש ד, יז', opens: '״איפה אני״ (מפת העזרה, רמה 4)' },
];
export const NOTE = 'דרגות ידע במשחק. התארים מהמקורות; במקדש ניתנו לפי ייחוס ומינוי, לא לפי מבחן.';

const goodAt = (m, l) => D.WAVE.filter((g) => D.isGood(m, g, l));
const fullAt = (m, l) => D.WAVE.filter((g) => M.isFull(M.level(m, g, l)));
const openAt = (l) => D.WAVE.filter((g) => D.levelInfo(g, l).open);
/** the condition of rank n → { ok, have, need, text, prep? } (text = the condition in plain words, for the progress bar).
 *  Round-1 review (ChatGPT): no permanent rank on part of the content. The conditions are the spec's own: "בכל 12" = all 12 groups,
 *  "ב-4" = four groups, in full mastery (two games). Wave 1 opens 5 groups, so ranks 3–5 cannot be reached yet and the bar says
 *  why. Rank 2 (opens only the review challenge) counts "בקיא" in one game too, and says so.
 *  prep: rank 3 — when every group OPEN now is "בקיא" at level 1, the memune already gives the passage test; it is recorded and the
 *  rank comes by itself when the 12 groups are full (no second test). */
export function cond(m, n) {
  if (n === 1) { const ok = (m.log || []).length > 0; return { ok, have: ok ? 1 : 0, need: 1, text: 'סיבוב ראשון בבית המדרש' }; }
  if (n === 2) { const have = goodAt(m, 1).length; return { ok: have >= 2, have, need: 2, text: 'רמה 1 ״בקיא״ בשתי קבוצות (גם ״בקיא במשחק אחד״ נחשב)' }; }
  const wait = (k) => (k < 12 ? ` · ${12 - k} קבוצות עוד לא נפתחו, הן מגיעות בגלים הבאים` : '');
  if (n === 3) {
    const all = openAt(1), have = fullAt(m, 1).length, good = goodAt(m, 1).length;
    const prep = all.length > 0 && good >= all.length;
    return { ok: have >= 12, have, need: 12, prep, part: good, text: `רמה 1 ״בקיא״ מלא (בשני משחקים) בכל 12 הקבוצות, ומבחן מעבר${wait(all.length)}` };
  }
  if (n === 4) { const o = openAt(2).length, have = fullAt(m, 2).length; return { ok: have >= 4, have, need: 4, text: `רמה 2 ״בקיא״ מלא בארבע קבוצות${o < 4 ? ` · עכשיו פתוחות ${o}, הרביעית מגיעה בגל הבא` : ''}` }; }
  if (n === 5) { const o = openAt(2).length, have = fullAt(m, 2).length; return { ok: have >= 12, have, need: 12, text: `רמה 2 ״בקיא״ מלא בכל 12 הקבוצות${wait(o)}` }; }
  // the full test only: an early PRACTICE pass (pPassed, review round 1) never counts for a rank
  const combo = (id) => !!(m.tests && m.tests[id] && m.tests[id].passed != null);
  const practiced = (id) => !!(m.tests && m.tests[id] && m.tests[id].pPassed != null);
  const he = (id) => (D.COMBOS.find((t) => t.id === id) || {}).he;
  if (n === 6 || n === 7) {
    const need = n === 6 ? 3 : 6, have = fullAt(m, 3).length, id = RANKS[n].combo, done = combo(id);
    return { ok: have >= need && done, have: Math.min(have, need) + (done ? 1 : 0), need: need + 1, text: `רמה 3 ״בקיא״ מלא ב-${need} קבוצות (${Math.min(have, need)}/${need}) ומבחן משולב ״${he(id)}״ (${done ? 'עבר ✓' : practiced(id) ? 'עבר רק בתרגול המוקדם, לא נספר' : 'עוד לא'})` };
  }
  if (n === 8) { const o = openAt(3).length, have = D.WAVE.filter((g) => M.level(m, g, 3).st === 'shalet').length; return { ok: have >= 12, have, need: 12, text: `רמה 3 ״שולט״ בכל 12 הקבוצות${wait(o)}` }; }
  return { ok: false, have: 0, need: 1, text: 'בגל הבא' };
}
const passed = (m, n) => !!(m.tests && m.tests['rank' + n] && m.tests['rank' + n].passed != null);
/** the memune calls when the next rank's condition holds, or (rank 3) for the early passage test; blocked = failed today */
export function calling(m) {
  const n = (m.rank | 0) + 1;
  if (!RANKS[n]) return null;
  const c = cond(m, n);
  const prep = !c.ok && c.prep && RANKS[n].test && !passed(m, n);
  if (!c.ok && !prep) return null;
  const blocked = RANKS[n].test && !passed(m, n) && m.tests && m.tests['rank' + n] && m.tests['rank' + n].failDay === m.days;
  return { n, blocked: !!blocked, prep: !!prep };
}
/** spec §6 the passage test: 12 items in all, spread as evenly as possible over the condition's groups (at least one each), from
 *  the condition's level, in as many different games as the level has (wave 1: the level-1 games), no hints; pass = 10 of 12 */
export function testDraw(m, n, rnd = Math.random) {
  const l = n <= 3 ? 1 : 2;
  const groups = openAt(l);  // wave 1: the groups open now (the test is given early, see cond.prep)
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
  if (RANKS[n].test && !passed(m, n)) return 0;
  m.rank = n; return n;
}
/** the badges "ממונה על…" (§6): a group whose four levels are all "שולט" */
export const memune = (m) => D.WAVE.filter((g) => [1, 2, 3, 4].every((l) => M.level(m, g, l).st === 'shalet'));
