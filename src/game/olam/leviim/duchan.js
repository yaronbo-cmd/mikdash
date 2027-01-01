/* ── leviim (25.12.2026) ── olam/leviim/duchan.js — THE PLACES where they stand, one table for the whole game.
 *   DUCHAN   the platform of the Levites: over the court of Israel (floor 13.5) a step of one amah and on it three of half an amah (Middot 2:6): the
 *            treads x −9…−8 (14.5), −10…−9 (15), −11…−10 (15.5). Twelve stand on the upper one (lower down the edge of the court hides their feet), their faces to the
 *            altar in the west: "no fewer than twelve Levites stand on the duchan" (Arakhin 2:6). One cymbal, Ben Arza's, in the middle (Tamid 7:3).
 *   MAALOT   the fifteen round steps down to the women's court (Middot 2:5): their middle at x 10, step j's tread is 6 + j/2 … 6.5 + j/2 from it, 13.5 − j/2
 *            high; "and the Levites … on the fifteen steps … stand with instruments and say song" (Sukkah 5:4), their faces to the people in the east.
 *   duchan(A, o) · maalot(A) · tokim(A, …)   make the men of an act. Who is what: nagan.js. */
import { nagan, ish, LEVI_IDS, HARKEV } from './nagan.js';
const DARK = ['levi-tzair', 'levi-meshorer', 'levi-shoer', 'levi-tzair-tchelet', 'levi-meshorer-chum', 'levi-shoer-afor'];
/** while an act's own men stand there, the world's own Levites of that place are not drawn (actors.js asks) */
const OWN = {}; const inScene = (g) => { let q = g; while (q.parent) q = q.parent; return !!q.isScene && g.visible; };
export const mine = (place, g) => { OWN[place] = g; };
globalThis.__NEGOFF = (neg) => { for (const k in OWN) if (neg[k] && OWN[k]) { if (inScene(OWN[k])) return true; OWN[k] = null; } return false; };
/** the Levite who stands i-th: no two brothers side by side */
export const leviId = (i, k = 0) => DARK[(i * 5 + k * 2 + 3 * Math.floor(i / 6)) % DARK.length]; void LEVI_IDS;
export const DU = Object.freeze({ up: [-10.62, 15.5], low: [-10.34, 15.5], step: 1.8 });
/** the world's own twelve (olam/hamon.js): [x, z] of man i */
export const duchanAt = (i, n = 12) => [i === 5 || i % 2 === 0 ? DU.up[0] : DU.low[0], (i - (n - 1) / 2) * 2];
export function duchan(A, o = {}) {
  const row = []; HARKEV[12].forEach((k, i) => { if (i === 5 && o.tokim) row.push('T'); row.push(k); if (i === 5 && o.tokim) row.push('T'); });
  const S = { men: [], tok: [], all: [] }, n = row.length; let l = 0;
  row.forEach((k, i) => { const T = k === 'T', C = T || k === 'metziltayim', up = C || i % 2 === 0, z = (o.z || 0) + (i - (n - 1) / 2) * DU.step, id = T ? ['kohen-shura', 'kohen-tzair-kehe'][S.tok.length] : leviId(l++, 1);
    const g = ish(A, id, up ? DU.up[0] : DU.low[0], up ? DU.up[1] : DU.low[1], z, -Math.PI / 2 + 0.05 * Math.sin(i * 2.7)), q = nagan(g, T ? 'chatzotzra' : k, { seed: i + 3, ready: !T }); S.all.push(g); if (q) (T ? S.tok : S.men).push(q); });
  mine('duchan', A.G);
  S.sing = (on) => { for (const q of S.men) q.song = !!on; };
  S.blow = (on, short, soon, ready = true) => { for (const q of S.tok) { q.on = !!on; q.short = !!short; q.soon = !!soon; q.ready = !!ready; } };
  return S;
}
const STEPS = [[2, -0.5, 'nevel'], [2, 0.1, 'kinor'], [2, 0.62, 'kinor'], [5, -0.72, 'kinor'], [5, -0.24, 'metziltayim'], [5, 0.24, 'chalil'], [5, 0.7, 'nevel'], [8, -0.86, 'shir'], [8, -0.46, 'kinor'], [8, -0.06, 'nevel'], [8, 0.36, 'kinor'], [8, 0.78, 'shir'], [11, -0.62, 'chalil'], [11, -0.2, 'kinor'], [11, 0.24, 'shir'], [11, 0.62, 'kinor']];
export const stepAt = (j, a) => { const r = 6 + 0.5 * j + 0.27; return [10 + r * Math.cos(a), 13.5 - 0.5 * j, r * Math.sin(a)]; };
export function maalot(A, few = false) {
  const S = { men: [], tok: [], all: [] };
  STEPS.forEach(([j, a, k], i) => { if (few && i % 2) return; const [x, y, z] = stepAt(j, a), g = ish(A, leviId(i, 2), x, y, z, Math.PI / 2 - a * 0.3), q = nagan(g, k, { seed: i + 21 }); S.all.push(g); if (q) { q.song = true; S.men.push(q); } });
  // "two kohanim stood at the upper gate that goes down from the court of Israel to the women's court, two trumpets in their hands" (Sukkah 5:4)
  for (const k of [-1, 1]) { const g = ish(A, k < 0 ? 'kohen-shura' : 'kohen-tzair-kehe', 12.2, 13.5, k * 3.1, Math.PI / 2 - k * 0.12), q = nagan(g, 'chatzotzra', { seed: 40 + k, auto: { rest: 7 } }); S.all.push(g); if (q) S.tok.push(q); }
  mine('maalot', A.G); return S;
}
globalThis.__MAALOT9 = { STEPS, stepAt };
