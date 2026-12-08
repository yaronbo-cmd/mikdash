/* ── build 161 ── h161/m-birkat.js — station 21 "ברכת כהנים" (spec §3.21; wave 5 nusach 2 §1: A RITE with one hand on it, not a
 * puzzle; tools 9.1/9.2). Pure.
 * Tamid 7:2 ✓ ("באו ועמדו על מעלות האולם. עמדו הראשונים לדרום אחיהם הכהנים, וחמשה כלים היו בידם: הטני בידו של אחד, והכוז בידו של
 *    אחד, והמחתה בידו של אחד, והבזך בידו של אחד, וכף וכסויה בידו של אחד. וברכו את העם ברכה אחת"). FIVE vessels in five hands (the spoon
 *    and its cover are one). The blessing was said aloud; the silence here is ours [מח] (the rule: the Name is never shown).
 *  · THE VESSELS [מח: the game's link between stations, not a source; rule 67 r1 ChatGPT, marked so in the hint]: each to the hand of the priest who worked with it today (drag; it locks to the right hand with a click); A three, marked
 *    with their work's sign (ash on the tani, oil on the kuz, a coal in the machta); B five, marked; C five, by their SHAPE only.
 *  · THE STANDING: from the people's eyes. B one priest hides his brother (only a shoulder shows): a short drag aside; C two.
 *  · THE BLESSING: both thumbs up, held — no score. */
import { base, by } from './m-common.js';
export const VESSELS = Object.freeze(['tani', 'kuz', 'machta', 'bazach', 'kaf']);
export function makeBirkat(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const vs = lv === 1 ? ['tani', 'kuz', 'machta'] : VESSELS.slice();
  const owner = {}; vs.forEach((v, i) => { owner[v] = (i + n) % vs.length; });   // (the priest who worked with it today, by his place in the row)
  const fixes = lv === 1 ? 0 : lv === 2 ? 1 : 2;
  const hide = Array.from({ length: fixes }, (_, j) => ({ who: (n + j * 2 + 1) % vs.length, fixed: false }));
  const M = base(o, { phase: 'vessels', vs, owner, given: {}, tries: {}, hide, marked: lv <= 2, held: 0 });
  M.max = o.scoreless ? 0 : vs.length * 40 + (fixes ? 40 : 0);
  M.give = (v, p) => {
    if (M.phase !== 'vessels' || M.given[v] != null || !vs.includes(v)) return null;
    M.tries[v] = (M.tries[v] | 0) + 1;
    if (owner[v] !== p) { M.emit({ k: 'notHis', v, p }); return 'wrong'; }
    M.given[v] = p; M.add(by(M.tries[v] - 1, 1), 'vessel'); M.emit({ k: 'lock', v, p });
    if (Object.keys(M.given).length === vs.length) { M.phase = fixes ? 'stand' : 'bless'; M.emit({ k: M.phase }); }
    return 'ok';
  };
  M.fixErr = 0;
  /** a short drag of priest p aside (dir −1 / +1): a hidden one is uncovered; dragging one who hides no one is a slip */
  M.step = (p) => {
    if (M.phase !== 'stand') return null;
    const h = M.hide.find((q) => q.who === p && !q.fixed);
    if (!h) { M.fixErr++; M.emit({ k: 'fine', p }); return 'fine'; }
    h.fixed = true; M.emit({ k: 'seen', p });
    if (M.hide.every((q) => q.fixed)) { M.add(by(M.fixErr, 1), 'stand'); M.phase = 'bless'; M.emit({ k: 'bless' }); }
    return 'ok';
  };
  /** both thumbs held up: after 3 s the blessing (no score) */
  M.hold = (both, dt) => { if (M.phase !== 'bless') return null; if (!both) { M.held = 0; return 'down'; } M.held += dt; if (M.held >= 3) { M.emit({ k: 'light' }); return M.finish(); } return 'up'; };
  return M;
}
