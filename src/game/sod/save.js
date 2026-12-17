/* ── s173 (build 173) ── sod/save.js — the secret's ONE save (spec §15.1: the key `sod` in the player's save, no server).
 * The player's save (base141's game state, ulam/base.js saveObj) holds st under `sod`; the light page and a game without a base keep
 * the same object in localStorage 'mikdash.sod.v1'.
 * Rule 67 stage 3 (ChatGPT's blocker): the two copies are never "the newest wins". They are MERGED field by field so no copy can
 * erase what the other earned (flags OR, progress max, bests max per slot, lists union), every write merges with what is stored
 * first (an old tab can't overwrite a newer one), and a running `seq` counts writes. Points owed are a ledger of entries with ids;
 * an entry is paid once, by id, in the same write as the purse (see bridge.js). ── /s173 ── */
import { freshSod } from './model.js';
import { saveKey } from '../savekey.js';   // (kept apart per version page, as the game's own saves)
export const SAVE_KEY = 'mikdash.sod.v1';
function local() { try { const o = JSON.parse(localStorage.getItem(saveKey(SAVE_KEY)) || 'null'); return o && o.sod ? o.sod : null; } catch (e) { return null; } }

/** fields that take the higher copy's value as is (no order between them) */
const BY_SEQ = new Set(['owedLog', 'hall']);
/** owed = the ledger's entries not yet paid; earned = all entries */
export function ledgerSums(st) {
  const L = st.ledger || {}, paid = new Set(st.paid || []);
  let owed = 0, earned = 0;
  for (const id of Object.keys(L)) { const n = (L[id] && L[id][1]) | 0; earned += n; if (!paid.has(id)) owed += n; }
  st.owed = owed; st.earned = earned; return st;
}
/** a, b → one save that keeps everything either earned (pure; neither is changed) */
export function mergeSod(a, b) {
  if (!a) return b ? ledgerSums({ ...freshSod(), ...b }) : ledgerSums(freshSod());
  if (!b) return ledgerSums({ ...freshSod(), ...a });
  const hi = (a.seq | 0) >= (b.seq | 0) ? a : b, lo = hi === a ? b : a;
  const out = { ...freshSod(), ...lo, ...hi };
  for (const k of Object.keys(out)) {
    if (BY_SEQ.has(k) || k === 'seq' || k === 'ledger' || k === 'paid' || k === 'granted' || k === 'owed' || k === 'earned') continue;
    const x = a[k], y = b[k];
    if (x === undefined || y === undefined) continue;
    if (typeof x === 'boolean' || typeof y === 'boolean') out[k] = !!x || !!y;
    else if (typeof x === 'number' && typeof y === 'number') out[k] = Math.max(x, y);
    else if (Array.isArray(x) && Array.isArray(y)) {
      const n = Math.max(x.length, y.length); out[k] = [];
      for (let i = 0; i < n; i++) { const p = x[i], q = y[i]; out[k][i] = typeof p === 'boolean' || typeof q === 'boolean' ? !!p || !!q : (typeof p === 'number' || typeof q === 'number') ? Math.max(+p || 0, +q || 0) : (q !== undefined ? q : p); }
    }
  }
  if (hi.hall && lo.hall) out.hall = { ...lo.hall, ...hi.hall, open: Math.max(lo.hall.open | 0, hi.hall.open | 0) };
  out.ledger = { ...(lo.ledger || {}), ...(hi.ledger || {}) };
  out.paid = [...new Set([...(a.paid || []), ...(b.paid || [])])];
  out.granted = [...new Set([...(a.granted || []), ...(b.granted || [])])];
  out.seq = Math.max(a.seq | 0, b.seq | 0);
  return ledgerSums(out);
}
/** a save from before the ledger: its plain `owed` becomes one entry (paid once like any other) */
function upgrade(s) {
  if (!s || s.ledger) return s;
  const o = { ...s, ledger: {}, paid: [] };
  if ((s.owed | 0) > 0) o.ledger['old-' + (s.seq | 0)] = ['old', s.owed | 0];
  return o;
}
/** the save as one object: both copies merged (missing fields filled from freshSod) */
export function loadSod(game = null) {
  const st = mergeSod(upgrade(game && game.sod ? game.sod : null), upgrade(local()));
  if (game) game.sod = st;
  return st;
}
/** write it back (both places), merging with what is stored first; st itself becomes the merged save (callers keep their object) */
export function storeSod(st, game = null) {
  const m = mergeSod(mergeSod(upgrade(local()), upgrade(game && game.sod && game.sod !== st ? game.sod : null)), upgrade(st));
  m.seq = (m.seq | 0) + 1;
  for (const k of Object.keys(st)) if (!(k in m)) delete st[k];
  Object.assign(st, m);
  if (game) { game.sod = st; game.sodAt = Date.now(); }
  try { localStorage.setItem(saveKey(SAVE_KEY), JSON.stringify({ v: 2, sod: st, at: Date.now() })); } catch (e) { /* private mode */ }
}
/** "היכן הארון?" opens when part 3 is solved (§14.2, no tie to the western passage) */
export const aronOpen = (st) => !!(st && st.bowed);
/** the game's own save read from storage (for the secret's page, which runs without the game): stage 5's progress only */
export function gameSaveRaw() { try { return JSON.parse(localStorage.getItem(saveKey('bh_beta2')) || 'null'); } catch (e) { return null; } }
