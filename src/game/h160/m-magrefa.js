/* ── build 160 ── h160/m-magrefa.js — station 18 "המגרפה" (spec §3.18; wave 4 nusach 1 §ה + nusach 2 fix 4: ONE throw, THREE beats —
 * land, slide, stop; the source's three reactions ALWAYS together; the power sets only the sound and the camera's distance; tools
 * 9.2/9.2). Pure.
 * Tamid 5:6 ✓: "הגיעו בין האולם ולמזבח, נטל אחד את המגרפה וזורקה בין האולם ולמזבח... כהן ששומע את קולה יודע שאחיו הכהנים נכנסין
 * להשתחוות ורץ ובא, ובן לוי ששומע את קולה יודע שאחיו הלוים נכנסין לדבר בשיר ובא, וראש המעמד היה מעמיד את הטמאים בשער המזרח".
 *  · The floor between the Ulam and the altar is a 5 × 3 field of stones, each with its own way: WHOLE (slides as thrown), WET (slides
 *    further), SALTY (the salt laid against slipping: stops short), CRACKED (catches: a short hop and a stop). [מח]
 *  · ONE THROW: RIGHT pulls back and lets go (power), the line of the pull aims it (left / right). Beat 1 LAND (where the power puts it),
 *    beat 2 SLIDE (the stones it crosses), beat 3 STOP. The target = "between the Ulam and the altar": the middle band.
 *  · LEVEL B: three marked landing stones (one lit): land on the lit one. LEVEL C: the full voice: stop exactly on the target stone.
 * SCORE (max 80): 40 landing, 40 the stop. The reactions (the kohanim run, the Levites to the duchan, the head of the maamad at the east
 * gate) play on EVERY throw, together. */
import { base, clamp } from './m-common.js';
export const MG = Object.freeze({ COLS: 5, ROWS: 3, SLIDE: { whole: 1, wet: 2, salt: 0, crack: 0 } });
/** the stones (row 0 = by the altar, the thrower's side; col 0 = the north) */
export function stonesFor(lv, n) {
  const K = ['whole', 'wet', 'salt', 'crack'];
  return Array.from({ length: MG.COLS * MG.ROWS }, (_, i) => (lv === 1 ? (i % 4 === 1 ? 'wet' : 'whole') : K[(i * 3 + n + Math.floor(i / MG.COLS)) % 4]));
}
export function makeMagrefa(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const stones = stonesFor(lv, n);
  const marks = lv >= 2 ? [6, 8, 12] : [];   // (B: three marked stones, the lit one changes per visit)
  const target = lv === 3 ? MG.COLS * 2 + 2 : null;   // (C: the far middle stone, by the Ulam)
  const lit = marks.length ? marks[n % marks.length] : null;
  const M = base(o, { phase: 'throw', stones, marks, lit, target, land: null, stop: null, path: [], power: 0, dir: 0 });
  M.max = o.scoreless ? 0 : 80;
  const at = (c, r) => r * MG.COLS + c;
  /** where a throw of this power (0..1) and aim (−1..1) lands, before it slides */
  M.landOf = (power, dir) => ({ c: clamp(Math.round(2 + dir * 2.4), 0, MG.COLS - 1), r: clamp(Math.floor(power * MG.ROWS * 0.999), 0, MG.ROWS - 1) });
  /** THE throw: three beats as events; the reactions together, whatever the result */
  M.throw = (power, dir) => {
    if (M.phase !== 'throw') return null;
    M.power = clamp(power, 0, 1); M.dir = clamp(dir, -1, 1);
    const L = M.landOf(M.power, M.dir); let c = L.c, r = L.r; M.land = at(c, r);
    M.emit({ k: 'land', i: M.land, stone: stones[M.land], power: M.power });
    let s = MG.SLIDE[stones[M.land]] + (M.power > 0.85 ? 1 : 0); M.path = [M.land];
    while (s > 0 && r < MG.ROWS - 1) { r++; const i = at(c, r); M.path.push(i); s--; if (stones[i] === 'salt' || stones[i] === 'crack') { s = 0; } else s += MG.SLIDE[stones[i]] - 1; }
    M.stop = at(c, r);
    M.emit({ k: 'slide', path: M.path.slice() });
    M.emit({ k: 'stop', i: M.stop, stone: stones[M.stop] });
    M.emit({ k: 'voice', loud: M.power });   // (the three reactions, always together: the act plays them all)
    // grading
    if (lv === 1) { M.add(M.power >= 0.4 ? 40 : 20, 'land'); M.add(M.stop >= MG.COLS ? 40 : 20, 'stop'); }
    else {
      const goal = lv === 2 ? M.lit : M.target, gc = goal % MG.COLS, gr = Math.floor(goal / MG.COLS);
      const dL = Math.abs(L.c - gc) + Math.abs(L.r - gr), dS = Math.abs(c - gc) + Math.abs(r - gr);
      M.add(lv === 2 ? (dL === 0 ? 40 : dL === 1 ? 20 : 10) : (dL <= 1 ? 40 : 20), 'land');
      M.add(lv === 2 ? (r >= 1 ? 40 : 20) : (dS === 0 ? 40 : dS === 1 ? 20 : 10), 'stop');
    }
    M.phase = 'reactions';
    return M.stop;
  };
  /** the reactions have played (the act calls it after its 3-beat show): the station ends */
  M.after = () => (M.phase === 'reactions' ? M.finish() : null);
  M.out = () => ({ loud: M.power });
  return M;
}
