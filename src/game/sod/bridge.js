/* ── s173 (build 173) ── sod/bridge.js — the secret ↔ the game's own systems (spec v1.3.1 §14.2–14.4, §15.1).
 * The secret runs on its own page (main.js boots it alone, as build 170's sea), with no purse: what it earns is kept in its save as
 * `owed` (owe()), and the game pays it into the ONE purse the next time the base is up (syncSod, called by the midrash mount and the
 * hall); the titles, the emblem, the gold seal and the card are derived from the save's flags and handed in once (st.granted).
 * The world's side: woodOf(G) reads stage 5's save (G.h130.done: wood1 = the chamber built → parts 1–3; wood3 = station 2 at level ג →
 * "המתליע בלילה"). ── /s173 ── */
import { loadSod, storeSod, ledgerSums } from './save.js';

/** points earned in the secret, paid later by the game (once per event: the callers keep their own once-flags) */
let SEQN = 0;
export function owe(st, n, why = '') {
  n = Math.max(0, n | 0); if (!n) return 0;
  const id = `${why || 'x'}-${Date.now().toString(36)}-${(SEQN++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  (st.ledger || (st.ledger = {}))[id] = [why, n]; st.paid = st.paid || [];
  ledgerSums(st);
  (st.owedLog || (st.owedLog = [])).push([why, n]); if (st.owedLog.length > 40) st.owedLog.shift();
  return n;
}
/** what the flags have earned (§14.4) */
export function itemsOf(st) {
  const out = [];
  if (st.bowed) out.push('sod-title-yodea');
  if (st.wayPaid || st.arcDone) out.push('sod-title-kav');
  if ((st.ch81 | 0) >= 4 || st.ch81Paid) out.push('sod-title-panas', 'sod-card-gate');
  if (st.nightDone) out.push('sod-emblem-shomer');
  if (st.arcDone && !(st.whispers | 0)) out.push('sod-seal-gold');   // (§12: parts 1–5 solved with no whisper opened)
  return out;
}
/** stage 5's side of the opening table (§14.2) */
export function woodOf(G) { const d = (G && G.h130 && Array.isArray(G.h130.done)) ? G.h130.done : []; return { built: d.includes('wood1'), lv3: d.includes('wood3') }; }
/** pay what is owed and hand in what is earned → { paid, granted: [...] } */
export function syncSod(G, { addPoints = null, grant = null, persist = null } = {}) {
  const st = loadSod(G);
  let paid = 0; const granted = [];
  // (paid once, by id: the ids are marked in the game's save object BEFORE the purse call, and the purse call's own save writes both
  //  together; if the call throws, the marks are taken back. The local copy is written after; a crash between is healed by the merge)
  const due = Object.keys(st.ledger || {}).filter((id) => !(st.paid || []).includes(id));
  const sum = due.reduce((a, id) => a + ((st.ledger[id][1]) | 0), 0);
  if (sum > 0 && addPoints) {
    const before = (st.paid || []).slice();
    st.paid = [...before, ...due]; ledgerSums(st); if (G) G.sod = st;
    try { addPoints(sum, 'sod'); paid = sum; } catch (e) { st.paid = before; ledgerSums(st); }
  }
  st.granted = Array.isArray(st.granted) ? st.granted : [];
  if (grant) for (const id of itemsOf(st)) if (!st.granted.includes(id)) { try { if (grant(id) !== false) { st.granted.push(id); granted.push(id); } } catch (e) { /* */ } }
  if (paid || granted.length) { storeSod(st, G); try { persist && persist(); } catch (e) { /* */ } }
  return { paid, granted };
}
