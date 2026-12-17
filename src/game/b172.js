/* ── build 172 ── b172.js — the forks inside a Phase B shift (ירון 16.12.2026 17:45 UTC "מאשר, לעדכן אפיון ולבנות"; spec
 * docs/specs/shlav-b-he.md v4.5.1 §1.1א, §13.2א). One switch for every change of build 172: ?b172=0 (or #b172=0) plays build 168's
 * shift (no forks). The test pages: #tzomet172=ptiha | ketoret (a fresh game at the fork; &role172=<role> picks the role:
 * madshen makriv machtah ketoret memune). Pure. */
export function b172On(src) {
  try {
    const s = src != null ? String(src) : String(globalThis.__QS56 || (globalThis.location && location.search) || '') + String(globalThis.__QH56 || (globalThis.location && location.hash) || '');
    return !/[?&#]b172=0\b/.test(s);
  } catch (e) { return true; }
}
export function b172Page(src) {
  const s = String(src || '');
  const f = /[?&#]tzomet172=(ptiha|ketoret)\b/.exec(s);
  if (!f) return null;
  const r = /[?&#]role172=(madshen|makriv|machtah|ketoret|memune|shomer)\b/.exec(s);
  return { fork: f[1], role: r ? r[1] : null };
}
