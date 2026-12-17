/* ── s173 (build 173) ── sod/save.js — the secret's ONE save (spec §15.1: the key `sod` in the player's save, no server).
 * The player's save (base141's game state, ulam/base.js saveObj) holds st under `sod`; the light page and a game without a base keep
 * the same object in localStorage 'mikdash.sod.v1'. Both are written on every change, and the read takes the one written last, so the
 * light page and the game never lose a flag between them. ── /s173 ── */
import { freshSod } from './model.js';
import { saveKey } from '../savekey.js';   // (kept apart per version page, as the game's own saves)
export const SAVE_KEY = 'mikdash.sod.v1';
function local() { try { const o = JSON.parse(localStorage.getItem(saveKey(SAVE_KEY)) || 'null'); return o && o.sod ? o : null; } catch (e) { return null; } }
/** the save as one object (missing fields filled from freshSod) */
export function loadSod(game = null) {
  const L = local(), G = game && game.sod ? { sod: game.sod, at: game.sodAt || 0 } : null;
  const pick = G && (!L || (G.at || 0) >= (L.at || 0)) ? G.sod : L ? L.sod : null;
  const st = { ...freshSod(), ...(pick || {}) };
  if (game) game.sod = st;
  return st;
}
/** write it back (both places) */
export function storeSod(st, game = null) {
  const at = Date.now();
  if (game) { game.sod = st; game.sodAt = at; }
  try { localStorage.setItem(saveKey(SAVE_KEY), JSON.stringify({ v: 1, sod: st, at })); } catch (e) { /* private mode */ }
}
/** "היכן הארון?" opens when part 3 is solved (§14.2, no tie to the western passage) */
export const aronOpen = (st) => !!(st && st.bowed);
/** the game's own save read from storage (for the secret's page, which runs without the game): stage 5's progress only */
export function gameSaveRaw() { try { return JSON.parse(localStorage.getItem(saveKey('bh_beta2')) || 'null'); } catch (e) { return null; } }
