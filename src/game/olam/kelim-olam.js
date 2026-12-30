/* ── kelim29 (29.12.2026) ── olam/kelim-olam.js — ירון 29.12: "צריך להחליף את כל הכלים הישנים". The world's own vessels that were still
 * boxes are drawn by the models we own (assets/kelim, packed by tools/meshy-pack.mjs). Each builder that had a box asks kelim29() and, when
 * it is on, leaves its box out and puts its place here; placeKelimOlam(scene) then hangs the model in the same stage group, so it is seen
 * and hidden with that stage. ?kelim=0 (all old vessels) or ?kelim29=0 (only this round) = as before.
 *   The marble tables north of the altar (Middot 3:5 "ושמונה שולחנות של שיש"): temple.js, set 'lishka'.
 *   The two tables in the Ulam, of marble and of gold (Menachot 11:7): temple.js buildUlamItems, set 'kodesh:kli'. */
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
    const g = scene.getObjectByName(P.stage.includes(':') ? P.stage : 'stage-' + P.stage); if (!g) continue;   // ('kodesh:kli' = a stage's own sub-set)
    const k = kliMesh(P.id, P.o); k.position.set(P.x, P.y, P.z); k.name = 'kelim29-' + P.id; g.add(k); n++;
  }
  try { globalThis.__KELIM29 = { n, list: OLAM29 }; } catch (e) { /* */ }
  return n;
}

/** a pan we own in place of a drawn one (43-machta-v3: the pan at +x, its handle at −x of the model): its pan's middle at the group's origin, the
 *  handle along −x; silver = the pan of the ashes (Tamid 1:4 "מחתת כסף"), else gold (Yoma 4:4). Null when this round is off. */
export function machta29(len = 1.6, silver = false) {
  if (!kelim29()) return null;
  return kliMesh('43-machta-v3', { len, metal: 1, onReady: (g) => { const m = g.children[0] && g.children[0].children[0]; if (m) m.position.x -= len * 0.34; if (silver) for (const q of g.userData.kli.mats) q.color.setRGB(1.08, 1.12, 1.18); } });
}
