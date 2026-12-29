/* ── kelim29 (29.12.2026) ── olam/kelim-olam.js — ירון 29.12: "צריך להחליף את כל הכלים הישנים". The world's own vessels that were still
 * boxes are drawn by the models we own (assets/kelim, packed by tools/meshy-pack.mjs). Each builder that had a box asks kelim29() and, when
 * it is on, leaves its box out and puts its place here; placeKelimOlam(scene) then hangs the model in the same stage group, so it is seen
 * and hidden with that stage. ?kelim=0 (all old vessels) or ?kelim29=0 (only this round) = as before.
 *   The marble tables north of the altar (Middot 3:5 "ושמונה שולחנות של שיש"): temple.js, set 'lishka'. */
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';

export function kelim29() {
  try { return kelimOn() && !/[?&#]kelim29=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return false; }
}
/** each: { id, stage, x, y, z, o } — o goes to kliMesh (h / w / d in amot, yaw …) */
export const OLAM29 = [];
export function placeKelimOlam(scene) {
  if (!kelim29() || !scene) return 0;
  let n = 0;
  for (const P of OLAM29) {
    const g = scene.getObjectByName('stage-' + P.stage); if (!g) continue;
    const k = kliMesh(P.id, P.o); k.position.set(P.x, P.y, P.z); k.name = 'kelim29-' + P.id; g.add(k); n++;
  }
  try { globalThis.__KELIM29 = { n, list: OLAM29 }; } catch (e) { /* */ }
  return n;
}
