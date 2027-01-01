/* ── tzevet-4 ── olam/tnu-zman.js — the hour of every Phase B station. The packs held the dark night ('nightd', once made for the
   two-thumbs acts of an older game) over the whole shift, so the blood, the limbs, the cards of the offerings were played in the dark and
   nobody saw his own hands. Now: what the sources put before dawn stays night, but the moonlit one ('night'), where men are seen; the
   daily service is in the morning light; an offering card at noon; between the evenings at dusk.
   ?zman=0 = as before. */
export const ZMAN = !(() => { try { return /[?&#]zman=0\b/.test(location.search + location.hash); } catch (e) { return false; } })();
/* before the dawn (Tamid 1:1–2:5, 3:1); the locking and the festival nights */
const NIGHT = new Set(['siyur', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'payis', 'neilah', 'omer', 'masuot', 'shoeva', 'maftechot']);
/* the morning's work, from "ברקאי" to the libation (Tamid 3:2–7:3) */
const DAWN = new Set(['barkai', 'tlaim', 'kelim', 'evarim', 'chavitin', 'dam', 'nituach', 'haalaa', 'nisuch', 'shaar', 'knafayim', 'mafteach', 'zahav', 'nerot', 'machta', 'magrefa',
  'gazit', 'chelki', 'tzvira', 'haktara', 'birkat', 'malbish']);
const DUSK = new Set(['menorah', 'tekiot', 'kitot']);
let M = null, HOLD = null;
/** an act that opens in another hour than its station's (barkai: still dark); null = the station's own again */
export const zmanHold = (h) => { const was = HOLD; HOLD = ZMAN ? h : null; globalThis.__ZHOLD = HOLD; if (HOLD) try { globalThis.__SETTIME && globalThis.__SETTIME(HOLD); } catch (e) { /* the pack's tick does it */ } if (HOLD || was) try { globalThis.__SKYSYNC && globalThis.__SKYSYNC(); } catch (e) { /* */ } };
export const setPlan = (m) => { M = m || M; if (ZMAN) { const first = !globalThis.__B_ON; globalThis.__B_ON = true; if (first) for (const t of [0, 3000]) setTimeout(() => { try { globalThis.__W4TICK && globalThis.__W4TICK(2); } catch (e) { /* */ } }, t); } };   // (the gates' world hears at once that the service has begun: Nikanor's gold plan stayed before its gate)
/** the hour now; `old` = what the pack would have set */
export function zman(old) {
  if (!ZMAN) return old;
  if (HOLD) return HOLD;
  let k = null, s = null;
  try { s = M && M.shift && M.shift(); k = (M && M.nowK && M.nowK()) || (s && s.seq && s.seq[0]) || null; } catch (e) { /* no shift yet */ }
  if (!k) return old === 'nightd' ? 'night' : old;   // the opening in בית המוקד
  if (NIGHT.has(k)) return 'night';
  if (DUSK.has(k) || (s && s.role === 'erev')) return 'dusk';
  return DAWN.has(k) ? 'dawn' : 'noon';
}
