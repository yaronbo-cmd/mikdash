/* ── gader (30.12.2026) ── h145/gader-on.js — the switch of the NEW FENCE of stage 3 (ירון 29.12: "אם בונים גדר אז ככה לא בונים גדר. בוא נחשוב
 * בשלבים איך בונים גדר"; he said yes to all seven steps; 30.12: not all in one go, another work between them, and back to where the fence stopped).
 * ?gader=0 (or #gader=0) = the old work (act-gvul.js's beams aimed by eye). Pure: no THREE, no DOM. */
export const GADER = (() => { try { return !/[?&#]gader=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
