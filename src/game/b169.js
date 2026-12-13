/* ── build 169 ── b169.js — "כמה משחקונים פתוחים לבחירה בכל שלב" (ירון 13.12.2026, the open-world spec
 * docs/specs/olam-patuach-ramot-he.md v3 §4: "בשלב פתוח השחקן יוכל לשחק באיזה משחק שירצה תחילה, אלא אם כן זה לא הגיוני
 * הנדסית/תכנונית"). One switch for every change of build 169: ?b169=0 (or #b169=0) plays build 166's openings. Pure. */
export function b169On(src) {
  try {
    const s = src != null ? String(src) : String(globalThis.__QS56 || (globalThis.location && location.search) || '') + String(globalThis.__QH56 || (globalThis.location && location.hash) || '');
    return !/[?&#]b169=0\b/.test(s);
  } catch (e) { return true; }
}
/** stage 1: how many split blocks may wait at the quarry, and how many hauled stones a region's heap may hold, before the work that
 *  makes them waits (the spec's heap keeps up to 5 long stones: docs/specs/shlav-01-he.md §5 "המלאי") */
export const B169_QUARRY = 5;
export const B169_HEAP = 5;
