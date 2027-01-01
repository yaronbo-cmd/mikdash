/* ── s0v2 (23.12) ── s0v2/on.js — the switch of the rebuilt stage 0 (no imports: plan0.js is pure). ?s0new=0 or ?slice1=0 = build 174's
 * four documents. ── /s0v2 ── */
export const s0v2On = () => { try { const q = new URLSearchParams(location.search); return q.get('slice1') !== '0' && q.get('s0new') !== '0'; } catch (e) { return true; } };
