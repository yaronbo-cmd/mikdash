/* ── build 161 ── h161/m-menorah.js — station 24 "הדלקת המנורה בערב" (spec §3.24; wave 5 nusach 1 §ה; tools 9.4/9.5). Pure.
 * Tamid 3:9 ✓ ("מניח את המערבי דולק, שממנו היה מדליק את המנורה בין הערבים"; if it went out, "מדליקו מעל מזבח העולה"), 6:1 ✓.
 *  · THE FLAME IS THE FIGURE (Candleman; Sky: Children of the Light): RIGHT carries the lit wick along the branches from lamp to lamp,
 *    LEFT is the shielding palm round the flame. The flame LEANS with the motion and the wind; the palm on the leaning side straightens
 *    it. Leaned all the way = out in a thread of smoke; back to the last lit lamp. Lamps lit stay lit (ChatGPT r2).
 *  · WHAT WAS DONE IN THE MORNING COMES BACK (station 12's lamps): a well-trimmed lamp lights at a touch; a sooty one needs a hold;
 *    a crooked wick lights with a leaning flame. No penalty, only the look.
 *  · A no wind · B the wind from the open gate (seen in the curtain and the dust), a steady swell, never random · C THE WESTERN LAMP IS
 *    OUT: the fire is brought from the outer altar — out of the Heichal, the Ulam, the twelve steps, the altar and back, the evening
 *    wind outside; the walls the child built shield one side.
 * SCORE: per lamp 40 if the flame did not go out on the way to it (else 20); C the way 40/20/10 by times it went out. */
import { base, by, clamp } from './m-common.js';
export const MN = Object.freeze({ OUT: 1, LEAN: 2.0, PALM: 3.2, DAMP: 0.9, HOLD: 0.9, SEG: 1 });
/** the lamps to light (index 1 = the western lamp) and their morning state (st.lamps from station 12: 1 = filled at its line) */
export function lampsFor(lv, morning) {
  const L = Array.from({ length: 7 }, (_, i) => ({ i, lit: i === 1 && lv < 3, soot: false, crooked: false }));
  if (Array.isArray(morning)) morning.forEach((v, i) => { if (L[i] && !v && i !== 1) L[i].soot = true; });
  return L;
}
export const ORDER = Object.freeze([0, 2, 3, 4, 5, 6]);   // (from the western lamp outward; the order is ours [מח])
export function makeMenorah(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const lamps = lampsFor(lv, o.morning);
  const M = base(o, { phase: lv === 3 ? 'fetch' : 'light', lamps, k: 0, s: 0, lean: 0, t: n * 1.3, outs: 0, outsHere: 0, way: 0, wayOuts: 0, hold: 0, burning: true });
  M.max = o.scoreless ? 0 : ORDER.length * 40 + (lv === 3 ? 40 : 0);
  M.target = () => (M.phase === 'fetch' ? null : ORDER[M.k]);
  M.wind = () => (lv === 1 ? 0 : M.phase === 'fetch' ? 0.9 * Math.sin(M.t * 0.7) + 0.4 * Math.sin(M.t * 1.9) : 0.55 * Math.sin(M.t * 0.9));
  /** a frame: `v` = the carrying hand's speed (−1..1, its sideways part), `palm` = the palm's side (−1..1, 0 = away) */
  M.step = (dt, v, palm) => {
    if (M.done || !M.burning) return null;
    M.t += dt;
    const shield = M.phase === 'fetch' ? (M.way > 0.25 && M.way < 0.75 ? 0.5 : 1) : 1;   // (the built walls shield half of the way outside)
    const push = v * MN.LEAN + M.wind() * shield;
    const cover = palm && Math.sign(palm) === Math.sign(M.lean) && Math.abs(palm) > 0.3 ? MN.PALM * Math.abs(palm) : 0;
    M.lean += (push - M.lean * (MN.DAMP + cover)) * dt;
    if (Math.abs(M.lean) >= MN.OUT) { M.burning = false; M.outs++; M.outsHere++; if (M.phase === 'fetch') M.wayOuts++; M.emit({ k: 'out' }); return 'out'; }
    return Math.abs(M.lean) > 0.6 ? 'lean' : 'ok';
  };
  /** relight from the last lit lamp (or, fetching, at the altar again: the way starts over from its last half) */
  M.relight = () => { if (M.burning) return null; M.burning = true; M.lean = 0; M.s = 0; if (M.phase === 'fetch') M.way = M.way > 0.5 ? 0.5 : 0; M.emit({ k: 'relit' }); return 'ok'; };
  /** the carrying hand moves along: `ds` of the way to the next lamp (or of the way to the altar and back) */
  M.walk = (ds) => {
    if (M.done || !M.burning) return null;
    if (M.phase === 'fetch') { M.way = clamp(M.way + ds * 0.25, 0, 1); if (M.way >= 1) { M.lamps[1].lit = true; M.add(by(M.wayOuts, 1), 'way'); M.phase = 'light'; M.emit({ k: 'western' }); } return 'walk'; }
    M.s = clamp(M.s + ds, 0, 1); return M.s >= 1 ? 'there' : 'walk';
  };
  /** at the lamp: touch (a sooty one wants a hold of HOLD seconds) */
  M.touch = (dt) => {
    if (M.phase !== 'light' || !M.burning || M.s < 1) return null;
    const L = M.lamps[M.target()];
    if (L.soot) { M.hold += dt; if (M.hold < MN.HOLD) return 'warm'; }
    L.lit = true; M.hold = 0; M.add(M.outsHere ? 20 : 40, 'lamp'); M.emit({ k: 'lit', i: L.i, soot: L.soot });
    M.outsHere = 0; M.s = 0; M.k++;
    if (M.k >= ORDER.length) { M.emit({ k: 'seven' }); return M.finish(); }
    return 'lit';
  };
  M.out = () => ({ seven: true });
  return M;
}
