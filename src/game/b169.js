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
 *  makes them waits (3, not the spec's 5 long stones in a heap: rule 67, Gemini 13.12 — a stock of 5 loosens the chain's pace; 3 keeps the split, the haul and the wall close together) */
export const B169_QUARRY = 3;
export const B169_HEAP = 3;
